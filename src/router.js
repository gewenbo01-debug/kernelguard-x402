import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CANONICAL_URL,
  KERNELGUARD_GUIDES,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { buildLlmsTxt, buildMcpManifest, buildOpenApiSpec, buildX402Catalog } from "./discovery.js";
import {
  auditLinuxManifest,
  calculateExposureRisk,
  evaluateCiGate,
  generateKernelFixtures,
  generatePatchPlan,
  getSampleAudit,
  getSampleCiGate,
  getSamplePatchPlan,
  validateKernelInput,
} from "./kernelEngine.js";
import { MCP_TOOLS, handleMcpRequest } from "./mcp.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import {
  buildSampleZipBuffer,
  buildZipBuffer,
  getKitManifest,
  verifyKitToken,
  verifyOnChainStablecoinOrder,
} from "./txVerifier.js";
import {
  buildCompactPaymentHeader,
  buildPaymentRequiredBody,
  encodeBase64Json,
  extractPaymentHeader,
  verifyAndSettleX402,
} from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Authorization",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function sendRaw(req, res, statusCode, body, headers = {}) {
  res.writeHead(statusCode, corsHeaders(headers));
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(body);
}

function sendJson(req, res, statusCode, data, extraHeaders = {}) {
  sendRaw(req, res, statusCode, JSON.stringify(data, null, 2), {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
}

function sendHtml(req, res, statusCode, html) {
  sendRaw(req, res, statusCode, html, {
    "Content-Type": "text/html; charset=utf-8",
  });
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (host.includes("kernelguard.psyverse.fun")) return CANONICAL_URL;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (host.startsWith("127.0.0.1") || host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function handlePaidX402Route({
  req,
  res,
  baseUrl,
  amountAtomic,
  description,
  bazaarMeta,
  validateInput,
  runner,
}) {
  const resourceUrl = `${baseUrl}${new URL(req.url, baseUrl).pathname}`;
  const paymentPayload = extractPaymentHeader(req.headers);

  if (!paymentPayload) {
    const body = buildPaymentRequiredBody({ amountAtomic, resourceUrl, description, bazaarMeta });
    const encoded = encodeBase64Json(body);
    return sendJson(req, res, 402, body, {
      "PAYMENT-REQUIRED":
        encoded.length <= 8192 ? encoded : buildCompactPaymentHeader({ amountAtomic, resourceUrl, description }),
    });
  }

  const inputCheck = validateInput ? validateInput() : { ok: true };
  if (inputCheck && !inputCheck.ok) {
    return sendJson(req, res, 400, { error: inputCheck.error || "Invalid input" });
  }

  let settled;
  try {
    settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
  } catch (err) {
    return sendJson(req, res, 400, { error: err?.message || "Invalid payment payload" });
  }

  if (!settled.ok) {
    const body = {
      ...buildPaymentRequiredBody({ amountAtomic, resourceUrl, description, bazaarMeta }),
      verificationFailedReason: settled.error,
    };
    const encoded = encodeBase64Json(body);
    return sendJson(req, res, 402, body, {
      "PAYMENT-REQUIRED":
        encoded.length <= 8192 ? encoded : buildCompactPaymentHeader({ amountAtomic, resourceUrl, description }),
    });
  }

  const result = await runner();
  const receiptHeader = encodeBase64Json({
    success: true,
    settlement: settled.settlement,
  });
  return sendJson(req, res, 200, { ...result, paymentSettled: true }, {
    "PAYMENT-RESPONSE": receiptHeader,
    "X-PAYMENT-RESPONSE": receiptHeader,
  });
}

function servePublicAsset(req, res, filename, contentType) {
  const filePath = path.join(PUBLIC_DIR, filename);
  if (!fs.existsSync(filePath)) return false;
  const buf = fs.readFileSync(filePath);
  sendRaw(req, res, 200, buf, {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=3600",
  });
  return true;
}

export async function routeRequest(req, res) {
  try {
    if (req.method === "OPTIONS") {
      res.writeHead(204, corsHeaders());
      res.end();
      return;
    }

    const baseUrl = getBaseUrl(req);
    const parsedUrl = new URL(req.url || "/", baseUrl);
    const pathname = parsedUrl.pathname;

    if (pathname === "/" && (req.method === "GET" || req.method === "HEAD")) {
      return sendHtml(req, res, 200, renderHomePage());
    }
    if (pathname === "/icon.svg" && (req.method === "GET" || req.method === "HEAD")) {
      if (servePublicAsset(req, res, "icon.svg", "image/svg+xml")) return;
    }
    if (pathname === "/og.png" && (req.method === "GET" || req.method === "HEAD")) {
      if (servePublicAsset(req, res, "og.png", "image/png")) return;
    }
    if (pathname === "/robots.txt" && (req.method === "GET" || req.method === "HEAD")) {
      return sendRaw(req, res, 200, `User-agent: *\nAllow: /\nSitemap: ${CANONICAL_URL}/sitemap.xml\n`, {
        "Content-Type": "text/plain; charset=utf-8",
      });
    }
    if (pathname === "/sitemap.xml" && (req.method === "GET" || req.method === "HEAD")) {
      const urls = [`${CANONICAL_URL}/`, ...KERNELGUARD_GUIDES.map((g) => `${CANONICAL_URL}/guides/${g.slug}`)];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `  <url><loc>${u}</loc></url>`)
        .join("\n")}\n</urlset>`;
      return sendRaw(req, res, 200, xml, { "Content-Type": "application/xml; charset=utf-8" });
    }
    if (pathname === "/llms.txt" && (req.method === "GET" || req.method === "HEAD")) {
      return sendRaw(req, res, 200, buildLlmsTxt(baseUrl), { "Content-Type": "text/plain; charset=utf-8" });
    }
    if (pathname === "/openapi.json" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildOpenApiSpec(baseUrl));
    }
    if ((pathname === "/.well-known/x402" || pathname === "/.well-known/x402.json") && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildX402Catalog(baseUrl));
    }
    if ((pathname === "/.well-known/mcp.json" || pathname === "/.well-known/mcp") && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildMcpManifest(baseUrl));
    }

    if (pathname.startsWith("/guides/") && (req.method === "GET" || req.method === "HEAD")) {
      const slug = pathname.replace("/guides/", "").replace(/\/+$/, "");
      const guide = KERNELGUARD_GUIDES.find((g) => g.slug === slug);
      if (guide) return sendHtml(req, res, 200, renderGuidePage(guide));
    }

    if (pathname === "/report" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "vulnerable_debian_host";
      return sendHtml(req, res, 200, renderReportPage(scenario, getSampleAudit(scenario)));
    }
    if (pathname === "/badge.svg" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "hardened_host_manifest";
      return sendRaw(req, res, 200, renderBadgeSvg(getSampleAudit(scenario)), {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      });
    }

    if (pathname === "/api/health" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, {
        ok: true,
        service: SERVICE_NAME,
        serviceId: SERVICE_ID,
        version: SERVICE_VERSION,
        canonicalUrl: CANONICAL_URL,
        payTo: PAY_TO_ADDRESS,
        network: "eip155:8453",
        pricing: PRICING,
        mcpTools: MCP_TOOLS.length,
        kit: getKitManifest(),
      });
    }
    if (pathname === "/api/kit-manifest" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, getKitManifest());
    }
    if (pathname === "/api/sample/audit" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "vulnerable_debian_host";
      return sendJson(req, res, 200, getSampleAudit(scenario));
    }
    if (pathname === "/api/sample/patch-plan" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, getSamplePatchPlan());
    }
    if (pathname === "/api/sample/ci-gate" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, getSampleCiGate());
    }
    if (pathname === "/api/sample/risk" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, calculateExposureRisk({
        hostsCount: Number(parsedUrl.searchParams.get("hostsCount") || 10),
        exposedContainers: Number(parsedUrl.searchParams.get("exposedContainers") || 6),
        monthlyCnappSpendUsd: Number(parsedUrl.searchParams.get("monthlyCnappSpendUsd") || 1200),
      }));
    }
    if (pathname === "/api/sample-kit" && (req.method === "GET" || req.method === "HEAD")) {
      const buf = buildSampleZipBuffer();
      return sendRaw(req, res, 200, buf, {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="kernelguard-sample-kit.zip"',
      });
    }

    if (pathname === "/api/preview" && req.method === "POST") {
      const body = await readJsonBody(req);
      const mode = body.mode || "audit";
      if (mode === "patch-plan") {
        if (body.manifestText || body.distro) return sendJson(req, res, 200, generatePatchPlan(body));
        return sendJson(req, res, 200, getSamplePatchPlan());
      }
      if (mode === "ci-gate") {
        if (body.manifestText) return sendJson(req, res, 200, evaluateCiGate(body));
        return sendJson(req, res, 200, getSampleCiGate());
      }
      if (mode === "risk") return sendJson(req, res, 200, calculateExposureRisk(body));
      if (body.manifestText || body.kernelVersion || body.glibcVersion) {
        const check = validateKernelInput(body);
        if (!check.ok) return sendJson(req, res, 400, { error: check.error });
        return sendJson(req, res, 200, auditLinuxManifest(body));
      }
      return sendJson(req, res, 200, getSampleAudit(body.scenario || "vulnerable_debian_host"));
    }

    if (pathname === "/api/verify-tx" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = await verifyOnChainStablecoinOrder({ chain: body.chain, txHash: body.txHash });
      return sendJson(req, res, result.ok ? 200 : 400, result);
    }

    if (pathname === "/api/download-kit" && (req.method === "GET" || req.method === "HEAD")) {
      const token = parsedUrl.searchParams.get("token") || "";
      const check = verifyKitToken(token);
      if (!check.valid) return sendJson(req, res, 403, { error: check.reason });
      const zipBuf = buildZipBuffer();
      return sendRaw(req, res, 200, zipBuf, {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="kernelguard-mitigation-kit-v1.0.zip"',
      });
    }

    if (pathname === "/api/kernel/audit" && (req.method === "POST" || req.method === "GET")) {
      const body = req.method === "POST" ? await readJsonBody(req) : {};
      const sampleAudit = getSampleAudit("vulnerable_debian_host");
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.auditAtomic,
        description: "10-Rule Linux Kernel & glibc Exposure Audit ($0.002 Base USDC)",
        bazaarMeta: {
          method: "POST",
          name: "KernelGuard 10-Rule Linux & glibc Audit",
          bodyParams: {
            manifestText: 'PRETTY_NAME="Debian GNU/Linux 12"\nuname -r: 6.1.0-28-amd64\nii libc6:amd64 2.36-9+deb12u7',
            environment: "production",
          },
          outputExample: {
            ok: true,
            verdict: sampleAudit.verdict,
            readinessScore: sampleAudit.readinessScore,
            findingsCount: sampleAudit.findingsCount,
            estimatedIncidentExposureUsd: sampleAudit.riskProjection.estimatedIncidentExposureUsd,
          },
        },
        validateInput: () => (Object.keys(body).length ? validateKernelInput(body) : { ok: true }),
        runner: async () =>
          body.manifestText || body.kernelVersion || body.glibcVersion || body.distro
            ? auditLinuxManifest(body)
            : getSampleAudit(body.scenario || "vulnerable_debian_host"),
      });
    }

    if (pathname === "/api/kernel/patch-plan" && (req.method === "POST" || req.method === "GET")) {
      const body = req.method === "POST" ? await readJsonBody(req) : {};
      const samplePatch = getSamplePatchPlan();
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.patchPlanAtomic,
        description: "Zero-Downtime glibc & Kernel Mitigation Script Generator ($0.003 Base USDC)",
        bazaarMeta: {
          method: "POST",
          name: "KernelGuard Zero-Downtime Mitigation Script Generator",
          bodyParams: {
            manifestText: 'PRETTY_NAME="Debian GNU/Linux 12"\nuname -r: 6.1.0-28-amd64',
            distro: "debian-12",
          },
          outputExample: {
            ok: true,
            prePatchVerdict: samplePatch.prePatchVerdict,
            distroFamily: samplePatch.distroFamily,
            expectedPostPatchScore: samplePatch.expectedPostPatchScore,
          },
        },
        validateInput: () => (Object.keys(body).length ? validateKernelInput(body) : { ok: true }),
        runner: async () =>
          body.manifestText || body.distro ? generatePatchPlan(body) : getSamplePatchPlan(),
      });
    }

    if (pathname === "/api/kernel/ci-gate" && (req.method === "POST" || req.method === "GET")) {
      const body = req.method === "POST" ? await readJsonBody(req) : {};
      const sampleCi = getSampleCiGate();
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.ciGateAtomic,
        description: "Dockerfile & Host Hardening CI Gate ($0.002 Base USDC)",
        bazaarMeta: {
          method: "POST",
          name: "KernelGuard Dockerfile & Host CI Gate",
          bodyParams: {
            manifestText: "FROM ubuntu:latest\nprivileged: true",
            environment: "github-pr",
            failOnHigh: true,
          },
          outputExample: {
            ok: true,
            gateVerdict: sampleCi.gateVerdict,
            exitCode: sampleCi.exitCode,
            readinessScore: sampleCi.readinessScore,
          },
        },
        validateInput: () => (Object.keys(body).length ? validateKernelInput(body) : { ok: true }),
        runner: async () => (body.manifestText ? evaluateCiGate(body) : getSampleCiGate()),
      });
    }

    if (pathname === "/api/kernel/fixtures" && (req.method === "GET" || req.method === "POST")) {
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.fixturesAtomic,
        description: "Calibrated Kernel & glibc Vulnerability Fixtures ($0.002 Base USDC)",
        bazaarMeta: {
          method: "GET",
          name: "KernelGuard Calibrated CVE-2026-136270 & ConfusedTCP Fixtures",
          queryParams: { scenario: "all" },
          outputExample: {
            ok: true,
            fixturesCount: 4,
            sampleVerdict: "BLOCK",
            postMitigationVerdict: "PASS",
          },
        },
        runner: async () => generateKernelFixtures(),
      });
    }

    if (pathname === "/mcp") {
      if (req.method === "GET" || req.method === "HEAD") {
        return sendJson(req, res, 200, {
          ok: true,
          transport: "streamable-http",
          service: SERVICE_ID,
          version: SERVICE_VERSION,
          tools: MCP_TOOLS,
        });
      }
      if (req.method === "POST") {
        let rpc;
        try {
          rpc = await readJsonBody(req);
        } catch {
          return sendJson(req, res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
        }
        const reply = await handleMcpRequest(rpc, { baseUrl, headers: req.headers });
        if (reply === null) {
          res.writeHead(204, corsHeaders());
          res.end();
          return;
        }
        return sendJson(req, res, 200, reply);
      }
    }

    return sendJson(req, res, 404, { error: "Not found", path: pathname });
  } catch (err) {
    return sendJson(req, res, 500, { error: err?.message || "Internal server error" });
  }
}
