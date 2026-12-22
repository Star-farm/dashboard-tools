import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 4174, strictPort: false } })
try {
  await server.listen()
  const address = server.resolvedUrls?.local[0]
  if (!address) throw new Error('Vite did not publish a local address')
  console.log(`Running Playwright against ${address}`)
  const tests = spawn(process.execPath, ['node_modules/playwright/cli.js', 'test', ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: { ...process.env, DASHBOARD_E2E_URL: address },
  })
  const [code] = await once(tests, 'exit')
  process.exitCode = code ?? 1
} finally {
  await server.close()
}
