import { spawn } from 'node:child_process'
import { createServer } from 'vite'
import electron from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

async function main() {
  const server = await createServer({
    root,
    configFile: path.join(root, 'vite.config.electron.ts'),
  })
  await server.listen()
  const { port } = server.config.server
  const url = `http://localhost:${port}`

  const proc = spawn(electron, ['.'], {
    cwd: root,
    env: { ...process.env, VITE_DEV_SERVER_URL: url },
    stdio: 'inherit',
    shell: true,
  })

  proc.on('close', () => {
    server.close()
    process.exit(0)
  })
}

main()
