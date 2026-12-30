export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/kernelguard-x402";
export const SERVICE_NAME = "KernelGuard x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://kernelguard.psyverse.fun";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/kernelguard-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/kernelguard-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/kernelguard-x402/badges/score.svg";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payapi.network";

export const KERNEL_SIGNING_SECRET =
  process.env.KERNEL_SIGNING_SECRET || "kernelguard-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  auditUsd: 0.002,
  auditAtomic: "2000",
  patchPlanUsd: 0.003,
  patchPlanAtomic: "3000",
  ciGateUsd: 0.002,
  ciGateAtomic: "2000",
  fixturesUsd: 0.002,
  fixturesAtomic: "2000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com",
    tokens: { USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arbitrum-one-rpc.publicnode.com",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const SAMPLE_SCENARIOS = [
  { mode: "audit", scenario: "vulnerable_debian_host", label: "Debian 12 + Kernel 6.1 + SUID su + glibc 2.36 (BLOCK)" },
  { mode: "patch-plan", scenario: "vulnerable_debian_host", label: "Zero-Downtime glibc + ConfusedTCP Mitigation Plan" },
  { mode: "ci-gate", scenario: "privileged_dockerfile_pr", label: "Unpinned ubuntu:latest Dockerfile + Root USER PR (BLOCK)" },
  { mode: "audit", scenario: "hardened_host_manifest", label: "Hardened Patched Container + no-new-privileges + sysctl (PASS)" },
  { mode: "risk", scenario: "fleet_exposure_roi", label: "Fleet LPE / ConfusedTCP Blast-Radius & CNAPP Cost Calculator" },
];

