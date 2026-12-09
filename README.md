# Tiệm Thịt Heo Nhà — Customer Store (React)

Clean-architecture React storefront for **MD-08-FIRESTORE-SERVER**, modeled after give-snap’s feature layers (`domain` / `data` / `presentation`).

## Architecture

```
src/
  app/                 # composition root (router, providers)
  core/                # config, HTTP client, token storage
  shared/              # layout, reusable UI
  features/
    auth/
    catalog/
    cart/
    orders/
      domain/          # entities + repository interfaces
      data/            # API repository implementations
      presentation/    # pages + hooks
```

Dependencies point **inward**: presentation → domain ← data.

## Run

```bash
# terminal 1 — API (Prisma / Neon)
cd ../MD-08-FIRESTORE-SERVER
npm start          # default port 5000

# terminal 2 — store
cd ../MD-08-FIRESTORE-STORE
cp .env.example .env
npm run dev        # http://localhost:5173
```

Set `VITE_API_URL` to your server (emulator/LAN as needed).

## Screens

- Home (hero + product grid)
- Product detail
- Cart
- Checkout (cash order)
- Login / Register (OTP flow)
- My orders

Brand: **Tiệm Thịt Heo Nhà**.
