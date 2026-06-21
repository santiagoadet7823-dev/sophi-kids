// Genera los íconos PWA (oso teddy de marca) para las dos apps.
// Uso: npm run icons   (requiere la devDependency `sharp`)
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(__dirname, '../public/icons')

// Tienda = rosa de marca · Gestión = madera/caramelo + badge de "panel"
const THEMES = {
  tienda:  { bg1: '#f6b8d0', bg2: '#e87aa6', innerEar: '#fbd0e0', badge: false },
  gestion: { bg1: '#caa06f', bg2: '#8a5c32', innerEar: '#e7cdb0', badge: true },
}

const bear = ({ innerEar }) => `
  <g>
    <circle cx="168" cy="150" r="64" fill="#ffffff"/>
    <circle cx="344" cy="150" r="64" fill="#ffffff"/>
    <circle cx="168" cy="150" r="33" fill="${innerEar}"/>
    <circle cx="344" cy="150" r="33" fill="${innerEar}"/>
    <circle cx="256" cy="292" r="162" fill="#ffffff"/>
    <ellipse cx="256" cy="348" rx="80" ry="64" fill="#fbeef4"/>
    <circle cx="210" cy="272" r="17" fill="#5a3b2a"/>
    <circle cx="302" cy="272" r="17" fill="#5a3b2a"/>
    <ellipse cx="256" cy="322" rx="25" ry="18" fill="#5a3b2a"/>
    <path d="M256 340 v16" stroke="#5a3b2a" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M256 356 q-18 16 -34 3" stroke="#5a3b2a" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M256 356 q18 16 34 3" stroke="#5a3b2a" stroke-width="7" stroke-linecap="round" fill="none"/>
  </g>`

// Glyph tipo "panel/lista" para diferenciar la app de Gestión.
const badgeGlyph = () => `
  <g>
    <circle cx="398" cy="398" r="80" fill="#ffffff"/>
    <g stroke="#8a5c32" stroke-width="14" stroke-linecap="round">
      <path d="M372 372 h52"/>
      <path d="M372 398 h52"/>
      <path d="M372 424 h36"/>
    </g>
  </g>`

function svg({ size, bg1, bg2, innerEar, badge, fullBleed, shrink }) {
  const grad = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>`
  const bg = fullBleed
    ? `<rect x="0" y="0" width="512" height="512" fill="url(#g)"/>`
    : `<rect x="14" y="14" width="484" height="484" rx="108" fill="url(#g)"/>`
  const content = `${bear({ innerEar })}${badge ? badgeGlyph() : ''}`
  const inner = shrink
    ? `<g transform="translate(256 256) scale(0.76) translate(-256 -256)">${content}</g>`
    : content
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">${grad}${bg}${inner}</svg>`
}

await mkdir(OUT, { recursive: true })
for (const [name, th] of Object.entries(THEMES)) {
  const variants = [
    { file: `${name}-192.png`,          size: 192, fullBleed: false, shrink: false },
    { file: `${name}-512.png`,          size: 512, fullBleed: false, shrink: false },
    { file: `${name}-maskable-512.png`, size: 512, fullBleed: true,  shrink: true  },
    { file: `${name}-apple-180.png`,    size: 180, fullBleed: true,  shrink: false },
  ]
  for (const v of variants) {
    const code = svg({ size: v.size, ...th, fullBleed: v.fullBleed, shrink: v.shrink })
    await sharp(Buffer.from(code)).png().toFile(resolve(OUT, v.file))
    console.log('✓', v.file)
  }
}
console.log('Íconos generados en public/icons/')
