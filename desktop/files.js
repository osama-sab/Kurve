/* Files, by themselves so that a test needs no window (DESKTOP_SPEC, D.1): written beside the old one and then put in its place,
   the save before kept in the program's folder, and the list of recent projects. Each function gives what happened as an object
   and never throws for what can happen to a file: {error} is said to the person as it stands. */
"use strict";
const fs=require("node:fs"), fsp=fs.promises, path=require("node:path"), crypto=require("node:crypto");
// What the system says, in words.
function why(e){ const c=e&&e.code; return c==="ENOENT"?"it is not there any more":c==="EACCES"||c==="EPERM"?"the computer does not allow it (read only, or open in another program)":c==="EBUSY"?"another program is using it":c==="ENOSPC"?"the disk is full":c==="EROFS"?"the disk can only be read":c==="EISDIR"?"it is a folder":c==="ENAMETOOLONG"?"the name is too long":c==="ENETUNREACH"||c==="EHOSTDOWN"||c==="ENOTCONN"||c==="EIO"?"the drive does not answer":String(e&&e.message||e); }
const stamp=(p,s)=>({path:p,name:path.basename(p),size:s.size,mtime:Math.round(s.mtimeMs)}), codeOf=b=>crypto.createHash("sha256").update(b).digest("hex").slice(0,32);
/* Is the file `p` another than `was` {size, mtime, sha}, as it was last read or written? A network drive rounds the time it gives a
   file, a sync program touches it: another time alone is no change while what is in the file is the same. */
async function moved(p,was,s){ if(s.size!==was.size) return true; if(Math.abs(s.mtime-was.mtime)<=1) return false; if(!was.sha) return true; try{ return codeOf(await fsp.readFile(p))!==was.sha; }catch(e){ return true; } }
async function stat(p,was){ try{ const s=await fsp.stat(p); if(!s.isFile()) return {error:"it is a folder"}; const r=stamp(p,s); if(was) r.moved=await moved(p,was,r); return r; }catch(e){ return e&&e.code==="ENOENT"?{missing:true}:{error:why(e)}; } }
// The path as the disk has it, so that one file opened by two names is one file.
async function real(p){ p=path.resolve(String(p)); try{ return await fsp.realpath(p); }catch(e){ return p; } }
async function read(p,max){ try{ const s=await fsp.stat(p); if(!s.isFile()) return {error:"it is a folder"}; if(max&&s.size>max) return {error:`it is larger than ${Math.round(max/1e6)} MB`}; const b=await fsp.readFile(p); return Object.assign(stamp(p,s),{sha:codeOf(b),bytes:b}); }catch(e){ return {error:why(e),missing:e&&e.code==="ENOENT"}; } }
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* Written whole beside the file and then renamed onto it: a power cut leaves the old file or the new one. A scanner or a sync
   program can hold the old one for a moment (Windows): tried again for two seconds, then written straight into it, which such a
   program allows where a rename is not. */
async function put(p,bytes){ const tmp=path.join(path.dirname(p),`.${path.basename(p).slice(0,80)}.${crypto.randomBytes(4).toString("hex")}.tmp`);
  let mode=null; try{ const s=await fsp.stat(p); mode=s.mode; await fsp.access(p,fs.constants.W_OK); }catch(e){ if(e&&e.code!=="ENOENT") throw e; }
  try{ const h=await fsp.open(tmp,"wx"); try{ await h.writeFile(bytes); await h.sync(); }finally{ await h.close(); } if(mode!=null) await fsp.chmod(tmp,mode).catch(()=>{});
    for(let i=0;;i++){ try{ await fsp.rename(tmp,p); return; }catch(e){ if(!["EPERM","EACCES","EBUSY"].includes(e.code)||i>=10) throw e; await sleep(200); } } }
  catch(e){ await fsp.rm(tmp,{force:true}).catch(()=>{}); if(["EPERM","EACCES","EBUSY"].includes(e.code)){ const h=await fsp.open(p,"r+"); try{ await h.truncate(0); await h.writeFile(bytes); await h.sync(); }finally{ await h.close(); } return; } throw e; } }
const ours=f=>fsp.chmod(f,0o600).catch(()=>{});
const keyOf=p=>crypto.createHash("sha256").update(process.platform==="win32"?p.toLowerCase():p).digest("hex").slice(0,32);
/* A project saved. `expect` {size, mtime, sha} is the file as the project last knew it: another by now is said ({changed}) and nothing
   written, unless `force`. The file as it was goes into `prevDir`, one a project: taken beforehand, and in its place only once the new
   one is written, so that a save that fails takes nothing from the one kept. A copy that is ours can be replaced, whatever the file allows. */
