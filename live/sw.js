/* AU+NZ Job Radar: scoped only to the live subpath, never to the archive. */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",event=>{
 let payload={title:"وظيفة جديدة في أستراليا أو نيوزيلندا",body:"افتح الرادار لمراجعة إعلان جديد",url:"./"};
 try{if(event.data)payload={...payload,...event.data.json()};}catch{}
 let url;
 try{url=new URL(payload.url,self.registration.scope);if(!["https:","http:"].includes(url.protocol))throw Error("unsafe protocol");}
 catch{url=new URL("./",self.registration.scope);}
 event.waitUntil(self.registration.showNotification(String(payload.title).slice(0,130),{
  body:String(payload.body||"").slice(0,320),tag:String(payload.tag||"job-update").slice(0,100),
  icon:"../favicon.svg",badge:"../favicon.svg",renotify:true,
  data:{url:url.href},vibrate:[150,80,150]
 }));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 const url=event.notification.data?.url||self.registration.scope;
 event.waitUntil(self.clients.openWindow(url));
});