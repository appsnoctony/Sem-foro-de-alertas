/* Verifica la lógica de precarga y navegación sin red con un caché simulado.
   No sustituye una prueba de instalación en un navegador real. */
const {readFileSync,existsSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..');
const script=readFileSync(path.join(dir,'sw.js'),'utf8');
const handlers=new Map(), cacheStores=new Map();
const root='https://example.test/my-repository/';
let claimed=false,skipped=false,networkCalls=0;
const cacheApi={
 open:async name=>{
  if(!cacheStores.has(name))cacheStores.set(name,new Map());
  const m=cacheStores.get(name);
  return {
   addAll:async requests=>{
    for(const req of requests){assert.equal(req.cache,'reload');const rel=req.url.slice(root.length);assert.ok(existsSync(path.join(dir,rel)),rel);m.set(req.url,readFileSync(path.join(dir,rel)));}},
   match:async key=>m.get(typeof key==='string'?key:key.url)
  }
 },keys:async()=>[...cacheStores.keys()],delete:async name=>cacheStores.delete(name)
};
const context={
 URL,Request,caches:cacheApi,fetch:async()=>{networkCalls++;throw Error('Offline');},
 self:{location:{href:root+'sw.js'},addEventListener:(name,fn)=>handlers.set(name,fn),
  skipWaiting:async()=>{skipped=true;},clients:{claim:async()=>{claimed=true;}}}
};
vm.runInNewContext(script,context);
async function event(name,props={}){
 let promise;
 const e={...props,waitUntil:p=>promise=p,respondWith:p=>promise=p};
 handlers.get(name)(e);return promise?await promise:undefined;
}
(async()=>{
 await event('install');assert.equal(skipped,true);
 await event('activate');assert.equal(claimed,true);
 assert.equal(cacheStores.size,1);
 const queryPage=await event('fetch',{request:{url:root+'?p=cpp-4-65-2',method:'GET',mode:'navigate'}});
 assert.ok(queryPage.toString().includes('Semáforo técnico'));
 const file=await event('fetch',{request:{url:root+'data.js',method:'GET',mode:'cors'}});
 assert.ok(file.toString().includes('cpp-4-65-2'));
 assert.equal(networkCalls,0);
 console.log('Prueba correcta: recursos existentes, caché, navegación en subcarpeta, consulta directa y datos sin red (simulación).');
})().catch(e=>{console.error(e);process.exitCode=1;});
