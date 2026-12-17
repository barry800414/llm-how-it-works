import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const ssrDir = path.join(rootDir, 'dist-ssr')

const templatePath = path.join(distDir, 'index.html')
const template = fs.readFileSync(templatePath, 'utf-8')

const entryServerPath = path.join(ssrDir, 'entry-server.js')
const { render } = await import(pathToFileURL(entryServerPath).href)

const appHtml = render()
if (!template.includes('<!--app-html-->')) {
  throw new Error('Missing <!--app-html--> placeholder in dist/index.html')
}

const finalHtml = template.replace('<!--app-html-->', appHtml)
fs.writeFileSync(templatePath, finalHtml, 'utf-8')

// Clean up temporary SSR bundle
fs.rmSync(ssrDir, { recursive: true, force: true })

const sizeKb = (Buffer.byteLength(finalHtml, 'utf-8') / 1024).toFixed(1)
console.log(`✓ Prerendered static HTML into dist/index.html (${sizeKb} kB)`)
