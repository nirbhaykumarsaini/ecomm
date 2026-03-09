import crypto from "node:crypto";

function toQueryString(query = {}) {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null) continue;
    usp.set(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : "";
}

export class ShiprocketError extends Error {
  constructor(message, { status, data, path, method } = {}) {
    super(message);
    this.name = "ShiprocketError";
    this.status = status;
    this.data = data;
    this.path = path;
    this.method = method;
  }
}

export class ShiprocketClient {
  constructor({
    baseUrl = "https://apiv2.shiprocket.in",
    email,
    password,
    token
  } = {}) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.email = email;
    this.password = password;
    this._token = token || null;
    this._tokenFetchedAtMs = null;
  }

  setToken(token) {
    this._token = token;
    this._tokenFetchedAtMs = Date.now();
  }

  /**
   * Shiprocket token validity is commonly documented as 240 hours (10 days).
   * We refresh earlier (9.5 days) to be safe.
   */
  _isTokenLikelyValid() {
    if (!this._token || !this._tokenFetchedAtMs) return Boolean(this._token);
    const ageMs = Date.now() - this._tokenFetchedAtMs;
    const maxAgeMs = 9.5 * 24 * 60 * 60 * 1000;
    return ageMs < maxAgeMs;
  }

  async login() {
    if (!this.email || !this.password) {
      throw new ShiprocketError(
        "Missing Shiprocket credentials (email/password) for login()."
      );
    }
    // console.log(this.email)
    const data = await this.request("POST", "/v1/external/auth/login", {
      auth: false,
      body: { email: this.email, password: this.password }
    });

    const token = data?.token;
    if (!token) {
      throw new ShiprocketError("Login succeeded but no token found in response.", {
        status: 200,
        data
      });
    }
    this.setToken(token);
    return data;
  }

  async ensureAuth() {
    if (this._isTokenLikelyValid()) return;
    await this.login();
  }

  async request(method, path, { query, body, headers, auth = true } = {}) {
    const url = `${this.baseUrl}${path}${toQueryString(query)}`;
    const h = {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(headers || {})
    };

    if (auth) {
      await this.ensureAuth();
      if (!this._token) {
        throw new ShiprocketError(
          "No Shiprocket token available. Provide SHIPROCKET_TOKEN or SHIPROCKET_EMAIL/PASSWORD."
        );
      }
      h.Authorization = `Bearer ${this._token}`;
    }

    const res = await fetch(url, {
      method,
      headers: h,
      body: body ? JSON.stringify(body) : undefined
    });

    const text = await res.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!res.ok) {
      throw new ShiprocketError("Shiprocket API request failed.", {
        status: res.status,
        data,
        path,
        method
      });
    }

    return data;
  }

  // -------- Authentication --------
  // POST /v1/external/auth/login

  // -------- Orders (Create/Update) --------
  // POST /v1/external/orders/create/adhoc
  createOrUpdateAdhocOrder(order) {
    return this.request("POST", "/v1/external/orders/create/adhoc", { body: order });
  }

  // POST /v1/external/orders/create (channel order)
  createChannelOrder(order) {
    return this.request("POST", "/v1/external/orders/create", { body: order });
  }

  // POST /v1/external/orders/cancel
  cancelOrder({ ids, order_id, reason } = {}) {
    return this.request("POST", "/v1/external/orders/cancel", {
      body: { ids, order_id, reason }
    });
  }

  // POST /v1/external/orders/address/update
  updateOrderAddress(payload) {
    return this.request("POST", "/v1/external/orders/address/update", { body: payload });
  }

  // POST /v1/external/orders/import
  bulkImportOrders(payload) {
    return this.request("POST", "/v1/external/orders/import", { body: payload });
  }

  // PATCH /v1/external/orders/mapping
  mapOrderProducts(payload) {
    return this.request("PATCH", "/v1/external/orders/mapping", { body: payload });
  }

  // PATCH /v1/external/orders/fulfill
  fulfillOrder(payload) {
    return this.request("PATCH", "/v1/external/orders/fulfill", { body: payload });
  }

  // -------- Orders (Read) --------
  // GET /v1/external/orders
  listOrders(query = {}) {
    return this.request("GET", "/v1/external/orders", { query });
  }

  // GET /v1/external/orders/show/{id}
  getOrderDetails(id) {
    return this.request("GET", `/v1/external/orders/show/${encodeURIComponent(id)}`);
  }

  // GET /v1/external/orders/status
  syncOrderStatus(query = {}) {
    return this.request("GET", "/v1/external/orders/status", { query });
  }

  // GET /v1/external/orders/fetch
  fetchOrdersFromChannel(query = {}) {
    return this.request("GET", "/v1/external/orders/fetch", { query });
  }

  // POST /v1/external/orders/export
  exportOrders(payload = {}) {
    return this.request("POST", "/v1/external/orders/export", { body: payload });
  }

  // -------- Couriers --------
  // GET /v1/external/courier/serviceability/
  checkCourierServiceability(query) {
    return this.request("GET", "/v1/external/courier/serviceability/", { query });
  }

  // POST /v1/external/courier/assign/awb
  assignAwb(payload) {
    return this.request("POST", "/v1/external/courier/assign/awb", { body: payload });
  }

  // POST /v1/external/courier/generate/pickup
  requestPickup(payload) {
    return this.request("POST", "/v1/external/courier/generate/pickup", { body: payload });
  }

  // -------- Shipments --------
  // GET /v1/external/shipments
  listShipments(query = {}) {
    return this.request("GET", "/v1/external/shipments", { query });
  }

  // GET /v1/external/shipments/{id}
  getShipment(id) {
    return this.request("GET", `/v1/external/shipments/${encodeURIComponent(id)}`);
  }

  // -------- Labels | Manifests | Invoice --------
  // POST /v1/external/courier/generate/label
  generateLabel(payload) {
    return this.request("POST", "/v1/external/courier/generate/label", { body: payload });
  }

  // POST /v1/external/manifests/generate
  generateManifest(payload) {
    return this.request("POST", "/v1/external/manifests/generate", { body: payload });
  }

  // POST /v1/external/manifests/print
  printManifest(payload) {
    return this.request("POST", "/v1/external/manifests/print", { body: payload });
  }

  // POST /v1/external/orders/print/invoice
  printInvoice(payload) {
    return this.request("POST", "/v1/external/orders/print/invoice", { body: payload });
  }

  // POST /v1/external/orders/print/manifest
  getManifest(payload) {
    return this.request("POST", "/v1/external/orders/print/manifest", { body: payload });
  }

  // -------- Tracking --------
  // GET /v1/external/courier/track/awb/{awb_code}
  trackByAwb(awbCode) {
    return this.request(
      "GET",
      `/v1/external/courier/track/awb/${encodeURIComponent(awbCode)}`
    );
  }

  // GET /v1/external/courier/track/shipment/{shipment_id}
  trackByShipmentId(shipmentId) {
    return this.request(
      "GET",
      `/v1/external/courier/track/shipment/${encodeURIComponent(shipmentId)}`
    );
  }

  // -------- Pickup Addresses --------
  // GET /v1/external/settings/company/pickup
  getPickupLocations() {
    return this.request("GET", "/v1/external/settings/company/pickup");
  }

  // -------- Return & Exchange Orders --------
  // These endpoints are present in Shiprocket public Postman workspace/docs even though
  // they may not appear in some swagger exports.
  // POST /v1/external/orders/create/return
  createReturnOrder(payload) {
    return this.request("POST", "/v1/external/orders/create/return", { body: payload });
  }

  // POST /v1/external/orders/create/exchange
  createExchangeOrder(payload) {
    return this.request("POST", "/v1/external/orders/create/exchange", { body: payload });
  }

  // -------- Webhook helpers --------
  verifyWebhookSignature({ rawBody, signature, secret }) {
    if (!secret) return { ok: false, reason: "No WEBHOOK_SECRET configured" };
    if (!signature) return { ok: false, reason: "Missing signature header" };
    const computed = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");
    const a = Buffer.from(computed, "utf8");
    const b = Buffer.from(String(signature), "utf8");
    const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
    return ok ? { ok: true } : { ok: false, reason: "Signature mismatch" };
  }
}

