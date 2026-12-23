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
