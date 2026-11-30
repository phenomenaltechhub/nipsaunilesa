-- Versions 006–010 are assigned to the downstream Community and M9 branches.
CREATE INDEX scale_session_owner ON sessions(account_id);
CREATE INDEX scale_rate_expiry ON rate_limits(reset_at);
CREATE INDEX scale_assignment_student ON cbt_assignments(account_id, exam_id);
CREATE INDEX scale_batch_exam ON cbt_batches(exam_id);
CREATE INDEX scale_attempt_deadline ON cbt_attempts(deadline) WHERE status IN ('in_progress','interrupted','requires_review');
CREATE INDEX scale_attempt_idle ON cbt_attempts(last_seen) WHERE status='in_progress';
CREATE INDEX scale_notice_page ON notices(status, publish_at DESC, id DESC);
CREATE INDEX scale_member_page ON accounts(status,name,id);
CREATE TABLE payment_requests(
  actor_key TEXT NOT NULL, request_id TEXT NOT NULL, package_id TEXT NOT NULL,
  order_id TEXT NOT NULL UNIQUE REFERENCES payment_orders(id), checkout_sealed TEXT,
  PRIMARY KEY(actor_key, request_id)
);

-- One paid-registration receipt per verified dues order. Disputes and reversals
-- are read directly from the financial record, including for pre-migration orders.
CREATE VIEW dues_registration_receipts AS
  SELECT id AS order_id, reference, verified_at, status
  FROM payment_orders
  WHERE purpose='dues' AND provider_id IS NOT NULL AND verified_at IS NOT NULL
    AND status IN ('paid','refunded','reversed','disputed');
