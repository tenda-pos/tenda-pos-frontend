---
trigger: always_on
---

# Software Engineering Master Guide

### Secure · Fast · Resilient · AI-Threat-Aware

> _Frontend · Backend · Mobile Apps — February 2026_

---

## ⚠️ The 2026 Threat Reality (Read First)

AI has fundamentally changed the threat landscape for **every** type of application:

- **Agentic AI attackers** run fully autonomous campaigns with minimal human intervention
- **Polymorphic AI malware** rewrites its own code mid-execution to evade signature detection
- **Speed of compromise** has contracted from days to **minutes** — detection alone is too slow
- **WormGPT / FraudGPT** (offline, uncensored AI models) enable low-skill attackers to launch sophisticated, targeted attacks
- **65%** of organizations experienced ransomware attacks in 2024; AI has accelerated this trend
- Web DDoS attacks grew **550%** in 2024; AI now generates adaptive attack patterns that shift vectors in real-time

**Old model**: Detect → Respond ❌  
**2026 model**: Anticipate → Preempt → Contain ✅

---

## 🌐 FRONTEND

### Security

- [ ] Set strict security headers on every response: `HSTS`, `CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`
- [ ] Prevent **XSS** — enforce Content Security Policy, sanitize all rendered output, never use `dangerouslySetInnerHTML` with untrusted content
- [ ] Prevent **Clickjacking** — `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'`
- [ ] Prevent **CSRF** — SameSite cookies (`Strict`/`Lax`) + CSRF tokens on all state-mutating requests
- [ ] Use **phishing-resistant MFA** — FIDO2/WebAuthn/Passkeys; retire SMS OTP
- [ ] Add **behavioral biometrics** (keystroke dynamics, mouse patterns) as step-up auth signals
- [ ] Implement **ML-resistant CAPTCHA** alternatives (Proof-of-Work, Arkose Labs) — classic CAPTCHAs are bypassed by AI
- [ ] Enforce **breached password detection** on registration/login (HaveIBeenPwned API)
- [ ] Alert users on new device logins with forced step-up authentication
- [ ] Use **Subresource Integrity (SRI)** hashes for all third-party JS/CSS
- [ ] Never store sensitive data (tokens, PII) in `localStorage` — use `HttpOnly` cookies
- [ ] Apply **liveness detection** in identity verification flows — static photo/video is bypassed by deepfakes
- [ ] Implement **out-of-band confirmation** for high-stakes actions (separate channel verification)
- [ ] Scan frontend dependencies for CVEs continuously (Snyk, Dependabot)
- [ ] Run **DAST** (OWASP ZAP) against staging before every release

### Performance

- [ ] **Code splitting** and lazy loading — load only what's needed per route
- [ ] Tree shaking and dead code elimination to minimize bundle size
- [ ] Use a **CDN** for all static assets
- [ ] Optimize images: serve WebP, lazy load, use responsive `srcset`
- [ ] Implement **service workers** for caching — non-sensitive assets only
- [ ] Target **Core Web Vitals**: LCP < 2.5s, FID < 100ms, CLS < 0.1
- [ ] Use HTTP/2 or HTTP/3 between browser and server
- [ ] Enable **brotli/gzip** compression on all text responses
- [ ] Prefetch/preload critical resources

### Resilience

- [ ] Design for **graceful degradation** — non-critical UI fails silently; core flows always work
- [ ] Implement **optimistic UI** with rollback on API failure
- [ ] Use **feature flags** to toggle features without deployment
- [ ] Handle network errors explicitly — show meaningful states, not blank screens
- [ ] Implement **offline-capable** flows for critical actions (queue and sync when reconnected)

---

## ⚙️ BACKEND

### Authentication & Authorization

- [ ] Implement **FIDO2/Passkeys or TOTP-based MFA** for sensitive actions
- [ ] Use **short-lived JWTs** (15min access token) with refresh token rotation
- [ ] Enforce **RBAC/ABAC** — least privilege; users only access resources they own
- [ ] Invalidate sessions **server-side** on logout (Redis token blocklist)
- [ ] Rate-limit auth endpoints: max 5 failed attempts → lockout + alert
- [ ] Implement **device fingerprinting** and flag suspicious login patterns
- [ ] Use **adaptive authentication** — escalate friction (step-up MFA) based on risk score
- [ ] Deploy **UEBA (User and Entity Behavior Analytics)** — detect behavioral drift from user baseline
- [ ] Implement **Privileged Access Management (PAM)** with just-in-time access + session recording for admins
- [ ] Auto-rotate credentials on anomaly detection (preemptive session isolation)

