# E-commerce storefront

React + Vite storefront for the Spring Boot microservices workspace. It loads the product catalog from a REST endpoint, supports search/category filtering and a local shopping bag, and posts checkout details to an order endpoint.

## Run locally

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. Vite is pinned to port 5173 and exits if that port is already in use. To create and preview a production build, run `npm run build` followed by `npm run preview`.

## API configuration

Set these values in `frontend/.env` (Vite reads variables prefixed with `VITE_`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | API root used by browser requests |
| `VITE_DEV_PROXY_TARGET` | `http://localhost:8085` in the checked-in local `.env` | Spring API host to proxy `/api` to during local development |
| `VITE_PRODUCTS_PATH` | `/products` | Product-list endpoint relative to the API root |
| `VITE_ORDERS_PATH` | `/orders` | Order-creation endpoint relative to the API root |

With the checked-in `.env`, the browser calls the Vite origin (`http://localhost:5173/api/products`), and Vite forwards it to `http://localhost:8085/products`; the `/api` prefix is removed. This development proxy avoids browser CORS. The `product-service` project now implements `GET /products` with sample in-memory catalog data. Change `VITE_DEV_PROXY_TARGET` to the gateway origin when a gateway is available. The order service/controller and API gateway are still not implemented, so checkout requests to `POST /orders` need a backend endpoint. For direct browser-to-service calls or production deployments, configure the API services/gateway to allow the actual frontend origin (locally `http://localhost:5173`) via CORS.

### Expected payloads

- `GET /products` returns a JSON array, or an object containing a `products`, `content`, `data`, or `items` array. Each product should have an `id` (or `productId`/`sku`), `name` (or `title`), `price`, and optionally `category`, `description`, and `imageUrl` (or `image`/`thumbnail`).
- `POST /orders` receives `{ "customerName": "…", "email": "…", "items": [{ "productId": "…", "quantity": 1 }] }`.

The product fields match the current sample product-service response. The order request is a frontend integration default and must be matched by the future order API. If the Spring services use different routes or DTO fields, adjust `src/api.js` and the order body in `src/App.jsx` to match them. The UI displays an empty or connection-error state when the product service is unavailable.
