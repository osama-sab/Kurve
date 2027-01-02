/* Kurve as a program (ux/spec/DESKTOP_SPEC.md, "D.1 to D.4 worked out"): kurve.html in windows of its own, a project a window,
   and what a page cannot do by itself: the system's file dialogs, files written where they came from, the recent list.
   The page is sandboxed and reaches none of this but through preload.cjs, whose every call ends in `calls` below. A path is taken
   from the page only when the person has chosen it before (a dialog, a double-click, a drop): `known`. */
"use strict";
const {app,BrowserWindow,dialog,ipcMain,protocol,session,shell,Menu,nativeTheme,screen}=require("electron");
const fs=require("node:fs"), path=require("node:path"), crypto=require("node:crypto");
const F=require("./files.js"), Updates=require("./updates.js");

const ORIGIN="kurve://app", PAGE=ORIGIN+"/kurve.html", MAXPROJ=1.5e9, MAXDATA=1e9, BAR=40;
const isMac=process.platform==="darwin", exeDir=path.dirname(process.env.APPIMAGE||process.execPath);
app.setName("Kurve");

/* ---- Where it keeps things ------------------------------------------------------------------
   The program's folder in the person's profile; a portable build (a file named `portable` beside the program) keeps it beside
   itself where it may write there. KURVE_DATA names another place (an institute's, or a test's). */
let portable=false;
/* A loop run without a window (DESKTOP_SPEC D.13), for a script or a measurement program: Kurve --loop NV.kurveloop --out FOLDER FILES…
   It shares nothing with a Kurve that is open: a folder of its own for the moment, no place in the one program, no window seen. */
const JOB=(()=>{ const a=process.argv.slice(process.defaultApp?2:1), i=a.indexOf("--loop"); if(i<0) return null; const j={loop:a[i+1]||"",out:"",replace:false,files:[],bad:[]}; for(let k=0;k<a.length;k++){ const x=a[k]; if(x==="--loop") k++; else if(x==="--out") j.out=a[++k]||""; else if(x==="--replace") j.replace=true; else if(k<i&&x.startsWith("-")) continue; else if(/^--(remote-debugging|force-device|no-sandbox|disable-|enable-|user-data)/.test(x)) continue; else if(x.startsWith("--")) j.bad.push(x); else j.files.push(x); } return j; })();
(()=>{ if(JOB){ const top=path.join(require("node:os").tmpdir(),"Kurve loops"); try{ for(const n of fs.readdirSync(top)){ let runs=true; try{ process.kill(parseInt(n,10),0); }catch(e){ runs=e.code==="EPERM"; } if(!runs) try{ fs.rmSync(path.join(top,n),{recursive:true,force:true}); }catch(e){} } }catch(e){} /* those of runs that have ended */ const d=path.join(top,process.pid+"-"+Date.now().toString(36)); fs.mkdirSync(d,{recursive:true}); app.setPath("userData",d); return; }
  let d=process.env.KURVE_DATA||null;
  if(!d&&fs.existsSync(path.join(exeDir,"portable"))){ const q=path.join(exeDir,"Kurve data"); try{ fs.mkdirSync(q,{recursive:true}); const t=path.join(q,".write"); fs.writeFileSync(t,""); fs.rmSync(t); d=q; portable=true; }catch(e){} }
  if(d){ fs.mkdirSync(d,{recursive:true}); app.setPath("userData",path.resolve(d)); } })();
const DATA=app.getPath("userData"), PREV=path.join(DATA,"Previous saves"), at=n=>path.join(DATA,n);
function readJson(f,or){ try{ const j=JSON.parse(fs.readFileSync(f,"utf8")); return j&&typeof j==="object"?j:or; }catch(e){ return or; } }
function writeJson(f,o){ try{ fs.mkdirSync(DATA,{recursive:true}); fs.writeFileSync(f+".new",JSON.stringify(o)); fs.renameSync(f+".new",f); }catch(e){} }
// What goes wrong in the program itself: written down (errors.log, the last of it), shown among the page's errors, and the program goes on. Before there is a window it is said and the program ends.
let seen=0;   // windows opened so far
function wrong(e){ const t=String(e&&e.stack||e).slice(0,2000), f=at("errors.log"); try{ fs.mkdirSync(DATA,{recursive:true}); let was=""; try{ was=fs.readFileSync(f,"utf8").slice(-60000); }catch(x){} fs.writeFileSync(f,was+new Date().toISOString()+"  "+t+"\n"); }catch(x){}
  if(JOB){ tell("The program: "+t.split("\n")[0]); app.exit(1); return; }
  if(seen) try{ tellAll("wrong",t.split("\n").slice(0,3).join(" ").slice(0,400)); }catch(x){} else { try{ dialog.showErrorBox("Kurve could not start",t.split("\n")[0]+"\n\nWritten down in "+f); }catch(x){} app.exit(1); } }
process.on("uncaughtException",wrong); process.on("unhandledRejection",wrong);
// Which build this is, as prepare.mjs wrote it: {commit, at}.
const BUILD=readJson(path.join(__dirname,"app","build.json"),{});
// {dirs: where each kind of file was last taken from or put, bounds: the last window's place, zoom, updates: false when switched off}
const prefs=Object.assign({dirs:{},bounds:null,zoom:1},readJson(at("program.json"),{})); if(!prefs.dirs||typeof prefs.dirs!=="object") prefs.dirs={};
const keepPrefs=()=>writeJson(at("program.json"),prefs);

