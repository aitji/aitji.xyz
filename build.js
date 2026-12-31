import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import ignore from 'ignore'
import { build } from 'esbuild'
import { minify as minifyHTML } from 'html-minifier-terser'
import { minify as minifyJS } from 'terser'

const ig = ignore()
if (fs.existsSync('.gitignore')) ig.add(fs.readFileSync('.gitignore', 'utf8'))

const SRC = 'src'
const OUT = 'public'
const SITE = 'https://aitji.xyz'
const WATCH = process.argv.includes('--watch')
const ensure = target => fs.mkdirSync(target, { recursive: true })
const emptyDir = target => {
    ensure(target)

    for (const name of fs.readdirSync(target)) {
        fs.rmSync(path.join(target, name), {
            recursive: true,
            force: true,
            maxRetries: 10,
            retryDelay: 100
        })
    }
}

const headTag = ''
const bodyTag = ''
const bannerText = `
                          ,
   ,-.       _,---._ __  / \\
  /  )    .-'       \`./ /   \\
 (  (   ,'            \`/    /|
  \\  \`-"             \\'\\   / |
   \`.              ,  \\ \\ /  |
    /\`.          ,'-\`----Y   |
   (            ;        |   '
   |  ,-.    ,-'         |  /
   |  | (   |            | /
   )  |  \\  \`.___________|/
   \`--'   \`--'

    aitji.xyz™
    Copyright (c) 2026 aitji
    Source: github.com/aitji/aitji.xyz
`

const banner = {
    html: `<!--${bannerText}-->\n`,
    js: `/**${bannerText}*/\n`,
    css: `/*${bannerText}*/\n`
}

const minifyJSONFile = async file => {
    try {
        if (!fs.existsSync(file)) throw new Error(`file not found: ${file}`)
        const src = fs.readFileSync(file, 'utf8')
        fs.writeFileSync(file, JSON.stringify(JSON.parse(src)))
    } catch (error) {
        console.error(`[JSON] error processing ${file}: ${error.message}`)
    }
}

const cdn = 'https://cdn.jsdelivr.net/gh/aitji/aBit@bundle/'
const stylesheet = cdn + 'dye/aitji.css?v=3'
const assets = [
    'fonts/syne-latin-wght-normal.woff2',
    'fonts/dm-sans-latin-wght-normal.woff2',
    'fonts/dm-mono-latin-400-normal.woff2',
    'img/icons/email.svg'
]

