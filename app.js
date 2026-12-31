'use strict'
const $ = id => document.getElementById(id)
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const norm = s => s.normalize('NFC').toLowerCase()
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const collator = new Intl.Collator('fr', { numeric: true, sensitivity: 'base' })
const time = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? `${h}:${String(m).padStart(2, '0')}` : m) + ':' + String(s % 60).padStart(2, '0') }
const count = n => `${n} titre${n > 1 ? 's' : ''}`

const P = {
    play: ['M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z', 1],
    pause: ['M6 4h4v16H6zM14 4h4v16h-4z', 1],
    next: ['M5 5v14l11-7zM17 5h3v14h-3z', 1],
    prev: ['M19 5v14L8 12zM4 5h3v14H4z', 1],
    shuffle: ['M3 7h3c5 0 7 10 12 10h3M3 17h3c1.8 0 3.2-1.300 4.400-3M13.600 10c1.200-1.700 2.600-3 4.400-3h3M18 4l3 3-3 3M18 14l3 3-3 3'],
    repeat: ['M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3'],
    one: ['M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3M11 10.500l1.500-1v5'],
    heart: ['M12 20.500C5 15.500 3 12.500 3 9a4.800 4.800 0 0 1 9-2.300A4.800 4.800 0 0 1 21 9c0 3.500-2 6.500-9 11.500z'],
    hearted: ['M12 20.500C5 15.500 3 12.500 3 9a4.800 4.800 0 0 1 9-2.300A4.800 4.800 0 0 1 21 9c0 3.500-2 6.500-9 11.500z', 1],
    more: ['M5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM19 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 1],
    back: ['M15 5l-7 7 7 7'], down: ['M5 9l7 7 7-7'], plus: ['M12 5v14M5 12h14'], close: ['M6 6l12 12M18 6L6 18'],
    list: ['M4 6h16M4 12h16M4 18h10'], house: ['M12 3.200a1.200 1.200 0 0 0-.800.300l-8 7a1 1 0 0 0 .700 1.700H5V19a1.500 1.500 0 0 0 1.500 1.500H9.500V15h5v5.500h3A1.500 1.500 0 0 0 19 19v-6.800h1.100a1 1 0 0 0 .700-1.700l-8-7a1.200 1.200 0 0 0-.800-.300z', 1], disc: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
    search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5'], gear: ['M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'],
    pen: ['M4 20l1-4L16 5l3 3L8 19z'], trash: ['M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'], wave: ['M5 10v4M10 6v12M15 9v6M20 5v14'], chat: ['M4 5h16v11H11l-5 4v-4H4z'],
}
const LOGO = '<svg class="logo f" viewBox="0 0 100 97.11" aria-hidden="true"><path d="M30.75 18.12C38.48 18.24 43.91 20.09 49.66 25.1C57.16 16.27 66.45 10.13 77.9 7.43C79.09 7.15 80.29 6.9 81.49 6.7C82.28 6.56 83.11 6.53 83.86 6.28C84.17 6.17 84.48 6.01 84.74 5.81C85.28 5.41 85.62 4.83 85.73 4.17C86.1 1.69 83.33 0.98 81.4 0.62C76.45 -0.3 71.25 -0.16 66.26 0.47C53.33 2.07 38.99 8 30.75 18.12z"/><path d="M8.31 44.17L52.83 44.17C52.66 42.11 52.42 40.03 51.81 38.04C49.64 30.88 43.44 24.84 35.61 23.24C24.53 20.98 13.04 26.94 9.47 37.1C8.67 39.37 8.41 41.76 8.31 44.17z"/><path d="M52.68 28.31C56.51 33.24 58.26 38.08 58.37 44.16L91.01 44.17C90.93 41.67 90.61 39.23 89.73 36.87C85.17 24.65 70.03 19.1 57.56 25.13C55.79 25.98 54.2 27.11 52.68 28.31z"/><path d="M0 48.24H100A50 48.87 0 0 1 0 48.24z"/></svg>'
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"${P[n][1] ? ' class="f"' : ''}><path d="${P[n][0]}"/></svg>`
const ib = (n, act, label, cls = '') => `<button class="ib ${cls}" data-a="${act}" aria-label="${label}">${icon(n)}</button>`

/* ---------- Stockage ---------- */
let db
const open = () => new Promise((ok, ko) => {
    const r = indexedDB.open('frontier-radio', 1)
    r.onupgradeneeded = () => { r.result.createObjectStore('audio'); r.result.createObjectStore('meta') }
    r.onsuccess = () => ok(r.result)
    r.onerror = () => ko(r.error)
})
const run = (store, mode, fn) => new Promise((ok, ko) => {
    const t = db.transaction(store, mode), r = fn(t.objectStore(store))
    t.oncomplete = () => ok(r.result)
    t.onerror = t.onabort = () => ko(t.error || r.error)
})
const get = (s, k) => run(s, 'readonly', o => o.get(k))
const put = (s, k, v) => run(s, 'readwrite', o => o.put(v, k))

/* ---------- Bibliothèque ---------- */
let lib = { tracks: [], covers: {} }
let owned = new Set(), tracks = [], byId = new Map()
const S = { favorites: [], recent: [], playlists: [], ids: [], base: [], index: -1, at: 0, shuffle: false, repeat: 'off', source: '' }
let saveTimer
function save() {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(flush, 300)
}
function flush() {
    if (audio.src && !audio.ended && !loading) S.at = audio.currentTime
    put('meta', 'state', JSON.parse(JSON.stringify(S))).catch(() => {})
}

function rebuild() {
    const known = new Set(), list = []
    for (const t of lib.tracks) {
        const key = norm(t.file)
        known.add(key)
        if (owned.has(key)) list.push({ ...t, key })
    }
    for (const key of owned) if (!known.has(key)) {
        const name = (lib.names?.[key] ?? key).replace(/\.[^.]+$/, ''), [a, ...r] = name.split(' - ')
        list.push({ id: 'local:' + key, key, title: r.length ? r.join(' - ') : name, artist: r.length ? a : 'Artiste inconnu', album: 'Singles', shelf: 'Singles', cover: null, duration: null })
    }
    tracks = list.sort((a, b) => collator.compare(a.artist, b.artist) || collator.compare(a.album, b.album) || (a.disc || 0) - (b.disc || 0) || (a.position || 0) - (b.position || 0) || collator.compare(a.title, b.title))
    byId = new Map(tracks.map(t => [t.id, t]))
}
const pick = ids => ids.map(i => byId.get(i)).filter(Boolean)

const coverUrls = {}
function coverUrl(h) {
    if (!h || !lib.covers[h]) return null
    if (!coverUrls[h]) {
        const b = atob(lib.covers[h]), u = new Uint8Array(b.length)
        for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i)
        coverUrls[h] = URL.createObjectURL(new Blob([u], { type: 'image/jpeg' }))
    }
    return coverUrls[h]
}
const cover = h => { const u = coverUrl(h); return `<div class="cv">${u ? `<img src="${u}" alt="" loading="lazy">` : ''}</div>` }

