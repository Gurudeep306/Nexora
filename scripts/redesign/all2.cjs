const { chromium } = require('playwright');
const B='http://localhost:3100';
const routes=['/auth?mode=signup','/auth?mode=forgot','/reset/abc123','/admin?section=overview','/admin?section=users','/admin?section=staff','/admin?section=moderation','/admin?section=sources','/admin?section=authored','/admin?section=announcements','/admin?section=site','/admin?section=sitemap','/admin?section=live','/admin?section=runners','/admin?section=ai','/admin?section=voice','/admin?section=system','/admin?section=audit','/settings?tab=platform','/settings?tab=prefs','/settings?tab=danger','/social?tab=notifications','/social?tab=friends','/social?tab=rooms','/social?tab=leaderboard','/gate/cbt/cse-2024','/courses/os?view=questions','/courses/os?view=ranks','/courses?view=ranks','/u/vowner','/problems/sets?tab=series','/gate/notes/os','/learn/languages/pl-loops'];
(async()=>{
 const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 for (const [mode,vw,vh,tag] of [['dark',1440,900,'d'],['light',1440,900,'l'],['dark',390,844,'p']]){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},permissions:['camera','microphone']});
  await ctx.addInitScript(m=>{try{localStorage.setItem('nexora:appearance',m)}catch{}},mode);
  await ctx.request.post(B+'/api/user/login',{data:{username:'vowner',password:'secret123'}});
  const p=await ctx.newPage();
  for (const u of routes){ const auth=u.startsWith('/auth')||u.startsWith('/reset');
   const pg= auth? await (await b.newContext({viewport:{width:vw,height:vh}})).newPage() : p;
   if(auth) await pg.context().addInitScript(m=>{try{localStorage.setItem('nexora:appearance',m)}catch{}},mode);
   try{await pg.goto(B+u,{waitUntil:'networkidle',timeout:30000});await pg.waitForTimeout(2500);
    await pg.screenshot({path:`all/${tag}${u.replace(/[\/?=]/g,'_')}.png`});process.stdout.write('.')}catch(e){console.log('\nfail',tag,u,e.message.slice(0,60))}}
  try{ const r=await ctx.request.post(B+'/api/live/rooms',{data:{kind:'lecture',title:'Live lecture'}}); const code=(await r.json()).room.code;
   for (const u of ['/live/'+code,'/live/'+code+'?teach=1']){ await p.goto(B+u,{waitUntil:'networkidle',timeout:30000}); await p.waitForTimeout(3000);
     const btn=p.getByRole('button',{name:/join|start|enter|go live|teach/i}).first(); if(await btn.count()){await btn.click().catch(()=>{});await p.waitForTimeout(4000);}
     await p.screenshot({path:`all/${tag}_lecture${u.includes('teach')?'_teach':''}.png`}); }
   const d=await (await ctx.request.post(B+'/api/live/rooms/'+code+'/device',{data:{}})).json();
   const tp=await (await b.newContext({viewport:{width:tag==='p'?820:1180,height:tag==='p'?1180:820},hasTouch:true})).newPage();
   await tp.context().addInitScript(m=>{try{localStorage.setItem('nexora:appearance',m)}catch{}},mode);
   await tp.goto(B+d.path,{waitUntil:'networkidle',timeout:30000}); await tp.waitForTimeout(4000); await tp.screenshot({path:`all/${tag}_tablet_board.png`}); process.stdout.write('L');
  }catch(e){console.log('\nlecture fail',e.message.slice(0,80))}
  // overlays on hub
  try{await p.goto(B+'/hub',{waitUntil:'networkidle'});await p.waitForTimeout(1500);await p.keyboard.press('Control+k');await p.waitForTimeout(1200);await p.screenshot({path:`all/${tag}_overlay_palette.png`});await p.keyboard.press('Escape');
   const ai=p.getByRole('button',{name:/ask|ai|guru/i}).last(); if(await ai.count()){await ai.click().catch(()=>{});await p.waitForTimeout(1500);await p.screenshot({path:`all/${tag}_overlay_ai.png`});}}catch(e){}
  await ctx.close();}
 await b.close();console.log('\ndone')})();
