(function () {
    "use strict"

    window.AITJI = window.AITJI || {}
    var LANG_COLOR = Object.freeze({
        TypeScript: "#3178c6",
        JavaScript: "#f1e05a",
        HTML: "#e34c26",
        Astro: "#ff5a03",
        CSS: "#a879d9",
        mcfunction: "#75b55c",
        Python: "#3572a5",
        PHP: "#777bb4",
        PowerShell: "#2a6db1",
        Java: "#b07219",
        Go: "#00ADD8",
        Rust: "#dea584",
        Shell: "#89e051",
        "C++": "#f34b7d",
        C: "#555555",
    })

    function escapeHtml(str) {
        if (str === null || str === undefined) return ""
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;")
    }

    function slugify(str) {
        return String(str)
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
    }

    function formatDate(iso) {
        try {
            var d = new Date(iso + "T00:00:00")
            if (isNaN(d.getTime())) return iso
            return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
        } catch (e) { return iso }
    }

    function debounce(fn, wait) {
        var t = null
        return function () {
            var args = arguments, ctx = this
            clearTimeout(t)
            t = setTimeout(function () { fn.apply(ctx, args) }, wait)
        }
    }

    function getThaiTime() {
        return new Date().toLocaleTimeString("en-GB", {
            timeZone: "Asia/Bangkok",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        })
    }

    function iconSpan(name, extraClass) {
        return '<span class="icon' + (extraClass ? " " + extraClass : "") +
            '" style="-webkit-mask-image:url(/img/icons/' + name + '.svg);mask-image:url(/img/icons/' + name + '.svg)" aria-hidden="true"></span>'
    }

    var REPO_TTL = 5 * 60 * 1000
    var reposPromise = null
    function isRepoList(data) {
        return Array.isArray(data) && data.length > 0 && data.every(repo =>
            repo?.branch && typeof repo.archived === "boolean" &&
            /^[\w.-]+$/.test(repo.name) && repo.url === "https://github.com/aitji/" + repo.name)
    }

    function fetchRepos() {
        if (reposPromise) return reposPromise

        reposPromise = (async function () {
            try {
                var cached = sessionStorage.getItem("aitji:repos:v3")
                if (cached) {
                    var parsed = JSON.parse(cached)
                    if (Date.now() - parsed.t < REPO_TTL && isRepoList(parsed.data)) return parsed.data
                }
            } catch { }

            var data = null
            var sources = [
                "/data/repos.json",
                "https://cdn.jsdelivr.net/gh/aitji/aitji.xyz@data/repos.json",
                "/api/repos"
            ]

            for (var i = 0; i < sources.length && !data; i++) {
                try {
                    var response = await fetch(sources[i], { signal: AbortSignal.timeout(5000) })
                    if (!response.ok) continue
                    var list = await response.json()
                    if (isRepoList(list)) data = list
                } catch { }
            }
            if (!data) throw new Error("fetch failed -.-;;")

            data = data.sort(function (a, b) {
                var starDiff = (b.stars || 0) - (a.stars || 0)
                if (starDiff) return starDiff
                var desDiff = (b.description || "").length - (a.description || "").length
                if (desDiff) return desDiff
                return (b.name || "").length - (a.name || "").length
            })

            try {
                sessionStorage.setItem("aitji:repos:v3",
                    JSON.stringify({
                        t: Date.now(),
                        data: data
                    })
                )
            } catch { }
            return data
        })().finally(() => { reposPromise = null })

        return reposPromise
    }

    window.AITJI.Data = { fetchRepos, isRepoList }
    window.AITJI.Utils = {
        LANG_COLOR: LANG_COLOR,
        escapeHtml: escapeHtml,
        slugify: slugify,
        formatDate: formatDate,
        debounce: debounce,
        getThaiTime: getThaiTime,
        iconSpan: iconSpan,
    }
})()
