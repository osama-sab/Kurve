/* Builds what people get, into dist/:  node dist.mjs win | linux
     win    Kurve-<version>-setup.exe, the installer, and Kurve-<version>-portable.zip, a folder that runs where nothing may be
            installed and keeps its cache beside itself (the file `portable` in it says so to main.js). Needs no Windows and no wine:
            the one step that would run the installer to get its uninstaller reads it out of the file instead, as on a Mac.
     linux  Kurve-<version>-linux.AppImage
   Unsigned: for testing (DESKTOP_SPEC decision 1). */
import {execFileSync} from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import {createRequire} from "node:module"; import {createHash} from "node:crypto"; import {fileURLToPath} from "node:url";
const here=path.dirname(fileURLToPath(import.meta.url)), require=createRequire(import.meta.url), what=process.argv[2]||(process.platform==="win32"?"win":"linux"), v=JSON.parse(fs.readFileSync(path.join(here,"package.json"),"utf8")).version, out=path.join(here,"dist");
execFileSync(process.execPath,["prepare.mjs"],{cwd:here,stdio:"inherit"}); process.chdir(here);
const {build,Platform,Arch}=require("electron-builder"), {WineVmManager}=require("app-builder-lib/out/vm/WineVm.js"), {UninstallerReader}=require("app-builder-lib/out/targets/nsis/nsisUtil.js");
if(process.platform!=="win32") WineVmManager.prototype.exec=async f=>{ const to=path.join(path.dirname(f),path.basename(f,"exe")+"__uninstaller.exe"); await UninstallerReader.exec(f,to); if(!(fs.statSync(to).size>1e5)) throw new Error("no uninstaller in "+f); };
const make=(p,t)=>build({targets:p.createTarget(t,Arch.x64),config:"electron-builder.json",publish:"never"}); fs.rmSync(out,{recursive:true,force:true});
if(what==="win"){ await make(Platform.WINDOWS,"nsis");
  const from=path.join(out,"win-unpacked"), to=path.join(out,"portable","Kurve"); fs.mkdirSync(path.dirname(to),{recursive:true}); fs.renameSync(from,to); fs.writeFileSync(path.join(to,"portable"),"Kurve keeps its cache in the folder \"Kurve data\" beside this file. Delete this file to keep it in your Windows profile instead.\r\n");
await require("app-builder-lib/out/targets/archive.js").archive("zip",path.join(out,`Kurve-${v}-portable.zip`),to,{compression:"normal",withoutDir:false}); }
else await make(Platform.LINUX,"AppImage");
for(const f of fs.readdirSync(out).filter(n=>/\.(exe|zip|AppImage)$/.test(n))){ const b=fs.readFileSync(path.join(out,f)); console.log(`${f}  ${(b.length/1e6).toFixed(0)} MB  sha256 ${createHash("sha256").update(b).digest("hex")}`); }
