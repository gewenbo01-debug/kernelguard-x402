import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  GITHUB_REPO_URL,
  HUB_URL,
  KERNELGUARD_GUIDES,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import {
  calculateExposureRisk,
  generateKernelFixtures,
  getSampleAudit,
  getSampleCiGate,
  getSamplePatchPlan,
} from "./kernelEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/kernel/audit`,
      pricing: "$0.002 USDC (Base)",
      description:
        "10-rule Linux glibc (CVE-2026-136270), ConfusedTCP (CVE-2026-157840), SUID, Dockerfile & sysctl exposure audit ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.auditAtomic,
        "10-Rule Linux Kernel & glibc Exposure Audit ($0.002 Base USDC)",
        `${baseUrl}/api/kernel/audit`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/kernel/patch-plan`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Generate zero-downtime chmod u-s /bin/su, pam_env, sysctl & distro libc6/kernel upgrade scripts ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.patchPlanAtomic,
        "Zero-Downtime glibc & Kernel Mitigation Script Generator ($0.003 Base USDC)",
        `${baseUrl}/api/kernel/patch-plan`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/kernel/ci-gate`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Evaluate Dockerfile, Compose & host manifests with pass/fail CI exit codes before image deploy ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.ciGateAtomic,
        "Dockerfile & Host Hardening CI Gate ($0.002 Base USDC)",
        `${baseUrl}/api/kernel/ci-gate`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/kernel/fixtures`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Calibrated CVE-2026-136270 glibc LPE, CVE-2026-157840 ConfusedTCP & hardened container fixtures ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.fixturesAtomic,
        "Calibrated Kernel & glibc Vulnerability Fixtures ($0.002 Base USDC)",
        `${baseUrl}/api/kernel/fixtures`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Linux glibc/Kernel Exposure Scanner & CI Hardening Gate`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/audit`,
    resources: endpoints.map((e) => e.url),
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Deterministic Linux glibc (CVE-2026-136270) & ConfusedTCP (CVE-2026-157840) exposure scanner, Dockerfile/sysctl CI gate & zero-downtime mitigation generator via x402 ($0.002), MCP & CLI.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
    x402: {
      network: "eip155:8453",
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      endpoints: [
        { path: "/api/kernel/audit", method: "POST", priceUsd: "0.002", amountAtomic: PRICING.auditAtomic },
        { path: "/api/kernel/patch-plan", method: "POST", priceUsd: "0.003", amountAtomic: PRICING.patchPlanAtomic },
        { path: "/api/kernel/ci-gate", method: "POST", priceUsd: "0.002", amountAtomic: PRICING.ciGateAtomic },
        { path: "/api/kernel/fixtures", method: "GET", priceUsd: "0.002", amountAtomic: PRICING.fixturesAtomic },
      ],
    },
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sampleAudit = getSampleAudit("vulnerable_debian_host");
  const samplePatch = getSamplePatchPlan();
  const sampleCi = getSampleCiGate();
  const sampleFixtures = generateKernelFixtures();

  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Linux glibc (CVE-2026-136270) & ConfusedTCP (CVE-2026-157840) Exposure Scanner, Dockerfile/Sysctl CI Gate & Zero-Downtime Mitigation Generator via x402 ($0.002) & MCP.",
      contact: { name: "Psyverse", url: PAYMENT_PORTAL },
      "x-guidance": `1. Test FREE /api/health, /api/sample/audit, /api/sample/patch-plan, /api/sample/ci-gate, /api/sample/risk, or /mcp first. 2. Paid x402 routes require EIP-3009 Base USDC to ${PAY_TO_ADDRESS} via PAYMENT-SIGNATURE ($0.002-$0.003). 3. Self-host the $19 KernelGuard Kit via POST /api/verify-tx.`,
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health and endpoint pricing",
          security: [],
          responses: { "200": { description: "Healthy service status JSON" } },
        },
      },
      "/api/sample/audit": {
        get: {
          operationId: "getSampleKernelAudit",
          summary: "Free calibrated 10-rule glibc & kernel exposure audit sample",
          security: [],
          responses: {
            "200": { description: "Sample kernel audit JSON", content: { "application/json": { example: sampleAudit } } },
          },
        },
      },
      "/api/sample/patch-plan": {
        get: {
          operationId: "getSamplePatchPlan",
          summary: "Free calibrated zero-downtime mitigation & distro patch script",
          security: [],
          responses: {
            "200": { description: "Sample mitigation plan", content: { "application/json": { example: samplePatch } } },
          },
        },
      },
      "/api/sample/ci-gate": {
        get: {
          operationId: "getSampleCiGate",
          summary: "Free calibrated Dockerfile & host hardening CI gate sample",
          security: [],
          responses: {
            "200": { description: "Sample CI gate JSON", content: { "application/json": { example: sampleCi } } },
          },
        },
      },
      "/api/sample/risk": {
        get: {
          operationId: "getSampleKernelRisk",
          summary: "Free fleet exposure & CNAPP savings benchmark",
          security: [],
          responses: {
            "200": { description: "Sample risk JSON", content: { "application/json": { example: calculateExposureRisk() } } },
          },
        },
      },
      "/api/kernel/audit": {
        post: {
          operationId: "auditLinuxManifest",
          summary: "Paid x402 ($0.002 Base USDC): 10-rule glibc, ConfusedTCP, Dockerfile & sysctl exposure audit",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: { amount: PRICING.auditAtomic, currency: "USDC", network: "eip155:8453" },
          },
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    manifestText: { type: "string" },
                    distro: { type: "string" },
                    kernelVersion: { type: "string" },
                    glibcVersion: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Paid kernel audit report" },
            "402": { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
      "/api/kernel/patch-plan": {
        post: {
          operationId: "generateKernelPatchPlan",
          summary: "Paid x402 ($0.003 Base USDC): zero-downtime chmod u-s, pam_env, sysctl & upgrade script",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: { amount: PRICING.patchPlanAtomic, currency: "USDC", network: "eip155:8453" },
          },
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    manifestText: { type: "string" },
                    distro: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Generated mitigation script + container guard YAML" },
            "402": { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
      "/api/kernel/ci-gate": {
        post: {
          operationId: "evaluateKernelCiGate",
          summary: "Paid x402 ($0.002 Base USDC): Dockerfile & Compose hardening CI gate",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: { amount: PRICING.ciGateAtomic, currency: "USDC", network: "eip155:8453" },
          },
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    manifestText: { type: "string" },
                    environment: { type: "string" },
                    failOnHigh: { type: "boolean" },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "CI gate verdict JSON" },
            "402": { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
      "/api/kernel/fixtures": {
        get: {
          operationId: "getKernelFixtures",
          summary: "Paid x402 ($0.002 Base USDC): calibrated glibc LPE & ConfusedTCP test fixtures",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: { amount: PRICING.fixturesAtomic, currency: "USDC", network: "eip155:8453" },
          },
          responses: {
            "200": { description: "Calibrated fixtures JSON", content: { "application/json": { example: sampleFixtures } } },
            "402": { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Deterministic Linux glibc (CVE-2026-136270) & ConfusedTCP (CVE-2026-157840) exposure scanner, Dockerfile/sysctl CI gate & zero-downtime mitigation generator.

## Free Verification & Playground Endpoints
- Service Health: ${baseUrl}/api/health
- Free Sample Audit: ${baseUrl}/api/sample/audit
- Free Mitigation Plan Sample: ${baseUrl}/api/sample/patch-plan
- Free CI Gate Sample: ${baseUrl}/api/sample/ci-gate
- Free Risk Benchmark: ${baseUrl}/api/sample/risk
- Remote Streamable HTTP MCP: ${baseUrl}/mcp
- MCP Well-Known Manifest: ${baseUrl}/.well-known/mcp.json
- OpenAPI 3.1 Spec: ${baseUrl}/openapi.json
- x402 Catalog: ${baseUrl}/.well-known/x402.json

## Paid x402 Endpoints (Base USDC eip155:8453 -> ${PAY_TO_ADDRESS})
- POST ${baseUrl}/api/kernel/audit ($0.002 USDC) — 10-rule glibc, ConfusedTCP, SUID, Dockerfile & sysctl audit
- POST ${baseUrl}/api/kernel/patch-plan ($0.003 USDC) — Zero-downtime chmod u-s, pam_env, sysctl & upgrade script
- POST ${baseUrl}/api/kernel/ci-gate ($0.002 USDC) — Dockerfile & Compose LPE CI gate
- GET ${baseUrl}/api/kernel/fixtures ($0.002 USDC) — Calibrated kernel & glibc vulnerability fixtures

## Self-Host MIT Kit ($19) or All-108-Kit Bundle ($59)
- Self-Host Kit ($19, 8 MIT files): ${baseUrl}/#kit
- All-108-Kit Bundle ($59 vs $2,252): ${HUB_URL}
- CLI & Local stdio MCP: npx -y github:gewenbo01-debug/kernelguard-x402 --stdio

## Developer Guides
${KERNELGUARD_GUIDES.map((g) => `- ${g.title}: ${baseUrl}/guides/${g.slug}`).join("\n")}
`;
}
