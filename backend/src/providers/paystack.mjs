import { createHmac, createHash, timingSafeEqual, randomUUID } from 'node:crypto';
import { seal, unseal } from '../security.mjs';
import { fields, fail, plain, choices, integer } from '../operations/common.mjs';
// Native adapter. Only server-configured test credentials are accepted in this controlled service.
export class PaystackAdapter {
    constructor({ secret, transport = fetch } = {}) {
        if (secret && (!secret.startsWith('sk_test_') || secret.length < 20))
            throw new Error('Only private sandbox Paystack configuration is authorized.');
        this.secret = secret;
        this.transport = transport;
    }
    ready() { return Boolean(this.secret); }
    async call(path, body) {
        if (!this.ready())
            fail(503, 'PAYMENT_PROVIDER_UNAVAILABLE');
        let response, data;
        try {
            response = await this.transport('https://api.paystack.co' + path, { method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { Authorization: 'Bearer ' + this.secret, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
            if (Number(response.headers.get('content-length')) > 65536)
                throw new Error();
            const reader = response.body.getReader(), chunks = [];
            let size = 0;
            while (true) {
                const part = await reader.read();
                if (part.done)
                    break;
                size += part.value.length;
                if (size > 65536) {
                    await reader.cancel();
                    throw new Error();
                }
                chunks.push(Buffer.from(part.value));
            }
            data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        }
        catch {
            fail(503, 'PAYMENT_PROVIDER_UNAVAILABLE');
        }
        if (!response.ok || data.status !== true || !data.data)
            fail(503, 'PAYMENT_PROVIDER_UNAVAILABLE');
        return data.data;
    }
    initialize(reference, amount, currency, email) { return this.call('/transaction/initialize', { reference, amount, currency, email }); }
    verify(reference) { return this.call('/transaction/verify/' + encodeURIComponent(reference)); }
    signature(raw, signature) {
        if (!this.ready() || typeof signature !== 'string' || !/^\w{128}$/.test(signature) || !/^[a-f0-9]+$/i.test(signature))
            return false;
        const expected = createHmac('sha512', this.secret).update(raw).digest(), supplied = Buffer.from(signature, 'hex');
        return supplied.length === expected.length && timingSafeEqual(supplied, expected);
    }
}
export class PaymentOperations {
    constructor(service) { this.s = service; this.db = service.db; this.provider = new PaystackAdapter(service.config.paystack); this.verifying = new Map(); }
    status(session) { this.s.requireAdmin(session); return { sandboxOnly: true, configured: this.provider.ready(), liveChargesEnabled: false, eligibilityImportEnabled: false }; }
    registrations(session, after) {
        this.s.requireAdmin(session);
        if (after !== null && !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(after))
            fail(400, 'INVALID_CURSOR');
        const rows = this.db.prepare(`SELECT order_id AS orderId, reference, verified_at AS verifiedAt, status
            FROM dues_registration_receipts WHERE order_id>? ORDER BY order_id LIMIT 101`).all(after ?? '');
        return { receipts: rows.slice(0,100), nextCursor: rows.length > 100 ? rows[99].orderId : null };
    }
    async create(session, input) {
        fields(input, ['packageId', 'requestId']);
        if (input.requestId !== undefined && (typeof input.requestId !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(input.requestId)))
            fail(400, 'INVALID_REQUEST_ID');
        const actor = this.s.requireAdmin(session), pack = this.s.config.paymentPackages?.[plain(input.packageId, 60)];
        if (!pack || !Object.hasOwn(this.s.config.paymentPackages, input.packageId))
            fail(503, 'APPROVED_PACKAGE_UNAVAILABLE');
        if (!this.provider.ready())
            fail(503, 'PAYMENT_PROVIDER_UNAVAILABLE');
        const amount = integer(pack.amount, 1, 100000000), currency = choices(pack.currency, ['NGN']), purpose = choices(pack.purpose, ['dues', 'student_ads']), reference = 'pharmaideia_test_' + randomUUID(), id = randomUUID();
        const actorKey = this.s.hash('payment-request:' + actor.id);
        // Older callers can re-open an unsettled checkout. New callers retain a UUID per purchase.
        const key = input.requestId ?? 'legacy:' + input.packageId;
        const replay = this.s.tx(() => {
            this.s.requireAdmin(session);
            {
                const prior = this.db.prepare(`SELECT r.package_id,r.checkout_sealed,o.id,o.reference,o.status
                    FROM payment_requests r JOIN payment_orders o ON o.id=r.order_id
                    WHERE actor_key=? AND request_id=?`).get(actorKey, key);
                if (prior && !input.requestId && !['created','pending'].includes(prior.status)) {
                    this.db.prepare('DELETE FROM payment_requests WHERE actor_key=? AND request_id=?').run(actorKey, key);
                } else if (prior) {
                    if (prior.package_id !== input.packageId) fail(409, 'REPLAY_CONFLICT');
                    const checkoutUrl = prior.checkout_sealed && ['created','pending'].includes(prior.status)
                        ? unseal(this.s.config.encryptionKey, prior.checkout_sealed) : null;
                    return { id: prior.id, reference: prior.reference, checkoutUrl, status: prior.status, sandbox: true };
                }
            }
            this.db.prepare('INSERT INTO payment_orders(id,purpose,reference,amount,currency,created_at)VALUES(?,?,?,?,?,?)')
                .run(id, purpose, reference, amount, currency, this.s.now());
            this.db.prepare('INSERT INTO payment_requests(actor_key,request_id,package_id,order_id) VALUES(?,?,?,?)')
                .run(actorKey, key, input.packageId, id);
            this.s.audit(actor.id, 'payment.sandbox_created', id);
        });
        if (replay) return replay;
        const data = await this.provider.initialize(reference, amount, currency, actor.email);
        this.s.requireAdmin(session);
        if (data.reference !== reference || typeof data.authorization_url !== 'string')
            fail(503, 'PAYMENT_PROVIDER_MISMATCH');
        const url = new URL(data.authorization_url);
        if (url.protocol !== 'https:' || url.hostname !== 'checkout.paystack.com' || url.username || url.password || url.port)
            fail(503, 'PAYMENT_PROVIDER_MISMATCH');
        this.db.prepare('UPDATE payment_requests SET checkout_sealed=? WHERE order_id=?')
            .run(seal(this.s.config.encryptionKey, url.href), id);
        return { id, reference, checkoutUrl: url.href, sandbox: true };
    }
    async verifiedState(order) {
        // Only concurrent lookups share a result. A subsequent webhook must read fresh provider state.
        let pending = this.verifying.get(order.reference);
        if (!pending) {
            if (this.verifying.size >= 64) fail(503, 'PAYMENT_PROVIDER_BUSY');
            pending = this.provider.verify(order.reference).finally(() => this.verifying.delete(order.reference));
            this.verifying.set(order.reference, pending);
        }
        const data = await pending;
        if (data.reference !== order.reference || data.amount !== order.amount || data.currency !== order.currency ||
            data.domain !== 'test' || !Number.isSafeInteger(data.id) || data.id <= 0)
            fail(409, 'PAYMENT_PROVIDER_MISMATCH');
        const statuses = {success:'paid', pending:'pending', ongoing:'pending', processing:'pending', failed:'failed', abandoned:'failed', reversed:'reversed'};
        if (!Object.hasOwn(statuses, data.status)) fail(409, 'PAYMENT_STATUS_UNVERIFIED');
        return {providerId:String(data.id), status:statuses[data.status]};
    }
    applyVerified(order, {providerId, status}) {
        const current = this.db.prepare('SELECT * FROM payment_orders WHERE id=?').get(order.id);
        if (current.provider_id && current.provider_id !== providerId)
            fail(409, 'PAYMENT_REFERENCE_CONFLICT');
        if (this.db.prepare('SELECT id FROM payment_orders WHERE provider_id=? AND id!=?').get(providerId, order.id))
            fail(409, 'PAYMENT_REFERENCE_CONFLICT');
        if (['refunded','reversed','disputed'].includes(current.status) ||
            (current.status === 'paid' && ['pending','failed'].includes(status)))
            return current.status;
        if (current.status !== status || !current.provider_id) {
            this.db.prepare('UPDATE payment_orders SET status=?,provider_id=?,verified_at=? WHERE id=?')
                .run(status, providerId, this.s.now(), order.id);
            this.s.audit(null, 'payment.server_' + status, order.id);
        }
        return status;
    }
    async reconcile(reference) {
        const order = this.db.prepare('SELECT * FROM payment_orders WHERE reference=?').get(reference);
        if (!order) fail(404, 'NOT_FOUND');
        const proof = await this.verifiedState(order);
        return this.s.tx(() => ({status:this.applyVerified(order, proof), orderId:order.id}));
    }
    async verify(session, id) {
        this.s.requireAdmin(session);
        const order = this.db.prepare('SELECT * FROM payment_orders WHERE id=?').get(id);
        if (!order)
            fail(404, 'NOT_FOUND');
        const proof = await this.verifiedState(order);
        return this.s.tx(() => {
            this.s.requireAdmin(session);
            return {status:this.applyVerified(order, proof), orderId:order.id};
        });
    }
    async webhook(raw, signature) {
        if (!this.provider.ready())
            fail(503, 'PAYMENT_PROVIDER_UNAVAILABLE');
        if (!Buffer.isBuffer(raw) || raw.length > 20000 || !this.provider.signature(raw, signature))
            fail(403, 'WEBHOOK_SIGNATURE');
        let event;
        try {
            event = JSON.parse(raw.toString('utf8'));
        }
        catch {
            fail(400, 'INVALID_WEBHOOK');
        }
        const hash = createHash('sha256').update(raw).digest('hex');
        if (this.db.prepare('SELECT 1 FROM payment_events WHERE event_id=?').get(hash))
            return { received: true, duplicate: true };
        const kind = choices(event.event, ['charge.success', 'refund.processed', 'charge.dispute.create']), reference = kind === 'charge.success' ? event.data?.reference : event.data?.transaction?.reference;
        if (typeof reference !== 'string' || reference.length > 100)
            fail(400, 'INVALID_WEBHOOK');
        const order = this.db.prepare('SELECT * FROM payment_orders WHERE reference=?').get(reference);
        if (!order)
            fail(404, 'NOT_FOUND');
        if (kind !== 'charge.success' && (!Number.isSafeInteger(event.data?.amount) || event.data.amount < 1 || event.data.amount > order.amount))
            fail(400, 'INVALID_WEBHOOK');
        const proof = await this.verifiedState(order);
        // A delayed verification response must not consume a success event before reconciliation.
        if (kind === 'charge.success' && !['paid', 'reversed'].includes(proof.status))
            fail(503, 'PAYMENT_VERIFICATION_PENDING');
        return this.s.tx(() => {
            if (this.db.prepare('SELECT 1 FROM payment_events WHERE event_id=?').get(hash))
                return { received: true, duplicate: true };
            let status = this.applyVerified(order, proof);
            if (kind === 'refund.processed' || kind === 'charge.dispute.create') {
                status = kind === 'refund.processed' ? 'refunded' : 'disputed';
                this.db.prepare('UPDATE payment_orders SET status=? WHERE id=?').run(status, order.id);
                this.s.audit(null, 'payment.' + status, order.id);
            }
            this.db.prepare('INSERT INTO payment_events VALUES(?,?,?,?)').run(hash, order.id, status, this.s.now());
            return { received: true };
        });
    }
}
