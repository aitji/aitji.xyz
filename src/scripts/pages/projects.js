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

    function mount(container) {
        const search = container.querySelector("#repo-search")
        const count = container.querySelector("#repo-count")
        const filters = container.querySelector("#lang-filters")
        const reset = container.querySelector("#reset-search")
        const cards = Array.from(container.querySelectorAll(".post-card"), card => ({
            card,
            languages: card.dataset.lang.split(","),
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
            for (const { card, text, languages } of cards) {
                card.hidden = (language !== "all" && !languages.includes(language)) || !text.includes(query)
                if (!card.hidden) total++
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
        return { cleanup: mountDemo(container) }
    }

    AITJI.Router.registerView("projects", {
        title: "projects",
        description: "try 7TV emotes, watch a Bedrock add-on in action and browse my projects.",
        async render(container) {
            container.innerHTML = '<div class="projects-page wide"><h1 class="page-title">projects</h1><p>loading projects...</p></div>'
            const loading = container.querySelector(".projects-page")
            let repos
            try {
                repos = await AITJI.Data.fetchRepos()
            } catch {
                loading.innerHTML = '<h1 class="page-title">projects</h1><p>couldn\'t load projects. <a href="https://github.com/aitji">see them on GitHub</a></p>'
                return
            }
            if (!loading.isConnected) return
            container.innerHTML = AITJI.PageTemplates.projects(repos)
            return mount(container)
        },
        mount
    })
})()
