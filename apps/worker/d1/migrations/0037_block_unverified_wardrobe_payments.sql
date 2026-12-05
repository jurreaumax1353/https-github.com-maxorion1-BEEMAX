-- Guard even older Workers while the new fail-closed checkout is deployed.
-- Existing historical orders are preserved; their payment evidence is not established here.
CREATE TRIGGER wardrobe_block_unverified_paid_insert
BEFORE INSERT ON wardrobe_orders
WHEN NEW.status = 'PAID' AND NEW.total_cents > 0
BEGIN
  SELECT RAISE(ABORT, 'Paid Wardrobe checkout requires verified settlement');
END;

CREATE TRIGGER wardrobe_block_unverified_paid_update
BEFORE UPDATE OF status, total_cents ON wardrobe_orders
WHEN NEW.status = 'PAID' AND NEW.total_cents > 0
BEGIN
  SELECT RAISE(ABORT, 'Paid Wardrobe checkout requires verified settlement');
END;
