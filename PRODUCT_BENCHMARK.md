# Fiscal Malawi product benchmark

**Research date:** 9 December 2026  
**Purpose:** Compare the current product direction with established transaction-monitoring and financial-crime platforms. This is a capability benchmark, not a vendor security assessment or an independent validation of vendor performance claims.

## What established platforms put together

The reviewed vendors describe a broader operating system than a dashboard with an anomaly score:

| Capability | Examples in vendor product material | Fiscal Malawi position |
|---|---|---|
| Multi-source intake and normalization | Feedzai describes REST, Kafka, ISO 8583/20022, XML and CSV inputs plus data aggregation, normalization and enrichment. | Tenant-scoped API intake exists. There is no bank adapter, batch intake, source credential lifecycle, durable queue, or reconciliation yet. |
| Layered detection | SAS describes business rules, near-real-time monitoring, anomaly detection, predictive models, entity linking and peer-group analysis. | A versioned, organisation-specific amount threshold is now available with second-person approval. There is no rule simulation, velocity/entity rule, calibrated model, or peer comparison. |
| Alert triage and case workflow | SAS describes prioritised alert routing, configurable case workflows, evidence/comments and central audit. NICE describes configurable rules, historical simulations, evidence exploration and graph-based investigations. | Matching transactions create cases. Analysts can assign cases, add append-only notes, escalate, and record a permitted closure disposition. Evidence files, task checklists, SLAs, alert consolidation, and search are missing. |
| Change and model governance | SAS describes model and data-management workflows; NICE describes testing rule changes against historical periods before activation. | Rule versions are audited and require a different administrator to approve. There is no historical replay/simulation or ML registry; ML is disabled. |
| Analyst context | Feedzai describes cross-channel profiles and global intelligence; SAS and NICE describe entity/link analysis and connected records. | The current transaction contract has no customer/account/counterparty token graph, so cross-transaction behavior and link analysis are not supportable yet. |

These are the vendors' own capability descriptions, not independent proof of accuracy or outcomes. [Feedzai's data orchestration overview](https://www.feedzai.com/resource/qks-feedzai-leader-data-management/) lists integration formats and explainable risk scoring. [SAS's feature list](https://www.sas.com/en_za/software/enterprise-fraud-financial-crimes/features-list.html) describes rules, monitoring, entity links, alert routing and case workflows. [NICE Actimize's Xceed AML page](https://www.niceactimize.com/xceed/aml?lowbar%3BSMB=&lowbar%3Bsearch=) describes self-configured rules, evidence exploration and historical alert simulation. [Feedzai's transaction-fraud page](https://www.feedzai.com/solutions/transaction-fraud/) describes real-time, multi-channel behavioral analysis and human investigation workflows.

## Does Fiscal Malawi stand beside them today?

**No, not as a like-for-like enterprise financial-crime platform.** Those products cover many payment channels and entity types, have mature integration and investigator tooling, and offer risk/model governance that this repository does not. The original prototype was further behind: it lacked tenant boundaries, used caller-controlled roles and identifiers, had ungoverned random ML fallback behavior, and displayed unimplemented integration and recovery flows as if they worked.

The rebuild now has a more credible narrow foundation: organisation isolation, invitation-based membership, short-lived role-derived sessions, exact transaction amounts, explicit currencies and idempotency, audited versioned amount rules, second-person approval, and an alert-to-case path with controlled transitions. It deliberately avoids claiming fraud or AML findings from a simple threshold. These changes make the product direction defensible; they do not establish bank-grade deployment readiness.

## A position Fiscal Malawi could earn

Trying to reproduce every feature in Feedzai, SAS or NICE would be unrealistic. A more plausible initial position is a **local transaction review and case-management layer** for a small number of Malawi institutions, built around their approved source formats, data minimisation, MWK-aware processing, institution-owned rules, and clear human decisions. That distinction must be validated with actual bank and payment-provider integration owners; it is not a proven market advantage yet.

The product should not claim to replace core banking, stop payments, file statutory reports, or provide a validated fraud score. It should first prove that an authorised institution can submit events reliably, reconcile them, review traceable rule matches, investigate cases, and export permitted records without crossing tenant boundaries.

## Remaining product work before a controlled pilot

1. **Source integrations:** tenant-bound service credentials, signing and replay protection, provider adapters, batch intake, schema versions, quarantine, retry handling, and reconciliation evidence.
2. **Investigation operations:** assignment queues, evidence attachments with access controls, task requirements, escalation ownership, deadlines, disposition review, search, and audited exports.
3. **Rule operations:** back-testing/simulation, change comparison, threshold approval records, workload and false-positive review, rule rollback, and tests on institution-approved sample data.
4. **Data governance:** field-by-field purpose approvals, retention and deletion rules, data-quality lineage, tenant export controls, and approved institution-specific acceptance criteria.
5. **Model governance:** only after labelled case outcomes exist; reproducible training, chronological holdout evaluation, independent review, shadow deployment, monitoring, rollback, and documented model versions.
6. **Operational assurance:** recovery exercises, backup restore, security review, dependency review, incident procedures, monitoring, and institution sign-off.

The amount-threshold rule currently implemented is a demonstrator for the rule lifecycle, not a detection strategy sufficient for bank monitoring. Production thresholds and workflows must be set and approved by each institution.
