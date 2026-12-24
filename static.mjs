// Dependency-free localhost SPA preview. Serves build artifacts only; no backend.
// For production use a real reverse proxy, TLS, identity provider and API.
import http from 'node:http'
import { createReadStream } from 'node:fs'
import { stat, realpath } from 'node:fs/promises'
import path from 'node:path'
const root = await realpath(path.resolve(process.argv[2] || ''))
const port = Number(process.argv[3])
const types = {
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png',
 '.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon',
 '.woff':'font/woff','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8',
 '.mp4':'video/mp4','.webm':'video/webm','.pdf':'application/pdf'
}
const server = http.createServer(async (req,res) => {
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  const end = code => {res.writeHead(code);res.end()}
  if (!['localhost','127.0.0.1'].includes(req.headers.host?.split(':')[0])) return end(403)
  if (!['GET','HEAD'].includes(req.method)) return end(405)
  try {
    const u = new URL(req.url,'http://localhost')
    const requested = path.resolve(root,'.'+decodeURIComponent(u.pathname))
    if (requested !== root && !requested.startsWith(root+path.sep)) return end(403)
    let file = requested
    let info = await stat(file).catch(()=>null)
    if (info?.isDirectory()) {file=path.join(file,'index.html');info=await stat(file).catch(()=>null)}
    if (!info?.isFile()) {
      // Vite SPA routes are extensionless. Never send HTML for missing assets.
      if (path.extname(u.pathname)) return end(404)
      file=path.join(root,'index.html');info=await stat(file)
    }
    const resolved = await realpath(file)
    if (!resolved.startsWith(root+path.sep)) return end(403)
    res.writeHead(200,{'Content-Type':types[path.extname(file).toLowerCase()]||'application/octet-stream','Content-Length':info.size,'Cache-Control':'no-cache'})
    if (req.method === 'HEAD') return res.end()
    createReadStream(resolved).on('error',()=>res.destroy()).pipe(res)
  } catch {end(400)}
})
server.listen(port,'127.0.0.1',()=>console.log('Local SPA: http://localhost:'+port))
