import { bindings, defineConfig, triggers } from 'cf/config'

export default defineConfig({
    worker: {
        name: 'aitji-xyz',
        compatibilityDate: '2026-12-27',
        entrypoint: 'cloudflare/worker.js',
        triggers: [triggers.fetch({ pattern: 'aitji.xyz/*', zone: 'aitji.xyz' })],
        workersDev: false,
        assets: {
            htmlHandling: 'drop-trailing-slash',
            notFoundHandling: '404-page',
            runWorkerFirst: ['/api/*']
        },
        env: {
            ASSETS: bindings.assets(),
            USER_ID: bindings.secret(),
            API_LIMIT: bindings.rateLimit({
                namespace: '714385739',
                simple: { limit: 30, period: 10 }
            })
        },
        observability: {
            enabled: true,
            redactQueryString: true,
            headSamplingRate: 0.05,
            traces: { enabled: true, headSamplingRate: 0.01 }
        }
    }
})
