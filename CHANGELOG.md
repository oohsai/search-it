# Changelog

This project uses [Semantic Versioning](https://semver.org).

## 1.0.0 - 2026-12-14

### Changed

- Upgrade to Next.js 16, React 19 and Wrangler 4.
- The page calls its own `/api/search` by default, not the Cloudflare Worker.
- A server failure returns status 500, not 404.
- The Next.js API route uses the Node.js runtime, not the edge runtime.

### Added

- Tests, CI, security headers, a seed script and setup documentation.

### Fixed

- Short prefixes no longer lose results.
- The production origin now passes CORS.
- The search box handles errors and late responses.
- The seed script waits for the write and reports failures.
