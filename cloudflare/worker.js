const headers = {
    'Access-Control-Allow-Origin': 'https://aitji.xyz',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=63072000'
}

const json = (data, status = 200, extra = {}) =>
    Response.json(data, { status, headers: { ...headers, ...extra } })

async function discord(request, env, ctx) {
    const key = new URL('/api/discord', request.url)
    const cached = await caches.default.match(key.href)
    const last = cached && await cached.json()
    const age = last && Math.floor((Date.now() - last.time) / 1000)
    if (last && age < 60)
        return json({ status: last.status, cached: true }, 200, { 'Cache-Control': 'public, max-age=' + (60 - age) })

    try {
        if (!env.USER_ID) throw new Error('Missing user ID')
        const res = await fetch('https://api.lanyard.rest/v1/users/' + env.USER_ID, {
            signal: AbortSignal.timeout(8000)
        })
        if (!res.ok) throw new Error('Upstream unavailable')
        const status = (await res.json()).data?.discord_status
        if (!['online', 'idle', 'dnd', 'offline'].includes(status)) throw new Error('Invalid presence')
        ctx.waitUntil(caches.default.put(key.href, Response.json({ status, time: Date.now() }, {
            headers: { 'Cache-Control': 'public, max-age=600' }
        })))
        return json({ status, cached: false }, 200, { 'Cache-Control': 'public, max-age=60' })
    } catch {
        if (last) return json({ status: last.status, cached: true, stale: true })
        return json({ error: 'failed to fetch discord status' }, 503)
    }
}

async function repos(request, env) {
    const extra = { 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' }
    for (const url of [
        'https://cdn.jsdelivr.net/gh/aitji/aitji.xyz@data/repos.json',
        'https://raw.githubusercontent.com/aitji/aitji.xyz/data/repos.json'
    ]) {
        try {
            const res = await fetch(url, { cf: { cacheTtl: 3600 }, signal: AbortSignal.timeout(5000) })
            if (!res.ok) continue
            const data = await res.json()
            if (Array.isArray(data)) return json(data, 200, extra)
        } catch { }
    }
    const snapshot = await env.ASSETS.fetch(new URL('/data/repos.json', request.url))
    if (!snapshot.ok) return json({ error: 'Failed to fetch repositories' }, 503)
    return new Response(snapshot.body, { headers: { ...headers, ...extra, 'Content-Type': 'application/json' } })
}

export default {
    async fetch(request, env, ctx) {
        const { pathname } = new URL(request.url)
        if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request)

        const key = request.headers.get('CF-Connecting-IP') || 'unknown'
        const { success } = await env.API_LIMIT.limit({ key })
        if (!success) return json({ error: 'too many requests' }, 429, { 'Retry-After': '10' })

        const path = pathname.replace(/\/$/, '')
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
        if (path === '/api/ping') return json({ pong: true, timestamp: Date.now() })
        if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405)
        if (path === '/api/discord') return discord(request, env, ctx)
        if (path === '/api/repos') return repos(request, env)
        return json({ error: 'Not found' }, 404)
    }
}