/* Couleur dominante de la pochette, assombrie comme dans la version PC. */
const tints = {}
async function tint(h) {
    const u = coverUrl(h)
    if (!u) return 'var(--tint)'
    if (tints[h]) return tints[h]
    const img = new Image(); img.src = u
    try { await img.decode() } catch { return 'var(--tint)' }
    const c = Object.assign(document.createElement('canvas'), { width: 24, height: 24 }).getContext('2d')
    c.drawImage(img, 0, 0, 24, 24)
    const d = c.getImageData(0, 0, 24, 24).data
    const bins = Array.from({ length: 18 }, () => [0, 0, 0])
    for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, m = Math.max(r, g, b), k = m - Math.min(r, g, b)
        if (k < .06) continue
        const s = m === r ? ((g - b) / k + 6) % 6 : m === g ? (b - r) / k + 2 : (r - g) / k + 4
        const l = m - k / 2, bin = bins[Math.floor(s * 3) % 18]
        bin[0] += k; bin[1] += s * 60 * k; bin[2] += k / (1 - Math.abs(2 * l - 1)) * k
    }
    const top = bins.map((b, i) => { const n = bins[(i + 1) % 18], turn = i === 17 ? 360 * n[0] : 0; return [b[0] + n[0], b[1] + n[1] + turn, b[2] + n[2]] }).reduce((a, b) => b[0] > a[0] ? b : a)
    if (top[0] / 576 < .012) return tints[h] = 'var(--tint)'
    const hue = top[1] / top[0] % 360
    return tints[h] = `hsl(${hue} ${Math.min(72, Math.max(50, top[2] / top[0] * 100))}% ${hue > 40 && hue < 90 ? 26 : 33}%)`
}

/* ---------- Import ---------- */
const TYPES = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg', opus: 'audio/ogg', webm: 'audio/webm' }
/* Lit un zip par morceaux, sans jamais le charger en entier. */
async function unzip(file) {
    const view = async (a, b) => new DataView(await file.slice(a, b).arrayBuffer())
    const from = Math.max(0, file.size - 65557), tail = await view(from, file.size)
    let e = tail.byteLength - 22
    while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--
    if (e < 0) throw new Error('zip illisible')
    const total = tail.getUint16(e + 10, true), start = tail.getUint32(e + 16, true)
    const dir = await view(start, start + tail.getUint32(e + 12, true)), out = []
    for (let i = 0, o = 0; i < total; i++) {
        if (dir.getUint32(o, true) !== 0x02014b50) throw new Error('zip illisible')
        const method = dir.getUint16(o + 10, true), size = dir.getUint32(o + 20, true), n = dir.getUint16(o + 28, true), at = dir.getUint32(o + 42, true)
        const full = new TextDecoder().decode(new Uint8Array(dir.buffer, o + 46, n)), name = full.split('/').pop()
        o += 46 + n + dir.getUint16(o + 30, true) + dir.getUint16(o + 32, true)
        if (!name || name.startsWith('.') || full.startsWith('__MACOSX')) continue
        const body = async () => {
            const h = await view(at, at + 30), a = at + 30 + h.getUint16(26, true) + h.getUint16(28, true), part = file.slice(a, a + size)
            return method === 0 ? new Response(part) : new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw')))
        }
        out.push({ name, text: async () => (await body()).text(), arrayBuffer: async () => (await body()).arrayBuffer() })
    }
    return out
}

let importing = false
async function importFiles(files) {
    if (importing || !files.length) return
    importing = true
    navigator.storage?.persist?.().catch(() => {})
    const names = { ...lib.names }
    let added = 0, kept = 0, failed = 0, full = false, index = false
    const all = []
    for (const f of files) {
        if (!/\.zip$/i.test(f.name)) { all.push(f); continue }
        try { all.push(...await unzip(f)) } catch { failed++ }
    }
    files = all
    for (const f of files.filter(f => /\.json$/i.test(f.name))) {
        try {
            const j = JSON.parse(await f.text())
            if (j.format !== 'frontier-radio' || !Array.isArray(j.tracks)) throw 0
            const first = !lib.tracks.length
            lib = { tracks: j.tracks, covers: j.covers || {}, names }
            await put('meta', 'library', lib)
            if (first) { S.favorites = [...new Set([...S.favorites, ...j.favorites || []])]; S.recent = S.recent.length ? S.recent : j.recent || [] }
            index = true
        } catch { failed++ }
    }
    const songs = files.filter(f => TYPES[f.name.split('.').pop().toLowerCase()])
    sheet(`<b>Import des musiques</b><p id="ip">Préparation…</p><div class="bar"><i id="ib"></i></div><p style="margin:12px 0 0">Garde l’appli ouverte.</p>`, true)
    for (let i = 0; i < songs.length; i++) {
        const f = songs[i], key = norm(f.name)
        $('ip').textContent = `${i + 1} sur ${songs.length} : ${f.name.replace(/\.[^.]+$/, '')}`
        $('ib').style.width = `${(i + 1) / songs.length * 100}%`
        if (owned.has(key)) { kept++; continue }
        try {
            const data = await f.arrayBuffer()
            if (!data.byteLength) throw 0
            await put('audio', key, new Blob([data], { type: TYPES[key.split('.').pop()] }))
            owned.add(key); names[key] = f.name.normalize('NFC'); added++
        } catch (e) {
            if (e?.name === 'QuotaExceededError') { full = true; break }
            failed++
        }
    }
    lib.names = names
    await put('meta', 'library', lib).catch(() => {})
    importing = false
    rebuild(); save(); closeSheet(); go('home')
    if (full) sheet(`<b>Plus assez de place</b><p>${count(added)} importé${added > 1 ? 's' : ''}. Libère de l’espace sur l’iPhone, puis relance l’import : il reprendra où il s’est arrêté.</p><div class="acts"><button class="btn" data-a="shut">OK</button></div>`)
    else notice([added ? `${count(added)} ajouté${added > 1 ? 's' : ''}` : index ? 'Bibliothèque mise à jour' : 'Aucun nouveau titre', kept && `${kept} déjà là`, failed && `${failed} illisible${failed > 1 ? 's' : ''}`].filter(Boolean).join(', '))
}

