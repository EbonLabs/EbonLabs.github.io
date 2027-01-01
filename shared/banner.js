// The banner: stars that come towards you, and the characters from cast.js floating about to be picked up and thrown. The pages of the apps load it from here, so change it only here.
// Each page says who is there and what happens when one goes in: banner({ near, far, centre, off, roof, phone, narrow, suit, into, tick, inks }). With reduced motion nothing drifts by itself.
//   near, far: [kind, colour, x, y, size, mouth], with the place as shares of the banner. The far ones are small and blurry and can't be picked up
//   off: gives ellipses to drift round, [x, y, half the width, half the height, how hard, how hard for the far ones]. roof: how high they may go. phone: how many near ones a phone gets, which is anything less than narrow
//   suit: one was picked up. into: { at(one): where to let go, near: how close, go(one, tools): what then happens }
const banner = ({ near, far = [], centre = () => [.5, .45], off = () => [], roof = () => 0, phone = 7, narrow = 800, suit = () => {}, into, tick = () => {}, inks = ["--star", "--star2"], label = "Try to plug it in" }) => {
    const style = document.createElement("style"); style.textContent = `
        .things { position: absolute; inset: 0; pointer-events: none } .thing { position: absolute; left: 0; top: 0; z-index: 2; padding: 0; border: 0; background: none; pointer-events: none; will-change: transform } .thing svg { display: block; width: 100%; height: 100%; overflow: visible; cursor: grab; touch-action: none; pointer-events: auto; -webkit-user-select: none; user-select: none; will-change: transform; filter: drop-shadow(0 12px 18px var(--under, #0006)) } .thing svg:active { cursor: grabbing } .thing.over { z-index: 4 }
        .far { z-index: 0; opacity: .55 } .far svg { pointer-events: none; filter: blur(var(--blur)) } .thing:not(.far) .eyes { animation: blink 5s infinite }
        /* Shadows and blurs are slow to draw on a phone, and things went missing there */
        @media (max-width: 800px) { .thing svg { filter: none } .far { opacity: .35 } } @media (prefers-reduced-motion: reduce) { .thing .eyes { animation: none !important } }`; document.head.prepend(style)
    const $ = s => document.querySelector(s), hero = $(".hero"), still = matchMedia("(prefers-reduced-motion: reduce)"), wait = ms => new Promise(r => setTimeout(r, ms)), rand = (a, b) => a + Math.random() * (b - a)
    let W, H, warp = 0, seen = true, using = false
    const mouse = { x: innerWidth / 2, y: 300 }; addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY + scrollY })

    // Stars come towards you, and faster when something goes in
    const c = hero.querySelector("canvas"), g = c.getContext("2d"), stars = Array.from({ length: 240 }, () => ({ x: rand(-1, 1), y: rand(-1, 1), z: rand(.05, 1) }))
    const size = () => { W = hero.clientWidth; H = hero.clientHeight; const d = Math.min(devicePixelRatio || 1, 2); c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0) }
    let ink; const dye = () => { const l = getComputedStyle(document.documentElement); ink = inks.map(n => l.getPropertyValue(n).trim()) }; dye()
    function sky(t) {
        g.clearRect(0, 0, W, H); g.lineCap = "round"; const v = (.035 + warp * 1.5) * t, [cx, cy] = centre()
        for (const s of stars) {
            const was = s.z; s.z -= v; if (s.z < .04) { s.z = 1; s.x = rand(-1, 1); s.y = rand(-1, 1); continue }
            const at = z => [W * cx + s.x * W * .5 / z, H * cy + s.y * H * .5 / z], [x, y] = at(s.z), [a, b] = at(was + warp * .05)
            g.globalAlpha = Math.min(1, (1 - s.z) * 1.1); g.strokeStyle = s.x > .3 ? ink[1] : ink[0]; g.lineWidth = Math.min(3, .9 / s.z ** .6); g.beginPath(); g.moveTo(a, b); g.lineTo(x + .1, y); g.stroke()
        }
    }

    const { kinds, mouths } = cast, things = document.createElement("div"); things.className = "things"; hero.append(things)
    const make = ([kind, color, px, py, size, mouth], i, distant) => { const k = kinds[kind], el = document.createElement(distant ? "span" : "button"); el.className = distant ? "thing far" : "thing"; el.style.setProperty("--c", color)
        if (distant) el.ariaHidden = "true"; else { el.type = "button"; el.setAttribute("aria-label", `${k.name}. ${label}`) }
        el.innerHTML = `<svg viewBox="${-k.w / 2} ${-k.h / 2} ${k.w} ${k.h}" aria-hidden="true">${k.draw(mouth)}</svg>`; things.append(el); if (distant) el.style.setProperty("--blur", `${rand(1, 2.6).toFixed(1)}px`)
        el.querySelector(".eyes").style.animationDelay = `${-rand(0, 5)}s`; const v = distant ? .4 : 1
        return { el, i, kind, k, px, py, size, distant, usual: mouth, svg: el.firstChild, pupils: el.querySelector(".pupils"), mouth: el.querySelector(".mouth"), x: 0, y: 0, z: 1, vx: rand(-26, 26) * v, vy: rand(-20, 20) * v, r: rand(-25, 25), vr: rand(-9, 9) * v, held: false, busy: false } }
    const all = [...far.map((f, i) => make(f, i, true)), ...near.map((n, i) => make(n, i))]; let here = all, top = 0, round = []
    const feel = (s, m) => { if (s.mouth) s.mouth.setAttribute("d", mouths[m]) }
    const draw = s => {
        s.el.style.transform = `translate(${s.x}px, ${s.y}px)`; s.svg.style.transform = `rotate(${s.r}deg)${s.z === 1 ? "" : ` scale(${s.z})`}`; if (s.distant) return
        const cut = s.line == null ? "" : `inset(-200px -200px ${s.y + s.k.h * s.u / 2 - s.line}px -200px)`; if (cut !== s.cut) s.el.style.clipPath = s.cut = cut   // the rest of it is in the port
        const a = Math.atan2(mouse.y - s.y, mouse.x - s.x) - s.r * Math.PI / 180, look = `translate(${(Math.cos(a) * 2.6).toFixed(1)} ${(Math.sin(a) * 2.6).toFixed(1)})`
        if (look !== s.look) s.pupils.setAttribute("transform", s.look = look)   // each change draws the whole thing again, which is a lot for a phone
    }
    const plan = () => { top = roof(W, H); round = off(W, H) }
    const measure = () => { size(); plan(); const small = W < narrow; here = all.filter(s => { const on = !small || (s.distant ? s.i < 4 : s.i < phone); s.el.hidden = !on; return on }); for (const s of here) { s.u = (small ? .8 : 1.18) * s.size; s.el.style.width = `${s.k.w * s.u}px`; s.el.style.height = `${s.k.h * s.u}px`; s.el.style.margin = `${-s.k.h * s.u / 2}px 0 0 ${-s.k.w * s.u / 2}px`; s.rad = (s.k.w + s.k.h) / 4 * s.u } }
    const home = s => { s.x = s.px * W; s.y = top ? top + s.py * (H - top) : s.py * H }, place = () => { measure(); for (const s of here) { home(s); draw(s) } sky(0) }
    function keepOff(s, t, x, y, w, h, f) { const ex = (s.x - x) / w, ey = (s.y - y) / h, d = Math.hypot(ex, ey); if (d < 1) { f *= (1 - d) * 520 + 40; s.vy += (ey < 0 ? -1 : 1) * f * t; s.vx += Math.sign(ex) * f * .4 * t } }
    function move(t) {
        for (const s of here) { if (s.held || s.busy) { draw(s); continue }
            const calm = s.distant ? 18 : 46, edge = s.rad + 4, high = edge + Math.max(62, top)
            if (Math.hypot(s.vx, s.vy) > calm) { s.vx *= 1 - 1.1 * t; s.vy *= 1 - 1.1 * t } if (Math.abs(s.vr) > 14) s.vr *= 1 - 1.2 * t
            for (const [x, y, w, h, f, g] of round) keepOff(s, t, x, y, w, h, s.distant ? g : f)   // off the words, unless thrown
            if (port) if (Math.abs(s.x - W / 2) < 190 && s.y > H - 190) s.vx += (s.x < W / 2 ? -1 : 1) * (s.distant ? 50 : 160) * t   // and out of the way of the port
            s.x += s.vx * t; s.y += s.vy * t; s.r += s.vr * t
            if (s.x < edge) { s.x = edge; s.vx = Math.abs(s.vx) } if (s.x > W - edge) { s.x = W - edge; s.vx = -Math.abs(s.vx) }
            if (s.y < high) { s.y = high; s.vy = Math.abs(s.vy) } if (s.y > H - edge) { s.y = H - edge; s.vy = -Math.abs(s.vy) }
            if (!s.distant) for (const o of here) if (!o.distant && o.i > s.i && !o.held && !o.busy) { const dx = o.x - s.x, dy = o.y - s.y, d = Math.hypot(dx, dy) || 1, apart = s.rad + o.rad
                if (d < apart) { const p = (apart - d) / 2, nx = dx / d, ny = dy / d; s.x -= nx * p; s.y -= ny * p; o.x += nx * p; o.y += ny * p; const k = (s.vx - o.vx) * nx + (s.vy - o.vy) * ny; if (k > 0) { s.vx -= k * nx; s.vy -= k * ny; o.vx += k * nx; o.vy += k * ny; s.vr += rand(-20, 20); o.vr += rand(-20, 20) } } }
            draw(s)
        }
    }
    const port = hero.querySelector(".port")

    // What a page can use while one goes in: one at a time
    async function glide(s, to, ms, each) { if (still.matches) { Object.assign(s, to); draw(s); return }
        const from = {}; for (const p in to) from[p] = s[p]; const start = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - start) / ms), e = 1 - (1 - k) ** 3; if (each) each(s, k); else for (const p in to) s[p] = from[p] + (to[p] - from[p]) * e; draw(s); if (k === 1) return; await new Promise(requestAnimationFrame) } }
    const free = (s, vx, vy, vr) => { s.line = null; s.z = 1; s.el.style.opacity = ""; s.el.classList.remove("over"); s.vx = vx; s.vy = vy; s.vr = vr; feel(s, s.usual) }
    const tools = { glide, wait, rand, feel, free, still, size: () => [W, H], rush: () => { if (!still.matches) warp = 1 } }
    const pick = s => { if (!using) suit(s) }
    async function go(s) { if (using || s.busy) return; pick(s); using = s.busy = true; s.held = false; feel(s, "o"); await into.go(s, tools); s.busy = using = false; if (still.matches) { home(s); draw(s) } }
    for (const s of all) { if (s.distant) continue; let last, dx, dy, moved
        s.el.addEventListener("pointerdown", e => { if (s.busy) return; s.held = true; pick(s); feel(s, "o"); moved = 0; const b = hero.getBoundingClientRect(); dx = s.x - (e.clientX - b.left); dy = s.y - (e.clientY - b.top); last = { x: s.x, y: s.y, t: e.timeStamp }; s.vx = s.vy = 0; s.el.setPointerCapture(e.pointerId) })
        s.el.addEventListener("pointermove", e => { if (!s.held) return; const b = hero.getBoundingClientRect(), x = e.clientX - b.left + dx, y = e.clientY - b.top + dy, t = Math.max(.008, (e.timeStamp - last.t) / 1000)
            moved += Math.hypot(x - s.x, y - s.y); s.vx = s.vx * .5 + (x - last.x) / t * .5; s.vy = s.vy * .5 + (y - last.y) / t * .5; s.x = x; s.y = y; last = { x, y, t: e.timeStamp }; draw(s) })
        const drop = e => { if (!s.held) return; s.held = false; feel(s, s.usual); if (e.timeStamp - last.t > 90) s.vx = s.vy = 0; const k = Math.min(1, 1500 / (Math.hypot(s.vx, s.vy) || 1)); s.vx *= k; s.vy *= k; s.vr = Math.max(-240, Math.min(240, s.vx / 3)); const [x, y] = into.at(s, W, H); if (moved > 8 && Math.hypot(s.x - x, s.y - y) < into.near) go(s) }
        s.el.addEventListener("pointerup", drop); s.el.addEventListener("pointercancel", drop); s.el.addEventListener("focus", () => pick(s))
        s.el.addEventListener("click", e => { if (e.detail === 0 || moved <= 8) go(s) })   // a tap or the keyboard does it for you
    }

    // Started here, so nothing further down can stop it
    let before = 0; function frame(now) { const t = Math.min(.05, (now - before) / 1000); before = now; warp *= 1 - .9 * t; if (seen) { sky(t); tick(t); move(t) } requestAnimationFrame(frame) }
    place(); let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; place() } else { const was = H; size(); plan(); for (const s of here) { s.y *= H / was; draw(s) } sky(0) } })
    document.fonts?.ready.then(() => { const was = H; size(); plan(); if (was !== H || top) for (const s of here) { home(s); draw(s) } sky(0) })   // the words can take more room once the letters are here
    new MutationObserver(() => { dye(); sky(0) }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-look"] })   // the switches
    new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting }).observe(hero)
    if (!still.matches) requestAnimationFrame(frame); else addEventListener("pointermove", () => here.forEach(draw))
    return { ...tools, here: () => here, seen: () => seen }
}
