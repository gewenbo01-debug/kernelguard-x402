#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import {
  auditLinuxManifest,
  calculateExposureRisk,
  evaluateCiGate,
  generateKernelFixtures,
  generatePatchPlan,
  getSampleAudit,
  getSampleCiGate,
  getSamplePatchPlan,
} from "../src/kernelEngine.js";
import { handleMcpRequest } from "../src/mcp.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--scan-dir")) {
  const rootDir = path.resolve(getArg("--scan-dir", "."));
  const files = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (["node_modules", ".git", ".next", "dist"].includes(ent.name)) continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (
        /(^Dockerfile|docker-compose.*\.ya?ml$|sysctl.*\.conf$|os-release$|\.(dockerfile|yml|yaml|conf)$)/i.test(ent.name)
      ) {
        files.push(p);
      }
    }
  }
  if (fs.existsSync(rootDir)) walk(rootDir);
  const combined = files.slice(0, 80).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const out = combined.trim()
    ? auditLinuxManifest({ manifestText: combined, environment: "ci-scan-dir" })
    : { ok: true, verdict: "PASS", readinessScore: 100, findingsCount: 0, findings: [] };
  console.log(JSON.stringify({ scannedFiles: files.length, ...out }, null, 2));
  if (out.verdict === "BLOCK") process.exitCode = 1;
} else if (args.includes("--audit")) {
  const target = getArg("--audit");
  if (args.includes("--sample") || !target) {
    const out = getSampleAudit("vulnerable_debian_host");
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    const out = auditLinuxManifest({ manifestText: text });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--patch")) {
  if (args.includes("--sample")) {
    console.log(JSON.stringify(getSamplePatchPlan(), null, 2));
  } else {
    const target = getArg("--patch");
    const text = target && fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target || "";
    console.log(JSON.stringify(generatePatchPlan({ manifestText: text, distro: getArg("--distro", "debian-12") }), null, 2));
  }
} else if (args.includes("--ci-gate")) {
  const out = getSampleCiGate();
  console.log(JSON.stringify(out, null, 2));
  if (out.gateVerdict === "FAIL_PR") process.exitCode = 1;
} else if (args.includes("--risk")) {
  console.log(
    JSON.stringify(
      calculateExposureRisk({
        hostsCount: Number(getArg("--hosts", "10")),
        exposedContainers: Number(getArg("--containers", "6")),
        monthlyCnappSpendUsd: Number(getArg("--cnapp", "1200")),
      }),
      null,
      2
    )
  );
} else if (args.includes("--fixtures")) {
  console.log(JSON.stringify(generateKernelFixtures(), null, 2));
} else {
  console.log(`KernelGuard x402 CLI (https://kernelguard.psyverse.fun)
Usage:
  kernelguard-x402 --stdio
  kernelguard-x402 --audit --sample
  kernelguard-x402 --scan-dir .
  kernelguard-x402 --patch --sample
  kernelguard-x402 --ci-gate --sample
  kernelguard-x402 --risk --hosts 10 --containers 6
`);
}