/* ---------- Lecture ---------- */
const audio = $('audio')
let current = null, url = null, ahead = null, loading = false, turn = 0, wantPlay = false, fails = 0
const blobUrl = async t => { const b = await get('audio', t.key); if (!b) throw new Error('absent'); return URL.createObjectURL(b) }
const nextIndex = auto => {
    if (S.index + 1 < S.ids.length) return S.index + 1
    return S.repeat === 'all' || !auto && S.repeat === 'one' ? 0 : -1
}
/* Le titre suivant est chargé à l’avance : écran verrouillé, iOS ne laisse pas le temps d’aller le chercher. */
async function prepare() {
    const t = byId.get(S.ids[nextIndex(true)])
    if (ahead?.id === t?.id) return
    if (ahead) { URL.revokeObjectURL(ahead.url); ahead = null }
    if (!t) return
    const mine = turn
    try {
        const u = await blobUrl(t)
        if (mine !== turn || ahead) URL.revokeObjectURL(u)
        else ahead = { id: t.id, url: u }
    } catch {}
}
function start(i, play = true, at = 0) {
    const t = byId.get(S.ids[i])
    if (!t) return
    const mine = ++turn
    S.index = i; S.at = at; current = t; wantPlay = play; loading = true
    const use = u => {
        if (mine !== turn) return URL.revokeObjectURL(u)
        const old = url
        url = u; audio.src = u
        if (at) audio.addEventListener('loadedmetadata', () => { if (mine === turn) audio.currentTime = at }, { once: true })
        loading = false
        if (play) audio.play().catch(e => { if (e.name === 'NotAllowedError') { wantPlay = false; paint() } })
        if (old) URL.revokeObjectURL(old)
        prepare()
    }
    if (ahead?.id === t.id) { const u = ahead.url; ahead = null; use(u) }
    else { audio.pause(); blobUrl(t).then(use, () => mine === turn && broken()) }
    if (play) S.recent = [t.id, ...S.recent.filter(x => x !== t.id)].slice(0, 30)
    media(t); paint(true); save()
}
function broken() {
    loading = false
    notice(`Lecture impossible : ${current?.title ?? ''}`)
    if (++fails < Math.min(5, S.ids.length) && nextIndex(true) >= 0 && wantPlay) start(nextIndex(true))
    else { wantPlay = false; paint() }
}
function mix(ids, first) {
    const r = ids.filter(x => x !== first)
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
    return first ? [first, ...r] : r
}
function playList(ids, id, source, shuffle = S.shuffle) {
    if (!ids.length) return
    fails = 0; S.base = [...ids]; S.shuffle = shuffle; S.source = source
    S.ids = shuffle ? mix(ids, id) : [...ids]
    start(id ? S.ids.indexOf(id) : 0)
}
function toggle() {
    if (!current) return playList(tracks.map(t => t.id), null, 'Tous les titres')
    if (!audio.src) return start(S.index, true, S.at)
    if (audio.paused) { wantPlay = true; audio.play().catch(() => {}) } else { wantPlay = false; audio.pause() }
}
function skip(auto = false) {
    const i = nextIndex(auto)
    if (i >= 0) start(i)
    else { wantPlay = false; start(0, false) }
}
function previous() {
    if (audio.currentTime > 3 || S.index < 1) { audio.currentTime = 0; paintTime() } else start(S.index - 1)
}
const length = () => Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : current?.duration || 0
const now = () => audio.src && !loading && audio.readyState ? audio.currentTime : S.at
audio.addEventListener('ended', () => { if (S.repeat === 'one') { audio.currentTime = 0; audio.play().catch(() => {}) } else skip(true) })
audio.addEventListener('error', () => { if (audio.getAttribute('src') && !loading) broken() })
audio.addEventListener('playing', () => { fails = 0; paint() })
audio.addEventListener('pause', () => { if (!loading) { paint(); save() } })
audio.addEventListener('timeupdate', () => { paintTime(); Discord.sync() })
audio.addEventListener('loadedmetadata', () => { paintTime(); Discord.sync() })
/* `null` à l’arrêt ; `undefined` entre deux titres, où il ne faut rien changer. */
const onAir = () => loading || audio.ended ? undefined : !current || audio.paused || audio.error ? null : { title: current.title, artist: current.artist, album: current.album, elapsed: now(), duration: length() }

