export interface MeshPacket {
  id: string;
  sourceIcv: string;
  targetIcv: string;
  task: string;
  context: unknown;
  confidence: number;
  timestamp: string;
}

export interface MeshTransferResult { packetId: string; success: boolean; latencyMs: number; utilityScore: number }
