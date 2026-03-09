# Shiprocket API URLs + payloads (Node.js integration)

**Base URL**: `https://apiv2.shiprocket.in`  
**Auth header (most APIs)**: `Authorization: Bearer <token>`  
**Content type**: `Content-Type: application/json`

---

## Authentication API

### 1) Generate token
- **POST** `/v1/external/auth/login`
- **URL**: `https://apiv2.shiprocket.in/v1/external/auth/login`
- **Headers**: `Content-Type: application/json`
- **Body**

```json
{
  "email": "your_api_user_email@example.com",
  "password": "your_api_user_password"
}
```

- **cURL**

```bash
curl -X POST "https://apiv2.shiprocket.in/v1/external/auth/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"your_api_user_email@example.com\",\"password\":\"your_api_user_password\"}"
```

---

## Create Or Update Order APIs

### 2) Create Custom / Adhoc order
- **POST** `/v1/external/orders/create/adhoc`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders/create/adhoc`
- **Headers**: `Authorization: Bearer <token>`
- **Body (example)**:

```json
{
  "order_id": "Test order 1",
  "order_date": "2018-05-08 12:23",
  "pickup_location": "Location 1",
  "channel_id": 12,
  "comment": "Reseller: M/S Lal Enterprises",
  "billing_customer_name": "John",
  "billing_last_name": "Doe",
  "billing_address": "#12, street 1",
  "billing_address_2": "Near Post office, Nehru Place",
  "billing_city": "New Delhi",
  "billing_pincode": 110002,
  "billing_state": "Delhi",
  "billing_country": "India",
  "billing_email": "john@doe.com",
  "billing_phone": 9876543210,
  "shipping_is_billing": true,
  "shipping_customer_name": "John",
  "shipping_last_name": "Doe",
  "shipping_address": "#12, street 1",
  "shipping_address_2": "Near Post office, Nehru Place",
  "shipping_city": "New Delhi",
  "shipping_pincode": 110002,
  "shipping_country": "India",
  "shipping_state": "Delhi",
  "shipping_email": "john@doe.com",
  "shipping_phone": 9876543210,
  "order_items": [
    {
      "name": "Test Product 1",
      "sku": "abc123",
      "units": 1,
      "selling_price": 200,
      "discount": 0,
      "tax": 0,
      "hsn": 123445
    }
  ],
  "payment_method": "Prepaid",
  "shipping_charges": 0,
  "giftwrap_charges": 0,
  "transaction_charges": 0,
  "total_discount": 0,
  "sub_total": 200,
  "length": 18,
  "breadth": 18,
  "height": 40,
  "weight": 2
}
```

### 3) Create Channel order
- **POST** `/v1/external/orders/create`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders/create`
- **Headers**: `Authorization: Bearer <token>`
- **Body (typical shape)**:

```json
{
  "order_id": "CH-10001",
  "pickup_code": "Primary Warehouse",
  "order_date": "2026-03-09 12:23",
  "channel_id": 12,
  "billing_customer_name": "John",
  "billing_last_name": "Doe",
  "billing_address": "Address line 1",
  "billing_address_2": "Address line 2",
  "billing_city": "New Delhi",
  "billing_state": "Delhi",
  "billing_country": "India",
  "billing_pincode": "110002",
  "billing_email": "john@doe.com",
  "billing_phone": "9876543210",
  "shipping_is_billing": 1,
  "shipping_customer_name": "John",
  "shipping_last_name": "Doe",
  "shipping_address": "Address line 1",
  "shipping_address_2": "Address line 2",
  "shipping_city": "New Delhi",
  "shipping_state": "Delhi",
  "shipping_country": "India",
  "shipping_pincode": "110002",
  "shipping_email": "john@doe.com",
  "shipping_phone": "9876543210",
  "order_items": [
    { "sku": "SKU123", "name": "Product", "units": 1, "selling_price": 200, "discount": 0, "HSN": "1234" }
  ],
  "payment_method": "Prepaid",
  "shipping_charges": "0",
  "giftwrap_charges": "0",
  "transaction_charges": "0",
  "total_discount": "0",
  "sub_total": 200,
  "length": 10,
  "breadth": 10,
  "height": 10,
  "weight": 1
}
```