let useCDN = false
async function checkCDN() {
    if (WATCH || process.env.AITJI_OFFLINE === '1') return false
    const signal = AbortSignal.timeout(5000)
    try {
        const response = await fetch(stylesheet, { signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const css = await response.text()
        if (!css.includes('.project-files')) throw new Error('outdated aBit stylesheet')
        const urls = new Set(Array.from(css.matchAll(/url\(["']?(\.\.\/[^"')]+)["']?\)/g), m => new URL(m[1], stylesheet).href))
        for (const asset of assets) {
            if (!urls.has(cdn + asset)) throw new Error(`unexpected path for ${asset}`)
        }
        await Promise.all(assets.map(async asset => {
            const res = await fetch(cdn + asset, { method: 'HEAD', signal })
            const mime = asset.endsWith('.woff2') ? 'font/woff2' : 'image/svg+xml'
            if (!res.ok || !res.headers.get('content-type')?.startsWith(mime)) throw new Error(`unavailable ${asset}`)
        }))
        console.log('[styles] verified aBit@bundle on jsDelivr')
        return true
    } catch (error) {
        console.warn(`[styles] using packaged aBit CSS (${error.message})`)
        return false
    }
}

const minifyHTMLFile = async file => {
    try {
        let src = fs.readFileSync(file, 'utf8')
        if (useCDN) {
            src = src.replace('href="/aitji.css"', `href="${stylesheet}" onerror="this.onerror=null;this.href='/aitji.css'"`)
                .replace('href="/fonts/syne-latin-wght-normal.woff2"', `href="${cdn}fonts/syne-latin-wght-normal.woff2"`)
        }
        if (!WATCH) {
            if (headTag) src = src.replace('</head>', `${headTag}</head>`)
            if (bodyTag) src = src.replace('</body>', `${bodyTag}</body>`)
        }

        const jsonLd = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/i
        const match = src.match(jsonLd)
        if (match) src = src.replace(match[1], JSON.stringify(JSON.parse(match[1])))

        const output = await minifyHTML(src, {
            collapseWhitespace: true,
            removeComments: true,
            removeRedundantAttributes: true,
            removeEmptyAttributes: true,
            minifyCSS: true,
            minifyJS: true,
            keepClosingSlash: true,
            html5: true
        })

        fs.writeFileSync(file, file.includes('docs') ? output : banner.html + output)
    } catch (error) {
        console.error(`[HTML] error processing ${file}: ${error.message}`)
    }
}

const minifyJSFile = async (src, out) => {
    try {
        const code = fs.readFileSync(src, 'utf8')
        const r = await minifyJS(code, {
            compress: {
                passes: 3,
                drop_console: true,
                unsafe: true
            },
            mangle: { toplevel: false },
            format: { comments: false }
        })

        let output = r.code || ''
        if (WATCH) output = output.replaceAll('Domain=.aitji.xyz; ', '')
        fs.writeFileSync(out, banner.js + output)
    } catch (error) {
        console.error(`[JS] error processing ${src}: ${error.message}`)
    }
}

const processFile = async (src, out) => {
    ensure(path.dirname(out))

    if (src.endsWith('.html')) {
        if (src === path.join(SRC, '404.html')) return
        fs.copyFileSync(src, out)
        await minifyHTMLFile(out)
        return
    }

    if (src === path.join(SRC, 'scripts', 'readme.js')) {
        await build({ entryPoints: [src], outfile: out, bundle: true, minify: true, format: 'esm' })
        return
    }

    if (src.endsWith('.js')) {
        await minifyJSFile(src, out)
        return
    }

    if (src.endsWith('.css')) {
        try {
            await build({
                entryPoints: [src],
                outfile: out,
                minify: true,
                legalComments: 'none',
                banner: { css: banner.css }
            })
        } catch (error) { console.error(`[CSS] error processing ${src}: ${error.message}`) }
        return
    }

    fs.copyFileSync(src, out)
    if (src.endsWith('.json')) await minifyJSONFile(out)
}

const srcToOut = src => path.join(OUT, path.relative(SRC, src).replace(/\\/g, '/'))
const walk = async dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const src = path.join(dir, entry.name)
        const relative = path.relative(SRC, src).replace(/\\/g, '/')
        if (ig.ignores(relative)) continue

        const output = srcToOut(src)
        if (entry.isDirectory()) {
            ensure(output)
            await walk(src)
            continue
        }

        await processFile(src, output)
    }
}

const copyRoot = (name, output = OUT) => {
    if (!fs.existsSync(name)) return
    fs.cpSync(name, path.join(output, name), { recursive: true })
}

function loadRuntime() {
    const sandbox = {
        console, Date, Intl, URL,
        JSON, Math, Object, Array,
        String, Number, Boolean, RegExp,
        setTimeout, clearTimeout
    }
    sandbox.window = sandbox
    sandbox.screen = { availWidth: 1920 }
    vm.createContext(sandbox)

    const files = [
        'src/scripts/utils.js',
        'src/scripts/page-templates.js'
    ]

    for (const file of files) vm.runInContext(
        fs.readFileSync(file, 'utf8'),
        sandbox, { filename: file }
    )

    return sandbox.AITJI
}

const sortRepos = (repos) => repos.slice().sort((a, b) => {
    const starDiff = (b.stars || 0) - (a.stars || 0)
    if (starDiff) return starDiff

    const descriptionDiff = (b.description || '').length - (a.description || '').length
    if (descriptionDiff) return descriptionDiff

    return (b.name || '').length - (a.name || '').length
})

const fetchJSON = async (url, timeout = 8000) => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeout)

    try {
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
        return await response.json()
    } finally { clearTimeout(timer) }
}

let repoCache = null
const loadRepos = async (isRepoList, refresh = false) => {
    if (repoCache && !refresh) return repoCache

    let snapshot = []
    try {
        const data = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'repos.json'), 'utf8'))
        if (isRepoList(data)) snapshot = data
    } catch (error) { console.warn('[ssg] missing project snapshot:', error.message) }

    const source = process.env.AITJI_OFFLINE === '1' ? [] : [
        process.env.AITJI_REPOS_URL,
        'https://cdn.jsdelivr.net/gh/aitji/aitji.xyz@data/repos.json',
        'https://raw.githubusercontent.com/aitji/aitji.xyz/data/repos.json'
    ].filter(Boolean)

    for (const src of source) {
        try {
            const data = await fetchJSON(src)
            if (!isRepoList(data)) throw new Error('invalid or outdated project feed')
            const saved = new Map(snapshot.map(repo => [repo.name, repo]))
            for (const repo of data) {
                repo.languages ??= saved.get(repo.name)?.languages
                repo.files ??= saved.get(repo.name)?.files
            }
            repoCache = sortRepos(data)
            console.log(`[ssg] loaded ${repoCache.length} projects from ${src}`)
            return repoCache
        } catch (error) {
            if (!WATCH) console.warn(`[ssg] project source failed: ${src} (${error.message})`)
        }
    }

    if (!snapshot.length) throw new Error('[ssg] no usable project feed')
    repoCache = sortRepos(snapshot)
    console.warn(`[ssg] using local project snapshot (${repoCache.length} projects)`)
    return repoCache
}

