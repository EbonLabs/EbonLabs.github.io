// The fun parts of the page. Without this it still reads fine, and with reduced motion nothing drifts by itself.
{
    const $ = s => document.querySelector(s), hero = $(".hero"), port = $(".port"), says = $("#says"), still = matchMedia("(prefers-reduced-motion: reduce)")
    const wait = ms => new Promise(r => setTimeout(r, ms)), rand = (a, b) => a + Math.random() * (b - a)
    let W, H, warp = 0, seen = true
    const mouse = { x: innerWidth / 2, y: 300 }; addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY + scrollY })

    // Stars come towards you, and faster when something gets plugged in
    const c = $("canvas"), g = c.getContext("2d"), stars = Array.from({ length: 240 }, () => ({ x: rand(-1, 1), y: rand(-1, 1), z: rand(.05, 1) }))
    const size = () => { W = hero.clientWidth; H = hero.clientHeight; const d = Math.min(devicePixelRatio || 1, 2); c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0) }
    function sky(t) {
        g.clearRect(0, 0, W, H); g.lineCap = "round"; const v = (.035 + warp * 1.5) * t
        for (const s of stars) {
            const was = s.z; s.z -= v; if (s.z < .04) { s.z = 1; s.x = rand(-1, 1); s.y = rand(-1, 1); continue }
            const at = z => [W / 2 + s.x * W * .5 / z, H * .45 + s.y * H * .5 / z], [x, y] = at(s.z), [a, b] = at(was + warp * .05)
            g.globalAlpha = Math.min(1, (1 - s.z) * 1.1); g.strokeStyle = s.x > .3 ? "#b9a4ff" : "#f6f3fb"; g.lineWidth = Math.min(3, .9 / s.z ** .6); g.beginPath(); g.moveTo(a, b); g.lineTo(x + .1, y); g.stroke()
        }
    }

    // The sticks
    const spots = [[.13, .26], [.86, .24], [.11, .66], [.89, .62], [.5, .17], [.28, .8]]
    const all = [...document.querySelectorAll(".stick")].map((el, i) => ({ el, i, x: 0, y: 0, vx: rand(-26, 26), vy: rand(-20, 20), r: rand(-25, 25), vr: rand(-9, 9), pupils: el.querySelector(".pupils"), held: false, busy: false }))
    const slot = () => ({ x: W / 2, y: port.offsetTop + 15 }), draw = s => {
        s.el.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`
        const a = Math.atan2(mouse.y - s.y, mouse.x - s.x) - s.r * Math.PI / 180; s.pupils.setAttribute("transform", `translate(${(Math.cos(a) * 2.6).toFixed(2)} ${(Math.sin(a) * 2.6).toFixed(2)})`)
    }
    const place = () => { size(); all.forEach((s, i) => { s.x = spots[i][0] * W; s.y = spots[i][1] * H; draw(s) }); sky(0) }
    function move(t) {
        const edge = W < 800 ? 44 : 60
        for (const s of all) { if (s.held || s.busy) { draw(s); continue }
            const fast = Math.hypot(s.vx, s.vy); if (fast > 46) { s.vx *= 1 - 1.1 * t; s.vy *= 1 - 1.1 * t } if (Math.abs(s.vr) > 14) s.vr *= 1 - 1.2 * t
            const ex = (s.x - W / 2) / (W * .43), ey = (s.y - H * .45) / (H * .24), in_ = Math.hypot(ex, ey)   // they keep off the words, unless thrown
            if (in_ < 1) { const f = (1 - in_) * 520 + 40; s.vy += (ey < 0 ? -1 : 1) * f * t; s.vx += Math.sign(ex) * f * .4 * t }
            s.x += s.vx * t; s.y += s.vy * t; s.r += s.vr * t
            if (s.x < edge) { s.x = edge; s.vx = Math.abs(s.vx) } if (s.x > W - edge) { s.x = W - edge; s.vx = -Math.abs(s.vx) }
            if (s.y < edge + 40) { s.y = edge + 40; s.vy = Math.abs(s.vy) } if (s.y > H - edge) { s.y = H - edge; s.vy = -Math.abs(s.vy) }
            for (const o of all) if (o.i > s.i && !o.held && !o.busy) { const dx = o.x - s.x, dy = o.y - s.y, d = Math.hypot(dx, dy) || 1, near = edge * 1.7
                if (d < near) { const p = (near - d) / 2, nx = dx / d, ny = dy / d; s.x -= nx * p; s.y -= ny * p; o.x += nx * p; o.y += ny * p; const k = (s.vx - o.vx) * nx + (s.vy - o.vy) * ny; if (k > 0) { s.vx -= k * nx; s.vy -= k * ny; o.vx += k * nx; o.vy += k * ny; s.vr += rand(-20, 20); o.vr += rand(-20, 20) } } }
            draw(s)
        }
    }

    // It never goes in the first time
    let goes = 0, using = false
    const lines = ["Wrong way round", "Still the wrong way round", "It was right the first time"]
    async function glide(s, to, ms) { if (still.matches) { Object.assign(s, to); draw(s); return }
        const from = { x: s.x, y: s.y, r: s.r }, start = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - start) / ms), e = 1 - (1 - k) ** 3; for (const p in to) s[p] = from[p] + (to[p] - from[p]) * e; draw(s); if (k === 1) return; await new Promise(requestAnimationFrame) } }
    async function plug(s) {
        if (using || s.busy) return; using = s.busy = true; s.held = false; const p = slot(), up = W < 800 ? 72 : 92, turn = Math.round((s.r - 90) / 360) * 360 + 90
        await glide(s, { x: p.x, y: p.y - up, r: turn }, 320)
        await glide(s, { y: p.y - up + 14 }, 110); await glide(s, { y: p.y - up - 8 }, 160); says.textContent = lines[goes]
        if (++goes < 3) { await wait(650); s.r += rand(-10, 10); s.vx = rand(60, 260) * (Math.random() < .5 ? -1 : 1); s.vy = -rand(260, 420); s.vr = rand(-160, 160) }
        else { await wait(700); await glide(s, { y: p.y - up + 34 }, 200); port.classList.add("on"); says.textContent = "We're in!"; if (!still.matches) warp = 1
            await wait(3200); port.classList.remove("on"); says.textContent = "Safe to remove. Another?"; goes = 0; s.vx = rand(-140, 140); s.vy = -520; s.vr = rand(-200, 200) }
        s.busy = using = false; if (still.matches) { s.x = spots[s.i][0] * W; s.y = spots[s.i][1] * H; draw(s) }
    }
    for (const s of all) { let last, dx, dy, moved
        s.el.addEventListener("pointerdown", e => { if (s.busy) return; s.held = true; moved = 0; const b = hero.getBoundingClientRect(); dx = s.x - (e.clientX - b.left); dy = s.y - (e.clientY - b.top); last = { x: s.x, y: s.y, t: e.timeStamp }; s.vx = s.vy = 0; s.el.setPointerCapture(e.pointerId) })
        s.el.addEventListener("pointermove", e => { if (!s.held) return; const b = hero.getBoundingClientRect(), x = e.clientX - b.left + dx, y = e.clientY - b.top + dy, t = Math.max(.008, (e.timeStamp - last.t) / 1000)
            moved += Math.hypot(x - s.x, y - s.y); s.vx = s.vx * .5 + (x - last.x) / t * .5; s.vy = s.vy * .5 + (y - last.y) / t * .5; s.x = x; s.y = y; last = { x, y, t: e.timeStamp }; draw(s) })
        const drop = e => { if (!s.held) return; s.held = false; if (e.timeStamp - last.t > 90) s.vx = s.vy = 0; const k = Math.min(1, 1500 / (Math.hypot(s.vx, s.vy) || 1)); s.vx *= k; s.vy *= k; s.vr = Math.max(-240, Math.min(240, s.vx / 3)); const p = slot(); if (moved > 8 && Math.hypot(s.x - p.x, s.y - p.y) < 130) plug(s) }
        s.el.addEventListener("pointerup", drop); s.el.addEventListener("pointercancel", drop)
        s.el.addEventListener("click", e => { if (e.detail === 0 || moved <= 8) plug(s) })   // a tap or the keyboard does it for you
    }

    // Started here, so nothing further down can stop it
    let before = 0; function frame(now) { const t = Math.min(.05, (now - before) / 1000); before = now; warp *= 1 - .9 * t; if (seen) { sky(t); move(t) } requestAnimationFrame(frame) }
    place(); let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; place() } else { const was = H; size(); for (const s of all) { s.y *= H / was; draw(s) } sky(0) } })
    new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting }).observe(hero)
    if (!still.matches) requestAnimationFrame(frame); else addEventListener("pointermove", () => all.forEach(draw))

    // What the tools are for
    const job = $("#job"), jobs = [job.textContent, "drives that won't eject", "PCs that won't start", "TVs that can't read your stick", "sticks that suddenly look tiny", "that one old laptop"]; let n = 0
    const tell = () => { n = (n + 1) % jobs.length; let k = 0; job.replaceChildren(...jobs[n].split(" ").flatMap((w, i) => { const o = document.createElement("i"); o.textContent = w; o.style.animationDelay = `${k++ * 70}ms`; return i ? [" ", o] : [o] })) }
    if (!still.matches) setInterval(() => { if (seen && !document.hidden) tell() }, 3200)

    // The black hole leans away from the pointer
    const card = $(".nightboot"), hole = $(".hole"); card.addEventListener("pointermove", e => { if (still.matches) return; const b = card.getBoundingClientRect(); hole.style.setProperty("--x", `${(.5 - (e.clientX - b.left) / b.width) * 34}px`); hole.style.setProperty("--y", `${(.5 - (e.clientY - b.top) / b.height) * 24}px`) })

    // A pretend Kerric. Nothing in it touches a real drive
    const toy = $(".toy"), box = $(".box"), name = box.querySelector("b"), line = box.querySelector("p"), bar = box.querySelector(".bar"), go = box.querySelector(".go"), tabs = [...box.querySelectorAll(".tabs button")]; toy.hidden = false
    let turn = 0, tries = 0, file = 0; const files = [["windows.iso", "Letting the Windows in."], ["raspberry-pi.img", "Adding one raspberry, no crumble."], ["linux.iso", "Filling your stick with penguins."]]
    const say = (t, x, how = "") => { name.textContent = t; line.textContent = x; box.classList.remove("no", "yes"); if (how) { void box.offsetWidth; box.classList.add(how) } }
    const offer = (...l) => { const was = go.contains(document.activeElement); go.replaceChildren(...l.map(([t, f, quiet]) => { const b = document.createElement("button"); b.type = "button"; b.className = quiet ? "button quiet" : "button"; b.textContent = t; b.addEventListener("click", f); return b })); if (was) go.querySelector("button")?.focus() }
    const fill = n => { bar.hidden = n === null; bar.firstChild.style.width = `${n || 0}%` }
    const pages = [
        function write() { fill(null); say(files[file][0], "One file, one stick. What could go wrong?"); offer(["Write it", async () => { const mine = ++turn
            offer(["Stop", () => { turn++; write() }, true])
            for (const [t, x] of [["Writing", files[file][1]], ["Checking", "Reading it all back, because trust is earned."]]) { say(t, x); for (let n = 0; n <= 100; n += 4) { if (turn !== mine) return; fill(n); await wait(45) } }
            if (turn !== mine) return; fill(null); say("All done", "Every last bit matches. Go and start something.", "yes"); file = (file + 1) % files.length; offer(["Write another", write, true]) }]) },
        function ready() { say("Where's it going?", "Kerric picks the right format, so you don't have to know what one is."); offer(...[["TV", "Films, photos and music, in any size of file. Popcorn not included."], ["Car", "The format car stereos understand best. Your road trip is saved."], ["Console", "Good for films, music and moving files about. Snacks are up to you."], ["Mac and Windows", "An ordinary drive that works in both. World peace next."]].map(([t, x]) => [t, () => { say(`Ready for ${t === "Mac and Windows" ? "both" : `the ${t === "TV" ? t : t.toLowerCase()}`}`, x, "yes"); offer(["Somewhere else", ready, true]) }, true])) },
        function eject() { say("Holiday Photos", "This drive can't be ejected because something is using it."); const no = ["Still no.", "Something is using it. Your Mac would rather not say what.", "Have you tried turning your back on it?", "It's in use by something. Honestly, that's all you're getting."]
            offer(["Try again", () => say("Holiday Photos", no[tries++ % no.length], "no"), true], ["Ask Kerric", () => { say("It's Preview", "One photo, open since Tuesday. Close it and you're good to go.", "yes"); offer(["Do it again", eject, true]) }]) }]
    const open = n => { turn++; fill(null); tabs.forEach((b, i) => b.setAttribute("aria-pressed", i === n)); pages[n]() }
    tabs.forEach((b, i) => b.addEventListener("click", () => open(i))); open(0)
}