export const KERNELGUARD_GUIDES = [
  {
    slug: "cve-2026-136270-glibc-utf7-su-lpe-fix",
    title: "Fix CVE-2026-136270: 26-Year-Old glibc OUTPUT_CHARSET=UTF-7 su Root Bug",
    description:
      "Audit Debian, Ubuntu, RHEL, Fedora, and Dockerfiles for CVE-2026-136270 glibc format-string local privilege escalation and deploy zero-downtime mitigations.",
    summary:
      "Any local user can trigger a format-string vulnerability inside glibc via OUTPUT_CHARSET=UTF-7 and LANGUAGE=de when invoking setuid su before a password prompt. Patching libc6 or stripping SUID from /bin/su stops root escalation immediately.",
    competitor: "Enterprise CNAPP & Vulnerability Agents (Wiz / CrowdStrike / Lacework $800-$3,000/mo)",
    competitorRule:
      "Choose an enterprise CNAPP agent when you need continuous eBPF runtime telemetry across multi-cloud Kubernetes clusters; choose KernelGuard whenever you want <5ms offline manifest auditing, exact patch commands, and CI gating with $0/mo recurring SaaS fees.",
    pitfalls: [
      "Assuming containers are safe while running FROM debian:12 or ubuntu:24.04 with /bin/su still setuid root and no security_opt no-new-privileges.",
      "Leaving SSH AcceptEnv LANG* LC_* or sudo env_keep open for OUTPUT_CHARSET, LANGUAGE, or GCONV_PATH propagation.",
      "Waiting days for full distro base-image rebuilds instead of immediately executing chmod u-s /bin/su on non-interactive servers.",
    ],
    rows: [
      ["Monthly Fixed Cost", "$0/mo self-hosted ($19 MIT kit or $0.002/call)", "$800-$3,000+/mo per-node CNAPP contracts"],
      ["CVE-2026-136270 Detection", "<5ms regex + semver check on os-release, dpkg, rpm & Dockerfile", "Requires privileged host daemon & cloud sync"],
      ["Zero-Downtime Workaround", "Instant chmod u-s /bin/su + no-new-privileges + pam_env strip", "Alert-only ticket queue without container CI diffing"],
    ],
    faqs: [
      {
        q: "How does CVE-2026-136270 give local root without a password?",
        a: "Setting OUTPUT_CHARSET='UTF-7//...' with LANGUAGE=de causes glibc translation and iconv encoding to feed attacker-controlled bytes into the format string argument of fprintf inside setuid binaries like su before authentication.",
      },
      {
        q: "What is the fastest zero-downtime mitigation if a glibc package update is unavailable?",
        a: "Strip the setuid bit on /bin/su (chmod u-s /bin/su) on hosts and containers that rely on sudo or SSH keys, set no-new-privileges:true on containers, and strip OUTPUT_CHARSET via pam_env.",
      },
      {
        q: "Does KernelGuard require SSH access or an agent daemon?",
        a: "No. Paste your Dockerfile, os-release, dpkg/rpm output, or sysctl.conf, or run npx -y github:gewenbo01-debug/kernelguard-x402 --scan-dir . offline with zero network calls.",
      },
    ],
    keywords: ["CVE-2026-136270", "glibc su local root", "OUTPUT_CHARSET UTF-7 exploit", "glibc LPE fix", "Linux setuid hardening"],
  },
  {
    slug: "cve-2026-157840-confusedtcp-kernel-hardening",
    title: "Audit CVE-2026-157840 ConfusedTCP: Linux Kernel 3.6-7.4 Memory Corruption",
    description:
      "Check Linux kernel uname -r strings and sysctl TCP settings for CVE-2026-157840 ConfusedTCP remote memory corruption exposure across production fleets.",
    summary:
      "ConfusedTCP (CVE-2026-157840) affects default Linux kernel configurations from v3.6 through v7.4. KernelGuard parses kernel version tuples and sysctl TCP flags in under 5ms to prioritize kernel upgrades and sysctl mitigations.",
    competitor: "Managed Kernel Live-Patching & Cloud Scanners ($400-$2,000/mo)",
    competitorRule:
      "Choose managed live-patching subscriptions when zero-reboot kernel binary patching is legally mandated for bare-metal fleets; choose KernelGuard whenever you need instant version-range screening, sysctl hardening templates, and CI checks at $0/mo.",
    pitfalls: [
      "Checking only CVE feeds while forgetting long-lived LTS kernels (5.15, 6.1, 6.6, 6.12) that fall squarely inside 3.6-7.4.",
      "Leaving unprivileged_bpf_disabled=0 and kptr_restrict=0 alongside exposed TCP stacks.",
      "Deploying containers with network_mode: host or CAP_NET_ADMIN, expanding remote kernel surface.",
    ],
    rows: [
      ["Kernel Range Evaluation", "Parses 3.6-7.4 semver + vendor backport tags in <5ms", "Slow agent inventory polling"],
      ["Sysctl Hardening Output", "Ready-to-apply /etc/sysctl.d/99-kernelguard.conf", "Manual documentation hunting"],
      ["Pricing Model", "$0 free CLI & $0.002 x402 API / $19 MIT Kit", "$400-$2,000/mo fleet license"],
    ],
    faqs: [
      {
        q: "Which Linux kernel versions are flagged for CVE-2026-157840?",
        a: "The advisory covers Linux kernels from v3.6 through v7.4 in default configurations unless vendor-patched.",
      },
      {
        q: "Can containers prevent ConfusedTCP?",
        a: "Containers share the host kernel, so you must patch the underlying host/node kernel image and restrict host-network and NET_ADMIN capabilities.",
      },
      {
        q: "Can AI coding agents run KernelGuard checks in CI?",
        a: "Yes. Connect https://kernelguard.psyverse.fun/mcp in Cursor or Claude Code, or run the MIT CLI in GitHub Actions.",
      },
    ],
    keywords: ["CVE-2026-157840", "ConfusedTCP", "Linux kernel memory corruption", "sysctl TCP hardening", "kernel version audit"],
  },
  {
    slug: "docker-no-new-privileges-suid-hardening",
    title: "Docker & Compose Hardening Against Setuid Local Privilege Escalation",
    description:
      "Prevent glibc and setuid root exploits inside Docker and Kubernetes by enforcing non-root USER, no-new-privileges, and stripped SUID bits in CI.",
    summary:
      "Even when base distro images ship vulnerable setuid binaries like su or pkexec, adding USER appuser, security_opt no-new-privileges:true, and dropping ALL capabilities blocks local privilege escalation at the Linux kernel boundary.",
    competitor: "Commercial Container Security Suites ($500-$2,500/mo)",
    competitorRule:
      "Choose commercial runtime security platforms when you need eBPF syscall alerting across thousands of pods; choose KernelGuard whenever you want instant pre-merge Dockerfile & Compose blocking in GitHub Actions.",
    pitfalls: [
      "Using FROM ubuntu:latest or FROM debian:bookworm without pinning digests or running apt-get upgrade.",
      "Leaving root as the default container USER so every app compromise starts with uid=0 or trivial su escalation.",
      "Omitting no-new-privileges:true in docker-compose.yml, allowing setuid binaries to elevate privileges.",
    ],
    rows: [
      ["CI Latency", "<5ms deterministic AST/regex gate", "30-120s image pull + DB sync"],
      ["Remediation Diff", "Generates exact Dockerfile USER + chmod u-s + Compose guard", "Generic CVE severity label"],
      ["Cost", "$19 one-time MIT Kit / $0 CLI", "$500+/mo per cluster"],
    ],
    faqs: [
      {
        q: "Does no-new-privileges:true stop CVE-2026-136270 inside a container?",
        a: "Yes. Setting PR_SET_NO_NEW_PRIVS prevents execve of setuid binaries such as /bin/su from granting elevated effective UID.",
      },
      {
        q: "How do I run KernelGuard on a repo in CI?",
        a: "Run npx -y github:gewenbo01-debug/kernelguard-x402 --scan-dir . which exits 1 on CRITICAL or HIGH findings.",
      },
    ],
    keywords: ["docker no-new-privileges", "strip suid dockerfile", "container lpe prevention", "non-root dockerfile ci gate"],
  },
  {
    slug: "linux-sysctl-bpf-pam-env-baseline",
    title: "Production Linux Sysctl & pam_env Baseline for Kernel & Env Exploit Defense",
    description:
      "Harden unprivileged_bpf_disabled, kptr_restrict, dmesg_restrict, ptrace_scope, and pam_env OUTPUT_CHARSET defaults in one auditable config.",
    summary:
      "Attackers chain environment-variable bugs and kernel memory leaks with permissive defaults like unprivileged eBPF and readable kernel pointers. Auditing sysctl and pam_env closes multiple exploit classes simultaneously.",
    competitor: "Manual CIS Benchmark Consultants ($2,000+ audit)",
    competitorRule:
      "Choose formal CIS compliance auditors when pursuing SOC2/ISO27001 attestation sign-off; choose KernelGuard whenever you want instant automated baseline diffs and drop-in sysctl hardening.",
    pitfalls: [
      "Leaving kernel.unprivileged_bpf_disabled unset on multi-tenant VMs.",
      "Allowing SSH AcceptEnv or sudo env_keep to pass locale/charset variables into privileged helpers.",
      "Exposing kernel pointers in /proc/kallsyms with kptr_restrict=0.",
    ],
    rows: [
      ["Config Coverage", "10 deterministic kernel, glibc, Dockerfile & sysctl rules", "Manual PDF checklist"],
      ["Self-Hosted License", "MIT License in $19 Kit (0% recurring fee)", "$2,000+ consulting engagement"],
      ["MCP Native", "Streamable HTTP /mcp + local --stdio", "No AI agent integration"],
    ],
    faqs: [
      {
        q: "What sysctl keys does KernelGuard verify?",
        a: "It checks kernel.unprivileged_bpf_disabled, kernel.kptr_restrict, kernel.dmesg_restrict, kernel.yama.ptrace_scope, and TCP hardening settings.",
      },
    ],
    keywords: ["linux sysctl hardening", "unprivileged_bpf_disabled", "pam_env OUTPUT_CHARSET", "kptr_restrict"],
  },
  {
    slug: "cut-cnapp-cloud-security-saas-spend",
    title: "Replace $1,200/mo CNAPP Bloat for Pre-Merge Host & Container Audits",
    description:
      "Save $14,000+/year by catching glibc, kernel, and Dockerfile LPE risks in CI before images reach production using deterministic MIT scripts.",
    summary:
      "Per-node security agents charge $15-$40/host every month just to flag missing patches and root Dockerfiles. Running KernelGuard in CI and via x402 micro-calls shifts enforcement left for pennies.",
    competitor: "Per-Host Enterprise Cloud Security ($800-$3,000/mo)",
    competitorRule:
      "Choose per-host cloud security agents when you require 24/7 SOC managed detection and response; choose KernelGuard whenever you want deterministic pre-deploy host/container auditing for $19 one-time or $0.002/call.",
    pitfalls: [
      "Paying per-node agent taxes on ephemeral CI runners and staging containers.",
      "Discovering vulnerable base images days after deploy instead of failing the PR in 5ms.",
    ],
    rows: [
      ["Annual Cost (40 nodes)", "$19 one-time MIT Kit ($9 Starter / $59 All-108)", "$9,600-$36,000/yr SaaS subscription"],
      ["Payment Rails", "5-chain USDC/USDT, PayPal, WeChat, Alipay, x402", "Annual enterprise sales contract"],
      ["Zero External Deps", "Pure Node.js ESM (<5ms, no daemon)", "Heavy root agent + kernel module"],
    ],
    faqs: [
      {
        q: "How do I unlock the $19 MIT Kit or $59 All-108 Bundle?",
        a: "Pay via Base/Arbitrum/Polygon/Ethereum/Optimism USDC/USDT and verify your TX hash inline for instant ZIP download, or pay via PayPal / WeChat / Alipay.",
      },
    ],
    keywords: ["cnapp alternative", "zero cost container security", "github actions dockerfile security", "x402 security api"],
  },
];
