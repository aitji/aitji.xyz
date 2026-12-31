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

function storeCount(url) {
    return url.origin === "https://img.shields.io" &&
        /^\/(amo|chrome-web-store)\/users\/[\w.-]+$/.test(url.pathname)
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
                if (repositoryImage(url)) {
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

function loadImage(image, url, alt) {
    image.loading = "lazy"
    image.decoding = "async"
    image.referrerPolicy = "no-referrer"
    image.classList.add("skeleton-line")
    if (/\.svg$/i.test(url.pathname) || storeCount(url)) image.classList.add("readme-badge")
    image.onload = () => image.classList.remove("skeleton-line")
    image.onerror = () => {
        const file = (image.currentSrc || url.href).match(/^https:\/\/cdn\.jsdelivr\.net\/gh\/aitji\/([\w.-]+)(?:@([^/]+))?\/(.+)$/)
        if (!file) return alt()
        const [, name, ref, path] = file
        image.closest("picture")?.querySelectorAll("source").forEach(source => source.remove())
        image.onerror = alt
        image.src = `https://raw.githubusercontent.com/aitji/${name}/${ref || "HEAD"}/${path}`
    }
    image.src = url.href
}

export function readme(text, repo, branch) {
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
            if (repositoryImage(url) || storeCount(url)) {
                if (storeCount(url)) image.closest("p")?.classList.add("readme-store-links")
                loadImage(image, url, alt)
                continue
            }
        } catch { }
        alt()
    }

    return doc
}
