/* What the page is lent (DESKTOP_SPEC §5): window.kurveHost, a call to main.js for each thing and nothing of the computer besides.
   Files come as {name, bytes}; main.js decides what may be read or written. */
"use strict";
const {contextBridge,ipcRenderer,webUtils}=require("electron");
const arg=(process.argv||[]).find(a=>a.startsWith("--kurve=")); let info={}; try{ info=JSON.parse(decodeURIComponent(arg.slice(8))); }catch(e){}
const NAMES=["start","openDialog","open","pick","pickFolder","askSave","save","previous","read","stat","rename","show","recent","recentPut","pin","forget","state","windows","focus","window","theme","zoom","full","heard","written","stay","closed","quit","quitWith","outFolder","outHas","outWrite","outRead","saveFile","updates","releases","job","jobDone"];
const EV=new Set(["open","data","say","closing","quitting","windows","recent","zoom","full","update","ending","wrong"]), on={};
ipcRenderer.on("kurve:event",(e,name,a)=>{ if(EV.has(name)) (on[name]||[]).forEach(f=>{ try{ f(a); }catch(x){ setTimeout(()=>{ throw x; }); } }); });
const host={info,on(name,fn){ if(EV.has(name)&&typeof fn==="function") (on[name]=on[name]||[]).push(fn); },
  // A project dropped on the window: its path, which only a real drop has.
  dropped(file){ let p=""; try{ p=webUtils.getPathForFile(file); }catch(e){} return p?ipcRenderer.invoke("kurve:call","dropped",{path:p}):Promise.resolve({error:"Its place on the disk is not known."}); }};
NAMES.forEach(n=>{ host[n]=a=>ipcRenderer.invoke("kurve:call",n,a); });
contextBridge.exposeInMainWorld("kurveHost",host);
