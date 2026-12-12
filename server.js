const http = require('node:http');
const fs = require('node:fs');
const crypto = require('node:crypto');
const page = fs.readFileSync(__dirname + '/index.html');
const password = process.env.GAME_PASSWORD;
if (!password || password.length < 12) { console.error('Set GAME_PASSWORD to at least 12 characters.'); process.exit(1); }
const expected = crypto.createHash('sha256').update('player:'+password).digest();
http.createServer((req,res)=>{
  res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const header=req.headers.authorization||'';
  const supplied=crypto.createHash('sha256').update(header.startsWith('Basic ')?Buffer.from(header.slice(6),'base64'):Buffer.from('')).digest();
  if (!crypto.timingSafeEqual(supplied,expected)) {
    res.writeHead(401,{'WWW-Authenticate':'Basic realm="Second Season", charset="UTF-8"','Content-Type':'text/plain; charset=utf-8'}); return res.end('Private game. Sign in to continue.');
  }
  if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405);return res.end();}
  if (req.url.split('?')[0] !== '/' && req.url.split('?')[0] !== '/index.html') {res.writeHead(404);return res.end();}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(req.method==='HEAD'?undefined:page);
}).listen(process.env.PORT||3000,'0.0.0.0');
