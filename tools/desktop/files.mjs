/* A project is a file (DESKTOP_SPEC D.1), in the real program: last week's project opened as the system hands it over, changed, and
   its window closed each of the three ways; the next start that asks; a file changed by somebody else; a crash; the last save taken
   back; a project never saved, discarded. Through the interface; the state only read.   node tools/desktop/files.mjs */
import fs from "node:fs"; import path from "node:path"; import {createHash} from "node:crypto";
import {start,check,done,wait,until,read,menu,tmp,ROOT} from "./lib.mjs";
const docs=tmp("kurve-docs"), data=tmp("kurve-data"), week=path.join(docs,"NV week 3.kurve"); fs.copyFileSync(path.join(ROOT,"tools/flows/fixtures/lived-in.kurve"),week);
const sha=f=>createHash("sha256").update(fs.readFileSync(f)).digest("hex").slice(0,12), of0=sha(week), errs=[];
const open=async args=>{ const k=await start({data,docs,args}); k.end=async()=>{ errs.push(...k.errs); await k.close(); }; return k; };
// A cell typed into, as a person does it: pressed, typed, Enter.
const type=async(w,r,c,v)=>{ await w.locator(`#ws td[data-r="${r}"][data-ci="${c}"]`).first().click(); await w.keyboard.type(String(v)); await w.keyboard.press("Enter"); await wait(900); };
const cell=(w,r,c)=>read(w,([r,c])=>{ const q=sheetCols(curSheet())[c]; return q?q.data[r]:null; },[r,c]);
const shut=k=>k.main(({W})=>{ [...W.values()][0].win.close(); }), // It ended by itself: with 0, not by a signal (a crash) nor with anything else.
  gone=k=>new Promise(r=>{ const p=k.app.process(), by=(c,s)=>r(c===0&&!s?true:{code:c,signal:s}); if(p.exitCode!=null||p.signalCode) by(p.exitCode,p.signalCode); else p.once("exit",by); setTimeout(()=>r(false),12000); }),
  // A click that ends the program: the window can be gone before the click is reported back.
  last=(w,sel)=>w.click(sel).catch(e=>{ if(!/has been closed/.test(e.message)) throw e; });
const say=w=>read(w,()=>({title:document.title,dot:!document.querySelector("#projDot").hidden,status:document.querySelector("#status").textContent,name:document.querySelector("#projName").value}));
const dlg=w=>read(w,()=>{ const m=document.querySelector("#dlgModal"); return m.hidden?null:{t:document.querySelector("#dlgTitle").textContent,x:document.querySelector("#dlgText").textContent,b:[...m.querySelectorAll("button")].filter(b=>!b.hidden).map(b=>b.textContent)}; });
const startList=w=>read(w,()=>({un:[...document.querySelectorAll(".sp-un")].map(e=>e.innerText.replace(/\s*\n\s*/g," | ")),rec:[...document.querySelectorAll(".sp-rec")].map(e=>e.innerText.replace(/\s*\n\s*/g," | "))}));

let k=await open([week]), w=k.win;
{ const s=await say(w), p=await k.main(({W})=>[...W.values()].map(w=>w.path)); check("opened as the system hands it over: its window holds it, named after its file",s.name==="NV week 3"&&s.title==="NV week 3 – Kurve"&&p[0]===week,{s,p}); check("…and nothing is unsaved",!s.dot&&s.status==="Saved",s); }
await wait(1500); check("…nor after it has been drawn and looked at",!(await say(w)).dot&&await read(w,()=>!P().unsaved));
// Looking around is no change: a column chosen, tabs pressed, one closed and opened again, a graph zoomed, read and put back, a menu, a tool opened and left.
await w.locator('#ws th.ch[data-ch="1"]').click(); await wait(700); { const tabs=w.locator("#tabs .tk[data-tk]:visible"), n=await tabs.count(); for(let i=0;i<n;i++){ await tabs.nth(i).click(); await wait(250); } } await w.keyboard.press("Control+w"); await wait(400); await w.locator("#xplTree .xr",{hasText:/^Graph 1$/}).first().dblclick(); await wait(700); { const b=await w.locator("#plot").boundingBox(); await w.mouse.move(b.x+b.width/2,b.y+b.height/2); await w.mouse.wheel(0,-240); await wait(400); await w.mouse.dblclick(b.x+b.width/2,b.y+b.height/2); } await wait(300); await menu(w,"Data","Subtract baseline"); await wait(500); await w.locator("#w-tool button",{hasText:/^Cancel$/}).click(); await wait(400); await w.locator("#tabs .tk[data-tk]:visible").first().click(); await wait(900);
check("looking around is no change: a column, tabs, a zoom, a tool left",await read(w,()=>!P().unsaved)&&!(await say(w)).dot,await read(w,()=>P().log.slice(-2).map(l=>l.text)));
const v0=await cell(w,2,1); await type(w,2,1,4321); { const s=await say(w); check("a value typed: the dot beside the name, the mark in the title, the status bar",s.dot&&s.title.startsWith("● ")&&s.status==="Unsaved changes",s); }
check("…and the file is as it was",sha(week)===of0);
await shut(k); await until(()=>dlg(w)); { const d=await dlg(w); check("its window closed: asked, with the three answers",/^Save “NV week 3” before closing\?$/.test(d.t)&&/NV week 3\.kurve does not have the changes made since/.test(d.x)&&d.b.join("|")==="Cancel|Close and keep in the cache|Save",d); }
await w.click("#dlgCancel"); await wait(300); check("Cancel: the window stays, with the change",await cell(w,2,1)===4321&&(await say(w)).dot);
await shut(k); await until(()=>dlg(w)); { const g=gone(k); await last(w,"#dlgAlt"); const r=await g; check("Close and keep in the cache: the last window gone, the program ends",r===true,r); } errs.push(...k.errs);
check("…the file still as it was",sha(week)===of0);