/* ---- No network (decision 4) ----------------------------------------------------------------
   Chromium's own errands are switched off, a spelling dictionary's among them, and every address the page asks for is answered
   here: the fonts' from the program's files, any other refused and counted (`refused`, for the test). */
for(const s of ["disable-background-networking","disable-component-update","disable-domain-reliability","disable-sync","no-pings","disable-breakpad"]) app.commandLine.appendSwitch(s);
app.commandLine.appendSwitch("disable-features","OptimizationHints,MediaRouter,AutofillServerCommunication,CertificateTransparencyComponentUpdater,Translate,InterestFeedContentSuggestions");
app.commandLine.appendSwitch("force-webrtc-ip-handling-policy","disable_non_proxied_udp");
app.enableSandbox();
protocol.registerSchemesAsPrivileged([{scheme:"kurve",privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true,codeCache:true}}]);
const refused=[]; const refuse=u=>{ refused.push(String(u).slice(0,300)); if(refused.length>200) refused.shift(); };
const appDir=path.join(__dirname,"app"); let fonts=null, page=null;
const FONT_HOSTS=["fonts.googleapis.com","fonts.gstatic.com","cdn.jsdelivr.net"];
function servePage(){ if(!page) page=fs.readFileSync(path.join(appDir,"kurve.html"),"utf8");
  // Only scripts that came with the page run: each start has a word of its own that markup from a file cannot know.
  const nonce=crypto.randomBytes(18).toString("base64"), html=page.replace(/<script>/g,`<script nonce="${nonce}">`);
  const csp=["default-src 'none'",`script-src 'nonce-${nonce}'`,"worker-src blob:","style-src 'unsafe-inline' https://fonts.googleapis.com","font-src data: https://fonts.gstatic.com","img-src data: blob:","media-src 'none'",
    `connect-src data: blob: ${FONT_HOSTS.map(h=>"https://"+h).join(" ")}`,"object-src 'none'","frame-src 'none'","base-uri 'none'","form-action 'none'"].join("; ");
  return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","content-security-policy":csp,"cache-control":"no-store","x-content-type-options":"nosniff"}}); }
function serve(){
  const no=(s,t)=>new Response(t||"",{status:s||404,headers:{"content-type":"text/plain"}});
  protocol.handle("kurve",q=>{ const u=new URL(q.url); return u.host==="app"&&u.pathname==="/kurve.html"?servePage():no(404); });
  protocol.handle("https",q=>{ if(q.method==="GET"){ if(!fonts) fonts=require("./fonts.js")(path.join(appDir,"fonts")); const r=fonts(q.url); if(r) return new Response(r.body,{status:r.status,headers:{"content-type":r.type,"access-control-allow-origin":"*"}}); } refuse(q.url); return no(403,"Kurve asks nothing of the network."); });
  protocol.handle("http",q=>{ refuse(q.url); return no(403); });
  const ses=session.defaultSession; ses.setSpellCheckerEnabled(false); try{ ses.setSpellCheckerDictionaryDownloadURL(ORIGIN+"/none/"); }catch(e){}
  ses.webRequest.onBeforeRequest((d,cb)=>{ let u=null; try{ u=new URL(d.url); }catch(e){} const okay=!!u&&(["kurve:","blob:","data:","about:","devtools:","chrome-extension:"].includes(u.protocol)||u.protocol==="https:"&&FONT_HOSTS.includes(u.hostname)); if(!okay) refuse(d.url); cb({cancel:!okay}); });
  // What a page may ask the system for: the clipboard, this computer's fonts and displays, storage that is not cleared. Nothing else.
  const MAY=new Set(["clipboard-read","clipboard-sanitized-write","window-management","local-fonts","fullscreen","persistent-storage","storage-access"]), ours=w=>!!w&&String(w.getURL()).startsWith(ORIGIN);
  ses.setPermissionRequestHandler((w,p,cb)=>cb(MAY.has(p)&&ours(w))); ses.setPermissionCheckHandler((w,p,o)=>MAY.has(p)&&(o===ORIGIN||o===ORIGIN+"/"||ours(w))); ses.setDevicePermissionHandler(()=>false);
  // A download the page starts by itself is saved by the system's dialog, where exports go.
  ses.on("will-download",(e,item)=>{ item.setSaveDialogOptions({defaultPath:path.join(dirFor("export"),item.getFilename())}); }); }

/* ---- Files a person has chosen --------------------------------------------------------------- */
const known=new Set(readJson(at("known.json"),{k:[]}).k||[]), recent=new F.Recent(at("recent.json"));
function know(p){ const k=F.keyOf(p); if(known.has(k)) return; known.add(k); writeJson(at("known.json"),{k:[...known].slice(-5000)}); }
const isKnown=p=>typeof p==="string"&&path.isAbsolute(p)&&known.has(F.keyOf(p));
recent.list.forEach(q=>know(q.path));
function dirFor(kind){ const d=prefs.dirs[kind]; try{ if(d&&fs.statSync(d).isDirectory()) return d; }catch(e){} try{ return app.getPath("documents"); }catch(e){ return app.getPath("home"); } }
function keepDir(kind,p,isDir){ prefs.dirs[kind]=isDir?p:path.dirname(p); keepPrefs(); }
const isProj=p=>/\.kurve$/i.test(p), isLoop=p=>/\.(kurveloop|kurverun)$/i.test(p);

/* ---- Windows ----------------------------------------------------------------------------------
   One a project. W: webContents id -> {id, win, start (what it is for, taken once by the page), st (what the page says of itself:
   {pid, name, unsaved, free, holds}), path (its project's file), out (folders chosen to write into), asked, sure}. */
const W=new Map(); let quitting=null, seq=0, lastFocus=null;
const winOf=e=>W.get(e.sender.id)||null, send=(w,ev,a)=>{ if(w&&!w.win.isDestroyed()) w.win.webContents.send("kurve:event",ev,a); };
const list=()=>[...W.values()].filter(w=>!w.loop).map(w=>({id:w.id,pid:w.st.pid||null,name:w.st.name||"",unsaved:!!w.st.unsaved,free:!!w.st.free,path:w.path||"",here:false}));
const tellAll=(ev,a)=>W.forEach(w=>send(w,ev,a)), tellWindows=()=>W.forEach(w=>send(w,"windows",list().map(q=>Object.assign(q,{here:q.id===w.id})))), tellRecent=()=>tellAll("recent",recent.list);
function front(){ const f=BrowserWindow.getFocusedWindow(), w=f&&[...W.values()].find(q=>q.win===f); return w||lastFocus&&W.get(lastFocus)||[...W.values()].pop()||null; }
function show(w){ if(w.win.isMinimized()) w.win.restore(); w.win.show(); w.win.focus(); }
function bounds(){ const b=prefs.bounds, d={width:1440,height:920}; let r=d; if(b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.width>=640&&b.height>=480) r={x:b.x,y:b.y,width:b.width,height:b.height};
  const f=front(); if(f&&!f.win.isDestroyed()&&!f.win.isMaximized()){ const q=f.win.getBounds(); r={x:q.x+28,y:q.y+28,width:q.width,height:q.height}; }
  // On a display that is there, and no larger than it.
  if(r.x!=null){ const a=screen.getDisplayMatching(r).workArea; r.width=Math.min(r.width,a.width); r.height=Math.min(r.height,a.height); r.x=Math.max(a.x,Math.min(r.x,a.x+a.width-r.width)); r.y=Math.max(a.y,Math.min(r.y,a.y+a.height-r.height)); }
  else { const a=screen.getPrimaryDisplay().workArea; r.width=Math.min(r.width,a.width); r.height=Math.min(r.height,a.height); } return r; }
const SAFE=()=>({preload:path.join(__dirname,"preload.cjs"),sandbox:true,contextIsolation:true,nodeIntegration:false,nodeIntegrationInWorker:false,webviewTag:false,spellcheck:false,backgroundThrottling:false,navigateOnDragDrop:false,
  additionalArguments:["--kurve="+encodeURIComponent(JSON.stringify({platform:process.platform,version:app.getVersion(),build:{commit:String(BUILD.commit||""),at:+BUILD.at||0},system:process.getSystemVersion(),portable,exe:process.env.APPIMAGE||process.execPath,zoom:prefs.zoom||1,bar:!isMac}))]});
function openWindow(start){ const dark=nativeTheme.shouldUseDarkColors;
  const win=new BrowserWindow(Object.assign({minWidth:420,minHeight:360,show:false,title:"Kurve",icon:iconFile(),backgroundColor:dark?"#1b1e24":"#dfe3e9",webPreferences:SAFE()},bounds(),
    {titleBarStyle:"hidden"},isMac?{trafficLightPosition:{x:12,y:13}}:{titleBarOverlay:{color:dark?"#242830":"#eef0f4",symbolColor:dark?"#e8eaee":"#20242c",height:Math.round(BAR*(prefs.zoom||1))}}));
  const id=win.webContents.id, w={id,win,start,st:{free:start.kind==="start"},path:"",out:new Map(),n:++seq}; W.set(id,w); guard(w); if(prefs.max) win.maximize();
  win.webContents.loadURL(PAGE); seen++; return w; }
function iconFile(){ const p=path.join(__dirname,"icons",process.platform==="win32"?"kurve.ico":"kurve-256.png"); return fs.existsSync(p)?p:undefined; }
function guard(w){ const {win}=w, wc=win.webContents; let shown=false; const appear=()=>{ if(shown||win.isDestroyed()) return; shown=true; win.show(); };
  win.once("ready-to-show",appear); setTimeout(appear,4000);
  wc.setVisualZoomLevelLimits(1,1).catch(()=>{}); wc.on("did-finish-load",()=>wc.setZoomFactor(prefs.zoom||1));
  win.on("focus",()=>{ lastFocus=w.id; }); win.on("closed",()=>{ W.delete(w.id); w.kids&&w.kids.forEach(k=>{ if(!k.isDestroyed()) k.destroy(); }); tellWindows(); });
  const keepB=()=>{ if(win.isDestroyed()||win.isMinimized()||win.isFullScreen()||w.loop) return; prefs.max=win.isMaximized(); if(!prefs.max) prefs.bounds=win.getBounds(); clearTimeout(w.bt); w.bt=setTimeout(keepPrefs,400); }; win.on("resize",keepB); win.on("move",keepB);
  win.on("enter-full-screen",()=>send(w,"full",true)); win.on("leave-full-screen",()=>send(w,"full",false));
  wc.on("will-navigate",(e,u)=>{ if(String(u).split("#")[0]!==PAGE) e.preventDefault(); }); wc.on("will-attach-webview",e=>e.preventDefault()); wc.on("will-redirect",e=>e.preventDefault());
  /* A document moved into a window of its own (a page this one writes) and a loop's page; nothing else opens a window. */
  wc.setWindowOpenHandler(({url,frameName})=>{
    if((url===""||url==="about:blank")&&/^kurve-/.test(frameName)) return {action:"allow",overrideBrowserWindowOptions:{icon:iconFile(),autoHideMenuBar:true,title:"Kurve",webPreferences:Object.assign(SAFE(),{preload:undefined,additionalArguments:[]})}};
    if(String(url).startsWith(PAGE+"#loop=")) return {action:"allow",overrideBrowserWindowOptions:{icon:iconFile(),autoHideMenuBar:true,width:1180,height:820,minWidth:420,minHeight:360,title:"Kurve",webPreferences:SAFE()}};
    refuse(url); return {action:"deny"}; });
  wc.on("did-create-window",(kid,d)=>{ if(String(d.url).startsWith(PAGE+"#loop=")){ const k={id:kid.webContents.id,win:kid,start:{kind:"loop"},st:{},path:"",out:new Map(),loop:true}; W.set(k.id,k); guard(k); return; } (w.kids=w.kids||new Set()).add(kid); kid.on("closed",()=>w.kids.delete(kid)); kid.webContents.setWindowOpenHandler(()=>({action:"deny"})); kid.webContents.on("will-navigate",e=>e.preventDefault()); });
  wc.on("render-process-gone",(e,d)=>{ if(win.isDestroyed()||d.reason==="clean-exit") return; const pid=w.st.pid;
    dialog.showMessageBox(win,{type:"error",message:"This window stopped working",detail:"The project is kept as it was at its last change.",buttons:["Open it again","Close"],defaultId:0,cancelId:1}).then(r=>{ if(win.isDestroyed()) return; if(r.response===0){ w.start=pid?{kind:"cached",pid}:{kind:"start"}; w.st={free:!pid}; wc.loadURL(PAGE); } else win.destroy(); }); });
  /* Closing asks the page (decision 3). It answers that it has heard at once; one that does not can be closed all the same: what
     it holds is in the cache up to its last change. */
  win.on("close",e=>{ if(w.sure||w.loop||quitting==="session") return; e.preventDefault(); askClose(w,null); });
  /* Windows shutting down asks first, and another program may still stop it: what is typed is entered and written now, and nothing
     else changes. Once it says that it ends, so does Kurve, with no question: the cache has everything. */
  win.on("query-session-end",sessionAsked); win.on("session-end",()=>{ sessionAsked(); quitting="session"; app.quit(); }); }
function askClose(w,answer){ w.asked=false; send(w,"closing",{answer});
  setTimeout(async()=>{ if(w.asked||w.sure||w.win.isDestroyed()) return; const r=await dialog.showMessageBox(w.win,{type:"warning",message:"This window does not answer",detail:"Its project is kept as it was at its last change, and can be opened again from the start page.",buttons:["Wait","Close it"],defaultId:0,cancelId:0}); if(r.response===1&&!w.win.isDestroyed()){ w.sure=true; w.win.destroy(); } },5000); }

/* ---- Opening ------------------------------------------------------------------------------------
   A project is open in one window: its file asked for again brings that one forward. In the window asking when that holds
   nothing yet (the start page, a new project not touched), else in a new one. */
async function openPath(p,from){ p=await F.real(p); know(p); const s=await F.stat(p); if(s.missing||s.error) return {error:`${path.basename(p)} could not be opened: ${s.missing?"it is not there any more":s.error}.`,path:p};
  const there=[...W.values()].find(w=>w.path===p); if(there){ show(there); return {focused:true}; }
  keepDir("project",p);
  if(from&&from.st.free){ const f=await F.read(p,MAXPROJ); if(f.error) return {error:`${path.basename(p)} could not be read: ${f.error}.`}; from.path=p; return {here:f}; }
  openWindow({kind:"open",path:p}); return {opened:true}; }
async function readMany(ps){ const out=[], bad=[]; for(const p of ps){ const f=await F.read(p,MAXDATA); if(f.error) bad.push(`${path.basename(p)} (${f.error})`); else out.push({name:f.name,mtime:f.mtime,bytes:f.bytes}); } return {files:out,bad}; }
// Files handed over by the system: projects each in a window, loops in theirs, data files together into one new project.
let waiting=[], waitT=0, coming=0;   // coming: files taken whose window is not there yet; the program does not end over them
const came=()=>{ coming--; if(!coming&&!W.size) leave(); };
function handOver(ps){ const data=[]; for(const p of ps){ if(isProj(p)){ coming++; openFromSystem(p).catch(()=>{}).then(came); } else if(isLoop(p)) openWindow({kind:"loopfile",path:p}); else data.push(p); }
  // Several files selected and opened start the program once each, one after the other.
  if(data.length){ if(!waiting.length) coming++; waiting.push(...data); clearTimeout(waitT); waitT=setTimeout(()=>{ const q=waiting; waiting=[]; setTimeout(came); const f=empty(); if(f){ show(f); readMany(q).then(r=>send(f,"data",r)); } else openWindow({kind:"data",paths:q}); },600); } }
// A window that holds nothing yet: the one in front, else a start page, else a new project nobody has touched.
const empty=()=>{ const f=front(), fit=w=>!!w&&!!w.st.free&&!w.start&&!w.loop&&!w.win.isDestroyed(); const L=[...W.values()].filter(fit); return fit(f)?f:L.find(w=>!w.st.pid)||L[0]||null; };
async function openFromSystem(p){ const free=empty(), r=await openPath(p,free); if(r.here){ show(free); send(free,"open",r.here); } else if(r.error){ const w=front(); if(w) { show(w); send(w,"say",r.error); } else { const q=openWindow({kind:"start"}); q.late=r.error; } } }
function filesIn(argv,cwd){ return argv.filter(a=>a&&!a.startsWith("-")).map(a=>path.resolve(cwd||process.cwd(),a)).filter(p=>{ try{ return fs.statSync(p).isFile(); }catch(e){ return isProj(p)&&path.isAbsolute(p); } }); }

/* ---- What the page may ask ---------------------------------------------------------------------- */
const PROJ=[{name:"Kurve project",extensions:["kurve"]}], ext=(a)=>Array.isArray(a)?a.filter(x=>/^[a-z0-9+]{1,15}$/i.test(x)).slice(0,80):[];
const calls={
  // A loop without a window: what it is to do, and how it went ({made, left, say, code}).
  async job(w){ if(w.start==null||w.start.kind!=="job") throw new Error("Not allowed."); return Object.assign({},w.start.job); }, jobDone(w,a){ if(!JOB) return; for(const s of [].concat(a.say||[])) tell(String(s).slice(0,2000)); finish(Number.isInteger(a.code)?a.code:1); },
  async start(w){ const s=w.start||{kind:"start"}; w.start=null; if(w.late){ s.say=w.late; w.late=null; }
    if(s.kind==="open"){ const f=await F.read(s.path,MAXPROJ); if(f.error) return {kind:"start",say:`${path.basename(s.path)} could not be read: ${f.error}.`}; w.path=s.path; return {kind:"open",file:f}; }
    if(s.kind==="data") return Object.assign({kind:"data"},await readMany(s.paths)); if(s.kind==="loopfile") return Object.assign({kind:"loopfile"},await readMany([s.path])); return s; },
  async openDialog(w,a){ const r=await dialog.showOpenDialog(w.win,{title:"Open project",defaultPath:dirFor("project"),filters:PROJ.concat([{name:"Data files",extensions:ext(a&&a.exts)},{name:"All files",extensions:["*"]}]),properties:["openFile","multiSelections"]}); if(r.canceled||!r.filePaths.length) return null;
    const proj=r.filePaths.filter(isProj), rest=r.filePaths.filter(p=>!isProj(p)), out={}; for(const p of proj){ const q=await openPath(p,w); if(q.here) out.here=q.here; else if(q.error) out.error=q.error; else out.opened=true; } if(rest.length){ keepDir("data",rest[0]); Object.assign(out,await readMany(rest)); } return out; },
  async open(w,a){ if(!isKnown(a.path)) return {error:"That file was not chosen here."}; return openPath(a.path,a.here===false?null:w); },
  // A file dropped on the page: its path comes from the preload, which has it from the drop itself.
  async dropped(w,a){ const p=String(a.path||""); return path.isAbsolute(p)&&isProj(p)?openPath(p,w):{error:"That is not a project."}; },
  async pick(w,a){ const k=["data","picture","loop","settings"].includes(a.kind)?a.kind:"data", x=ext(a.exts); const r=await dialog.showOpenDialog(w.win,{title:a.title||"Import",defaultPath:dirFor(k),filters:(x.length?[{name:a.what||"Data files",extensions:x}]:[]).concat([{name:"All files",extensions:["*"]}]),properties:["openFile"].concat(a.multiple?["multiSelections"]:[])}); if(r.canceled||!r.filePaths.length) return null; keepDir(k,r.filePaths[0]); return readMany(r.filePaths); },
  async pickFolder(w,a){ const r=await dialog.showOpenDialog(w.win,{title:"Import folder",defaultPath:dirFor("data"),properties:["openDirectory"]}); if(r.canceled||!r.filePaths.length) return null; const top=r.filePaths[0], max=Math.min(2000,+a.max||200), ps=[]; keepDir("data",top,true); let more=false;
    const walk=async(d,rel)=>{ let es=[]; try{ es=await fs.promises.readdir(d,{withFileTypes:true}); }catch(e){ return; } es.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})); for(const e of es){ if(more) return; if(e.name.startsWith(".")) continue; if(e.isDirectory()) await walk(path.join(d,e.name),rel+e.name+"/"); else if(e.isFile()&&!isProj(e.name)){ if(ps.length>=max){ more=true; return; } ps.push([path.join(d,e.name),rel+e.name]); } } };
    await walk(top,path.basename(top)+"/"); const out=[], bad=[]; let sum=0; for(const [p,rel] of ps){ if(sum>MAXDATA){ more=true; break; } const f=await F.read(p,MAXDATA); if(f.bytes) sum+=f.bytes.length; if(f.error) bad.push(`${rel} (${f.error})`); else out.push({name:f.name,path:rel,mtime:f.mtime,bytes:f.bytes}); } return {files:out,bad,more}; },
  async askSave(w,a){ const name=F.plainName(a.name)?a.name:"Project.kurve", r=await dialog.showSaveDialog(w.win,{title:"Save project",defaultPath:path.join(w.path?path.dirname(w.path):dirFor("project"),name),filters:PROJ,properties:["showOverwriteConfirmation","createDirectory"]}); if(r.canceled||!r.filePath) return null;
    let p=r.filePath; if(!isProj(p)) p+=".kurve"; p=await F.real(p); const o=[...W.values()].find(q=>q!==w&&q.path===p); if(o) return {error:`${path.basename(p)} is open in another window.`}; know(p); keepDir("project",p); return {path:p,name:path.basename(p)}; },
  async save(w,a){ if(!isKnown(a.path)||!isProj(a.path)||!a.bytes) return {error:"That file was not chosen here."}; if([...W.values()].some(q=>q!==w&&q.path===a.path)) return {error:"it is open in another window"};
    const r=await F.save(a.path,Buffer.from(a.bytes),{expect:a.expect||null,force:!!a.force,prevDir:PREV}); if(r.file){ if(!a.aside) w.path=a.path; recent.put(a.path,{holds:a.holds,pic:a.pic}); app.addRecentDocument(a.path); tellRecent(); } return r; },
  async previous(w,a){ return isKnown(a.path)?F.previous(a.path,PREV,!!a.bytes):null; },
  async read(w,a){ return isKnown(a.path)?F.read(a.path,MAXPROJ):{error:"That file was not chosen here."}; },
  async stat(w,a){ const o={}; for(const f of (a.files||[]).slice(0,500)) if(f&&typeof f.path==="string") { const s=isKnown(f.path)?await F.stat(f.path,f):{error:"unknown"}; if([...W.values()].some(q=>q!==w&&q.path===f.path)) s.open=true; o[f.path]=s; } return o; },
  async rename(w,a){ if(!w.path||!F.plainName(a.name)||!isProj(a.name)) return {error:"a file cannot be named so"}; const old=w.path, r=await F.rename(old,a.name,PREV); if(r.path&&!r.error){ w.path=r.path; know(r.path); recent.move(old,r.path); tellRecent(); tellWindows(); } return r; },
  show(w,a){ if(isKnown(a.path)) shell.showItemInFolder(a.path); },
  recent(){ return recent.list; }, recentPut(w,a){ if(isKnown(a.path)){ recent.put(a.path,{holds:a.holds,pic:a.pic}); if(a.at!==0) app.addRecentDocument(a.path); tellRecent(); } }, pin(w,a){ recent.pin(a.path,a.on); tellRecent(); }, forget(w,a){ recent.drop(a.path); tellRecent(); },
  // What the window holds, as it says itself; its file is taken from it only for a project out of the cache, and only a known one.
  state(w,a){ w.st={pid:typeof a.pid==="string"?a.pid:null,name:String(a.name||"").slice(0,200),unsaved:!!a.unsaved,free:!!a.free}; if(a.path===""||a.path===null) w.path=""; else if(a.path&&isKnown(a.path)) w.path=a.path; if(isMac) w.win.setDocumentEdited(w.st.unsaved); tellWindows(); },
  windows(w){ return list().map(q=>Object.assign(q,{here:q.id===w.id})); }, focus(w,a){ const q=W.get(a.id); if(q) show(q); },
  // A window for a new project, one out of the cache (its own brought forward when it is open), or the start page.
  window(w,a){ if(a.kind==="example"){ openWindow({kind:"example",ex:String(a.ex||"")}); return; } if(a.kind==="cached"){ const q=[...W.values()].find(z=>z.st.pid===a.pid); if(q){ show(q); return; } openWindow({kind:"cached",pid:String(a.pid)}); } else if(a.kind==="new"||a.kind==="start") openWindow({kind:a.kind}); },
  theme(w,a){ const hex=c=>/^#[0-9a-f]{6}$/i.test(c); if(!hex(a.bar)||!hex(a.ink)) return; w.win.setBackgroundColor(a.bar); if(!isMac&&!w.loop&&w.win.setTitleBarOverlay) try{ w.win.setTitleBarOverlay({color:a.bar,symbolColor:a.ink,height:Math.round(BAR*(prefs.zoom||1))}); }catch(e){} },
  zoom(w,a){ const z=Math.max(.5,Math.min(2,+a.f||1)); prefs.zoom=z; keepPrefs(); W.forEach(q=>{ q.win.webContents.setZoomFactor(z); send(q,"zoom",z); }); return z; },
  full(w){ w.win.setFullScreen(!w.win.isFullScreen()); },
  heard(w){ w.asked=true; }, stay(w){ w.asked=true; if(quitting){ quitting=null; show(w); } }, closed(w){ w.asked=true; w.sure=true; w.win.destroy(); if(quitting&&quitting!=="session") goOn(); },
  quit(w){ startQuit(w); }, quitWith(w,a){ quitting={save:new Set(a.save||[]),by:w.id}; goOn(); },
  // Figures into a folder the person chose: files by plain names in it, and nowhere else.
  async outFolder(w,a){ const r=await dialog.showOpenDialog(w.win,{title:a.title||"Save into a folder",defaultPath:dirFor("export"),properties:["openDirectory","createDirectory"]}); if(r.canceled||!r.filePaths.length) return null; const p=r.filePaths[0], t=crypto.randomBytes(8).toString("hex"); w.out.set(t,p); keepDir("export",p,true); return {token:t,name:path.basename(p)||p}; },
  async outHas(w,a){ const d=w.out.get(a.token); if(!d) return {error:"That folder was not chosen here."}; const there=[]; for(const n of a.names||[]) if(F.plainName(n)&&!(await F.stat(path.join(d,n))).missing) there.push(n); return {there}; },
  async outWrite(w,a){ const d=w.out.get(a.token); if(!d||!F.plainName(a.name)) return {error:"That folder was not chosen here."}; try{ await F.put(path.join(d,a.name),Buffer.from(a.bytes)); if(isProj(a.name)){ const p=await F.real(path.join(d,a.name)); know(p); recent.put(p,{holds:a.holds,pic:a.pic}); tellRecent(); return {path:p}; } return {}; }catch(e){ return {error:F.why(e)}; } },
  async outRead(w,a){ const d=w.out.get(a.token); if(!d||!F.plainName(a.name)) return {error:"That folder was not chosen here."}; return F.read(path.join(d,a.name),MAXPROJ); },
  async saveFile(w,a){ const name=F.plainName(a.name)?a.name:"Kurve", x=/\.([a-z0-9]{1,12})$/i.exec(name), r=await dialog.showSaveDialog(w.win,{title:"Save",defaultPath:path.join(dirFor("export"),name),filters:(x?[{name:`${x[1].toUpperCase()} file`,extensions:[x[1]]}]:[]).concat([{name:"All files",extensions:["*"]}]),properties:["showOverwriteConfirmation","createDirectory"]}); if(r.canceled||!r.filePath) return null;
    try{ await F.put(r.filePath,Buffer.from(a.bytes)); }catch(e){ return {error:F.why(e)}; } keepDir("export",r.filePath); return {name:path.basename(r.filePath)}; },
  updates(w,a){ if(a&&typeof a.on==="boolean"){ prefs.updates=a.on; keepPrefs(); if(a.on) updates.look(true); } return {on:prefs.updates!==false,found:updates.found}; }, releases(){ shell.openExternal(Updates.PAGE); } };