### 4) Cancel order(s)
- **POST** `/v1/external/orders/cancel`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders/cancel`
- **Headers**: `Authorization: Bearer <token>`
- **Body**

```json
{
  "ids": [123, 124]
}
```

### 5) Update delivery address
- **POST** `/v1/external/orders/address/update`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders/address/update`
- **Headers**: `Authorization: Bearer <token>`
- **Body**

```json
{
  "order_id": 123,
  "shipping_customer_name": "John",
  "shipping_phone": "9876543210",
  "shipping_address": "New address line 1",
  "shipping_address_2": "New address line 2",
  "shipping_city": "New Delhi",
  "shipping_state": "Delhi",
  "shipping_country": "India",
  "shipping_pincode": 110002
}
```

---

## Couriers APIs

### 6) Check courier serviceability
- **GET** `/v1/external/courier/serviceability/`
- **URL**: `https://apiv2.shiprocket.in/v1/external/courier/serviceability/`
- **Headers**: `Authorization: Bearer <token>`
- **Query params**
  - **Required**: `pickup_postcode` (int), `delivery_postcode` (int), `weight` (string), `cod` (int: `1` COD, `0` prepaid)
  - **Optional**: `length`, `breadth`, `height`, `declared_value`, `mode`, `order_id`
- **Example URL**
  - `.../serviceability/?pickup_postcode=110002&delivery_postcode=560001&weight=2&cod=0&declared_value=200`

### 7) Assign AWB
- **POST** `/v1/external/courier/assign/awb`
- **URL**: `https://apiv2.shiprocket.in/v1/external/courier/assign/awb`
- **Headers**: `Authorization: Bearer <token>`
- **Body**

```json
{
  "shipment_id": [546],
  "courier_id": 10
}
```

### 8) Request Pickup
- **POST** `/v1/external/courier/generate/pickup`
- **URL**: `https://apiv2.shiprocket.in/v1/external/courier/generate/pickup`
- **Headers**: `Authorization: Bearer <token>`
- **Body**

```json
{
  "shipment_id": [546]
}
```

---

## Orders APIs

### 9) Get all orders
- **GET** `/v1/external/orders`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders`
- **Headers**: `Authorization: Bearer <token>`
- **Query params**
  - **Required**: `page` (int)
  - **Optional**: `per_page`, `sort`, `sort_by`, `to`, `from`, `filter`, `filter_by`, `search`
- **Example**
  - `.../orders?page=1&per_page=50&filter_by=status&filter=1`

### 10) Get order details
- **GET** `/v1/external/orders/show/{id}`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders/show/{id}`
- **Headers**: `Authorization: Bearer <token>`
- **Example**
  - `.../orders/show/123`

---

## Return & Exchange Orders

### 11) Create Return Order
- **POST** `/v1/external/orders/create/return`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders/create/return`
- **Headers**: `Authorization: Bearer <token>`
- **Body (example)**

```json
{
  "order_id": "RET-10001",
  "order_date": "2026-03-09",
  "channel_id": 12,
  "pickup_customer_name": "Buyer First",
  "pickup_last_name": "Buyer Last",
  "pickup_address": "Buyer address line 1",
  "pickup_address_2": "Buyer address line 2",
  "pickup_city": "New Delhi",
  "pickup_state": "Delhi",
  "pickup_country": "India",
  "pickup_pincode": 110002,
  "pickup_email": "buyer@example.com",
  "pickup_phone": "9876543210",
  "shipping_customer_name": "Seller Name",
  "shipping_last_name": "",
  "shipping_address": "Seller warehouse line 1",
  "shipping_address_2": "Seller warehouse line 2",
  "shipping_city": "Bengaluru",
  "shipping_state": "Karnataka",
  "shipping_country": "India",
  "shipping_pincode": 560001,
  "shipping_phone": "9000000000",
  "order_items": [
    {
      "name": "Product Name",
      "sku": "SKU123",
      "units": 1,
      "selling_price": 200,
      "discount": 0,
      "hsn": "1234"
    }
  ]
}
```

### 12) Create Exchange Order
- **POST** `/v1/external/orders/create/exchange`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders/create/exchange`
- **Headers**: `Authorization: Bearer <token>`
- **Body (example shape)**:

