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
