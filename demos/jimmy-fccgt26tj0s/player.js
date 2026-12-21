// Keeps visitors on the site: videos play in an in-page player, Subscribe works in place,
// and film credits open a details panel instead of IMDb. Shared by all three mocks.
// Usage: <script src="../player.js" data-accent="#e0261e" data-font="..."></script> after data.js.
{
	const me = document.currentScript
	const acc = me.dataset.accent || '#e0261e'
	const font = me.dataset.font || 'system-ui, sans-serif'
	const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
	const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' })
	const KEY = 'whosjimmy-demo-subscribed'
	let subbed = false
	try { subbed = localStorage.getItem(KEY) === '1' } catch (e) {}

	const css = document.createElement('style')
	css.textContent = `
.pl-dlg{border:0;padding:0;background:#111;color:#f2f2f2;width:min(960px,94vw);max-height:92vh;border-radius:12px;box-shadow:0 30px 80px rgba(0,0,0,.6);font-family:${font}}
.pl-dlg::backdrop{background:rgba(0,0,0,.78)}
.pl-dlg.short{width:min(420px,94vw)}
.pl-frame{position:relative;aspect-ratio:16/9;background:#000}
.pl-dlg.short .pl-frame{aspect-ratio:9/16;max-height:72vh;margin-inline:auto}
.pl-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.pl-bar{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:14px 18px}
.pl-bar b{display:block;font-size:17px;line-height:1.3}
.pl-bar small{color:#aaa;font-size:13px}
.pl-x{position:absolute;top:10px;right:10px;z-index:2;width:44px;height:44px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;font-size:24px;line-height:1;cursor:pointer}
.pl-btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:0;background:${acc};color:#fff;font:600 15px ${font};cursor:pointer;text-decoration:none}
.pl-btn.on{background:#3a3a3a}
.pl-btn:focus-visible,.pl-x:focus-visible,.pl-dlg a:focus-visible{outline:3px solid #fff;outline-offset:2px}
.pl-credit{display:grid;grid-template-columns:minmax(0,200px) minmax(0,1fr);gap:22px;padding:22px}
.pl-credit img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:6px}
.pl-credit h3{margin:0 0 6px;font-size:28px;line-height:1.1}
.pl-credit p{margin:4px 0;color:#ccc}
.pl-credit .rel{margin-top:16px;display:grid;gap:10px}
.pl-credit .rel a{display:flex;gap:10px;align-items:center;color:#fff;text-decoration:none;background:#1e1e1e;border-radius:8px;padding:8px}
.pl-credit .rel img{width:96px;aspect-ratio:16/9;border-radius:4px}
.pl-credit .ext{color:#aaa;font-size:14px}
.pl-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;margin-top:16px}
.pl-gal button{padding:0;border:0;background:#000;cursor:zoom-in;aspect-ratio:4/3;overflow:hidden;border-radius:4px}
.pl-gal button img{width:100%;height:100%;object-fit:cover;aspect-ratio:auto}
.pl-lb{position:relative;background:#000;display:grid;place-items:center;min-height:50vh}
.pl-lb img{max-width:100%;max-height:78vh;object-fit:contain;display:block}
.pl-lb .nav{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;font-size:26px;cursor:pointer}
.pl-lb .prev{left:10px}.pl-lb .next{right:10px}
.pl-lbbar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 18px;flex-wrap:wrap}
.pl-lbbar button{background:none;border:0;color:#ddd;font:600 15px inherit;cursor:pointer;min-height:44px}
.bts{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.bts button{position:relative;padding:0;border:0;background:#000;cursor:zoom-in;aspect-ratio:1;overflow:hidden}
.bts img{width:100%;height:100%;object-fit:cover;transition:transform .3s}
.bts button:hover img{transform:scale(1.05)}
.bts span{position:absolute;inset:auto 0 0;padding:18px 8px 6px;font:600 12px/1.25 ${font};color:#fff;text-align:left;background:linear-gradient(transparent,rgba(0,0,0,.85))}
.pl-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;background:#111;color:#fff;padding:14px 18px;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.4);font:15px/1.4 ${font};max-width:min(520px,92vw);border-left:4px solid ${acc}}
@media(max-width:600px){.pl-credit{grid-template-columns:minmax(0,1fr)}.pl-credit img{max-width:180px}}
`
	document.head.appendChild(css)

	const dlg = document.createElement('dialog')
	dlg.className = 'pl-dlg'
	dlg.setAttribute('aria-label', 'Video player')
	document.body.appendChild(dlg)
	dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })
	// Clear on close (stops the video), but not when a new panel was opened before the close event fired
	dlg.addEventListener('close', () => { if (!dlg.open) dlg.innerHTML = '' })

	const subLabel = () => (subbed ? 'Subscribed ✓' : 'Subscribe')
	const syncSubs = () => {
		document.querySelectorAll('a[href*="sub_confirmation"],.pl-sub').forEach((a) => {
			a.textContent = subLabel()
			a.classList.toggle('on', subbed && a.classList.contains('pl-btn'))
		})
	}
	const toast = (msg) => {
		const t = document.createElement('div')
		t.className = 'pl-toast'
		t.setAttribute('role', 'status')
		t.textContent = msg
		document.body.appendChild(t)
		setTimeout(() => t.remove(), 4200)
	}
	const subscribe = () => {
		subbed = !subbed
		try { localStorage.setItem(KEY, subbed ? '1' : '0') } catch (e) {}
		syncSubs()
		toast(subbed
			? "Thanks for subscribing to Jimmy's Lampegoid! On the real site this signs you in with Google and subscribes you without leaving the page."
			: 'Unsubscribed.')
	}

	const openVideo = (id) => {
		const v = VIDEOS.find((x) => x.id === id) || { id, t: "Jimmy's Lampegoid", date: '', k: 'video' }
		dlg.className = 'pl-dlg' + (v.k === 'short' ? ' short' : '')
		dlg.innerHTML = `<button class="pl-x" type="button" aria-label="Close">×</button>
<div class="pl-frame"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
<div class="pl-bar"><div><b>${esc(v.t)}</b><small>${v.date ? esc(fmt(v.date)) + ' · ' : ''}Jimmy's Lampegoid</small></div><button type="button" class="pl-btn pl-sub${subbed ? ' on' : ''}">${subLabel()}</button></div>`
		dlg.querySelector('.pl-x').onclick = () => dlg.close()
		dlg.querySelector('.pl-sub').onclick = subscribe
		dlg.onkeydown = null
		if (!dlg.open) dlg.showModal()
	}

	const openCredit = (f) => {
		const words = f.t.replace(/[^\w\s']/g, ' ').toLowerCase()
		const rel = VIDEOS.filter((v) => v.t.toLowerCase().includes(words.trim()) || (f.t === 'Frankenstein' && /frankenstein|del toro|walter klassen/i.test(v.t + ' ' + v.id)))
		dlg.className = 'pl-dlg'
		dlg.onkeydown = null
		dlg.innerHTML = `<button class="pl-x" type="button" aria-label="Close">×</button>
<div class="pl-credit"><img src="${esc(f.p)}" alt="${esc(f.t)} poster"><div>
<h3>${esc(f.t)}</h3><p><b>${esc(f.y)}</b> · ${esc(f.d)}</p><p>Jimmy's role: ${esc(f.r)}</p>
${rel.length ? `<div class="rel"><b>Jimmy talks about it</b>${rel.map((v) => `<a href="${esc(v.url)}"><img src="${esc(v.img)}" alt=""><span>${esc(v.t)}</span></a>`).join('')}</div>` : ''}
${f.g ? `<div class="pl-gal" aria-label="Set photos">${f.g.map((g, i) => `<button type="button" data-i="${i}" aria-label="Set photo ${i + 1} of ${f.g.length}"><img src="${esc(g)}" alt="" loading="lazy"></button>`).join('')}</div><p style="font-size:13px;color:#999">${f.g.length} photo${f.g.length > 1 ? 's' : ''} from Jimmy's collection</p>` : ''}
${f.imdb ? `<p style="margin-top:16px"><a class="ext" href="${esc(f.imdb)}" target="_blank" rel="noopener">Full cast and crew on IMDb ↗</a></p>` : ''}
</div></div>`
		dlg.querySelector('.pl-x').onclick = () => dlg.close()
		dlg.querySelectorAll('.pl-gal button').forEach((b) => (b.onclick = () => openPhoto(f, +b.dataset.i)))
		if (!dlg.open) dlg.showModal()
	}

	const openPhoto = (f, i) => {
		const n = f.g.length
		i = ((i % n) + n) % n
		dlg.className = 'pl-dlg'
		dlg.innerHTML = `<button class="pl-x" type="button" aria-label="Close">×</button>
<div class="pl-lb"><img src="${esc(f.g[i])}" alt="Set photo ${i + 1} from ${esc(f.t)}">${n > 1 ? '<button class="nav prev" type="button" aria-label="Previous photo">‹</button><button class="nav next" type="button" aria-label="Next photo">›</button>' : ''}</div>
<div class="pl-lbbar"><span><b>${esc(f.t)}</b> · ${i + 1} of ${n}</span><button type="button" class="back">← About this film</button></div>`
		dlg.querySelector('.pl-x').onclick = () => dlg.close()
		dlg.querySelector('.back').onclick = () => openCredit(f)
		if (n > 1) {
			dlg.querySelector('.prev').onclick = () => openPhoto(f, i - 1)
			dlg.querySelector('.next').onclick = () => openPhoto(f, i + 1)
			dlg.onkeydown = (e) => { if (e.key === 'ArrowLeft') openPhoto(f, i - 1); if (e.key === 'ArrowRight') openPhoto(f, i + 1) }
		}
		if (!dlg.open) dlg.showModal()
	}

	// Behind-the-scenes wall: fills any element with class "bts" with set photos across the films
	document.querySelectorAll('.bts').forEach((el) => {
		const max = +el.dataset.max || 999
		const items = []
		// Round-robin across films (photo 1 of each, then photo 2 of each...) so the wall shows many films
		const withPhotos = FILMS.filter((f) => f.g)
		for (let i = 0; items.length < withPhotos.reduce((n, f) => n + f.g.length, 0); i++)
			withPhotos.forEach((f) => { if (f.g[i]) items.push([f, i]) })
		el.innerHTML = items.slice(0, max).map(([f, i]) => `<button type="button" data-t="${esc(f.t)}" data-i="${i}"><img src="${esc(f.g[i])}" alt="Set photo from ${esc(f.t)}" loading="lazy"><span>${esc(f.t)}</span></button>`).join('')
		el.addEventListener('click', (e) => {
			const b = e.target.closest('button[data-t]')
			if (b) openPhoto(FILMS.find((x) => x.t === b.dataset.t), +b.dataset.i)
		})
	})
	const nPhotos = FILMS.reduce((n, f) => n + (f.g ? f.g.length : 0), 0)
	document.querySelectorAll('.nPhotos').forEach((e) => (e.textContent = nPhotos))

	document.addEventListener('click', (e) => {
		const a = e.target.closest('a[href]')
		if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return
		const h = a.getAttribute('href')
		if (a.closest('.pl-credit') && a.classList.contains('ext')) return
		const vid = h.match(/youtube\.com\/(?:watch\?v=|shorts\/)([\w-]{6,})/)
		if (vid) { e.preventDefault(); if (dlg.open) dlg.close(); openVideo(vid[1]); return }
		if (h.includes('sub_confirmation')) { e.preventDefault(); subscribe(); return }
		if (h === LINKS.yt) { e.preventDefault(); location.hash = 'videos'; return }
		if (h.includes('imdb.com')) {
			const f = FILMS.find((x) => x.imdb === h)
			if (f) { e.preventDefault(); openCredit(f) }
			return
		}
		if (/^https?:/.test(h)) { a.target = '_blank'; a.rel = 'noopener' }
	}, true)

	syncSubs()
}
