(function () {
    "use strict"

    function boot() {
        AITJI.Widgets.initClock("nav-clock")
        AITJI.Router.init()
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot)
    else boot()
})()
