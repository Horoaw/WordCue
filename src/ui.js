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
  if(!card.video) return span('muted','示例字幕');
  const label='▶  '+timeLabel(card.time)+'  回看';
  if(card.video!==videoId() || !media()) return anchor(label,videoURL(card));
  return button(label,()=>{
    const v=media();
    closePanel(false);
    v.currentTime=Math.max(0,card.time-3);
    v.play().catch(()=>notify('请手动开始播放'));
  },'link');
}
function editor(card,done,existing=false) {
  const box=div('editor');
  const word=el('input');
  word.value=card.word; word.maxLength=80; word.placeholder='单词或短语';
  const pos=posSelect(card.pos);
  const meaning=el('textarea');
  meaning.value=card.meaning; meaning.maxLength=1000; meaning.placeholder='写下这句话里的意思';
  box.append(div('bar',word,pos),meaning,div('bar',button('取消',()=>box.remove()),button('保存',async ()=>{
    if(!word.value.trim()) return notify('请填写单词');
    const edited={...card,word:word.value.trim(),meaning:meaning.value.trim(),pos:pos.value};
    if(edited.meaning!==card.meaning || edited.word!==card.word) edited.source='手动';
    if(!existing || keyOf(edited)!==keyOf(card)) {
      if((await allCards()).some(c=>keyOf(c)===keyOf(edited))) return notify('该词性已收藏，可在生词本编辑');
    }
    await put(edited);
    if(existing && keyOf(edited)!==keyOf(card)) await removeCard(card);
    box.remove();
    await done();
  },'primary grow')));
  return box;
}
async function lookup(ctx) {
  const body=page(lite?'在线查词':'查词',button('生词本',()=>library(),'link'));
  const word=normalize(ctx.form);
  const head=div('bar',el('h2','',ctx.form),voice(word));
  const defs=div('defs','正在查词…');
  const foot=div('foot');
  const base={...ctx,word,pos:'other',meaning:'',source:'手动',phonetic:'',due:0,stage:0,created:Date.now()};
  body.append(head,example(ctx),defs,foot);
  let entries=[], saved=[];
  try { entries=lite ? await lookupLite(word) : await localEntries(word); }
  catch { notify('词库未能加载，可查看英文详解'); }
  saved=await allCards();
  if(currentPage!==body) return;
  function render() {
    defs.replaceChildren();
    let last='';
    for(const item of entries) {
      if(last!==item.word+item.source) {
        defs.append(div('bar label',span('lemma',item.word),
          span('phonetic',item.phonetic?'/'+item.phonetic+'/':''),div('grow'),
          item.source==='Wiktionary'?anchor('Wiktionary ↗','https://en.wiktionary.org/wiki/'+encodeURIComponent(item.word)):item.source));
        last=item.word+item.source;
      }
      const card={...base,...item};
      const exists=saved.some(c=>keyOf(c)===keyOf(card));
      const save=button(exists?'✓ 已存':'＋ 收藏',async ()=>{
        if(exists) return library(item.word);
        if((await allCards()).some(c=>keyOf(c)===keyOf(card))) {
          saved=await allCards(); render(); return notify('该词性已收藏');
        }
        await put(card);
        saved.push(card); render(); notify('已存入生词本 · '+POS[item.pos]);
      },exists?'saved':'save');
      defs.append(div('definition',span('tag',POS[item.pos]),span('grow',item.meaning),save));
    }
    if(!entries.length) defs.append(div('hint',lite?'暂时没有查到释义，可打开下方词典或手动添加。':'离线词库未收录，可查英文详解或手动添加。'));
  }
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
  const manual=button('手动添加',()=>{
    if(body.querySelector('.editor')) return;
    const box=editor(base,async()=>{saved=await allCards(); render(); notify('已收藏');});
    body.append(box); box.querySelector('input').focus();
  },'link');
  const path=encodeURIComponent(entries[0]?.word||word);
  if(!entries.some(item=>item.source==='Free Dictionary API')) foot.append(online);
  foot.append(anchor('牛津 ↗','https://www.oxfordlearnersdictionaries.com/definition/english/'+path),
    anchor('剑桥 ↗','https://dictionary.cambridge.org/dictionary/english-chinese-simplified/'+path),
    anchor('有道 ↗','https://dict.youdao.com/result?word='+path+'&lang=en'),div('grow'),manual);
  if(lite) body.append(div('muted','按需查词 · ',anchor('Open Dictionary','https://opendictionary.dev/'),' · ',
    anchor('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')));
}
async function library(query='',filter='') {
  const body=page('生词本');
  const cards=(await allCards()).sort((a,b)=>b.created-a.created);
  if(currentPage!==body) return;
  const due=cards.filter(c=>c.due<=Date.now()).sort((a,b)=>a.due-b.due);
  const search=el('input');
  search.type='search'; search.placeholder='搜索单词、释义或字幕'; search.value=query;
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
  body.append(div('bar stats',div('grow',el('h2','',cards.length+' 个生词'),span('muted',due.length?'今天还有 '+due.length+' 个待复习':'暂无到期词条')),practice),
    div('bar',search,select),list,div('foot',button('导出 CSV',()=>download(cards,true),'link'),
      button('备份 JSON',()=>download(cards),'link'),button('导入备份',()=>file.click(),'link'),file));
  function reload() { return library(search.value,select.value); }
  function draw() {
    list.replaceChildren();
    const matches=cards.filter(c=>(!select.value||select.value===c.pos) &&
      normalize([c.word,c.form,c.line,c.meaning].join(' ')).includes(normalize(search.value)));
    if(!matches.length) list.append(div('hint',cards.length?'没有匹配的词条':'打开视频的 CC 英文字幕，点一个词，再点「＋ 收藏」。'));
    for(const [p,name] of Object.entries(POS)) {
      const group=matches.filter(c=>c.pos===p);
      if(!group.length) continue;
      const section=el('details','group',el('summary','',name+' · '+group.length));
      section.open=true;
      let offset=0;
      function more() {
        for(const c of group.slice(offset,offset+30)) {
          const info=el('details','card');
          const summary=el('summary','',el('strong','',c.word),span('meaning',c.meaning||'暂无释义'));
          const edit=button('编辑',()=>{
            if(!info.querySelector('.editor')) info.append(editor(c,reload,true));
          },'link');
          const del=button('删除',async ()=>{
            if(del.textContent==='确认删除') { await removeCard(c); return reload(); }
            del.textContent='确认删除';
            setTimeout(()=>del.textContent='删除',3000);
          },'link danger');
          const meta=div('muted',c.title+' · '+c.source+' · '+(c.due<=Date.now()?'待复习':'下次 '+new Date(c.due).toLocaleDateString()));
          info.append(summary,example(c),meta,div('bar tools',voice(c.word),replay(c),div('grow'),edit,del));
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
  body.append(div('bar',span('tag',POS[c.pos]),p,span('muted',(index+1)+' / '+queue.length)),example(c,true));
  async function grade(known) {
    const latest=(await allCards()).find(item=>keyOf(item)===keyOf(c));
    if(latest) await put(reviewResult(latest,known));
    if(currentPage===body) review(queue,index+1);
  }
  const reveal=button('查看答案',()=>{
    reveal.remove();
    body.append(div('bar',el('h2','',c.word),voice(c.word)),div('',c.meaning||'暂无释义'),example(c),replay(c),
      div('bar',button('忘了 · 10 分钟',()=>grade(false),'grow'),
      button('记得 · '+intervals[c.stage]+' 天',()=>grade(true),'primary grow')));
  },'primary');
  body.append(reveal);
}
