# Contributing to Nivaas (`CONTRIBUTING.md`)

Thank you for contributing to Nivaas!

## Development Workflow

1. Fork/clone the repository and install dependencies in both workspaces:
   ```powershell
   npm --prefix server install
   npm --prefix client install
   ```
2. Copy `.env.example` to `.env` in both `server/` and `client/` and fill in local credentials (never commit `.env` files).
3. Keep TypeScript strict mode clean (`npm run typecheck`) and ensure all tests pass (`npm run test:server` and `npm run test:client`) before opening a pull request.

## Engineering Standards

- Maintain thin controllers and put business logic in `server/src/services/`.
- Validate all inputs with Zod schemas.
- Never fabricate market data or bypass server-side authorization checks.
- Escape any dynamic values inserted into HTML templates or Leaflet popups.
- Write Vitest tests alongside every new feature or bug fix.