### API Security

- [ ] Enforce **HTTPS/TLS 1.2+** everywhere; disable TLS 1.0/1.1 and weak ciphers
- [ ] Use **API Keys + OAuth2/OIDC** for service-to-service authentication
- [ ] Implement **HMAC request signing** for all webhook and event callbacks
- [ ] Validate and sanitize **all inputs server-side** — never trust client data
- [ ] Set strict **CORS** policies — whitelist only known origins
- [ ] Rate-limit per user/IP/endpoint using token bucket or leaky bucket algorithm
- [ ] Add **idempotency keys** on all mutation endpoints
- [ ] Implement **API behavioral analytics** — detect abnormal request sequences, not just volume
- [ ] Set **GraphQL/REST query depth limits** and complexity scoring
- [ ] Apply **business logic rate limits** per user/account — not just per IP
- [ ] Validate **request context**: time-of-day, geo, device, user history coherence
- [ ] Prevent **SQL/NoSQL injection** — use parameterized queries and ORMs exclusively

### Data Security

- [ ] Encrypt **data at rest** with AES-256 — databases, backups, file storage
- [ ] Encrypt **data in transit** with TLS — including internal service-to-service calls
- [ ] **Hash passwords** with bcrypt or Argon2 — never MD5, SHA1, or unsalted hashes
- [ ] **Tokenize or mask** sensitive identifiers; store secrets in a vault (HashiCorp Vault, AWS Secrets Manager)
- [ ] Apply **field-level encryption** for sensitive PII
- [ ] Implement **data retention policies** with automated purging of expired data
- [ ] Use **DSPM + DLP** tools to detect and alert on data exfiltration attempts
- [ ] Enable **audit logging** for all privileged operations (immutable, tamper-evident)

### Infrastructure Security

- [ ] Never expose databases or admin ports to the public internet
- [ ] Use **VPC/private subnets** for all backend services
- [ ] Enable **WAF** (Cloudflare, AWS WAF) in front of all public endpoints
- [ ] Deploy **cloud-based DDoS protection** (Cloudflare, AWS Shield Advanced, Akamai Prolexic)
- [ ] Implement **adaptive traffic shaping** — static rules fail against AI-shifted attack patterns
- [ ] Apply **geo-blocking** on endpoints that don't require global access
- [ ] Rotate all secrets and credentials on a schedule; never hardcode secrets in source code
- [ ] Implement **Intrusion Detection** (Wazuh, AWS GuardDuty)
- [ ] Deploy **Autonomous Threat Deception (AMTD)** — fake assets that detect recon (Acalvio, Illusive Networks)
- [ ] Use **honeypots/honeytokens** — fake credentials/records that alert when accessed
- [ ] Continuously monitor your **external attack surface** (Censys, Shodan alerts)
- [ ] Deploy **behavioral EDR** (CrowdStrike Falcon, SentinelOne) — replace signature-based AV
- [ ] Implement **application allowlisting** on servers — only approved binaries can execute
- [ ] Enforce **network egress filtering** — services only call known, approved endpoints
- [ ] Apply **Zero Trust network access** — no implicit trust even inside the VPN/private network
- [ ] Log all admin actions to an **immutable, centralized SIEM** (Splunk, Azure Sentinel, Elastic)

### AI-Specific Attack Mitigations

- [ ] Enforce **DMARC + DKIM + SPF** on all domains — reject/quarantine failures to stop AI-crafted phishing
- [ ] Deploy **AI-based email security** (Abnormal Security, Proofpoint) — detects intent, not just signatures
- [ ] Deploy **bot management** (Cloudflare Bot Management, DataDome) to counter AI-driven credential stuffing
- [ ] Implement **multi-layer identity verification**: document + liveness + database checks
- [ ] Use **graph analysis** to detect synthetic identity rings (shared device/phone/address clusters)
- [ ] Monitor **identity velocity** — same device/email pattern across multiple new accounts
- [ ] Integrate **phone intelligence** APIs (Twilio Lookup, IPQS) to flag VoIP/virtual numbers
- [ ] Score new accounts with **ML risk models** before granting full access
- [ ] Run **continuous automated pentesting** (Pentera, NodeZero) — not just annual audits
- [ ] Patch critical CVEs within **24-48 hours** of disclosure; medium within 7 days
- [ ] Test **business logic attacks** in dedicated red team exercises
- [ ] Use **cryptographic challenge-response** for approving high-stakes operations

