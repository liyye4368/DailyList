import { createCanvas } from 'canvas' // requires `npm install canvas`
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const resources = path.resolve(__dirname, '..', 'resources')

const SIZES = [16, 32, 48, 256]

function draw(canvas, ctx, size) {
  const s = size
  const cx = s / 2, cy = s / 2
  const r = s * 0.4

  // body
  ctx.beginPath()
  ctx.ellipse(cx, cy + s * 0.05, r, r * 0.85, 0, 0, Math.PI * 2)
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.2, r * 0.1, cx, cy, r)
  grad.addColorStop(0, '#bae6fd')
  grad.addColorStop(0.5, '#7dd3fc')
  grad.addColorStop(1, '#4cb8e0')
  ctx.fillStyle = grad
  ctx.fill()

  // eyes
  ctx.fillStyle = '#1a3a4a'
  ctx.beginPath(); ctx.ellipse(cx - r * 0.25, cy - r * 0.1, r * 0.12, r * 0.16, 0, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.ellipse(cx + r * 0.25, cy - r * 0.1, r * 0.12, r * 0.16, 0, 0, Math.PI * 2); ctx.fill()

  // highlights
  ctx.fillStyle = '#fff'
  ctx.beginPath(); ctx.arc(cx - r * 0.22, cy - r * 0.16, r * 0.06, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(cx + r * 0.28, cy - r * 0.16, r * 0.06, 0, Math.PI * 2); ctx.fill()

  // smile
  ctx.strokeStyle = '#1a3a4a'
  ctx.lineWidth = Math.max(1, s * 0.04)
  ctx.lineCap = 'round'
  ctx.beginPath(); ctx.arc(cx, cy + r * 0.1, r * 0.18, 0.1, Math.PI - 0.1); ctx.stroke()

  // blush
  ctx.fillStyle = 'rgba(255,150,170,0.4)'
  ctx.beginPath(); ctx.ellipse(cx - r * 0.45, cy + r * 0.2, r * 0.15, r * 0.1, 0, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.ellipse(cx + r * 0.45, cy + r * 0.2, r * 0.15, r * 0.1, 0, 0, Math.PI * 2); ctx.fill()
}

async function generatePNG(size) {
  const { createCanvas: cc } = await import('canvas')
  const canvas = cc(size, size)
  const ctx = canvas.getContext('2d')
  draw(canvas, ctx, size)
  const buf = canvas.toBuffer('image/png')
  fs.writeFileSync(path.join(resources, `icon-${size}.png`), buf)
  console.log(`  icon-${size}.png`)
}

console.log('Generating icons...')
// Simple fallback: generate tray.ico is a green blob PNG renamed
// For proper .ico, use a tool like png2ico or imagemagick
console.log('Run: npm install canvas  (optional, for icon generation)')
console.log('For now, the app uses a built-in fallback icon.')
