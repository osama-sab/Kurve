/* The installer on a real Windows (DESKTOP_SPEC D.2): installed into a folder with a space in its name, what it tells Windows, a
   project opened by a double-click and a second one into the same program, the title bar's buttons pressed with the real mouse,
   installed again over itself, and removed, with the unsaved work still there.
     node tools/desktop/installed.mjs [the installer: desktop/dist/Kurve-<version>-setup.exe]
   It installs and removes Kurve for the person who runs it, so it does nothing where Kurve is installed or has been used. Pictures
   of the screen go into the folder KURVE_SHOTS names. */
import fs from "node:fs"; import path from "node:path"; import {execFileSync,spawnSync} from "node:child_process"; import {check,done,wait,until,tmp,ROOT} from "./lib.mjs";
if(process.platform!=="win32"){ console.log("This one needs Windows."); process.exit(1); }
const ver=JSON.parse(fs.readFileSync(path.join(ROOT,"desktop/package.json"),"utf8")).version, setup=path.resolve(process.argv[2]||path.join(ROOT,`desktop/dist/Kurve-${ver}-setup.exe`)); if(!fs.existsSync(setup)){ console.log(`There is no ${setup}: node desktop/dist.mjs win makes it.`); process.exit(1); }
const ps=(...a)=>execFileSync("powershell",["-NoProfile","-ExecutionPolicy","Bypass","-File",path.join(ROOT,"tools/desktop/windows.ps1"),...a.map(String)],{encoding:"utf8"}).trim(), shots=process.env.KURVE_SHOTS; if(shots) fs.mkdirSync(shots,{recursive:true});
const shot=n=>{ if(shots) try{ ps("shot",path.join(shots,n+".png")); }catch(e){ console.log("       no picture: "+e.message.split("\n")[0]); } };
// The registry: a key's own value or one it names; the keys under one whose DisplayName is Kurve's.
const reg=(key,name)=>{ const r=spawnSync("reg",["query",key,...(name?["/v",name]:["/ve"])],{encoding:"utf8"}); const m=r.status===0&&/REG_\w+[ \t]+(.*)/.exec(r.stdout); return m?m[1].trim():null; }, has=key=>spawnSync("reg",["query",key],{stdio:"ignore"}).status===0;
const UN="HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall", listed=()=>{ const r=spawnSync("reg",["query",UN],{encoding:"utf8"}); return String(r.stdout||"").split(/\r?\n/).map(s=>s.trim()).filter(k=>k.length>UN.length+10&&/^Kurve /.test(reg(k,"DisplayName")||"")); };
const cls="HKCU\\Software\\Classes\\", types={kurve:"Kurve project",kurveloop:"Kurve loop",kurverun:"Kurve loop run"}, mine=path.join(process.env.APPDATA,"Kurve");
if(listed().length||fs.existsSync(mine)){ console.log("Kurve is installed here, or has been: this test would replace it and take it away again. Nothing was done."); process.exit(1); }
const desk=ps("folder","Desktop"), start=ps("folder","Programs"), links=()=>[path.join(desk,"Kurve.lnk"),path.join(start,"Kurve.lnk")].filter(f=>fs.existsSync(f));
const top=path.join(tmp("kurve setup"),"My programs","Kurve"), install=()=>spawnSync(setup,["/S","/D="+top],{windowsVerbatimArguments:true,stdio:"ignore",timeout:240000}).status;

console.log("The installer"); const t0=Date.now();
check("it installs without a question asked, for this person alone",install()===0&&listed().length===1,{folder:fs.existsSync(path.dirname(top))&&fs.readdirSync(path.dirname(top)),listed:listed()}); console.log(`       ${((Date.now()-t0)/1000).toFixed(0)} s`);
const exe=path.join(top,"Kurve.exe"); check("…into the folder chosen, with a space in its name",fs.existsSync(exe),fs.existsSync(top)?fs.readdirSync(top).slice(0,20):"no such folder");
check("…named as Kurve of its version among the installed programs",reg(listed()[0],"DisplayName")===`Kurve ${ver}`,listed().map(k=>reg(k,"DisplayName")));
check("…on the desktop and in the Start menu",links().length===2,links());
for(const [x,id] of Object.entries(types)){ const c=reg(`${cls}${id}\\shell\\open\\command`); check(`a .${x} file is Kurve's, its command in quotes`,reg(cls+"."+x)===id&&c===`"${exe}" "%1"`,{type:reg(cls+"."+x),c}); }
check("data files are offered to it by Open with, and keep their own program",has(`${cls}Applications\\Kurve.exe\\SupportedTypes`)&&reg(`${cls}Applications\\Kurve.exe\\SupportedTypes`,".asc")!==null&&["csv","txt","xlsx","asc"].every(x=>!/kurve/i.test(reg(cls+"."+x)||"")));

