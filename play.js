// The fun parts of the page. Without this it still reads fine, and with reduced motion nothing drifts by itself.
{
    const $ = s => document.querySelector(s), hero = $(".hero"), port = $(".port"), says = $("#says"), still = matchMedia("(prefers-reduced-motion: reduce)")
    const wait = ms => new Promise(r => setTimeout(r, ms)), rand = (a, b) => a + Math.random() * (b - a)
    let W, H, warp = 0, seen = true
    const mouse = { x: innerWidth / 2, y: 300 }; addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY + scrollY })

    // Stars come towards you, and faster when something gets plugged in
    const c = $("canvas"), g = c.getContext("2d"), stars = Array.from({ length: 240 }, () => ({ x: rand(-1, 1), y: rand(-1, 1), z: rand(.05, 1) }))
    const size = () => { W = hero.clientWidth; H = hero.clientHeight; const d = Math.min(devicePixelRatio || 1, 2); c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0) }
    let ink; const dye = () => { const l = getComputedStyle(document.documentElement); ink = ["--star", "--star2"].map(n => l.getPropertyValue(n).trim()) }; dye()
    function sky(t) {
        g.clearRect(0, 0, W, H); g.lineCap = "round"; const v = (.035 + warp * 1.5) * t
        for (const s of stars) {
            const was = s.z; s.z -= v; if (s.z < .04) { s.z = 1; s.x = rand(-1, 1); s.y = rand(-1, 1); continue }
            const at = z => [W / 2 + s.x * W * .5 / z, H * .45 + s.y * H * .5 / z], [x, y] = at(s.z), [a, b] = at(was + warp * .05)
            g.globalAlpha = Math.min(1, (1 - s.z) * 1.1); g.strokeStyle = s.x > .3 ? ink[1] : ink[0]; g.lineWidth = Math.min(3, .9 / s.z ** .6); g.beginPath(); g.moveTo(a, b); g.lineTo(x + .1, y); g.stroke()
        }
    }

    const { kinds, mouths, colours: { violet, pink, teal, amber, blue, coral } } = cast   // drawn in shared/cast.js, as the rest of the page uses them too
    // Who is there, where they start, and how big they are. A phone gets the first seven, and the small blurry ones further away can't be picked up
    const near = [["usb", violet, .13, .27, 1, "smile"], ["floppy", pink, .1, .62, 1, "o"], ["laptop", teal, .87, .25, 1, "smile"], ["cd", coral, .9, .6, 1], ["sd", blue, .3, .84, 1, "flat"], ["bin", amber, .72, .84, 1, "o"], ["usb", amber, .5, .15, .9, "o"],
        ["drive", blue, .27, .15, .95, "smile"], ["usb", pink, .84, .86, .95, "smile"], ["floppy", amber, .7, .15, .75, "smile"], ["sd", violet, .16, .88, .85, "o"]]
    const far = [["usb", teal, .04, .5, .42, "o"], ["laptop", pink, .94, .43, .5, "smile"], ["floppy", blue, .25, .66, .4, "smile"], ["cd", teal, .78, .7, .42], ["usb", coral, .39, .17, .45, "smile"], ["drive", violet, .6, .17, .42, "o"], ["usb", blue, .22, .95, .4, "o"], ["sd", coral, .95, .8, .45, "smile"], ["bin", teal, .04, .82, .42, "o"], ["cd", violet, .93, .95, .4]]
    const make = ([kind, color, px, py, size, mouth], i, distant) => { const k = kinds[kind], el = document.createElement(distant ? "span" : "button"); el.className = distant ? "thing far" : "thing"; el.style.setProperty("--c", color)
        if (distant) el.ariaHidden = "true"; else { el.type = "button"; el.setAttribute("aria-label", `${k.name}. Try to plug it in`) }
        el.innerHTML = `<svg viewBox="${-k.w / 2} ${-k.h / 2} ${k.w} ${k.h}" aria-hidden="true">${k.draw(mouth)}</svg>`; $(".things").append(el); if (distant) el.style.setProperty("--blur", `${rand(1, 2.6).toFixed(1)}px`)
        el.querySelector(".eyes").style.animationDelay = `${-rand(0, 5)}s`; const v = distant ? .4 : 1
        return { el, i, kind, k, px, py, size, distant, usual: mouth, svg: el.firstChild, pupils: el.querySelector(".pupils"), mouth: el.querySelector(".mouth"), x: 0, y: 0, vx: rand(-26, 26) * v, vy: rand(-20, 20) * v, r: rand(-25, 25), vr: rand(-9, 9) * v, held: false, busy: false } }
    const all = [...far.map((f, i) => make(f, i, true)), ...near.map((n, i) => make(n, i))]; port.hidden = false; let here = all
    const feel = (s, m) => { if (s.mouth) s.mouth.setAttribute("d", mouths[m]) }
    const top = k => port.offsetTop + 60 - k.tall, draw = s => {
        s.el.style.transform = `translate(${s.x}px, ${s.y}px)`; s.svg.style.transform = `rotate(${s.r}deg)`; if (s.distant) return
        const cut = s.line == null ? "" : `inset(-200px -200px ${s.y + s.k.h * s.u / 2 - s.line}px -200px)`; if (cut !== s.cut) s.el.style.clipPath = s.cut = cut   // the rest of it is in the port
        const a = Math.atan2(mouse.y - s.y, mouse.x - s.x) - s.r * Math.PI / 180; look = `translate(${(Math.cos(a) * 2.6).toFixed(1)} ${(Math.sin(a) * 2.6).toFixed(1)})`
        if (look !== s.look) s.pupils.setAttribute("transform", s.look = look)   // each change draws the whole thing again, which is a lot for a phone
    }
    const measure = () => { size(); const small = W < 800; here = all.filter(s => { const on = !small || (s.distant ? s.i < 4 : s.i < 7); s.el.hidden = !on; return on }); for (const s of here) { s.u = (small ? .8 : 1.18) * s.size; s.el.style.width = `${s.k.w * s.u}px`; s.el.style.height = `${s.k.h * s.u}px`; s.el.style.margin = `${-s.k.h * s.u / 2}px 0 0 ${-s.k.w * s.u / 2}px`; s.rad = (s.k.w + s.k.h) / 4 * s.u } }
    const home = s => { s.x = s.px * W; s.y = s.py * H }, place = () => { measure(); for (const s of here) { home(s); draw(s) } sky(0) }
    function keepOff(s, t, x, y, w, h, f) { const ex = (s.x - x) / w, ey = (s.y - y) / h, d = Math.hypot(ex, ey); if (d < 1) { f *= (1 - d) * 520 + 40; s.vy += (ey < 0 ? -1 : 1) * f * t; s.vx += Math.sign(ex) * f * .4 * t } }
    function move(t) {
        for (const s of here) { if (s.held || s.busy) { draw(s); continue }
            const calm = s.distant ? 18 : 46, edge = s.rad + 4, high = edge + 62
            if (Math.hypot(s.vx, s.vy) > calm) { s.vx *= 1 - 1.1 * t; s.vy *= 1 - 1.1 * t } if (Math.abs(s.vr) > 14) s.vr *= 1 - 1.2 * t
            keepOff(s, t, W / 2, H * .45, W * (s.distant ? .5 : .43), H * .24, s.distant ? .3 : 1)   // off the words, unless thrown
            if (Math.abs(s.x - W / 2) < 190 && s.y > H - 190) s.vx += (s.x < W / 2 ? -1 : 1) * (s.distant ? 50 : 160) * t   // and out of the way of the port
            s.x += s.vx * t; s.y += s.vy * t; s.r += s.vr * t
            if (s.x < edge) { s.x = edge; s.vx = Math.abs(s.vx) } if (s.x > W - edge) { s.x = W - edge; s.vx = -Math.abs(s.vx) }
            if (s.y < high) { s.y = high; s.vy = Math.abs(s.vy) } if (s.y > H - edge) { s.y = H - edge; s.vy = -Math.abs(s.vy) }
            if (!s.distant) for (const o of here) if (!o.distant && o.i > s.i && !o.held && !o.busy) { const dx = o.x - s.x, dy = o.y - s.y, d = Math.hypot(dx, dy) || 1, apart = s.rad + o.rad
                if (d < apart) { const p = (apart - d) / 2, nx = dx / d, ny = dy / d; s.x -= nx * p; s.y -= ny * p; o.x += nx * p; o.y += ny * p; const k = (s.vx - o.vx) * nx + (s.vy - o.vy) * ny; if (k > 0) { s.vx -= k * nx; s.vy -= k * ny; o.vx += k * nx; o.vy += k * ny; s.vr += rand(-20, 20); o.vr += rand(-20, 20) } } }
            draw(s)
        }
    }

    // The port turns into whatever fits what you're holding. It never goes in the first time
    let using = false; const goes = {}
    const suit = s => { if (using) return; port.dataset.kind = s.kind; says.textContent = s.k.hint }
    async function glide(s, to, ms) { if (still.matches) { Object.assign(s, to); draw(s); return }
        const from = { x: s.x, y: s.y, r: s.r }, start = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - start) / ms), e = 1 - (1 - k) ** 3; for (const p in to) s[p] = from[p] + (to[p] - from[p]) * e; draw(s); if (k === 1) return; await new Promise(requestAnimationFrame) } }
    async function plug(s) {
        if (using || s.busy) return; suit(s); using = s.busy = true; s.held = false; feel(s, "o"); const k = s.k, at = top(k), line = at + (k.behind || !k.line ? 0 : k.line), tip = d => line + d - k.nose * s.u, tries = goes[s.kind] = (goes[s.kind] || 0) + 1
        await glide(s, { x: W / 2, y: tip(-26), r: Math.round((s.r - k.turn) / 360) * 360 + k.turn }, 340); if (!k.behind) s.el.classList.add("over"); if (k.line) s.line = at + k.line
        await glide(s, { y: tip(k.line ? -3 : 5) }, 110); await glide(s, { y: tip(-22) }, 160); if (k.no[tries - 1]) says.textContent = k.no[tries - 1]
        const free = (vx, vy, vr) => { s.line = null; s.el.classList.remove("over"); s.vx = vx; s.vy = vy; s.vr = vr; feel(s, s.usual) }
        if (tries < (k.tries || 2)) { await wait(750); s.r += rand(-10, 10); free(rand(60, 260) * (Math.random() < .5 ? -1 : 1), -rand(260, 420), rand(-160, 160)) }
        else { if (k.no[tries - 1]) await wait(700); await glide(s, { y: tip(k.deep * (k.line ? s.u : 1)) }, k.deep > 60 ? 520 : 200); feel(s, "smile"); port.classList.add("on"); says.textContent = k.yes; if (!still.matches) warp = 1
            await wait(3000); port.classList.remove("on"); says.textContent = k.out; goes[s.kind] = 0; await glide(s, { y: tip(-20) }, 260); free(rand(-140, 140), -520, rand(-200, 200)) }
        s.busy = using = false; if (still.matches) { home(s); draw(s) }
    }
    for (const s of all) { if (s.distant) continue; let last, dx, dy, moved
        s.el.addEventListener("pointerdown", e => { if (s.busy) return; s.held = true; suit(s); feel(s, "o"); moved = 0; const b = hero.getBoundingClientRect(); dx = s.x - (e.clientX - b.left); dy = s.y - (e.clientY - b.top); last = { x: s.x, y: s.y, t: e.timeStamp }; s.vx = s.vy = 0; s.el.setPointerCapture(e.pointerId) })
        s.el.addEventListener("pointermove", e => { if (!s.held) return; const b = hero.getBoundingClientRect(), x = e.clientX - b.left + dx, y = e.clientY - b.top + dy, t = Math.max(.008, (e.timeStamp - last.t) / 1000)
            moved += Math.hypot(x - s.x, y - s.y); s.vx = s.vx * .5 + (x - last.x) / t * .5; s.vy = s.vy * .5 + (y - last.y) / t * .5; s.x = x; s.y = y; last = { x, y, t: e.timeStamp }; draw(s) })
        const drop = e => { if (!s.held) return; s.held = false; feel(s, s.usual); if (e.timeStamp - last.t > 90) s.vx = s.vy = 0; const k = Math.min(1, 1500 / (Math.hypot(s.vx, s.vy) || 1)); s.vx *= k; s.vy *= k; s.vr = Math.max(-240, Math.min(240, s.vx / 3)); if (moved > 8 && Math.hypot(s.x - W / 2, s.y - top(s.k)) < 150) plug(s) }
        s.el.addEventListener("pointerup", drop); s.el.addEventListener("pointercancel", drop); s.el.addEventListener("focus", () => suit(s))
        s.el.addEventListener("click", e => { if (e.detail === 0 || moved <= 8) plug(s) })   // a tap or the keyboard does it for you
    }

    // Started here, so nothing further down can stop it
    let before = 0; function frame(now) { const t = Math.min(.05, (now - before) / 1000); before = now; warp *= 1 - .9 * t; if (seen) { sky(t); move(t) } requestAnimationFrame(frame) }
    place(); let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; place() } else { const was = H; size(); for (const s of here) { s.y *= H / was; draw(s) } sky(0) } })
    new MutationObserver(() => { dye(); sky(0) }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })   // the switch
    new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting }).observe(hero)
    if (!still.matches) requestAnimationFrame(frame); else addEventListener("pointermove", () => here.forEach(draw))

    // What the tools are for
    const job = $("#job"), jobs = [job.textContent, "drives that won't eject", "PCs that won't start", "TVs that can't read your stick", "sticks that suddenly look tiny", "that one old laptop", "Macs that are mysteriously full"]; let n = 0
    const tell = () => { n = (n + 1) % jobs.length; let k = 0; job.replaceChildren(...jobs[n].split(" ").flatMap((w, i) => { const o = document.createElement("i"); o.textContent = w; o.style.animationDelay = `${k++ * 70}ms`; return i ? [" ", o] : [o] })) }
    if (!still.matches) setInterval(() => { if (seen && !document.hidden) tell() }, 3200)

    // The black hole leans away from the pointer
    const card = $(".nightboot"), hole = $(".hole"); card.addEventListener("pointermove", e => { if (still.matches) return; const b = card.getBoundingClientRect(); hole.style.setProperty("--x", `${(.5 - (e.clientX - b.left) / b.width) * 34}px`); hole.style.setProperty("--y", `${(.5 - (e.clientY - b.top) / b.height) * 24}px`) })
}
