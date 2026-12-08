import { Chess } from "chess.js";

// Local rules for the preview. The owner's MAX-CHESS engine is not connected yet.
export function createLocalGame() {
  return new Chess();
}
