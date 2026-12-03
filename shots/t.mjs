
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { chromium } from "playwright";
const root = path.resolve("dist");
const types={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2"};
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory())p=path.join(root,"index.html");r.writeHead(200,{"content-type":types[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(r);});
await new Promise(r=>srv.listen(4191,r));
const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1440,height:900}});
await pg.goto("http://localhost:4191/",{waitUntil:"networkidle"});
const out=await pg.evaluate(()=>{
  const c=document.createElement("canvas"); c.width=80;c.height=60; const x=c.getContext("2d");
  const draw=(ch,f)=>{x.clearRect(0,0,80,60); x.font=f; x.fillStyle="#000"; x.fillText(ch,4,48); return c.toDataURL();};
  const F='42px "Noto Serif SC", serif';
  const F2='42px "Noto Sans SC", sans-serif';
  return {serif_bao:draw("宝",F), serif_guo:draw("国",F), serif_box:draw("\u25A1",F), sans_bao:draw("宝",F2), sans_box:draw("\u25A1",F2)};
});
const eq=(a,b)=>a===b;
console.log(JSON.stringify({serif_bao_eq_box:eq(out.serif_bao,out.serif_box),serif_bao_eq_guo:eq(out.serif_bao,out.serif_guo),sans_bao_eq_box:eq(out.sans_bao,out.sans_box)}));
await b.close(); srv.close();
