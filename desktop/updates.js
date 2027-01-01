/* The one thing Kurve asks of the network (DESKTOP_SPEC decision 4): at its start and at most once a day, whether GitHub's public
   list of Kurve's releases has a newer one. In a session of its own that can reach that address and no other; switched off in
   Preferences. A new version is said; an unsigned program installs nothing. */
"use strict";
const {session}=require("electron");
const ASK="https://api.github.com/repos/osama-sab/kurve/releases/latest", PAGE="https://github.com/osama-sab/kurve/releases", DAY=864e5;
const nums=v=>{ const m=/^v?(\d+)\.(\d+)\.(\d+)/.exec(String(v||"")); return m?m.slice(1).map(Number):null; };
function newer(a,b){ const x=nums(a), y=nums(b); if(!x||!y) return false; for(let i=0;i<3;i++) if(x[i]!==y[i]) return x[i]>y[i]; return false; }
class Updates{
  constructor(o){ Object.assign(this,o,{found:null,ask:ASK}); }
  async look(now){ if(!this.on()||(!now&&Date.now()-this.last()<DAY)) return null; this.looked(Date.now());
    try{ const ses=session.fromPartition("updates"); if(!this.ready){ this.ready=true; ses.setSpellCheckerEnabled(false); ses.webRequest.onBeforeRequest((d,cb)=>cb({cancel:d.url!==this.ask})); }
      const r=await ses.fetch(this.ask,{headers:{accept:"application/vnd.github+json","user-agent":"Kurve"},redirect:"error",credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(15000)}); if(!r.ok) return null; const j=await r.json();
      if(j&&!j.draft&&!j.prerelease&&newer(j.tag_name,this.version)){ this.found={version:nums(j.tag_name).join("."),what:String(j.name||"").slice(0,120)}; this.tell(this.found); } return this.found; }catch(e){ return null; } } }
Updates.PAGE=PAGE; Updates.newer=newer; Updates.ASK=ASK;
module.exports=Updates;
