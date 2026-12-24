(function () {
    "use strict"

    const mount = container => ({
        cleanup: AITJI.TOC.build(container.querySelector(".legal-content"), container.querySelector(".toc"))
    })

    const register = (page, title, description) => {
        AITJI.Router.registerView("legal/" + page, {
            title, description, mount,
            render(container) {
                container.innerHTML = AITJI.PageTemplates[page]()
                return mount(container)
            }
        })
    }

    register("privacy", "privacy", "how aitji.xyz handles hosting logs, browser storage, and third-party services.")
    register("tos", "terms", "small, plain-language terms for using aitji.xyz.")
})()
