"use strict";
import { filterJobs,feedCoverage,countSponsorshipSignals,fetchJobPages } from "./quality.mjs";
// Public frontend. No secrets, external messages, automated submissions or new scheduled tasks.
const API="https://groovy-pika-525.eu-west-1.convex.cloud";
const $=id=>document.getElementById(id);
const regions=["QLD","NSW","VIC","SA","WA","NT","TAS","ACT","AU","NZ"];
const label={verified:"رعاية مثبتة بالنص، ليست موافقة فردية",conditional:"رعاية مشروطة وغير مضمونة",unknown:"السبونسر غير مثبت",excluded:"غير مؤهل/مستبعد"};
const STORE="au-nz-radar-gh-live-device-v1";
let jobs=[],health=[],cursor=null,more=false,device=null,active=false,busy=false,legacy=true,loading=false,totalInDb=0;
async function call(path,args={},kind="query"){
 const res=await fetch(API+"/api/"+kind,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path,args,format:"json"}),cache:"no-store",signal:AbortSignal.timeout(16000)});
 if(!res.ok)throw Error("HTTP "+res.status);
 const data=await res.json();
 if(data.status!=="success")throw Error(data.errorMessage||"خطأ قاعدة البيانات");
 return data.value;
}
const put=(id,v)=>$(id).textContent=String(v);
const d=(t)=>t?new Intl.DateTimeFormat("ar-KW",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kuwait"}).format(t):"غير مثبت";
function ago(t){if(!t)return"غير متاح";const m=Math.max(0,Math.floor((Date.now()-t)/60000));return m<1?"أقل من دقيقة":m<60?m+" دقيقة":m<1440?Math.floor(m/60)+" ساعة":Math.floor(m/1440)+" يوم";}
function elem(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n;}
function url(raw){try{let x=new URL(raw);return x.protocol==="https:"&&!x.username&&!x.password?x.href:null}catch{return null;}}
function feedback(msg,bad=false,id="pushMessage"){put(id,msg);$(id).classList.toggle("error",bad);}
function myDevice(){try{let v=JSON.parse(localStorage.getItem(STORE)||"null");if(v&&v.id&&v.secret)return v;v={id:crypto.randomUUID(),secret:crypto.randomUUID(),registered:false};localStorage.setItem(STORE,JSON.stringify(v));return v}catch{return{id:crypto.randomUUID(),secret:crypto.randomUUID(),registered:false}}}
function accountArgs(){return legacy?{deviceId:device.id}:{deviceId:device.id,deviceSecret:device.secret};}
function accountExtras(path, extras){
 if(!legacy)return extras;
 const keys=path==="radar:registerDevice"?["endpoint","p256dh","auth","includeUnknown","stateFilter"]:
  path==="radar:setPreferences"?["enabled","includeUnknown","stateFilter"]:[];
 const safe={};for(const k of keys)if(Object.prototype.hasOwnProperty.call(extras,k))safe[k]=extras[k];
 return safe;
}
async function accountCall(path,extras={},kind="query"){
 try{return await call(path,{...accountArgs(),...accountExtras(path,extras)},kind);}
 catch(e){
  // Original Macaly backend may predate GitHub's newer deviceSecret check.
  // The fallback is for that deployed legacy schema only; never guess credentials.
  const message=String(e.message||"");
  if(!legacy&&(path==="radar:getDevice"||((/extra field|unexpected field|not allowed|invalid argument|Object contains/i.test(message))&&/deviceSecret/i.test(message)))){
   // Some old deployments conceal schema errors behind a generic Server Error.
   // Probe legacy shape once; only retain fallback if the call really succeeds.
   try{
     const response=await call(path,{deviceId:device.id,...extras},kind);
     legacy=true;
     return response;
   }catch{}
  }
  throw e;
 }
}
function selected(){
 const words=id=>$(id).value.split(",").map(x=>x.trim().toLowerCase()).filter(x=>x.length>=2&&x.length<=70).slice(0,12);
 return {includeUnknown:$("includeUnknown").checked,verifiedOnly:$("verifiedOnly").checked,
  stateFilter:[...document.querySelectorAll("#stateChoices input:checked")].map(x=>x.value),
  includeTerms:words("includeTerms"),excludeTerms:words("excludeTerms")};
}
function showSettings(v){
 if(!v)return;
 $("includeUnknown").checked=v.includeUnknown!==false;
 $("verifiedOnly").checked=!!v.verifiedOnly;
 $("includeTerms").value=(v.includeTerms||[]).join(", ");
 $("excludeTerms").value=(v.excludeTerms||[]).join(", ");
 document.querySelectorAll("#stateChoices input").forEach(x=>x.checked=(v.stateFilter||[]).includes(x.value));
}
function stateUI(){
 const permission=typeof Notification==="undefined"?"unsupported":Notification.permission;
 put("pushState",active?
   permission==="granted"?"مسجّل بالخادم — وصول الإشعار غير مُتحقّق":
   "مسجّل بالخادم — الإذن غير جاهز":
   "غير مسجّل بالخادم لهذا المتصفح");
 $("savePrefs").disabled=!active||busy;$("testPush").disabled=!active||busy;
 $("disablePush").disabled=!active||busy;$("enablePush").disabled=busy;
}
function renderJobs(){
 const list=filterJobs(jobs,{
  term:$("search").value,sponsor:$("sponsorFilter").value,
  country:$("countryFilter").value,hours:$("freshnessFilter").value,
  englishOnly:$("englishOnly").checked
 });
 put("visibleCount",list.length);
 const scope=more?" (لم تُحمّل جميع صفحات قاعدة البيانات)":" (جميع الصفحات محمّلة)";
 feedback(list.length+" وظيفة مطابقة من "+jobs.length+" سجل محمّل، والإجمالي الذي يبلّغه الخادم "+totalInDb+scope+". تاريخ الاكتشاف ليس تاريخ النشر.",false,"feedStatus");
 const box=$("jobList");box.replaceChildren();
 if(!list.length){
  const empty=elem("section","job-empty");
  empty.append(
   elem("h3",null,"لا توجد وظيفة تطابق شروط العرض الحالية"),
   elem("p",null,"لم تظهر في السجلات المحمّلة وظيفة بعنوان إنجليزي ثانوي مع إشارة رعاية وفق المرشحات الحالية. هذه ليست شهادة بعدم وجود وظائف لدى مدارس أخرى، وليست إثباتًا لرفض الرعاية.")
  );
  const widen=elem("button","btn secondary","عرض وظائف الإنجليزية حتى مع سبونسر غير مثبت");
  widen.type="button";
  widen.addEventListener("click",()=>{$("sponsorFilter").value="all";renderJobs();});
  const archive=elem("a","btn ghost","فتح الأرشيف المدقق");
  archive.href="../";archive.rel="noopener noreferrer";
  empty.append(widen,archive);
  box.append(empty);
 }
 for(const j of list){
  const article=elem("article","job"),main=elem("div");
  main.append(elem("h3",null,j.title),elem("p",null,(j.organisation||"صاحب العمل غير مثبت")+" · "+j.state+" · "+j.source));
  const meta=elem("div","jobmeta");
  meta.append(elem("span","pill "+(j.sponsorship==="conditional"?"warn":j.sponsorship==="verified"?"good":""),label[j.sponsorship]||label.unknown),
    elem("span","pill","نشر: "+d(j.postedAt)),
    elem("span","pill","أول رصد: "+ago(j.firstSeenAt)));
  main.append(meta,elem("p",null,j.evidence||"لا يوجد دليل حاسم على رعاية المتقدم من الخارج."));
  const href=url(j.url);if(href){const a=elem("a",null,"الانتقال إلى الإعلان ↗");a.href=href;a.target="_blank";a.rel="noopener noreferrer";main.append(a);}
  article.append(main);box.append(article);
 }
 $("loadMore").hidden=!more;
}
function renderSources(){
 const box=$("sourceList");box.replaceChildren();
 if(!health.length){box.append(elem("p","status","لا يوجد سجل صحي حديث للمصادر."));return;}
 for(const s of health.slice().sort((a,b)=>a.name.localeCompare(b.name))){
  const fresh=Date.now()-s.checkedAt<(s.cadence*3+2)*60000,yes=s.healthy&&fresh&&s.matchedCount>0;
  const block=elem("article","source");
  const head=elem("b");head.append(elem("span","health "+(yes?"ok":s.healthy?"":"bad")),document.createTextNode(s.name));
  block.append(head,elem("small",null,s.state+" · "+(yes?"يعمل ويُرجع وظائف":s.healthy?"اتصال بلا وظائف مطابقة أو انتهت حداثته":"فشل في المصدر")),
    elem("small",null,"آخر فحص "+ago(s.checkedAt)+" · "+s.matchedCount+" نتائج"));
  if(s.lastError&&!yes)block.append(elem("small",null,"آخر خطأ مسجل: "+s.lastError.slice(0,90)));
  const href=url(s.url);if(href){const a=elem("a","url","فتح المصدر ↗");a.href=href;a.target="_blank";a.rel="noopener noreferrer";block.append(a);}
  box.append(block);
 }
}
async function load(append=false){
 if(loading)return;
 loading=true;
 $("refresh").disabled=true;$("loadMore").disabled=true;
 try{
  put("dbState","جارٍ الاتصال");
  const [s,h,parts]=await Promise.all([
   call("radar:status"),call("radar:listSourceHealth"),
   fetchJobPages(args=>call("radar:listJobs",args),{cursor:append?cursor:null,limit:500})
  ]);
  const fresh=append?jobs.concat(parts.items):parts.items;
  // A refresh replaces the previous snapshot; pagination and repeated keys do not duplicate roles.
  jobs=[...new Map(fresh.map(j=>[String(j._id||j.key||j.url),j])).values()];
  health=Array.isArray(h)?h:[];
  cursor=parts.cursor;more=!parts.complete;
  const c=feedCoverage(s,health,jobs.length,parts.complete);
  totalInDb=c.total;
  put("dbState","متصل بالخادم — صلاحية الوظائف غير مؤكدة");
  put("connection",c.headline);
  put("jobCount",c.total);
  put("lastScan","آخر محاولة فحص: "+ago(s.lastRunAt)+(c.recent?"":" · لا دليل حديث"));
  put("sourceCount",c.matched+" مصادر لها نتائج حديثة من "+c.sourceTotal+"؛ لا تعني تغطية كاملة");
  put("sponsorCount",countSponsorshipSignals(jobs));
  put("loadedScope",jobs.length+" من "+c.total+(parts.complete?" · كل الصفحات":" · صفحات متبقية"));
  renderJobs();renderSources();
 }catch(e){
  put("dbState","تعذّر التحديث — لا دليل حالي");
  put("connection","تعذر التحقق من الفحص الحالي");
  feedback("تعذر تحديث البيانات: "+e.message+". النتائج السابقة، إن وجدت، لا تثبت أنها محدثة.",true,"feedStatus");
 }finally{
  loading=false;$("refresh").disabled=false;$("loadMore").disabled=false;
 }
}
function keyBytes(input){
 const value=(input+"=".repeat((4-input.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/");
 const raw=atob(value),out=new Uint8Array(new ArrayBuffer(raw.length));
 for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out;
}
async function enable(){
 if(busy)return;busy=true;stateUI();
 try{
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window))throw Error("Web Push غير مدعوم هنا. على iPhone افتح من أيقونة تطبيق مُضاف للشاشة الرئيسية عبر Safari.");
  if(await Notification.requestPermission()!=="granted")throw Error("لم يُسمح بالإشعارات. راجع إعدادات الجهاز والمتصفح.");
  const key=await call("radar:publicPushKey");
  if(typeof key!=="string"||key.length<50)throw Error("مفتاح Web Push العام غير متاح.");
  const registration=await navigator.serviceWorker.register("./sw.js",{scope:"./"});await navigator.serviceWorker.ready;
  let sub=await registration.pushManager.getSubscription();
  if(!sub)sub=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(key)});
  const data=sub.toJSON();
  const r=await accountCall("radar:registerDevice",{endpoint:sub.endpoint,p256dh:data.keys?.p256dh||"",auth:data.keys?.auth||"",...selected()},"mutation");
  if(!r.ok)throw Error(r.reason||"رفض الخادم تسجيل الاشتراك");
  active=true;device.registered=true;try{localStorage.setItem(STORE,JSON.stringify(device));}catch{}feedback("تم تسجيل هذا الجهاز في الرادار. اضغط اختبار الإشعار ثم تحقق من وصوله فعليًا. الخادم الحالي يدعم فلاتر الولايات ورؤية السبونسر فقط؛ فلاتر الكلمات لا تُطبّق على التنبيهات.");
 }catch(e){feedback(String(e.message||e),true);}finally{busy=false;stateUI();}
}
async function savePrefs(){
 if(!active||busy)return;busy=true;stateUI();
 try{let r=await accountCall("radar:setPreferences",{enabled:true,...selected()},"mutation");feedback(r?(legacy?"حُفظت فلاتر الولايات وإظهار السبونسر غير المثبت فقط؛ فلترة الكلمات وخيار الرعاية المثبتة غير مدعومين بالإشعارات في الخادم الحالي.":"حُفظت الفلاتر على الخادم."):"فشل حفظ الفلاتر.",!r);}
 catch(e){feedback(e.message,true);}finally{busy=false;stateUI();}
}
async function testPush(){
 if(!active||busy)return;busy=true;stateUI();
 try{const r=await accountCall("radar:requestTest",{},"mutation");feedback(r.ok?"استقبل الخادم طلب اختبار. تحقّق من ظهور الإشعار على جهازك؛ هذه الرسالة ليست إثبات تسليم.":r.reason||"فشل الاختبار",!r.ok);}
 catch(e){feedback(e.message,true);}finally{busy=false;stateUI();}
}
async function disable(){
 if(!active||busy)return;busy=true;stateUI();
 try{const r=await accountCall("radar:setPreferences",{enabled:false,...selected()},"mutation");if(r){active=false;device.registered=false;try{localStorage.setItem(STORE,JSON.stringify(device));}catch{}}feedback(r?"تم تعطيل تنبيهات هذا الجهاز.":"تعذر إيقاف التنبيهات.",!r);}
 catch(e){feedback(e.message,true);}finally{busy=false;stateUI();}
}
async function init(){
 device=myDevice();
 for(const name of regions){const box=elem("label"),check=elem("input");check.type="checkbox";check.value=name;box.append(check,document.createTextNode(name));$("stateChoices").append(box);}
 for(const id of ["search","sponsorFilter","countryFilter","freshnessFilter","englishOnly"])$(id).addEventListener("input",renderJobs);
 $("refresh").addEventListener("click",()=>load());
 $("loadMore").addEventListener("click",()=>load(true));
 $("enablePush").addEventListener("click",enable);
 $("savePrefs").addEventListener("click",savePrefs);
 $("testPush").addEventListener("click",testPush);
 $("disablePush").addEventListener("click",disable);
 await load();
 if(device.registered){try{const prior=await accountCall("radar:getDevice");showSettings(prior);active=!!prior.enabled;if(active)feedback("يتذكر الخادم اشتراكًا لهذا المعرّف، لكن وصول التنبيهات إلى الجهاز غير مثبت. لا يُعدّ تسجيل الخادم تأكيدًا لوصول إشعار.");}catch(e){feedback("لم أتحقق من حالة الاشتراك السابق: "+e.message,true);}}
 else feedback("لم يُفعّل هذا الجهاز بعد. اضغط تفعيل الإشعارات واسمح بها من المتصفح.");
 stateUI();
 setInterval(()=>{if(document.visibilityState==="visible")load();},60000);
}
document.addEventListener("DOMContentLoaded",init);