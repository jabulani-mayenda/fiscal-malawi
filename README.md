# Fiscal Malawi

Fiscal Malawi is being rebuilt as an organisation-scoped transaction review and investigation platform. It is not a banking ledger or payment switch, and a rule match is a signal for authorised human review rather than a finding of fraud.

## Rebuild status

The repository began as a prototype. The rebuild now includes organisation membership and switching, operator provisioning and expiring invitations, tenant-scoped transaction access, exact decimal amounts, explicit currency, idempotent event references, approved versioned amount-threshold rules, and an auditable alert-to-case workflow. The remaining target design is staged: institution integrations and reconciliation, richer investigation operations, controlled reporting, and governed model development.

This code is not certified or ready for production financial data. Use synthetic or explicitly approved sandbox data only. The guidance document's legal, institutional, security and model approval steps remain necessary before a pilot.

## Backend setup

1. Install Node.js dependencies in `backend` with `npm install`.
2. Copy `.env.example` to `.env`, set `DATABASE_URL`, and generate a private `JWT_SECRET` of at least 32 random bytes.
3. Apply migrations and generate Prisma Client. On a fresh database:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

   For an existing database created directly from the prototype schema with `prisma db push`, first mark the baseline as already present, then deploy the new migration:

   ```bash
   npx prisma migrate resolve --applied 202612080000_prototype_baseline
   npx prisma migrate deploy
   npx prisma generate
   ```

   The tenant migration copies existing users into separate workspaces and associates their existing transactions. It removes the prototype user role and stored API/PayChangu credentials; those credentials are invalidated.

4. Users can create a workspace at `/register`. Registration creates an organisation, makes the first account its administrator, and signs the user in. Current organisation data is scoped by the membership's `organisationId`. Registration does not verify company identity or email, so this flow is for a development or approved sandbox deployment until an onboarding and verification policy is added.

   The operator-only bootstrap script remains available for initial setup or account recovery. On Render, add `FISCAL_BOOTSTRAP_EMAIL`, `FISCAL_BOOTSTRAP_PASSWORD` (12 or more characters), and `FISCAL_BOOTSTRAP_ORGANISATION` as environment variables on the `fiscal-malawi-api` service, then redeploy it. The start command applies migrations and runs the bootstrap script before starting the API. When no bootstrap variables are set, the script skips this step; if the email already exists, it skips unless `FISCAL_BOOTSTRAP_RESET=true`, which updates only that user's password for a one-time operator-requested reset. Remove the bootstrap variables and reset flag after the reset deploy completes. Locally, set the same variables and run:

   ```bash
   npm run provision:initial-admin
   ```

   After the API logs that the initial administrator was provisioned or reset, remove the bootstrap variables and reset flag from Render and redeploy. Use the email and password you supplied on the sign-in page. After signing in, an account can change its password under **Settings**.

5. Start the API with `npm run dev`. The frontend runs separately from `frontend` with `npm install` and `npm run dev`.

An organisation administrator can invite a second administrator from the workspace. Rule drafts require approval by a different administrator. Approved amount thresholds create review cases for matching transactions. Transaction intake requires `amount`, `currency`, `paymentMethod`, and a unique `sourceReference` (or `Idempotency-Key` header); `userId` and organisation IDs from clients are ignored.

The competitor capability review and product gap assessment are in [PRODUCT_BENCHMARK.md](PRODUCT_BENCHMARK.md).

## Current implementation limits

- Tenant boundaries and role checks cover the implemented transaction, rules, case, invitation, and organisation-switching flows. A full policy audit across any new resource is still required.
- Invitation links are one-use, revocable, and expire after 24 hours. An administrator shares each link through an approved channel; this build does not send email or provide email verification or MFA/SSO.
- Audit events and investigation notes are append-only at the database layer. Case assignment, notes, state changes, rule changes, and invitation actions are recorded.
- Institution service credentials, signed source requests, queue-backed ingestion, batch adapters, reconciliation, evidence files, case SLAs, controlled exports, backup restore, and incident recovery are not complete.
- Rate limits are in-process and reset on restart. A scaled or multi-instance deployment needs a shared rate-limit store or trusted edge control.
- Risk scoring is deliberately disabled. The ML service returns no score until the feature contract, data governance, training, independent validation and model lifecycle are rebuilt and approved.
- PayChangu endpoints have been removed until a tenant-bound adapter, verified webhooks, replay protection, and reconciliation are implemented. It is optional and is not a universal bank connection.
- A credential was found in legacy webhook simulation code and has been removed from the working tree. Rotate the exposed PayChangu credential with the provider, especially if this repository was ever pushed or shared.
- Read the product benchmark before making competitor, fraud-detection, AML-compliance, or production-readiness claims. The current amount-threshold rule is only a workflow demonstrator.

See the supplied Algorithm and System Design document for the proposed target workflows and acceptance gates.