k=await open([]); w=k.win; await until(async()=>(await startList(w)).un.length===1); { const L=await startList(w); check("the next start opens nothing by itself and lists it, with its file and when it was last worked on",await read(w,()=>!P())&&/NV week 3/.test(L.un[0])&&L.un[0].includes(week)&&/today, \d\d:\d\d/.test(L.un[0])&&/6 columns, 6 graphs/.test(L.un[0]),L); check("…with a picture of its graph",await read(w,()=>{ const i=document.querySelector(".sp-un img"); return !!i&&i.naturalWidth===480; })); }
await w.click('[data-spa="new"]'); await until(()=>read(w,()=>!!P())); await wait(500); { const s=await say(w); check("New project takes the start page's window, with nothing to save yet",s.status==="New project"&&!s.dot&&s.name==="Untitled project",s); }
await type(w,0,0,1); await type(w,0,1,7); { const s=await say(w); check("…typed into, it is not saved yet",s.status==="Not saved yet"&&s.dot,s); }
await shut(k); await until(()=>dlg(w)); check("closed: it has never been saved, and the same three answers",/never been saved/.test((await dlg(w)).x)); { const g=gone(k); await last(w,"#dlgAlt"); const r=await g; check("…and it ends without a fault",r===true,r); } errs.push(...k.errs);

k=await open([]); w=k.win; await until(async()=>(await startList(w)).un.length===2); { const L=await startList(w); check("both are listed, the last worked on first, one never saved",/Untitled project \| Never saved to a file/.test(L.un[0])&&/NV week 3/.test(L.un[1]),L); }
await w.locator(".sp-un",{hasText:"NV week 3"}).locator('[data-spa="open"]').click(); await until(()=>read(w,()=>!!P())); await wait(700); check("last week's opened out of the cache: the change is there, the file untouched",await cell(w,2,1)===4321&&(await say(w)).dot&&sha(week)===of0);
await w.keyboard.press("Control+s"); await until(async()=>!(await say(w)).dot); const s1=sha(week); check("Ctrl+S: written back to its file, without a dialog",s1!==of0&&(await say(w)).status==="Saved"&&!(await k.asked()).some(q=>q.kind==="save"));
await type(w,2,1,999); await menu(w,"File","Revert to saved"); await until(()=>dlg(w)); await w.click("#dlgOk"); await until(async()=>await cell(w,2,1)===4321&&!(await say(w)).dot); check("File › Revert to saved…: the change gone, as the file has it",true);
await menu(w,"File","Previous save"); await until(()=>dlg(w)); await w.click("#dlgOk"); await until(async()=>await cell(w,2,1)===v0); { const s=await say(w); check("File › Previous save…: as it was before the last save, an unsaved change; the file not touched",s.dot&&s.status==="Unsaved changes"&&sha(week)===s1,s); }
await w.keyboard.press("Control+s"); await until(async()=>!(await say(w)).dot); check("…saved, the file is that, and the one before can be had back in turn",!!await until(()=>read(w,()=>!!HOSTS.prev),5000).catch(()=>false));

// Its time alone moved on, as a network drive rounds it and a sync program touches it: the same file, saved without a word.
fs.utimesSync(week,new Date(),new Date(Date.now()+8000)); await type(w,4,1,77); await wait(900); await w.keyboard.press("Control+s"); await until(async()=>!(await say(w)).dot); check("a file only touched is no other file: no question",!(await dlg(w)));