ipcMain.handle("kurve:call",async(e,name,arg)=>{ const w=winOf(e), u=e.senderFrame&&e.senderFrame.url; if(!w||!u||u.split("#")[0]!==PAGE||!Object.hasOwn(calls,name)) throw new Error("Not allowed."); return calls[name](w,arg&&typeof arg==="object"?arg:{}); });

/* ---- Leaving ----------------------------------------------------------------------------------- */
// Windows asks whether it may end, then ends: answered, a program and all its parts are gone at once, so what was just typed has to be
// written before the answer. Each window is told and the answer held for a second (Windows waits for five). The windows are processes of
// their own and write meanwhile, one after another, as they share one store. Once for all the windows, and again when the end comes later.
let sessionAt=0; function sessionAsked(){ if(Date.now()-sessionAt<3000) return; tellAll("ending"); nap(1000); sessionAt=Date.now(); }
function startQuit(w){ const L=list().filter(q=>!q.free); if(!w||[...W.values()].filter(q=>!q.loop).length<2||!L.some(q=>q.unsaved)){ quitting={save:new Set(),ask:true}; goOn(); return; } show(w); send(w,"quitting",L.filter(q=>q.unsaved).map(q=>Object.assign(q,{here:q.id===w.id}))); }
// One window after the other, so that a dialog one of them shows is the only one.
function goOn(){ const q=[...W.values()].filter(w=>!w.win.isDestroyed()); if(!q.length){ quitting=null; if(!coming) leave(); return; } const w=q[0]; if(w.loop){ w.sure=true; w.win.destroy(); goOn(); return; } if(quitting.ask) { show(w); askClose(w,null); } else askClose(w,quitting.save.has(w.id)?"save":"keep"); }
app.on("before-quit",e=>{ if(quitting==="session"||!W.size) return; if(!quitting){ e.preventDefault(); startQuit(front()); } });
let leaving=false; function leave(){ leaving=true; app.quit(); } app.on("window-all-closed",()=>{ if(!coming) leave(); }); app.on("will-quit",()=>{ leaving=true; });