### Supply Chain Security

- [ ] **Pin dependency versions** and verify checksums/hashes in CI/CD pipelines
- [ ] Run **SCA (Software Composition Analysis)** in pipelines (Snyk, OWASP Dependency-Check)
- [ ] Scan all **container images** for CVEs before deployment (Trivy, Grype)
- [ ] Maintain a **SBOM (Software Bill of Materials)** for every service
- [ ] Audit and minimize third-party integrations; enforce vendor security questionnaires

### Performance

- [ ] Use **async/non-blocking I/O** (Node.js, Go, async Python/Java)
- [ ] Implement **connection pooling** for all database connections
- [ ] Add **caching layers** (Redis/Memcached) for frequently read data
- [ ] Use **database indexes** on all queried, joined, and sorted fields
- [ ] Optimize slow queries with `EXPLAIN`/`EXPLAIN ANALYZE`; set slow query alert thresholds
- [ ] Implement **cursor-based pagination** on all list endpoints
- [ ] Use **message queues** (RabbitMQ, Kafka, SQS) for async and heavy operations
- [ ] Offload CPU-intensive tasks to **background workers**
- [ ] Separate **read replicas** for heavy read workloads
- [ ] Use **database sharding** or partitioning for large, high-growth tables
- [ ] Archive cold data to cheaper storage tiers
- [ ] Implement HTTP/2 or HTTP/3 and response compression (gzip/brotli)

### Resilience & Data Integrity

- [ ] **Multi-zone/region** deployments for critical services
- [ ] **Load balancers** with health checks and automatic failover
- [ ] **Database replication** (primary + replica) with auto-failover
- [ ] Implement **circuit breakers** (Resilience4j, custom) to prevent cascade failures
- [ ] Add **retries with exponential backoff + jitter** for transient failures
- [ ] Set **explicit timeouts** on all external calls (DB, APIs, third-party services)
- [ ] Use **bulkheads** to isolate failures between services
- [ ] Design for **graceful degradation** — non-critical services fail independently
- [ ] Use **ACID database transactions** for critical data writes
- [ ] Implement **idempotency** — duplicate requests must never produce duplicate effects
- [ ] Use **optimistic/pessimistic locking** to prevent race conditions on shared resources
- [ ] Implement **event sourcing** or an immutable record log for critical business events
- [ ] Reconcile data asynchronously; alert on any discrepancies

### Backups & Disaster Recovery

- [ ] Automated **daily backups** with verified off-site storage
- [ ] Apply the **3-2-1-1 backup rule**: 3 copies, 2 media types, 1 offsite, 1 air-gapped
- [ ] Use **immutable/write-once backup storage** — ransomware targets backup systems first
- [ ] Test restores monthly; run **ransomware recovery drills** every 6 months
- [ ] Define **RTO** (Recovery Time Objective) and **RPO** (Recovery Point Objective) per service
- [ ] Maintain **runbooks** for common failure scenarios (DB down, breach, ransomware, DDoS)
- [ ] Implement **chaos engineering** (Chaos Monkey, Gremlin) to validate resilience proactively

---

## 📱 MOBILE APPS (iOS & Android)

### Security

