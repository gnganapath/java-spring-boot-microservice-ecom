![1Microservices-list-ECom.png](1Microservices-list-ECom.png)

Additional infrastructure:

Kafka for asynchronous communication.

Redis for caching.

Resilience4j for fault tolerance.

Prometheus and Grafana for monitoring.

Docker Compose for local deployment.

![2Architecture.png](2Architecture.png)

![3.techstack.png](3.techstack.png)!

## Storefront UI

A React + Vite storefront is available in [`frontend/`](frontend/README.md). The [`product-service/`](product-service/README.md) provides `GET /products` on port 8085 with sample in-memory catalog data. The order API and API gateway routes still need to be implemented; see the frontend and product-service READMEs for setup details.
