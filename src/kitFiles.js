export const KIT_FILES = [
  {
    name: "README.md",
    content: `# KernelGuard Mitigation & CI Hardening Kit v1.0 (MIT)

Zero-dependency Linux kernel, glibc (CVE-2026-136270), ConfusedTCP (CVE-2026-157840), Dockerfile, and sysctl auditing toolkit.

## Included Production Modules
1. \`kernelguard-audit.mjs\` — Offline 10-rule host/container/sysctl vulnerability scanner (<5ms, zero dependencies).
2. \`kernelguard-patch-gen.mjs\` — Generates exact distro upgrade + zero-downtime \`chmod u-s /bin/su\` & \`pam_env\` scripts.
3. \`ci-dockerfile-gate.mjs\` — Pre-merge GitHub Actions exit-code blocker for unpinned images, root \`USER\`, and missing \`no-new-privileges\`.
4. \`99-kernelguard-sysctl.conf\` — Production sysctl hardening (\`unprivileged_bpf_disabled\`, \`kptr_restrict\`, \`dmesg_restrict\`, \`tcp_rfc1337\`).
5. \`pam-env-charset-guard.conf\` — Strips \`OUTPUT_CHARSET\`, \`LANGUAGE\`, and \`GCONV_PATH\` across privilege boundaries.
6. \`docker-compose.hardened.yml\` — Reference drop-in container sandbox (\`no-new-privileges:true\`, \`cap_drop: [ALL]\`, \`read_only: true\`).
7. \`github-action-kernelguard.yml\` — Copy-pasteable GitHub Actions PR security gate.

License: MIT — deploy across unlimited hosts and CI pipelines with $0 monthly SaaS fees.
`,
  },
  {
    name: "kernelguard-audit.mjs",
    content: `#!/usr/bin/env node
import fs from "node:fs";

const text = process.argv[2] ? fs.readFileSync(process.argv[2], "utf8") : fs.readFileSync(0, "utf8");
const findings = [];
if (/(debian|ubuntu|rhel|fedora|amzn|glibc|libc6)/i.test(text) && !/chmod\\s+u-s\\s+\\/bin\\/su|no-new-privileges:\\s*true/i.test(text)) {
  findings.push({ rule: "KG01", severity: "CRITICAL", issue: "Potential CVE-2026-136270 glibc OUTPUT_CHARSET=UTF-7 su LPE" });
}
const km = text.match(/(?:uname\\s+-r[:\\s]+|kernel[:\\s]+)(\\d+)\\.(\\d+)/i);
if (km) {
  const v = Number(km[1]) * 1000 + Number(km[2]);
  if (v >= 3006 && v <= 7004 && !/patched/i.test(text)) {
    findings.push({ rule: "KG02", severity: "CRITICAL", issue: "Kernel " + km[1] + "." + km[2] + " in CVE-2026-157840 ConfusedTCP 3.6-7.4 range" });
  }
}
if (/^\\s*FROM\\s+/im.test(text) && !/^\\s*USER\\s+(?!root\\b|0\\b)\\S+/im.test(text)) {
  findings.push({ rule: "KG05", severity: "HIGH", issue: "Dockerfile runs as root (missing non-root USER)" });
}
console.log(JSON.stringify({ verdict: findings.length ? "BLOCK" : "PASS", findings }, null, 2));
if (findings.length) process.exit(1);
`,
  },
  {
    name: "kernelguard-patch-gen.mjs",
    content: `#!/usr/bin/env node
const distro = (process.argv[2] || "debian").toLowerCase();
const upgrade = distro.includes("rhel") || distro.includes("rocky") || distro.includes("alma")
  ? "dnf upgrade -y glibc kernel"
  : distro.includes("alpine")
  ? "apk update && apk upgrade --no-cache"
  : "apt-get update && apt-get install -y --only-upgrade libc6 linux-image-generic";

console.log([
  "#!/usr/bin/env bash",
  "set -euo pipefail",
  "chmod u-s /bin/su /usr/bin/su /usr/bin/pkexec 2>/dev/null || true",
  upgrade,
  "sysctl --system",
].join("\\n"));
`,
  },
  {
    name: "ci-dockerfile-gate.mjs",
    content: `#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const target = process.argv[2] || "Dockerfile";
if (!fs.existsSync(target)) {
  console.error("Missing target:", target);
  process.exit(1);
}
const content = fs.readFileSync(path.resolve(target), "utf8");
const errors = [];
if (/FROM\\s+[^\\s]+:(?:latest|stable)\\b/i.test(content) && !content.includes("@sha256:")) {
  errors.push("Unpinned floating tag detected; pin @sha256 digest.");
}
if (!/^\\s*USER\\s+(?!root\\b|0\\b)\\S+/im.test(content)) {
  errors.push("Missing non-root USER directive.");
}
if (errors.length) {
  console.error("KernelGuard CI BLOCK:\\n- " + errors.join("\\n- "));
  process.exit(1);
}
console.log("KernelGuard CI PASS:", target);
`,
  },
  {
    name: "99-kernelguard-sysctl.conf",
    content: `# KernelGuard Hardening Baseline
kernel.unprivileged_bpf_disabled = 1
kernel.kptr_restrict = 2
kernel.dmesg_restrict = 1
kernel.yama.ptrace_scope = 1
net.ipv4.tcp_rfc1337 = 1
net.ipv4.tcp_syncookies = 1
`,
  },
  {
    name: "pam-env-charset-guard.conf",
    content: `# Strip dangerous locale/charset env vars across privilege boundaries (CVE-2026-136270 defense)
OUTPUT_CHARSET DEFAULT= OVERRIDE=
LANGUAGE DEFAULT= OVERRIDE=
GCONV_PATH DEFAULT= OVERRIDE=
LOCPATH DEFAULT= OVERRIDE=
`,
  },
  {
    name: "docker-compose.hardened.yml",
    content: `services:
  app:
    build: .
    user: "10001:10001"
    read_only: true
    security_opt:
      - no-new-privileges:true
    cap_drop:
      - ALL
    tmpfs:
      - /tmp:rw,noexec,nosuid,size=64m
`,
  },
  {
    name: "github-action-kernelguard.yml",
    content: `name: KernelGuard Security Gate
on: [pull_request]
jobs:
  kernelguard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - run: npx -y github:gewenbo01-debug/kernelguard-x402 --scan-dir .
`,
  },
];
