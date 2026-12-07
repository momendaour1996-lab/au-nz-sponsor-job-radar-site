import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
const root=new URL("../",import.meta.url);
const read=async path=>readFile(new URL(path,root),"utf8");
const jobs=JSON.parse(await read("data/jobs.json"));
const review=JSON.parse(await read("data/verification.json"));
const meta=JSON.parse(await read("data/meta.json"));
const html=await read("index.html");
const script=await read("app.js");

test("65 public records, unique URLs, 63 archived plus 2 dated new teacher postings",()=>{
  assert.equal(jobs.length,65);
  assert.equal(review.reviewedRecords,65);
  assert.equal(meta.count,65);
  assert.equal(meta.newVacanciesFromPublisher,2);
  assert.equal(new Set(jobs.map(j=>j.key)).size,65);
  assert.equal(new Set(jobs.map(j=>j.url)).size,65);
  assert.ok(jobs.every(j=>j.auditDate==="2026-12-07"));
  assert.ok(jobs.every(j=>j.evidenceSummary.length>30&&j.reviewSource.startsWith("https://")));
  assert.deepEqual(review.reviewedSourceTypes,{
    indexed_only:22,platform_listing_read:18,publisher_page_read:13,
    board_listing_only:1,portal_limited:9,school_posting_on_job_board:2
  });
  assert.equal(Object.values(review.reviewedSourceTypes).reduce((a,b)=>a+b,0),65);
});
test("two NT English school adverts expressly allow consideration, not guaranteed sponsorship",()=>{
  const roleAd=jobs.filter(j=>j.sponsorshipFinding==="role_ad_considers_international_sponsorship");
  assert.equal(roleAd.length,2);
  assert.deepEqual(new Set(roleAd.map(j=>j.organisation)),new Set(["Marrara Christian College","Nhulunbuy Christian College"]));
  assert.ok(roleAd.every(j=>j.state==="NT"&&j.deadline==="2027-02-25"));
  assert.ok(roleAd.every(j=>j.sponsorship==="conditional"&&j.reviewStatus==="school_posting_on_job_board"));
  assert.ok(roleAd.every(j=>j.url.startsWith("https://teacherson.net/vacancy/")));
  assert.ok(roleAd.every(j=>j.officialApplyUrl==="https://jobs.ntchristianschools.com.au/"));
  assert.ok(roleAd.every(j=>j.religiousRequirement.includes("personal adherence")));
  assert.ok(roleAd.every(j=>j.evidenceSummary.includes("غير")||j.evidenceSummary.includes("لم يتأكد")));
  assert.equal(review.roleSpecificConditionalVisaMention,2);
  assert.equal(review.roleSpecificOffshoreSponsorConfirmed,0);
});
test("form option to request sponsorship remains distinguishable from actual mention",()=>{
  const form=jobs.filter(j=>j.sponsorshipFinding==="sponsorship_request_option");
  assert.equal(form.length,1);
  assert.match(form[0].key,/TCE5223/);
  assert.match(form[0].evidenceSummary,/غير مثبتة/);
  assert.equal(jobs.filter(j=>j.sponsorship==="conditional").length,3);
  assert.equal(jobs.filter(j=>j.sponsorship==="verified").length,0);
  assert.equal(review.canRequestSponsorInForm,1);
});
test("approved sponsor employer is separately proven and never promoted to an individually guaranteed job",()=>{
  const ps=review.employerPaths;
  assert.equal(ps.length,5);
  const cent=ps.find(p=>p.id==="cent");
  assert.equal(cent.kind,"approved_sponsor_confirmed_by_employer");
  assert.equal(cent.source,"https://www.ceont.catholic.edu.au/employment/sponsored-visa-sponsorship-pathways/");
  assert.equal(review.confirmedApprovedSponsorEmployers,1);
  assert.equal(jobs.filter(j=>j.sponsorship==="verified").length,0);
  assert.ok(ps.every(p=>p.source.startsWith("https://")&&p.application.startsWith("https://")));
  assert.ok(html.includes("sponsor-pathways")&&script.includes("renderPathways"));
});
test("existing citizenship-only vacancy is not promoted to a candidate sponsorship path",()=>{
  const excluded=jobs.filter(j=>j.sponsorship==="excluded");
  assert.equal(excluded.length,1);
  assert.equal(excluded[0].sponsorshipFinding,"citizenship_pr_only");
  assert.match(excluded[0].reviewSource,/careers\.cg\.catholic\.edu\.au/);
  assert.equal(review.explicitCitizenshipOrPRRestriction,1);
});
test("Queensland role fit and NZ AEWV short hours remain clearly labeled",()=>{
  const mismatch=jobs.filter(j=>j.subjectFit==="english_not_listed");
  assert.equal(mismatch.length,3);
  assert.deepEqual(new Set(mismatch.map(j=>j.url.split("/").at(-1))),
    new Set(["QLD-650630","QLD-647118","QLD-671063-25"]));
  assert.equal(jobs.filter(j=>j.subjectFit==="english_confirmed").length,62);
  const short=jobs.find(j=>j.url.endsWith("/1HB23X"));
  assert.equal(short.sponsorshipFinding,"insufficient_hours_for_aewv");
  assert.match(short.evidenceSummary,/3–9/);
  assert.equal(short.organisation,"Kip McGrath Pakuranga");
});
test("all unverified advertiser source statuses remain explicit; no claims of current opening",()=>{
  assert.ok(jobs.filter(j=>j.reviewStatus==="indexed_only").length===22);
  assert.ok(jobs.filter(j=>j.reviewStatus==="portal_limited").length===9);
  assert.equal(jobs.filter(j=>j.officialBoardStatus==="not_listed_in_current_public_index").length,2);
  assert.ok(jobs.filter(j=>j.reviewStatus==="school_posting_on_job_board")
    .every(j=>j.listingStatus==="job_board_ad_visible_but_not_on_employer_public_index"));
  assert.ok(jobs.filter(j=>j.officialBoardStatus==="not_listed_in_current_public_index")
    .every(j=>j.officialBoardCheckedAt==="2026-12-07"
      &&j.officialBoardEvidenceUrl==="https://jobs.ntchristianschools.com.au/"
      &&j.evidenceSummary.includes("لا يُعد هذا دليلًا على إغلاق الوظيفة")));
  assert.ok(script.includes("official-board-warning"));
  assert.equal(review.officialBoardNotListedRoleCount,2);
  assert.ok(script.includes("الوظيفة ما زالت متاحة"));
});
test("HTML filters, displayed count, and source link are up to date",()=>{
  assert.ok(html.includes('إنجليزي مدرج (62)'));
  assert.ok(html.includes('جميع الوظائف (65)'));
  assert.ok(html.includes('role-conditional-total'));
  assert.ok(html.includes('approved-employers-total'));
  assert.ok(html.includes('github.com/momendaour1996-lab/au-nz-sponsor-job-radar-site'));
  assert.ok(!html.includes('href="https://github.com/momendaour1996-lab/au-nz-sponsor-job-radar"'));
  assert.ok(script.includes("religious-gate")&&script.includes("sponsor-pathways"));
  assert.ok(script.includes("role_ad_considers_international_sponsorship"));
});
test("no monitoring, personal data, forged applicant communication, or automatic submissions",()=>{
  assert.equal(meta.liveMonitoring,false);
  assert.equal(meta.alertsActive,false);
  assert.equal(review.liveMonitoring,false);
  assert.equal(review.alertsActive,false);
  assert.ok(!script.includes("sendNotification("));
  assert.ok(!script.includes("registerDevice("));
  assert.ok(!script.includes("fetch(\"https://"));
  assert.ok(jobs.every(j=>/^https:\/\//.test(j.url)&&/^https:\/\//.test(j.reviewSource)));
  assert.ok(jobs.every(j=>!Object.hasOwn(j,"email")&&!Object.hasOwn(j,"passport")&&!Object.hasOwn(j,"token")));
  for(const j of jobs)if(j.deadline)assert.match(j.deadline,/^20\d\d-\d\d-\d\d$/);
});

test("CENT secondary teacher role is separate from English jobs and its contradictions are visible",()=>{
  assert.equal(jobs.length,65);
  const cent=review.employerPaths.find(p=>p.id==="cent");
  assert.ok(cent);
  assert.equal(cent.currentTeachingAdvert.url,"https://teacherson.net/vacancy/160026-secondary-teacher-catholic-education-northern-territory");
  assert.equal(cent.currentTeachingAdvert.deadline,"2027-01-04");
  assert.equal(cent.currentTeachingAdvert.EnglishExplicitlyListed,false);
  assert.equal(cent.currentTeachingAdvert.recordType,"employer_recruitment_pool_not_an_english_vacancy");
  assert.ok(cent.currentTeachingAdvert.eligibilityContradiction.includes("Primary Education"));
  assert.ok(cent.expressionOfInterestConflict.note.includes("valid Australian working visa"));
  assert.match(cent.expressionOfInterestConflict.url,/\/register-your-interest\//);
  assert.equal(review.newGeneralSecondaryTalentPoolFound,1);
  assert.equal(review.generalSecondaryTalentPoolSubjectEnglishConfirmed,false);
  assert.equal(review.confirmedApprovedSponsorEmployers,1);
  assert.equal(jobs.filter(j=>j.sponsorship==="verified").length,0);
  assert.ok(script.includes("path-current-role"));
  assert.ok(script.includes("eligibility-warning"));
  assert.ok(!jobs.some(j=>j.url===cent.currentTeachingAdvert.url));
});
test("none of the NT Christian School roles has falsely been called closed or confirmed open",()=>{
  const nt=jobs.filter(j=>j.sponsorshipFinding==="role_ad_considers_international_sponsorship");
  assert.equal(nt.length,2);
  assert.equal(review.latestEmployerBoardCheckAt,"2026-12-07");
  assert.equal(review.officialBoardNotListedRoleCount,2);
  assert.ok(nt.every(j=>j.officialBoardStatus==="not_listed_in_current_public_index"));
  assert.ok(nt.every(j=>j.sponsorship==="conditional"));
  assert.ok(nt.every(j=>j.deadline==="2027-02-25"));
  assert.ok(!nt.some(j=>j.sponsorship==="excluded"||j.sponsorship==="verified"));
  assert.ok(nt.every(j=>!Object.hasOwn(j,"statusClosed")&&!Object.hasOwn(j,"statusOpen")));
  assert.equal(meta.liveMonitoring,false);
});

test("official Ballarat sponsorship programme and ACT case-by-case policy are strictly separate from a confirmed English role",()=>{
  assert.equal(review.employerPaths.length,5);
  const ids=new Set(review.employerPaths.map(p=>p.id));
  assert.deepEqual(ids,new Set(["cent","ballarat","acteducation","ntgovernment","ntchristian"]));
  const ballarat=review.employerPaths.find(p=>p.id==="ballarat");
  assert.equal(ballarat.kind,"institution_publicly_offers_visa_sponsorship");
  assert.equal(ballarat.source,"https://www.dobcel.catholic.edu.au/careers/international-employment");
  assert.equal(ballarat.application,"https://careers.dobcel.catholic.edu.au/jobs/search");
  assert.equal(ballarat.individualEnglishVacancyVerified,false);
  assert.equal(ballarat.advertisesOffshoreRecruitment,true);
  const act=review.employerPaths.find(p=>p.id==="acteducation");
  assert.equal(act.kind,"government_individual_sponsorship_policy");
  assert.match(act.source,/www\.jobs\.act\.gov\.au\/how-we-hire\/gazettes/);
  assert.equal(act.individualEnglishVacancyVerified,false);
  assert.equal(review.confirmedApprovedSponsorEmployers,1);
  assert.equal(review.employerProgramsAdvertiseSponsorship,2);
  assert.equal(review.roleSpecificOffshoreSponsorConfirmed,0);
  assert.equal(jobs.filter(j=>j.sponsorship==="verified").length,0);
  assert.equal(jobs.length,65);
});
test("new official sponsor pathways render without claiming confirmed roles or starting schedules",()=>{
  assert.ok(script.includes('"ballarat"')&&script.includes('"acteducation"'));
  assert.ok(script.includes("individualEnglishVacancyVerified===false"));
  assert.ok(html.includes('id="program-total"'));
  assert.ok(html.includes('id="approved-employers-total"'));
  assert.ok(html.includes('href="./live/"'));
  assert.ok(html.includes("الرادار الحي (الخادم القديم)"));
  assert.ok(html.includes('href="./independent/"'));
  assert.ok(!script.includes("navigator.serviceWorker.register("));
  assert.ok(!script.includes("setInterval("));
  assert.ok(!script.includes("sendNotification("));
  assert.ok(review.employerPaths.every(p=>p.source.startsWith("https://")&&p.application.startsWith("https://")));
});
