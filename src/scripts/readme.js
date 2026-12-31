import { marked } from "marked"
import DOMPurify from "dompurify"

const options = {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: [
        "p", "div", "span", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6",
        "a", "img", "strong", "b", "em", "i", "s", "del", "sup", "sub", "kbd",
        "ul", "ol", "li", "pre", "code", "blockquote", "details", "summary",
        "table", "thead", "tbody", "tr", "th", "td"
    ],
    ALLOWED_ATTR: ["href", "src", "alt", "title", "open"],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false
}

export function readme(text, repo, branch) {
    const doc = DOMPurify.sanitize(marked.parse(text), options)
    const github = "https://github.com/aitji/" + repo
    const blob = github + "/blob/" + branch + "/"
    const cdn = "https://cdn.jsdelivr.net/gh/aitji/" + repo + "@" + branch + "/"

    for (const link of doc.querySelectorAll("a[href]")) {
        const href = link.getAttribute("href")
        try {
            const url = new URL(href, href.startsWith("#") ? github : blob)
            if (["https:", "http:", "mailto:"].includes(url.protocol)) {
                link.href = url.href
                link.rel = "noreferrer"
                continue
            }
        } catch { }
        link.removeAttribute("href")
    }

    for (const image of doc.querySelectorAll("img")) {
        const src = image.getAttribute("src")
        const alt = () => image.replaceWith(image.alt)
        if (!src) { alt(); continue }
        try {
            const url = new URL(src, cdn)
            if (url.href.startsWith("https://cdn.jsdelivr.net/gh/aitji/") ||
                url.href.startsWith("https://raw.githubusercontent.com/aitji/")) {
                image.loading = "lazy"
                image.referrerPolicy = "no-referrer"
                image.onerror = alt
                image.src = url.href
                continue
            }
        } catch { }
        alt()
    }

    for (const heading of doc.querySelectorAll("h1")) {
        const title = document.createElement("h2")
        title.append(...heading.childNodes)
        heading.replaceWith(title)
    }
    return doc
}
