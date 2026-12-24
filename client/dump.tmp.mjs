import { createServer } from 'vite'
import { proseWords, flowProblems } from './scripts/learn-budget.mjs'
const s=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error'})
for(const t of process.argv.slice(2)){const m=await s.ssrLoadModule(`/src/learn/content/dsa/${t}/index.ts`);const c=m.default??Object.values(m)[0]
for(const p of c.pages){const f=k=>p.blocks.find(b=>b.t===k);const y=f('why');if(!y)continue;const tot=p.blocks.reduce((n,b)=>n+proseWords(b),0)
console.log(`\n### ${t}/${p.id} [${tot}w]\nHOOK ${p.blocks[0].md}\nP ${y.problem}\nF ${y.first}\nH ${y.hurts}\nI ${y.idea}\n`+p.blocks.filter(b=>b.t==='steps').map(b=>'STEPS '+b.title+' :: '+b.items.map(i=>i.title+' — '+i.md).join(' / ')).join('\n')+'\nWORLD '+f('world').items.map(i=>i.place+': '+i.md).join(' / ')+'\nIDEA '+(f('idea')?.md??''))}}
await s.close();process.exit(0)
