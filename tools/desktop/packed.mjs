/* The program as people get it, packed (desktop/dist.mjs): a file opened from the command line, changed, the program killed, started
   again, the change found, saved with Ctrl+S; the portable build keeping its cache beside itself; nothing of the tests' own in it.
     node tools/desktop/packed.mjs [the program: desktop/dist/linux-unpacked/kurve]
   Its switches for developers are off (Electron's fuses), so it is driven through Chromium's own port. */
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import net from "node:net"; import {spawn,execFileSync} from "node:child_process"; import {createRequire} from "node:module"; import {check,done,wait,until,read,tmp,ROOT} from "./lib.mjs";
const require=createRequire(import.meta.url); let pw; try{ pw=require("playwright"); }catch(e){ pw=require(path.join(execFileSync("npm",["root","-g"]).toString().trim(),"playwright")); }
const exe=path.resolve(process.argv[2]||path.join(ROOT,"desktop/dist/linux-unpacked/kurve")); if(!fs.existsSync(exe)){ console.log(`There is no ${exe}: node desktop/dist.mjs linux makes it.`); process.exit(1); }
const port=()=>new Promise(r=>{ const s=net.createServer().listen(0,"127.0.0.1",()=>{ const p=s.address().port; s.close(()=>r(p)); }); });
async function run(bin,args,env){ const p=await port(), pr=spawn(bin,["--remote-debugging-port="+p,...args],{env:Object.assign({},process.env,env),stdio:["ignore","pipe","pipe"],detached:true}); let say=""; pr.stdout.on("data",d=>say+=d); pr.stderr.on("data",d=>say+=d); pr.on("error",e=>say+=e.message);
  const b=await until(()=>pw.chromium.connectOverCDP("http://127.0.0.1:"+p),20000,"the program's port: "+say.slice(-300)), w=await until(()=>b.contexts()[0].pages().find(q=>q.url().startsWith("kurve://"))); w.setDefaultTimeout(8000); const errs=[]; w.on("pageerror",e=>errs.push(String(e)));
  await until(()=>read(w,()=>!!S.store&&(!!P()||hostStartShown()))); return {w,b,errs,kill:async()=>{ try{ process.kill(-pr.pid,"SIGKILL"); }catch(e){} await wait(500); }}; }
const data=tmp("kurve-data"), docs=tmp("kurve-docs"), f=path.join(docs,"NV week 3.kurve"); fs.copyFileSync(path.join(ROOT,"tools/flows/fixtures/lived-in.kurve"),f); fs.writeFileSync(path.join(data,"program.json"),JSON.stringify({updates:false}));
console.log("The packed program");
let k=await run(exe,[f],{KURVE_DATA:data}), w=k.w; await until(()=>read(w,()=>!!P())); await wait(1500);
check("a file given to it opens, named after the file",await read(w,()=>projName(P()))==="NV week 3");
check("its version is its own, no test door in it",await read(w,()=>HOST.info.version)===JSON.parse(fs.readFileSync(path.join(ROOT,"desktop/package.json"),"utf8")).version&&await read(w,()=>typeof require==="undefined"&&typeof process==="undefined"));
check("the fonts are there without a network",await read(w,async()=>{ await document.fonts.load("16px 'IBM Plex Sans'"); return document.fonts.check("16px 'IBM Plex Sans'")&&[...document.fonts].some(q=>/Plex Sans/.test(q.family)&&q.status==="loaded"); }));
await w.locator('#ws td[data-r="2"][data-ci="1"]').first().click(); await w.keyboard.type("4242"); await w.keyboard.press("Enter"); await until(()=>read(w,()=>!!P().unsaved)); await wait(1200); await k.kill();
k=await run(exe,[],{KURVE_DATA:data}); w=k.w; await until(()=>read(w,()=>document.querySelectorAll(".sp-un").length===1)); check("killed and started again, the work is on the start page",true); await w.locator(".sp-un .sp-main").click(); await until(()=>read(w,()=>!!P())); await wait(1000);
check("…with the value typed",/4242/.test(await w.locator('#ws td[data-r="2"][data-ci="1"]').first().innerText())); const old=fs.statSync(f).mtimeMs; await w.keyboard.press("Control+s"); await until(()=>read(w,()=>!P().unsaved)); await wait(300);
check("Ctrl+S writes the file",fs.statSync(f).mtimeMs>old&&JSON.parse(zlib.gunzipSync(fs.readFileSync(f))).format==="kurve-project"); check("no errors",!k.errs.length,k.errs); await k.kill();
// The portable build: the same program with a file named `portable` beside it, in a folder of the user's.
const po=path.join(tmp("kurve-portable"),"Kurve"); execFileSync("cp",["-r",path.dirname(exe),po]); fs.writeFileSync(path.join(po,"portable"),""); k=await run(path.join(po,path.basename(exe)),[f],{KURVE_DATA:""}); await until(()=>read(k.w,()=>!!P())); await wait(800);
check("the portable build keeps its cache in its own folder",fs.existsSync(path.join(po,"Kurve data"))&&fs.readdirSync(path.join(po,"Kurve data")).length>2,fs.readdirSync(po).slice(0,40)); await k.kill(); fs.rmSync(path.dirname(po),{recursive:true,force:true});
done();
