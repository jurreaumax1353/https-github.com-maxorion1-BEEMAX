import type { EmbeddingProvider as RetrievalEmbeddingProvider } from "../retrieval/embeddings.js";
/** Embedding is an optional replaceable inference capability, independent of chat providers. */
export interface EmbeddingProvider extends RetrievalEmbeddingProvider {}
