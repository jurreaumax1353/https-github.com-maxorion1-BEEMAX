<!-- coderabbit-ai-generated:v1 -->

# Research source service

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:995deb9fed2c6a21ef799b3f957bfb1b539fbc16b1665d0f0d9d746b3b21c333 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:1807e0f18d700380d7f91fc979ace4248d25a80d2fbe88c8e370c0e61a5f6ba6 -->

The runtime can use a provider-neutral Cloudflare service binding named `RESEARCH_SOURCE`. A [curated non-Brave service](CURATED_RESEARCH_SERVICE.md) is implemented but has no approved catalog or deployed binding by default. Set `RESEARCH_EXECUTION_MODE=research` only after deploying and validating a suitable service and satisfying the production release gates. The default mode remains the labelled demonstration. Starting a real research execution without the binding returns an error before claiming the assignment.

<!-- /coderabbit-ai-generated:v1 -->

Migration 0032 refuses to run while any existing research execution is running. Drain those executions and stop new claims before applying the migration. After the migration, older Worker code cannot start an unfenced execution; requests can fail until the updated Worker is deployed. The rollback refuses to discard active executions, research mode records, or persisted lease ownership; follow the release checklist and backup procedures rather than forcing a destructive rollback.

<!-- /coderabbit-ai-generated:v1 -->

## Service contract

The runtime sends `POST https://research-source.internal/search` with JSON `{ "query": "..." }`. The service returns `{ "results": [...] }`, containing up to 20 candidate documents. Each usable candidate must include `title`, `source`, a public HTTPS `url`, ISO-compatible `publishedAt` and `accessedAt`, `pageStatus: "read"`, and the fetched document text in `pageText`. The runtime bounds the response, accepts up to five usable documents, and does not fetch arbitrary URLs itself. The service must securely fetch the actual documents, follow applicable access rules, and provide accurate dates and attribution. Search snippets alone do not satisfy the contract.

The runtime trusts the configured service's claims that a page was fetched and that the provided text, dates, title, and source correspond to the URL. It validates the response structure, URL syntax, timestamps, freshness, and a conservative domain classification; it does not independently confirm that pages were accessible or that their dates and contents were accurate. A live integration must verify these properties before production use.

## Result and review

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:bf7936b0b35cfc9a8248b1ab8519c36a940e59d1cefb12bb777b6039bc7f5597 -->

The adapter records short source excerpts as findings, each linked to a citation. It computes SHA-256 over the complete extracted page text supplied by the service after trimming outer whitespace; the hash is not of the raw response bytes. Full page snapshots are not stored, so the hash alone cannot independently establish a source or reproduce an excerpt. A heuristic excludes obvious instruction-like source text before creating findings; it cannot guarantee that other prompt injection is absent. The adapter does not infer legal conclusions. Results contain citation URLs, dates, source tier, freshness age, source count, and a quality score; confidence is low. Government and selected standards domains are tier 1, selected official technology domains tier 2, Reuters and AP tier 3, and unclassified domains tier 4. Tier 4 cannot be the sole source. The classification is a conservative allowlist, not proof that a document is accurate or authoritative.

<!-- /coderabbit-ai-generated:v1 -->

For legal or regulatory requests, the adapter rejects sources older than 30 days; market requests use one day, and technical documentation uses 180 days. Historical requests have no maximum. A source with no verifiable publication date cannot be used. Publication age is a freshness target, not proof that an older rule is invalid or a newer rule is current.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:eac7fb37338ea9726ef6dd88bb8c73dfe917d1c13a25096a4690da907f559d35 -->

Real results enter `review`; a Governor must provide a review reason before workflow completion, as required by the existing research policy. The result API reports `origin: research`, `demonstration`, or `manual` using the stored execution mode and lease identity. The legacy database `origin` field retains `manual` for research results so they follow the existing manual review trigger; it is not the authoritative producer identity. No live provider or production deployment is verified by the synthetic tests.

<!-- /coderabbit-ai-generated:v1 -->