- [ ] Implement **FIDO2/Passkeys or biometric MFA** — Face ID/fingerprint backed by device Secure Enclave
- [ ] **Never store secrets, tokens, or PII in plaintext** — use iOS Keychain / Android Keystore
- [ ] Enforce **certificate pinning** to prevent MITM attacks and proxy interception
- [ ] Enable **App Transport Security (iOS)** / **Network Security Config (Android)** — force HTTPS
- [ ] Implement **jailbreak/root detection** — restrict sensitive features on compromised devices
- [ ] Apply **anti-tampering and code obfuscation** (ProGuard, DexGuard, iXGuard) — prevent reverse engineering
- [ ] Implement **Runtime Application Self-Protection (RASP)** — detect and block attacks at runtime
- [ ] Use **liveness detection** in identity/onboarding flows — deepfakes bypass static selfie checks
- [ ] Implement **behavioral biometrics** (typing cadence, swipe patterns, hold pressure) for passive auth
- [ ] Alert users on new device logins with **push notification + step-up MFA**
- [ ] Enforce **app integrity checks** (Google Play Integrity API, Apple DeviceCheck/App Attest)
- [ ] Prevent **screenshot capture** on screens displaying sensitive data
- [ ] Implement **session timeout** — auto-lock after configurable inactivity period
- [ ] Scrub sensitive data from memory immediately after use
- [ ] Validate all data **server-side** — never rely solely on mobile client-side validation
- [ ] Prevent **clipboard hijacking** — clear clipboard after copying sensitive data (OTPs, credentials)

### Performance

- [ ] Use **lazy loading** for non-critical screens and assets
- [ ] Implement **offline-first architecture** where appropriate — queue actions and sync on reconnect
- [ ] Cache API responses locally with proper TTL and cache invalidation strategies
- [ ] Use **binary protocols** (Protobuf, gRPC) over JSON for high-frequency API calls
- [ ] Minimize app startup time — defer non-critical initialization
- [ ] Compress images and assets; use platform-appropriate formats (HEIC, WebP)
- [ ] Profile and eliminate memory leaks
- [ ] Use **background sync** for non-urgent data (history, reports, notifications)

### Resilience

- [ ] Handle **network interruptions gracefully** — retry with backoff, show meaningful state
- [ ] Implement **idempotent API calls** for all critical actions from mobile (retry-safe)
- [ ] Store **pending actions locally** and sync when connectivity returns
- [ ] Use **feature flags** (remote config) to disable broken features without a new app release
- [ ] Implement **forced update mechanisms** — block outdated versions with known vulnerabilities
- [ ] Design critical flows to be **resumable** — users should never lose a partially completed action

### Compliance & Privacy

- [ ] Request only **minimum required permissions** (camera for scanning, not for everything)
- [ ] Implement **data minimization** — don't collect or store more than necessary on device
- [ ] Provide **in-app privacy controls** — data export, deletion, consent management
- [ ] Comply with **GDPR/NDPR/CCPA** for data stored locally on device
- [ ] Disable analytics SDKs from capturing sensitive screen data

---

## 🔁 SHARED ACROSS ALL PLATFORMS

### Observability

- [ ] **Structured logging** (JSON) with correlation/trace IDs across all services and clients
- [ ] **Distributed tracing** (Jaeger, Zipkin, OpenTelemetry) across all services
- [ ] **Metrics dashboards** (Grafana + Prometheus/SigNoz) for real-time system visibility
- [ ] **Alerting** on error rates, latency spikes, failed operations, and unusual activity volumes
- [ ] **Uptime monitoring** with external probes (UptimeRobot, Pingdom, Better Uptime)
- [ ] Track **business-level metrics** relevant to your domain (success rates, failures, anomalies)
- [ ] Set up **on-call rotation** with clear escalation paths
- [ ] Log and alert on **anomalous behavior**: unusual patterns, geo mismatches, velocity spikes

### CI/CD & Deployment

- [ ] **Automated tests**: unit, integration, E2E — block deploys on failure
- [ ] **Security gates** in every pipeline: SAST (SonarQube), SCA (Snyk), secrets scan (GitLeaks)
- [ ] Run **DAST** (OWASP ZAP) in staging pipeline on every release
- [ ] Use **blue/green** or **canary deployments** for zero-downtime releases
- [ ] Implement **automated rollback** on error rate threshold breach post-deploy
- [ ] Maintain **immutable infrastructure** — never patch production manually
- [ ] Scan container images for vulnerabilities before every push to registry
- [ ] Maintain **staging/test environments** that mirror production exactly

### Incident Response (AI-Speed)

- [ ] Define **automated SOAR playbooks** for: mass login failures, data exfil spikes, ransomware indicators
- [ ] Set **auto-isolation policies** — compromised containers/nodes quarantine themselves automatically
- [ ] Maintain **pre-approved escalation authority** — teams act without management bottleneck in crises
- [ ] Practice **quarterly tabletop exercises** simulating AI-powered breach scenarios
- [ ] Keep a **breach communication template** ready: regulators, customers, partners, media
- [ ] Know your **legal obligations** per region — breach notification windows vary and are strict