async function save(p,bytes,{expect,force,prevDir}={}){ const now=await stat(p); if(now.error) return {error:now.error};
  if(!force&&expect){ if(now.missing) return {missing:true}; if(await moved(p,expect,now)) return {changed:true,mtime:now.mtime}; }
  let k=null; const drop=()=>fsp.rm(k+".new",{force:true}).catch(()=>{});
  try{ if(prevDir&&!now.missing){ await fsp.mkdir(prevDir,{recursive:true}); k=path.join(prevDir,keyOf(p)); await ours(k+".new"); await drop(); await fsp.copyFile(p,k+".new"); await ours(k+".new"); } }
  catch(e){ if(!force) return {error:`the save before could not be kept: ${why(e)}`}; k=null; }
  try{ await put(p,bytes); }catch(e){ if(k) await drop(); return {error:why(e)}; }
  if(k) try{ await ours(k+".kurve"); await fsp.rename(k+".new",k+".kurve"); await fsp.writeFile(k+".json",JSON.stringify({path:p,at:now.mtime,size:now.size})); }catch(e){ await drop(); }
  const s=await stat(p); return s.error||s.missing?{error:s.error||"it is not there after writing it"}:{file:Object.assign(s,{sha:codeOf(bytes)})}; }
async function previous(p,prevDir,withBytes){ const k=path.join(prevDir,keyOf(p)); try{ const m=JSON.parse(await fsp.readFile(k+".json","utf8")); if(!withBytes){ await fsp.access(k+".kurve"); return {at:m.at}; } return {at:m.at,bytes:await fsp.readFile(k+".kurve")}; }catch(e){ return null; } }
// A file given another name where it is; a name that is taken refused.
async function rename(p,name,prevDir){ const q=path.join(path.dirname(p),name); if(q===p) return stat(p);
  const same=q.toLowerCase()===p.toLowerCase(), there=await stat(q); if(!same&&!there.missing) return {error:`there is a file named ${name} already`};
  for(let i=0;;i++){ try{ await fsp.rename(p,q); break; }catch(e){ if(!["EPERM","EACCES","EBUSY"].includes(e.code)||i>=10) return {error:why(e)}; await sleep(200); } }   // a scanner looking at what was just saved
  if(prevDir){ const a=path.join(prevDir,keyOf(p)), b=path.join(prevDir,keyOf(q)); for(const x of [".kurve",".json"]) await fsp.rename(a+x,b+x).catch(()=>{}); }
  return stat(q); }
// A name the page gave for a file in a folder the person chose: a name, never a path.
const plainName=n=>typeof n==="string"&&n.length>0&&n.length<=240&&n!=="."&&n!==".."&&!/[\\/:*?"<>|\u0000-\u001f]/.test(n);
/* The recent projects, newest first, pinned ones kept whatever their age: {path, name, at, holds, pic, pin}. Kept in one small
   file, written whole; one that does not read is an empty list. */
class Recent{
  constructor(file){ this.file=file; this.list=[]; try{ const j=JSON.parse(fs.readFileSync(file,"utf8")); if(Array.isArray(j)) this.list=j.filter(q=>q&&typeof q.path==="string"&&path.isAbsolute(q.path)).map(q=>({path:q.path,name:String(q.name||path.basename(q.path)),at:+q.at||0,holds:String(q.holds||"").slice(0,200),pic:typeof q.pic==="string"&&/^data:image\/(png|webp);base64,/.test(q.pic)?q.pic:"",pin:!!q.pin})); }catch(e){} }
  keep(){ this.list.sort((a,b)=>b.at-a.at); let n=0; this.list=this.list.filter(q=>q.pin||++n<=40); try{ fs.mkdirSync(path.dirname(this.file),{recursive:true}); fs.writeFileSync(this.file+".new",JSON.stringify(this.list)); fs.renameSync(this.file+".new",this.file); }catch(e){} return this.list; }
  put(p,o){ let q=this.list.find(z=>z.path===p); if(!q) this.list.push(q={path:p,name:path.basename(p),at:0,holds:"",pic:"",pin:false}); q.name=path.basename(p); if(o.at!==0) q.at=o.at||Date.now(); if(typeof o.holds==="string") q.holds=o.holds.slice(0,200); if(typeof o.pic==="string"&&o.pic.length<400000&&(o.pic===""||/^data:image\/(png|webp);base64,/.test(o.pic))) q.pic=o.pic; return this.keep(); }
  pin(p,on){ const q=this.list.find(z=>z.path===p); if(q) q.pin=!!on; return this.keep(); }
  drop(p){ this.list=this.list.filter(z=>z.path!==p); return this.keep(); }
  move(p,q){ const r=this.list.find(z=>z.path===p); this.list=this.list.filter(z=>z.path!==q||z===r); if(r){ r.path=q; r.name=path.basename(q); } return this.keep(); } }
module.exports={why,stat,real,read,put,save,previous,rename,plainName,Recent,keyOf};
