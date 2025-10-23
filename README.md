Phantasm E-Commerce API

Production-grade E-Commerce REST API built with Node.js, Express, TypeScript, TypeORM, PostgreSQL.

Environment (.env):

```
NODE_ENV=development
PORT=4000

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=phantasm

JWT_SECRET=change-me
JWT_EXPIRES_IN=1d

CORS_ORIGIN=http://localhost:5173

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=
SMTP_PASS=
```

Scripts:
- npm run dev
- npm run build
- npm start
- npm run migration:generate / migration:run / migration:revert

Endpoints overview:
- Users: /api/users
- Customers: /api/customers
- Brands: /api/brands
- Categories: /api/categories
- Products: /api/products
- Stores: /api/stores
- Cart: /api/cart
- Orders: /api/orders
- Payments: /api/payments
- Contact: /api/contact
- Health: /health


