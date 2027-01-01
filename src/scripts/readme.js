import { marked } from "marked"
import DOMPurify from "dompurify"

const options = {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: [
        "p", "div", "span", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6",
        "a", "picture", "source", "img", "strong", "b", "em", "i", "s", "del", "sup", "sub", "kbd",
        "ul", "ol", "li", "pre", "code", "blockquote", "details", "summary",
        "table", "thead", "tbody", "tfoot", "tr", "th", "td", "abbr"
    ],
    ALLOWED_ATTR: ["href", "src", "srcset", "media", "alt", "title", "open", "width", "height", "align", "colspan", "rowspan"],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false
}

function formatAlerts(doc) {
    for (const quote of doc.querySelectorAll("blockquote")) {
        const first = quote.firstElementChild
        const text = first?.firstChild
        if (first?.tagName !== "P" || text?.nodeType !== Node.TEXT_NODE) continue
        const marker = text.data.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\s+|$)/)
        if (!marker) continue
        const kind = marker[1].toLowerCase()
        const label = document.createElement("strong")
        label.textContent = kind[0].toUpperCase() + kind.slice(1)
        text.deleteData(0, marker[0].length)
        if (!first.textContent && !first.childElementCount) first.remove()
        quote.className = "readme-alert " + kind
        quote.prepend(label)
    }
}

function repositoryImage(url) {
    return url.href.startsWith("https://cdn.jsdelivr.net/gh/aitji/") ||
        url.href.startsWith("https://raw.githubusercontent.com/aitji/")
}

function directImage(url) {
    if (url.username || url.password) return false
    return repositoryImage(url) || url.origin === "https://img.shields.io" ||
        (url.origin === "https://capsule-render.vercel.app" && url.pathname === "/api") ||
        (url.origin === "https://api.star-history.com" && url.pathname === "/svg")
}

async function githubImages(repo, branch, signal) {
    const timeout = AbortSignal.timeout(5000)
    const response = await fetch("https://api.github.com/repos/aitji/" + repo + "/readme?ref=" + branch, {
        headers: { Accept: "application/vnd.github.html+json" },
        referrerPolicy: "no-referrer",
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout
    })
    if (!response.ok) return
    const doc = DOMPurify.sanitize(await response.text(), {
        RETURN_DOM_FRAGMENT: true,
        ALLOWED_TAGS: ["img", "source"],
        ALLOWED_ATTR: ["src", "srcset", "data-canonical-src", "data-canonical-srcset"]
    })
    const images = new Map()
    for (const el of doc.querySelectorAll("img, source")) {
        const original = el.dataset.canonicalSrc || el.dataset.canonicalSrcset
        const proxy = el.getAttribute("src") || el.getAttribute("srcset")
        if (original && proxy?.startsWith("https://camo.githubusercontent.com/")) {
            try { images.set(new URL(original).href, proxy) } catch { }
        }
    }
    return images
}

function preparePictures(doc, cdn) {
    const scheme = getComputedStyle(document.documentElement).colorScheme
    for (const el of doc.querySelectorAll("[srcset]:not(source)")) el.removeAttribute("srcset")
    for (const source of doc.querySelectorAll("source")) {
        const src = source.getAttribute("srcset")?.trim()
        const media = source.getAttribute("media")?.match(/^\(prefers-color-scheme:\s*(dark|light)\)$/i)
        source.removeAttribute("src")
        if (source.parentElement?.tagName === "PICTURE" && src && !/[\s,]/.test(src) && media) {
            try {
                const url = new URL(src, cdn)
                if (directImage(url)) {
                    source.srcset = url.href
                    if (scheme === "dark" || scheme === "light") {
                        source.media = scheme === media[1].toLowerCase() ? "all" : "not all"
                    }
                    continue
                }
            } catch { }
        }
        source.remove()
    }

    for (const picture of doc.querySelectorAll("picture")) {
        if (!picture.querySelector("img + img")) continue
        const group = document.createElement("span")
        group.className = "readme-art"
        group.append(...picture.querySelectorAll("img"))
        picture.replaceWith(group)
    }
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)")

function motionPreview(image, signal) {
    const target = image.closest("picture") || image
    let frame
    const update = () => {
        if (!reduced.matches) {
            frame?.remove()
            frame = null
            image.hidden = false
            return
        }
        if (!image.naturalWidth || frame) return
        frame = document.createElement("canvas")
        const scale = Math.min(1, 1440 / Math.max(image.naturalWidth, image.naturalHeight))
        frame.width = Math.round(image.naturalWidth * scale)
        frame.height = Math.round(image.naturalHeight * scale)
        frame.setAttribute("role", image.alt ? "img" : "presentation")
        if (image.alt) frame.setAttribute("aria-label", image.alt)
        const context = frame.getContext("2d")
        if (context) context.drawImage(image, 0, 0, frame.width, frame.height)
        else frame = document.createTextNode(image.alt)
        image.hidden = true
        target.after(frame)
    }
    image.addEventListener("load", update, { signal })
    reduced.addEventListener("change", update, { signal })
}

function staticBanner(image, url) {
    const still = new URL(url)
    if (still.searchParams.get("type") === "waving") still.searchParams.set("type", "wave")
    still.searchParams.set("animation", "none")
    const source = document.createElement("source")
    source.media = reduced.media
    source.srcset = still.href
    if (!image.closest("picture")) {
        const picture = document.createElement("picture")
        image.replaceWith(picture)
        picture.append(image)
    }
    image.before(source)
}

