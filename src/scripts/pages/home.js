(function () {
    "use strict"

    const mount = container => {
        AITJI.Widgets.initDiscordPill("hero-discord-slot")
        const pet = container.querySelector(".pet")
        const status = container.querySelector('[role="status"]')
        const dialog = container.querySelector("dialog")
        const reduced = matchMedia("(prefers-reduced-motion: reduce)")
        let count = 0

        pet.onclick = () => {
            count++
            status.textContent = count + (count === 1 ? " pet" : " pets")
            if (reduced.matches) return

            const heart = document.createElement("span")
            heart.textContent = "<3"
            heart.setAttribute("aria-hidden", "true")
            pet.append(heart)
            const drift = Math.random() * 50 - 25
            heart.animate([
                { transform: "scale(.7)" },
                { transform: "translateY(-12px)", offset: .3 },
                { transform: `translate(${drift}px, -50px)`, opacity: 0 }
            ], { duration: 900, easing: "ease-out" }).onfinish = () => heart.remove()
        }

        container.querySelector(".enlarge").onclick = () => {
            dialog.querySelector("img").src = "/img/mewo.jpg"
            dialog.showModal()
        }
        dialog.onclick = event => {
            if (event.target === dialog) dialog.close()
        }
        const stopHearts = () => {
            if (reduced.matches) pet.getAnimations({ subtree: true }).forEach(animation => animation.finish())
        }
        reduced.addEventListener("change", stopHearts)
        return { cleanup: () => reduced.removeEventListener("change", stopHearts) }
    }

    AITJI.Router.registerView("home", {
        title: "aitji",
        description: AITJI.PageTemplates.homeDescription,
        render(container) {
            container.innerHTML = AITJI.PageTemplates.home()
            return mount(container)
        },
        mount
    })
})()