// Somebody else saves over the file while it is open here.
await type(w,3,1,55); await wait(1100); fs.writeFileSync(week,fs.readFileSync(path.join(ROOT,"tools/flows/fixtures/lived-in.kurve"))); const theirs=sha(week);
await w.keyboard.press("Control+s"); await until(()=>dlg(w)); { const d=await dlg(w); check("the file changed by somebody else: said before it is replaced",/NV week 3\.kurve has been changed since/.test(d.t)&&d.b.join("|")==="Cancel|Save as…|Replace it",d); }
await w.click("#dlgCancel"); await wait(300); check("…Cancel: theirs stays, mine is still unsaved here",sha(week)===theirs&&(await say(w)).dot);
// The program ends without a word, in the middle of a change.
await w.locator('#ws td[data-r="4"][data-ci="1"]').first().click(); await w.keyboard.type("77"); await w.keyboard.press("Enter"); await wait(1200); await k.crash(); errs.push(...k.errs);
k=await open([]); w=k.win; await until(async()=>(await startList(w)).un.length===2).catch(()=>{}); { const L=await startList(w); check("a crash: the next start lists it the same way, and says the file has been changed since",L.un.some(x=>/NV week 3/.test(x)&&/has been changed since/.test(x)),L); }
await w.locator(".sp-un",{hasText:"NV week 3"}).locator('[data-spa="open"]').click(); await until(()=>dlg(w)); { const d=await dlg(w); check("opened, it asks which to keep",d.b.join("|")==="Cancel|Open the file|Open my changes as a copy",d); }
await w.click("#dlgOk"); await until(()=>read(w,()=>!!P())); await wait(700); { const s=await say(w); check("my changes as a copy: a project of its own, never saved, up to the last value typed",/NV week 3 \(my changes\)/.test(s.name)&&s.status==="Not saved yet"&&await cell(w,3,1)===55&&await cell(w,4,1)===77,s); check("…and the file is theirs",sha(week)===theirs); }
const copy=path.join(docs,"Mine.kurve"); await k.answer("save",copy); await w.keyboard.press("Control+s"); await until(async()=>!(await say(w)).dot); { const q=(await k.asked()).find(x=>x.kind==="save"); check("Ctrl+S on it asks where, offering its name, beside the last project",q&&q.at===path.join(docs,"NV week 3 (my changes).kurve")&&fs.existsSync(copy)&&(await say(w)).name==="Mine",q); }
// Renamed by its name in the title bar.
await w.fill("#projName","Mine, second try"); await w.keyboard.press("Enter"); await until(()=>fs.existsSync(path.join(docs,"Mine, second try.kurve"))); await until(async()=>(await say(w)).name==="Mine, second try"); check("another name typed in the title bar renames the file",!fs.existsSync(copy)&&!(await say(w)).dot);
await menu(w,"File","Close project"); await until(()=>read(w,()=>hostStartShown())); { const L=await startList(w); check("Close project, with nothing unsaved: no question, and back to the start page; it has left the cache",L.un.length===1&&L.rec.some(x=>/Mine, second try/.test(x)),L); }
await w.locator(".sp-un",{hasText:"Untitled"}).locator('[data-spa="drop"]').click(); await until(()=>dlg(w)); check("Discard… says that all of it goes",/never saved to a file: all of it is gone/.test((await dlg(w)).x)); await w.click("#dlgOk"); await until(async()=>!(await startList(w)).un.length); check("…and it is gone from the list",await read(w,()=>S.projects.length===0));
await w.locator(".sp-rec",{hasText:"NV week 3"}).locator('[data-spa="pin"]').click(); await until(async()=>/NV week 3/.test((await startList(w)).rec[0])); check("a recent project pinned stands first",true);
await w.locator(".sp-rec",{hasText:"Mine, second try"}).locator('[data-spa="recent"]').click(); await until(()=>read(w,()=>!!P())); await wait(500); check("a recent project opened by a click, with the values it was saved with",await cell(w,4,1)===77&&!(await say(w)).dot);
// Something wrong in the program itself: it goes on, and says so where the page's own errors are listed, with which Kurve this is.
{ await k.main(()=>{ setTimeout(()=>{ throw new Error("for the test"); }); Promise.reject(new Error("and a promise")); }); await until(()=>read(w,()=>errLog().filter(e=>/^The program: .*(for the test|and a promise)/.test(e.text)).length===2)).catch(()=>{}); const f=path.join(data,"errors.log"), t=fs.existsSync(f)?fs.readFileSync(f,"utf8"):""; check("an error of the program: written down, listed in Preferences, and the program goes on",/for the test/.test(t)&&/and a promise/.test(t)&&await read(w,()=>errLog().filter(e=>/^The program: /.test(e.text)).length)===2,t.slice(0,300));
  const b=await read(w,()=>hostBuild()); check("which Kurve it is: version, day and commit",/^\d+\.\d+\.\d+, built .*20\d\d from [0-9a-f]{7}/.test(b),b); await read(w,()=>{ localStorage.removeItem("kurve.errors"); }); }
await shut(k); { const r=await gone(k); check("its window closed with nothing unsaved: no question",r===true,r); } errs.push(...k.errs);
{ const inside=JSON.parse((await import("node:zlib")).gunzipSync(fs.readFileSync(path.join(docs,"Mine, second try.kurve"))).toString()); check("the file holds nothing of where it was kept",!("file" in inside.project)&&!("unsaved" in inside.project)&&!JSON.stringify(inside).includes(docs)); }
check("no scraps left beside the files",!fs.readdirSync(docs).some(n=>/tmp$/.test(n)),fs.readdirSync(docs)); check("no error in the page",!errs.length,errs.slice(0,4)); done();
