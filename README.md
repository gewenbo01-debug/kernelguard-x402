# KernelGuard x402 — Linux glibc (`CVE-2026-136270`) & ConfusedTCP (`CVE-2026-157840`) Scanner

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-kernelguard-x402-bc8f70de/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-kernelguard-x402-bc8f70de)

Zero-dependency `<5ms` Linux host, `Dockerfile`, `os-release`, `dpkg`/`rpm`, and `sysctl` exposure firewall + zero-downtime mitigation generator, served via Web UI, Streamable HTTP MCP (`/mcp`), Base USDC x402 API, and offline CLI (`--stdio` / `--scan-dir`).

## Links

- **Live:** [kernelguard.psyverse.fun](https://kernelguard.psyverse.fun)
- **GitHub:** [github.com/gewenbo01-debug/kernelguard-x402](https://github.com/gewenbo01-debug/kernelguard-x402)
- **Hub / All-108-Kit Bundle:** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)
- **Sovereign Payment:** [psyverse.fun/payment](https://psyverse.fun/payment)

## Quick Start

```bash
# 1. Zero-network offline scan in CI or local repo
npx -y github:gewenbo01-debug/kernelguard-x402 --audit --sample
npx -y github:gewenbo01-debug/kernelguard-x402 --patch --sample

# 2. Local stdio MCP (Cursor / Claude Desktop / Claude Code)
npx -y github:gewenbo01-debug/kernelguard-x402 --stdio
```

## Paid x402 Endpoints (Base USDC `eip155:8453`)

- `POST /api/kernel/audit` (`$0.002`) — 10-rule Linux glibc, ConfusedTCP, SUID, Dockerfile & sysctl audit
- `POST /api/kernel/patch-plan` (`$0.003`) — Zero-downtime `chmod u-s /bin/su`, `pam_env`, `sysctl` & upgrade script
- `POST /api/kernel/ci-gate` (`$0.002`) — Pre-merge Dockerfile & Compose LPE CI gate
- `GET /api/kernel/fixtures` (`$0.002`) — Calibrated CVE-2026-136270 & ConfusedTCP fixtures