/* ---- Starting ----------------------------------------------------------------------------------- */
const updates=new Updates({on:()=>prefs.updates!==false,last:()=>prefs.looked||0,looked:t=>{ prefs.looked=t; keepPrefs(); },version:app.getVersion(),tell:f=>tellAll("update",f)});
const argsOf=a=>process.defaultApp?a.slice(2):a.slice(1);
/* Kurve runs once for a person: a start that finds it running hands its files over and ends, once it is told that they were taken
   (`handed.json`, the last starts heard). One that comes while the other is just ending finds nobody to take them: it tries again,
   for ten seconds, until it is the one that runs. Before the program is ready, so that two of them never work in one folder. */
function tell(s){ try{ process.stdout.write(s+"\n"); }catch(e){} }
/* Everything said is out before the program is. Not in its first second and a half: Chromium, still starting its other processes, can
   crash on the way out, and a script reads that as the exit code (Windows: 3221225477). */
const began=Date.now(); function finish(code){ let n=0; const end=()=>{ if(!n++) setTimeout(()=>app.exit(code),Math.max(0,1500-(Date.now()-began))); }; try{ process.stdout.write("",end); }catch(e){ end(); } setTimeout(end,1500); }
/* The files a command names: as they are, a folder's own files, and * in the last part of a path, which Windows leaves to the program. */
function named(list){ const out=[], lost=[]; for(const a of list){ const p=path.resolve(a), n=path.basename(p); if(/[*?]/.test(n)){ const re=new RegExp("^"+n.replace(/[.+^${}()|[\]\\]/g,"\\$&").replace(/\*/g,".*").replace(/\?/g,".")+"$",process.platform==="win32"?"i":""); let es=[]; try{ es=fs.readdirSync(path.dirname(p),{withFileTypes:true}); }catch(e){} es=es.filter(e=>e.isFile()&&!e.name.startsWith(".")&&re.test(e.name)).map(e=>path.join(path.dirname(p),e.name)); if(es.length) out.push(...es); else lost.push(a); continue; }
    try{ const s=fs.statSync(p); if(s.isDirectory()) out.push(...fs.readdirSync(p,{withFileTypes:true}).filter(e=>e.isFile()&&!e.name.startsWith(".")).map(e=>path.join(p,e.name))); else out.push(p); }catch(e){ lost.push(a); } } return {files:[...new Set(out)].filter(p=>!isProj(p)&&!isLoop(p)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).slice(0,2000),lost}; }
