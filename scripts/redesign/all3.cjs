const { chromium } = require('playwright');
const B='http://localhost:3100';
const routes=[...['/','/auth','/welcome','/hub','/explore','/courses','/courses?view=list','/courses/dsa','/courses/dsa/arrays','/courses/os','/courses/os/process-states','/courses/engineering','/engineering','/engineering/02-01-refresh-warning','/engineering-studio','/engineering-design','/engineering-gallery','/learn/languages','/learn/ai-courses','/gate','/gate/pyqs','/gate/practice','/gate/tests','/gate/cbt','/gate/review','/gate/report','/gate/syllabus','/gate/planner','/gate/notebook','/gate/lessons','/gate/leaderboard','/gate/daily','/gate/analytics','/problems','/problems/sets','/solve/learn/arr-c-sum','/submissions','/contests','/contests/new','/workshop','/achievements','/analytics','/bookmarks','/social','/social?tab=messages','/live','/LIVEROOM','/profile','/settings','/theme','/teacher','/admin','/ai-lab','/motion-lab','/viz-lab','/notfound-xyz'],...['/auth?mode=signup','/auth?mode=forgot','/reset/abc123','/admin?section=overview','/admin?section=users','/admin?section=staff','/admin?section=moderation','/admin?section=sources','/admin?section=authored','/admin?section=announcements','/admin?section=site','/admin?section=sitemap','/admin?section=live','/admin?section=runners','/admin?section=ai','/admin?section=voice','/admin?section=system','/admin?section=audit','/settings?tab=platform','/settings?tab=prefs','/settings?tab=danger','/social?tab=notifications','/social?tab=friends','/social?tab=rooms','/social?tab=leaderboard','/gate/cbt/cse-2026-1','/courses/os?view=questions','/courses/os?view=ranks','/courses?view=ranks','/u/vowner','/problems/sets?tab=series','/gate/notes/os','/learn/languages/pl-loops']].filter(u=>u!=='/LIVEROOM');
(async()=>{ const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 const plan=process.argv[2]==='cbt'?[['dark','d',1440,900],['dark','p',390,844],['light','l',1440,900]]:[['light','l',1440,900]];
 for (const [mode,tag,vw,vh] of plan){
 const ctx=await b.newContext({viewport:{width:vw,height:vh},permissions:['camera','microphone']});
 await ctx.addInitScript(m=>{try{localStorage.setItem('nexora:appearance',m)}catch{}},mode);
 await ctx.request.post(B+'/api/user/login',{data:{username:'vowner',password:'secret123'}});
 await ctx.request.post(B+'/api/settings',{data:{ui_look:JSON.stringify({appearance:mode})}});
 const p=await ctx.newPage();
 const list=process.argv[2]==='cbt'?['/gate/cbt/cse-2026-1']:routes;
 for (const u of list){ const auth=u==='/'||u.startsWith('/auth')||u.startsWith('/reset');
  const pg= auth? await (await b.newContext({viewport:{width:vw,height:vh},colorScheme:mode})).newPage():p;
  if(auth) await pg.context().addInitScript(m=>{try{localStorage.setItem('nexora:appearance',m)}catch{}},mode);
  try{await pg.goto(B+u,{waitUntil:'networkidle',timeout:30000});await pg.waitForTimeout(2500);
   await pg.screenshot({path:`all/${tag}${u.replace(/[\/?=]/g,'_')}.png`});process.stdout.write('.')}catch(e){console.log('fail',u)}}
 await ctx.request.post(B+'/api/settings',{data:{ui_look:JSON.stringify({appearance:'dark'})}});
 await ctx.close();}
 await b.close();console.log('done')})();
