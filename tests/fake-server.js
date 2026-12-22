const path=require("path");
const root=require("path").join(__dirname,"..");
const man=require(root+"/scripts/demo-manifest.json");
const nw=new Set(require('../scripts/assets/studio7').list.map(x=>x[0]));let oi=0,ni=0;const oldN=man.filter(m=>!nw.has(m.title)).length;let rows=man.map((m,i)=>({id:nw.has(m.title)?oldN+(++ni):oldN-(oi++),downloads:i%9===0?3+i:0,likes:0,created_at:new Date(2026,11,1,0,0,-i).toISOString(),published:true,updated_at:new Date().toISOString(),...m}));
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function rpcSearch(a){let r=rows.filter(x=>x.published);
 if(a.cat)r=r.filter(x=>x.category===a.cat); if(a.fmt)r=r.filter(x=>x.format===a.fmt); if(a.ids)r=r.filter(x=>a.ids.includes(x.id));
 const terms=norm(a.q||"").split(/\s+/).filter(Boolean).map(t=>t.replace(/[^a-z0-9]/g,"")).filter(Boolean);
 r=r.filter(x=>{const h=norm(x.title+" "+x.tags.join(" ")+" "+x.category);return terms.every(t=>h.includes(t))});
 const s=a.sort_by; r=[...r].sort((p,q)=>s==="downloads"||s==="popular"?q.downloads-p.downloads||q.id-p.id:q.id-p.id);
 return {total:r.length,items:r.slice(a.off,a.off+a.lim)};}
const TOK="TESTTOKEN-0123456789";
function qb(){let f=[],ord=null,lim=1e9,neq=null,single=false;
 const o={select(){return o},eq(k,v){f.push(r=>r[k]===v);return o},neq(k,v){f.push(r=>r[k]!==v);return o},order(k,opt){ord=[k,opt];return o},limit(n){lim=n;return o},
  maybeSingle(){single=true;return o},
  then(res){let r=rows.filter(x=>x.published&&f.every(g=>g(x)));if(ord)r=[...r].sort((a,b)=>(b[ord[0]]-a[ord[0]])*(ord[1]&&ord[1].ascending===false?1:1));r=r.slice(0,lim);res({data:single?(r[0]||null):r,error:null})}};return o;}
const fake={sb:()=>({from:()=>qb(),rpc:async(fn,a)=>{
 if(fn==="ga_search_assets")return{data:rpcSearch(a)};
 if(fn==="ga_bump"){const r=rows.find(x=>x.id===a.asset_id);if(!r)return{data:null};r[a.col]+=a.delta;return{data:r[a.col]};}
 if(fn.startsWith("ga_admin")){if(a.p_token!==TOK)return{error:{code:"42501"}};
  if(fn==="ga_admin_stats")return{data:{total:rows.length,published:rows.filter(x=>x.published).length,drafts:rows.filter(x=>!x.published).length,downloads:5,likes:0,bytes:1e7,byCategory:[{name:"Mockups",count:12,downloads:3}],byFormat:[{name:"psd",count:228}],top:[]}};
  if(fn==="ga_admin_list"){const r=rows.filter(x=>(!a.q||norm(x.title).includes(norm(a.q)))&&(a.st==="all"||(a.st==="published")===x.published));return{data:{total:r.length,items:r.slice(a.off,a.off+a.lim)}};}
  if(fn==="ga_admin_update"){const r=rows.find(x=>x.id===a.p_id);if(!r)return{data:null};Object.assign(r,a.p);return{data:r};}
  if(fn==="ga_admin_delete"){const i=rows.findIndex(x=>x.id===a.p_id);if(i<0)return{data:null};const [r]=rows.splice(i,1);return{data:{file_path:r.file_path,thumb_path:r.thumb_path}};}}
 return{data:null};}}),bucket:()=>{throw Object.assign(new Error("off"),{status:503})},publicUrl:p=>p,baseUrl:()=>"",hasServiceKey:()=>false};
const sp=require.resolve(root+"/lib/supabase");
require.cache[sp]={id:sp,filename:sp,loaded:true,exports:fake};
process.env.ADMIN_TOKEN=TOK;
const app=require(root+"/server.js");
app.listen(process.env.TEST_PORT||3111,()=>console.log("up"));
