# Contributing to Agri Labor Connect Pro

1. Copy `.env.example` in both `agri-labor-connect-pro/backend` and `agri-labor-connect-pro/frontend`.
2. Never commit `.env` files, MongoDB connection strings, JWT secrets, or Google Maps API keys.
3. Run backend tests and frontend build before submitting a pull request:

```bash
cd agri-labor-connect-pro/backend && npm ci && npm test
cd ../frontend && npm ci && npm run build
```
