<!-- coderabbit-ai-generated:v1 -->

# Wardrobe payment guard

The Wardrobe checkout previously accepted a priced cart, recorded it as `PAID` and decremented inventory without payment verification. The local Worker change returns 503 for any nonzero cart before creating an order or changing inventory, even if a `PAYMENTS` binding exists. A zero-total order continues to use the existing `PAID` representation and atomic inventory transaction. This is a compatibility change for paid checkout; it does not implement paid Wardrobe purchases.

Migration 0037 adds database guards against inserting or updating a nonzero `PAID` Wardrobe order, including from an older Worker. Existing historical orders remain unchanged and their payment status has not been independently verified. Take a backup and follow the production migration and deployment release gates before applying the migration and deploying the Worker. This change has not been deployed.

Rollback removes the database guards. Stop checkout writers first and ensure that the application-level block remains active; rolling back to an older Worker would reopen the issue. Existing orders and inventory are preserved. A future paid implementation must replace the guard only together with provider-specific verified settlement, idempotent checkout and notifications, safe stock reservation and recovery, and tests for duplicates, mismatches, failures and concurrent purchases. Do not treat untrusted browser responses as settlement evidence.

The separate digital Marketplace already accepts a trusted `PAYMENTS` service response for order reconciliation. Tests using a synthetic adapter cover matching, mismatched, failed and repeated responses; they do not verify an actual payment provider, cryptographic verification, billing or live settlement. No paid provider is enabled by this guard.
