import { createServer } from 'node:http'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'

// Resolved by the alias in vite.config.js to app/javascript/src/components.
import TodoItem from 'Components/TodoItem.vue'

const components = new Map(Object.entries({
  TodoItem
}))

// Must match ssr_server_url in app/helpers/vue_ssr_helper.rb.
const PORT = 3030

async function render ({ name, data }) {
  const component = components.get(name)
  if (!component) return { name, html: null, error: `Component "${name}" not registered` }

  const start = performance.now()
  try {
    // A new app for each render, so no state leaks between requests.
    const html = await renderToString(createSSRApp(component, data))
    return { name, html, duration: performance.now() - start }
  } catch (error) {
    console.error(error)
    return { name, html: null, error: error.message }
  }
}

// Same request and response shape as hypernova's /batch endpoint:
// { "0": { name, data }, ... } => { results: { "0": { name, html, duration }, ... } }
async function renderBatch (jobs) {
  const entries = await Promise.all(
    Object.entries(jobs).map(async ([key, job]) => [key, await render(job)])
  )
  return { results: Object.fromEntries(entries) }
}

async function readJson (req) {
  let body = ''
  for await (const chunk of req) body += chunk
  return JSON.parse(body)
}

function send (res, status, body, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type })
  res.end(type === 'application/json' ? JSON.stringify(body) : body)
}

createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') return send(res, 200, 'OK', 'text/plain')
  if (req.method !== 'POST' || req.url !== '/batch') return send(res, 404, { error: 'Not found' })

  let jobs
  try {
    jobs = await readJson(req)
  } catch {
    return send(res, 400, { error: 'Body must be JSON' })
  }

  send(res, 200, await renderBatch(jobs))
}).listen(PORT, '127.0.0.1', () => {
  console.log(`SSR server listening on http://127.0.0.1:${PORT}`)
})
