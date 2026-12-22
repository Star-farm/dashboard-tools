import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const input = new URL('../src/assets/mekong-landscape.jpg', import.meta.url)
const output = new URL('../src/assets/hero/', import.meta.url)
await mkdir(output, { recursive: true })

for (const [name, widths, square] of [
  ['landscape', [1280, 1920, 2560], false],
  ['mobile', [640, 960, 1280], true],
]) {
  for (const width of widths) {
    const filename = `${name}-${width}.webp`
    const result = await sharp(fileURLToPath(input))
      .resize({ width, ...(square ? { height: width, fit: 'cover', position: 'centre' } : {}), withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toFile(fileURLToPath(new URL(filename, output)))
    console.log(`${filename}: ${result.width} x ${result.height}, ${(result.size / 1000).toFixed(1)} kB`)
  }
}

const home = new URL('../src/assets/home/', import.meta.url)
await mkdir(home, { recursive: true })

for (const [source, width, quality] of [
  ['lotus-harvest.webp', 1600, 86],
  ['farmer-3.webp', 960, 86],
  ['drone-control.webp', 1200, 86],
  ['tom-om-lua.png', 1200, 86],
  ['group-activity.png', 1760, 86],
  ['sen_flower_pattern.jpg', 1920, 78],
  ['Lua_pattern.jpg', 1920, 78],
  ['water_pattern.jpg', 1920, 78],
  ['scenario2-background.webp', 1920, 78],
]) {
  const filename = source.replace(/\.\w+$/, '.webp')
  const result = await sharp(fileURLToPath(new URL('../' + source, home)))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toFile(fileURLToPath(new URL(filename, home)))
  console.log(`${filename}: ${result.width} x ${result.height}, ${(result.size / 1000).toFixed(1)} kB`)
}
