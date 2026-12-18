import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.geojson':'application/geo+json', '.json':'application/json' }
const port = Number(process.env.PORT || 4173)

createServer(async (req, res) => {
  const path = req.url === '/' ? '/index.html' : req.url
  if (req.method !== 'GET' || !/^\/(?:(?:index|game)\.html|assets\/(?:styles|game)\.css|src\/(?:game\/)?[\w-]+\.js|data\/[\w-]+\.(?:geo)?json|dist\/(?:explorer|game)\.html)$/.test(path)) {
    res.writeHead(404).end()
    return
  }
  try {
    const file = await readFile(new URL('..' + path, import.meta.url))
    res.writeHead(200, { 'Content-Type': types[extname(path)] + '; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(file)
  } catch {
    res.writeHead(404).end()
  }
}).listen(port, '127.0.0.1', () => console.log('Explorer running at http://127.0.0.1:' + port))
