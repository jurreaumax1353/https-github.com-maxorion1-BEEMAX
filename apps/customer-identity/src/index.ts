interface Env {
  OIDC_ISSUER: string;
  OIDC_CLIENT_ID: string;
  OIDC_CLIENT_SECRET: string;
  MARKETPLACE_ORIGIN: string;
}

interface Discovery {
  issuer?: unknown;
  authorization_endpoint?: unknown;
  token_endpoint?: unknown;
  jwks_uri?: unknown;
}

interface JwkSet {
  keys?: JsonWebKey[];
}

interface TokenResponse {
  id_token?: unknown;
  error?: unknown;
}

const encoder = new TextEncoder();
const MAX_BODY_BYTES = 8_192;

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const declaredLength = Number(request.headers.get("Content-Length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return null;
  const text = await request.text();
  if (encoder.encode(text).byteLength > MAX_BODY_BYTES) return null;
  try {
    const value: unknown = JSON.parse(text);
    return isRecord(value) ? value : null;
  } catch {
    return null;
  }
}

function base64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function decodeBase64Url(value: string): Uint8Array {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function issuerUrl(env: Env) {
  return env.OIDC_ISSUER.replace(/\/$/, "");
}

function expectedRedirect(env: Env) {
  return `${env.MARKETPLACE_ORIGIN.replace(/\/$/, "")}/account`;
}

async function discover(env: Env): Promise<Required<Discovery>> {
  const issuer = issuerUrl(env);
  const response = await fetch(`${issuer}/.well-known/openid-configuration`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error("OIDC discovery unavailable");
  const metadata: unknown = await response.json();
  if (!isRecord(metadata) || metadata.issuer !== issuer) {
    throw new Error("OIDC issuer mismatch");
  }
  for (const field of ["authorization_endpoint", "token_endpoint", "jwks_uri"] as const) {
    if (typeof metadata[field] !== "string") throw new Error(`Missing OIDC ${field}`);
    const endpoint = new URL(metadata[field] as string);
    if (endpoint.protocol !== "https:") throw new Error(`OIDC ${field} must use HTTPS`);
  }
  return metadata as Required<Discovery>;
}

async function start(request: Request, env: Env) {
  const input = await readJson(request);
  if (
    !input ||
    typeof input.state !== "string" ||
    !/^[a-f0-9]{64}$/.test(input.state) ||
    input.redirectUri !== expectedRedirect(env)
  ) return jsonError("Invalid sign-in request", 400);

  const metadata = await discover(env);
  const challenge = base64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(input.state))));
  const authorization = new URL(metadata.authorization_endpoint);
  authorization.search = new URLSearchParams({
    client_id: env.OIDC_CLIENT_ID,
    response_type: "code",
    scope: "openid profile",
    redirect_uri: expectedRedirect(env),
    state: input.state,
    nonce: input.state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  }).toString();
  return Response.json({ url: authorization.toString() }, {
    headers: { "Cache-Control": "no-store" },
  });
}

async function verifyIdToken(token: string, state: string, env: Env, metadata: Required<Discovery>) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed ID token");
  const [encodedHeader, encodedClaims, encodedSignature] = parts;
  const header: unknown = JSON.parse(new TextDecoder().decode(decodeBase64Url(encodedHeader)));
  const claims: unknown = JSON.parse(new TextDecoder().decode(decodeBase64Url(encodedClaims)));
  if (!isRecord(header) || !isRecord(claims) || header.alg !== "RS256" || typeof header.kid !== "string") {
    throw new Error("Unsupported ID token");
  }

  const jwksResponse = await fetch(metadata.jwks_uri, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8_000),
  });
  if (!jwksResponse.ok) throw new Error("OIDC signing keys unavailable");
  const jwks: unknown = await jwksResponse.json();
  const keys = isRecord(jwks) && Array.isArray(jwks.keys) ? jwks.keys : [];
  const jwk = keys.find((candidate): candidate is JsonWebKey & { kid: string; kty: string } =>
    isRecord(candidate) && candidate.kid === header.kid && candidate.kty === "RSA" && candidate.alg === "RS256",
  );
  if (!jwk) throw new Error("OIDC signing key not found");
  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const validSignature = await crypto.subtle.verify(
    { name: "RSASSA-PKCS1-v1_5" },
    key,
    decodeBase64Url(encodedSignature),
    encoder.encode(`${encodedHeader}.${encodedClaims}`),
  );
  if (!validSignature) throw new Error("Invalid ID token signature");

  const now = Math.floor(Date.now() / 1000);
  const audiences = typeof claims.aud === "string" ? [claims.aud] : claims.aud;
  if (
    claims.iss !== issuerUrl(env) ||
    !Array.isArray(audiences) ||
    !audiences.includes(env.OIDC_CLIENT_ID) ||
    (audiences.length > 1 && claims.azp !== env.OIDC_CLIENT_ID) ||
    typeof claims.exp !== "number" || claims.exp <= now ||
    claims.nonce !== state ||
    typeof claims.sub !== "string" || claims.sub.length < 1 || claims.sub.length > 200 ||
    typeof claims.name !== "string" || claims.name.trim().length < 1 || claims.name.length > 120
  ) throw new Error("ID token claims did not validate");

  return { subject: claims.sub, name: claims.name.trim() };
}

async function exchange(request: Request, env: Env) {
  const input = await readJson(request);
  if (
    !input ||
    typeof input.code !== "string" || input.code.length < 1 || input.code.length > 4_000 ||
    typeof input.state !== "string" || !/^[a-f0-9]{64}$/.test(input.state) ||
    input.redirectUri !== expectedRedirect(env)
  ) return jsonError("Invalid sign-in exchange", 400);

  const metadata = await discover(env);
  const tokenEndpoint = new URL(metadata.token_endpoint);
  const tokenResponse = await fetch(tokenEndpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: input.code,
      redirect_uri: expectedRedirect(env),
      client_id: env.OIDC_CLIENT_ID,
      client_secret: env.OIDC_CLIENT_SECRET,
      code_verifier: input.state,
    }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!tokenResponse.ok) return jsonError("Authorization code exchange failed", 401);
  const result: unknown = await tokenResponse.json();
  if (!isRecord(result) || typeof result.id_token !== "string") {
    return jsonError("OIDC provider did not return an ID token", 401);
  }
  const identity = await verifyIdToken(result.id_token, input.state, env, metadata);
  return Response.json(identity, { headers: { "Cache-Control": "no-store" } });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") return jsonError("Method not allowed", 405);
    const path = new URL(request.url).pathname;
    try {
      if (path === "/start") return await start(request, env);
      if (path === "/exchange") return await exchange(request, env);
      return jsonError("Not found", 404);
    } catch (error) {
      console.error("[customer-identity] provider operation failed", error instanceof Error ? error.message : "unknown error");
      return jsonError("Identity provider is unavailable or returned invalid data", 503);
    }
  },
} satisfies ExportedHandler<Env>;
