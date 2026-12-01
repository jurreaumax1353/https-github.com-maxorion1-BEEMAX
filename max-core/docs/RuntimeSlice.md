<!-- coderabbit-ai-generated:v1 -->

# Runtime slice

The kernel's `modules` registry is independent of the Portal module catalog. It stores manifests in memory, resolves capabilities and transitive dependencies, and rejects missing dependencies and cycles when resolving. ICVs can discover it through their kernel context.

`ICVSports` implements a local game lifecycle. A game is scheduled, may receive score updates, and can be completed once. Each operation emits a typed event through the kernel event bus. The game state changes before event delivery; a subscriber error rejects the operation but does not roll back that change. The ICV has no prediction or external provider integration.

`ProvenanceRecorder` retains independent JSON event snapshots in memory. Verification checks that dependencies refer to earlier events, that each event after the first depends on its entity's preceding event, and that a supplied replay function succeeds. The sports replay function rebuilds each game state and compares it to each recorded output. A successful result applies to the supplied log and replay function; it does not prove that omitted events never existed or provide cryptographic integrity.

## Recovery

`captureRuntimeSnapshot` captures registered object data and relationships, ontology definitions, module manifests, ICV descriptors, runtime statuses and optional ICV state. A stateful ICV must implement both `snapshotState` and `restoreState`. ICVs without these methods restore their registration only. Sports snapshots include games. Snapshots are rejected during ICV transitions or in-flight sports operations.

`restoreRuntimeSnapshot` requires trusted factories for registered ICVs and object types, builds a fresh kernel, and restores every ICV as STOPPED without invoking initialization. An operator may subsequently start them. The snapshot is a value supplied to its host; it does not provide storage, automatic recovery, ICV external side-effect recovery, registered kernel services, scheduler jobs, or event and message subscriptions. The host must store snapshots securely and manage those other resources separately.
