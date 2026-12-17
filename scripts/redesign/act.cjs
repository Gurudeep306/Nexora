const { chromium } = require('playwright');
const B='http://localhost:3100';
(async()=>{const b=await chromium.launch();
for (const [mode,tag,vw,vh] of [['dark','d',1440,900],['light','l',1440,900],['dark','p',390,844]]){
 const ctx=await b.newContext({viewport:{width:vw,height:vh}});
 await ctx.addInitScript(m=>{try{localStorage.setItem('nexora:appearance',m)}catch{}},mode);
 await ctx.request.post(B+'/api/user/login',{data:{username:'vowner',password:'secret123'}});
 await ctx.request.post(B+'/api/settings',{data:{ui_look:JSON.stringify({appearance:mode})}});
 const p=await ctx.newPage(); const shot=n=>p.screenshot({path:`all/${tag}_act_${n}.png`}).catch(()=>{});
 try{await p.goto(B+'/gate/cbt/cse-2026-1',{waitUntil:'networkidle'});await p.waitForTimeout(1500);
  await p.locator('input[type=checkbox]').first().check().catch(()=>{});
  await p.getByRole('button',{name:/proceed|start|begin|ready/i}).first().click().catch(()=>{});await p.waitForTimeout(3000);await shot('cbt_question');
  await p.locator('label, [role=radio]').nth(1).click().catch(()=>{});await p.getByRole('button',{name:/mark for review/i}).first().click().catch(()=>{});await p.waitForTimeout(1500);await shot('cbt_marked');
  await p.getByRole('button',{name:/calculator/i}).first().click().catch(()=>{});await p.waitForTimeout(1200);await shot('cbt_calculator');
  await p.keyboard.press('Escape');await p.getByRole('button',{name:/^submit/i}).first().click().catch(()=>{});await p.waitForTimeout(1500);await shot('cbt_submit');
 }catch(e){console.log('cbt',e.message.slice(0,80))}
 try{await p.goto(B+'/solve/learn/arr-c-sum',{waitUntil:'networkidle'});await p.waitForTimeout(3000);
  await p.getByRole('button',{name:/^run/i}).first().click().catch(()=>{});await p.waitForTimeout(6000);await shot('solve_run');
  await p.getByRole('tab',{name:/dry run/i}).first().click().catch(()=>p.getByRole('button',{name:/dry run/i}).first().click().catch(()=>{}));await p.waitForTimeout(3000);await shot('solve_dryrun');
 }catch(e){console.log('solve',e.message.slice(0,80))}
 try{await p.goto(B+'/gate/practice',{waitUntil:'networkidle'});await p.waitForTimeout(2500);await shot('practice');
  await p.locator('label, [role=radio]').first().click().catch(()=>{});await p.getByRole('button',{name:/check|submit|answer/i}).first().click().catch(()=>{});await p.waitForTimeout(2500);await shot('practice_answered');
  await p.mouse.wheel(0,900);await p.waitForTimeout(1200);await shot('practice_solution');
 }catch(e){console.log('practice',e.message.slice(0,80))}
 try{await p.goto(B+'/courses/dsa/arrays',{waitUntil:'networkidle'});await p.waitForTimeout(2500);await p.mouse.wheel(0,1400);await p.waitForTimeout(1500);await shot('dsa_animation');}catch(e){}
 await ctx.request.post(B+'/api/settings',{data:{ui_look:JSON.stringify({appearance:'dark'})}});
 await ctx.close();}
await b.close();console.log('done')})();