const MS = navigator.mediaSession
function media(t) {
    if (!MS) return
    const c = t.cover && lib.covers[t.cover]
    MS.metadata = new MediaMetadata({ title: t.title, artist: t.artist, album: t.album, artwork: [{ src: c ? `data:image/jpeg;base64,${c}` : new URL('icon-512.png', location.href).href, sizes: c ? '600x600' : '512x512', type: c ? 'image/jpeg' : 'image/png' }] })
}
if (MS) for (const [k, f] of Object.entries({
    play: () => { if (audio.paused) toggle() }, pause: () => { if (!audio.paused) toggle() }, nexttrack: () => skip(), previoustrack: previous,
    seekto: e => { audio.currentTime = e.seekTime; paintTime() },
})) try { MS.setActionHandler(k, f) } catch {}

/* ---------- Affichage ---------- */
let view = { name: 'home' }, stack = [], libTab = 'Albums', query = '', shown = []
const isFav = id => S.favorites.includes(id)
const EQ = '<span class="eq"><i></i><i></i><i></i></span>'
const row = (t, i, extra = '') => `<div class="row" data-id="${esc(t.id)}" data-i="${i}"><button class="go" data-a="play">${cover(t.cover)}<div class="tx"><b class="cut">${EQ}<span class="cut">${esc(t.title)}</span></b><div class="soft cut">${esc(t.artist)}${t.duration ? ` · ${time(t.duration)}` : ''}</div></div></button>${extra || ib('more', 'menu', 'Plus d’actions')}</div>`
const groups = (list, key) => { const m = new Map(); for (const t of list) { const k = key(t); m.has(k) ? m.get(k).push(t) : m.set(k, [t]) } return [...m.values()] }
const albumList = list => groups(list, t => t.artist + '\n' + t.album)
const albumCard = a => `<button class="card" data-a="album" data-k="${esc(a[0].artist + '\n' + a[0].album)}">${cover((a.find(t => t.cover) || a[0]).cover)}<b class="cut">${esc(a[0].album)}</b><div class="soft cut">${esc(a[0].artist)}</div></button>`
const tile = (art, name, a, k = '') => `<button class="tile" data-a="${a}" data-k="${esc(k)}">${art}<span>${esc(name)}</span></button>`
const favArt = `<div class="cv fav">${icon('hearted')}</div>`, plArt = `<div class="cv pl">${icon('list')}</div>`

const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches
const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
let skipInstall = false

function collection() {
    const { type, k } = view
    if (type === 'fav') return { title: 'Favoris', list: pick(S.favorites), art: favArt }
    if (type === 'all') return { title: 'Tous les titres', list: tracks, art: cover(null) }
    if (type === 'playlist') { const p = S.playlists.find(p => p.id === +k); return p && { title: p.name, list: pick(p.tracks), art: plArt, playlist: p } }
    if (type === 'artist') { const list = tracks.filter(t => t.artist === k), h = list.find(t => t.cover)?.cover; return { title: k, list, art: cover(h), cover: h } }
    const list = tracks.filter(t => t.artist + '\n' + t.album === k), h = list.find(t => t.cover)?.cover
    return { title: k.split('\n')[1], sub: k.split('\n')[0], year: list[0]?.year, list, art: cover(h), cover: h }
}

