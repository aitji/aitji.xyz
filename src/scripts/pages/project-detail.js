(function () {
    "use strict"
    window.AITJI = window.AITJI || {}

    async function fetchFile(repo, branch, name, signal) {
        const urls = [
            `https://cdn.jsdelivr.net/gh/aitji/${repo}@${branch}/${name}`,
            `https://raw.githubusercontent.com/aitji/${repo}/${branch}/${name}`
        ]
        for (const url of urls) {
            signal.throwIfAborted()
            try {
                const response = await fetch(url, {
                    signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
                    referrerPolicy: "no-referrer"
                })
                if (!response.ok || response.headers.get("content-type")?.includes("text/html")) continue
                const text = await response.text()
                if (text.trim()) return text
            } catch { }
        }
        throw new Error("file unavailable")
    }

    function mount(container) {
        const files = container.querySelector(".project-files")
        if (!files) return
        const repo = encodeURIComponent(files.dataset.repo)
        const branch = encodeURIComponent(files.dataset.branch)
        const controller = new AbortController()
        const { signal } = controller
        const list = files.querySelector('[role="tablist"]')
        const tabs = Array.from(list.children)
        const panels = files.querySelectorAll('[role="tabpanel"]')

        async function load(tab, panel) {
            const name = encodeURIComponent(tab.textContent)
            const markdown = panel.id === "file-readme"
            panel.setAttribute("aria-busy", "true")
            panel.innerHTML = AITJI.PageTemplates.skeleton()
            try {
                const [text, renderer] = await Promise.all([
                    fetchFile(repo, branch, name, signal),
                    markdown ? import("/scripts/readme.js").catch(() => null) : null
                ])
                if (signal.aborted) return
                if (renderer) {
                    panel.replaceChildren(renderer.readme(text, repo, branch, signal))
                    if (location.hash.startsWith("#readme-") && !panel.hidden) {
                        document.getElementById(location.hash.slice(1))?.scrollIntoView()
                    }
                } else {
                    const pre = document.createElement("pre")
                    pre.className = "file-text"
                    pre.textContent = text
                    panel.replaceChildren(pre)
                }
            } catch {
                if (signal.aborted) return
                panel.innerHTML = `<p role="status">couldn't load this file.
                    <button type="button">try again</button> or
                    <a ${AITJI.Utils.linkAttrs(`https://github.com/aitji/${repo}/blob/${branch}/${name}`)}>open on GitHub</a>.</p>`
                panel.querySelector("button").onclick = () => load(tab, panel)
            } finally {
                panel.removeAttribute("aria-busy")
            }
        }

        function select(index) {
            tabs.forEach((tab, i) => {
                const active = i === index
                tab.setAttribute("aria-selected", active)
                tab.tabIndex = active ? 0 : -1
                panels[i].hidden = !active
            })
            const panel = panels[index]
            if (!panel.childElementCount) load(tabs[index], panel)
        }

        tabs.forEach((tab, i) => {
            tab.onclick = () => select(i)
            tab.onkeydown = event => {
                const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1 }[event.key]
                if (next === undefined) return
                event.preventDefault()
                const index = (next + tabs.length) % tabs.length
                select(index)
                tabs[index].focus()
            }
        })
        list.hidden = false
        select(0)
        return { cleanup: () => controller.abort() }
    }

    var onRepo = null
    async function renderProject(container, params) {
        onRepo = null
        container.innerHTML = AITJI.PageTemplates.projectLoading()
        const loading = container.querySelector(".detail-loading")

        var repos
        try { repos = await AITJI.Data.fetchRepos() }
        catch (e) {
            if (loading.isConnected) loading.querySelector('[role="status"]').outerHTML =
                `<p role="alert">couldn't load this project. <a ${AITJI.Utils.linkAttrs("https://github.com/aitji")}>visit GitHub</a></p>`
            return
        }

        if (!loading.isConnected) return

        var repo = repos.find(function (item) { return AITJI.Utils.slugify(item.name) === params.slug })
        if (!repo) return window.location.reload()
        onRepo = repo
        container.innerHTML = AITJI.PageTemplates.projectDetail(repo)
        return mount(container)
    }

    AITJI.Router.registerView("projects/detail", {
        title: function (params) { return onRepo ? onRepo.name : params.slug || "project" },
        description: function (params) {
            if (onRepo && onRepo.description) return onRepo.description
            return "project details for " + (params.slug || "aitji") + "."
        },
        render: renderProject,
        mount
    })
})()
