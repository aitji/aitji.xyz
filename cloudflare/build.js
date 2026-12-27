import { copyFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { cleanBuildOutputDir, getWorkerBundleDir, writeAssets, writeRootConfig, writeWorkerConfig } from '@cloudflare/build-output-utils'
import project from '../cloudflare.config.ts'

const config = project.worker

const root = process.cwd()
const bundle = getWorkerBundleDir(root)
const mainModule = 'worker.js'

await cleanBuildOutputDir(root)
await mkdir(bundle, { recursive: true })
await copyFile(config.entrypoint, join(bundle, mainModule))
await writeAssets({ root, sourceDirectory: 'public' })
await writeWorkerConfig({
    root, config,
    manifest: { type: 'complete', mainModule, modules: { [mainModule]: { type: 'esm' } } }
})
await writeRootConfig({ root, buildContext: { isPreview: false } })