const USE="Kurve --loop LOOP.kurveloop --out FOLDER [--replace] FILES…  (files, folders, or names with *)";
async function job(){ const no=s=>{ tell(s); tell(USE); finish(1); }; if(JOB.bad.length) return no(`Kurve does not know ${JOB.bad.join(", ")}`); if(!JOB.loop||JOB.loop.startsWith("--")) return no("No loop file named after --loop"); if(!JOB.out) return no("No folder named after --out"); if(!JOB.files.length) return no("No files named");
  const l=await F.read(path.resolve(JOB.loop),5e7); if(l.error) return no(`${JOB.loop}: ${l.error}`); const q=named(JOB.files); if(q.lost.length) return no(`Not there: ${q.lost.join(", ")}`); const r=await readMany(q.files); if(!r.files.length) return no(r.bad.length?`Not read: ${r.bad.join(", ")}`:"No files found");
  const out=path.resolve(JOB.out); try{ fs.mkdirSync(out,{recursive:true}); }catch(e){ return no(`${JOB.out}: ${F.why(e)}`); } for(const b of r.bad) tell(`Not read: ${b}`);
  const win=new BrowserWindow({show:false,width:1180,height:820,webPreferences:SAFE()}), t=crypto.randomBytes(8).toString("hex"), w={id:win.webContents.id,win,start:{kind:"job",job:{loop:{name:l.name,bytes:l.bytes},files:r.files,token:t,folder:path.basename(out)||out,replace:JOB.replace}},st:{},path:"",out:new Map([[t,out]]),loop:true}; W.set(w.id,w); seen++;
  win.webContents.on("render-process-gone",()=>{ tell("The page of the loop stopped working"); finish(1); }); win.webContents.setWindowOpenHandler(()=>({action:"deny"})); win.webContents.on("will-navigate",e=>e.preventDefault()); win.webContents.loadURL(PAGE+"#loop=job"); }
