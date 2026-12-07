# AU + NZ Sponsor Job Radar — audited public archive

## Live beta (separate from the audited archive)

**[Open live AU + NZ radar on GitHub Pages](https://momendaour1996-lab.github.io/au-nz-sponsor-job-radar-site/live/)**

The `/live/` subpath is a separate, installable PWA connected to the existing Macaly-managed Convex radar. It displays the live job feed and source health, and contains Web Push registration and test controls. The connection/feed were confirmed in original Opera on 7 December 2026 (71 database listings; 16 sources logged, 5 recently matched). **Actual iPhone/Windows push delivery is not yet verified, and the production backend is not independently migrated.** SEEK/Indeed and other blocked sources are not guaranteed. [Current verification and blockers](live/STATUS.md).

The website root `/` remains a read-only, audited archive and is not a live notification service. No original archive data or active notifications were replaced.

**[Open the published website](https://momendaour1996-lab.github.io/au-nz-sponsor-job-radar-site/)**

Public, read-only Arabic dashboard for archived secondary English teacher vacancies in Australia and New Zealand, audited 7 December 2026. It is **not** a live vacancy monitor, notification service, or employer application service.

- **65** public postings: 63 inherited archived opportunities plus 2 researched NT teacher adverts; **62** have English listed.
- **0** individually confirmed sponsorship approvals for an overseas applicant. **3 conditional leads:** 2 adverts saying international sponsorship *may be considered* (Marrara Christian College / Nhulunbuy Christian College), and 1 TCE5223 form option to request sponsorship. All require independent employer confirmation.
- [Catholic Education Northern Territory](https://www.ceont.catholic.edu.au/employment/sponsored-visa-sponsorship-pathways/) explicitly states it is an approved visa sponsor (network-level, not a guarantee for any role); government school-discretion and NT Christian Schools policies are presented separately.
- Both new NT Christian Schools English role advertisements have **mandatory personal Christian ethos, religious observance and teaching obligations**. The dashboard shows these prominently; no applicant eligibility is inferred.
- 22 original CareerOne links were not directly readable, 9 NSW role pages contained incomplete details. This is *uncertainty*, not evidence that a vacancy is closed or a school refuses sponsorship.
- Search, source links, role eligibility, deadlines, subject fit, sponsor-evidence categories and browser-only saved/preparation stages are available. Nothing is sent to a school.
- **No scheduled alerts, recurring monitoring, automatic outbound mail, or automatic applications**. The website stores saved roles locally in the current browser only.

See [sponsorship evidence and limitations](SPONSORSHIP_AUDIT.md). Latest evidence data: [65 audited roles](data/jobs.json) and [verification summary](data/verification.json). Publishing uses GitHub Pages from the **public site-only repository**. Original private engine and data are not published.


## Source status correction — 7 Dec 2026

- Both recent NT Christian Schools English job-board adverts remain visible on Teachers On Net but are **not currently listed under those exact titles on the employer's official careers index**. Their current availability is **unverified**, not confirmed open or closed.
- A [CENT Secondary Teacher general intake](https://teacherson.net/vacancy/160026-secondary-teacher-catholic-education-northern-territory) accepts candidates with potential visa sponsorship consideration (advert deadline 4 Jan 2027), but **English is not specified**; it is a separate pathway card rather than a new English vacancy.
- CENT's [visa sponsorship page](https://www.ceont.catholic.edu.au/employment/sponsored-visa-sponsorship-pathways/) and [Register Your Interest page](https://www.ceont.catholic.edu.au/employment/register-your-interest/) conflict over the requirement for an overseas applicant to already hold a valid work visa. This has been flagged, not resolved by assumption.


## Additional current official sponsorship routes (checked 7 December 2026)

- **[Catholic Education Ballarat (DOBCEL)](https://www.dobcel.catholic.edu.au/careers/international-employment)** has an **official international-teacher recruitment page** describing sponsorship for eligible teachers under subclass 482, across primary/secondary schools in western Victoria. Its stated prerequisites include teacher-training study, practicum, AITSL where applicable, Victorian registration and at least one year of experience. [Official careers portal](https://careers.dobcel.catholic.edu.au/jobs/search). **No individually offered English teaching role, employer nomination, or visa approval has been confirmed.** The published general programme is not proof of legal sponsorship for any particular vacancy.
- **[ACT Education Directorate](https://www.jobs.act.gov.au/how-we-hire/gazettes/view-gazette?assetId=3173990)** has fresh ACT Government Gazette teacher adverts saying business sponsorship is available but **assessed individually**. The public examples verified are Physical/Outdoor Education roles, **not an identified English job**. [ACT Education vacancy portal](https://www.jobs.act.gov.au/jobs/education). Teacher registration TQI and WWVP requirements remain separate.
- **Strict counter definitions:** One entity, CENT, *expressly describes itself as an approved sponsor* in its employer website; two employer networks (CENT + Ballarat) openly *advertise visa sponsorship for eligible teachers*. ACT and Northern Territory government have case-by-case school/position pathways. The latter are not counted as two extra approved sponsors, and **zero** schools have promised sponsorship to the individual offshore English teacher.
- Search-engine results frequently include unverified sponsorship aggregators with anonymous employers, mismatched location terms and indefinite school identities. These were deliberately **not** promoted to verified role-specific leads. No new scheduled searches, device permissions, alerts, outbound emails, or applications were initiated.


## Live frontend integrity repair — 7 Dec 2026

The `/live/` beta now paginates beyond the first 50 records (up to 500 per batch), distinguishes **loaded** vs **backend-reported** totals, does not label `initialized` as sufficient evidence of fresh scanning, and defaults to secondary English titles that have conditional/verified sponsorship **signals** (not employer promises). Previously registered notification devices and existing server timers are unchanged; new visitors see the unknown-sponsorship push preference unchecked. This patch introduces no new scheduled work and does not confirm Web Push delivery. See [the precise release status](live/STATUS.md) and [source tests](scripts/verify-live-quality.test.mjs).


## Independent read-only GitHub Pages view — 7 December 2026

**[Open the independent snapshot](https://momendaour1996-lab.github.io/au-nz-sponsor-job-radar-site/independent/)**. This is an intentionally separate, strictly read-only view from GitHub Pages to the user's independently controlled Convex **development** database `dependable-flamingo-148` in Sydney. It never registers Web Push devices, sends notifications, schedules scans, submits applications, or changes employment records. All data comes from read-only `radar:status` and paginated `radar:listJobs` queries. A manual refresh re-reads only.

A one-time **[exact 71/71 job record parity run](https://github.com/momendaour1996-lab/au-nz-sponsor-job-radar/actions/runs/47835906987)** at 13:55 UTC on 7 Dec 2026 confirmed **0 missing, 0 extra, 0 modified records** comparing old Macaly-managed Convex and independent development Convex; hashes match. It does NOT certify continuous synchronization, source monitoring, job vacancy availability, job-specific employer visa sponsorship, Web Push receipt or completion of the backend cutover. The independent environment has **zero scheduled Cron jobs**; old original production remains untouched until a safe full migration is proven.
