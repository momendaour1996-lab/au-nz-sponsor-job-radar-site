# AU + NZ Job Radar — live GitHub Pages checkpoint

Verified 7 December 2026. Original public archive and its audited dataset remain unchanged.

## Live beta
- **Live PWA:** https://momendaour1996-lab.github.io/au-nz-sponsor-job-radar-site/live/
- **Archive:** https://momendaour1996-lab.github.io/au-nz-sponsor-job-radar-site/
- **Original backend:** Convex deployment groovy-pika-525, originally attached to Macaly project `bb8ivhf7eq3hiyslu504atuc`. The GitHub Pages interface is **not** a complete independent backend migration.
- **Verified directly in original Opera Neon:** PWA page renders, HTTP Convex queries connect, 71 stored listings displayed in the database, 16 recorded source adapters, 5 with recent matched listings at check time. Role-specific verified offshore sponsorship count remained **zero**.
- JavaScript syntax check of deployed client passed; the browser displayed genuine first-party feed links, search/filter fields and source-health records.
- Site is HTTPS, manifest and service worker are scoped under `/live/`. Do not alter the audited root archive.
- The GitHub repo contains no VAPID private keys, bearer tokens, employer passwords or push subscription secrets.
- Only the already-existing Convex cron is responsible for continuous scanning. No separate ChatGPT reminder, scheduled email or GitHub Actions monitoring job was created.

## Honest limits / blockers
1. Web Push **delivery to a real iPhone or Windows Opera device is unverified**. It requires per-device browser permission and explicit notification test confirmation. Clicking a test button is not proof of receipt.
2. Backend currently serves **legacy device-registration arguments**: deviceId / endpoint / p256dh / auth / includeUnknown / stateFilter. The live site uses that actual legacy contract, not the newer (GitHub-only) deviceSecret schema. Advanced keyword and verified-only alert filters are visibly disabled.
3. The original Macaly Cloud workspace has exhausted its monthly Cloud action allowance (100/100) until 2027-01-01 UTC, preventing further backend deploy commands through that provider at this checkpoint.
4. Some sources return successful HTML but no matching roles; LinkedIn reported HTTP 429; SEEK and Indeed cannot be scraped directly. Source status is shown independently and never disguised as full coverage.
5. Convex production has **not** been migrated to independently controlled hosting; GitHub Pages remains a frontend to the original managed backend. Do not delete the old project or database.
6. Only new positions discovered after source baseline should trigger push, where supported; no historical backlog flood.
7. Applicant's governing rules workbook (Drive ID `1JWblDguyq9XYcK14Irz7EVMAnQ0mjFO8`) is **READ ONLY**; nothing in this update changes it.

## Safest next action
- On iPhone: open the live URL in Safari, Share → Add to Home Screen; launch from icon, allow notifications, press test.
- On Windows: open the live URL in Opera Neon, allow site and Windows notifications, press test.
- Verify two real receipts and clicking through to employer pages before considering Web Push PASS.
- Independent Convex hosting and current source test coverage remain outstanding before any Macaly deletion.

**Do not describe the live beta as complete independent hosting, full support for all job sites or verified instant iPhone notifications.**


## One-time frontend corrective release — 7 December 2026

**Scope: GitHub Pages `/live/` display and non-mutating client-side filters only.** The existing Convex backend, cron, saved device registrations, subscriptions, PushManager, SW, employer applications and archive were **not modified**. No additional scheduled scans, future notifications, job applications or outbound emails were initiated.

