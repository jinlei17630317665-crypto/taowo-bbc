import {createServer} from 'node:http';
import {readFile,realpath} from 'node:fs/promises';
import {dirname,extname,isAbsolute,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';

const root=await realpath(dirname(fileURLToPath(import.meta.url)));
const port=4173;
const origin='http://127.0.0.1:'+port;
const mime={
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8',
  '.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'
};
const pages=new Map([
  ['','login.html'],['login','login.html'],['admin','admin.html'],
  ['pc','store-pc.html'],['h5','store-h5.html']
]);
const roots=new Set(['assets','styles','src']);
const entries=new Set(pages.values());
const safePath=path=>{
  const local=relative(root,path);
  return Boolean(local)&&!isAbsolute(local)&&!local.split(/[\\/]/).includes('..');
};

const server=createServer(async (req,res)=>{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  try {
    const incoming=new URL(req.url,origin);
    const requested=decodeURIComponent(incoming.pathname).replace(/^\/+/,'');
    const link=pages.get(requested.replace(/\/$/,''))??requested;
    const path=join(root,link);
    const contentType=mime[extname(path).toLowerCase()];
    if((!entries.has(link)&&!roots.has(link.split('/')[0]))||!safePath(path)||!contentType) {
      res.writeHead(404).end();
      return;
    }
    const file=await realpath(path);
    if(!safePath(file)){res.writeHead(404).end();return;}
    const bytes=await readFile(file);
    res.writeHead(200,{
      'Content-Type':contentType,'Content-Length':bytes.length,
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'
    });
    res.end(req.method==='HEAD'?undefined:bytes);
  } catch(error) {
    res.writeHead(error instanceof URIError?400:404).end();
  }
});

server.listen(port,'127.0.0.1',()=>{
  const entry=origin+'/login.html';
  console.log('韬沃 BBC 多商户商城系统 · '+entry);
  if(!process.argv.includes('--open'))return;
  const [executable,args]=process.platform==='win32'
    ? ['rundll32.exe',['url.dll,FileProtocolHandler',entry]]
    : process.platform==='darwin' ? ['open',[entry]] : ['xdg-open',[entry]];
  const browser=spawn(executable,args,{windowsHide:true,stdio:'ignore',detached:true});
  browser.on('error',()=>console.log('请在浏览器打开 '+entry));
  browser.unref();
});
server.on('error',error=>{
  console.error(error.code==='EADDRINUSE'?'4173 端口正在使用，请先退出已有预览。':error.message);
  process.exitCode=1;
});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close());

