"use strict";
import {filterJobs,fetchJobPages,countSponsorshipSignals} from "../live/quality.mjs";
const API="https://dependable-flamingo-148.ap-southeast-2.convex.cloud";
const $=id=>document.getElementById(id);
let rows=[],complete=false,reported=0,loading=false;
function text(id,value){$(id).textContent=String(value);}
function node(tag,cls,content){const x=document.createElement(tag);if(cls)x.className=cls;if(content!==undefined)x.textContent=String(content);return x;}
function safeUrl(v){try{const x=new URL(v);return x.protocol==="https:"&&!x.username&&!x.password?x.href:null;}catch{return null;}}
async function query(path,args={}){
 if(!["radar:listJobs","radar:status"].includes(path))throw Error("Read-only query allowlist");
 const r=await fetch(API+"/api/query",{method:"POST",headers:{"Content-Type":"application/json"},
  cache:"no-store",signal:AbortSignal.timeout(18000),body:JSON.stringify({path,args,format:"json"})});
 if(!r.ok)throw Error("HTTP "+r.status);
 const v=await r.json();
 if(v?.status!=="success")throw Error("Backend query rejected");
 return v.value;
}
function render(){
 const current=filterJobs(rows,{englishOnly:$("englishOnly").checked,sponsor:$("sponsorFilter").value,
  country:$("country").value,term:$("search").value});
 text("matching",current.length);
 const box=$("list");box.replaceChildren();
 if(!current.length){
  const empty=node("section","empty");
  empty.append(node("h3","", "لا توجد فرص تطابق هذه الفلاتر"),
    node("p","", "لا يعني ذلك أن المدارس لا تقدم رعاية؛ البيانات هنا لقطة مستقلة غير محدثة تلقائيًا، والرعاية الفردية لم تُثبت."));
  const more=node("button","alternate","عرض عناوين الإنجليزية حتى لو الرعاية غير مؤكدة");
  more.type="button";more.addEventListener("click",()=>{$("sponsorFilter").value="all";render();});
  empty.append(more);box.append(empty);
 }
 for(const j of current){
  const a=node("article"),title=node("h3","",j.title||"بدون عنوان");
  const label=j.sponsorship==="conditional"?"رعاية مشروطة — لا ضمان":j.sponsorship==="verified"?"إشارة رعاية مدققة للإعلان — ليست موافقة شخصية":"رعاية غير مثبتة";
  a.append(title,node("p","",String(j.organisation||"جهة غير محددة")+" · "+String(j.state||"منطقة غير محددة")),
   node("p","sponsor",label),node("p","",j.evidence||"الأهلية الفردية غير مؤكدة"));
  const url=safeUrl(j.url);
  if(url){const link=node("a","", "فتح صفحة الإعلان للتحقق");link.href=url;link.target="_blank";link.rel="noopener noreferrer";a.append(link);}
  box.append(a);
 }
 const scope=complete?"كل الصفحات حُمّلت":"بعض الصفحات لم تُحمّل";
 text("status",current.length+" نتيجة بعد الفلترة من "+rows.length+" سجل محمّل؛ الخادم يبلّغ عن "+reported+" إدخال إجمالي. "+scope+". ليست حالة فتح الشواغر.");
}
async function load(){
 if(loading)return;loading=true;$("refresh").disabled=true;
 try{
  const [status,result]=await Promise.all([query("radar:status"),fetchJobPages(args=>query("radar:listJobs",args),{limit:500})]);
  rows=result.items;complete=result.complete;reported=Number(status?.count)||0;
  text("total",rows.length);
  text("sponsor",countSponsorshipSignals(rows));
  const scan=Number(status?.lastRunAt);
  text("snapshotDate",scan>0?"آخر محاولة فحص محفوظة في بيئة التطوير: "+new Date(scan).toLocaleString("ar-KW",{timeZone:"Asia/Kuwait"})+
   " — لا يوجد فحص مجدول في البيئة المستقلة.":"لا توجد محاولة فحص مثبتة في البيئة المستقلة.");
  $("status").classList.remove("error");
  render();
 }catch(e){
  $("status").classList.add("error");
  text("status","تعذر قراءة قاعدة البيانات المستقلة. لا توجد بيانات حديثة مؤكدة: "+String(e?.message||"خطأ"));
 }finally{loading=false;$("refresh").disabled=false;}
}
for(const id of ["englishOnly","sponsorFilter","country","search"])$(id).addEventListener("input",render);
$("refresh").addEventListener("click",load);
load();