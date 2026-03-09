import "dotenv/config";
import express from "express";
import { ShiprocketClient, ShiprocketError } from "./shiprocket-client.js";

const app = express();

// Capture raw body for optional signature verification.
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    }
  })
);


const client = new ShiprocketClient({
  baseUrl: "https://apiv2.shiprocket.in",
  email: "dineshrrajput14@gmail.com",
  password: "NL7$6x#H#1pJtSGVw&i%qOLFn7k5Uv2c",
  token: "d3f4b2a8c9e1f7a5d6b8c4a2e9f1b3d7c5a8e2f4b6d9c1a7e3f5b8d2c4a6e9f1b3"
});

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

app.get("/health", (_req, res) => res.json({ ok: true }));

// -------- Authentication --------
app.post(
  "/auth/login",
  asyncHandler(async (_req, res) => {
    const data = await client.login();
    res.json(data);
  })
);

// -------- Create/Update Order --------
app.post(
  "/orders/adhoc",
  asyncHandler(async (req, res) => res.json(await client.createOrUpdateAdhocOrder(req.body)))
);
app.post(
  "/orders/channel",
  asyncHandler(async (req, res) => res.json(await client.createChannelOrder(req.body)))
);
app.post(
  "/orders/cancel",
  asyncHandler(async (req, res) => res.json(await client.cancelOrder(req.body)))
);
app.post(
  "/orders/address/update",
  asyncHandler(async (req, res) => res.json(await client.updateOrderAddress(req.body)))
);

// -------- Couriers --------
app.get(
  "/couriers/serviceability",
  asyncHandler(async (req, res) => res.json(await client.checkCourierServiceability(req.query)))
);
app.post(
  "/couriers/assign-awb",
  asyncHandler(async (req, res) => res.json(await client.assignAwb(req.body)))
);
app.post(
  "/couriers/request-pickup",
  asyncHandler(async (req, res) => res.json(await client.requestPickup(req.body)))
);

// -------- Orders (Read) --------
app.get(
  "/orders",
  asyncHandler(async (req, res) => res.json(await client.listOrders(req.query)))
);
app.get(
  "/orders/:id",
  asyncHandler(async (req, res) => res.json(await client.getOrderDetails(req.params.id)))
);

// -------- Return & Exchange Orders --------
app.post(
  "/orders/return",
  asyncHandler(async (req, res) => res.json(await client.createReturnOrder(req.body)))
);
app.post(
  "/orders/exchange",
  asyncHandler(async (req, res) => res.json(await client.createExchangeOrder(req.body)))
);

// -------- Shipments --------
app.get(
  "/shipments",
  asyncHandler(async (req, res) => res.json(await client.listShipments(req.query)))
);
app.get(
  "/shipments/:id",
  asyncHandler(async (req, res) => res.json(await client.getShipment(req.params.id)))
);

// -------- Labels | Manifests | Invoice --------
app.post(
  "/labels/generate",
  asyncHandler(async (req, res) => res.json(await client.generateLabel(req.body)))
);
app.post(
  "/manifests/generate",
  asyncHandler(async (req, res) => res.json(await client.generateManifest(req.body)))
);
app.post(
  "/manifests/print",
  asyncHandler(async (req, res) => res.json(await client.printManifest(req.body)))
);
app.post(
  "/invoices/print",
  asyncHandler(async (req, res) => res.json(await client.printInvoice(req.body)))
);

// -------- Tracking --------
app.get(
  "/tracking/awb/:awb",
  asyncHandler(async (req, res) => res.json(await client.trackByAwb(req.params.awb)))
);
app.get(
  "/tracking/shipment/:shipmentId",
  asyncHandler(async (req, res) =>
    res.json(await client.trackByShipmentId(req.params.shipmentId))
  )
);

// -------- Pickup Addresses --------
app.get(
  "/pickup-addresses",
  asyncHandler(async (_req, res) => res.json(await client.getPickupLocations()))
);

// -------- Webhook (receiver) --------
app.post(
  "/webhooks",
  asyncHandler(async (req, res) => {
    const signature =
      req.get("x-webhook-signature") ||
      req.get("x-signature") ||
      req.get("x-shiprocket-signature");
    const secret = "d3f4b2a8c9e1f7a5d6b8c4a2e9f1b3d7c5a8e2f4b6d9c1a7e3f5b8d2c4a6e9f1b3";

    if (secret) {
      const verify = client.verifyWebhookSignature({
        rawBody: req.rawBody ?? Buffer.from(JSON.stringify(req.body || {})),
        signature,
        secret
      });
      if (!verify.ok) return res.status(401).json({ ok: false, ...verify });
    }

    // In real apps: persist event + enqueue processing.
    res.json({ ok: true, received: req.body });
  })
);

app.use((err, _req, res, _next) => {
  if (err instanceof ShiprocketError) {
    return res.status(err.status || 500).json({
      ok: false,
      error: err.name,
      message: err.message,
      status: err.status,
      path: err.path,
      method: err.method,
      details: err.data
    });
  }

  return res.status(500).json({
    ok: false,
    error: "InternalServerError",
    message: err?.message || "Unknown error"
  });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Shiprocket integration server listening on http://localhost:${port}`);
});

