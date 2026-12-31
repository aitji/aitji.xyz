(function () {
    "use strict"

    function mountDemo(container) {
        const input = container.querySelector("#sample-input")
        const output = container.querySelector("#sample-text")
        const buttons = container.querySelectorAll("[data-emote]")
        const emotes = new Map()
        for (const button of buttons) {
            const name = ":" + button.dataset.emote + ":"
            emotes.set(name.toLowerCase(), button.firstElementChild)
            button.onclick = () => {
                const start = input.selectionStart
                const code = (start && input.value[start - 1] !== " " ? " " : "") + name
                if (input.value.length - input.selectionEnd + start + code.length > input.maxLength) return
                input.setRangeText(code, start, input.selectionEnd, "end")
                if (input.selectionEnd === input.value.length) input.scrollLeft = input.scrollWidth
                preview()
            }
        }
        const preview = () => {
            const chunks = input.value.split(/(:[a-z]+:)/i)
            output.replaceChildren(...chunks.map(text => emotes.get(text.toLowerCase())?.cloneNode() || text))
            output.scrollTop = output.scrollHeight
        }
        input.oninput = preview
        container.querySelector(".wipe").onclick = () => {
            input.value = ""
            preview()
            input.focus()
        }
        const toggle = container.querySelector(".motion")
        const reduced = matchMedia("(prefers-reduced-motion: reduce)")
        const images = Array.from(container.querySelectorAll("[data-loop]"), image => ({ image, still: image.getAttribute("src") }))
        const autoplay = () => !reduced.matches && !navigator.connection?.saveData
        let running
        const motion = active => {
            running = active
            toggle.textContent = active ? "stop animations" : "play animations"
            toggle.classList.toggle("running", active)
            for (const { image, still } of images) {
                const src = active ? image.dataset.loop : still
                if (image.getAttribute("src") !== src) image.src = src
            }
            preview()
        }
        toggle.hidden = false
        toggle.onclick = () => motion(!running)
        const onChange = () => motion(autoplay())
        onChange()
        reduced.addEventListener("change", onChange)
        return () => reduced.removeEventListener("change", onChange)
    }

    function mountFilters(container) {
        const search = container.querySelector("#repo-search")
        const count = container.querySelector("#repo-count")
        const filters = container.querySelector("#lang-filters")
        const reset = container.querySelector("#reset-search")
        const cards = Array.from(container.querySelectorAll(".post-card"), card => ({
            card,
            languages: card.dataset.lang.split(","),
            labels: card.querySelectorAll("[data-language]"),
            text: [card.pathname, card.querySelector(".project-copy").textContent, card.dataset.lang].join(" ").toLowerCase()
        }))
        const buttons = Array.from(filters.querySelectorAll("button"))
        const saved = history.state?.projects
        const requested = saved?.language || new URLSearchParams(location.search).get("lang")
        let language = buttons.some(btn => btn.dataset.lang === requested) ? requested : "all"
        search.value = saved?.query || ""

        const update = () => {
            const query = search.value.trim().toLowerCase()
            let total = 0
            for (const { card, text, languages, labels } of cards) {
                card.hidden = (language !== "all" && !languages.includes(language)) || !text.includes(query)
                if (card.hidden) continue
                const shown = language === "all" ? languages[0] : language
                for (const label of labels) label.hidden = label.dataset.language !== shown
                total++
            }
            for (const button of buttons) {
                const active = button.dataset.lang === language
                button.classList.toggle("active", active)
                button.setAttribute("aria-pressed", active)
            }
            count.textContent = total ? total + (total === 1 ? " project" : " projects") : "nothing matches those filters."
            reset.hidden = total > 0 || (!query && language === "all")
        }

        const save = () => {
            update()
            const url = new URL(location.href)
            if (language === "all") url.searchParams.delete("lang")
            else url.searchParams.set("lang", language)
            history.replaceState({ ...history.state, projects: { language, query: search.value } }, "", url)
        }
        search.oninput = save
        filters.onclick = event => {
            const button = event.target.closest("button")
            if (!button) return
            language = button.dataset.lang
            save()
        }
        reset.onclick = () => {
            language = "all"
            search.value = ""
            save()
            search.focus()
        }
        update()
    }

    AITJI.Router.registerView("projects", {
        ...AITJI.PageTemplates.pageMeta.projects,
        render(container) {
            container.innerHTML = AITJI.PageTemplates.projects()
            const list = container.querySelector("#all")
            AITJI.Data.fetchRepos().then(repos => {
                if (!list.isConnected) return
                list.innerHTML = AITJI.PageTemplates.projectList(repos)
                mountFilters(list)
            }, () => {
                list.innerHTML = `<p role="alert">couldn't load projects. <a ${AITJI.Utils.linkAttrs("https://github.com/aitji")}>see them on GitHub</a></p>`
            })
            return { cleanup: mountDemo(container) }
        },
        mount(container) {
            mountFilters(container)
            return { cleanup: mountDemo(container) }
        }
    })
})()