// Opened as a person opens them: the file, by the system. No update is asked for from a test.
fs.mkdirSync(mine); fs.writeFileSync(path.join(mine,"program.json"),JSON.stringify({updates:false})); const docs=tmp("kurve docs"), A=path.join(docs,"NV week 3.kurve"), B=path.join(docs,"Sample ä (2).kurve"); for(const f of [A,B]) fs.copyFileSync(path.join(ROOT,"tools/flows/fixtures/lived-in.kurve"),f);
const wins=()=>JSON.parse(ps("list")||"[]"), named=async(t,ms=40000)=>until(()=>wins().find(w=>w.title===t),ms,`a window named ${t}`);
ps("open",A); { const w=await named("NV week 3 – Kurve").catch(()=>null); check("a project double-clicked: Kurve starts with it, its window named after the file",!!w,wins()); } await wait(3500); shot("1 a project double-clicked");
ps("open",B); { const w=await named("Sample ä (2) – Kurve").catch(()=>null), L=wins(); check("another one: a second window of the same program",!!w&&L.length===2&&new Set(L.map(q=>q.pid)).size===1,L); } await wait(3500); shot("2 a second one");
/* The title bar's buttons, drawn by Windows over the page: pressed where they are. 46 points each at 100 %, from the right: close,
   maximise, minimise; a window not maximised has 8 points of unseen border at its sides. */
const button=(w,i)=>ps("click",Math.round((w.max?Math.min(w.r,w.r-8):w.r-8)-23-46*i),w.y+(w.max?8:0)+18), ahead=async()=>until(()=>wins().find(w=>w.front),8000,"a window in front");
{ let w=await ahead(); button(w,1); const m=await until(()=>wins().find(q=>q.title===w.title&&q.max),8000,"maximised").catch(()=>null); check("the real mouse on Maximise: it fills the screen",!!m,wins()); await wait(900); shot("3 maximised"); if(m){ button(m,1); check("…and once more: as it was",!!await until(()=>wins().find(q=>q.title===w.title&&!q.max&&Math.abs(q.r-w.r)<3),8000,"restored").catch(()=>null),wins()); }
  await wait(500); w=await ahead(); button(w,2); check("…on Minimise: it goes to the taskbar",!!await until(()=>wins().find(q=>q.title===w.title&&q.min),8000).catch(()=>null),wins()); const t=w.title; ps("open",t.startsWith("NV")?A:B); check("…its file double-clicked again: the same window comes back",!!await until(()=>{ const L=wins(); return L.length===2&&L.find(q=>q.title===t&&!q.min); },10000).catch(()=>null),wins());
  await wait(900); for(let n=2;n>0;n--){ w=await until(()=>wins().find(q=>q.front)||wins().find(q=>!q.min),8000); if(!w.front){ ps("open",w.title.startsWith("NV")?A:B); await wait(900); w=wins().find(q=>q.title===w.title); } button(w,0); const gone=await until(()=>!wins().some(q=>q.title===w.title),9000).catch(()=>false); check(n===2?"…on Close: with nothing unsaved it closes, without a question":"…and the last one ends the program",!!gone,wins()); await wait(700); } }
const running=()=>/Kurve\.exe/i.test(spawnSync("tasklist",["/FI","IMAGENAME eq Kurve.exe"],{encoding:"utf8"}).stdout||""); check("nothing of it runs on",!!await until(()=>!running(),12000).catch(()=>false));

check("installed again over itself, as an update is: one Kurve, and still its files",install()===0&&listed().length===1&&fs.existsSync(exe)&&reg(cls+".kurve")===types.kurve&&links().length===2,{listed:listed(),links:links()});
{ const c=reg(listed()[0],"QuietUninstallString"), m=/^"([^"]+)"\s*(.*)$/.exec(c||""); const r=m&&spawnSync(m[1],m[2].split(/\s+/).filter(Boolean),{stdio:"ignore",timeout:120000}); check("removed from the list of programs",!!m&&r.status===0&&!!await until(()=>!fs.existsSync(exe)&&!listed().length,90000).catch(()=>false),{c,left:fs.existsSync(top)&&fs.readdirSync(top).slice(0,10),listed:listed()}); await wait(1500); }
check("…with everything it had told Windows",Object.entries(types).every(([x,id])=>!has(cls+id)&&reg(cls+"."+x)!==id)&&!has(cls+"Applications\\Kurve.exe")&&!links().length,{types:Object.entries(types).map(([x,id])=>[reg(cls+"."+x),has(cls+id)]),links:links()});
check("…and the work not yet saved stays, for the next Kurve",fs.existsSync(path.join(mine,"recent.json"))&&fs.readdirSync(mine).includes("IndexedDB"),fs.existsSync(mine)&&fs.readdirSync(mine)); check("the projects are where they were",fs.existsSync(A)&&fs.existsSync(B));
for(const d of [mine,docs,path.dirname(path.dirname(top))]) try{ fs.rmSync(d,{recursive:true,force:true,maxRetries:20,retryDelay:250}); }catch(e){} done();
