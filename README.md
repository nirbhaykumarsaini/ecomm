# Shiprocket API integration (Node.js)

This project gives you:

- A small `ShiprocketClient` wrapper (`src/shiprocket-client.js`)
- A ready Express server exposing routes for:
  - Authentication
  - Create/Update Order
  - Couriers
  - Orders
  - Return & Exchange Orders
  - Shipments
  - Labels | Manifests | Invoice
  - Tracking
  - Pickup Addresses
  - Webhook receiver

## Setup

1) Install dependencies

```bash
npm install
```

2) Configure env

```bash
copy .env.example .env
```

Fill either:
- `SHIPROCKET_EMAIL` + `SHIPROCKET_PASSWORD` (recommended), or
- `SHIPROCKET_TOKEN`

3) Run

```bash
npm run dev
```

## Express routes (example)

- `POST /auth/login`
- `POST /orders/adhoc` (Shiprocket: `POST /v1/external/orders/create/adhoc`)
- `POST /orders/channel` (Shiprocket: `POST /v1/external/orders/create`)
- `POST /orders/address/update`
- `POST /orders/cancel`
- `GET /orders`
- `GET /orders/:id`
- `POST /orders/return` (Shiprocket: `POST /v1/external/orders/create/return`)
- `POST /orders/exchange` (Shiprocket: `POST /v1/external/orders/create/exchange`)
- `GET /couriers/serviceability`
- `POST /couriers/assign-awb`
- `POST /couriers/request-pickup`
- `GET /shipments`
- `GET /shipments/:id`
- `POST /labels/generate`
- `POST /manifests/generate`
- `POST /manifests/print`
- `POST /invoices/print`
- `GET /tracking/awb/:awb`
- `GET /tracking/shipment/:shipmentId`
- `GET /pickup-addresses`
- `POST /webhooks/shiprocket`

## Notes

- **Base URL**: `https://apiv2.shiprocket.in`
- **Auth**: `POST /v1/external/auth/login` and then send header `Authorization: Bearer <token>` with every request.
- **Return/Exchange**: the wrapper includes `/v1/external/orders/create/return` and `/v1/external/orders/create/exchange` (published in Shiprocket’s public docs/Postman), even if some older swagger exports don’t list them.