function loadImage(image, url, alt, githubCopy, signal) {
    const banner = url.origin === "https://capsule-render.vercel.app" && url.pathname === "/api"
    image.loading = "lazy"
    image.decoding = "async"
    image.referrerPolicy = "no-referrer"
    image.classList.add("skeleton-line")
    if (/\.(gif|apng)$|\/github-snake(-dark)?\.svg$/i.test(url.pathname)) motionPreview(image, signal)
    if (url.origin === "https://img.shields.io") {
        image.classList.add("readme-badge")
        if (/^\/(amo|chrome-web-store)\/users\/[\w.-]+$/.test(url.pathname)) {
            image.closest("p")?.classList.add("readme-store-links")
        }
    } else if (banner) {
        staticBanner(image, url)
        const height = Number(url.searchParams.get("height"))
        if (height > 0 && height <= 1000) image.style.setProperty("--preview-ratio", "854 / " + height)
    } else if (url.origin === "https://count.getloli.com") {
        image.classList.add("readme-counter")
    } else if (/\.svg$/i.test(url.pathname) && (image.hasAttribute("height") || !image.closest("picture")?.querySelector("source"))) {
        image.classList.add("readme-badge")
    }
    image.onload = () => image.classList.remove("skeleton-line")
    const fromGithub = async href => {
        image.onerror = null
        const src = await githubCopy(href)
        if (signal?.aborted) return
        if (!src) return alt()
        if (banner) {
            const picture = image.closest("picture")
            image.addEventListener("load", () => {
                picture.classList.add("readme-banner")
                picture.dataset.title = url.searchParams.get("text") || image.alt
                picture.dataset.subtitle = url.searchParams.get("desc") || ""
            }, { once: true })
        }
        image.onerror = alt
        image.src = src
    }
    image.onerror = () => {
        const href = banner ? url.href : image.currentSrc || url.href
        image.removeAttribute("src")
        image.closest("picture")?.querySelectorAll("source").forEach(source => source.remove())
        const file = href.match(/^https:\/\/cdn\.jsdelivr\.net\/gh\/aitji\/([\w.-]+)(?:@([^/]+))?\/(.+)$/)
        if (!file) return repositoryImage(url) ? alt() : fromGithub(href)
        const [, name, ref, path] = file
        image.onerror = alt
        image.src = `https://raw.githubusercontent.com/aitji/${name}/${ref || "HEAD"}/${path}`
    }
    if (directImage(url)) image.src = url.href
    else {
        image.removeAttribute("src")
        fromGithub(url.href)
    }
}

export function readme(text, repo, branch, signal) {
    const doc = DOMPurify.sanitize(marked.parse(text), options)
    const github = "https://github.com/aitji/" + repo
    const blob = github + "/blob/" + branch + "/"
    const cdn = "https://cdn.jsdelivr.net/gh/aitji/" + repo + "@" + branch + "/"

    formatAlerts(doc)
    for (const el of doc.querySelectorAll("[align]")) {
        const align = el.getAttribute("align").trim().toLowerCase()
        if (["left", "center", "right"].includes(align)) el.classList.add("readme-" + align)
        el.removeAttribute("align")
    }
    preparePictures(doc, cdn)

    const walker = document.createTreeWalker(doc, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
        const node = walker.currentNode
        if (!node.parentElement?.closest("pre, code") && node.data.includes("\\textsf")) {
            node.data = node.data.replace(/\${1,2}(?:\{?(?:\\color\{#[\da-f]+\})?\\textsf\{[^{}]*\}\}?)+\${1,2}/gi,
                formula => Array.from(formula.matchAll(/\\textsf\{([^{}]*)\}/g), part => part[1]).join(""))
        }
    }

    const anchors = new Map()
    for (let heading of doc.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
        if (heading.tagName === "H1") {
            const title = document.createElement("h2")
            title.className = heading.className
            title.append(...heading.childNodes)
            heading.replaceWith(title)
            heading = title
        }
        const key = AITJI.Utils.slugify(heading.textContent)
        if (key && !anchors.has(key)) {
            heading.id = "readme-" + key
            anchors.set("#" + key, "#" + heading.id)
        }
    }

    for (const link of doc.querySelectorAll("a[href]")) {
        const href = link.getAttribute("href")
        if (anchors.has(href)) {
            link.href = anchors.get(href)
            continue
        }
        try {
            const url = new URL(href, href.startsWith("#") ? github : blob)
            if (["https:", "http:", "mailto:"].includes(url.protocol)) {
                link.href = url.href
                if (AITJI.Utils.isOutbound(url.href)) {
                    link.target = "_blank"
                    link.rel = "noopener noreferrer"
                    link.referrerPolicy = "no-referrer"
                }
                continue
            }
        } catch { }
        link.removeAttribute("href")
    }

    let copies
    const githubCopy = async href => {
        copies ??= githubImages(repo, branch, signal).catch(() => null)
        return (await copies)?.get(href)
    }

    for (const image of doc.querySelectorAll("img")) {
        const src = image.getAttribute("src")
        const alt = () => {
            const link = image.closest("a")
            if (link && link.querySelectorAll("img").length > 1) image.remove()
            else image.replaceWith(link?.title || image.alt)
        }
        if (!src) { alt(); continue }
        try {
            const url = new URL(src, cdn)
            if (url.protocol === "https:" && !url.username && !url.password) {
                loadImage(image, url, alt, githubCopy, signal)
                continue
            }
        } catch { }
        alt()
    }

    return doc
}