const VIEWS = {
    setup() {
        if (isIos && !standalone && !skipInstall) return `<div class="setup">${LOGO}<h1>Installe Frontier Radio</h1><ol><li>Touche <b>Partager</b> dans Safari.</li><li>Choisis <b>Sur l’écran d’accueil</b>, puis <b>Ajouter</b>.</li><li>Ouvre l’appli depuis ta nouvelle icône pour y importer tes musiques.</li></ol><p>Les musiques importées ici, dans Safari, ne suivraient pas dans l’appli.</p><button class="link" data-a="skipinstall">Continuer quand même dans Safari</button></div>`
        return `<div class="setup">${LOGO}<h1>Importe tes musiques</h1><ol><li>Touche <b>Choisir Musiques.zip</b>, puis <b>Choisir un fichier</b>.</li><li>Sélectionne <b>Musiques.zip</b>.</li></ol><p>Titres, pochettes et favoris s’importent d’un coup, et tout reste sur ton iPhone. Tu peux aussi choisir des fichiers audio un par un.</p><button class="btn" data-a="import">${icon('plus')}Choisir Musiques.zip</button></div>`
    },
    home() {
        const recent = pick(S.recent).slice(0, 12), favs = shown = pick(S.favorites), albums = albumList(tracks.filter(t => t.shelf === 'Albums'))
        const shelves = albumList(tracks.filter(t => t.shelf !== 'Albums')).sort((a, b) => b.length - a.length).slice(0, 4)
        const art = `<div class="cv mos">${albums.filter(a => a.some(t => t.cover)).slice(0, 4).map(a => `<img src="${coverUrl(a.find(t => t.cover).cover)}" alt="">`).join('')}</div>`
        return `<div class="tiles">${tile(art, 'Ma musique', 'lib')}${tile(favArt, 'Favoris', 'fav')}${S.playlists.slice(0, 4).map(p => tile(plArt, p.name, 'playlist', p.id)).join('')}${shelves.map(a => tile(cover(a.find(t => t.cover)?.cover), `${a[0].album} · ${a[0].artist}`, 'album', a[0].artist + '\n' + a[0].album)).join('')}</div>
        ${recent.length ? `<h2>Écoutés récemment</h2><div class="rail">${recent.map(t => `<button class="card" data-a="recent" data-id="${esc(t.id)}">${cover(t.cover)}<b class="cut">${esc(t.title)}</b><div class="soft cut">${esc(t.artist)}</div></button>`).join('')}</div>` : ''}
        <div class="more"><h2>Albums</h2><button data-a="lib">Tout voir</button></div><div class="grid">${albums.slice(0, 6).map(albumCard).join('')}</div>
        ${favs.length ? `<div class="more"><h2>Vos favoris</h2><button data-a="fav">Tout voir</button></div>${favs.slice(0, 5).map((t, i) => row(t, i)).join('')}` : ''}`
    },
    library() {
        const tabs = ['Albums', 'Titres', 'Artistes', 'Playlists']
        let body
        if (libTab === 'Albums') body = `<div class="grid">${albumList(tracks).map(albumCard).join('')}</div>`
        if (libTab === 'Titres') { shown = [...tracks].sort((a, b) => collator.compare(a.title, b.title)); body = shown.map((t, i) => row(t, i)).join('') }
        if (libTab === 'Artistes') body = groups(tracks, t => t.artist).map(a => `<div class="row"><button class="go" data-a="artist" data-k="${esc(a[0].artist)}">${cover(a.find(t => t.cover)?.cover)}<div class="tx"><b class="cut">${esc(a[0].artist)}</b><div class="soft">${count(a.length)}</div></div></button></div>`).join('')
        if (libTab === 'Playlists') body = `<button class="btn alt" data-a="newpl" style="margin-bottom:10px">${icon('plus')}Nouvelle playlist</button>` + S.playlists.map(p => `<div class="row"><button class="go" data-a="playlist" data-k="${p.id}">${plArt}<div class="tx"><b class="cut">${esc(p.name)}</b><div class="soft">${count(pick(p.tracks).length)}</div></div></button></div>`).join('')
        return `<div class="head"><h1 style="flex:1">Ma musique</h1>${ib('gear', 'settings', 'Réglages')}</div><div class="segs">${tabs.map(t => `<button class="seg ${t === libTab ? 'on' : ''}" data-a="seg" data-k="${t}">${t}</button>`).join('')}</div>${body}`
    },
    search: () => '<div class="head"><h1>Recherche</h1></div><div id="res"></div>',
    collection() {
        const c = collection()
        if (!c) return ''
        shown = c.list
        const sum = c.list.reduce((s, t) => s + (t.duration || 0), 0)
        return `<div class="top">${ib('back', 'back', 'Retour')}${c.playlist ? ib('more', 'plmenu', 'Actions de la playlist') : ''}</div><div class="hero">${c.art}<div><h1>${esc(c.title)}</h1><div class="soft">${[c.sub, c.year, count(c.list.length), sum && `${Math.round(sum / 60)} min`].filter(Boolean).map(esc).join(' · ')}</div></div></div>${c.list.length ? `<div class="go2"><button class="disc" data-a="playall" aria-label="Lire">${icon('play')}</button>${ib('shuffle', 'shuffleall', 'Lire en aléatoire')}</div>${c.list.map((t, i) => row(t, i)).join('')}` : `<div class="empty">${view.type === 'fav' ? 'Touche le cœur d’un titre pour le retrouver ici.' : 'Rien ici pour l’instant. Ajoute des titres depuis leur menu.'}</div>`}`
    },
}
function results() {
    const q = fold(query.trim())
    shown = q ? tracks.filter(t => q.split(/\s+/).every(w => fold(`${t.title} ${t.artist} ${t.album}`).includes(w))) : []
    if (!$('res')) return
    $('res').innerHTML = shown.length ? shown.map((t, i) => row(t, i)).join('') : `<div class="empty">${q ? 'Aucun titre trouvé.' : 'Cherche dans tes titres.'}</div>`
    paint()
}
function render(keep = false) {
    const el = $('view'), y = el.scrollTop, name = tracks.length ? view.name : 'setup'
    if (view.name === 'collection' && !collection()) return go('library')
    const setup = name === 'setup'
    el.classList.toggle('full', setup)
    el.innerHTML = setup ? VIEWS.setup() : `<div class="in0">${VIEWS[name]()}</div>`
    el.scrollTop = keep ? y : view.y || 0
    if (name === 'search') results()
    if (name === 'collection') tint(collection().cover).then(c => el.firstChild?.style.setProperty('--t', c))
    $('dock').hidden = $('bar').hidden = setup
    if (!setup) {
        if (!$('q')) $('bar').innerHTML = `<button class="rd" data-a="home" aria-label="Accueil">${icon('house')}</button><label>${icon('search')}<input id="q" type="search" placeholder="Titre, album ou artiste" aria-label="Chercher un titre, un album ou un artiste" autocomplete="off" autocorrect="off" enterkeyhint="search"></label><button class="rd" data-a="lib" aria-label="Ma musique">${icon('disc')}</button>`
        const root = stack[0]?.name || view.name
        document.querySelector('[data-a=home]').classList.toggle('on', root === 'home')
        document.querySelector('.rd[data-a=lib]').classList.toggle('on', root === 'library')
    }
    paint()
}
function go(name) {
    stack = []; view = { name }
    if (name !== 'search') { query = ''; if ($('q')) $('q').value = '' }
    render()
}
function into(type, k) { view.y = $('view').scrollTop; stack.push(view); view = { name: 'collection', type, k }; render() }
function back() { if (stack.length) { view = stack.pop(); render() } }

