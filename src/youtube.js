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