```json
{
  "order_id": "EXCH-10001",
  "order_date": "2026-03-09",
  "channel_id": 12,
  "pickup_customer_name": "Buyer First",
  "pickup_address": "Buyer address line 1",
  "pickup_city": "New Delhi",
  "pickup_state": "Delhi",
  "pickup_country": "India",
  "pickup_pincode": 110002,
  "pickup_phone": "9876543210",
  "shipping_customer_name": "Buyer First",
  "shipping_address": "Buyer address line 1",
  "shipping_city": "New Delhi",
  "shipping_state": "Delhi",
  "shipping_country": "India",
  "shipping_pincode": 110002,
  "shipping_phone": "9876543210",
  "order_items": [
    { "name": "Exchange Item", "sku": "SKU-NEW", "units": 1, "selling_price": 200 }
  ]
}
```

> Note: Exchange payload fields can vary based on your Shiprocket Exchange setup; use Shiprocket’s official docs/Postman collection for the exact schema for your account.

---

## Shipments APIs

### 13) Get all shipments
- **GET** `/v1/external/shipments`
- **URL**: `https://apiv2.shiprocket.in/v1/external/shipments`
- **Headers**: `Authorization: Bearer <token>`
- **Query params (optional)**: `sort`, `sort_by`, `filter`, `filter_by`

### 14) Get shipment details (by shipment id)
- **GET** `/v1/external/shipments/{id}`
- **URL**: `https://apiv2.shiprocket.in/v1/external/shipments/{id}`
- **Headers**: `Authorization: Bearer <token>`

---

## Labels | Manifests | Invoice APIs

### 15) Generate label
- **POST** `/v1/external/courier/generate/label`
- **URL**: `https://apiv2.shiprocket.in/v1/external/courier/generate/label`
- **Headers**: `Authorization: Bearer <token>`
- **Body**

```json
{
  "shipment_id": [546]
}
```

### 16) Generate manifest
- **POST** `/v1/external/manifests/generate`
- **URL**: `https://apiv2.shiprocket.in/v1/external/manifests/generate`
- **Headers**: `Authorization: Bearer <token>`
- **Body**

```json
{
  "shipment_id": [546]
}
```

### 17) Print manifest
- **POST** `/v1/external/manifests/print`
- **URL**: `https://apiv2.shiprocket.in/v1/external/manifests/print`
- **Headers**: `Authorization: Bearer <token>`
- **Body**

```json
{
  "order_ids": [123]
}
```

### 18) Get manifest (order manifest PDF URLs)
- **POST** `/v1/external/orders/print/manifest`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders/print/manifest`
- **Headers**: `Authorization: Bearer <token>`
- **Body**

```json
{
  "order_ids": [123]
}
```

### 19) Print invoice
- **POST** `/v1/external/orders/print/invoice`
- **URL**: `https://apiv2.shiprocket.in/v1/external/orders/print/invoice`
- **Headers**: `Authorization: Bearer <token>`
- **Body**

```json
{
  "ids": [123]
}
```

---

## Tracking APIs

### 20) Track by AWB
- **GET** `/v1/external/courier/track/awb/{awb_code}`
- **URL**: `https://apiv2.shiprocket.in/v1/external/courier/track/awb/{awb_code}`
- **Headers**: `Authorization: Bearer <token>`

### 21) Track by Shipment ID
- **GET** `/v1/external/courier/track/shipment/{shipment_id}`
- **URL**: `https://apiv2.shiprocket.in/v1/external/courier/track/shipment/{shipment_id}`
- **Headers**: `Authorization: Bearer <token>`

---

## Pickup Addresses API

### 22) Get pickup locations
- **GET** `/v1/external/settings/company/pickup`
- **URL**: `https://apiv2.shiprocket.in/v1/external/settings/company/pickup`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: none

---

## Webhook (your endpoint)

This is **your server endpoint** (Shiprocket will call it once you configure webhooks in your Shiprocket panel).

### 23) Shiprocket webhook receiver (your app)
- **POST** `http://localhost:3000/webhooks/shiprocket`
- **Headers**: `Content-Type: application/json` (+ optional signature header)
- **Body**: event JSON payload (varies by event type)

If you set `WEBHOOK_SECRET` in `.env`, the sample server verifies an HMAC-SHA256 signature using header ` ` (or `x-signature` / `x-shiprocket-signature`).

