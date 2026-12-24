import fs from 'node:fs'
import path from 'node:path'
import { build } from 'esbuild'

const root = path.resolve('../aBit')
const { outputFiles } = await build({
    entryPoints: [path.join(root, 'dye/aitji.css')],
    outbase: root,
    outdir: 'src',
    entryNames: '[name]',
    assetNames: '[dir]/[name]',
    publicPath: '/',
    loader: { '.woff2': 'file', '.svg': 'file' },
    bundle: true,
    minify: true,
    write: false
})

for (const file of outputFiles) {
    const relative = path.relative('src', file.path)
    const target = relative.startsWith('img' + path.sep) ? relative : file.path
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, file.contents)
}
for (const name of fs.readdirSync(path.join(root, 'fonts'))) {
    if (name.endsWith('-LICENSE.txt')) fs.copyFileSync(path.join(root, 'fonts', name), path.join('src/fonts', name))
}
