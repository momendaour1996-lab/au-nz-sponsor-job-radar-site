/**
 * Pure, browser/Node-compatible read-only helpers.
 * Does not schedule scans, register devices, send notifications or submit applications.
 */
export const PAGE_SIZE=50;
export const FIRST_LOAD_LIMIT=500;
// Mirrors the source-scanner's documented subject/age-stage rules.
const ENGLISH_SUBJECT=/\b(?:english|literacy|literature|language arts|eal\/?d|eal|esl)\b/i;
const TEACHING_ROLE=/\b(?:teacher|teaching|educator|instructor|secondary|high school|senior school|head of|faculty)\b/i;
const EXCLUDED_ROLE=/\b(?:assistant|school officer|teacher aide|relief only|principal religious|kindergarten|preschool|early childhood|tutor)\b/i;
const PRIMARY_STAGE=/\b(?:primary|elementary|junior primary|early years)\b/i;
const SECONDARY_STAGE=/\b(?:secondary|high school|senior school|years?\s*(?:7|8|9|10|11|12))\b/i;
export function englishSecondaryMatch(job){
  const title=String(job?.title??"");
  return ENGLISH_SUBJECT.test(title)&&TEACHING_ROLE.test(title)&&
    !EXCLUDED_ROLE.test(title)&&!(PRIMARY_STAGE.test(title)&&!SECONDARY_STAGE.test(title));
}
export function filterJobs(jobs,filters={},now=Date.now()){
  const term=String(filters.term??"").trim().toLocaleLowerCase();
  return jobs.filter(j=>{
    if(!j||j.sponsorship==="excluded")return false;
    if(filters.englishOnly&& !englishSecondaryMatch(j))return false;
    if(filters.sponsor==="signals"&&!["conditional","verified"].includes(j.sponsorship))return false;
    if(filters.sponsor&&filters.sponsor!=="all"&&filters.sponsor!=="signals"&&j.sponsorship!==filters.sponsor)return false;
    if(filters.country&&filters.country!=="all"&&(j.state==="NZ"?"NZ":"AU")!==filters.country)return false;
    if(filters.hours&&filters.hours!=="all"){
      const seen=Number(j.firstSeenAt);
      if(!Number.isFinite(seen)||seen<=0||now-seen>Number(filters.hours)*3600000)return false;
    }
    return !term||[j.title,j.organisation,j.source,j.state].some(x=>String(x??"").toLocaleLowerCase().includes(term));
  });
}
export function feedCoverage(status,health,loaded,complete,now=Date.now()){
  const total=Number(status?.count)||0;
  const checkedAt=Number(status?.lastRunAt);
  const age=Number.isFinite(checkedAt)&&checkedAt>0?now-checkedAt:Infinity;
  const matched=(Array.isArray(health)?health:[]).filter(x=>x?.healthy&&
    Number(x.matchedCount)>0&&Number.isFinite(Number(x.checkedAt))&&
    now-Number(x.checkedAt)>=0&&now-Number(x.checkedAt)<(Number(x.cadence)*3+2)*60000).length;
  const initialized=!!status?.initialized;
  const recent=initialized&&age>=0&&age<15*60000;
  const checked=Number(status?.checked)||0;
  const headline=!initialized?"لم يبدأ الفحص":
    !recent?"آخر فحص غير حديث":
    checked<=0?"فحص حديث بلا مصدر مؤكد في الدورة":
    "فحص حديث للمصادر المتاحة";
  return {
    total, loaded, complete, matched, sourceTotal:Array.isArray(health)?health.length:0,
    recent, headline, checked, ageMinutes:Number.isFinite(age)?Math.floor(age/60000):null,
    scope:complete?"عُرضت جميع السجلات التي أعادتها صفحات الخادم":"توجد صفحات أخرى لم تُحمّل بعد",
  };
}
export function countSponsorshipSignals(jobs){
  return jobs.filter(j=>j?.sponsorship==="conditional"||j?.sponsorship==="verified").length;
}
export async function fetchJobPages(fetchPage,{cursor=null,limit=FIRST_LOAD_LIMIT,pageSize=PAGE_SIZE}={}){
  if(typeof fetchPage!=="function")throw new TypeError("fetchPage function required");
  if(!Number.isInteger(limit)||limit<1||limit>1000)throw new RangeError("invalid limit");
  const items=[],keys=new Set();
  let next=cursor,done=false,pageCount=0;
  while(items.length<limit&&!done){
    const previous=next;
    const remaining=limit-items.length;
    const result=await fetchPage({paginationOpts:{numItems:Math.min(pageSize,remaining),cursor:next}});
    if(!result||!Array.isArray(result.page)||typeof result.isDone!=="boolean")
      throw Error("Malformed job pagination response");
    for(const item of result.page){
      if(!item||typeof item!=="object")continue;
      const identity=String(item._id??item.key??item.url??"");
      if(identity&&keys.has(identity))continue;
      if(identity)keys.add(identity);
      items.push(item);
    }
    pageCount++;
    done=result.isDone;
    next=done?null:result.continueCursor;
    if(!done&&(!next||next===previous||result.page.length===0))
      throw Error("Invalid or stalled pagination cursor");
    if(pageCount>100)throw Error("Pagination safety limit reached");
  }
  return {items,cursor:next,complete:done,pages:pageCount};
}
