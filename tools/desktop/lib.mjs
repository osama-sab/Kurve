/* The real program driven by a test (DESKTOP_SPEC, "Tests"): Electron through Playwright, its cache in a new folder, the system's
   dialogs answered by the test. Needs desktop/node_modules (npm ci there) and, without a display, xvfb-run.
     const k=await start({args:[file]}), w=k.win;          // the first window, its page ready
     await k.answer("open",[path]);                       // what the next Open dialog gives; "save" a path, null a cancel
     await k.main((api,arg)=>…, arg);                      // in the main process, api = {W, prefs, recent, refused, …, electron}
   `check(name, ok, more)` and `done()` as the other tests have them. */
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import {createRequire} from "node:module"; import {execFileSync,spawnSync} from "node:child_process"; import {fileURLToPath} from "node:url";
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../.."), DESK=path.join(ROOT,"desktop"); const require=createRequire(import.meta.url), dreq=createRequire(path.join(DESK,"package.json"));
// Playwright: the one of desktop/ (npm ci brings it), else one of this computer.
export const pw=(()=>{ for(const f of [()=>dreq("playwright-core"),()=>require("playwright"),()=>require(path.join(execFileSync("npm",["root","-g"]).toString().trim(),"playwright"))]) try{ return f(); }catch(e){} console.log("Playwright is not installed: run npm ci in desktop/."); process.exit(1); })();
let bin=null; try{ bin=dreq("electron"); }catch(e){} if(!bin||!fs.existsSync(String(bin))){ console.log("The desktop program's packages are not installed: run npm ci and npx install-electron in desktop/."); process.exit(1); }
/* Chromium's sandbox does not run for an administrator, and it is part of what is tested: started as root (a container), the test
   starts itself again as nobody, and under a display of its own where there is none. */
{ const root=process.getuid&&process.getuid()===0, blind=process.platform==="linux"&&!process.env.DISPLAY;
  if((root||blind)&&!process.env.KURVE_AGAIN){ const home=fs.mkdtempSync(path.join(root?"/tmp":os.tmpdir(),"kurve-home-"));   /* root's own temporary folder can be closed to nobody */ let c=[process.execPath,...process.argv.slice(1)]; if(blind) c=["xvfb-run","-a","-s","-screen 0 1920x1080x24",...c]; if(root){ fs.chmodSync(home,0o777); c=["runuser","-u","nobody","--","env","HOME="+home,...c]; }
    const env=Object.assign({},process.env,{KURVE_AGAIN:"1",HOME:home,XDG_CONFIG_HOME:home,TMPDIR:home}); delete env.NODE_OPTIONS; const r=spawnSync(c[0],c.slice(1),{stdio:"inherit",env,cwd:"/"}); if(r.error) console.log(`${c[0]}: ${r.error.message}`); process.exit(r.status==null?1:r.status); } }
