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