const HANDED=at("handed.json"), heardOf=[], nap=ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);
function alone(){ const t=crypto.randomBytes(8).toString("hex"), end=Date.now()+10000; for(;;){ if(app.requestSingleInstanceLock({t})) return true; for(let i=0;i<12;i++){ if((readJson(HANDED,{}).t||[]).includes(t)) return false; nap(40); } if(Date.now()>end) return false; } }
if(JOB) app.whenReady().then(()=>{ serve(); job().catch(wrong); });
else if(!alone()){ app.exit(0); }
else {
  app.on("second-instance",(e,argv,cwd,d)=>{ if(leaving) return; const t=d&&typeof d.t==="string"?d.t.slice(0,40):null; if(t){ const again=heardOf.includes(t); if(!again) heardOf.push(t); writeJson(HANDED,{t:heardOf.slice(-60)}); if(again) return; } const fs_=filesIn(argv.slice(1),cwd).filter(p=>p!==path.resolve(__dirname)); if(fs_.length) handOver(fs_); else if(argv.includes("--new")) openWindow({kind:"new"}); else { const f=[...W.values()].find(w=>w.st.free); if(f) show(f); else openWindow({kind:"start"}); } });
  let early=[]; app.on("open-file",(e,p)=>{ e.preventDefault(); if(app.isReady()) handOver([p]); else early.push(p); });
  app.on("web-contents-created",(e,c)=>{ c.on("will-attach-webview",x=>x.preventDefault()); });
  app.whenReady().then(()=>{ serve();
    Menu.setApplicationMenu(isMac?Menu.buildFromTemplate([{role:"appMenu"},{role:"editMenu"},{role:"windowMenu"}]):null);
    if(process.platform==="win32") app.setAppUserModelId("app.kurve.desktop");
    const fs_=filesIn(argsOf(process.argv).filter(a=>path.resolve(a)!==path.resolve(__dirname)),process.cwd()).concat(early); if(fs_.length) handOver(fs_); else openWindow({kind:process.argv.includes("--new")?"new":"start"});
    // The right-click on its button in the taskbar: the projects Windows knows as recent, and a new one.
    if(process.platform==="win32"&&app.isPackaged) try{ app.setJumpList([{type:"recent"},{type:"tasks",items:[{type:"task",title:"New project",description:"In a window of its own",program:process.execPath,args:"--new",iconPath:process.execPath,iconIndex:0}]}]); }catch(e){}
    app.on("activate",()=>{ if(!W.size) openWindow({kind:"start"}); }); setTimeout(()=>updates.look(),8000); });
}
// For the tests, through Playwright: what was refused, and the windows.
if(!app.isPackaged) global.kurveTest={refused,F,W,prefs,recent,updates,dirFor,handOver,DATA,leave(){ quitting="session"; app.quit(); }};
