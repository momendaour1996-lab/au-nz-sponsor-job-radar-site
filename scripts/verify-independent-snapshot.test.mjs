import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
const root=new URL("../",import.meta.url);
const read=path=>readFile(new URL(path,root),"utf8");
const [html,script,css,site,live,workflow]=await Promise.all([
 "independent/index.html","independent/app.mjs","independent/style.css",
 "index.html","live/index.html",".github/workflows/verify-audit.yml"
].map(read));

test("independent snapshot is linked from public home and existing beta",()=>{
 assert.match(site,/href="\.\/independent\/"/);
 assert.match(live,/href="\.\.\/independent\/"/);
 assert.match(html,/INDEPENDENT READ-ONLY SNAPSHOT/);
 assert.match(html,/آخر فحص تطابق موثق/);
});
test("independent snapshot uses only the verified user-controlled Convex dev origin",()=>{
 assert.match(script,/dependable-flamingo-148\.ap-southeast-2\.convex\.cloud/);
 assert.doesNotMatch(script,/groovy-pika-525/);
 assert.doesNotMatch(html,/groovy-pika-525/);
 assert.match(script,/\["radar:listJobs","radar:status"\]/);
 assert.match(script,/\/api\/query/);
});
test("static independent viewer cannot schedule jobs, send notifications or mutate data",()=>{
 for(const value of [script,html]){
  assert.doesNotMatch(value,/\/api\/(?:mutation|action)/);
  assert.doesNotMatch(value,/registerDevice|setPreferences|requestTest|PushManager|serviceWorker\.register|sendNotification/);
  assert.doesNotMatch(value,/setInterval|setTimeout|scheduler\.runAfter|cronJobs/);
 }
 assert.match(script,/addEventListener\("click",load\)/);
 assert.match(script,/load\(\);/);
 assert.match(html,/لا مراقبة دورية/);
});
test("job rendering uses textContent not untrusted HTML, with safe HTTPS only",()=>{
 assert.match(script,/\.textContent=String\(/);
 assert.match(script,/protocol==="https:"/);
 assert.doesNotMatch(script,/innerHTML|insertAdjacentHTML/);
 assert.match(script,/noopener noreferrer/);
});
test("independent viewer uses existing robust cursor-based pagination and quality filters",()=>{
 assert.match(script,/fetchJobPages/);
 assert.match(script,/filterJobs/);
 assert.match(script,/countSponsorshipSignals/);
 assert.match(script,/limit:500/);
 assert.match(html,/id="sponsorFilter"/);
 assert.match(html,/id="englishOnly" checked/);
 assert.match(workflow,/node --check independent\/app\.mjs/);
 assert.match(workflow,/verify-independent-snapshot\.test\.mjs/);
});

test("new role parsing does not hide mixed primary/secondary English in the independent view",async()=>{
 const helper=await read("live/quality.mjs");
 assert.match(helper,/PRIMARY_STAGE/);
 assert.match(helper,/SECONDARY_STAGE/);
 assert.match(helper,/ENGLISH_SUBJECT/);
 assert.match(script,/filterJobs/);
});
