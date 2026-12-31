'use strict'
/* Affiche le titre en cours sur le profil Discord, sans passer par le PC : la page parle directement à l'API de Discord.
   L'appli Discord est la même que celle de la version PC, et doit être réglée en « Public Client » : aucun secret ici. */
const Discord = (() => {
    const CLIENT = '1587844552285487297'
    const LOGO = `https://cdn.discordapp.com/app-icons/${CLIENT}/3b33a27d983e7b891096e665b06f834b.png?size=512`
    const API = 'https://discord.com/api/v10'
    const SCOPE = 'openid sdk.social_layer_presence'
    const HOME = new URL('./', location.href).href

    const LISTENING = 2, SHOW_TITLE_IN_LIST = 2
    const GAP = 4000, DRIFT = 1500, RETRY = 15000, REFUSED = 60000
    /* Discord efface l'affichage au bout de vingt minutes : on le renouvelle avant. */
    const RENEW = 15 * 60000
    const DAY = 86400000, PENDING = 10 * 60000

    let store, playing, changed
    let auth = null, pending = null, error = ''
    let shown = null, session = null, sentAt = 0, waitUntil = 0, busy = false
    let platform = /Android/i.test(navigator.userAgent) ? 'android' : /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'ios' : 'desktop'

    const persist = () => store.save({ auth, pending }).catch(() => {})
    /* Discord refuse les textes de moins de deux caractères ou de plus de 128. */
    const label = s => [...String(s)].slice(0, 128).join('').padEnd(2, '\u200b')
    const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    const random = n => b64(crypto.getRandomValues(new Uint8Array(n)))

    function describe({ title, artist, album, elapsed, duration }) {
        const start = Math.round(Date.now() - elapsed * 1000)
        return {
            application_id: CLIENT, name: 'Frontier Radio', type: LISTENING, status_display_type: SHOW_TITLE_IN_LIST,
            details: label(title), state: label(artist),
            timestamps: duration > 0 ? { start, end: Math.round(start + duration * 1000) } : { start },
            assets: { large_image: LOGO, ...(album && { large_text: label(album) }) },
        }
    }
    function same(a, b) {
        if (!a || !b) return a === b
        const near = k => Math.abs((a.timestamps[k] ?? 0) - (b.timestamps[k] ?? 0)) < DRIFT
        return a.details === b.details && a.state === b.state && a.assets.large_text === b.assets.large_text && near('start') && near('end')
    }

    /* ---------- Compte ---------- */
    async function token(fields) {
        const r = await fetch(`${API}/oauth2/token`, { method: 'POST', body: new URLSearchParams({ client_id: CLIENT, ...fields }) })
        const j = await r.json().catch(() => ({}))
        if (!r.ok) throw Object.assign(new Error(j.error_description || j.error || `erreur ${r.status}`), { status: r.status, code: j.error })
        return { access: j.access_token, refresh: j.refresh_token, until: Date.now() + j.expires_in * 1000 }
    }
    async function renew() {
        const mine = auth
        try {
            const next = await token({ grant_type: 'refresh_token', refresh_token: mine.refresh })
            if (auth !== mine) return
            auth = { ...next, refresh: next.refresh || mine.refresh }
            await persist()
        } catch (e) {
            if (e.code === 'invalid_grant' && auth === mine) { forget(); changed('Discord est déconnecté : reconnecte-le dans les réglages') }
            throw e
        }
    }
    function forget() { auth = null; session = null; shown = null; error = ''; persist() }

    /* Prépare la connexion et rend l'adresse à ouvrir. */
    async function connect() {
        pending = { verifier: random(48), state: random(12), at: Date.now() }
        await persist()
        const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pending.verifier))
        return 'https://discord.com/oauth2/authorize?' + new URLSearchParams({
            client_id: CLIENT, response_type: 'code', redirect_uri: HOME, scope: SCOPE,
            state: pending.state, code_challenge: b64(new Uint8Array(hash)), code_challenge_method: 'S256',
        })
    }
    const waiting = () => !!pending && Date.now() - pending.at < PENDING
    /* `answer` vaut « state.code » : c'est aussi ce que l'on recopie quand Discord a rouvert Safari au lieu de l'appli. */
    async function finish(answer) {
        const at = answer.trim().indexOf('.'), state = answer.trim().slice(0, at), code = answer.trim().slice(at + 1)
        if (!waiting() || at < 1 || state !== pending.state) throw new Error('ce code ne correspond pas à cette connexion')
        const { verifier } = pending
        pending = null
        await persist()
        auth = await token({ grant_type: 'authorization_code', code, redirect_uri: HOME, code_verifier: verifier })
        error = ''; waitUntil = 0
        await persist()
        sync()
    }
    /* Retour de Discord : rend `null`, ou { ok }, { code } à recopier, ou { error }. */
    async function comeBack() {
        const q = new URLSearchParams(location.search)
        if (!q.has('state') || !q.has('code') && !q.has('error')) return null
        history.replaceState(null, '', HOME)
        if (q.has('error')) { pending = null; persist(); return { error: q.get('error') === 'access_denied' ? 'connexion annulée' : q.get('error_description') || q.get('error') } }
        const answer = `${q.get('state')}.${q.get('code')}`
        if (!waiting() || q.get('state') !== pending.state) return { code: answer }
        try { await finish(answer); return { ok: true } } catch (e) { return { error: e.message } }
    }
    async function disconnect() {
        const old = auth, s = session
        forget()
        if (!old) return
        if (s) await call('/delete', { token: s }, old.access).catch(() => {})
        await fetch(`${API}/oauth2/token/revoke`, { method: 'POST', body: new URLSearchParams({ client_id: CLIENT, token: old.refresh || old.access }) }).catch(() => {})
    }

    /* ---------- Affichage ---------- */
    const call = (path, body, access = auth.access) => fetch(`${API}/users/@me/headless-sessions${path}`, {
        method: 'POST', keepalive: true, headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })

    /* Appelée très souvent pendant la lecture : c'est elle qui rattrape les changements, les échecs et les renouvellements,
       car iOS suspend les minuteries quand l'écran est verrouillé. */
    async function sync() {
        if (!auth || busy) return
        const track = playing()
        if (track === undefined) return
        const wanted = track && describe(track), t = Date.now()
        if (same(shown, wanted) && !(wanted && t - sentAt > RENEW)) return
        if (t < waitUntil || wanted && t - sentAt < GAP) return
        busy = true
        const mine = auth
        try {
            if (auth.until - t < DAY && wanted) await renew()
            if (!auth) return
            const r = wanted ? await call('', { activities: [{ ...wanted, platform }], ...(session && { token: session }) }) : session ? await call('/delete', { token: session }) : null
            sentAt = wanted ? Date.now() : 0
            if (!r || r.ok) {
                const made = wanted ? (await r.json()).token : null
                if (!auth) { if (made) call('/delete', { token: made }, mine.access).catch(() => {}); return }
                session = made; shown = wanted; error = ''
                return
            }
            const j = await r.json().catch(() => ({}))
            if (r.status === 429) waitUntil = Date.now() + Math.max(1, j.retry_after || 15) * 1000
            else if (r.status === 401 && auth) { waitUntil = Date.now() + RETRY; await renew(); waitUntil = 0; sentAt = 0 }
            else if (r.status >= 500) waitUntil = Date.now() + RETRY
            else if (!wanted) { session = null; shown = null }
            else if (session) { session = null; shown = null; sentAt = 0 }
            else if (platform !== 'desktop') { platform = 'desktop'; sentAt = 0 }
            else { error = `${r.status} ${j.message || ''}`.trim(); waitUntil = Date.now() + REFUSED }
        } catch { waitUntil = Math.max(waitUntil, Date.now() + RETRY) }
        finally {
            busy = false
            /* La lecture a pu s'arrêter pendant l'envoi, et plus rien ne rappellerait alors cette fonction. */
            if (auth && shown && Date.now() >= waitUntil && playing() === null) sync()
        }
    }
    /* L'appli se ferme : on n'attend pas la réponse. */
    function leave() { if (auth && session) { call('/delete', { token: session }).catch(() => {}); session = null; shown = null; sentAt = 0 } }

    return {
        async init(options) { ({ store, playing, changed } = options); ({ auth = null, pending = null } = await store.load() || {}) },
        connect, finish, comeBack, disconnect, sync, leave, waiting,
        get on() { return !!auth }, get error() { return error },
    }
})()
