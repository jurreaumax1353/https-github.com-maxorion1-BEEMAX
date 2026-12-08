<!-- coderabbit-ai-generated:v1 -->

# Optional Exa web search for BEEMAX

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:615c5d85e734215e93f7f0bc67fc1c807e56f73362aee166081c96c9a965e299 -->

The Portal Worker can run Exa search internally, preserving the existing Portal and Marketplace deployments. When explicitly enabled, it sends a user-requested query to Exa Lite and returns cached source excerpts with links. It does not crawl pages at query time, establish their publication dates, or satisfy the stricter `RESEARCH_SOURCE` contract. Source excerpts are untrusted and are subject to the existing BEEMAX filtering and review rules. An existing `BEEMAX_WEB_SEARCH` service binding takes precedence over the internal adapter.

<!-- /coderabbit-ai-generated:v1 -->

The service is disabled by default. Exa's [Starter plan](https://exa.ai/pricing) describes monthly free credits without a payment method. To preserve the zero-cost preference, use an account without a payment method and do not enable pay-as-you-go. Confirm the current provider terms and account settings before any live request. The Cloudflare account must also be configured so its services do not incur charges. The service's budget guard does not verify the provider plan or control other users of the same account; it cannot itself guarantee zero charges.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:5d22397f48a73d631956f4245f41c628fdc1943a12c30ae2070161af24f0d7b9 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:4d83893b70f0e92af87269859acaed90d3a6db1da35ca1972e318884d737b019 -->

After the release gates pass, configure `EXA_API_KEY` as a secret on the Portal Worker and set `EXA_SEARCH_ENABLED=true` in its deployment configuration. The existing Portal deployment must include the `EXA_SEARCH_QUOTA` Durable Object binding. For coding tasks, add `EXA_API_KEY` to the repository coding environment separately; this does not set the deployed Worker secret. The optional `wrangler.exa-search.toml` remains available for a future separate service, but its quota is independent: do not use both adapters against one free account without accounting for their combined usage.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 --> Do not expose the search Worker or its quota Durable Object publicly. The optional `EXA_MONTHLY_SEARCH_LIMIT` defaults to 2000 and can be lowered to a positive integer. Each valid request reserves one attempt in a single durable object before the provider call; uncertain or failed calls still consume the reservation. Exhaustion stops new calls until the next UTC month. This limit tracks only this service, does not track other uses of the account, and is conservative only for the configured Lite request shape and currently documented prices. Deleting or replacing the Durable Object also resets its count. A later paid plan or higher limit requires an explicit implementation and budget review.

The service is optional and has not been deployed. Local tests use synthetic responses; they do not verify the live provider, the account plan, Cloudflare billing, or quality and dates of external sources.
