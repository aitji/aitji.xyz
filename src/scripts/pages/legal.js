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

    const { privacy } = AITJI.PageTemplates.pageMeta
    register("privacy", privacy.title, privacy.description)
    register("tos", "terms", "small, plain-language terms for using aitji.xyz.")
})()
