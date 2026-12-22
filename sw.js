/* Service worker: los recursos de cada versión se conservan juntos.
   Cambiar VERSION al actualizar datos, HTML, estilos, script o iconos. */
const VERSION = "1.4.0-20261222";
const ROOT = new URL("./", self.location.href);
const PREFIX = "semaforo-tecnico-" + encodeURIComponent(ROOT.pathname) + "-";
const CACHE = PREFIX + VERSION;
const FILES = [
  "./index.html", "./styles.css", "./data.js", "./search.js", "./app.js",
  "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./maskable-512.png"
].map(p=>new URL(p,ROOT).href);
const entry = new URL("./index.html",ROOT).href;
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
  if(req.mode==="navigate" && (url.pathname===ROOT.pathname||url.pathname===new URL(entry).pathname)){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(entry)).then(cached=>cached||fetch(req)));
    return;
  }
  url.search="";url.hash="";
  if(FILES.includes(url.href)){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(url.href)).then(cached=>cached||fetch(req)));
  }
});
