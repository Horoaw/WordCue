// ==UserScript==
// @name         WordCue Lite · 字幕生词本
// @namespace    local.wordcue.youtube
// @version      1.1.0
// @description  点选 YouTube 英文字幕查词，按词性收藏，用视频原句复习。
// @match        https://www.youtube.com/*
// @match        https://m.youtube.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_xmlhttpRequest
// @connect      api.dictionaryapi.dev
// @connect      api.opendictionary.dev
// @run-at       document-idle
// @noframes
// ==/UserScript==

/* Wiktionary via Open Dictionary API, CC BY-SA 4.0 */
(() => {
'use strict';
const BUNDLE = 'userscript', STYLE = ":host{all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important;color-scheme:light!important}\n*{box-sizing:border-box}\n[hidden],.toast:empty{display:none!important}\n.panel,.toast,.dock,.marker{position:fixed;font:14px/1.55 -apple-system,BlinkMacSystemFont,\"Segoe UI\",\"PingFang SC\",\"Microsoft Yahei\",sans-serif;letter-spacing:0;text-align:left;color:#192f2d;direction:ltr;text-shadow:none;white-space:normal}\n.dock,.panel{pointer-events:auto;right:20px}\n.dock,.toast{background:#143c39;color:#f4fff9;border:1px solid #ffffff33;box-shadow:0 4px 20px #00191130;border-radius:30px}\n.dock{bottom:84px;padding:10px 16px;font-size:14px;font-weight:600}\n.dock:hover{background:#21554d}\n.toast{z-index:4;bottom:30px;left:50%;transform:translateX(-50%);padding:10px 20px;width:max-content;max-width:92vw}\n.marker{display:block;pointer-events:none;border-radius:4px;background:#8ef3c637;box-shadow:inset 0 -2px #87f9c6}\n.wave{display:inline-flex;align-items:center;gap:2px;height:24px}\n.wave i{height:8px;width:3px;background:#98f6c5;border-radius:2px}\n.wave i:nth-child(2){height:15px}.wave i:nth-child(3){height:22px}.wave i:nth-child(4){height:13px}.wave i:last-child{background:#ffbc72;height:6px}\n.panel{top:clamp(14px,10vh,88px);width:min(394px,calc(100vw - 32px));max-height:84vh;background:#fffefb;box-shadow:0 14px 74px #001b2138,0 2px 9px #001b2126;border-radius:19px;overflow:hidden;display:flex;flex-direction:column;overflow-wrap:anywhere}\n.bar,.foot,.definition{display:flex;align-items:center;gap:10px}\n.top{background:#143c39;color:white;padding:12px 16px 12px 20px;flex:none}\n.top strong{font-size:17px;letter-spacing:-.45px}\n.sub{color:#b8d8ce;font-size:12px}\n.grow,input,progress{flex:1;min-width:0}\n.body{padding:20px;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:15px;scrollbar-width:thin}\n.body>*{flex-shrink:0}\nbutton,select,input,textarea{font:inherit;color:inherit;outline-offset:2px}\nbutton,select,summary{cursor:pointer}\nbutton,select{border:0;border-radius:9px;padding:9px 12px;background:#edf3f0;font-weight:600}\nbutton:hover,select:hover{background:#ddecdf}\nbutton:disabled{cursor:default;opacity:.5}\nbutton:focus-visible,a:focus-visible,select:focus-visible,summary:focus-visible{outline:2px solid #eb9645}\n.primary{background:#146858;color:white}.primary:hover{background:#104b42}\n.link,.close,a{padding:2px;color:#126552;background:none;font-weight:550;font-size:13px;text-decoration:none}\n.close{font-size:23px;line-height:1;padding:3px 6px}\n.top button{color:#bcf6d8}\n.link:hover,.close:hover,a:hover{background:#99c5b628;text-decoration:underline}\ninput,textarea{background:white;border:1px solid #d7dfdb;border-radius:9px;padding:9px 10px;width:100%}\ntextarea{resize:vertical;min-height:74px}\nh2{font-size:27px;font-weight:700;letter-spacing:-.7px;line-height:1.2;margin:0}\n.mini,.save,.saved{flex:none;font-size:12px;padding:6px 9px;background:#ddf6e8;color:#10654f}\n.saved{background:#f4f4ef;color:#637670}\n.example{padding:13px 15px;background:#f2f3ed;border-radius:12px;font-size:16px;line-height:1.65;color:#394c49}\nmark{background:#ffdda0;color:#402900;border-radius:4px;padding:1px 2px;font-weight:600}\n.label,.muted{font-size:12px;color:#607571}\n.label{margin:12px 0 5px}\n.label:first-child{margin-top:0}\n.lemma{font-size:16px;color:#1c403a;font-weight:bold}\n.phonetic{font-family:Arial,sans-serif;font-size:14px}\n.definition{padding:10px 0;border-bottom:1px solid #e8ece7}\n.definition:last-child{border:0;padding-bottom:2px}\n.tag{font-size:12px;flex:none;background:#f7eada;color:#865423;border-radius:6px;padding:2px 6px}\n.foot{border-top:1px solid #e8ece7;padding-top:13px;flex-wrap:wrap;gap:10px}\n.hint{padding:20px;background:#f3f6f1;color:#536b65;border-radius:10px}\n.editor{display:grid;gap:10px;padding:8px 0}\n.language{color:#49665e;font-size:13px;flex-wrap:wrap}\n.language select{font-weight:600;color:#125348;padding:6px 9px}\n.note{white-space:pre-wrap;background:#fff3d9;color:#715120;padding:9px 12px;border-radius:9px;margin:8px 0}\n.memo{font-size:13px;border-style:dashed;resize:vertical;min-height:40px;height:40px;line-height:20px}\n.memo:focus,.memo:not(:placeholder-shown){height:68px}\n.meaning[dir=rtl],.definition [dir=rtl]{text-align:right}\n.lang-tag{font-size:11px;font-weight:500;color:#51796e;margin-left:8px}\n.group{margin-bottom:12px}\n.group>summary{color:#176553;font-weight:bold;background:#edf6ef;border-radius:9px;padding:7px 10px}\n.card{border-bottom:1px solid #e7eee9;padding:11px 3px}\n.card summary strong{font-size:16px}\n.meaning{display:block;color:#5d7069;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.card[open] .meaning{white-space:normal}\n.card .example,.tools{margin:9px 0}\n.card .example{font-size:14px}.danger{color:#a34138}\nprogress{accent-color:#196b55}\n@media(max-width:600px){.panel{right:8px;top:auto;bottom:10px;max-height:68dvh;width:calc(100vw - 16px)}.body{padding:15px}.dock{right:10px;bottom:65px}.foot{gap:6px}}\n", PACK = null;
const POS = {n:'名词', v:'动词', adj:'形容词', adv:'副词', prep:'介词', pron:'代词',
  conj:'连词', det:'限定词', num:'数词', int:'感叹词', phr:'短语', other:'其他'};
const EN = {noun:'n',verb:'v',adjective:'adj',adverb:'adv',preposition:'prep',pronoun:'pron',
  conjunction:'conj',determiner:'det',interjection:'int',exclamation:'int',numeral:'num'};
const cache = new Map();
const languages={zh:'简体中文', 'zh-Hant':'繁體中文',en:'英语',ja:'日语',ko:'韩语',fr:'法语',
  de:'德语',es:'西班牙语',it:'意大利语',pt:'葡萄牙语',ru:'俄语',vi:'越南语',th:'泰语',
  id:'印尼语',ar:'阿拉伯语',hi:'印地语'};
const recent = new Map();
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
  const groups=new Map();
  for(const e of data) for(const m of e.meanings||[]) {
    const pos=EN[m.partOfSpeech]||'other';
    const defs=m.definitions.map(d=>d.definition).filter(Boolean).slice(0,2);
    if(!defs.length || groups.has(pos)) continue;
    groups.set(pos,{word,pos,meaning:defs.join(' / ').slice(0,500),
      phonetic:(e.phonetic||'').replace(/^\/|\/$/g,''), source:'Free Dictionary API',lang:'en'});
  }
  return [...groups.values()];
}

// Store only selected meanings persistently. Recent lookups live in this tab.
async function translations(word,lang) {
  const data=await requestWord(word,true);
  const chinese=lang==='zh'||lang==='zh-Hant';
  const separator=chinese?'，':lang==='ja'?'、':lang==='ar'?'، ':', ';
  const groups=new Map();
  for(const t of data?.translations||[]) {
    if(!(chinese?['cmn','zh'].includes(t.languageCode):t.languageCode===lang) || !t.translation) continue;
    const pos=EN[t.partOfSpeech]||'other';
    const gloss=(chinese?t.translation.split('/').at(lang==='zh'?-1:0):t.translation).trim();
    if(!gloss) continue;
    if(!groups.has(pos)) groups.set(pos,new Set());
    if(groups.get(pos).size<8) groups.get(pos).add(gloss);
  }
  return Array.from(groups,([pos,terms])=>({word,pos,lang,phonetic:'',source:'Wiktionary',
    meaning:Array.from(terms).join(separator).slice(0,500)}));
}

const roots={went:'go',gone:'go',was:'be',were:'be',is:'be',are:'be',been:'be',took:'take',
  taken:'take',made:'make',ran:'run',running:'run',came:'come',saw:'see',seen:'see',did:'do',
  does:'do',had:'have',has:'have',said:'say',thought:'think',got:'get',kept:'keep',gave:'give'};
async function definitions(word,lang,forceOnline=false) {
  if(!forceOnline && lang==='zh' && (!lite||Object.hasOwn(spoken,word))) return localEntries(word);
  const key=lang+':'+word;
  if(recent.has(key)) return recent.get(key).slice();
  const lemma=lite ? null : (await findWord(word))?.[2];
  const base=Object.hasOwn(roots,word)?roots[word]:lemma||word;
  let entries=lang==='en' ? [] : await translations(base,lang).catch(()=>[]);
  if(!entries.length) entries=await onlineEntries(base).catch(()=>[]);
  if(entries.length && entries[0].lang===lang) {
    if(recent.size>=100) recent.delete(recent.keys().next().value);
    recent.set(key,entries);
  }
  return entries.slice();
}

const prefix = 'wordcue.1.';
// Keep the original keys for 1.0 cards, including existing review schedules.
const keyOf = card => prefix + normalize(card.word) + ':' + card.pos +
  (card.lang && card.lang!=='zh' ? ':'+card.lang : '');
const languageName = card => languages[card.lang || 'zh'];
const ext = BUNDLE === 'extension', gm = BUNDLE === 'userscript';
const settingsKey='wordcue.settings';
async function preferences() {
  const data=ext ? (await chrome.storage.local.get(settingsKey))[settingsKey] :
    gm ? GM_getValue(settingsKey) : JSON.parse(localStorage.getItem(settingsKey));
  return {lang:Object.hasOwn(languages,data?.lang)?data.lang:'zh'};
}
async function writePreferences(settings) {
  if(ext) await chrome.storage.local.set({[settingsKey]:settings});
  else if(gm) GM_setValue(settingsKey,settings);
  else localStorage.setItem(settingsKey,JSON.stringify(settings));
}
async function allCards() {
  if (ext) {
    const entries = await chrome.storage.local.get(null);
    return Object.keys(entries).filter(k=>k.startsWith(prefix)).map(k=>entries[k]);
  }
  const names = gm ? GM_listValues() : Object.keys(localStorage);
  return names.filter(k=>k.startsWith(prefix)).map(k=>gm ? GM_getValue(k) : JSON.parse(localStorage[k])).filter(Boolean);
}

async function put(card) {
  const key = keyOf(card);
  if (ext) await chrome.storage.local.set({[key]:card});
  else if (gm) GM_setValue(key,card);
  else localStorage.setItem(key,JSON.stringify(card));
}
async function removeCard(card) {
  const key = keyOf(card);
  if (ext) await chrome.storage.local.remove(key);
  else if (gm) GM_deleteValue(key);
  else localStorage.removeItem(key);
}
const day = 86400000;
const intervals = [1,3,7,14,30,60];
function reviewResult(card, known, now=Date.now()) {
  return {...card, stage:known ? Math.min(card.stage+1,intervals.length-1) : 0,
    due:now + (known ? intervals[card.stage]*day : 600000)};
}
function timeLabel(sec) {
  return Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
}
function videoURL(card) {
  return card.video ? 'https://www.youtube.com/watch?v='+card.video+'&t='+Math.max(0,Math.floor(card.time)-3)+'s' : '';
}
function download(cards, csv=false) {
  const quote = v=>'"'+String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const text = csv ? '\ufeff'+[['单词','词性','释义','音标','字幕原词','字幕原句','视频','时间','链接','来源','释义语言','助记'],
    ...cards.map(c=>[c.word, POS[c.pos], c.meaning,c.phonetic,c.form,c.line,c.title,timeLabel(c.time),videoURL(c),c.source,languageName(c),c.note||''])]
    .map(row=>row.map(quote).join(',')).join('\r\n') : JSON.stringify({wordcue:1,cards},null,2);
  const a = document.createElement('a');
  a.download='WordCue-'+new Date().toISOString().slice(0,10)+(csv?'.csv':'.json');
  a.href=URL.createObjectURL(new Blob([text],{type:csv?'text/csv;charset=utf-8':'application/json'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function validateBackup(data) {
  if(data?.wordcue!==1 || !Array.isArray(data.cards) || data.cards.length>50000) throw Error();
  return data.cards.map(c=>{
    const fields={};
    for(const [k,max] of Object.entries({word:80,form:80,meaning:1000,phonetic:120,line:2000,title:500,video:30,source:60,pos:10})) {
      if(typeof c[k]!=='string'||c[k].length>max) throw Error();
      fields[k]=c[k];
    }
    if(!Object.hasOwn(POS,c.pos)||!c.word.trim()||!/^[-\w]*$/.test(c.video)) throw Error();
    if(c.lang!==undefined && (typeof c.lang!=='string'||!Object.hasOwn(languages,c.lang))) throw Error();
    fields.lang=c.lang||'zh';
    if(c.note!==undefined && (typeof c.note!=='string'||c.note.length>500)) throw Error();
    fields.note=c.note||'';
    for(const k of ['time','created','due','stage']) {
      if(!Number.isFinite(c[k])||c[k]<0||c[k]>8e15) throw Error();
      fields[k]=c[k];
    }
    if(!Number.isInteger(c.stage)||c.stage>=intervals.length) throw Error();
    return fields;
  });
}
async function restore(file) {
  if(!file || file.size>30000000) throw Error();
  const cards=validateBackup(JSON.parse(await file.text()));
  const ids=new Set((await allCards()).map(keyOf));
  let added=0;
  for(const c of cards) {
    if(ids.has(keyOf(c))) continue;
    await put(c);
    ids.add(keyOf(c));
    added++;
  }
  return added;
}

function el(tag, cls='', ...contents) {
  const node=document.createElement(tag);
  if(cls) node.className=cls;
  node.append(...contents);
  return node;
}
const div=(cls,...items)=>el('div',cls,...items);
const span=(cls,text)=>el('span',cls,text);
function button(label,fn,cls='',title='') {
  const b=el('button',cls,label);
  b.type='button';
  if(title) { b.title=title; b.setAttribute('aria-label',title); }
  b.onclick=async e=>{
    try { await fn(e); }
    catch(err) { console.warn('WordCue',err); notify('操作未完成，请检查本地存储空间或刷新页面'); }
  };
  return b;
}
function anchor(label,url) {
  const a=el('a','',label);
  a.href=url; a.target='_blank'; a.rel='noopener noreferrer';
  return a;
}
const host=el('div');
host.id='wordcue-root';
const root=host.attachShadow({mode:'open'});
const logo=()=>div('wave',...Array.from({length:5},()=>el('i')));
const dock=button(div('bar',logo(),'生词本'),()=>library(),'dock','生词本 (Alt + W)');
const panel=el('section','panel');
panel.setAttribute('role','dialog');
panel.setAttribute('aria-label','WordCue 字幕生词本');
panel.hidden=true;
const toast=div('toast');
toast.setAttribute('role','status');
const marker=div('marker');
root.append(el('style','',STYLE),dock,panel,toast,marker);
let hideTimer, pausedByUs, currentPage, wasVideo;
function notify(text) {
  toast.textContent=text;
  clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>toast.textContent='',2700);
}
function closePanel(resume=true) {
  const v=pausedByUs;
  pausedByUs=null;
  currentPage=null;
  panel.hidden=true;
  panel.replaceChildren();
  dock.hidden=!isWatch();
  if(resume && v && v===media() && wasVideo===videoId() && v.paused) v.play().catch(()=>{});
}
function page(name,extra) {
  const v=media();
  if (v && !v.paused && !v.ended) {
    pausedByUs=v;
    wasVideo=videoId();
    v.pause();
  }
  dock.hidden=true;
  panel.hidden=false;
  const top=div('bar top',logo(),el('strong','','WordCue'),span('sub',name),div('grow'));
  if(extra) top.append(extra);
  top.append(button('×',()=>closePanel(),'close','关闭 (Esc)'));
  const body=div('body');
  panel.replaceChildren(top,body);
  currentPage=body;
  return body;
}
function speak(word) {
  if(!window.speechSynthesis) return notify('浏览器不支持朗读');
  const utterance=new SpeechSynthesisUtterance(word);
  utterance.lang='en-US'; utterance.rate=.9;
  utterance.onerror=()=>notify('朗读失败，请检查系统英文语音包');
  window.speechSynthesis.speak(utterance);
}
function voice(word) {
  return button('听发音',()=>speak(word),'mini','朗读 '+word);
}
function posSelect(initial,all=false) {
  const control=el('select');
  control.setAttribute('aria-label','词性');
  if(all) control.add(new Option('全部词性',''));
  for(const [k,v] of Object.entries(POS)) control.add(new Option(v,k));
  control.value=initial;
  return control;
}
function example(card,hide=false) {
  if(!card.line) return hide?div('example',card.word):span('','');
  const box=div('example');
  let last=0;
  for(const m of card.line.matchAll(tokenPattern)) {
    if(normalize(m[0])!==normalize(card.form)) continue;
    box.append(card.line.slice(last,m.index),el('mark','',hide?'_____':m[0]));
    last=m.index+m[0].length;
  }
  box.append(card.line.slice(last));
  return box;
}
function replay(card) {
  if(!card.video) return span('muted',card.line?'示例字幕':'手动查词');
  const label='▶  '+timeLabel(card.time)+'  回看';
  if(card.video!==videoId() || !media()) return anchor(label,videoURL(card));
  return button(label,()=>{
    const v=media();
    closePanel(false);
    v.currentTime=Math.max(0,card.time-3);
    v.play().catch(()=>notify('请手动开始播放'));
  },'link');
}
function targetControl(lang,refresh) {
  const select=el('select','target');
  select.setAttribute('aria-label','目标语言');
  for(const [k,name] of Object.entries(languages)) select.add(new Option(name,k));
  select.value=lang;
  const pageAtStart=currentPage;
  const status=span('muted','');
  function update() {
    status.textContent=(!lite && lang==='zh')?'离线英汉':'联网查词';
  }
  update();
  select.onchange=async()=>{
    select.disabled=true;
    try {
      await writePreferences({lang:select.value});
      lang=select.value;
      update();
      if(currentPage===pageAtStart && refresh) await refresh();
    } catch {
      select.value=lang;
      notify('语言设置未能保存，请重试');
    } finally { select.disabled=false; }
  };
  return div('bar language',el('label','bar','目标语言',select),status);
}
function memo(value='') {
  const field=el('textarea','memo');
  field.placeholder='助记（选填） · 写下联想或记忆窍门';
  field.setAttribute('aria-label','助记');
  field.rows=1; field.maxLength=500; field.value=value;
  return field;
}
function gloss(tag,cls,text) {
  const node=el(tag,cls,text);
  node.dir='auto';
  return node;
}
function editor(card,done) {
  const box=div('editor');
  const word=el('input');
  word.value=card.word; word.maxLength=80; word.placeholder='单词或短语';
  const pos=posSelect(card.pos);
  const meaning=el('textarea');
  meaning.value=card.meaning; meaning.maxLength=1000; meaning.placeholder='写下这句话里的意思';
  const note=memo(card.note);
  box.append(div('bar',word,pos),el('label','muted','释义 · '+languageName(card),meaning),
    el('label','muted','助记（选填）',note),div('bar',button('取消',()=>box.remove()),button('保存',async ()=>{
    if(!word.value.trim()) return notify('请填写单词');
    const edited={...card,note:note.value.trim(),word:word.value.trim(),meaning:meaning.value.trim(),pos:pos.value};
    if(edited.meaning!==card.meaning || edited.word!==card.word) edited.source='手动';
    if(keyOf(edited)!==keyOf(card)) {
      if((await allCards()).some(c=>keyOf(c)===keyOf(edited))) return notify('该词性已收藏，可在生词本编辑');
    }
    await put(edited);
    if(keyOf(edited)!==keyOf(card)) await removeCard(card);
    box.remove();
    await done();
  },'primary grow')));
  return box;
}
async function lookup(ctx,draft='',forceOnline=false) {
  const body=page(lite?'在线查词':'查词',button('生词本',()=>library(),'link'));
  const word=normalize(ctx.form);
  const head=div('bar',el('h2','',ctx.form),voice(word));
  const defs=div('defs','正在查词…');
  const foot=div('foot');
  const {lang}=await preferences();
  if(currentPage!==body) return;
  const base={...ctx,word,lang,due:0,stage:0,created:Date.now()};
  const note=memo(draft);
  body.append(head,targetControl(lang,()=>lookup(ctx,note.value)));
  if(ctx.line) body.append(example(ctx));
  body.append(note,defs,foot);
  let entries=[], saved=[];
  try { entries=await definitions(word,lang,forceOnline); }
  catch { notify('词库未能加载，可查看英文详解'); }
  saved=await allCards();
  if(currentPage!==body) return;
  function render() {
    defs.replaceChildren();
    if(entries[0]?.lang==='en' && lang!=='en') {
      defs.append(div('muted','未查到'+languages[lang]+'译词，以下为英文释义。'));
    }
    let last='';
    for(const item of entries) {
      if(last!==item.word+item.source) {
        defs.append(div('bar label',span('lemma',item.word),span('muted',languages[item.lang||lang]),
          span('phonetic',item.phonetic?'/'+item.phonetic+'/':''),div('grow'),
          item.source==='Wiktionary'?anchor('Wiktionary ↗','https://en.wiktionary.org/wiki/'+encodeURIComponent(item.word)):item.source));
        last=item.word+item.source;
      }
      const card={...base,...item};
      const exists=saved.find(c=>keyOf(c)===keyOf(card));
      const save=button(exists?'✓ 已存':'＋ 添加',async ()=>{
        if(exists) {
          if(!note.value.trim()) return library(item.word);
          const current=(await allCards()).find(c=>keyOf(c)===keyOf(card));
          if(!current) return notify('词条已删除，请重新查词');
          const combined=[current.note,note.value.trim()].filter(Boolean).join('\n');
          if(combined.length>500) return notify('助记最多 500 字，可在生词本中编辑');
          await put({...current,note:combined});
          note.value=''; render(); return notify('已追加助记');
        }
        if((await allCards()).some(c=>keyOf(c)===keyOf(card))) {
          saved=await allCards(); render(); return notify('该词性已收藏');
        }
        card.note=note.value.trim();
        await put(card);
        if(currentPage!==body) return;
        saved.push(card); note.value=''; render(); notify('已存入生词本 · '+POS[item.pos]);
      },exists?'saved':'save');
      if(exists && note.value.trim()) save.textContent='追加助记';
      defs.append(div('definition',span('tag',POS[item.pos]),gloss('span','grow',item.meaning),save));
    }
    if(!entries.length) {
      const offline=!lite && lang==='zh' && !forceOnline;
      defs.append(div('hint',offline?'离线词库未收录。':'未查到释义，可切换目标语言或重试。',
        button(offline?'联网查词':'重试',()=>lookup(ctx,note.value,true),'link')));
    }
  }
  note.oninput=()=>{
    for(const b of defs.querySelectorAll('.saved')) b.textContent=note.value.trim()?'追加助记':'✓ 已存';
  };
  render();
  const online=button('英文详解',async ()=>{
    online.disabled=true; online.textContent='查询中…';
    let results=[];
    try { results=await onlineEntries(entries[0]?.word||word); } catch {}
    if(results.length) {
      entries.push(...results); render(); online.remove();
      Array.from(defs.querySelectorAll('.label')).find(l=>l.textContent.includes('Free Dictionary'))?.scrollIntoView({block:'nearest'});
    } else {
      online.textContent='重试详解'; online.disabled=false;
      notify('未查到英文释义或网络不可用');
    }
  },'link','仅发送单词到 Free Dictionary API');
  const path=encodeURIComponent(entries[0]?.word||word);
  if(!entries.some(item=>item.source==='Free Dictionary API')) foot.append(online);
  foot.append(anchor('牛津 ↗','https://www.oxfordlearnersdictionaries.com/definition/english/'+path),
    anchor('剑桥 ↗','https://dictionary.cambridge.org/dictionary/english-chinese-simplified/'+path),
    anchor('有道 ↗','https://dict.youdao.com/result?word='+path+'&lang=en'));
  if(lite || lang!=='zh' || forceOnline) body.append(div('muted','按需查词 · ',anchor('Open Dictionary','https://opendictionary.dev/'),' · ',
    anchor('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')));
}
async function library(query='',filter='') {
  const body=page('生词本');
  const {lang}=await preferences();
  const cards=(await allCards()).sort((a,b)=>b.created-a.created);
  if(currentPage!==body) return;
  const due=cards.filter(c=>c.due<=Date.now()).sort((a,b)=>a.due-b.due);
  const search=el('input');
  search.type='search'; search.placeholder='搜单词、释义、助记或字幕'; search.value=query;
  const select=posSelect(filter,true);
  const list=div('list');
  const practice=button('复习 '+due.length,()=>review(due),'primary');
  practice.disabled=!due.length;
  const file=el('input'); file.type='file'; file.accept='.json'; file.hidden=true;
  file.onchange=async()=>{
    try { const count=await restore(file.files[0]); await library(); notify('已导入 '+count+' 条，重复项已跳过'); }
    catch { notify('导入未完成，请检查备份文件和空间'); }
    file.value='';
  };
  const add=button('＋ 添加生词',()=>{
    if(body.querySelector('.new-word')) return body.querySelector('.new-word input').focus();
    const input=el('input');
    input.placeholder='输入英文单词'; input.maxLength=60;
    const run=button('查词',()=>{
      const form=input.value.trim();
      if(!/^[a-zA-Z’'-]+$/.test(form)) return notify('请输入一个英文单词');
      return lookup({form,line:'',time:0,video:'',title:'手动查词'});
    },'primary');
    input.onkeydown=e=>{if(e.key==='Enter' && !e.isComposing) run.click();};
    const row=div('bar new-word',input,run,button('取消',()=>row.remove(),'link'));
    body.querySelector('.language').after(row);
    input.focus();
  },'link');
  const controls=targetControl(lang);
  controls.append(div('grow'),add);
  body.append(div('bar stats',div('grow',el('h2','',cards.length+' 个生词'),span('muted',due.length?'今天还有 '+due.length+' 个待复习':'暂无到期词条')),practice),
    controls,div('bar',search,select),list,div('foot',button('导出 CSV',()=>download(cards,true),'link'),
      button('备份 JSON',()=>download(cards),'link'),button('导入备份',()=>file.click(),'link'),file));
  function reload() { return library(search.value,select.value); }
  function draw() {
    list.replaceChildren();
    const matches=cards.filter(c=>(!select.value||select.value===c.pos) &&
      normalize([c.word,c.form,c.line,c.meaning,c.note,languageName(c)].join(' ')).includes(normalize(search.value)));
    if(!matches.length) list.append(div('hint',cards.length?'没有匹配的词条':'打开视频的 CC 英文字幕，点一个词，再点释义旁的「＋ 添加」。'));
    for(const [p,name] of Object.entries(POS)) {
      const group=matches.filter(c=>c.pos===p);
      if(!group.length) continue;
      const section=el('details','group',el('summary','',name+' · '+group.length));
      section.open=true;
      let offset=0;
      function more() {
        for(const c of group.slice(offset,offset+30)) {
          const info=el('details','card');
          const summary=el('summary','',el('strong','',c.word),span('lang-tag',languageName(c)),gloss('span','meaning',c.meaning||'暂无释义'));
          const edit=button('编辑',()=>{
            if(!info.querySelector('.editor')) info.append(editor(c,reload));
            info.querySelector('.memo').focus();
          },'link');
          const del=button('删除',async ()=>{
            if(del.textContent==='确认删除') { await removeCard(c); return reload(); }
            del.textContent='确认删除';
            setTimeout(()=>del.textContent='删除',3000);
          },'link danger');
          const meta=div('muted',c.title+' · '+c.source+' · '+(c.due<=Date.now()?'待复习':'下次 '+new Date(c.due).toLocaleDateString()));
          info.append(summary,example(c));
          if(c.note) info.append(div('note','助记 · '+c.note));
          info.append(meta,div('bar tools',voice(c.word),replay(c),div('grow'),edit,del));
          section.append(info);
        }
        offset+=30;
        if(offset<group.length) section.append(button('加载更多',e=>{e.currentTarget.remove(); more();},'link'));
      }
      more(); list.append(section);
    }
  }
  search.oninput=select.onchange=draw;
  draw();
}
function review(queue,index=0) {
  const body=page('原句复习',button('生词本',()=>library(),'link'));
  const c=queue[index];
  if(!c) {
    body.append(el('h2','','本轮完成'),div('hint','复习了 '+queue.length+' 个词。没想起来的词会在 10 分钟后再次出现。'),
      button('返回生词本',()=>library(),'primary'));
    return;
  }
  const p=el('progress'); p.max=queue.length; p.value=index;
  body.append(div('bar',span('tag',POS[c.pos]),span('muted',languageName(c)),p,span('muted',(index+1)+' / '+queue.length)),example(c,true));
  async function grade(known) {
    const latest=(await allCards()).find(item=>keyOf(item)===keyOf(c));
    if(latest) await put(reviewResult(latest,known));
    if(currentPage===body) review(queue,index+1);
  }
  const reveal=button('查看答案',()=>{
    reveal.remove();
    if(c.note) body.append(div('note','助记 · '+c.note));
    body.append(div('bar',el('h2','',c.word),voice(c.word)),gloss('div','',c.meaning||'暂无释义'),example(c),replay(c),
      div('bar',button('忘了 · 10 分钟',()=>grade(false),'grow'),
      button('记得 · '+intervals[c.stage]+' 天',()=>grade(true),'primary grow')));
  },'primary');
  body.append(reveal);
}

const demo=BUNDLE==='demo';
const videoId=()=>demo?'':(new URL(location.href).searchParams.get('v') ||
  location.pathname.match(/^\/(?:shorts|live)\/([\w-]+)/)?.[1]||'').replace(/[^\w-]/g,'').slice(0,30);
const isWatch=()=>demo || !!videoId();
function media() {
  if(demo) return null;
  return document.querySelector('ytd-reel-video-renderer[is-active] video, #movie_player video.html5-main-video, .html5-video-player video, video');
}
const caption='.ytp-caption-segment, .caption-visual-line, .ytp-caption-window-container .captions-text, ytd-transcript-segment-renderer .segment-text, .ytwTranscriptSegmentViewModelSegmentText, transcript-segment-view-model .ytAttributedStringHost';
const transcript='ytd-transcript-segment-renderer, transcript-segment-view-model, .ytwTranscriptSegmentViewModelHost';
function hit(e) {
  if(!isWatch() || e.altKey || !e.target.closest) return;
  const target=e.target.closest(caption);
  if(!target) return;
  const x=e.clientX,y=e.clientY;
  const line=target.closest('.caption-window, .ytp-caption-window-container')||target;
  const walker=document.createTreeWalker(line,NodeFilter.SHOW_TEXT);
  const range=document.createRange();
  let text='', found;
  for(let node=walker.nextNode();node;node=walker.nextNode()) {
    const value=node.data;
    const visibleLine=node.parentElement.closest('.caption-visual-line');
    if(text && visibleLine && visibleLine.firstChild?.contains(node) && !/\s$/.test(text)) text+=' ';
    const offset=text.length;
    text+=value;
    if(!target.contains(node)) continue;
    for(const token of value.matchAll(tokenPattern)) {
      range.setStart(node,token.index);
      range.setEnd(node,token.index+token[0].length);
      for(const rect of range.getClientRects()) {
        if(x>=rect.left && x<=rect.right && y>=rect.top && y<=rect.bottom) {
          found={rect,at:offset+token.index};
          break;
        }
      }
      if(found) break;
    }
  }
  if(!found) return;
  const form=Array.from(text.matchAll(tokenPattern)).find(m=>m.index<=found.at && m.index+m[0].length>found.at)?.[0];
  if(!form || form.length>80) return;
  const row=target.closest(transcript);
  const stamp=row?.querySelector('.segment-timestamp, .ytwTranscriptSegmentViewModelTimestamp')?.textContent.trim();
  const time=stamp && /^\d+(:\d+)+$/.test(stamp) ? stamp.split(':').reduce((s,n)=>60*s+Number(n),0) : media()?.currentTime||0;
  return {rect:found.rect,context:{form,line:text.replace(/\s+/g,' ').trim().slice(0,2000),
    time,video:videoId(),title:(demo?'WordCue 示例':document.title.replace(/ - YouTube$/,'')).slice(0,500)}};
}
function mount() {
  (document.fullscreenElement || document.body).append(host);
  dock.hidden=!panel.hidden || !isWatch();
}
if(document.getElementById('wordcue-root')) return;
mount();
document.head.append(el('style','',caption+' {pointer-events:auto!important;cursor:pointer!important}'));
let lastId=videoId();
function navigate() {
  if(lastId!==videoId()) closePanel(false);
  lastId=videoId();
  dock.hidden=!panel.hidden || !isWatch();
  marker.hidden=true;
}
document.addEventListener('fullscreenchange',mount);
document.addEventListener('yt-navigate-finish',navigate);
window.addEventListener('popstate',navigate);
if(!demo) setInterval(()=>{ if(videoId()!==lastId) navigate(); },1000);

let scheduled;
document.addEventListener('pointermove',e=>{
  if(scheduled) cancelAnimationFrame(scheduled);
  scheduled=requestAnimationFrame(()=>{
    scheduled=0;
    const r=hit(e)?.rect;
    marker.hidden=!r;
    if(r) Object.assign(marker.style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'});
  });
},{capture:true,passive:true});
for(const type of ['scroll','pointerout','blur']) window.addEventListener(type,()=>marker.hidden=true,true);
for(const type of ['pointerdown','mousedown','mouseup','dblclick','click']) {
  window.addEventListener(type,e=>{
    if(e.button!==0 || e.composedPath().includes(host)) return;
    const result=hit(e);
    if(!result) {
      if(type==='pointerdown' && !panel.hidden && !e.target.closest('.html5-video-player')) closePanel();
      return;
    }
    e.stopImmediatePropagation();
    if(type!=='pointerdown') e.preventDefault();
    if(type==='click') {
      marker.hidden=true;
      lookup(result.context).catch(()=>notify('无法打开词卡，请刷新页面重试'));
    }
  },true);
}
window.addEventListener('keydown',e=>{
  if(e.altKey && e.code==='KeyW') {
    e.preventDefault(); e.stopImmediatePropagation();
    if(panel.hidden) library(); else closePanel();
  } else if(e.key==='Escape' && !panel.hidden) {
    e.preventDefault(); e.stopImmediatePropagation(); closePanel();
  }
},true);
for(const evt of ['keydown','keyup','keypress','click','pointerdown','mousedown','wheel']) {
  root.addEventListener(evt,e=>e.stopPropagation());
}
if(ext) {
  chrome.runtime.onMessage.addListener(msg=>{if(msg.type==='book') library();});
  if(location.hash==='#wordcue-book') library();
}
if(demo) document.getElementById('demo-book').onclick=()=>library();

})();
