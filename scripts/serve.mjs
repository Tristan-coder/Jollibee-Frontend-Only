import { createServer } from 'node:http';
import { existsSync,statSync,createReadStream } from 'node:fs';
import { extname,resolve,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../dist',import.meta.url));
const port=Number(process.env.PORT||4181);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.png':'image/png'};
const index=resolve(root,'index.html');
if(!existsSync(index)){console.error('The dist folder is missing. Extract all files or run npm run build.');process.exit(1);}
createServer((req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  let path;
  try{path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
  if(path.includes('\\')||path.includes('\0')){res.writeHead(400).end();return;}
  const local=resolve(root,'.'+path);
  if(local!==root&&!local.startsWith(root+sep)){res.writeHead(403).end();return;}
  const file=existsSync(local)&&statSync(local).isFile()?local:!extname(path)?index:null;
  if(!file){res.writeHead(404).end('Not found');return;}
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':statSync(file).size,'X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')res.end();else createReadStream(file).on('error',()=>res.destroy()).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('Smart City demo: http://127.0.0.1:'+port)).on('error',e=>{console.error(e.message);process.exitCode=1;});
