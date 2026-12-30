import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  auditLinuxManifest,
  calculateExposureRisk,
  evaluateCiGate,
  generatePatchPlan,
  getSampleAudit,
  getSampleCiGate,
  getSamplePatchPlan,
  validateKernelInput,
} from "./kernelEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "audit_linux_manifest",
    description:
      "Deterministic 10-rule Linux host, Dockerfile, os-release, uname -r, dpkg/rpm, and sysctl scanner catching CVE-2026-136270 glibc OUTPUT_CHARSET=UTF-7 su root bugs, CVE-2026-157840 ConfusedTCP kernel 3.6-7.4 exposure, SUID binaries, and root containers.",
    annotations: {
      title: "10-Rule Linux glibc & Kernel Audit",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        manifestText: { type: "string", maxLength: 524288, description: "Dockerfile, os-release, uname -r, dpkg/rpm output, or sysctl.conf" },
        distro: { type: "string", description: "Optional distro hint (debian-12, ubuntu-24.04, rhel-9, alpine-3.20)" },
        kernelVersion: { type: "string", description: "Optional Linux uname -r kernel version string (e.g. 6.1.0-28-amd64)" },
        glibcVersion: { type: "string", description: "Optional glibc/libc6 version string (e.g. 2.36)" },
        environment: { type: "string", description: "Target environment label (production, staging, ci)" },
        hostsCount: { type: "number", minimum: 1, description: "Host count for blast-radius estimate" },
        sample: { type: "boolean", description: "Return calibrated vulnerable Debian 12 audit sample" },
      },
    },
  },
  {
    name: "generate_kernel_patch_plan",
    description:
      "Generate an immediately executable zero-downtime mitigation and distro upgrade script (chmod u-s /bin/su, pam_env OUTPUT_CHARSET strip, 99-kernelguard-sysctl.conf, and libc6/kernel upgrade) plus hardened Compose YAML.",
    annotations: {
      title: "Zero-Downtime glibc & ConfusedTCP Mitigation Plan",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        manifestText: { type: "string", maxLength: 524288, description: "Host or container manifest snippet" },
        distro: { type: "string", description: "Distro family hint (debian, ubuntu, rhel, fedora, alpine)" },
        sample: { type: "boolean", description: "Return calibrated Debian 12 mitigation script sample" },
      },
    },
  },
  {
    name: "evaluate_container_ci_gate",
    description:
      "Evaluate a Dockerfile, docker-compose.yml, or host snapshot against pass/fail CI exit policies, or compute annual CNAPP SaaS savings vs self-hosted KernelGuard.",
    annotations: {
      title: "Dockerfile & Host Hardening CI Gate",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        manifestText: { type: "string", maxLength: 524288, description: "Dockerfile, Compose YAML, or host config snippet" },
        environment: { type: "string", description: "CI or preview environment label" },
        failOnHigh: { type: "boolean", description: "Fail PR on HIGH findings in addition to CRITICAL" },
        hostsCount: { type: "number", minimum: 1, description: "Linux host count for exposure & CNAPP ROI math" },
        monthlyCnappSpendUsd: { type: "number", minimum: 0, description: "Current monthly CNAPP SaaS spend" },
        sample: { type: "boolean", description: "Return calibrated CI gate sample" },
      },
    },
  },
  {
    name: "get_kernelguard_health",
    description: "Check KernelGuard x402 service health, Base USDC treasury address & Linux audit readiness.",
    annotations: {
      title: "KernelGuard Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

async function runWithOptionalX402({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const paymentPayload = extractPaymentHeader(headers);
  if (paymentPayload) {
    const resourceUrl = `${baseUrl}${pathname}`;
    const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
    if (!settled.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description })) }],
      };
    }
  }
  const output = await runner();
  return {
    content: [{ type: "text", text: JSON.stringify(output, null, 2) }],
  };
}

const SUPPORTED_PROTOCOL_VERSIONS = ["2026-07-28", "2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_INSTRUCTIONS =
  "Use get_kernelguard_health, audit_linux_manifest, generate_kernel_patch_plan, and evaluate_container_ci_gate to detect CVE-2026-136270 glibc LPE, CVE-2026-157840 ConfusedTCP kernel exposure, and Dockerfile/sysctl weaknesses. Sample queries run free; paid x402 headers settle via Base USDC.";

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  }

  const { id, method, params } = rpc;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    const requested = typeof params?.protocolVersion === "string" ? params.protocolVersion.trim() : "";
    const negotiated = SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : SUPPORTED_PROTOCOL_VERSIONS[0];
    return jsonRpcResult(id, {
      protocolVersion: negotiated,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
      instructions: SERVER_INSTRUCTIONS,
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOL_LIST });
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    if (name === "get_kernelguard_health") {
      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              ok: true,
              service: SERVICE_NAME,
              version: SERVICE_VERSION,
              endpoint: `${baseUrl}/mcp`,
              x402PricingUsd: { audit: PRICING.auditUsd, patchPlan: PRICING.patchPlanUsd, ciGate: PRICING.ciGateUsd },
            }),
          },
        ],
      });
    }

    if (name === "audit_linux_manifest") {
      const check = validateKernelInput(args);
      if (!check.ok && !args.sample) {
        return jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(getSampleAudit("vulnerable_debian_host"), null, 2) }] });
      }
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/kernel/audit",
        amountAtomic: PRICING.auditAtomic,
        description: "10-Rule Linux Kernel & glibc Exposure Audit ($0.002 Base USDC)",
        runner: async () => (args.sample ? getSampleAudit("vulnerable_debian_host") : auditLinuxManifest(args)),
      });
      return jsonRpcResult(id, res);
    }

    if (name === "generate_kernel_patch_plan") {
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/kernel/patch-plan",
        amountAtomic: PRICING.patchPlanAtomic,
        description: "Zero-Downtime glibc & Kernel Mitigation Script Generator ($0.003 Base USDC)",
        runner: async () => (args.sample || (!args.manifestText && !args.distro) ? getSamplePatchPlan() : generatePatchPlan(args)),
      });
      return jsonRpcResult(id, res);
    }

    if (name === "evaluate_container_ci_gate") {
      if (typeof args.hostsCount === "number" || typeof args.monthlyCnappSpendUsd === "number") {
        return jsonRpcResult(id, {
          content: [{ type: "text", text: JSON.stringify(calculateExposureRisk(args), null, 2) }],
        });
      }
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/kernel/ci-gate",
        amountAtomic: PRICING.ciGateAtomic,
        description: "Dockerfile & Host Hardening CI Gate ($0.002 Base USDC)",
        runner: async () => (args.sample || !args.manifestText ? getSampleCiGate() : evaluateCiGate(args)),
      });
      return jsonRpcResult(id, res);
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
  }

  return jsonRpcError(id, -32601, `Unsupported method: ${method}`);
}
