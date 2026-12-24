import { createServer } from 'vite'
const root=process.cwd()
const s = await createServer({ root, configFile: root+'/vite.config.ts', server:{middlewareMode:true,hmr:false}, appType:'custom', logLevel:'error'})
for(const c of 'linked-lists stacks queues design binary-trees bst heaps tries segment-trees'.split(' ')){
 const {scenes}=await s.ssrLoadModule(`/src/learn/content/dsa/${c}/scenes.ts`)
 for(const a of scenes){
  const parse=o=>Object.fromEntries(a.inputs.map(f=>[f.name,f.type==='array'?String(o[f.name]??f.default).split(/[\s,]+/).map(Number):f.type==='number'?Number(o[f.name]??f.default):(o[f.name]??f.default)]))
  const tags=new Set([...a.code.pseudo.matchAll(/@(\w+)/g)].map(m=>m[1])); const used=new Set()
  try{ const fr=a.run(parse({})); console.log(`\n# ${a.id} (${fr.length})`)
   fr.forEach(f=>{used.add(f.step);const v=(f.structures??f.state??[]).find?.(x=>x.kind==='vars');console.log(`${f.step}| ${f.note}${v?' '+JSON.stringify(v.vars):''}`)})
   for(let i=0;i<200&&a.random;i++) a.run(parse(a.random())).forEach(f=>used.add(f.step))
  }catch(e){console.log('!!',a.id,e.message)}
  const bad=[...used].filter(x=>!tags.has(x)); if(bad.length)console.log('!! missing tag',a.id,bad)
  const un=[...tags].filter(x=>!used.has(x)); if(un.length)console.log('?? unused',a.id,un)
 }}
await s.close()
