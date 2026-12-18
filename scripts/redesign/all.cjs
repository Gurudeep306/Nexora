const { chromium } = require('playwright');
const B='http://localhost:3100';
const routes=['/','/auth','/welcome','/hub','/explore','/courses','/courses?view=list','/courses/dsa','/courses/dsa/arrays','/courses/os','/courses/os/process-states','/courses/engineering','/engineering','/engineering/02-01-refresh-warning','/engineering-studio','/engineering-design','/engineering-gallery','/learn/languages','/learn/ai-courses','/gate','/gate/pyqs','/gate/practice','/gate/tests','/gate/cbt','/gate/review','/gate/report','/gate/syllabus','/gate/planner','/gate/notebook','/gate/lessons','/gate/leaderboard','/gate/daily','/gate/analytics','/problems','/problems/sets','/solve/learn/arr-c-sum','/submissions','/contests','/contests/new','/workshop','/achievements','/analytics','/bookmarks','/social','/social?tab=messages','/live','/LIVEROOM','/profile','/settings','/theme','/teacher','/admin','/ai-lab','/motion-lab','/viz-lab','/notfound-xyz'];
(async()=>{
 const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 for (const [mode,vw,vh,tag] of [['dark',1440,900,'d'],['light',1440,900,'l'],['dark',390,844,'p']]){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},permissions:['camera','microphone']});
  await ctx.addInitScript(m=>{try{localStorage.setItem('nexora:appearance',m)}catch{}},mode);
  await ctx.request.post(B+'/api/user/login',{data:{username:'vowner',password:'secret123'}});
  let room=null; try{const r=await ctx.request.post(B+'/api/live/rooms',{data:{title:'Study room',kind:'room'}});const j=await r.json();room=j.code||j.room?.code;}catch{}
  const p=await ctx.newPage();
  for (let u of routes){ if(u==='/LIVEROOM'){ if(!room) continue; u='/live/'+room;}
   try{await p.goto(B+u,{waitUntil:'networkidle',timeout:30000});await p.waitForTimeout(2500);
    if(u.startsWith('/live/')){ const btn=p.getByRole('button',{name:/join|start|enter/i}).first(); if(await btn.count()){await btn.click().catch(()=>{});await p.waitForTimeout(4000);} }
    await p.screenshot({path:`all/${tag}${u.replace(/[\/?=]/g,'_')}.png`});process.stdout.write('.')}catch(e){console.log('\nfail',tag,u,e.message.slice(0,60))}}
  await ctx.close();}
 await b.close();console.log('\ndone')})();
