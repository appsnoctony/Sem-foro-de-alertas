/* Motor de consulta sin dependencias ni servicios externos. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SemSearch = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const normalize = value => String(value ?? "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9.]+/g, " ").replace(/\s+/g, " ").trim();
  const numberOf = s => String(s).replace(/^Nota\s+/i, "");
  const canonicalNumber = raw => {
    const s = raw.replace(/,/g, ".");
    return s.startsWith("4.") ? s : "4." + s;
  };
  const queryParts = raw => {
    const cleaned = normalize(String(raw).replace(/(\d),(?=\d)/g, "$1."));
    const tokens=cleaned.split(" ").filter(Boolean).map(w=>w.replace(/\.$/,""));
    const stopWords=["pregunta", "preguntas", "numero", "nro", "no", "n", "de", "del", "la", "el", "los", "las", "y", "centro", "datos"];
    const numPattern=/^\d+(?:\.\d+){0,2}$/;
    // Los números cortos se interpretan como apartados solo por sí solos o precedidos
    // por "pregunta", "número" o "punto"; CAT 1 y chiller 2 son nombres de equipo.
    const meaningful=tokens.filter(t=>!stopWords.includes(t)&&!["cap","cpp","punto"].includes(t));
    const allNumeric=meaningful.length>0&&meaningful.every(t=>numPattern.test(t));
    let numbers = [], sites = [], words = [];
    for (let i=0;i<tokens.length;i++) {
      const word=tokens[i], previous=tokens[i-1];
      if (word === "cap" || word === "cpp") sites.push(word.toUpperCase());
      else if (numPattern.test(word) && (word.startsWith("4.")||allNumeric||["pregunta","numero","nro","punto"].includes(previous))) numbers.push(canonicalNumber(word));
      else if (!stopWords.includes(word)&&!(word==="punto"&&allNumeric)) words.push(word);
    }
    return { numbers, sites: [...new Set(sites)], words };
  };
  function matchesNumber(item, number) {
    const n = numberOf(item.number);
    return n === number || n.startsWith(number + ".");
  }
  function makeIndex(data) {
    const cats = new Map(data.categories.map(x => [x.id, x]));
    return data.criteria.map((item, index) => {
      const c = cats.get(item.category);
      return {item, index, title:normalize(item.title), category:normalize(c?.name || ""),
        keywords:normalize(c?.keywords || ""), criteria:normalize([item.green,item.yellow,item.red].join(" "))};
    });
  }
  function wordMatch(text, token) {
    if (/^\d+$/.test(token)||token.length<=2) return text.split(/[ .]+/).includes(token);
    if (text.includes(token)) return true;
    // Los nombres de equipo pueden escribirse en singular o plural.
    if (token.length > 4 && token.endsWith("s")) return text.includes(token.slice(0,-1));
    return false;
  }
  function search(index, {query = "", site = "all", category = "all"} = {}) {
    const p = queryParts(query);
    return index.flatMap(row => {
      const {item} = row;
      if (site !== "all" && item.site !== site) return [];
      if (category !== "all" && item.category !== category) return [];
      if (p.sites.length && !p.sites.includes(item.site)) return [];
      if (p.numbers.length && !p.numbers.some(n => matchesNumber(item,n))) return [];
      let score=0;
      if (p.numbers.length && p.numbers.includes(numberOf(item.number))) score+=15;
      for (const word of p.words) {
        if (wordMatch(row.title,word)) score += 9;
        else if (wordMatch(row.category,word)) score += 5;
        else if (wordMatch(row.criteria,word)) score += 3;
        else if (wordMatch(row.keywords,word)) score += 1;
        else return [];
      }
      return [{item, index:row.index,score}];
    }).sort((a,b) => b.score-a.score || a.index-b.index).map(x => x.item);
  }
  return {normalize,queryParts,makeIndex,search};
});
