// The two games the bug is hiding. Packing: everyone falls from the top, and the box catches them. Flying: hold your height between the cables and the racks.
// They are the same two as in Nightboot for the Mac (ELUI/Games.swift in ELCore), with the characters from shared/cast.js.
(() => {
    const $ = id => document.getElementById(id), root = document.documentElement, stage = $("stage"), field = $("field"), say = $("say"), rand = (a, b) => a + Math.random() * (b - a), any = l => l[Math.floor(Math.random() * l.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v))
    const { kinds, colours } = cast, inks = Object.values(colours), svg = (k, m, u) => `<svg viewBox="${-k.w / 2} ${-k.h / 2} ${k.w} ${k.h}" width="${k.w * u}" height="${k.h * u}" aria-hidden="true">${k.draw(m)}</svg>`
    const keep = (name, n) => { try { if (n === undefined) return +localStorage.getItem(name) || 0; localStorage.setItem(name, n) } catch {} return 0 }
    let W, H, game = null, on = false, before, run = 0, hush, who = { name: "usb", ink: colours.violet }
    const speak = words => { say.textContent = words; clearTimeout(hush); hush = setTimeout(() => { say.textContent = "" }, 1500) }

    function packing() {
        const names = Object.keys(kinds).filter(k => k !== "mug"), BOX = 10, BW = 150, BH = 92, box = $("box")
        const lines = { usb: ["Right way up!", "Mind my cap"], sd: ["Don't lose me", "Room for a little one?"], floppy: ["Is there a disk 2?", "I take up 1.44 MB"], cd: ["No scratches, please", "Wheeee"], drive: ["Gently! I spin", "All the backups are in"], laptop: ["Still updating", "Did anyone pack my charger?"], bin: ["I'm not rubbish", "Lid's on"], mug: ["Milk, 3 sugars. Everyone slows down"], bug: ["That's a bug!", "It's not a feature"], missed: ["Oops", "That'll buff out", "It was like that already"] }
        let u, floor, left, right, x, want, drops = [], inside = [], packed = 0, lives = 3, next = .35, slow = 0, held = 0
        function draw() {
            const heads = inside.map((d, i) => `<g class="head" transform="translate(${[-42, 0, 42][i]} -8) scale(.62)" style="--c:${d.ink}">${d.k.draw("smile")}</g>`).join("")
            box.innerHTML = `<svg viewBox="${-BW / 2} 0 ${BW} ${BH}" width="${BW * u}" height="${BH * u}" aria-hidden="true"><path d="M-70 0H70V30H-70Z" fill="#7d4f24"/>${heads}<path d="M-75 0H75L70 ${BH}H-70Z" fill="#d99a56"/><path d="M-75 0L-97 20L-88 27L-72 9ZM75 0L97 20L88 27L72 9Z" fill="#b87a3c"/><path d="M-13 0H13V24H-13Z" fill="#f0cf9f"/><text y="62" text-anchor="middle" font-family="Saira, sans-serif" font-weight="750" font-size="22" fill="#6b3f17">FRAGILE-ISH</text><path d="M-50 74H50" stroke="#6b3f17" stroke-opacity=".4" stroke-width="3"/></svg>`
        }
        const place = () => { box.style.transform = `translate(${x - BW * u / 2}px, ${floor - BH * u + 4}px) rotate(${clamp((want - x) * .06, -7, 7)}deg)`; if (say.textContent) { const w = say.offsetWidth / 2; say.style.transform = `translate(${clamp(x - w, 8, W - w * 2 - 8)}px, ${floor - (BH + 62) * u - say.offsetHeight}px)` } }
        const lose = words => { lives--; speak(words); count(); if (!lives) end() }
        const count = () => { score(`${packed} packed`, lives) }
        function spawn() {
            const level = Math.floor(packed / BOX), roll = Math.random(), name = packed > 4 && roll < Math.min(.3, .14 + level * .03) ? "bug" : packed > 11 && roll > .94 ? "mug" : any(names), k = name === "bug" ? bug : kinds[name], el = document.createElement("div"); el.className = "drop"
            const last = drops.length ? drops.at(-1).x : x, reach = (right - left) * .62, d = { name, k, el, ink: any(inks), y: -k.h * u / 2, r: rand(-20, 20), vr: rand(-50, 50), v: (rand(.24, .29) + Math.min(.3, level * .045)) * H, x: rand(Math.max(left, last - reach), Math.min(right, last + reach)) }   // never too far to get to
            el.style.setProperty("--c", d.ink); el.innerHTML = svg(k, "o", u); field.append(el); drops.push(d); next = Math.max(.52, 1.25 - level * .11) * rand(.9, 1.15)
        }
        function caught(d) {
            if (d.name === "bug") return lose(any(lines.bug))
            packed++; if (d.name === "mug") slow = 5; inside = [...inside, d].slice(-3)
            if (packed % BOX === 0) { inside = []; speak(`Box ${packed / BOX} is full!`); $("news").textContent = `${packed} packed` } else if (d.name === "mug" || Math.random() < .45) speak(any(lines[d.name]))
            draw(); count()
        }
        return { best: "packed", again: "Pack again", other: "Fly instead",
            size(was) { u = clamp(W / 800, .68, 1.1); floor = H - Math.max(54, H * .1); stage.style.setProperty("--floor-h", `${H - floor}px`); const half = Math.min(W / 2, 520); left = W / 2 - half + BW * u / 2 + 8; right = W / 2 + half - BW * u / 2 - 8
                x = want = was ? clamp(x * W / was, left, right) : W / 2; for (const d of drops) { d.x *= W / was; d.el.innerHTML = svg(d.k, "o", u) } draw(); count(); place() },
            aim(at) { want = clamp(at, left, right) }, press() {}, key(k, down) { const way = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[k]; if (!way) return false; if (down) held = way; else if (held === way) held = 0; return true }, rest() { held = 0 },
            step(t) {
                slow = Math.max(0, slow - t); if (held) want = clamp(want + held * 1.25 * (right - left) * t, left, right)
                x += (want - x) * Math.min(1, 20 * t); if ((next -= slow ? t * .6 : t) <= 0) spawn(); const rim = floor - BH * u + 4
                for (const d of [...drops]) { const was = d.y; d.y += d.v * (slow ? .55 : 1) * t; d.r += d.vr * t; const low = d.k.h * u * .3, gone = () => { d.el.remove(); drops.splice(drops.indexOf(d), 1) }
                    if (was + low < rim + 14 && d.y + low >= rim && Math.abs(d.x - x) < BW * u * .5 + d.k.w * u * (d.name === "bug" ? .05 : .2)) { gone(); caught(d) }
                    else if (d.y + d.k.h * u / 2 > floor + 10) { gone(); if (d.name !== "bug" && d.name !== "mug") lose(any(lines.missed)) }
                    else d.el.style.transform = `translate(${d.x - d.k.w * u / 2}px, ${d.y - d.k.h * u / 2}px) rotate(${d.r}deg)`
                    if (!on) return }
                place()
            },
            result: () => ({ n: packed, title: packed ? `${packed} packed` : "Nobody packed", line: packed < 10 ? "The rest will have to walk." : packed < 30 ? "The van's filling up nicely." : "You can do this for a living." }) }
    }

    function flying() {
        const k = kinds[who.name], z = 82 / Math.max(k.w, k.h), w = k.w * z, h = k.h * z, WIDE = 84, me = document.createElement("div"); me.className = "me"; me.style.setProperty("--c", who.ink); field.append(me)
        let s, wide, high, low, x, y, v = -500, turn = 0, gates = [], points = 0, made = 0, over = false
        const count = () => score(`${points} cleared`, null)
        function gate(at) {   // everything is drawn 600 high or more, then made to fit the screen
            const gap = Math.max(176, 226 - points * 2.5), mid = clamp((gates.at(-1)?.mid ?? high * .48) + rand(-190, 190), gap / 2 + 70, low - gap / 2 - 50), up = mid - gap / 2, down = mid + gap / 2, ink = inks[made++ % inks.length], el = document.createElement("div"); el.className = "gate"; let rows = ""
            for (let r = down + 14; r < low - 8; r += 38) rows += `<rect x="12" y="${r}" width="8" height="8" rx="2" fill="${ink}"/><rect x="28" y="${r}" width="44" height="8" rx="3" fill="var(--slot)"/><rect y="${r + 18}" width="84" height="3" fill="var(--edge)"/>`
            el.innerHTML = `<svg viewBox="0 0 84 ${low}" width="${WIDE * s}" height="${low * s}" aria-hidden="true"><rect x="35" width="14" height="${Math.max(0, up - 70)}" fill="${ink}"/><rect x="12" y="${up - 78}" width="60" height="56" rx="12" fill="${ink}"/><rect x="22" y="${up - 24}" width="40" height="24" rx="4" fill="#cfc8de"/><rect x="1.5" y="${down}" width="81" height="${low - down + 20}" rx="14" fill="var(--rack)" stroke="var(--edge)" stroke-width="3"/>${rows}</svg>`
            field.append(el); gates.push({ x: at, mid, gap, el, passed: false })
        }
        const face = () => { me.innerHTML = svg(k, over ? "o" : "smile", z * s) }, crash = () => { over = true; v = -420; face() }
        return { best: "flown", again: "Fly again", other: "Pack instead",
            size(was) { s = Math.min(H / 600, W / 430); wide = W / s; high = H / s; low = high - 26; x = Math.min(250, wide * .26); stage.style.setProperty("--floor-h", `${26 * s}px`); if (!was) y = high * .45
                else { for (const g of gates) g.el.remove(); gates = []; y = Math.min(y, high * .6) } face(); count() },   // turning a phone round starts a fresh stretch
            aim() {}, press() { if (!over) v = -500 }, key(c, down) { if (c !== " " && c !== "ArrowUp") return false; if (down) this.press(); return true }, rest() {},
            step(t) {
                v += 1650 * t; y += v * t
                if (over) { turn += 300 * t; if (y > high + 100) return end() } else {
                    turn = clamp(v * .05, -22, 40); if (!gates.length) gate(Math.max(wide + 60, Math.min(820, wide * 1.6))); const speed = 245 + Math.min(130, points * 4), a = w * .36, b = h * .36
                    for (const g of gates) { g.x -= speed * t; if (!g.passed && g.x + WIDE < x - w / 2) { g.passed = true; points++; count() }
                        if (x + a > g.x + 10 && x - a < g.x + WIDE - 10 && (y - b < g.mid - g.gap / 2 || y + b > g.mid + g.gap / 2)) { crash(); break } }
                    if (gates[0].x < -100) gates.shift().el.remove(); if (!gates.length || gates.at(-1).x < wide - 330) gate(wide + 10)
                    if (y < h * .3) { y = h * .3; v = 0 } if (!over && y + b > low) crash()
                }
                for (const g of gates) g.el.style.transform = `translateX(${g.x * s}px)`; me.style.transform = `translate(${(x - w / 2) * s}px, ${(y - h / 2) * s}px) rotate(${turn}deg)`
            },
            result: () => ({ n: points, title: points ? `${points} cleared` : "So close", line: points < 5 ? "The cables win this round." : points < 20 ? "You've done this before." : "Someone should give you a licence." }) }
    }

    const score = (words, lives) => { $("count").textContent = words; $("lives").hidden = lives === null; if (lives !== null) { [...$("lives").children].forEach((e, i) => e.classList.toggle("gone", i >= lives)); $("lives").setAttribute("aria-label", `${lives} ${lives === 1 ? "chance" : "chances"} left`) } }
    const measure = was => { W = stage.clientWidth; H = stage.clientHeight; if (on || was === 0) game?.size(was) }
    const clear = () => { for (const e of field.querySelectorAll(".drop, .gate, .me")) e.remove(); say.textContent = "" }
    let kind = packing
    function start(k) {
        kind = k; clear(); $("news").textContent = ""; root.classList.add("playing"); root.classList.toggle("flies", k === flying); $("score").hidden = false; game = k(); measure(0); on = true; document.activeElement?.blur(); before = performance.now(); const mine = ++run
        requestAnimationFrame(function tick(now) { if (!on || mine !== run) return; const t = Math.max(0, Math.min(.034, (now - before) / 1000)); before = now; game.step(t); requestAnimationFrame(tick) })
    }
    function end() {
        if (!on) return; on = false; const r = game.result(), old = keep(game.best), record = r.n > old; if (record) keep(game.best, r.n); clear(); root.classList.remove("playing", "flies"); stage.style.removeProperty("--floor-h")
        $("title").textContent = r.title; $("text").textContent = `${record ? "That's your best yet." : old ? `Your best is ${old}.` : ""} ${r.line}`.trim(); $("news").textContent = `Finished. ${r.title}`; $("score").hidden = true
        const a = $("one"), b = $("two"), other = kind === packing ? flying : packing; a.textContent = game.again; b.textContent = game.other; a.onclick = () => start(kind); b.onclick = () => start(other)
        a.disabled = b.disabled = true; setTimeout(() => { a.disabled = b.disabled = false; a.focus({ preventScroll: true }) }, 500)   // so a last tap doesn't start it again
    }
    $("one").onclick = () => start(packing); $("two").onclick = () => start(flying)
    addEventListener("pointermove", e => { if (on) game.aim(e.clientX) }); stage.addEventListener("pointerdown", e => { if (on) { game.aim(e.clientX); game.press() } })
    addEventListener("keydown", e => { if (!on || e.metaKey || e.ctrlKey) return; if (e.key === "Escape") return end(); if (e.repeat && e.key === " " || game.key(e.key, true)) e.preventDefault() }); addEventListener("keyup", e => { if (on) game.key(e.key, false) }); addEventListener("blur", () => { if (on) game.rest() })
    addEventListener("resize", () => measure(W)); measure(0)

    // Whoever is poked in the row does the flying
    const row = [...$("row").querySelectorAll(".sitter")], ids = $("row").dataset.cast.split(";").map(s => s.trim().split(" ")), pick = i => { who = { name: ids[i][0], ink: colours[ids[i][1]] }; row.forEach((o, n) => o.classList.toggle("flyer", n === i)) }
    row.forEach((el, i) => el.addEventListener("click", () => pick(i))); pick(1)
})()
