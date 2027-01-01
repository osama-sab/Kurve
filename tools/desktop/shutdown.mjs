/* Windows ends with several projects open and a value still in a cell of each: all of them are there at the next start, and Kurve is
   gone at once. Windows' two messages are imitated, without a pause between them (native.mjs sends the real ones to one window). The
   windows share one store, so their last writes wait for each other; before Kurve waited for them, one value in twenty was lost.
   node tools/desktop/shutdown.mjs [rounds] */
import fs from "node:fs"; import path from "node:path";
import {start,check,done,wait,until,read,tmp,ROOT} from "./lib.mjs";
const N=+process.argv[2]||6, docs=tmp("kurve-docs"), data=tmp("kurve-data"), F=[1,2,3].map(i=>path.join(docs,`Sample ${i}.kurve`)); F.forEach(f=>fs.copyFileSync(path.join(ROOT,"tools/flows/fixtures/lived-in.kurve"),f));
const lost=[], errs=[]; let slowest=0, n=0, k=await start({data,docs});
for(let t=0;t<N;t++){ for(const f of F){ await k.main(({handOver},p)=>{ handOver([p]); },f); await wait(150); }
  await until(async()=>{ const L=k.app.windows(); if(L.length!==F.length) return false; for(const w of L) if(!await read(w,()=>!!P()&&!!P().file).catch(()=>false)) return false; return true; },20000,"the three projects"); await wait(400);
  const v=700000+t; for(const w of k.app.windows()){ await w.bringToFront(); await w.locator('#ws td[data-r="3"][data-ci="1"]').first().click(); await w.keyboard.type(String(v)); n++; }
  const t0=Date.now(), end=new Promise(r=>k.app.process().once("exit",()=>r(Date.now()-t0))); await k.main(({W})=>{ const L=[...W.values()]; L.forEach(w=>w.win.emit("query-session-end",{})); setTimeout(()=>L.forEach(w=>w.win.emit("session-end",{})),0); }).catch(()=>{}); slowest=Math.max(slowest,await Promise.race([end,wait(9000).then(()=>9000)])); await wait(300);
  errs.push(...k.errs); k=await start({data,docs}); const r=await read(k.win,async v=>{ const o=[]; for(const q of await hostKept()){ const p=await warmProj(q.id); if(p.cols.some(c=>c.data&&c.data.includes(v))) o.push(q.file.name); } return o; },v); for(const f of F) if(!r.includes(path.basename(f))) lost.push(`${path.basename(f)} in round ${t+1}`);
  await read(k.win,async()=>{ for(const q of await hostKept()) await hostDrop(q.id); hostDrawStart(); }); await wait(200); }
check(`${n} values left in their cells when Windows ended: every one is there at the next start`,!lost.length,lost); check("…and Kurve was gone well before the three seconds it may take",slowest<2500,`${slowest} ms`); check("no error in any window",!errs.length,errs.slice(0,3)); await k.close(); done();
