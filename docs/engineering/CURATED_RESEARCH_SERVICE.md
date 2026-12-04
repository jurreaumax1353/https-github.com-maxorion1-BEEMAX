<!-- coderabbit-ai-generated:v1 -->

# Curated research source service

`wrangler.research-source.toml` defines a private Cloudflare Worker that can serve both the `RESEARCH_SOURCE` and `BEEMAX_WEB_SEARCH` contracts. It uses the existing Cloudflare Browser Run reader and a small administrator supplied catalog. It does not use Brave and does not search the whole web. No sources, approved domains, live service or binding are configured by default.

## Configure after review

Provide `WEB_ALLOWED_DOMAINS` as comma-separated exact hostnames and `RESEARCH_SOURCE_CATALOG` as a JSON array of objects containing `url`, `title`, `source`, `publishedAt` and `keywords`. Each URL must be HTTPS, on an allowed hostname, and must have an explicitly verified publication or update timestamp. Use only sources approved for the intended work. The service searches the catalog metadata and keywords, then reads at most one matching page per domain and up to five domains per request. No catalog or invalid configuration fails closed.

The catalog is an operator assertion: the service does not independently authenticate the document title, owner or publication date. It returns the reader's extracted text and capture time; the research adapter applies its existing freshness and source-quality checks and requires Governor review. The service is a narrow lexical catalog, not a durable snapshot store, a vector index or a comprehensive web search engine. Source text remains untrusted and heuristic filtering cannot guarantee detection of injected instructions.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:59cfcc2bdda282dd96f21b3ac2e349c796f35c7bd5884b106a0f58de2ee623b9 -->

The reader checks robots.txt, enforces a shared per-domain delay and blocks redirects and subresources. The first request after a policy refresh may return a temporary error until the delay passes. If no source could be read, the service propagates the longest reported retry delay; the workflow runtime waits at least that long before trying again. Delays above 24 hours fail closed for operator review. A hostname allowlist does not prove DNS resolves to a public destination; validate network isolation and egress controls before production use.

<!-- /coderabbit-ai-generated:v1 -->

After deploying and validating the private Worker under the release process, an administrator may bind it to the Portal as `RESEARCH_SOURCE` and, if the curated catalog is suitable for chat, as `BEEMAX_WEB_SEARCH`. Configure `RESEARCH_EXECUTION_MODE=research` only after the existing research release gate is satisfied. Do not expose the Worker on a public route. Local tests use synthetic data; live source retrieval and deployment have not been verified.
