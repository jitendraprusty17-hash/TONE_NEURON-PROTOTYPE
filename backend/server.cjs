const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { analyze } = require('../shared/coach.js')

const frontend = path.resolve(__dirname, '../frontend')
const types = {
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
}
const files = new Map()
for (const name of ['app.js', 'voice.js', 'sample.js', 'style.css', ...fs.readdirSync(path.join(frontend, 'assets')).map(name => 'assets/' + name)]) {
  if (!Object.hasOwn(types, path.extname(name))) continue
  files.set('/' + name, path.join(frontend, name))
  files.set('/frontend/' + name, path.join(frontend, name))
}
files.set('/shared/coach.js', path.resolve(__dirname, '../shared/coach.js'))
const home = fs.readFileSync(path.join(frontend, 'index.html'), 'utf8')
  .replace('<head>', '<head><meta name="coach-api" content="/api/analyze">')

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(value))
}

async function handleAnalysis(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Use POST' })
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    return json(res, 415, { error: 'Expected JSON' })
  }
  let body = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    body += chunk
    if (body.length > 8192) return json(res, 413, { error: 'Request too large' })
  }
  let input
  try {
    input = JSON.parse(body)
  } catch {
    return json(res, 400, { error: 'Invalid JSON' })
  }
  if (typeof input?.text !== 'string' || input.text.length > 1000) {
    return json(res, 400, { error: 'Expected up to 1000 characters of text' })
  }
  json(res, 200, analyze(input.text))
}

const server = http.createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  const route = req.url.split('?')[0]
  if (route === '/api/analyze') {
    handleAnalysis(req, res).catch(() => {
      if (!res.headersSent) json(res, 500, { error: 'Analysis unavailable' })
    })
    return
  }
  if (!['GET', 'HEAD'].includes(req.method)) return json(res, 405, { error: 'Use GET' })
  if (['/', '/index.html', '/frontend/', '/frontend/index.html'].includes(route)) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    return res.end(home)
  }
  const file = files.get(route)
  if (!file) return json(res, 404, { error: 'Page not found' })
  res.setHeader('Content-Type', types[path.extname(file)])
  fs.createReadStream(file).on('error', () => res.destroy()).pipe(res)
})

if (require.main === module) {
  const launch = process.argv.includes('--open') && process.platform === 'win32'
  server.listen(launch ? 0 : Number(process.env.PORT || 4173), '127.0.0.1', () => {
    const url = 'http://127.0.0.1:' + server.address().port
    console.log('Tone Neuron is ready at ' + url)
    console.log('Press Ctrl+C to stop the demo.')
    if (launch) {
      const { execFile } = require('node:child_process')
      execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url], error => {
        if (error) console.log('Open ' + url + ' in your browser.')
      })
    }
  })
}
module.exports = server