const WING = 'M0 0h1.200c1.900 0 3.500.7 4.700 1.900L26 22H0z', WING2 = 'M26 0h-1.200c-1.900 0-3.500.7-4.700 1.900L0 22h26z'
function paint(full = false) {
    const playing = !audio.paused || loading && wantPlay
    if (MS) MS.playbackState = playing ? 'playing' : 'paused'
    $('app').classList.toggle('play', playing)
    document.querySelectorAll('.row[data-id]').forEach(r => r.classList.toggle('now', r.dataset.id === current?.id))
    const n = $('now'), open = !$('player').hidden, id = current?.id
    n.hidden = !current || open
    if (current) {
        n.innerHTML = `<button class="go" data-a="expand" aria-label="Ouvrir le lecteur">${cover(current.cover)}<div class="tx"><b class="cut">${esc(current.title)}</b><div class="soft cut">${esc(current.artist)}</div></div></button>${heart()}`
        tint(current.cover).then(c => { if (current.id === id) { n.style.setProperty('--nt', c); $('player').style.setProperty('--t', c) } })
        if (open) paintPlayer(full)
    }
    const off = current ? '' : ' disabled'
    $('keys').innerHTML = `<div class="w"><div>${ib('shuffle', 'shuffle', 'Lecture aléatoire', S.shuffle ? 'on' : '')}${ib('prev', 'prev', 'Titre précédent', 'big').replace('>', off + '>')}</div><svg viewBox="0 0 26 22" preserveAspectRatio="none"><path d="${WING}"/></svg></div>
    <button class="key" data-a="toggle" aria-label="${playing ? 'Pause' : 'Lecture'}"><svg viewBox="38.15 0 65.9 22" preserveAspectRatio="none"><path d="M40.96 0h60.28a2.76 2.76 0 0 1 1.95 4.71L85.900 22H56.300L39.010 4.710A2.760 2.760 0 0 1 40.960 0z"/></svg>${icon(playing ? 'pause' : 'play')}</button>
    <div class="w"><svg viewBox="0 0 26 22" preserveAspectRatio="none"><path d="${WING2}"/></svg><div>${ib('next', 'next', 'Titre suivant', 'big').replace('>', off + '>')}${ib(S.repeat === 'one' ? 'one' : 'repeat', 'repeat', { off: 'Répéter la liste', all: 'Répéter ce titre', one: 'Ne plus répéter' }[S.repeat], S.repeat !== 'off' ? 'on' : '')}</div></div>`
    measure(); paintTime(); Discord.sync()
}
const heart = () => ib(isFav(current.id) ? 'hearted' : 'heart', 'favnow', isFav(current.id) ? 'Retirer des favoris' : 'Ajouter aux favoris', isFav(current.id) ? 'on' : '')
function paintPlayer(full) {
    const top = $('queue')?.scrollTop, up = S.ids.slice(S.index + 1).map((id, i) => [byId.get(id), S.index + 1 + i]).filter(x => x[0])
    $('player').innerHTML = `${cover(current.cover)}<div class="top">${ib('down', 'shrink', 'Réduire')}<span class="cut">${esc(S.source)}</span>${ib('more', 'menunow', 'Plus d’actions')}</div><div id="sp"></div>
    <div class="ttl"><div><b class="cut">${esc(current.title)}</b><span class="soft">${esc(current.artist)}</span></div>${heart()}</div>
    <div id="queue">${up.length ? '<h3>À suivre</h3>' : ''}${up.map(([t, i]) => `<div class="row"><button class="go" data-a="jump" data-k="${i}">${cover(t.cover)}<div class="tx"><b class="cut">${esc(t.title)}</b><div class="soft cut">${esc(t.artist)}</div></div></button></div>`).join('')}</div>`
    if (top && !full) $('queue').scrollTop = top
}
let scrub = null, lastPos = 0
function paintTime() {
    const d = current ? length() : 0, t = current ? scrub ?? now() : 0
    if (current && Date.now() - lastPos > 5000 && !audio.paused) { lastPos = Date.now(); save(); try { MS?.setPositionState({ duration: d, position: Math.min(t, d), playbackRate: 1 }) } catch {} }
    $('el').textContent = time(t); $('du').textContent = time(d)
    const el = $('dial'); el.setAttribute('aria-valuemax', Math.round(d)); el.setAttribute('aria-valuenow', Math.round(t)); el.setAttribute('aria-valuetext', time(t))
    dial(el.firstChild, d, t)
}
const STEPS = [[1, 5, 30], [2, 10, 60], [5, 30, 60], [10, 60, 300], [30, 300, 600], [60, 600, 1800], [300, 1800, 3600]]
function dial(cv, d, t) {
    const r = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight
    if (!w) return
    if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r) }
    const c = cv.getContext('2d'), idle = !d, len = d || 180
    c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = idle ? .4 : 1
    const [a, b, m] = STEPS.find(s => w * s[0] / len >= 4) || STEPS[6], x1 = t / len * (w - 2)
    c.font = '500 12px BJ, sans-serif'; c.textAlign = 'center'
    for (let s = 0; s <= len; s += a) {
        const x = Math.round(s / len * (w - 2) * r) / r, k = s % m === 0 ? 2 : s % b === 0 ? 1 : 0
        c.fillStyle = !idle && x <= x1 ? '#0095FF' : ['#3D3D3D', '#606060', '#A9A9A9'][k]
        c.fillRect(x, 10, 2, [7, 11, 17][k])
        if (k === 2 && s && x < w - 12) { c.fillStyle = '#B4B4B4'; c.fillText(time(s), x + 1, 43) }
    }
    if (idle) return
    c.fillStyle = '#fff'; c.beginPath(); const x = Math.min(w - 4, Math.max(0, x1 - 1)); c.roundRect ? c.roundRect(x, 6, 4, 26, 2) : c.rect(x, 6, 4, 26); c.fill()
}
$('dial').addEventListener('pointerdown', e => {
    if (!current || !length()) return
    const at = v => { const b = $('dial').getBoundingClientRect(); scrub = Math.min(1, Math.max(0, (v.clientX - b.left) / b.width)) * length(); paintTime() }
    const end = v => { removeEventListener('pointermove', at); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); if (v.type === 'pointerup') seek(scrub); scrub = null; paintTime() }
    addEventListener('pointermove', at); addEventListener('pointerup', end); addEventListener('pointercancel', end)
    at(e)
})
/* Installée sur iOS, la page est plus courte que l’écran, de la hauteur de la barre d’état. */
function measure() {
    const tall = standalone && isIos && innerHeight > innerWidth
    document.documentElement.style.setProperty('--h', `${tall ? Math.max(innerHeight, screen.height) : innerHeight}px`)
    if (!$('dock').hidden) $('app').style.setProperty('--dock', `${$('app').getBoundingClientRect().bottom - $('dock').getBoundingClientRect().top + 6}px`)
}
function seek(s) { s = Math.min(Math.max(0, s), Math.max(0, length() - .5)); S.at = s; if (audio.src && audio.readyState) audio.currentTime = s; save() }
$('dial').addEventListener('keydown', e => {
    if (!current || !/^Arrow(Left|Right)$/.test(e.key)) return
    e.preventDefault(); seek(now() + (e.key === 'ArrowLeft' ? -5 : 5)); paintTime()
})

