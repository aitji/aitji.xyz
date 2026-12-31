import { writeFileSync } from "node:fs"

const token = process.env.GH_TOKEN
const username = "aitji"
const headers = {
  Accept: "application/vnd.github+json",
  ...(token ? { Authorization: `Bearer ${token}` } : {})
}

interface GithubRepo {
  name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  updated_at: string
  default_branch: string
  archived: boolean
  fork: boolean
  private: boolean
}

interface CleanRepo {
  name: string
  description: string
  url: string
  homepage: string
  language: string
  languages?: string[]
  branch: string
  archived: boolean
  files?: { readme?: string, license?: string }
  release?: string | null
  stars: number
  updated: string
}

async function fetchRepos(): Promise<void> {
  const repos: GithubRepo[] = []

  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&type=owner&per_page=100&page=${page}`, { headers })

    if (!res.ok) throw new Error(`GitHub API error: ${res.status} ${res.statusText}`)

    const data: GithubRepo[] = await res.json()
    repos.push(...data)

    if (data.length < 100) break
  }

  const retired = new Set(["thatako.net", "id.thatako.net", "api.thatako.net", "status.thatako.net"])
  const clean: CleanRepo[] = repos
    .filter(r => !r.fork && !r.private && !retired.has(r.name))
    .map((r) => ({
      name: r.name,
      description: r.description ?? "",
      url: r.html_url,
      homepage: r.homepage ?? "",
      language: r.language ?? "",
      branch: r.default_branch,
      archived: r.archived,
      stars: r.stargazers_count,
      updated: r.updated_at
    }))

  for (const repo of clean) {
    const api = `https://api.github.com/repos/${username}/${encodeURIComponent(repo.name)}`
    try {
      const res = await fetch(api + "/languages", { headers, signal: AbortSignal.timeout(8000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      repo.languages = Object.keys(await res.json())
    } catch (error) {
      console.warn(`Could not load languages for ${repo.name}`, error)
    }
    try {
      const res = await fetch(api + "/contents", { headers, signal: AbortSignal.timeout(8000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const entries: { type: string, name: string }[] = await res.json()
      const names = entries.filter(entry => entry.type === "file").map(entry => entry.name)
      repo.files = {
        readme: names.find(name => /^readme(?:\.md|\.markdown|\.txt)?$/i.test(name)),
        license: names.find(name => /^licen[cs]e(?:\.md|\.txt)?$/i.test(name))
      }
    } catch (error) {
      console.warn(`Could not load files for ${repo.name}`, error)
    }
    try {
      const res = await fetch(api + "/releases/latest", { headers, signal: AbortSignal.timeout(8000) })
      if (res.status === 404) repo.release = null
      else if (res.ok) repo.release = (await res.json()).tag_name
      else throw new Error(`HTTP ${res.status}`)
    } catch (error) {
      console.warn(`Could not load the latest release for ${repo.name}`, error)
    }
  }

  writeFileSync("repos.json", JSON.stringify(clean, null, 2))
  console.log(`wrote ${clean.length} repos to repos.json`)
}

fetchRepos().catch((err) => {
  console.error(err)
  process.exit(1)
})