### Universal Compliance Baseline

- [ ] **GDPR / NDPR / CCPA** — user data privacy, right to erasure, consent management
- [ ] Maintain **tamper-evident audit trails** for all critical operations
- [ ] Support **regulatory reporting** requirements per jurisdiction
- [ ] Run **SAST/DAST** and produce evidence for security audits

---

## 🏭 INDUSTRY-SPECIFIC EXTRAS

### 💰 Finance & Fintech

- [ ] **PCI-DSS v4.0** compliance — required for any card data handling
- [ ] Implement **double-entry bookkeeping** at the data model level
- [ ] **Tokenize/mask** PAN and card data; never store raw card numbers
- [ ] Build a **scheduled reconciliation service** to detect and flag ledger imbalances
- [ ] Add **ML-based fraud scoring** on every transaction (DataVisor, Feedzai, or custom)
- [ ] Implement **velocity checks** — max N transactions per hour per user/account
- [ ] Support **transaction reversal/refund** as a first-class, atomic operation
- [ ] Apply **field-level encryption** for financial PII (account numbers, SSN, BVN)
- [ ] Implement **transaction limits** configurable by compliance team
- [ ] Document and test all edge cases: duplicate payments, partial failures, mid-transaction timeouts
- [ ] Maintain **sandbox environments** that mirror production for payment provider integration testing
- [ ] Integrate **sanctions and AML screening** on account creation and transactions

### 🛒 E-Commerce & Retail

- [ ] Implement **inventory locking** to prevent overselling during high-traffic events
- [ ] Protect against **price manipulation** — validate prices server-side, never trust client-submitted totals
- [ ] Implement **coupon/discount abuse detection** — limit redemptions, detect AI-driven coupon stacking
- [ ] Use **bot protection** on product listing and checkout pages (scalping bots, inventory hoarding)
- [ ] Implement **cart abandonment security** — expire cart sessions and reserved inventory appropriately
- [ ] Protect against **fake review injection** — rate-limit and validate review submissions
- [ ] Apply **chargeback fraud detection** — flag high-risk orders before fulfillment
- [ ] Use **address verification (AVS)** and **CVV checks** on all card transactions
- [ ] Implement **order velocity checks** — flag bulk orders from new or suspicious accounts
- [ ] Ensure **GDPR/CCPA-compliant** cookie consent and tracking disclosures
- [ ] Maintain **PCI-DSS** compliance for payment processing (even when using payment processors)
- [ ] Plan and test for **peak traffic** (flash sales, Black Friday) — auto-scaling + load testing

### 🏥 Healthcare

- [ ] **HIPAA compliance** (US) / applicable regional health data regulations
- [ ] Apply **strict data access controls** — only authorized clinical roles access patient records
- [ ] Implement **PHI (Protected Health Information) encryption** at rest and in transit
- [ ] Enforce **audit logging** on every access to patient data — who read/modified what, and when
- [ ] Implement **data de-identification** for analytics, research, and reporting pipelines
- [ ] Apply **role-based access with clinical context** — a nurse has different access than a physician
- [ ] Use **break-glass procedures** for emergency access with automatic alert and audit
- [ ] Enforce **session timeouts** on clinical workstations (short idle timeouts — 3-5 min)
- [ ] Implement **secure messaging** for clinical communications (no unencrypted patient data via email)
- [ ] Perform **Business Associate Agreement (BAA)** reviews with all third-party vendors handling PHI
- [ ] Conduct **risk assessments** as required by HIPAA Security Rule annually
- [ ] Implement **medical device security** protocols if integrating with IoT health devices
- [ ] Plan for **high availability** — system downtime in healthcare can be life-critical
- [ ] Implement **data integrity checks** — corrupted medical records can cause patient harm

### 🏢 SaaS & Enterprise B2B