/* ---------- Feuilles et actions ---------- */
let locked = false, onSheet = null
function sheet(html, lock = false) { locked = lock; $('sheet').innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; $('sheet').classList.remove('mid'); $('sheet').hidden = false }
function closeSheet() { locked = false; $('sheet').hidden = true; $('sheet').innerHTML = '' }
const item = (i, l, a, k = '', cls = '') => `<button class="it ${cls}" data-a="${a}" data-k="${esc(k)}">${icon(i)}<span class="cut">${esc(l)}</span></button>`
let noticeTimer
function notice(t) { $('notice').innerHTML = `<span>${esc(t)}</span>`; $('notice').classList.add('on'); clearTimeout(noticeTimer); noticeTimer = setTimeout(() => $('notice').classList.remove('on'), 3200) }
let target = null, targetIndex = -1
function menu(t, i = -1) {
    if (!t) return
    target = t; targetIndex = i
    const pl = i >= 0 && view.name === 'collection' && view.type === 'playlist'
    sheet(`<b class="cut">${esc(t.title)}</b>` + item(isFav(t.id) ? 'hearted' : 'heart', isFav(t.id) ? 'Retirer des favoris' : 'Ajouter aux favoris', 'favt') + item('next', 'Lire juste après', 'after') + item('plus', 'Ajouter à une playlist', 'addto') + (pl ? item('trash', 'Retirer de cette playlist', 'removet', '', 'bad') : '') + item('disc', 'Voir l’album', 'toalbum') + item('wave', 'Voir l’artiste', 'toartist'))
}
function ask(title, value, done) {
    onSheet = done
    sheet(`<b>${esc(title)}</b><input class="field" id="name" maxlength="40" placeholder="Nom de la playlist" value="${esc(value)}"><div class="acts"><button class="btn alt" data-a="shut">Annuler</button><button class="btn" data-a="okname">Enregistrer</button></div>`)
    $('sheet').classList.add('mid'); $('name').focus()
}
const fav = id => { S.favorites = isFav(id) ? S.favorites.filter(x => x !== id) : [id, ...S.favorites]; save(); paint(); if (view.type === 'fav' || view.name === 'home') render(true) }
const newPlaylist = ids => ask('Nouvelle playlist', '', name => { S.playlists.push({ id: Math.max(0, ...S.playlists.map(p => p.id)) + 1, name, tracks: ids }); save(); render(true); notice('Playlist créée') })
const shrink = () => { $('player').hidden = true; paint() }
const sourceName = () => view.name === 'collection' ? collection().title : view.name === 'search' ? 'Recherche' : view.name === 'home' ? 'Favoris' : 'Tous les titres'

const codeField = '<p style="margin:16px 0 8px">Discord t’a donné un code ? Colle-le ici.</p><input class="field" id="code" placeholder="Code" aria-label="Code" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><div class="acts"><button class="btn alt" data-a="dccode">Valider le code</button></div>'
async function linked(result) {
    const r = await result
    if (!r) return
    if (r.code) return sheet(`<b>Encore une étape</b><p>Copie ce code, puis ouvre Frontier Radio depuis ton écran d’accueil : Réglages, Afficher sur Discord, et colle-le.</p><input class="field" id="code" readonly aria-label="Code" value="${esc(r.code)}"><div class="acts"><button class="btn alt" data-a="shut">Fermer</button><button class="btn" data-a="dccopy">Copier</button></div>`)
    if (r.error) return sheet(`<b>Discord n’est pas connecté</b><p>${esc(r.error)}</p><div class="acts"><button class="btn alt" data-a="shut">Fermer</button><button class="btn" data-a="discord">Réessayer</button></div>`)
    closeSheet(); notice('Discord connecté')
}

