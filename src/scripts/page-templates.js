(function () {
    "use strict"

    window.AITJI = window.AITJI || {}
    const { linkAttrs } = AITJI.Utils

    const symbols = { css: "{ }", go: "Go", powershell: ">_" }
    const keys = [
        ["javascript", "JS", "click around this site. one little script swaps the page and keeps your back button working.", "/projects/aitji-xyz", "aitji.xyz"],
        ["typescript", "TS", "the little dot by my Discord icon comes from a TypeScript function. it checks my status so your browser doesn't have to.", "/projects/aitji-xyz", "aitji.xyz"],
        ["nodejs", "Node.js", "before the site goes live, Node turns each of my GitHub repos into its own html page.", "/projects", "the result"],
        ["html", "HTML", "those questions on this page open with a details element. zero lines of javascript for that one :P", "#questions", "try it"],
        ["css", "CSS", "that @ around my face? it's the same icon as the email link. CSS uses it as a mask.", "/projects/abit", "aBit"],
        ["go", "Go", "grab-web runs a little Go server in Termux. the page you see in your browser talks to it.", "/projects/grab-web", "grab-web"],
        ["php", "PHP", "my version of hello world is <code>&lt;?= 'mewo' ?&gt;</code>", "https://www.php.net/manual/en/language.basic-syntax.phptags.php", "PHP short echo tags"],
        ["powershell", "PS", "when i need to find the biggest files in a folder on Windows, i can pipe Get-ChildItem into Sort-Object.", "https://learn.microsoft.com/powershell/module/microsoft.powershell.management/get-childitem", "Get-ChildItem"],
        ["vscode", "vsCode", "or Visual Studio Code, i use this heavy editor for coding.", "https://code.visualstudio.com", "vscode"],
        ["bash", "Bash", "on Android i use Termux. if i'm going to run the same command a lot, i might as well give it a web ui.", "/projects/grab-web", "grab-web"],
        ["python", "PY", "i use it for quick scripts. anything to avoid doing the same thing by hand a hundred times.", "/projects?lang=Python#all", "python projects"],
        ["github", "GitHub", "even the photos on this site came out of my repos. the cat was hiding in the add-on site.", "/", "pet it"]
    ]

    const keyboard = () => `
        <section class="toolbox" aria-labelledby="tools">
            <h2 id="tools">stuff i use</h2>
            <div class="keys" role="group" aria-label="pick a tool">
                ${keys.map(([id, name], i) => `
                    <button type="button" aria-pressed="${!i}" aria-controls="key-${id}">
                        ${symbols[id] ? `<span class="key-symbol" aria-hidden="true">${symbols[id]}</span>`
            : `<span class="icon key-icon" style="mask-image:url(/img/tools/${id}.${id === "vscode" ? "png" : "svg"})" aria-hidden="true"></span>`}
                        ${name}
                    </button>`).join("")}
            </div>
            <div class="key-notes" aria-live="polite">
                ${keys.map(([id, name, note, url, link], i) => `
                <p id="key-${id}" ${i ? "hidden" : ""}><strong>${name}</strong> ${note}
                    <a ${linkAttrs(url)}>${link} ${AITJI.Utils.arrow()}</a>
                </p>`).join("")}
            </div>
        </section>`

    function socialsRow() {
        var u = AITJI.Utils
        return [
            { href: "mailto:me@aitji.xyz", icon: "email", label: "email" },
            { href: "https://github.com/aitji", icon: "github", label: "github" },
            { href: "https://www.curseforge.com/members/aitji/projects", icon: "curseforge", label: "curseforge" },
            { href: "https://www.youtube.com/@aitji-gamer", icon: "youtube", label: "youtube" },
            { href: "/discord", icon: "discord", label: "discord" },
            { href: "https://x.com/aitji_", icon: "twitter-x", label: "x" },
            { href: "https://reddit.com/u/aitji", icon: "reddit", label: "reddit" }
        ].map(function (it) {
            return (
                '<a ' + linkAttrs(it.href) + ' class="social-btn">' +
                u.iconSpan(it.icon) + "<span>" + it.label + "</span></a>"
            )
        }).join("")
    }

    const friends = [
        { name: "picker", role: "pixel", github: "pickerth-12" },
        { name: "mineners", role: "math", github: "minenersGaming" },
        { name: "encyptAES", role: "network", github: "encyptAES" },
        { name: "n1gh7shadez", role: "gaming", site: "https://n1gh7shadez.aitji.xyz" },
        { name: "t4nluxz", role: "pvp", github: "t4nluxz7-bot" },
        { name: "vongwean", role: "art", photo: "vw" }
    ]

    const friendGrid = () => friends.map(({ name, role, github, site, photo }) => {
        const url = github ? "https://github.com/" + github : site
        const avatar = url || photo
            ? `<img loading="lazy" src="/img/friends/${photo || github || name}.webp" width="320" height="320" alt="" />`
            : `<span class="initial" aria-hidden="true">${name[0]}</span>`
        const print = `
            <span class="friend-print">
                ${avatar}
                <strong>${name} ${url ? AITJI.Utils.iconSpan(github ? "github" : "domain") : ""}</strong>
                <span>${role} human</span>
            </span>`
        return url
            ? `<a class="friend" ${linkAttrs(url)}>${print}</a>`
            : `<div class="friend">${print}</div>`
    }).join("")

    const picks = [
        {
            slug: "7tv-anywhere", title: "7TV Anywhere", art: "7tv",
            description: "Bring 7TV emotes to text fields and rendered text on any website*",
            detail: "Bring the emotes you love to chats, comments, and conversations across the web. 7TV Anywhere recognizes 7TV and configured Twitch channel emote names in supported webpages, displays their familiar images alongside the text, and helps you find emotes with quick autocomplete and an in-page picker.",
            url: "/get/7tv", action: "install"
        },
        {
            slug: "qof", title: "Quality of Feature", art: "qof",
            description: "A Minecraft Bedrock achievement friendly addon that adds small vanilla-friendly features.",
            detail: "Dynamic lighting, Open linked doors, fence gates and trapdoors with a single interaction, Repair damaged anvils with iron ingot, Hardens Concrete powder when touches water and many many more.",
            url: "https://qof.aitji.xyz", action: "explore"
        },
        {
            slug: "com", title: "Chain of Mining", art: "com",
            description: "Break one block, and chain-mine the whole vein, tree, crop field, or leaf cluster at once.",
            detail: "A Minecraft Bedrock Chain Mining achievement friendly add-on lets players save time by breaking a single block to instantly mine an entire ore vein, tree, crop field, or cluster of leaves.",
            url: "https://www.curseforge.com/minecraft-bedrock/addons/chain-of-mining", action: "curseforge"
        }
    ]

    const cover = (item, large = false) => {
        const file = "/img/projects/" + item.art
        const sizes = large ? `srcset="${file}-small.webp 676w, ${file}.webp ${item.art === "7tv" ? 1400 : 1440}w" sizes="(max-width: 800px) 91vw, 520px"` : ""
        return `<img class="cover" src="${file}-small.webp" ${sizes} loading="lazy" decoding="async" width="676" height="${item.art === "7tv" ? 270 : 319}" alt="" />`
    }

    const homeDescription = "self-taught developer. mostly web, sometimes minecraft."
    const pageMeta = {
        about: {
            title: "about me",
            description: "how i got into coding, why i built 7TV Anywhere and Quality of Feature, and the tools i use for web and Minecraft projects."
        },
        projects: {
            title: "web projects and Minecraft add-ons",
            description: "try 7TV emotes, watch a Minecraft Bedrock add-on in action and browse my projects by language. read the docs and licenses here."
        },
        privacy: {
            title: "privacy policy",
            description: "what aitji.xyz stores in your browser, how project files and Discord status load, and how to reach me about privacy."
        }
    }

    const home = () => `
        <div class="page">
            <section class="hero wide" aria-labelledby="hello">
                <div class="intro">
                    <h1 id="hello">hey, i'm <span>aitji</span></h1>
                    <p>${homeDescription}</p>
                    <div class="socials-row">
                        <a class="social-btn" ${linkAttrs("https://github.com/aitji")} aria-label="github">${AITJI.Utils.iconSpan("github")}</a>
                        <a class="social-btn" ${linkAttrs("https://www.youtube.com/@aitji-gamer")} aria-label="youtube">${AITJI.Utils.iconSpan("youtube")}</a>
                        <a class="social-btn" ${linkAttrs("/discord")} aria-label="discord">${AITJI.Utils.iconSpan("discord")}<span id="hero-discord-slot"></span></a>
                        <a class="meet" href="/about">about me ${AITJI.Utils.arrow("right")}</a>
                    </div>
                </div>
                <div class="photo">
                    <button type="button" id="pet" class="pet" aria-label="pet the cat" title="pet the cat">
                        <img src="/img/mewo.webp" fetchpriority="high" alt="a cat reading a book full of the word meow" width="512" height="632" />
                    </button>
                    <div class="caption">
                        <button class="enlarge" aria-label="open full photo">mewo.jpg ${AITJI.Utils.arrow()}</button>
                        <label for="pet"><span role="status">pet the cat</span></label>
                    </div>
                </div>
                <dialog aria-labelledby="file-name">
                    <form method="dialog">
                        <span id="file-name">~/addon.aitji.xyz/img/mewo.jpg</span>
                        <button aria-label="close photo">x</button>
                    </form>
                    <img alt="a cat holding the pages of an open book with its paw" />
                </dialog>
            </section>
            <section class="wide picks">
                <div class="section-head">
                    <h2>stuff i've made</h2>
                    <a href="/projects">all projects ${AITJI.Utils.arrow("right")}</a>
                </div>
                <div class="showcase">
                    ${picks.map(item => `
                        <a class="pick" href="/projects/${item.slug}">
                            ${cover(item)}
                            <h3>${item.title}${AITJI.Utils.arrow()}</h3>
                            <p>${item.description}</p>
                        </a>`).join("")}
                </div>
            </section>
            <nav class="wide places" aria-label="more places to explore">
                <a ${linkAttrs("https://addon.aitji.xyz")}>
                    ${AITJI.Utils.iconSpan("domain")}
                    <span><strong>addon.aitji.xyz</strong>free Bedrock add-ons from my <i>YouTube videos</i></span>
                    ${AITJI.Utils.arrow()}
                </a>
                <a ${linkAttrs("/discord")}>
                    ${AITJI.Utils.iconSpan("discord")}
                    <span><strong>aitji.xyz/discord</strong>come hang out in my <i>Discord</i></span>
                    ${AITJI.Utils.arrow()}
                </a>
            </nav>
            <section class="wide friends" id="friends">
                <div class="section-head"><h2>friends</h2></div>
                <div class="friends-grid" id="album">${friendGrid()}</div>
            </section>
        </div>`

    const about = () => `
        <div class="about-page wide">
            <header class="profile">
                <button class="portrait" type="button" aria-label="show full avatar" aria-pressed="false">
                    <span class="handle" aria-hidden="true"><img src="/img/profile.webp" fetchpriority="high" alt="" width="168" height="168" /></span>
                </button>
                <div>
                    <h1 class="page-title">about <span class="accent">me</span></h1>
                    <p>hey, i'm aitji. i taught myself to code because i kept wanting to change one tiny thing in the stuff i use. anyway, now i have a whole page of them.</p>
                </div>
            </header>
            <div class="about-columns">
                <section class="bio">
                    <h2>how i ended up here</h2>
                    <p>i kept typing <code>:classic:</code> outside Twitch and then having to imagine the emote in my head. so i made <a href="/projects/7tv-anywhere">7TV Anywhere</a>, <i>now i find out how many different ways a website can make a text box</i></p>
                    <p>in Minecraft, i just wanted to see where i was going without putting a torch down every few blocks. that's one of the many modules in <a href="/projects/qof">Quality of Feature</a>. you can also find my other Bedrock add-ons at <a ${linkAttrs("https://addon.aitji.xyz")}>addon.aitji.xyz</a>.</p>
                    <details id="questions" open>
                        <summary>why all the lowercase?</summary>
                        <p>honestly, it reads calmer. starting every sentence with a capital letter felt like shouting for no reason. GitHub still gets its capitals. so does <code>pushState</code>, because JavaScript would complain :(</p>
                    </details>
                    <details>
                        <summary>did you really write your own router?</summary>
                        <p>yeah. this used to be one long html file. i wanted separate pages, and i figured i could swap out one div myself. if you clicked here from home, you just used <a ${linkAttrs("https://github.com/aitji/aitji.xyz/blob/main/src/scripts/router.js")}>the router</a>.</p>
                    </details>
                    <details>
                        <summary>what's the cat reading?</summary>
                        <p>meow meow meow meow meow. <a ${linkAttrs("https://www.meowlibrary.com")}>THE MEOW LIBRARY</a></p>
                    </details>
                </section>
                <aside>
                    ${keyboard()}
                    <section class="elsewhere">
                        <h2>elsewhere</h2>
                        <div class="socials-row">${socialsRow()}</div>
                    </section>
                </aside>
            </div>
        </div>`

    const summaries = {
        "aitji-xyz": "the site you're on. a tiny router, static pages and a suspiciously well-read cat.",
        "abit": "the shared styles and table of contents scripts behind my sites.",
        "addon": "browse my collection of Minecraft Bedrock add-ons.",
        "songs-tp-aitji-xyz": "request a morning song from your device and follow the queue as it changes.",
        "thatako-net": "archived URL shortener and QR code generator.",
        "qof-aitji-xyz": "explore the features and settings in Quality of Feature.",
        "grab-web": "a small web interface for yt-dlp on Termux.",
        "aitji": "my GitHub profile and the icons that go with it."
    }

    const repoLanguages = repo => repo.languages?.length ? repo.languages : (repo.language ? [repo.language] : [])

    const projectInfo = (repo, compact = false) => {
        const u = AITJI.Utils
        const slug = u.slugify(repo.name)
        const item = picks.find(pick => pick.slug === slug)
        const title = item?.title || repo.name
        const description = item?.description || summaries[slug] || repo.description
        const updated = repo.updated || repo.updated_at || repo.pushed_at
        const languages = repoLanguages(repo)
        const meta = `
            <div class="post-card-top">
                ${repo.archived ? '<span class="archive-tag">archived</span>' : ""}
                ${languages.map((lang, i) => `<span data-language="${u.escapeHtml(lang)}" ${compact && i ? "hidden" : ""}><i class="lang-dot" style="background:${u.LANG_COLOR[lang] || "var(--text-faint)"}"></i>${u.escapeHtml(lang)}</span>`).join("")}
                ${repo.stars > 0 ? `<span>★ ${repo.stars} ${repo.stars === 1 ? "star" : "stars"}</span>` : ""}
                ${updated ? `<span>${u.iconSpan("calendar")}${u.formatDate(String(updated).slice(0, 10))}</span>` : ""}
            </div>`
        return { slug, item, title, description, meta, languages }
    }

    const projectCardHTML = repo => {
        const u = AITJI.Utils
        const { slug, item, title, description, meta, languages } = projectInfo(repo, true)
        return `
            <a href="/projects/${slug}" class="post-card${item ? " featured" : ""}" data-lang="${u.escapeHtml(languages.join(","))}">
                <div class="project-copy">
                    <h2>${u.escapeHtml(title)} ${u.arrow()}</h2>
                    ${description ? `<p>${u.escapeHtml(description)}</p>` : ""}
                    ${meta}
                </div>
                ${item ? cover(item) : ""}
            </a>`
    }

    function projectFiltersHTML(repos) {
        const languages = new Map()
        for (const repo of repos) {
            for (const lang of repoLanguages(repo)) languages.set(lang, (languages.get(lang) || 0) + 1)
        }
        const buttons = [["all", repos.length], ...Array.from(languages).sort((a, b) => b[1] - a[1])]
        return buttons.map(([language, count]) => {
            const label = AITJI.Utils.escapeHtml(language)
            return `<button class="filter-chip${language === "all" ? " active" : ""}" data-lang="${label}"
                aria-pressed="${language === "all"}">${label} <span>(${count})</span></button>`
        }).join("")
    }

    const demos = () => `
        <div class="demos">
            <section id="7tv-demo">
                <div class="emote-pad">
                    <div class="emote-line">
                        <img src="/img/avatar.webp" width="36" height="36" alt="" />
                        <div>
                            <strong>aitji</strong>
                            <div id="sample-text">hi <img src="/img/demo/neuroJAM.webp" alt=":neuroJAM:" /></div>
                        </div>
                    </div>
                    <div class="emote-keys" role="group" aria-label="insert an emote">
                        ${["neuroJAM", "EvilJAM", "ShouldICelebrate"].map(name => `
                            <button type="button" data-emote="${name}" title=":${name}:">
                                <img width="44" height="44" src="/img/demo/${name}.webp" data-loop="/img/demo/${name}.gif" alt=":${name}:" />
                            </button>`).join("")}
                        <button type="button" class="wipe">clear</button>
                    </div>
                    <input id="sample-input" aria-label="try 7TV emotes" placeholder="type something..." maxlength="90" autocomplete="off" spellcheck="false" value="hi :neuroJAM:" />
                </div>
                <h2><a href="/projects/7tv-anywhere">7TV Anywhere ${AITJI.Utils.arrow()}</a></h2>
                <p>tap an emote or type its name between colons. this little preview stays here.</p>
            </section>
            <section id="qof-demo">
                <img class="swap" loading="lazy" decoding="async" src="/img/demo/swap.webp" data-loop="/img/demo/swap-loop.webp"
                    width="544" height="306" alt="swapping torches between hands by sneaking twice in Bedrock" />
                <h2><a href="/projects/qof">Quality of Feature ${AITJI.Utils.arrow()}</a></h2>
                <p>watch the torches. sneaking twice swaps what's in my hands without opening my inventory.</p>
            </section>
        </div>`

    const skeleton = () => `
        <div class="project-skeleton" aria-hidden="true">
            <div class="skeleton-line"></div>
            <div class="skeleton-line"></div>
            <div class="skeleton-line"></div>
        </div>`

    function projects(repos) {
        return `
            <div class="projects-page wide">
                <header class="project-heading">
                    <h1 class="page-title">projects</h1>
                    <button class="motion" type="button" hidden></button>
                    <a href="#all" aria-label="browse all projects">browse ${AITJI.Utils.arrow("down")}</a>
                </header>
                ${demos()}
                <div id="all">${projectList(repos)}</div>
            </div>`
    }

    function projectList(repos) {
        if (!repos) return `
            <div aria-label="loading projects" role="status" aria-busy="true">
                <div class="project-heading"><h2>all projects</h2></div>
                <div class="skeleton-line pending-filters" aria-hidden="true"></div>
                ${skeleton().repeat(4)}
            </div>`
        return `
                <div class="project-heading">
                    <h2>all projects</h2>
                    <input type="search" id="repo-search" aria-label="search projects" placeholder="search projects..." autocomplete="off" />
                </div>
                <div class="filter-row" id="lang-filters" role="group" aria-label="filter by language">
                    ${projectFiltersHTML(repos)}
                </div>
                <p class="post-count" id="repo-count" role="status">${repos.length} projects</p>
                <div id="projects-list">${repos.map(projectCardHTML).join("")}</div>
                <button type="button" class="btn" id="reset-search" hidden>clear filters</button>`
    }

    const allProjects = `<a href="/projects" class="back-link">${AITJI.Utils.arrow("left")} all projects</a>`

    function projectLoading() {
        return `
            <div class="post-page wide detail-loading">
                ${allProjects}
                <div role="status" aria-label="loading project" aria-busy="true">${skeleton()}</div>
            </div>`
    }

    function projectNotFound() {
        return (
            '<div class="post-page container">' +
            allProjects +
            '<h1 class="page-title">project not found</h1>' +
            '<p class="muted">couldn\'t find a repo matching that slug.</p>' +
            "</div>"
        )
    }

    function projectFiles(repo, summary) {
        const { readme, license } = repo.files || {}
        if (!readme && !license) return ""
        const tabs = readme ? [["readme", readme]] : [["description", "description"]]
        if (license) tabs.push(["license", license])
        const escape = AITJI.Utils.escapeHtml
        return `
            <section class="project-files" data-repo="${escape(repo.name)}" data-branch="${escape(repo.branch)}" aria-label="project files">
                <div role="tablist" aria-label="project files" hidden>
                    ${tabs.map(([type, name], i) => `
                        <button type="button" role="tab" id="tab-${type}" aria-controls="file-${type}"
                            aria-selected="${!i}" tabindex="${i ? -1 : 0}">${escape(name)}</button>`).join("")}
                </div>
                ${tabs.map(([type], i) => `
                    <div role="tabpanel" id="file-${type}" aria-labelledby="tab-${type}" tabindex="0" ${i ? "hidden" : ""}>
                        ${type === "description" ? summary : ""}
                    </div>`).join("")}
            </section>`
    }

    function releaseLink(repo) {
        if (!repo.release) return ""
        const { escapeHtml, arrow } = AITJI.Utils
        const tag = escapeHtml(repo.release)
        const url = repo.url + "/releases/tag/" + encodeURIComponent(repo.release)
        return `<a class="release-link" ${linkAttrs(url)} title="latest release ${tag} on GitHub" aria-label="latest release ${tag} on GitHub">
            <span class="release-tag"><span>${tag}</span> ${arrow()}</span>
        </a>`
    }

    function projectDetail(repo) {
        if (!repo) return projectNotFound()
        const u = AITJI.Utils
        const { slug, item, title, description, meta } = projectInfo(repo)
        // Cached project feeds may still contain the previous homepages.
        const retired = /^https:\/\/(?:[\w-]+\.)*thatako\.net\.?(?:[/:?#]|$)/i.test(repo.homepage)
        const site = slug === "addon" ? "https://addon.aitji.xyz" :
            slug === "songs-thatako-net" || slug === "songs-tp-aitji-xyz" ? "https://songs.tp.aitji.xyz" :
            item?.url || (!retired && /^https:\/\//i.test(repo.homepage) ? repo.homepage : "")
        const more = picks.filter(pick => pick !== item)
        const action = item?.action || "visit site"
        const siteLabel = slug === "com" ? title + " on curseforge" : `${action}${item ? "" : " for"} ${title}`
        const summary = `<p>${u.escapeHtml(description || "you can find the source on GitHub.")}</p>`
        return `
            <div class="post-page wide">
                ${allProjects}
                <article class="project-detail${item ? " illustrated" : ""}">
                    <header>
                        <div class="post-heading">
                            <h1 class="post-title">${u.escapeHtml(title)}</h1>${releaseLink(repo)}
                        </div>
                        ${meta}
                    </header>
                    ${item ? cover(item, true) : ""}
                    <div class="project-body">
                        ${repo.files?.license && !repo.files.readme ? "" : summary}
                        ${item ? `<p>${item.detail}</p>` : ""}
                        <div class="cta-row">
                            ${site ? `<a class="btn btn-accent" ${linkAttrs(site)} aria-label="${u.escapeHtml(siteLabel)}">${action} ${u.arrow("external")}</a>` : ""}
                            ${["7tv-anywhere", "qof"].includes(slug) ? `<a class="btn" href="/projects#${item.art}-demo" aria-label="${slug === "qof" ? "watch" : "try"} ${u.escapeHtml(title)} demo">demo</a>` : ""}
                            <a class="btn" ${linkAttrs(repo.url)} aria-label="view ${u.escapeHtml(title)} on github">${u.iconSpan("github")}github</a>
                        </div>
                    </div>
                </article>
                ${projectFiles(repo, summary)}
                <section class="related">
                    <h2>more stuff i've made</h2>
                    <div>
                        ${more.map(pick => `
                            <a href="/projects/${pick.slug}">${cover(pick)}
                                <span>${pick.title}</span>${u.arrow()}
                            </a>`).join("")}
                    </div>
                </section>
            </div>`
    }

    const notFound = pathname => `
        <div class="lost wide">
            <div class="lost-number" aria-hidden="true">4<img src="/img/mewo.webp" alt="" />4</div>
            <h1><span>404</span> i found a cat instead.</h1>
            <p>couldn't find <code id="missing-path">${AITJI.Utils.escapeHtml(pathname || "that page")}</code> tho</p>
            <nav aria-label="working routes">
                <a href="/" class="btn btn-accent">home</a>
                <a href="/projects" class="btn">projects</a>
                <button type="button" class="btn" id="go-back">go back</button>
            </nav>
        </div>`

    function privacy() {
        return (
            '<div class="legal-page wide with-toc"><div>' +
            '<p class="legal-stamp">last updated 31 december 2026</p>' +
            '<h1 class="page-title">privacy</h1>' +
            '<p class="legal-intro">this is a small personal site. it has no accounts, payments, advertising, or form that asks for personal details. some technical data is still processed so pages can load and stay secure. there is no analytics or tracking script on this site.</p>' +
            '<div class="legal-content">' +
            '<section class="legal-section legal-callout" id="summary"><h2>the useful summary</h2>' +
            '<p>cloudflare hosts aitji.xyz and manages the domain, with some DNS records served through google. this site does not use analytics and does not set tracking cookies.</p>' +
            '</section>' +
            '<section class="legal-section" id="collected"><h2>what gets processed</h2><ul>' +
            '<li><strong>request data:</strong> hosting and network providers can receive your IP address, requested URL, timestamps, browser or device details, approximate location derived from IP, and security, error, or performance information.</li>' +
            '<li><strong>browser storage:</strong> <code>sessionStorage</code> keeps a repository-data cache for about five minutes. the schedule tool stores its timetable and reduction setting in <code>localStorage</code>.</li>' +
            '<li><strong>public projects:</strong> the <a href="/projects">project list</a> loads from this site first. if that fails, your browser tries jsDelivr and then the site’s API. opening a project can request its README, license and images from jsDelivr or GitHub. badges, banners and charts can load from Shields.io, Capsule Render and Star History. the profile README displays a visit counter through GitHub’s image proxy. these requests can include your IP address and browser information.</li>' +
            '<li><strong>Discord status:</strong> this site’s API checks my public status through Lanyard. it can show a cached status for up to ten minutes if Lanyard is unavailable. your browser does not contact Discord or Lanyard for this check.</li>' +
            '</ul></section>' +
            '<section class="legal-section" id="providers"><h2>services involved</h2><div class="legal-provider-list">' +
            `<div class="legal-provider"><p class="legal-provider-name">vercel</p><p>hosts development previews and may keep operational or security logs for those previews. <a ${linkAttrs("https://vercel.com/legal/privacy-notice")}>vercel privacy</a></p></div>` +
            `<div class="legal-provider"><p class="legal-provider-name">google</p><p>serves some DNS records for this domain. <a ${linkAttrs("https://policies.google.com/privacy")}>google privacy</a></p></div>` +
            `<div class="legal-provider"><p class="legal-provider-name">cloudflare</p><p>serves the site and its api routes, manages most DNS records, and may process request metadata and keep operational or security logs. <a ${linkAttrs("https://www.cloudflare.com/policies/privacy/")}>cloudflare privacy</a></p></div>` +
            `<div class="legal-provider"><p class="legal-provider-name">GitHub and jsDelivr</p><p>serve public project files. jsDelivr also delivers site styles, icons and fonts. <a ${linkAttrs("https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement")}>GitHub privacy</a> · <a ${linkAttrs("https://www.jsdelivr.com/terms/privacy-policy")}>jsDelivr privacy</a></p></div>` +
            '</div></section>' +
            '<section class="legal-section" id="cookies"><h2>cookies and choices</h2>' +
            '<p>this site does not set its own cookies and does not run analytics. third-party services such as a proxied cdn may process requests under their own policies. browser cookie controls, extensions, and network blockers can provide additional control.</p>' +
            '</section>' +
            '<section class="legal-section" id="retention"><h2>retention and requests</h2>' +
            '<p>browser storage remains on your device until it expires, is replaced, or you clear it. provider-side logs follow the retention settings and privacy terms of each provider. because this site has no user accounts, there is usually no profile here to retrieve or delete.</p>' +
            '<p>for a privacy question or request connected to data controlled by this site, email <a href="mailto:me@aitji.xyz">me@aitji.xyz</a>. do not send secrets through ordinary email.</p>' +
            '</section>' +
            '<section class="legal-section" id="children"><h2>children</h2><p>the site is a general personal portfolio and is not designed to collect personal information from children. please do not submit personal details through linked contact channels if you are not comfortable doing so.</p></section>' +
            '<section class="legal-section" id="changes"><h2>changes</h2><p>this notice may change when the site or hosting setup changes. the date at the top will be updated when that happens.</p></section>' +
            '</div></div><nav class="toc" aria-label="on this page"></nav></div>'
        )
    }

    function tos() {
        return (
            '<div class="legal-page wide with-toc"><div>' +
            '<p class="legal-stamp">last updated 1 august 2026</p>' +
            '<h1 class="page-title">terms</h1>' +
            '<p class="legal-intro">these terms are intentionally small because this is a personal portfolio and project index rather than a paid service.</p>' +
            '<div class="legal-content">' +
            '<section class="legal-section legal-callout" id="use"><h2>using the site</h2><p>you may browse, link to, and share public pages. please do not try to disrupt the site, overload its APIs, bypass access controls, impersonate the site or its owner, or use it for unlawful activity.</p></section>' +
            '<section class="legal-section" id="content"><h2>content and source code</h2><p>unless a page says otherwise, written content and personal branding remain owned by aitji. source code published in the linked repository is available under the license included with that repository. third-party names, logos, code, and media remain subject to their own licenses and rights.</p></section>' +
            '<section class="legal-section" id="accuracy"><h2>accuracy and availability</h2><p>content is provided for general information and personal documentation. it may be incomplete, outdated, experimental, or delightfully questionable. there is no promise that the site or any project will always be available, error-free, secure, or suitable for a particular purpose.</p></section>' +
            '<section class="legal-section" id="external"><h2>external links and services</h2><p>the site links to other websites and may display public information obtained from third-party APIs. those services have their own terms and privacy practices. a link does not mean endorsement, ownership, or control.</p></section>' +
            '<section class="legal-section" id="liability"><h2>liability</h2><p>to the extent allowed by applicable law, use of the site and its code is at your own risk. aitji is not responsible for indirect loss, lost data, downtime, or damage caused by relying on content or third-party services. rights that cannot legally be excluded still apply.</p></section>' +
            '<section class="legal-section" id="changes"><h2>changes and contact</h2><p>these terms may be updated as the site changes. continued use after an update means you accept the revised terms. questions can be sent to <a href="mailto:me@aitji.xyz">me@aitji.xyz</a>.</p></section>' +
            '</div></div><nav class="toc" aria-label="on this page"></nav></div>'
        )
    }

    window.AITJI.PageTemplates = {
        homeDescription,
        pageMeta,
        home: home,
        about: about,
        projects: projects,
        projectList,
        skeleton,
        projectLoading: projectLoading,
        projectNotFound: projectNotFound,
        projectDetail: projectDetail,
        notFound: notFound,
        privacy: privacy,
        tos: tos
    }
})()
