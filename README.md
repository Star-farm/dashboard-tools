# Star Farm Dashboard Tools

This workspace contains two separate Star Farm web applications and a guide for preparing GAMA simulation data for Google Looker Studio.

## Projects

| Directory | Purpose |
| --- | --- |
| [`Dashboard`](./Dashboard/) | Static, bilingual scenario dashboard. It runs independently of the Web App backend and does not require an API key. Start with the [developer overview](./Dashboard/README.md), then see the [architecture](./Dashboard/docs/ARCHITECTURE.md), [data and GIS pipeline](./Dashboard/docs/DATA_PIPELINE.md), [development](./Dashboard/docs/DEVELOPMENT.md), [testing](./Dashboard/docs/TESTING.md), and [deployment](./Dashboard/docs/DEPLOYMENT.md) guides. |
| [`Web App`](./Web%20App/) | Full-stack simulation application. Its React, TypeScript, and Vite frontend is deployed on Vercel; its FastAPI API and MCP tools run as a Docker Compose service on a VPS. The default VPS runtime stores model artifacts in its persistent local `model_cache`; GCS model artifact storage is optional and requires additional integration. |
| [`Data Studio guide`](./Data%20Studio%20guide/) | Workflow for merging and enriching GAMA CSV files, then using the data in Google Sheets or BigQuery and Looker Studio. It also documents optional geospatial workflows, including GCS, raster data, and Google Earth Engine. |

## Where to start

- To explore or develop the static scenario dashboard, start with [`Dashboard/README.md`](./Dashboard/README.md).
- To deploy or develop the full-stack simulation app, start with [`Web App/README.md`](./Web%20App/README.md). For service details, see the [VPS guide](./Web%20App/VPS/README.md), [frontend guide](./Web%20App/frontend/README.md), [application structure](./Web%20App/STRUCTURE.md), and [model formulas and prediction flow](./Web%20App/MODEL.md).
- To prepare GAMA data for Looker Studio, start with [`Data Studio guide/README.md`](./Data%20Studio%20guide/README.md).

For shared authentication, bucket, and IAM setup for optional GCS workflows, see the [Google Cloud Storage setup guide](./Web%20App/GCS_SETUP.md).

## Security and deployment

- Do not commit `.env` files, API keys, GCP credentials, or other sensitive data.
- Keep `BACKEND_API_KEY` in server-side configuration; do not expose it to the browser.
- Use HTTPS in production. Bind the VPS service to `127.0.0.1:8080` behind Nginx or Caddy.
- GCS is optional. The default VPS service uses its persistent local model cache; GCS based raster workflows are documented separately in the Data Studio guide.

## Demo

[Star Farm Simulation Dashboard](https://star-farm.vercel.app/)
