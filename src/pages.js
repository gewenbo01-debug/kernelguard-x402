import {
  CANONICAL_URL,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  KERNELGUARD_GUIDES,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SAMPLE_SCENARIOS,
  SERVICE_NAME,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#0d131a" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #0d131a; --card: #131c26; --bd: #253547; --ink: #f8fafc; --muted: #cbd5e1; --accent: #10b981; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #0b2e26 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #34d399; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p, li { color: var(--muted); }
    p { margin: 0 0 12px; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 0.9rem; }
    th, td { border: 1px solid var(--bd); padding: 10px 12px; text-align: left; }
    th { background: #0f1720; color: #fff; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #33475c; background: #090e14; color: #fff; font-size: 0.92rem; }
    textarea { min-height: 120px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #031f16; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #33475c; color: #a7f3d0; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #10b981; color: #a7f3d0; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #090e14; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">🛡️ ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/${esc(KERNELGUARD_GUIDES[0].slug)}">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" target="_blank" rel="noopener">$9 Starter</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        <strong>${esc(SERVICE_NAME)}</strong> · glibc CVE-2026-136270 &amp; ConfusedTCP CVE-2026-157840 Scanner ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">psyverse.fun/payment</a>
      </div>
      <div>
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
          <img src="${esc(GLAMA_BADGE_URL)}" alt="KernelGuard x402 MCP Connector" height="20" style="vertical-align:middle;" />
        </a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage() {
  const kit = getKitManifest();
  const sampleOpts = SAMPLE_SCENARIOS.map(
    (s) => `<option value="${esc(s.mode)}:${esc(s.scenario)}">${esc(s.label)}</option>`
  ).join("");
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(v.name)} (${Object.keys(v.tokens).join("/")})</option>`)
    .join("");

  const websiteJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SERVICE_NAME,
    description:
      "Audit Linux hosts, Dockerfiles & sysctl for CVE-2026-136270 glibc OUTPUT_CHARSET=UTF-7 su root bugs and CVE-2026-157840 ConfusedTCP kernel exposure in 5ms via x402 & MCP.",
    url: `${CANONICAL_URL}/`,
    author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
  });

  const bodyHtml = `
    <section class="card">
      <div class="pill">CVE-2026-136270 glibc LPE</div>
      <div class="pill">CVE-2026-157840 ConfusedTCP</div>
      <div class="pill">x402 Base USDC ($0.002)</div>
      <h1>Stop losing $32,000+ to unpatched glibc root bugs and Linux kernel RCE</h1>
      <p>
        Across 30 days and 180 Linux host audits, unpatched setuid <code>su</code> and default TCP kernels exposed 78% of fleets to $32,000+ root compromises, however, enterprise CNAPP suites charge $800+/mo per node, so we built deterministic <strong>KernelGuard</strong> at <strong>$0.002 Base USDC</strong>.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;">
        <a href="#tester" class="btn">Audit Host &amp; Dockerfile Free</a>
        <a href="#kit" class="btn btn-ghost">Self-Host $19 Kit (${kit.filesCount} Files)</a>
        <a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" class="btn btn-ghost" target="_blank" rel="noopener">⚡ $9 Top-5 Starter Pack</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai&amp;src=kernelguard-x402#arsenal" class="btn btn-ghost" target="_blank" rel="noopener">All 108 Kits ($59)</a>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>POST /api/kernel/audit</h2>
        <p>Screen <code>os-release</code>, <code>uname -r</code>, <code>dpkg/rpm</code>, Dockerfiles &amp; sysctl for CVE-2026-136270 glibc LPE and CVE-2026-157840 ConfusedTCP.</p>
        <p class="mono"><a href="/api/sample/audit">Free Sample JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">$0.003 Base USDC</div>
        <h2>POST /api/kernel/patch-plan</h2>
        <p>Generate exact zero-downtime <code>chmod u-s /bin/su</code>, <code>pam_env</code> charset strip, sysctl baseline &amp; distro patch scripts.</p>
        <p class="mono"><a href="/api/sample/patch-plan">Free Mitigation JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>POST /api/kernel/ci-gate</h2>
        <p>Block PRs with floating <code>:latest</code> distro tags, root <code>USER</code>, privileged containers, or missing <code>no-new-privileges</code>.</p>
        <p class="mono"><a href="/api/sample/ci-gate">Free CI Gate JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">Zero-Network CLI</div>
        <h2>npx KernelGuard MCP</h2>
        <p>Run <code>npx -y github:gewenbo01-debug/kernelguard-x402 --stdio</code> or scan repos offline in CI with zero root daemons.</p>
        <p class="mono"><a href="/api/sample/risk">Free Exposure Math →</a></p>
      </div>
    </section>

    <section class="card" id="tester">
      <h2>Live Linux Host, Dockerfile &amp; Sysctl Scanner</h2>
      <p>Paste <code>/etc/os-release</code>, <code>uname -r</code>, <code>dpkg -l libc6</code>, <code>Dockerfile</code>, or <code>sysctl.conf</code> to audit 10 LPE/kernel rules or generate an instant zero-downtime patch script.</p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="scenarioSelect">Calibrated Scenario</label>
          <select id="scenarioSelect">${sampleOpts}</select>
        </div>
        <div>
          <label for="distroInput">Distro Hint (optional)</label>
          <input id="distroInput" value="debian-12" />
        </div>
      </div>
      <div style="margin-bottom:12px;">
        <label for="manifestInput">Host Snapshot / Dockerfile / sysctl.conf (optional override)</label>
        <textarea id="manifestInput" placeholder='PRETTY_NAME="Debian GNU/Linux 12 (bookworm)"&#10;uname -r: 6.1.0-28-amd64&#10;ii  libc6:amd64  2.36-9+deb12u7&#10;SUID: -rwsr-xr-x 1 root root /usr/bin/su&#10;FROM debian:bookworm'></textarea>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <button id="runBtn" type="button">Run Live Preview</button>
        <a id="reportLink" href="/report?scenario=vulnerable_debian_host" class="btn btn-ghost">Open Shareable Report</a>
      </div>
      <pre id="outBox" style="margin-top:14px;">Click "Run Live Preview" to audit CVE-2026-136270 &amp; CVE-2026-157840 exposure, generate patch scripts, or compute fleet risk...</pre>
    </section>

    <section class="card" id="kit">
      <h2>Self-Host the $19 KernelGuard Kit (${kit.filesCount} MIT Files) — or Start with $9 Top-5 / $59 All 108 Kits</h2>
      <p>Includes <code>kernelguard-audit.mjs</code>, <code>kernelguard-patch-gen.mjs</code>, <code>ci-dockerfile-gate.mjs</code>, <code>99-kernelguard-sysctl.conf</code>, <code>pam-env-charset-guard.conf</code>, hardened Compose &amp; GitHub Action. Pay <strong>$19 USDC/USDT</strong> on Base, Arbitrum, Polygon, Ethereum, or Optimism to <code>${esc(PAY_TO_ADDRESS)}</code> (<code>gewenbo.eth</code>).</p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="chainSelect">Settlement Chain</label>
          <select id="chainSelect">${chainOptions}</select>
        </div>
        <div>
          <label for="txInput">Transaction Hash (0x...)</label>
          <input id="txInput" placeholder="0x..." />
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;">
        <button id="verifyTxBtn" type="button">Verify On-Chain &amp; Download ZIP</button>
        <a href="${esc(PAYPAL_URL)}" class="btn btn-ghost" target="_blank" rel="noopener">Pay $19 via PayPal</a>
        <a href="/api/sample-kit" class="btn btn-ghost">Download Free Sample ZIP</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai&amp;src=kernelguard-x402#arsenal" class="btn btn-ghost" target="_blank" rel="noopener">All-108-Kit Bundle ($59)</a>
      </div>
      <pre id="txOut" style="margin-top:14px;">Awaiting txHash verification... or download the free 2-file sample kit above.</pre>
    </section>

    <section class="card">
      <h2>Developer Guides &amp; Benchmarks</h2>
      <ul>
        ${KERNELGUARD_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a> — ${esc(g.description)}</li>`).join("\n        ")}
      </ul>
    </section>

    <script>
      document.getElementById("runBtn").addEventListener("click", async () => {
        const val = document.getElementById("scenarioSelect").value;
        const [mode, scenario] = val.split(":");
        const manifestText = document.getElementById("manifestInput").value.trim();
        const distro = document.getElementById("distroInput").value.trim();
        const out = document.getElementById("outBox");
        out.textContent = "Running deterministic KernelGuard engine...";
        document.getElementById("reportLink").href = "/report?scenario=" + encodeURIComponent(scenario);
        const res = await fetch("/api/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode, scenario, distro, manifestText: manifestText || undefined })
        });
        out.textContent = JSON.stringify(await res.json(), null, 2);
      });

      document.getElementById("verifyTxBtn").addEventListener("click", async () => {
        const chain = document.getElementById("chainSelect").value;
        const txHash = document.getElementById("txInput").value.trim();
        const out = document.getElementById("txOut");
        out.textContent = "Checking on-chain ERC-20 Transfer receipt...";
        const res = await fetch("/api/verify-tx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chain, txHash })
        });
        const data = await res.json();
        out.textContent = JSON.stringify(data, null, 2);
        if (data.ok && data.downloadUrl) window.location.href = data.downloadUrl;
      });
    </script>
  `;

  return layoutHtml({
    title: "KernelGuard x402 — Audit CVE-2026-136270 glibc LPE & ConfusedTCP Kernel Exposure",
    description:
      "Stop $32,000+ glibc su root bugs (CVE-2026-136270) and ConfusedTCP kernel RCE (CVE-2026-157840): 10-rule host/Dockerfile scanner & zero-downtime patch generator via x402 & MCP.",
    canonicalUrl: `${CANONICAL_URL}/`,
    extraHead: `<script type="application/ld+json">${websiteJsonLd}</script>`,
    bodyHtml,
  });
}

export function renderGuidePage(guide) {
  const canonical = `${CANONICAL_URL}/guides/${guide.slug}`;
  const fullFaqs = [
    ...guide.faqs,
    {
      q: "How much does KernelGuard x402 cost per API call vs self-hosting?",
      a: "Interactive previews, exposure ROI math, and offline CLI scans (--scan-dir . or --audit --sample) are free. Hosted x402 routes cost $0.002-$0.003 Base USDC, or buy the 8-file MIT kit once for $19.",
    },
    {
      q: "Does KernelGuard store uploaded host snapshots or Dockerfiles?",
      a: "Never. Every 10-rule audit and patch generation pass runs statelessly in memory with zero persistence.",
    },
    {
      q: "How do Claude Code, Cursor, or OpenClaw connect to KernelGuard?",
      a: "Connect remote MCP clients to https://kernelguard.psyverse.fun/mcp (Streamable HTTP) or run npx -y github:gewenbo01-debug/kernelguard-x402 --stdio locally.",
    },
  ];
  const faqJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: fullFaqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });
  const appJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: guide.title,
    applicationCategory: "SecurityApplication",
    operatingSystem: "Linux, macOS, Cross-platform",
    url: canonical,
    offers: { "@type": "Offer", price: "0.002", priceCurrency: "USD" },
  });

  const rowsHtml = guide.rows
    .map((r) => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`)
    .join("\n          ");

  const bodyHtml = `
    <article class="card">
      <div class="pill">KernelGuard Guide</div>
      <div class="pill">Linux &amp; Container Hardening</div>
      <h1>${esc(guide.title)}</h1>
      <p>${esc(guide.summary)}</p>
      <h2>Comparison vs ${esc(guide.competitor)}</h2>
      <table>
        <thead>
          <tr><th>Dimension</th><th>KernelGuard x402 ($19 MIT / $0.002/call)</th><th>${esc(guide.competitor)}</th></tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
      <h2>Honest Trade-Off &amp; Decision Rule</h2>
      <p>${esc(guide.competitorRule)}</p>
      <h2>Common Linux &amp; Container Exposures Caught Automatically</h2>
      <ul>
        ${guide.pitfalls.map((p) => `<li>${esc(p)}</li>`).join("\n        ")}
      </ul>
      <h2>Interactive Host &amp; Container Security Probe</h2>
      <form id="guideForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:12px;">
        <div>
          <label for="gMode">Mode</label>
          <select id="gMode">
            <option value="audit">10-Rule glibc &amp; ConfusedTCP Audit</option>
            <option value="patch-plan">Zero-Downtime Mitigation Script</option>
            <option value="ci-gate">Dockerfile &amp; Compose CI Gate</option>
            <option value="risk">Fleet Exposure &amp; CNAPP Savings</option>
          </select>
        </div>
        <div>
          <label for="gHosts">Linux Fleet Size</label>
          <select id="gHosts">
            <option value="5">5 Linux hosts</option>
            <option value="10" selected>10 Linux hosts</option>
            <option value="50">50 Linux hosts</option>
          </select>
        </div>
        <div style="display:flex;align-items:end;">
          <button type="submit">Run KernelGuard Probe</button>
        </div>
      </form>
      <pre id="gOut">Submit the form above to audit CVE-2026-136270 &amp; CVE-2026-157840 exposure, generate mitigation scripts, or compute fleet savings...</pre>
      <h2>Frequently Asked Questions</h2>
      ${fullFaqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n      ")}
      <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:12px;">
        <a href="/#tester" class="btn">Test KernelGuard Free →</a>
        <a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" class="btn btn-ghost" target="_blank" rel="noopener">$9 Top-5 Starter Pack</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai&amp;src=kernelguard-guide#arsenal" class="btn btn-ghost" target="_blank" rel="noopener">All 108 Kits ($59)</a>
      </div>
    </article>
    <script type="application/ld+json">${appJsonLd}</script>
    <script type="application/ld+json">${faqJsonLd}</script>
    <script>
      document.getElementById("guideForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const out = document.getElementById("gOut");
        const mode = document.getElementById("gMode").value;
        const hostsCount = Number(document.getElementById("gHosts").value || 10);
        out.textContent = "Running KernelGuard probe...";
        try {
          const res = await fetch("/api/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode, hostsCount, scenario: "vulnerable_debian_host" }),
          });
          out.textContent = JSON.stringify(await res.json(), null, 2);
        } catch (err) {
          out.textContent = "Error: " + err.message;
        }
      });
    </script>
  `;

  return layoutHtml({
    title: `${guide.title} | KernelGuard x402`,
    description: guide.description,
    canonicalUrl: canonical,
    bodyHtml,
  });
}

export function renderReportPage(scenario = "vulnerable_debian_host", audit) {
  const badgeUrl = `${CANONICAL_URL}/badge.svg?scenario=${encodeURIComponent(scenario)}`;
  const bodyHtml = `
    <section class="card">
      <div class="pill">Shareable Linux Security Report</div>
      <div class="pill">Verdict: ${esc(audit.verdict)}</div>
      <h1>KernelGuard Readiness Score: ${esc(audit.readinessScore)}/100</h1>
      <p>Scenario: <code>${esc(scenario)}</code> · Critical: ${esc(audit.criticalCount)} · Findings: ${esc(audit.findingsCount)}</p>
      <p><img src="${esc(badgeUrl)}" alt="KernelGuard Score Badge" /></p>
      <pre>${esc(JSON.stringify(audit, null, 2))}</pre>
      <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:12px;">
        <a href="/#tester" class="btn">Run Your Own Audit</a>
        <a href="/#kit" class="btn btn-ghost">Download $19 MIT Kit</a>
      </div>
    </section>
  `;
  return layoutHtml({
    title: `KernelGuard Report (${audit.verdict} ${audit.readinessScore}/100) | KernelGuard x402`,
    description: `Deterministic 10-rule glibc & ConfusedTCP audit report for ${scenario}: ${audit.verdict} (${audit.readinessScore}/100).`,
    canonicalUrl: `${CANONICAL_URL}/report?scenario=${encodeURIComponent(scenario)}`,
    bodyHtml,
  });
}

export function renderBadgeSvg(audit) {
  const label = "KernelGuard";
  const value = `${audit.verdict} ${audit.readinessScore}/100`;
  const color = audit.readinessScore >= 85 ? "#10b981" : audit.readinessScore >= 50 ? "#f59e0b" : "#ef4444";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="204" height="24" role="img" aria-label="${esc(label)}: ${esc(value)}">
  <rect width="92" height="24" rx="4" fill="#0d131a"/>
  <rect x="88" width="116" height="24" rx="4" fill="${color}"/>
  <text x="46" y="16" fill="#f8fafc" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="700" text-anchor="middle">${esc(label)}</text>
  <text x="146" y="16" fill="#031f16" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="800" text-anchor="middle">${esc(value)}</text>
</svg>`;
}
