(() => {
  "use strict";
  const data = window.SEMAFORO_DATA;
  if (!data || !window.SemSearch) return;
  const $ = id => document.getElementById(id);
  const preview = document.body.dataset.preview === "true";
  if (preview) { $("install-button").hidden=true; $("link-button").hidden=true; }
  const state = {site:"all", category:"all", query:"", selectedId:null, results:[]};
  const index = SemSearch.makeIndex(data);
  const cats = new Map(data.categories.map(c => [c.id,c.name]));
  const mobile = matchMedia("(max-width:740px)");
  const list = $("result-list");
  const searchInput=$("search");
  const controls = [
    {key:"green",name:"VERDE",action:"No reportar"},
    {key:"yellow",name:"AMARILLO",action:"Consultar al equipo"},
    {key:"red",name:"ROJO",action:"Reportar inmediatamente"}
  ];
  function el(tag,cls,text) {
    const node = document.createElement(tag);
    if (cls) node.className=cls;
    if (text !== undefined) node.textContent=text;
    return node;
  }
  function badge(text,cls="") { return el("span","badge "+cls,text); }
  function selectedItem() {return data.criteria.find(x=>x.id===state.selectedId) || null;}
  function renderDetail() {
    const item=selectedItem(), meta=$("detail-meta"), content=$("detail-content");
    meta.replaceChildren(); content.replaceChildren();
    $("detail-actions").hidden=!item;
    if (!item) {
      const div=el("div","selection-placeholder");
      const sign=el("div","empty-symbol","↖");sign.setAttribute("aria-hidden","true");
      const title=el("h2",null,"Selecciona un punto");title.id="detail-title";
      div.append(sign,title,el("p",null,"Consulta su criterio verde, amarillo y rojo."));
      content.append(div);return;
    }
    meta.append(badge(item.site,item.site==="CAP"?"site-cap":"site-cpp"),badge(item.number,"num"),badge(cats.get(item.category)));
    const title=el("h2","detail-title",item.title);title.id="detail-title";title.tabIndex=-1;
    const source=el("p","source-line",`Guía ${item.site} · Página ${item.page} del documento original`);
    const cards=el("div","sem-cards");
    for (const ctrl of controls) {
      const card=el("article","sem-card "+ctrl.key);
      const head=el("div","sem-card-header");
      const light=el("span","sem-light");light.setAttribute("aria-hidden","true");
      head.append(light,el("span","sem-name",ctrl.name),el("span","sem-action",ctrl.action));
      card.append(head,el("p",null,item[ctrl.key]));cards.append(card);
    }
    const note=el("p","detail-note");
    const icon=el("span","note-icon","ⓘ");icon.setAttribute("aria-hidden","true");
    note.append(icon,el("span",null,"Anota el dato real. Si hay una alarma crítica, una falla o riesgo para los equipos, reporta de inmediato, aunque el dato esté dentro del rango. Si no puedes confirmar la causa o el rango permitido, consulta al equipo."));
    content.append(title,source,cards,note);
  }
  function updateSelectedButtons() {
    list.querySelectorAll(".result-button").forEach(btn => {
      const selected=btn.dataset.id===state.selectedId;
      btn.classList.toggle("selected",selected);
      if (selected) btn.setAttribute("aria-current","true"); else btn.removeAttribute("aria-current");
    });
  }
  function selectItem(item,{open=false,focus=false,scrollList=false}={}) {
    if (!item) {state.selectedId=null;document.body.classList.remove("detail-open");}
    else state.selectedId=item.id;
    renderDetail(); updateSelectedButtons();
    if (item && open && mobile.matches) {
      document.body.classList.add("detail-open");
      requestAnimationFrame(()=>{
        $("detail-panel").scrollIntoView({block:"start"});
        if (focus) $("detail-title")?.focus({preventScroll:true});
      });
    } else if (item && scrollList && !mobile.matches) {
      const target=list.querySelector(".selected");
      if (target) list.scrollTop=Math.max(0,target.getBoundingClientRect().top-list.getBoundingClientRect().top+list.scrollTop-10);
    }
  }
  function renderList() {
    list.replaceChildren();
    const frag=document.createDocumentFragment();
    for (const item of state.results) {
      const li=el("div","result-item");li.setAttribute("role","listitem");
      const btn=el("button","result-button");btn.type="button";btn.dataset.id=item.id;
      btn.setAttribute("aria-label",`${item.site}, pregunta ${item.number}: ${item.title}`);
      const identity=el("div","result-identity");
      identity.append(el("span","result-number",item.number),el("span","result-site "+item.site.toLowerCase(),item.site));
      const main=el("div","result-main");
      main.append(el("span","result-title",item.title),el("span","result-category",cats.get(item.category)));
      const arrow=el("span","result-chevron","›");arrow.setAttribute("aria-hidden","true");
      btn.append(identity,main,arrow);li.append(btn);frag.append(li);
      btn.addEventListener("click",()=>selectItem(item,{open:true,focus:true}));
    }
    list.append(frag);
    list.hidden=state.results.length===0;
    $("empty-results").hidden=state.results.length!==0;
    const count=state.results.length;
    $("result-count").textContent=`${count} ${count===1?"resultado":"resultados"} de ${data.criteria.length}`;
  }
  function syncFilters() {
    document.querySelectorAll(".site-btn").forEach(btn=>{
      const on=btn.dataset.site===state.site;
      btn.classList.toggle("active",on);btn.setAttribute("aria-pressed",String(on));
    });
    $("equipment").value=state.category;
    document.querySelectorAll(".quick-btn").forEach(btn=>{
      const on=btn.dataset.category===state.category;
      btn.classList.toggle("active",on);btn.setAttribute("aria-pressed",String(on));
    });
    $("clear-search").hidden=!state.query;
    $("reset-filters").hidden=state.query==="" && state.site==="all" && state.category==="all";
  }
  function applyFilters({preferred=null,initial=false}={}) {
    syncFilters();
    state.results=SemSearch.search(index,state);
    const current=state.results.find(x=>x.id===(preferred||state.selectedId));
    state.selectedId=current?.id || state.results[0]?.id || null;
    document.body.classList.remove("detail-open");
    renderList();renderDetail();updateSelectedButtons();
    list.scrollTop=0;
    if (initial && preferred && current) selectItem(current,{open:mobile.matches,scrollList:true});
  }
  function resetFilters() {
    state.site="all";state.category="all";state.query="";state.selectedId=null;
    searchInput.value="";applyFilters();searchInput.focus();
  }
  for (const cat of data.categories) {
    const option=el("option",null,cat.name);option.value=cat.id;$("equipment").append(option);
  }
  $("total-count").textContent=data.criteria.length;
  searchInput.addEventListener("input",()=>{state.query=searchInput.value;state.selectedId=null;applyFilters();});
  searchInput.addEventListener("keydown",e=>{
    if (e.key==="Escape") {searchInput.value="";state.query="";state.selectedId=null;applyFilters();}
    if (e.key==="Enter" && state.results.length) {
      if (state.results.length===1) selectItem(state.results[0],{open:true,focus:true});
      else list.querySelector(".result-button")?.focus();
    }
  });
  $("clear-search").addEventListener("click",()=>{state.query="";searchInput.value="";state.selectedId=null;applyFilters();searchInput.focus();});
  $("equipment").addEventListener("change",e=>{state.category=e.target.value;state.selectedId=null;applyFilters();});
  document.querySelectorAll(".site-btn").forEach(btn=>btn.addEventListener("click",()=>{
    if(state.site!==btn.dataset.site){state.site=btn.dataset.site;state.selectedId=null;applyFilters();}
  }));
  document.querySelectorAll(".quick-btn").forEach(btn=>btn.addEventListener("click",()=>{
    state.category=state.category===btn.dataset.category?"all":btn.dataset.category;state.selectedId=null;applyFilters();
  }));
  $("reset-filters").addEventListener("click",resetFilters);
  $("reset-empty").addEventListener("click",resetFilters);
  $("back-results").addEventListener("click",()=>{
    document.body.classList.remove("detail-open");
    const btn=list.querySelector(".selected");
    if(btn) {btn.focus({preventScroll:true});btn.scrollIntoView({block:"nearest"});}
  });
  mobile.addEventListener?.("change",e=>{if(!e.matches)document.body.classList.remove("detail-open");});
  let timer;
  function toast(message) {
    const t=$("toast");clearTimeout(timer);t.textContent=message;t.hidden=false;
    timer=setTimeout(()=>{t.hidden=true;},3000);
  }
  async function clipboard(text) {
    try {
      if(!navigator.clipboard?.writeText)throw Error();
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta=el("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
      document.body.append(ta);ta.select();
      let ok=false;try{ok=document.execCommand("copy");}catch{}
      ta.remove();return ok;
    }
  }
  $("copy-button").addEventListener("click",async()=>{
    const x=selectedItem();if(!x)return;
    const txt=[`Centro de datos ${x.site} - ${x.number} ${x.title}`,`Guía original, pág. ${x.page}`,"",...controls.flatMap(c=>[`${c.name} - ${c.action}`,x[c.key],""])].join("\n");
    toast(await clipboard(txt)?"Criterio copiado.":"No se pudo copiar. Selecciona y copia el texto manualmente.");
  });
  $("link-button").addEventListener("click",async()=>{
    const x=selectedItem();if(!x)return;
    if(preview || location.protocol==="file:"){toast("Publica la aplicación en un alojamiento autorizado para compartir enlaces.");return;}
    const url=new URL(location.href);url.hash="";url.search="";url.searchParams.set("p",x.id);
    toast(await clipboard(url.toString())?"Enlace del punto copiado.":"No se pudo copiar el enlace.");
  });
  function showDialog(id) {
    const dialog=$(id);
    if (typeof dialog.showModal==="function") dialog.showModal();else dialog.setAttribute("open","");
  }
  document.querySelectorAll(".modal").forEach(d=>{
    d.querySelector(".close-modal").addEventListener("click",()=>{if(d.close)d.close();else d.removeAttribute("open");});
    d.addEventListener("click",e=>{if(e.target===d && d.close)d.close();});
  });
  $("help-button").addEventListener("click",()=>showDialog("help-dialog"));
  $("footer-help").addEventListener("click",()=>showDialog("help-dialog"));
  let installEvent=null;
  window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installEvent=event;});
  window.addEventListener("appinstalled",()=>{installEvent=null;$("install-button").hidden=true;toast("Aplicación instalada.");});
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) $("install-button").hidden=true;
  $("install-button").addEventListener("click",async()=>{
    if(installEvent) {
      const e=installEvent;installEvent=null;
      try{await e.prompt();await e.userChoice;}catch{showDialog("install-dialog");}
    } else {
      $("install-message").textContent=location.protocol==="file:"?"Esta es una vista local. Para instalarla, abre la aplicación desde un alojamiento autorizado con HTTPS.":"Instálala desde las opciones de tu navegador. Después de cargarla completamente, podrá funcionar sin conexión si el navegador conserva sus datos.";
      showDialog("install-dialog");
    }
  });
  let offlineReady=false;
  function updateStatus() {
    const c=$("connection");
    c.classList.toggle("ready",offlineReady&&navigator.onLine);
    c.classList.toggle("offline",!navigator.onLine&&offlineReady);
    $("connection-text").textContent=preview?"Vista previa":location.protocol==="file:"?"Vista local":!navigator.onLine?(offlineReady?"Sin conexión":"Sin red"):offlineReady?"Lista sin conexión":"En línea";
    c.title=offlineReady?"Archivos y criterios almacenados localmente.":"La aplicación aún no confirmó disponibilidad sin conexión.";
  }
  updateStatus();
  window.addEventListener("online",updateStatus);window.addEventListener("offline",updateStatus);
  if (!preview && "serviceWorker" in navigator && window.isSecureContext && location.protocol!=="file:"){
    const previouslyControlled=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("./sw.js").then(()=>{
      navigator.serviceWorker.ready.then(()=>{offlineReady=true;updateStatus();});
    }).catch(()=>{offlineReady=false;updateStatus();});
    navigator.serviceWorker.addEventListener("controllerchange",()=>{offlineReady=true;updateStatus();if(previouslyControlled)toast("Nueva versión disponible. Recarga para actualizar.");});
  }
  // Los parámetros de un enlace solo abren la pregunta correspondiente, sin transmitir información.
  const id=new URL(location.href).searchParams.get("p");
  const linked=data.criteria.find(x=>x.id===id);
  if(linked){
    state.site=linked.site;state.query=linked.number.replace(/^Nota /,"");searchInput.value=state.query;state.selectedId=linked.id;
    applyFilters({preferred:linked.id,initial:true});
  } else {
    // Primer arranque: consulta abierta, un ejemplo útil en escritorio.
    state.selectedId="cap-4-10";
    applyFilters();
    if(!mobile.matches)requestAnimationFrame(()=>{
      const target=list.querySelector(".selected");
      if(target)list.scrollTop=target.getBoundingClientRect().top-list.getBoundingClientRect().top+list.scrollTop;
    });
  }
})();
