import { build } from 'vite'
import { build as electronBuilder } from 'electron-builder'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8'))

async function main() {
  console.log('[build] Building renderer + electron...')
  await build({
    root,
    configFile: path.join(root, 'vite.config.electron.ts'),
  })

  console.log('[build] Packaging with electron-builder...')
  await electronBuilder({
    config: {
      ...pkg.build,
      directories: { output: 'release' },
    },
  })

  console.log('[build] Done! Check release/')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
