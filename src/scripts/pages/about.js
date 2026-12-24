(function () {
    "use strict"

    function mount(container) {
        const portrait = container.querySelector(".portrait")
        portrait.onclick = () => portrait.setAttribute("aria-pressed", portrait.getAttribute("aria-pressed") !== "true")

        const keys = container.querySelector(".keys")
        keys.onclick = event => {
            const selected = event.target.closest("button")
            if (!selected) return
            for (const key of keys.children) {
                const active = key === selected
                key.setAttribute("aria-pressed", active)
                document.getElementById(key.getAttribute("aria-controls")).hidden = !active
            }
        }
    }

    AITJI.Router.registerView("about", {
        title: "about",
        description: "why i built 7TV Anywhere, why i write in lowercase and the tools i use.",
        render(container) {
            container.innerHTML = AITJI.PageTemplates.about()
            mount(container)
        },
        mount
    })
})()
