<!-- coderabbit-ai-generated:v1 -->

# Research ICV contract

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:a62416d39cbaf1baad11367986aec0db09df62fd6d0f5f62b720af7bb6a475cc -->

The source adapter accepts documents from a configured service and stores cited excerpts for review. No source service is configured in this repository. The default executor produces a labelled demonstration with no research findings. See [the source service contract](../engineering/RESEARCH_SOURCE_SERVICE.md) for integration requirements and limitations.

<!-- /coderabbit-ai-generated:v1 -->

## Scope and input

The `research-icv` accepts a research assignment from the runtime. It does not create workflows, assign work, or modify governance, security, or topology. The runtime remains responsible for authorization, assignment claims, result persistence, retries, history, and completion.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:3379fa68a6764da7431bf57e33147779fc60bed4bdbd6d1775e06346978ab179 -->

```ts
interface ResearchRequest {
  workflowId: string;
  topic: string;
  scope?: string;
  requestedBy: string;
}
```

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:046d776e4cc1479e49991cfac1f167f2712e478223150bb64a84a05a2d36bd82 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:92d21821a5c494c9012ee40ffed6636d1e508c2ccd70a6486745d204adb48c81 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:a9f9f437b859719bc0df7def1cd95feb40cbc40bc04744f1830455afe6fcb791 -->

```ts
interface Citation {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  accessedAt: string;
  contentSha256: string;
  tier: number;
}

interface FreshnessMetadata {
  generatedAt: string;
  sourceAgeDays: number;
  freshnessDays: number;
  sourceCount: number;
  sourceQualityScore: number;
  confidence: "low";
}

interface ResearchResult {
  summary: string;
  findings: { text: string; citation: string }[];
  citations: Citation[];
  freshness: FreshnessMetadata;
  completedBy: "research-icv";
}
```

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

Freshness targets are at most 30 days for regulatory or legal research, 24 hours for market data, and 180 days for technical documentation. Historical research has no age limit. For mixed sources, `sourceAgeDays` is the age of the oldest source relevant to the findings. Access time alone does not prove when a source was published or updated. If source age cannot be established or a target is missed, the result must report that limitation rather than claim the target is met. A real implementation must define how it records those cases and tests each policy before release.

<!-- /coderabbit-ai-generated:v1 -->

The request must be tied to its claimed assignment, actor, and correlation ID by the runtime. Topic and optional scope define the permitted work; user input is not authority to perform other actions. The executor must provide traceable source references for substantive findings and identify uncertainty. Fabricated or unavailable citations are not evidence. A production adapter, source retrieval service, source validation, credentials, and operational approval are not yet established.

## Lifecycle and review

The runtime records acceptance, execution, result storage, and errors against one assignment. A real result must carry evidence lineage and receive documented review before production use, as required by [the research policy](deployment-readiness.md). The current manual result path enters `review` and requires a Governor review reason before workflow completion. The automatic completion of the current explicitly labelled demonstration does not approve real research.

The existing demonstration uses a durable execution lease and scheduled recovery after a claim. Transient result persistence errors are retried with 5, 15, 30, and 60 second minimum delays, subject to the scheduled trigger interval; exhausted attempts fail the workflow and raise an alert. Recovery of resolution and assignment before an execution claim is not implemented. These facts do not establish crash recovery or production readiness for a future real research adapter.

## Acceptance before production

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:6e43caa3b3fb78dc8b0913cd82657a3295bf009b2c9f54a49540f5883fa15f51 -->

- Verify that the actual adapter accepts the request and returns findings, attributable citations, timestamps, freshness metadata, and explicit uncertainty. Verify that cited sources are accessible and that evidence supports the findings.
- Verify that the result and freshness metadata are persisted and Mission Control links to the result.
- Verify assignment authorization, execution isolation, duplicate requests, restart recovery, bounded retries, and failure audit records against the actual adapter.
- Verify evidence lineage and documented review before production use.
- Pass the release gates and verify the deployed Cloudflare configuration and migration state. A synthetic local demonstration does not meet these checks.

<!-- /coderabbit-ai-generated:v1 -->