- **Accurate pagination:** The previous frontend only read the first 50 database results, while the headline showed the server count (e.g. 71). The new frontend loads successive pages up to a **500-record safety cap** per refresh, checks cursor progression, removes duplicates and reports loaded records separately from the count supplied by the server. It displays a "Load more" button if more pages exist; no guarantee that the server's cumulative count equals the exact current count is inferred.
- **Strict display defaults:** The browser now defaults to notices whose titles mention English/Literature/Literacy/EALD and are not primary-only, AND whose backend sponsor flag is "conditional" or "verified". Users can explicitly switch to all roles, all sponsorship statuses, other regions, or other date windows. This is **only a browser filter**: it is NOT an employer sponsorship assessment and does not implement a verified-only push filter on the backend.
- **Alert preferences:** The previously checked "include unknown sponsor" preference is unchecked for new visitors. Previously saved device subscriptions/preferences remain unchanged. New push registrations still require a direct user click and browser permission, and receipt remains unverified.
- **Honest source status:** `initialized` alone is no longer displayed as proof of active scanning. A recent attempt and at least one checked source are required before the dashboard labels a cycle recent; per-source matching remains distinct from full search coverage. Current jobs and source availability are not independently checked by this code.
- **Quality:** Automated pure logic tests check two-page 71-row retrieval, bounded cursors, stalled/malformed pagination failures, English-only subject matching, sponsorship and regional filters, stale scanner status, and absence of unauthorized device activation. Existing 13 role-evidence regression tests are retained, and the CI workflow now validates the real live client ES module. Review the GitHub workflow run and actual Opera Neon rendering before marking the release PASS.

**Remaining HOLD:** iPhone/Opera Web Push delivery, complete primary-source coverage, independently hosted backend, role-specific sponsorship for the individual offshore English teacher, closed/expired vacancy verification, and controlled end-to-end portal application.

## 7 Dec 2026 — notification registration honesty (frontend only)

The old live frontend printed an unqualified **"مفعّل"** once the legacy backend said a device registration was enabled. This does not prove that the currently running browser has OS permission, holds an active PushManager subscription, or received any notification. The public view now distinguishes *server registration* from *actual device delivery*, checks browser notification permission only by read-only property access, and states that real delivery remains unverified. No subscription was created, reactivated, modified, tested or canceled; no original monitoring/cron/backend was touched.


## Verified independent snapshot, exact backend data parity — 7 Dec 2026

- Independent development Convex: https://dependable-flamingo-148.ap-southeast-2.convex.cloud ; one-time deploy https://github.com/momendaour1996-lab/au-nz-sponsor-job-radar/actions/runs/47833658547 succeeded with the scanner Cron replaced by an empty schedule during deployment. Dashboard's Cron Jobs page showed no registered jobs.
- The private GitHub source's one-time independent frontend build succeeded https://github.com/momendaour1996-lab/au-nz-sponsor-job-radar/actions/runs/47834083496 . Artifact exists but is not published as the existing live site.
- Exact read-only backend data comparison [workflow run](https://github.com/momendaour1996-lab/au-nz-sponsor-job-radar/actions/runs/47835906987) **PASS** at 2026-12-07 13:55 UTC: 71 original records versus 71 independent records, missing 0, extra 0, modified 0, matching SHA-256 digests. Equality is point-in-time and will not be maintained automatically by this deployment.
- For safe manual viewing, the GitHub Pages site now has `/independent/`: a new *read-only* listing interface querying the independent development backend. It does not contain the live page's notification UI/service-worker, never schedules checks or invokes API mutations, and clearly labels snapshot age. Do not call it a live job monitor or replace `/live/` without independently verified monitoring and delivery. The old Macaly project is not deleted.

## 7 December 2026 — consistent secondary English role fit

Previously the public client rejected every title mentioning **Primary** even when **Secondary** was also explicitly present. The original source scanner already permitted genuine mixed Primary **and** Secondary English teaching roles. The shared public browser filter now mirrors the source-scanner role-title constraints including EAL, EAL/D and ESL, excludes unrelated Humanities-only, primary-only, aide and tutor roles, and correctly preserves mixed secondary roles. Static fixtures validate both live and independent viewers through the one shared `live/quality.mjs`. Does not create scanners, notifications or submissions.
