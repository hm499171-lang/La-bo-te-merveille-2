var C="antigone-v1";
var CORE=["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install",function(e){
 e.waitUntil(caches.open(C).then(function(c){return c.addAll(CORE)}));
 self.skipWaiting();
});
self.addEventListener("activate",function(e){
 e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!=C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener("fetch",function(e){
 var r=e.request,u=new URL(r.url);
 if(r.method!="GET")return;
 /* واجهات الذكاء الاصطناعي والصوت: دائماً من الشبكة، لا تُخزَّن */
 if(/googleapis\.com|anthropic\.com|translate\.google\.com/.test(u.host))return;
 var page=r.mode=="navigate"||/\.(html|json|js)$/.test(u.pathname)&&u.origin==location.origin;
 if(page){
  /* ملفات التطبيق: الشبكة أولاً (تصل التحديثات فوراً)، ثم النسخة المخزّنة بلا إنترنت */
  e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)});return res}).catch(function(){return caches.match(r).then(function(m){return m||caches.match("./index.html")})}));
 }else{
  /* الباقي (أيقونات، pdf.js): المخزّن أولاً */
  e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)});return res})}));
 }
});