// A step that cannot be done ends the test with what it was, and the program with it: left running it would hold the test's output open.
const APPS=new Set(); for(const ev of ["uncaughtException","unhandledRejection"]) process.on(ev,e=>{ console.log("  FAIL "+String(e&&e.stack||e).replace(/\u001b\[\d+m/g,"").split("\n").slice(0,7).join("\n       ")); flag(String(e&&e.stack||e).slice(0,900)); APPS.forEach(a=>{ try{ slay(a.process()); }catch(x){} }); setTimeout(()=>process.exit(1),300); });
// On GitHub a check that fails is an annotation too, read beside the commit without opening the log.
export const flag=t=>{ if(process.env.GITHUB_ACTIONS) console.log(`::error title=${path.basename(process.argv[1])}::${String(t).replace(/%/g,"%25").replace(/\r/g,"%0D").replace(/\n/g,"%0A")}`); };
let n=0, bad=0; export const check=(name,ok,more)=>{ n++; if(!ok){ bad++; flag(name+(more===undefined?"":": "+(typeof more==="string"?more:JSON.stringify(more)))); } console.log(`${ok?"  ok  ":"  FAIL"} ${name}${ok||more===undefined?"":`: ${typeof more==="string"?more:JSON.stringify(more)}`}`); return !!ok; };
export const done=()=>{ console.log(`${n-bad} passed, ${bad} failed`); process.exit(bad?1:0); };
// As the disk spells it: Windows gives the temporary folder a short name (RUNNER~1), and Kurve names a file by its real path.
export const tmp=(nm="kurve")=>fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(),nm+"-")));
// A program this test started ended at once, with everything it started itself.
export const slay=p=>{ try{ if(process.platform==="win32") execFileSync("taskkill",["/PID",String(p.pid),"/T","/F"],{stdio:"ignore"}); else process.kill(-p.pid,"SIGKILL"); }catch(e){} };
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
export async function until(f,ms=15000,what=""){ const t=Date.now(); let v; for(;;){ try{ v=await f(); if(v) return v; }catch(e){ v=e; } if(Date.now()-t>ms) throw new Error(`waited ${ms/1000} s for ${what||f}: ${v instanceof Error?v.message:v}`); await wait(60); } }
export async function start(o={}){ const data=o.data||tmp("kurve-data"), docs=o.docs||tmp("kurve-docs"), exe=o.exe||bin;
  // No test asks GitHub for updates but the one that tests it.
  if(!o.updates&&!fs.existsSync(path.join(data,"program.json"))) fs.writeFileSync(path.join(data,"program.json"),JSON.stringify({updates:false,dirs:{project:docs,data:docs,export:docs}}));
  const app=await pw._electron.launch({executablePath:exe,chromiumSandbox:true,args:(o.exe?[]:[DESK]).concat(o.flags||[],o.args||[]),env:Object.assign({},process.env,{KURVE_DATA:data,ELECTRON_DISABLE_SECURITY_WARNINGS:"1"},o.env||{}),cwd:docs}).catch(e=>{ console.log("       the program did not start:\n"+String(e.message).replace(/\u001b\[\d+m/g,"").split(/\r?\n/).filter(Boolean).map(l=>"       "+l.slice(0,400)).join("\n")); throw e; });
  APPS.add(app); const k={app,data,docs,errs:[],says:[]}, seen=new Set(); const hook=w=>{ if(seen.has(w)) return; seen.add(w); w.setDefaultTimeout(8000); w.on("pageerror",e=>k.errs.push(String(e&&e.stack||e).slice(0,400))); w.on("console",m=>{ if(m.type()==="error") k.errs.push(m.text().slice(0,300)); }); }; app.on("window",hook); app.windows().forEach(hook);
  k.main=(f,a)=>app.evaluate((electron,{src,a})=>{ const g=(0,eval)("("+src+")"); return g(Object.assign({electron},global.kurveTest),a); },{src:f.toString(),a});
  // The dialogs: answers queued per kind, every question kept in `asked`; one with no answer is a cancel, and noted. `real` leaves the system its own.
  if(!o.real) await k.main(({electron})=>{ const d=electron.dialog, q=global.kurveDlg={open:[],save:[],box:[],asked:[]}; d.showOpenDialog=async(w,o)=>{ q.asked.push({kind:"open",title:o.title,at:o.defaultPath,filters:o.filters}); const a=q.open.shift(); return a?{canceled:false,filePaths:[].concat(a)}:{canceled:true,filePaths:[]}; };
    d.showSaveDialog=async(w,o)=>{ q.asked.push({kind:"save",title:o.title,at:o.defaultPath,filters:o.filters}); const a=q.save.shift(); return a?{canceled:false,filePath:a===true?o.defaultPath:a}:{canceled:true}; }; d.showMessageBox=async(w,o)=>{ q.asked.push({kind:"box",message:o.message,detail:o.detail}); return {response:q.box.length?q.box.shift():o.cancelId||0}; }; });
  k.answer=(kind,a)=>app.evaluate((_,{kind,a})=>{ global.kurveDlg[kind].push(a); },{kind,a}); k.asked=()=>app.evaluate(()=>global.kurveDlg.asked.splice(0));
  k.ready=w=>w.waitForFunction(()=>{ try{ return !!document.querySelector("#status")&&typeof S!=="undefined"&&!!S.store&&(!!P()||typeof hostStartShown==="function"&&hostStartShown()&&!document.querySelector("#startPage [aria-busy]")); }catch(e){ return false; } },null,{timeout:25000});
  // The program itself ended in the middle of whatever it does, as by a crash. app.process() will not do: on Windows that is the command line Playwright starts it through, and the program lives on.
  k.crash=async()=>{ const pid=await app.evaluate(()=>process.pid), p=app.process(), e=new Promise(r=>{ if(p.exitCode!=null||p.signalCode) r(); else p.once("exit",r); }); process.kill(pid,"SIGKILL"); await e; };
  k.win=await app.firstWindow(); await k.ready(k.win).catch(e=>k.errs.push("not ready: "+e.message.split("\n")[0]));
  // The window that opens while f runs.
  k.opened=async f=>{ const p=app.waitForEvent("window",{timeout:20000}); await f(); const w=await p; hook(w); await k.ready(w).catch(e=>k.errs.push("not ready: "+e.message.split("\n")[0])); return w; };
  k.close=async()=>{ try{ await Promise.race([k.main(({leave})=>leave()).catch(()=>{}),wait(3000)]); await app.close(); }catch(e){} };
  return k; }
export const menu=async(w,...names)=>{ await w.click(`.menubar [data-menu="${names[0].toLowerCase()==="analyze"?"analyze":names[0].toLowerCase()==="export"?"publish":names[0].toLowerCase()}"]`); for(let i=1;i<names.length;i++){ const it=w.locator(".menu").last().locator('[role^="menuitem"]').filter({hasText:names[i]}).first(); if(i<names.length-1){ await it.hover(); await w.waitForTimeout(260); } else await it.click(); } };
export const read=(w,f,a)=>w.evaluate(f,a);
