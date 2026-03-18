# TillApp POS

A desktop Point-of-Sale application built with Angular and Electron.

## Features

- **Product Selection**: Browse and search products by category
- **Shopping Cart**: Add/remove items, adjust quantities
- **Checkout**: Process payments via WebSocket connection
- **Receipt**: View and print transaction receipts
- **Offline Support**: Simulated payment processing when WebSocket unavailable

## Prerequisites

- Node.js 18+
- npm 9+

## Installation

```bash
npm install
```

## Development

### Start the Angular dev server only:

```bash
npm start
```

### Start the WebSocket test server:

```bash
npm run server
```

### Start everything (WebSocket server + Electron app in dev mode):

```bash
npm run dev
```

### Run Electron in development mode (connects to localhost:4200):

```bash
npm run electron:dev
```

## Building

### Build Angular app for production:

```bash
npm run build
```

### Run Electron with production build:

```bash
npm run electron
```

### Package for distribution:

```bash
# All platforms
npm run package

# macOS only
npm run package:mac

# Windows only
npm run package:win

# Linux only
npm run package:linux
```

Packaged apps will be in the `dist-electron` folder.

## Project Structure

```
TillApp/
├── electron/               # Electron main process
│   ├── main.js            # Main process entry
│   └── preload.js         # Preload script for IPC
├── server/                 # Test WebSocket server
│   └── websocket-server.js
├── src/
│   ├── app/
│   │   ├── components/    # Angular components
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── pos-layout/
│   │   │   ├── product-list/
│   │   │   └── receipt/
│   │   ├── models/        # TypeScript interfaces
│   │   └── services/      # Angular services
│   │       ├── cart.service.ts
│   │       ├── product.service.ts
│   │       ├── transaction.service.ts
│   │       └── websocket.service.ts
│   ├── styles.scss        # Global styles
│   └── main.ts            # Angular entry point
├── angular.json
├── package.json
└── tsconfig.json
```

## WebSocket Protocol

### Payment Request

```json
{
  "type": "payment_request",
  "transactionId": "uuid",
  "totalAmount": 99.99,
  "items": [
    {
      "productId": "bev-001",
      "name": "Coca-Cola 500ml",
      "price": 2.50,
      "quantity": 2,
      "subtotal": 5.00
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Payment Response

```json
{
  "type": "payment_response",
  "transactionId": "uuid",
  "status": "approved",
  "message": "Payment processed successfully",
  "approvalCode": "ABC123",
  "timestamp": "2024-01-15T10:30:02.000Z"
}
```

## Local Storage

The last successful transaction is persisted to localStorage under the key `tillapp_last_transaction`.

## License

MIT