- [ ] Implement **multi-tenancy isolation** — strict data segregation between tenant organizations
- [ ] Support **SSO/SAML/OIDC** integration with enterprise identity providers (Okta, Azure AD, Google)
- [ ] Implement **SCIM** for automated user provisioning/deprovisioning from enterprise directories
- [ ] Enforce **organization-level RBAC** with delegated admin capabilities for tenant admins
- [ ] Provide **per-tenant audit logs** accessible to tenant admins (not just your ops team)
- [ ] Implement **data residency controls** — allow tenants to choose their data region
- [ ] Support **customer-managed encryption keys (CMEK)** for enterprise customers
- [ ] Build and publish a **SOC 2 Type II** report — enterprise procurement requires it
- [ ] Implement **SLA monitoring** and automated alerting on SLA breach risk
- [ ] Provide **usage metering** with accurate per-tenant reporting for billing
- [ ] Implement **API usage quotas** per tenant with graceful throttling and dashboards
- [ ] Support **tenant data export and deletion** (for offboarding and GDPR compliance)
- [ ] Maintain **dedicated staging environments** for enterprise customer UAT
- [ ] Implement **change management notifications** — enterprise clients expect advance notice of breaking changes

---

## 🛡️ AI DEFENSE STACK (Reference Architecture)

| Layer               | Tool / Approach                               | Purpose                                         |
| ------------------- | --------------------------------------------- | ----------------------------------------------- |
| **Perimeter**       | Cloudflare WAF + Bot Management               | Block bots, DDoS, malicious traffic             |
| **Identity**        | FIDO2/Passkeys + UEBA                         | Phishing-resistant auth + behavioral monitoring |
| **Application**     | RASP                                          | Block attacks from inside the app at runtime    |
| **Endpoint**        | Behavioral EDR (CrowdStrike / SentinelOne)    | Catch polymorphic malware                       |
| **Network**         | Zero Trust (Zscaler / Cloudflare Access)      | No implicit internal trust                      |
| **Data**            | DSPM + DLP                                    | Detect and block exfiltration attempts          |
| **Detection**       | AI SIEM + SOAR (Splunk / Sentinel)            | Correlate signals, auto-respond                 |
| **Deception**       | Honeytokens + AMTD (Acalvio)                  | Detect reconnaissance before breach             |
| **Threat Intel**    | MISP, VirusTotal Enterprise                   | Stay current on active threat campaigns         |
| **Abuse Detection** | ML risk scoring (custom or DataVisor/Feedzai) | Real-time behavioral risk scoring               |

---

## 🔑 Universal Non-Negotiables for 2026

1. **FIDO2/Passkeys everywhere** — SMS OTP is compromised by AI phishing at scale
2. **Immutable, air-gapped backups** — ransomware targets backup systems first
3. **Behavioral AI detection** (UEBA) — static rules cannot catch AI-mimicked normal behavior
4. **Zero Trust architecture** — perimeter security is dead; verify everything, always
5. **Continuous attack surface monitoring** — AI recon happens in minutes, not days
6. **ACID + idempotency on all critical writes** — data integrity is non-negotiable
7. **Automated IR playbooks** — humans cannot respond at AI attack speed
8. **Supply chain security (SBOM + SCA)** — your dependencies are part of your attack surface

---

## 📚 Frameworks & Standards

| Framework                             | Relevance                                                |
| ------------------------------------- | -------------------------------------------------------- |
| **NIST CSF 2.0**                      | Core cybersecurity framework, updated for AI-era threats |
| **MITRE ATT&CK**                      | Maps attacker techniques to defensive controls           |
| **Zero Trust Maturity Model (CISA)**  | Architecture guidance for zero trust implementation      |
| **PCI-DSS v4.0**                      | Card data compliance (Finance, E-commerce)               |
| **HIPAA Security Rule**               | Health data protection (Healthcare)                      |
| **SOC 2 Type II**                     | Trust and security for SaaS/Enterprise                   |
| **OWASP Top 10 (Web + API + Mobile)** | Application security baselines                           |
| **OWASP MASVS**                       | Mobile application security standard                     |
| **ISO 27001**                         | Information security management system                   |
| **OWASP ASVS**                        | Application security verification standard               |

---

_Last updated: February 2026_  
_Sources: SecurityWeek Cyber Insights 2026, ECCU Fintech Cybersecurity Report, BDO 2026 Fintech Predictions, Cyber Defense Magazine, OWASP, NIST, HIPAA.gov_
