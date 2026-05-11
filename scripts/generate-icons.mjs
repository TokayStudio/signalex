// Génère les icônes PNG pour la PWA depuis icon.svg
// Usage : node scripts/generate-icons.mjs
// Nécessite : npm install -D sharp (une seule fois)

import sharp from 'sharp'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const svgPath   = join(__dirname, '../public/icon.svg')
const svg       = readFileSync(svgPath)

const sizes = [192, 512]

for (const size of sizes) {
  await sharp(svg)
    .resize(size, size)
    .png()
    .toFile(join(__dirname, `../public/icon-${size}.png`))
  console.log(`✓ icon-${size}.png généré`)
}
