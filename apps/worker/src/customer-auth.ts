  const response = await env.CUSTOMER_IDENTITY.fetch(
    "https://identity.internal/exchange",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: body.code, state: body.state, redirectUri }),
      signal: AbortSignal.timeout(10_000),
    },
  );