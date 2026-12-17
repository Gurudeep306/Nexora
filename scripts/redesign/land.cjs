const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for (const [mode,tag,vw,vh] of [['dark','d',1440,900],['light','l',1440,900],['dark','p',390,844],['light','pl',390,844]]){
 const ctx=await b.newContext({viewport:{width:vw,height:vh}});
 await ctx.addInitScript(m=>{try{localStorage.setItem('nexora:appearance',m)}catch{}},mode);
 const p=await ctx.newPage();
 for (const u of ['/','/auth','/auth?mode=signup','/auth?mode=forgot','/reset/abc','/nope']){
  await p.goto('http://localhost:3100'+u,{waitUntil:'networkidle'});await p.waitForTimeout(2500);
  await p.screenshot({path:`all/out_${tag}${u.replace(/[\/?=]/g,'_')}.png`,fullPage:u==='/'});}
 await ctx.close();}
await b.close();console.log('ok')})();
