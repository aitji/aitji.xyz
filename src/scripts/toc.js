(function () {
    "use strict"

    function build(content, nav) {
        const sections = Array.from(content.querySelectorAll("section[id]"))
        const list = sections.map(section => {
            const label = AITJI.Utils.escapeHtml(section.querySelector("h2").textContent)
            return `<li class="toc-item"><a href="#${section.id}">${label}</a></li>`
        }).join("")
        const links = `<ul class="toc-list">${list}</ul>`
        nav.innerHTML = `<div class="toc-inner"><p class="toc-label">on this page</p>${links}</div>`
        const mobile = document.createElement("details")
        mobile.className = "section-menu"
        mobile.innerHTML = `<summary>on this page</summary>${links}`
        content.before(mobile)
        mobile.onclick = event => {
            if (event.target.closest("a")) mobile.open = false
        }

        const items = nav.querySelectorAll("li")
        let active
        const update = () => {
            if (!nav.offsetWidth) return
            const edge = document.querySelector(".site-header").offsetHeight + 48
            const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1
            const index = atEnd ? sections.length - 1 : sections.findLastIndex(s => s.getBoundingClientRect().top <= edge)
            const next = items[Math.max(index, 0)]
            if (active === next) return
            active?.classList.remove("is-active")
            next.classList.add("is-active")
            active = next
        }
        update()
        window.addEventListener("scroll", update, { passive: true })
        window.addEventListener("resize", update)
        return () => {
            window.removeEventListener("scroll", update)
            window.removeEventListener("resize", update)
        }
    }

    window.AITJI.TOC = { build }
})()
