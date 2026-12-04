import {createServer} from 'node:http';
import {readFile,realpath} from 'node:fs/promises';
import {dirname,join,relative,isAbsolute,extname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=await realpath(dirname(fileURLToPath(import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
function contained(path) {
  const fragment=relative(root,path);
  return !isAbsolute(fragment)&&!fragment.split(/[\\/]/).includes('..');
}

const server=createServer(async (request,response)=>{
  if(!['GET','HEAD'].includes(request.method)){response.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  try {
    const url=new URL(request.url,'http://127.0.0.1');
    const route=decodeURIComponent(url.pathname).replace(/^[/\\]+/,'')||'login.html';
    const path=join(root,route);
    const type=types[extname(path).toLowerCase()];
    if(!type||!contained(path)){response.writeHead(404).end();return;}
    const resolved=await realpath(path);
    if(!contained(resolved)){response.writeHead(404).end();return;}
    const content=await readFile(resolved);
    response.writeHead(200,{'Content-Type':type,'Content-Length':content.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    response.end(request.method==='HEAD'?undefined:content);
  } catch(error) {
    response.writeHead(error instanceof URIError?400:404).end();
  }
});
server.listen(4102,'127.0.0.1',()=>console.log('韬沃 BBC 方案 B · http://127.0.0.1:4102/login.html'));
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close());

