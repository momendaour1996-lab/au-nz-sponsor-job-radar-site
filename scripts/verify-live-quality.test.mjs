import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {
 PAGE_SIZE,FIRST_LOAD_LIMIT,englishSecondaryMatch,filterJobs,feedCoverage,
 countSponsorshipSignals,fetchJobPages,
} from "../live/quality.mjs";
const root=new URL("../",import.meta.url);
const read=async path=>readFile(new URL(path,root),"utf8");
const html=await read("live/index.html");
const script=await read("live/app.js");
const statusDoc=await read("live/STATUS.md");
const mk=(title,sponsorship="unknown",state="NT",firstSeenAt=1000)=>({title,sponsorship,state,firstSeenAt,organisation:"Public School",source:"Official Careers",key:title});

test("paging retrieves all 71 records instead of only first 50, and faithfully reports total",async()=>{
 const all=Array.from({length:71},(_,i)=>({_id:String(i),title:"English Teacher "+i}));
 const calls=[];
 const result=await fetchJobPages(async ({paginationOpts:{numItems,cursor}})=>{
   const start=cursor===null?0:Number(cursor);
   calls.push({numItems,cursor});
   const page=all.slice(start,start+numItems);
   const next=start+page.length;
   return {page,isDone:next>=all.length,continueCursor:next>=all.length?"":String(next)};
 });
 assert.equal(result.items.length,71);
 assert.equal(result.complete,true);
 assert.equal(result.cursor,null);
 assert.equal(result.pages,2);
 assert.deepEqual(calls.map(x=>x.numItems),[50,50]);
 assert.equal(FIRST_LOAD_LIMIT,500);assert.equal(PAGE_SIZE,50);
});
test("partial loading is explicit and next page can continue, with no unbounded extraction",async()=>{
 const all=Array.from({length:117},(_,i)=>({_id:String(i)}));
 const fn=async({paginationOpts:{numItems,cursor}})=>{
  const start=cursor?Number(cursor):0;
  return {page:all.slice(start,start+numItems),isDone:start+numItems>=all.length,
    continueCursor:String(start+numItems)};
 };
 const first=await fetchJobPages(fn,{limit:100});
 assert.equal(first.items.length,100);assert.equal(first.complete,false);assert.equal(first.cursor,"100");
 const next=await fetchJobPages(fn,{cursor:first.cursor,limit:100});
 assert.equal(next.items.length,17);assert.equal(next.complete,true);
});
test("corrupt/stalled pages fail rather than inventing complete coverage",async()=>{
 await assert.rejects(fetchJobPages(async()=>({page:[],isDone:false,continueCursor:"1"})),/stalled|Invalid/i);
 await assert.rejects(fetchJobPages(async()=>({page:[],isDone:false,continueCursor:null})),/Invalid/i);
 await assert.rejects(fetchJobPages(async()=>({page:"bad",isDone:true})),/Malformed/i);
 await assert.rejects(fetchJobPages(async()=>({page:[],isDone:true}),{limit:5000}),/invalid limit/i);
});
test("secondary English filter keeps relevant English roles, not primary or unrelated roles",()=>{
 assert.equal(englishSecondaryMatch(mk("Secondary English / Humanities Teacher")),true);
 assert.equal(englishSecondaryMatch(mk("Senior School EAL/D Teacher")),true);
 assert.equal(englishSecondaryMatch(mk("Primary English Teacher")),false);
 assert.equal(englishSecondaryMatch(mk("Kindergarten English Teacher")),false);
 assert.equal(englishSecondaryMatch(mk("Secondary Physical Education Teacher")),false);
 assert.equal(englishSecondaryMatch(mk("Secondary Teacher - Multiple subjects")),false);
});
test("country, sponsorship, freshness and search respect exact user-level filters",()=>{
 const roles=[mk("Secondary English Teacher","conditional","NT",1000),mk("Secondary English Teacher QLD","unknown","QLD",1000),
   mk("Primary English Teacher","verified","NT",1000),mk("Secondary English Teacher NZ","excluded","NZ",1000),
   mk("English Literature Teacher NZ","verified","NZ",1000),mk("Senior Maths Teacher","verified","NZ",1000)];
 assert.equal(filterJobs(roles,{englishOnly:true}).length,3);
 assert.equal(filterJobs(roles,{englishOnly:true,sponsor:"conditional"}).length,1);
 assert.equal(filterJobs(roles,{englishOnly:true,sponsor:"signals"}).length,2);
 assert.equal(filterJobs(roles,{englishOnly:true,country:"NZ"}).length,1);
 assert.equal(filterJobs(roles,{englishOnly:true,term:"QLD"}).length,1);
 assert.equal(filterJobs(roles,{englishOnly:true,hours:"24"},1000+25*3600000).length,0);
 assert.equal(filterJobs(roles,{englishOnly:true,hours:"24"},1000+2*3600000).length,3);
});
test("sponsor signals count only loaded pages and do not imply individual employer approval",()=>{
 const rows=[mk("English Teacher","conditional"),mk("Secondary English","verified"),mk("Senior English","unknown")];
 assert.equal(countSponsorshipSignals(rows),2);
 assert.equal(countSponsorshipSignals(rows.slice(0,1)),1);
});
test("initialized alone never proves that a scanner is currently operational",()=>{
 const now=Date.parse("2026-12-07T12:00:00Z");
 const good=[{healthy:true,matchedCount:2,checkedAt:now-30000,cadence:1}];
 const stale=feedCoverage({initialized:true,count:71,lastRunAt:now-60*60000,checked:1},good,50,false,now);
 assert.equal(stale.recent,false);assert.equal(stale.headline,"آخر فحص غير حديث");
 assert.equal(stale.total,71);assert.equal(stale.loaded,50);assert.equal(stale.complete,false);
 assert.match(stale.scope,/صفحات أخرى/);
 const live=feedCoverage({initialized:true,count:71,lastRunAt:now-60000,checked:2},good,71,true,now);
 assert.equal(live.recent,true);assert.equal(live.matched,1);
 assert.equal(live.headline,"فحص حديث للمصادر المتاحة");
 const empty=feedCoverage({initialized:true,count:71,lastRunAt:now-1000,checked:0},[],71,true,now);
 assert.equal(empty.headline,"فحص حديث بلا مصدر مؤكد في الدورة");
 const notStarted=feedCoverage({initialized:false,count:0},[],0,false,now);
 assert.equal(notStarted.headline,"لم يبدأ الفحص");
});
test("live page explicitly scopes counts and labels notifications as unverified",()=>{
 assert.match(html,/id="loadedScope"/);
 assert.match(html,/option value="signals" selected/);
 assert.match(html,/id="englishOnly" checked/);
 assert.match(html,/type="module" src="\.\/app\.js\?v=7"/);
 assert.match(html,/href="\.\/styles\.css\?v=6"/);
 assert.match(html,/id="includeUnknown"/);
 assert.doesNotMatch(html,/id="includeUnknown" checked/);
 assert.match(html,/لم يُختبر وصول Web Push فعليًا/);
 assert.match(script,/fetchJobPages/);
 assert.match(script,/feedCoverage/);
 assert.match(script,/countSponsorshipSignals/);
 assert.match(script,/totalInDb/);
 assert.doesNotMatch(script,/s\.initialized\?"مراقبة الخادم نشطة"/);
});
test("no new schedules or device activation and existing backend untouched by this change",()=>{
 assert.match(script,/\$\("enablePush"\)\.addEventListener\("click",enable\)/);
 assert.match(script,/\$\("disablePush"\)\.addEventListener\("click",disable\)/);
 assert.match(script,/if\(device\.registered\)/);
 assert.match(script,/setInterval\(\(\)=>\{if\(document\.visibilityState==="visible"\)load\(\);\},60000\)/);
 assert.doesNotMatch(script,/\bawait enable\(\)/);
 assert.doesNotMatch(script,/\bawait testPush\(\)/);
 assert.doesNotMatch(script,/new Notification\(/);
 assert.match(statusDoc,/Push \*\*delivery to a real iPhone or Windows Opera device is unverified\*\*/);
});

test("zero matching sponsor jobs receives truthful explanation and a non-mutating browsing option",()=>{
 assert.match(script,/if\(!list\.length\)/);
 assert.match(script,/لا توجد وظيفة تطابق شروط العرض الحالية/);
 assert.match(script,/هذه ليست شهادة بعدم وجود وظائف/);
 assert.match(script,/widen\.addEventListener\("click"/);
 assert.match(script,/\$\("sponsorFilter"\)\.value="all"/);
 assert.match(script,/archive\.href="\.\.\/"/);
 assert.match(script,/if\(s\.lastError&&!yes\)/);
 assert.doesNotMatch(script,/if\(s\.lastError\)block\.append/);
});

test("a prior push registration never falsely declares real device delivery",()=>{
 assert.match(script,/function stateUI\(\)/);
 assert.match(script,/Notification\.permission/);
 assert.match(script,/مسجّل بالخادم — وصول الإشعار غير مُتحقّق/);
 assert.match(script,/مسجّل بالخادم — الإذن غير جاهز/);
 assert.match(script,/لا يُعدّ تسجيل الخادم تأكيدًا لوصول إشعار/);
 assert.match(html,/تسجيل الخادم لا يثبت وصول إشعار فعلي/);
 assert.doesNotMatch(script,/active\?"مفعّل":"غير مفعّل"/);
 assert.match(script,/\$\("enablePush"\)\.addEventListener\("click",enable\)/);
 assert.doesNotMatch(script,/await\s+enable\(\)/);
});

test("the browser and independent site share source-scanner role precision fixtures",()=>{
 const examples=[
  ["Secondary English Teacher",true],["Senior School EAL/D Teacher",true],
  ["English / Humanities Teacher",true],["Primary English Teacher",false],
  ["Primary and Secondary English Teacher",true],["Secondary Humanities Teacher",false],
  ["Secondary Mathematics Teacher",false],["English tutor",false],
  ["Kindergarten English Teacher",false],["English Teacher Aide",false],
  ["ESL Teacher",true],["EAL Teacher",true]
 ];
 for(const [title,expected] of examples)
   assert.equal(englishSecondaryMatch({title}),expected,title);
});
test("mixed Primary and Secondary English survives both strict live and independent filters",()=>{
 const roles=[mk("Primary and Secondary English Teacher","conditional"),
              mk("Primary English Teacher","conditional"),
              mk("Secondary Humanities Teacher","conditional")];
 assert.deepEqual(filterJobs(roles,{englishOnly:true,sponsor:"signals"}).map(x=>x.title),
   ["Primary and Secondary English Teacher"]);
});
