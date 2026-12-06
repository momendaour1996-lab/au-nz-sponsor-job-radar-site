const el=(id)=>document.getElementById(id);
let jobs=[],shown=[],saved=Object.create(null),audit=null;
const KEY="au-radar-archive-saved-v1";
const stages={saved:"محفوظة",sponsorship_check:"التحقق من السبونسر",
  documents_prepared:"تجهيز الأوراق",portal_ready:"جاهز لفتح البوابة",
  awaiting_approval:"بانتظار الموافقة على التقديم"};
const labels={verified:"رعاية فردية مثبتة",conditional:"خيار طلب الرعاية — غير مضمون",unknown:"السبونسر غير مثبت",excluded:"شرط الأهلية لا ينطبق"};
const reviewLabels={indexed_only:"بيانات من فهرس وسيط؛ القراءة المباشرة محجوبة",
  platform_listing_read:"إعلان منصة عامة؛ تحقق المدرسة غير مكتمل",
  publisher_page_read:"تمت قراءة الإعلان الرسمي للجهة",
  portal_limited:"بوابة الوظيفة لم تعرض تفاصيل كافية",
  board_listing_only:"قائمة وظائف دون تأكيد فردي للرعاية"};
function deadlineLabel(value){
  if(!value||!/^(20\d{2})-(\d{2})-(\d{2})$/.test(value))return "";
  const end=new Date(value+"T23:59:59Z").getTime();
  if(!Number.isFinite(end))return "";
  const label=new Intl.DateTimeFormat("ar-KW",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(end);
  return (Date.now()>end?"انقضى التاريخ المعلن: ":"الموعد المعلن للإغلاق: ")+label;
}
function node(tag,cls,text){
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(text!==undefined)e.textContent=text;
  return e;
}
function safeHref(value){
  try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}
  catch{return null;}
}
function archiveDate(time){
  return new Intl.DateTimeFormat("ar-KW",{year:"numeric",month:"long",day:"numeric",timeZone:"Asia/Kuwait"}).format(time);
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}}
function loadSaved(){
  try{
    const x=JSON.parse(localStorage.getItem(KEY)||"{}");
    if(x&&typeof x==="object"&&!Array.isArray(x)){
      const valid=new Set(jobs.map(j=>j.key));
      for(const [k,v] of Object.entries(x)){
        if(valid.has(k)&&Object.hasOwn(stages,v))Object.defineProperty(saved,k,{value:v,writable:true,configurable:true,enumerable:true});
      }
    }
  }catch{}
}
function makeJob(job){
  const box=node("article","job-card");
  const top=node("div","job-top"),titleBox=node("div");
  titleBox.append(node("h3","job-title",job.title),node("p","job-school",job.organisation));
  const right=node("span","job-score",job.sponsorshipFinding==="sponsorship_request_option"?"خيار طلب الرعاية":"مراجعة 7 ديسمبر");
  top.append(titleBox,right);box.append(top);
  const badges=node("div","job-badges");
  const statusClass=job.sponsorship==="excluded"?"bad":job.sponsorship==="conditional"?"attention":"warn";
  badges.append(node("span","",job.state),node("span",statusClass,labels[job.sponsorship]||labels.unknown));
  if(job.subjectFit==="english_not_listed")badges.append(node("span","bad","الإنجليزية غير مدرجة"));
  if(job.sponsorshipFinding==="insufficient_hours_for_aewv")badges.append(node("span","bad","الساعات لا تكفي لتأشيرة AEWV"));
  if(job.sponsorshipFinding==="existing_work_rights_requested")badges.append(node("span","attention","حق عمل نيوزيلندي مطلوب"));
  box.append(badges,node("div","job-source","المصدر: "+job.source+" · أول ظهور بالسجل: "+archiveDate(job.firstSeenAt)));
  if(job.deadline)box.append(node("div","job-deadline",deadlineLabel(job.deadline)));
  const evidence=node("p","audit-evidence",job.evidenceSummary||"لا يوجد دليل كافٍ على رعاية هذه الوظيفة.");
  const status=node("p","audit-grade","دليل المراجعة: "+(reviewLabels[job.reviewStatus]||"غير محسوم")+" · 7 ديسمبر 2026");
  const note=node("div","audit-detail");note.append(evidence,status);
  const link=safeHref(job.reviewSource);
  if(link&&link!==safeHref(job.url)){
    const proof=node("a","review-link","رابط الدليل الأصلي ↗");
    proof.href=link;proof.target="_blank";proof.rel="noopener noreferrer";note.append(proof);
  }
  if(safeHref(job.pathwaySource)){
    const policy=node("a","review-link","سياسة المسار الحكومي — ليست تعهدًا لهذه الوظيفة ↗");
    policy.href=job.pathwaySource;policy.target="_blank";policy.rel="noopener noreferrer";note.append(policy);
  }
  box.append(note);
  const actions=node("div","job-actions");
  const original=node("a","","فتح الإعلان الأصلي ↗");
  original.href=safeHref(job.url)||"#";original.target="_blank";original.rel="noopener noreferrer";
  const keep=node("button",Object.hasOwn(saved,job.key)?"saved":"","");
  keep.type="button";keep.textContent=Object.hasOwn(saved,job.key)?"✓ محفوظة":"＋ حفظ للمتابعة";
  keep.addEventListener("click",()=>{
    if(Object.hasOwn(saved,job.key))delete saved[job.key];else saved[job.key]="saved";
    persist();render();
  });
  actions.append(original,keep);box.append(actions);
  return box;
}
function renderSaved(){
  const records=jobs.filter(j=>Object.hasOwn(saved,j.key));
  el("saved-total").textContent=String(records.length);
  const root=el("saved");root.replaceChildren();
  for(const job of records.slice(0,20)){
    const block=node("div","saved-entry");
    const link=node("a","",job.title);
    link.href=safeHref(job.url)||"#";link.target="_blank";link.rel="noopener noreferrer";
    const ctl=node("div"),select=node("select");
    select.setAttribute("aria-label","مرحلة تجهيز "+job.title);
    for(const [key,label] of Object.entries(stages)){
      const option=node("option","",label);option.value=key;select.append(option);
    }
    select.value=saved[job.key];
    select.addEventListener("change",()=>{saved[job.key]=select.value;persist();});
    const remove=node("button","","حذف");
    remove.type="button";remove.setAttribute("aria-label","حذف "+job.title);
    remove.addEventListener("click",()=>{delete saved[job.key];persist();render();});
    ctl.append(select,remove);block.append(link,ctl);root.append(block);
  }
}
function render(){
  const q=el("query").value.trim().toLocaleLowerCase();
  const state=el("location").value,sponsor=el("sponsor").value,fit=el("fit").value;
  shown=jobs.filter(j=>
    (!state||j.state===state)&&(!sponsor||j.sponsorship===sponsor)&&(!fit||j.subjectFit===fit)&&
    (!q||[j.title,j.organisation,j.source,j.state].some(v=>v.toLocaleLowerCase().includes(q)))
  );
  if(el("sort").value==="az")shown.sort((a,b)=>a.title.localeCompare(b.title,"en"));
  else if(el("sort").value==="deadline")shown.sort((a,b)=>
    (a.deadline||"9999").localeCompare(b.deadline||"9999")||b.firstSeenAt-a.firstSeenAt);
  else if(el("sort").value==="review")shown.sort((a,b)=>{
    const rank=j=>j.sponsorshipFinding==="sponsorship_request_option"?0:
      j.sponsorship==="excluded"||j.subjectFit==="english_not_listed"?3:
      j.sponsorshipFinding==="insufficient_hours_for_aewv"?2:1;
    return rank(a)-rank(b)||(a.deadline||"9999").localeCompare(b.deadline||"9999")||b.firstSeenAt-a.firstSeenAt;
  });
  else shown.sort((a,b)=>b.firstSeenAt-a.firstSeenAt);
  const root=el("jobs");root.replaceChildren();
  for(const j of shown.slice(0,200))root.append(makeJob(j));
  el("results-count").textContent=shown.length+" نتيجة";
  el("feed-title-count").textContent=String(shown.length);
  el("empty").hidden=shown.length!==0;
  renderSaved();
}
async function start(){
  try{
    const [j,m,v]=await Promise.all([
      fetch("./data/jobs.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("jobs.json "+r.status);return r.json();}),
      fetch("./data/meta.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("meta.json "+r.status);return r.json();}),
      fetch("./data/verification.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("verification.json "+r.status);return r.json();})
    ]);
    if(!Array.isArray(j)||m.liveMonitoring!==false||m.alertsActive!==false||v.reviewedRecords!==j.length||v.liveMonitoring!==false||v.alertsActive!==false)throw Error("Invalid audited archive metadata");
    audit=v;
    jobs=j.filter(x=>x&&typeof x.key==="string"&&safeHref(x.url)&&
      typeof x.firstSeenAt==="number"&&typeof x.title==="string"&&
      typeof x.organisation==="string"&&typeof x.source==="string"&&
      typeof x.state==="string"&&typeof x.sponsorship==="string");
    el("snapshot-date").textContent="آخر لقطة: "+archiveDate(m.sourceSnapshotAt);
    el("total").textContent=String(jobs.length);
    el("au-count").textContent=String(jobs.filter(x=>x.state!=="NZ").length);
    el("nz-count").textContent=String(jobs.filter(x=>x.state==="NZ").length);
    el("verified").textContent=String(jobs.filter(x=>x.sponsorship==="verified").length);
    el("review-total").textContent=String(audit.reviewedRecords);
    el("request-total").textContent=String(jobs.filter(x=>x.sponsorshipFinding==="sponsorship_request_option").length);
    el("excluded-total").textContent=String(jobs.filter(x=>x.sponsorship==="excluded").length);
    el("mismatch-total").textContent=String(jobs.filter(x=>x.subjectFit==="english_not_listed").length);
    loadSaved();render();
    for(const id of ["query","location","sponsor","fit","sort"])
      el(id).addEventListener(id==="query"?"input":"change",render);
  }catch(e){
    el("jobs").replaceChildren(node("div","empty","تعذر تحميل بيانات الأرشيف. أعد تحميل الصفحة أو راجع فحص GitHub Pages."));
    el("results-count").textContent="تعذر التحميل";
    console.error("Archive read error",e);
  }
}
start();
