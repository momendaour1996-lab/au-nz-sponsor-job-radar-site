import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
const root=new URL("../",import.meta.url);
const read=async path=>readFile(new URL(path,root),"utf8");
const jobs=JSON.parse(await read("data/jobs.json"));
const review=JSON.parse(await read("data/verification.json"));
const html=await read("index.html");
const script=await read("app.js");

test("all 63 public vacancies have a dated, candid review status",()=>{
  assert.equal(jobs.length,63);
  assert.equal(review.reviewedRecords,63);
  assert.equal(new Set(jobs.map(x=>x.key)).size,63);
  assert.ok(jobs.every(x=>x.auditDate==="2026-12-07"));
  assert.ok(jobs.every(x=>["indexed_only","platform_listing_read","publisher_page_read",
    "portal_limited","board_listing_only"].includes(x.reviewStatus)));
  assert.ok(jobs.every(x=>x.evidenceSummary.length>30&&x.reviewSource.startsWith("https://")));
  const counts=Object.fromEntries(Object.entries(review.reviewedSourceTypes));
  assert.deepEqual(counts,{
    indexed_only:22,platform_listing_read:18,publisher_page_read:13,
    board_listing_only:1,portal_limited:9
  });
});
test("no false positives: role-specific offshore sponsorship requires direct job evidence",()=>{
  assert.equal(jobs.filter(x=>x.sponsorship==="verified").length,0);
  assert.equal(review.roleSpecificOffshoreSponsorConfirmed,0);
  const conditional=jobs.filter(x=>x.sponsorship==="conditional");
  assert.equal(conditional.length,1);
  assert.equal(conditional[0].sponsorshipFinding,"sponsorship_request_option");
  assert.match(conditional[0].key,/TCE5223/);
  assert.match(conditional[0].evidenceSummary,/غير مثبتة/);
});
test("explicit disqualification never appears as a sponsored opportunity",()=>{
  const excluded=jobs.filter(x=>x.sponsorship==="excluded");
  assert.equal(excluded.length,1);
  assert.equal(excluded[0].sponsorshipFinding,"citizenship_pr_only");
  assert.match(excluded[0].reviewSource,/careers\.cg\.catholic\.edu\.au/);
  assert.equal(excluded[0].key.includes("4496568942"),true);
  assert.equal(review.explicitCitizenshipOrPRRestriction,1);
});
test("three QLD multi-subject adverts without English listed are visibly flagged",()=>{
  const mismatched=jobs.filter(x=>x.subjectFit==="english_not_listed");
  assert.equal(mismatched.length,3);
  assert.deepEqual(new Set(mismatched.map(x=>x.url.split("/").pop())),
    new Set(["QLD-650630","QLD-647118","QLD-671063-25"]));
  assert.equal(review.unrelatedQLDRoles,3);
  assert.equal(jobs.filter(x=>x.subjectFit==="english_confirmed").length,60);
});
test("NZ AEWV 30-hours condition and original employer names remain legible",()=>{
  const short=jobs.find(x=>x.url.endsWith("/1HB23X"));
  assert.equal(short.sponsorshipFinding,"insufficient_hours_for_aewv");
  assert.match(short.evidenceSummary,/3–9/);
  assert.equal(short.organisation,"Kip McGrath Pakuranga");
  for(const x of jobs.filter(x=>x.state==="NZ"))
    assert.ok(!x.organisation.includes("Certificated teacher"));
});
test("archive still cannot claim it is a live applicant monitor",()=>{
  assert.equal(review.liveMonitoring,false);
  assert.equal(review.alertsActive,false);
  assert.ok(html.includes("review-total")&&html.includes("fit"));
  assert.ok(script.includes("evidenceSummary")&&script.includes("reviewSource"));
  assert.ok(!script.includes("sendNotification("));
  assert.ok(!script.includes("registerDevice("));
  assert.ok(jobs.every(x=>/^https:\/\//.test(x.url)&&/^https:\/\//.test(x.reviewSource)));
  for(const x of jobs){
    if(x.deadline)assert.match(x.deadline,/^20\d\d-\d\d-\d\d$/);
  }
});
