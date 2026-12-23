const POS = {n:'名词', v:'动词', adj:'形容词', adv:'副词', prep:'介词', pron:'代词',
  conj:'连词', det:'限定词', num:'数词', int:'感叹词', phr:'短语', other:'其他'};
const EN = {noun:'n',verb:'v',adjective:'adj',adverb:'adv',preposition:'prep',pronoun:'pron',
  conjunction:'conj',determiner:'det',interjection:'int',exclamation:'int',numeral:'num'};
const cache = new Map();
const lite = PACK === null;
const normalize = s => s.trim().replace(/[’‘]/g,"'").toLowerCase();
const tokenPattern = /[\p{L}\p{M}]+(?:['’\-][\p{L}\p{M}]+)*/gu;

async function findWord(word) {
  const letter = word[0];
  if (!Object.hasOwn(PACK,letter)) return;
  if (!cache.has(letter)) {
    const raw = Uint8Array.from(atob(PACK[letter]), c=>c.charCodeAt(0));
    const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
    cache.set(letter, new Response(stream).json());
  }
  const bucket = await cache.get(letter);
  return Object.hasOwn(bucket,word) ? bucket[word] : undefined;
}

// Very frequent spoken forms can have unrelated dictionary homographs.
const spoken = {
  i:['pron','我','aɪ'], a:['det','一，一个（用于辅音音素前）','ə'],
  an:['det','一，一个（用于元音音素前）','ən'],the:['det','这，那（指特定的人或事物）','ðə'],
  "i'm":['phr','我是；我正在（I am）','aɪm'], "i've":['phr','我已经；我有（I have）','aɪv'],
  "i'll":['phr','我会；我将（I will）','aɪl'], "i'd":['phr','我会；我曾（I would 或 I had）','aɪd'],
  "don't":['v','不；不要（do not）','dəʊnt'], "doesn't":['v','不（does not）','ˈdʌzənt'],
  "can't":['v','不能；不可能（cannot）','kɑːnt'], "won't":['v','不会；不愿（will not）','wəʊnt'],
  "let's":['phr','咱们一起……吧（let us）','lets'], "it's":['phr','它是；它已经（it is 或 it has）','ɪts'],
  "that's":['phr','那是；那已经（that is 或 that has）','ðæts'],
  "he's":['phr','他是；他已经（he is 或 he has）','hiːz'],
  "she's":['phr','她是；她已经（she is 或 she has）','ʃiːz']
};
async function localEntries(word) {
  if(Object.hasOwn(spoken,word)) {
    const [pos,meaning,phonetic]=spoken[word];
    return [{word,pos,meaning,phonetic,source:'WordCue'}];
  }
  const hit = await findWord(word);
  const base = /^(am|is|are|was|were|been|being)$/.test(word) ? 'be' :
    /^(does|did|done|doing)$/.test(word) ? 'do' : hit?.[2] || word.replace(/'s$/,'');
  const list = [];
  function append(w, entry) {
    if (!entry) return;
    for (const [pos,meaning] of Object.entries(entry[1])) {
      list.push({word:w, pos, meaning, phonetic:entry[0], source:'ECDICT'});
    }
  }
  if (base !== word) append(base,await findWord(base));
  append(word,hit);
  return list;
}

async function requestWord(word, translate=false) {
  if (!/^[a-z'-]{1,60}$/.test(word)) return [];
  const url = (translate ? 'https://api.opendictionary.dev/api/v3/translations/en/' :
    'https://api.dictionaryapi.dev/api/v2/entries/en/')+encodeURIComponent(word);
  let data;
  if (BUNDLE === 'userscript') {
    data = await new Promise((resolve,reject) => GM_xmlhttpRequest({
      method:'GET', url, timeout:7000, anonymous:true, responseType:'json',
      onload:r=>resolve(r.response), onerror:reject, ontimeout:reject
    }));
  } else if (BUNDLE === 'extension') {
    data = await chrome.runtime.sendMessage({type:'define',word,translate});
  } else {
    data = await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(7000)}).then(r=>r.json());
  }
  return data;
}

async function onlineEntries(word) {
  const data=await requestWord(word);
  if (!Array.isArray(data)) return [];
  return data.flatMap(e=>e.meanings.flatMap(m=>m.definitions.slice(0,2).map(d=>({
    word, pos:EN[m.partOfSpeech]||'other', meaning:d.definition.slice(0,500),
    phonetic:(e.phonetic||'').replace(/^\/|\/$/g,''), source:'Free Dictionary API'
  })))).slice(0,12);
}

// Store only selected meanings persistently. Recent lookups live in this tab.
async function translations(word) {
  const data=await requestWord(word,true);
  const groups=new Map();
  for(const t of data?.translations||[]) {
    if(!['cmn','zh'].includes(t.languageCode) || !t.translation) continue;
    const pos=EN[t.partOfSpeech]||'other';
    const gloss=t.translation.split('/').at(-1).trim();
    if(!groups.has(pos)) groups.set(pos,new Set());
    if(groups.get(pos).size<8) groups.get(pos).add(gloss);
  }
  return Array.from(groups,([pos,terms])=>({word,pos,phonetic:'',source:'Wiktionary',
    meaning:Array.from(terms).join('，').slice(0,500)}));
}

const roots={went:'go',gone:'go',was:'be',were:'be',is:'be',are:'be',been:'be',took:'take',
  taken:'take',made:'make',ran:'run',running:'run',came:'come',saw:'see',seen:'see',did:'do',
  does:'do',had:'have',has:'have',said:'say',thought:'think',got:'get',kept:'keep',gave:'give'};
async function lookupLite(word) {
  if(Object.hasOwn(spoken,word)) return localEntries(word);
  if(cache.has(word)) return cache.get(word).slice();
  const base=Object.hasOwn(roots,word)?roots[word]:word;
  let entries=await translations(base).catch(()=>[]);
  if(!entries.length) entries=await onlineEntries(base).catch(()=>[]);
  if(entries.length) {
    if(cache.size>=100) cache.delete(cache.keys().next().value);
    cache.set(word,entries);
  }
  return entries.slice();
}