const A = {
    home: () => go('home'), lib: () => go('library'), back, seg: d => { libTab = d.k; render() },
    fav: () => into('fav'), all: () => into('all'), album: d => into('album', d.k), artist: d => into('artist', d.k), playlist: d => into('playlist', d.k),
    play: (d, el) => playList(shown.map(t => t.id), el.closest('.row').dataset.id, sourceName()),
    recent: d => playList(pick(S.recent).map(t => t.id), d.id, 'Écoutés récemment'),
    playall: () => playList(shown.map(t => t.id), shown[0].id, sourceName(), false),
    shuffleall: () => playList(shown.map(t => t.id), null, sourceName(), true),
    toggle, next: () => skip(), prev: previous, jump: d => start(+d.k),
    expand: () => { $('player').hidden = false; paint(true) }, shrink,
    shuffle: () => { S.shuffle = !S.shuffle; if (!current) return paint(); S.ids = S.shuffle ? mix(S.base, current.id) : [...S.base]; S.index = Math.max(0, S.ids.indexOf(current.id)); prepare(); save(); paint() },
    repeat: () => { S.repeat = { off: 'all', all: 'one', one: 'off' }[S.repeat]; prepare(); save(); paint() },
    favnow: () => fav(current.id), menunow: () => menu(current),
    menu: (d, el) => { const r = el.closest('.row').dataset; menu(byId.get(r.id), +r.i) },
    favt: () => { closeSheet(); fav(target.id) },
    after: () => {
        closeSheet()
        if (!current) return playList([target.id], target.id, 'File d’attente')
        if (target.id === current.id) return
        S.ids = S.ids.filter(x => x !== target.id); S.index = S.ids.indexOf(current.id); S.ids.splice(S.index + 1, 0, target.id)
        if (!S.base.includes(target.id)) S.base.splice(S.base.indexOf(current.id) + 1, 0, target.id)
        prepare(); save(); paint(); notice('Ajouté juste après')
    },
    addto: () => sheet('<b>Ajouter à une playlist</b>' + item('plus', 'Nouvelle playlist', 'newwith') + S.playlists.map(p => item('list', p.name, 'addpl', p.id)).join('')),
    newwith: () => newPlaylist([target.id]), newpl: () => newPlaylist([]),
    addpl: d => { const p = S.playlists.find(p => p.id === +d.k), has = p.tracks.includes(target.id); if (!has) p.tracks.push(target.id); closeSheet(); save(); notice(has ? 'Déjà dans cette playlist' : `Ajouté à ${p.name}`) },
    removet: () => { const p = collection().playlist; p.tracks = p.tracks.filter(x => x !== target.id); closeSheet(); save(); render(true) },
    toalbum: () => { closeSheet(); shrink(); into('album', target.artist + '\n' + target.album) }, toartist: () => { closeSheet(); shrink(); into('artist', target.artist) },
    plmenu: () => sheet(`<b class="cut">${esc(collection().title)}</b>` + item('pen', 'Renommer', 'rename') + item('trash', 'Supprimer la playlist', 'delpl', '', 'bad')),
    rename: () => { const p = collection().playlist; ask('Renommer la playlist', p.name, n => { p.name = n; save(); render(true) }) },
    delpl: () => sheet(`<b>Supprimer « ${esc(collection().title)} » ?</b><p>Les titres restent dans ta musique.</p><div class="acts"><button class="btn alt" data-a="shut">Annuler</button><button class="btn bad" data-a="delok">Supprimer</button></div>`),
    delok: () => { const id = collection().playlist.id; S.playlists = S.playlists.filter(p => p.id !== id); closeSheet(); save(); back() },
    okname: () => { const n = $('name').value.trim(); if (!n) return $('name').focus(); const f = onSheet; closeSheet(); f(n) },
    shut: closeSheet,
    settings: async () => {
        const e = await navigator.storage?.estimate?.().catch(() => null), p = await navigator.storage?.persisted?.().catch(() => false)
        sheet(`<b>Réglages</b><p>${count(tracks.length)}${e?.usage ? `, environ ${Math.round(e.usage / 1e6)} Mo utilisés` : ''}. ${p ? 'Stockage protégé par iOS.' : 'iOS peut effacer ces musiques s’il manque de place : garde le dossier d’origine.'}</p>` + item('plus', 'Importer des musiques', 'import') + item('chat', Discord.on ? 'Discord : activé' : 'Afficher sur Discord', 'discord'))
    },
    discord: () => {
        if (Discord.on) return sheet(`<b>Discord</b><p>${Discord.error ? `Discord refuse l’affichage : ${esc(Discord.error)}` : 'Ta musique s’affiche sur ton profil pendant la lecture.'}</p><div class="acts"><button class="btn alt" data-a="shut">Fermer</button><button class="btn bad" data-a="dcoff">Déconnecter</button></div>`)
        sheet(`<b>Afficher sur Discord</b><p>Autorise Frontier Radio sur ton compte Discord : le titre en cours s’affichera sur ton profil, même PC éteint.</p><button class="btn" data-a="dcgo">Se connecter à Discord</button>${Discord.waiting() ? codeField : ''}`)
    },
    dcgo: async () => { try { const u = await Discord.connect(); A.discord(); location.href = u } catch { notice('Connexion à Discord impossible') } },
    dccode: () => { const c = $('code').value; if (c.trim()) linked(Discord.finish(c).then(() => ({ ok: true }), e => ({ error: e.message }))) },
    dcoff: () => { closeSheet(); Discord.disconnect(); notice('Discord déconnecté') },
    dccopy: () => navigator.clipboard.writeText($('code').value).then(() => notice('Code copié'), () => $('code').select()),
    import: () => { closeSheet(); $('picker').click() },
    skipinstall: () => { skipInstall = true; render() },
}
document.addEventListener('click', e => {
    if (e.target.id === 'sheet' && !locked) return closeSheet()
    const el = e.target.closest('[data-a]')
    if (el) A[el.dataset.a](el.dataset, el)
})
document.addEventListener('input', e => { if (e.target.id !== 'q') return; query = e.target.value; if (!query.trim()) go('home'); else if (view.name === 'search') results(); else { const v = query; go('search'); query = v; results() } })
document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'name') A.okname()
    if (e.key === 'Enter' && e.target.id === 'q') e.target.blur()
    if (e.key === 'Escape') { if (!$('sheet').hidden) { if (!locked) closeSheet() } else if (!$('player').hidden) shrink() }
})
$('picker').addEventListener('change', e => { const f = [...e.target.files]; importFiles(f).finally(() => { e.target.value = '' }) })
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else paint() })
addEventListener('pagehide', () => { flush(); Discord.leave() })
addEventListener('resize', () => { measure(); paintTime() })
document.fonts?.ready.then(() => paintTime())

/* ---------- Démarrage ---------- */
;(async () => {
    measure()
    if ('serviceWorker' in navigator) {
        const had = !!navigator.serviceWorker.controller
        navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !importing && audio.paused) location.reload() })
        navigator.serviceWorker.register('sw.js').catch(() => {})
    }
    try {
        db = await open()
        lib = await get('meta', 'library') || lib
        Object.assign(S, await get('meta', 'state'))
        owned = new Set(await run('audio', 'readonly', o => o.getAllKeys()))
    } catch {
        $('view').innerHTML = '<div class="setup"><h1>Stockage indisponible</h1><p>L’appli a besoin d’enregistrer tes musiques sur l’iPhone. Quitte la navigation privée, puis rouvre-la.</p></div>'
        return
    }
    rebuild()
    const id = S.ids[S.index]
    S.ids = S.ids.filter(x => byId.has(x)); S.base = S.base.filter(x => byId.has(x)); S.index = S.ids.indexOf(id)
    if (S.index >= 0) start(S.index, false, S.at)
    render()
    await Discord.init({ store: { load: () => get('meta', 'discord'), save: v => put('meta', 'discord', v) }, playing: onAir, changed: notice }).catch(() => {})
    linked(Discord.comeBack())
})()
