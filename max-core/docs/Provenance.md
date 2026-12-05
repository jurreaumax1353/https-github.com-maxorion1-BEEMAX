<!-- coderabbit-ai-generated:v1 -->

# Simulation provenance and replay

`SimulationEngine` advances in logical 1 Hz steps; the host schedules calls. Each successful `advance(inputs)` appends one ordered record. `exportProvenance()` returns the model ID, version, 1000 ms step, and detached records. Each record includes its zero-based sequence and tick, model ID and version, copied inputs, declared dependency IDs, output, confidence, and a provenance reference of the form `modelId@version`.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:4a3545c994c04695f8ab5bcd0987117f040ce2a2b728a10fe0fec8dd64d3ddc3 -->

The reference identifies the model version. The ordered input and dependency records supply replay context. Records currently live in memory; archive exported JSON together with the exact model, initial state, and dependency versions if it must remain reproducible across runs.

`advanceOnce({ id, expectedTick, inputs })` adapts [Planetary-MAX versioned transitions](https://github.com/maxorion1/planetary-max/blob/11c99465072d134c78aa5359fc1a7d063433af81/src/maxos/state/substrate.ts) to this engine. It advances only at the expected logical tick. An identical retry returns the original detached output without a new record; a stale tick or a reused ID with different inputs is rejected. Transition receipts exist only in the current engine instance and are not included in exported provenance. They do not protect across restarts, Workers or devices. The reducer must still be deterministic for replay.

<!-- /coderabbit-ai-generated:v1 -->

## Verification workflow

1. Use a deterministic model with the same initial state and dependency versions.
2. Apply the recorded inputs in order with `advance`; check each tick and output against the exported records.
3. Call `verifyReplay()` on the populated engine. It reruns its own recorded inputs from the initial state and compares each result with the recorded output. A matching replay returns `{ valid: true, divergence: 0 }`; the first mismatch returns `{ valid: false, divergence: 1 }`.
4. Run `npm run test -w max-core -- test/runtime.test.ts -t 'deterministic 1Hz simulation'` to check the reference fixture with two advances and two records.

Record-level `divergence: 0` is written when an advance succeeds; use `verifyReplay()` for measured replay divergence. `executeTick()` and `getReplayProvenance()` expose separate diagnostic history for externally supplied state. That history is outside the `advance` replay stream.