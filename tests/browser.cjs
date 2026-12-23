const {chromium}=require(require.resolve('playwright',{paths:[__dirname,require('os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules']}));
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict');
const dist=path.resolve(__dirname,'../dist');
const lite=process.argv.includes('--lite');
const extension=path.join(dist,lite?'WordCue-Lite':'WordCue');
const exe=process.env.CHROME || '/usr/bin/google-chrome-stable';
const settings={headless:true, executablePath:exe, viewport:{width:1400,height:890}};
const fixture='<style>.caption-window{font:32px Arial;pointer-events:none}.segment-text{font:24px Arial}</style>'+
 '<div class="html5-video-player" id="movie_player"><video></video><div class="caption-window"><span class="caption-visual-line"><span class="ytp-caption-segment">We are </span><span class="ytp-caption-segment">running</span><span class="ytp-caption-segment"> fast.</span></span></div></div>'+
 '<ytd-transcript-segment-renderer><span class="segment-timestamp">1:23</span><span class="segment-text">watch</span></ytd-transcript-segment-renderer>';
const mock=async page=>{
  await page.route('https://www.youtube.com/**',route=>route.fulfill({contentType:'text/html',body:fixture}));
  await page.goto('https://www.youtube.com/watch?v=abcdefghijklmnopqrstuvwxyz');
  await page.evaluate(async()=>{
    const v=document.querySelector('video');
    // A real silent WAV works in both the page and extension isolated worlds.
    const length=800000;
    const bytes=new Uint8Array(length+44).fill(128);
    const view=new DataView(bytes.buffer);
    const label=(start,s)=>bytes.set(new TextEncoder().encode(s),start);
    label(0,'RIFF'); label(8,'WAVEfmt '); label(36,'data');
    for(const [k,n] of [[4,length+36],[16,16],[24,8000],[28,8000],[40,length]]) view.setUint32(k,n,true);
    for(const [k,n] of [[20,1],[22,1],[32,1],[34,8]]) view.setUint16(k,n,true);
    v.muted=true;
    v.src=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
    await v.play();
    v.currentTime=41;
  });
};
function setup(p) {
  p.setDefaultTimeout(5500);
  p.on('pageerror',err=>console.error('PAGEERROR',err.message.slice(0,150)));
  return p.locator('#wordcue-root');
}
async function demo(page) {
  const r=setup(page);
  await page.goto(require('url').pathToFileURL(path.join(dist,'体验与安装.html')).href);
  await page.screenshot({path:__dirname+'/demo.png'});
  await page.locator('em').click();
  await r.getByText(/地平线/).waitFor();
  assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('wordcue.1.')).length),0);
  await r.getByLabel('助记',{exact:true}).fill('海天相接');
  await r.locator('.save').first().click();
  await r.locator('.saved').waitFor();
  await page.screenshot({path:__dirname+'/popup.png'});
  await page.keyboard.press('Escape');
  await page.reload();
  await r.locator('.dock').click();
  await r.getByText('1 个生词').waitFor();
  await r.getByText('复习 1').click();
  assert.match(await r.locator('.example').innerText(),/_____/);
  assert.equal(await r.locator('.note').count(),0);
  await r.getByText('查看答案').click();
  await r.getByText('助记 · 海天相接').waitFor();
  await r.getByText('记得 · 1 天').click();
  await r.getByText('返回生词本').click();
  await r.getByText('暂无到期词条').waitFor();
  const backup=page.waitForEvent('download');
  await r.getByText('备份 JSON').click();
  const file=await (await backup).path();
  const card=JSON.parse(fs.readFileSync(file)).cards[0];
  assert.equal(card.word,'horizon');
  assert.equal(card.note,'海天相接');
  assert.equal(card.lang,'zh');
  assert.equal(card.pos,'n');
  assert.match(card.meaning,/地平线/);
  assert.equal(card.stage,1);
  await r.locator('.card summary').click();
  await r.getByText('删除',{exact:true}).click();
  await r.getByText('确认删除').click();
  await r.getByText('0 个生词').waitFor();
  await r.locator('input[type=file]').setInputFiles(file);
  await r.getByText('1 个生词').waitFor();
  await r.locator('.card summary').click();
  await r.getByText('助记 · 海天相接').waitFor();
  await r.getByText('编辑',{exact:true}).click();
  await r.locator('.memo').fill('远方的海岸');
  await r.getByText('保存',{exact:true}).click();
  await r.locator('.editor').waitFor({state:'detached'});
  await r.locator('.card summary').click();
  await r.getByText('助记 · 远方的海岸').waitFor();
  await r.getByText('暂无到期词条').waitFor();
  await r.getByText('＋ 添加生词').click();
  await r.locator('.new-word input').fill('watch');
  await r.locator('.new-word input').press('Enter');
  await r.locator('.definition').filter({hasText:'手表'}).locator('.save').click();
  await r.locator('.saved').first().waitFor();
  await r.locator('.memo').fill('戴在手腕上');
  await r.getByText('追加助记',{exact:true}).click();
  await r.getByText('✓ 已存',{exact:true}).waitFor();
  await r.locator('.top').getByText('生词本',{exact:true}).click();
  await r.getByText('2 个生词').waitFor();
  const csv=page.waitForEvent('download');
  await r.getByText('导出 CSV').click();
  const exported=fs.readFileSync(await (await csv).path(),'utf8');
  assert.match(exported,/戴在手腕上/);
  assert.match(exported,/简体中文/);
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:390,height:820});
  await page.locator('#next').click();
  await page.locator('#next').click();
  await page.locator('em').click();
  await r.getByText('explore',{exact:true}).waitFor();
  await page.screenshot({path:__dirname+'/mobile.png'});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  await page.close();
  console.log('PASS: demo, lookup, persistence, review, backup, delete, restore, mobile');
}
async function flows(page,userscript) {
  const r=setup(page);
  await mock(page);
  if(userscript) {
    await page.evaluate(()=>{
      const values=new Map();
      window.GM_getValue=k=>values.get(k);
      window.GM_setValue=(k,v)=>values.set(k,v);
      window.GM_deleteValue=k=>values.delete(k);
      window.GM_listValues=()=>Array.from(values.keys());
      window.GM_xmlhttpRequest=q=>{
        const word=q.url.split('/').pop();
        if(q.url.includes('translations')) return q.onload({response:{translations:[
          {languageCode:'cmn',partOfSpeech:'verb',translation:word==='run'?'跑':'觀看 /观看'},
          {languageCode:'ja',partOfSpeech:'verb',translation:word==='run'?'走る':'見る'},
          {languageCode:'cmn',partOfSpeech:'noun',translation:'手錶 /手表'}
        ]}});
        q.onload({response:[{word:'run',meanings:[{partOfSpeech:'verb',definitions:[{definition:'To move quickly.'}]}]}]});
      };
    });
    await page.addScriptTag({path:path.join(dist,lite?'WordCue-Lite.user.js':'WordCue.user.js')});
  }
  await r.locator('.dock').waitFor();
  await page.getByText('running',{exact:true}).click();
  await r.getByText('run',{exact:true}).waitFor({timeout:18000});
  if(lite) console.log('API:',(await r.locator('.defs').innerText()).slice(0,200));
  assert.equal(await r.locator('.example').innerText(),'We are running fast.');
  assert.equal(await page.locator('video').evaluate(v=>v.paused),true);
  if(userscript) {
    await r.getByText('英文详解').click();
    await r.getByText('To move quickly.').waitFor();
  }
  await r.locator('.definition').filter({hasText:'动词'}).first().locator('.save').click();
  await r.locator('.saved').first().waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('video').evaluate(v=>v.paused),false);
  await page.locator('.segment-text').click();
  await r.locator('.definition').filter({hasText:'名词'}).first().locator('.save').click({timeout:18000});
  if(lite) assert.match(await r.locator('.defs').innerText(),/手表/);
  await r.locator('.saved').first().waitFor();
  await r.locator('.definition').filter({hasText:'动词'}).first().locator('.save').click();
  await r.locator('.saved').nth(1).waitFor();
  await page.keyboard.press('Alt+w');
  await page.keyboard.press('Alt+w');
  await r.getByText('3 个生词').waitFor();
  await r.getByLabel('词性',{exact:true}).selectOption('n');
  assert.equal(await r.locator('.card').count(),1);
  await r.locator('.card summary').click();
  await r.getByText(/1:23.*回看/).click();
  assert.ok(Math.abs(await page.locator('video').evaluate(v=>v.currentTime)-80)<1);
  await page.locator('.segment-text').click();
  await r.locator('.memo').fill('看时间');
  await r.locator('.target').selectOption('ja');
  await r.locator('.definition').filter({hasText:'动词'}).first().locator('.save').waitFor({timeout:18000});
  assert.equal(await r.locator('.memo').inputValue(),'看时间');
  assert.match(await r.locator('.defs').innerText(),/[ぁ-んァ-ン]/);
  await r.locator('.definition').filter({hasText:'动词'}).first().locator('.save').click();
  await r.locator('.saved').first().waitFor();
  await r.locator('.top').getByText('生词本',{exact:true}).click();
  await r.getByText('4 个生词').waitFor();
  assert.equal(await r.locator('.target').inputValue(),'ja');
  await r.locator('input[type=search]').fill('看时间');
  assert.equal(await r.locator('.card').count(),1);
  await r.locator('.card summary').click();
  await r.getByText('助记 · 看时间').waitFor();
  await page.keyboard.press('Escape');
  if(userscript) {
    await page.locator('.segment-text').click();
    await r.getByText('見る',{exact:true}).waitFor();
    await r.locator('.target').selectOption('fr');
    await r.getByText(/未查到法语译词/).waitFor();
    await r.locator('.target').selectOption('zh-Hant');
    await r.getByText('手錶',{exact:true}).waitFor();
    await r.locator('.target').selectOption('zh');
    await r.locator('.definition').filter({hasText:'手表'}).locator('.saved').waitFor();
    await page.keyboard.press('Escape');
  }
  if(!userscript) {
    await page.reload();
    await r.locator('.dock').click();
    await r.getByText('4 个生词').waitFor();
    assert.equal(await r.locator('.target').inputValue(),'ja');
    await page.keyboard.press('Escape');
  }
  await page.evaluate(()=>{ history.pushState({},'','/'); document.dispatchEvent(new Event('yt-navigate-finish')); });
  await r.locator('.dock').waitFor({state:'hidden'});
  console.log('PASS:',userscript?'userscript with GM stubs':'unpacked extension', 'captions, pause, transcript, POS, seek, navigation');
}
async function real(context) {
  const page=await context.newPage();
  if(!process.argv.includes('--ext')) await page.addInitScript({content:'document.addEventListener("DOMContentLoaded", () => {\n'+fs.readFileSync(path.join(dist,'WordCue.user.js'),'utf8')+'\n});'});
  for (const id of ['arj7oStGLkU','iG9CE55wbtY']) {
    try {
      await page.goto('https://www.youtube.com/watch?v='+id,{waitUntil:'commit',timeout:18000});
      await page.waitForTimeout(5000);
      if(process.argv.includes('--transcript')) {
        await page.locator('#description-inline-expander #expand, #description #expand').first().click({timeout:6000});
        await page.getByRole('button',{name:/Show transcript/i}).first().click({timeout:5500});
        const segment=page.locator('ytd-transcript-segment-renderer .segment-text, .ytwTranscriptSegmentViewModelSegmentText, transcript-segment-view-model .ytAttributedStringHost').first();
        await page.waitForTimeout(4000);
        const item=await segment.evaluate(e=>{
          const node=e.firstChild, m=node.data.match(/[a-z]{5,}/i);
          const range=document.createRange();
          range.setStart(node,m.index); range.setEnd(node,m.index+m[0].length);
          const box=range.getBoundingClientRect();
          return {word:m[0],x:box.left+4,y:box.top+box.height/2,stamp:e.parentNode.querySelector('.ytwTranscriptSegmentViewModelTimestamp').textContent};
        },null,{timeout:5000});
        await page.mouse.click(item.x,item.y);
        const r=page.locator('#wordcue-root .panel');
        await r.locator('.save').first().click({timeout:8000});
        await r.locator('.saved').first().waitFor({timeout:3000});
        assert.equal(await r.locator('h2').innerText(),item.word);
        await r.getByText('生词本',{exact:true}).click({timeout:3000});
        await r.locator('.card summary').first().click({timeout:3000});
        assert.ok((await r.innerText()).includes(item.stamp));
        console.log('Live transcript pass',item.word,item.stamp);
        return;
      }
      await page.locator('#movie_player.ad-showing').waitFor({state:'hidden',timeout:70000}).catch(()=>{});
      await page.waitForTimeout(1500);
      console.log('Player',await page.locator('#movie_player').getAttribute('class'),'loaded', await page.locator('#wordcue-root').count());
      const cc=page.locator('.ytp-subtitles-button').first();
      await page.screenshot({path:__dirname+'/check.png',timeout:4000}).catch(()=>{});
      const play=page.locator('#movie_player .ytp-large-play-button:visible, #movie_player.paused-mode .ytp-play-button').first();
      if(await play.isVisible()) await play.click({force:true,timeout:1500}).catch(()=>{});
      await page.locator('#movie_player').hover({force:true,timeout:1500}).catch(()=>{});
      if(await cc.getAttribute('aria-pressed')!=='true') await cc.click({force:true,timeout:3000}).catch(()=>{});
      await page.locator('.ytp-caption-segment').first().waitFor({timeout:15000}).catch(()=>{});
      console.log(await cc.getAttribute('aria-pressed'),await page.locator('#movie_player video').first().evaluate(v=>[v.currentTime,v.paused,v.error?.message]));
      const line=page.locator('.ytp-caption-segment').first();
      console.log('LIVE:',id,await page.title(),(await page.locator('#movie_player').innerText()).slice(0,140),await line.count());
      if(await line.isVisible()) {
        await page.locator('#movie_player video').first().evaluate(v=>v.pause());
        await line.evaluate(e=>console.log(e.textContent));
        const coords=await line.evaluate(e=>{
          const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
          for(let n=w.nextNode();n;n=w.nextNode()){
            const m=n.data.match(/[A-Za-z]{2,}/);
            if(m){const r=document.createRange(); r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const rect=r.getBoundingClientRect(); return [rect.left+3,rect.y+rect.height/2];}
          }
        });
        await page.mouse.click(...coords);
        await page.locator('#wordcue-root .panel .save').first().waitFor({timeout:3500});
        console.log('Lookup:',await page.locator('#wordcue-root .panel').innerText({timeout:3000}));
        await page.screenshot({path:__dirname+'/live.png'});
        return;
      }
    } catch(e) { console.log(e.message.slice(0,200)); }
  }
  throw Error('No live captions could be verified');
}
(async()=>{
  if(process.argv.includes('--ext')){
    const ctx=await chromium.launchPersistentContext('',{...settings,executablePath:process.env.CHROME||chromium.executablePath(),args:['--disable-extensions-except='+extension,'--load-extension='+extension]});
    try {
      if(process.argv.includes('--live')) return await real(ctx);
      await flows(await ctx.newPage(),false);
    } finally {await ctx.close();}
    return;
  }
  const browser=await chromium.launch(settings);
  try {
    const context=await browser.newContext({viewport:settings.viewport});
    if(process.argv.includes('--live')) {
      await context.addInitScript('window.GM_listValues=()=>[];');
      return await real(context);
    }
    await demo(await context.newPage());
    await flows(await context.newPage(),true);
  } finally {await browser.close();}
})().catch(e=>{console.error(e.message.slice(0,1300),e.stack.slice(-400));process.exitCode=1;});
