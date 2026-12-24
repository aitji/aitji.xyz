(function () {
    "use strict"
    window.AITJI = window.AITJI || {}

    var DOT = Object.freeze({ online: "#4ade80", idle: "#facc15", dnd: "#f87171", offline: "#6b7280" })

    var clockTimers = {}
    function initClock(elId) {
        var el = document.getElementById(elId)
        if (!el) return

        if (clockTimers[elId]) clearTimeout(clockTimers[elId])

        const tick = () => {
            const time = AITJI.Utils.getThaiTime()
            if (time !== el.textContent) el.textContent = time
            clockTimers[elId] = setTimeout(tick, 60000 - Date.now() % 60000)
        }
        tick()
    }

    var discordPromise = null
    var DISCORD_TTL = 60 * 1000
    function fetchDiscordStatus() {
        if (discordPromise) return discordPromise

        discordPromise = (async function () {
            var status = null
            try {
                var res = await fetch("/api/discord")
                if (res.ok) {
                    var data = await res.json()
                    if (data.status in DOT) status = data.status
                }
            } catch { }
            setTimeout(function () { discordPromise = null }, DISCORD_TTL)
            return status
        })()

        return discordPromise
    }

    async function initDiscordPill(containerId) {
        var slot = document.getElementById(containerId)
        if (!slot) return

        var status = await fetchDiscordStatus()
        if (!slot.isConnected || !status) return

        slot.className = "discord-dot"
        slot.style.background = DOT[status]
        slot.title = status
        slot.setAttribute("aria-label", status)
        slot.setAttribute("role", "img")
    }

    window.AITJI.Widgets = { initClock: initClock, initDiscordPill: initDiscordPill }
})()