// helper?
const escAttribute = value => String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

const routeFile = route => {
    if (route === '/') return path.join(OUT, 'index.html')
    return path.join(OUT, route.slice(1) + '.html')
}

const routeGroup = route => {
    if (route === '/') return 'home'
    return route.split('/').filter(Boolean)[0] || 'home'
}

const routeURL = route => SITE + (route === '/' ? '/' : route)
const replaceTag = (src, pattern, replacement) => {
    if (!pattern.test(src)) throw new Error(`template tag missing: ${pattern}`)
    return src.replace(pattern, replacement)
}

const genDoc = ({ route, title, description, content, type = 'website' }) => {
    const canonical = routeURL(route)
    const fullTitle = title === 'aitji' ? 'aitji' : `${title} - aitji`
    let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')

    html = replaceTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${escAttribute(fullTitle)}</title>`)
    html = replaceTag(html, /<meta name="description" content="[^"]*"\s*\/>/i, `<meta name="description" content="${escAttribute(description)}" />`)
    html = replaceTag(html, /<link rel="canonical" href="[^"]*"\s*\/>/i, `<link rel="canonical" href="${canonical}" />`)
    html = replaceTag(html, /<meta property="og:title" content="[^"]*"\s*\/>/i, `<meta property="og:title" content="${escAttribute(fullTitle)}" />`)
    html = replaceTag(html, /<meta property="og:description" content="[^"]*"\s*\/>/i, `<meta property="og:description" content="${escAttribute(description)}" />`)
    html = replaceTag(html, /<meta property="og:url" content="[^"]*"\s*\/>/i, `<meta property="og:url" content="${canonical}" />`)
    html = replaceTag(html, /<meta property="og:type" content="[^"]*"\s*\/>/i, `<meta property="og:type" content="${type}" />`)
    html = replaceTag(html, /<meta name="twitter:title" content="[^"]*"\s*\/>/i, `<meta name="twitter:title" content="${escAttribute(fullTitle)}" />`)
    html = replaceTag(html, /<meta name="twitter:description" content="[^"]*"\s*\/>/i, `<meta name="twitter:description" content="${escAttribute(description)}" />`)
    html = replaceTag(html, /<body>/i, `<body data-prerendered-route="${escAttribute(route)}" data-route="${routeGroup(route)}">`)
    html = replaceTag(html, /<main id="view"><\/main>/i, `<main id="view">${content}</main>`)

    return html
}

const writePage = async (page) => {
    const file = routeFile(page.route)
    ensure(path.dirname(file))
    fs.writeFileSync(file, genDoc(page))
    await minifyHTMLFile(file)
}

const validateSSG = pages => {
    const required = [
        '404.html',
        'aitji.css',
        ...assets,
        'manifest.webmanifest',
        'opensearch.xml',
        'humans.txt',
        '.well-known/security.txt',
        '.well-known/assetlinks.json',
        'img/android-icon-512x512.png',
        'img/android-icon-maskable-512x512.png'
    ]

    for (const relative of required) {
        const file = path.join(OUT, relative)
        if (!fs.existsSync(file)) throw new Error(`[ssg] missing output: ${relative}`)
    }

    JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.webmanifest'), 'utf8'))
    JSON.parse(fs.readFileSync(path.join(OUT, '.well-known', 'assetlinks.json'), 'utf8'))

    const sitemap = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8')
    for (const page of pages) {
        const file = routeFile(page.route)
        const html = fs.readFileSync(file, 'utf8')
        if (/<main[^>]*id=["']?view["']?[^>]*>\s*<\/main>/i.test(html)) {
            throw new Error(`[ssg] empty prerendered view: ${page.route}`)
        }
        if (!html.includes(routeURL(page.route))) {
            throw new Error(`[ssg] canonical URL missing: ${page.route}`)
        }
        if (!sitemap.includes(`<loc>${routeURL(page.route)}</loc>`)) {
            throw new Error(`[ssg] sitemap route missing: ${page.route}`)
        }
    }

    console.log(`[ssg] validated ${pages.length} routes and site metadata`)
}

const sitemapXML = (pages) => {
    const seen = new Set()
    const entries = pages.filter(page => {
        if (seen.has(page.route)) return false
        seen.add(page.route)
        return true
    }).map(page => {
        const lastmod = page.lastmod ? `\n        <lastmod>${escAttribute(page.lastmod)}</lastmod>` : ''
        return `    <url>\n        <loc>${routeURL(page.route)}</loc>${lastmod}\n    </url>`
    }).join('\n')

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
}

const genSSG = async (refresh = false) => {
    const AITJI = loadRuntime()
    const template = AITJI.PageTemplates
    const repos = await loadRepos(AITJI.Data.isRepoList, refresh)
    const today = new Date().toISOString().slice(0, 10)

    const pages = [
        {
            route: '/',
            title: 'aitji',
            description: template.homeDescription,
            content: template.home(),
            lastmod: today
        },
        {
            route: '/about',
            title: 'about',
            description: "why i built 7TV Anywhere, why i write in lowercase and the tools i use.",
            content: template.about(),
            lastmod: today
        },
        {
            route: '/projects',
            title: 'projects',
            description: 'try 7TV emotes, watch a Bedrock add-on in action and browse my projects.',
            content: template.projects(repos),
            lastmod: today
        },
        {
            route: '/privacy',
            title: 'privacy',
            description: 'how aitji.xyz handles hosting logs, browser storage, and third-party services.',
            content: template.privacy(),
            lastmod: '2026-10-21'
        },
        {
            route: '/tos',
            title: 'terms',
            description: 'small, plain-language terms for using aitji.xyz.',
            content: template.tos(),
            lastmod: '2026-08-01'
        }
    ]

    for (const repo of repos) {
        const slug = AITJI.Utils.slugify(repo.name)
        if (!slug) continue
        pages.push({
            route: `/projects/${slug}`,
            title: repo.name,
            description: repo.description || `project details for ${repo.name}.`,
            content: template.projectDetail(repo),
            lastmod: String(repo.updated || repo.updated_at || repo.pushed_at || today).slice(0, 10)
        })
    }

    const out = path.join(OUT, '404.html')
    fs.copyFileSync(path.join(SRC, '404.html'), out)
    await minifyHTMLFile(out)

    for (const page of pages) await writePage(page)

    ensure(path.join(OUT, 'data'))
    fs.writeFileSync(path.join(OUT, 'data', 'repos.json'), JSON.stringify(repos))
    fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemapXML(pages))
    validateSSG(pages)

    console.log(`[ssg] generated ${pages.length} routes`)
}

const startWatch = () => {
    console.log(`[watch] Watching ${SRC}/ for changes...`)
    const timers = new Map()

    fs.watch(SRC, { recursive: true }, async (event, filename) => {
        if (!filename) return

        const relative = filename.replace(/\\/g, '/')
        if (ig.ignores(relative)) return

        const src = path.join(SRC, relative)
        const out = path.join(OUT, relative)
        if (timers.has(src)) clearTimeout(timers.get(src))

        timers.set(src, setTimeout(async () => {
            timers.delete(src)

            if (!fs.existsSync(src)) {
                fs.rmSync(out, { recursive: true, force: true })
                console.log(`[watch] deleted: ${out}`)
                return await genSSG(relative === 'data/repos.json')
            }

            const stat = fs.statSync(src)
            if (stat.isDirectory()) return ensure(out)

            try {
                await processFile(src, out)
                await genSSG(relative === 'data/repos.json')
                console.log(`[watch] ${event === 'rename' ? 'created' : 'updated'}: ${src}`)
            } catch (error) {
                console.error(`[watch] error processing ${src}: ${error.message}`)
            }
        }, 120))
    })
}

const main = async () => {
    if (!WATCH) emptyDir(OUT)
    else ensure(OUT)

    // for me only :p
    if (fs.existsSync('../aBit/dye/aitji.css')) {
        await import('./styles.js')
    }

    useCDN = await checkCDN()
    await walk(SRC)
    copyRoot('img')
    await genSSG()

    if (WATCH) {
        startWatch()
        process.send?.('ready')
    } else console.log('Build complete.')
}

main().catch(error => {
    console.error(error)
    process.exitCode = 1
})
