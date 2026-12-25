# Product service

Minimal Spring Boot REST API on port `8085` for the React storefront. The current catalog is sample data held in memory; replace `ProductController`'s list with a database-backed repository when persistence is configured.

## Run locally (PowerShell)

From this directory:

```powershell
..\config-server\mvnw.cmd -f pom.xml spring-boot:run
```

Endpoints:

- `GET http://localhost:8085/products` — product catalog JSON
- `GET http://localhost:8085/actuator/health` — service health

The Vite development proxy forwards `http://localhost:5173/api/products` to this service at `/products`, avoiding browser CORS during local development. The order endpoint is not implemented yet.

