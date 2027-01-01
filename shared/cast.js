// The characters: how each one is drawn, and the ones that sit about on the page. The banner in play.js throws the same ones around.
// The pages of all the apps load this one file, like shared/kofi.js, so change it only here. It brings its own style, which goes first so that a page can change it.
const cast = (() => {
    // Everything that floats about. Each kind says how it looks, which way round it goes in, and what the port has to say about it
    const dark = "#15111f", pale = "#cfc8de", box = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`
    const mouths = { smile: "M-6 0Q0 6 6 0", o: "M-2.8 2A2.8 2.8 0 1 0 2.8 2A2.8 2.8 0 1 0 -2.8 2", flat: "M-5 2H5" }
    const face = (x, y, mouth, ink = dark) => `<g transform="translate(${x} ${y})"><g class="eyes"><circle cx="-10" r="6" fill="#fff"/><circle cx="10" r="6" fill="#fff"/><g class="pupils"><circle cx="-10" r="3" fill="${dark}"/><circle cx="10" r="3" fill="${dark}"/></g></g>${mouth ? `<path class="mouth" d="${mouths[mouth]}" transform="translate(0 12)" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>` : ""}</g>`
    const kinds = {   // w, h: its size. turn: how it is held to go in. nose: from its middle to what goes in first. tall: the port. line: where in the port it disappears. deep: how far it goes
        usb: { name: "A USB stick", w: 92, h: 42, turn: 90, nose: 46, tall: 30, line: 26, deep: 28, behind: true, tries: 3, hint: "Go on, plug it in", no: ["Wrong way round", "Still the wrong way round", "It was right the first time"], yes: "We're in!", out: "Safe to remove. Another?",
            draw: m => box(18, -13, 28, 26, 2, pale) + box(28, -8, 7, 5, 0, dark) + box(28, 3, 7, 5, 0, dark) + box(-46, -21, 67, 42, 11, "var(--c)") + face(-13, -5, m) },
        sd: { name: "A memory card", w: 58, h: 74, turn: 180, nose: 37, tall: 34, line: 16, deep: 46, hint: "That goes in the thin one", no: ["The tiny lock switch is on"], yes: "412 photos of the same cat", out: "Safe to remove. Another?",
            draw: m => `<path d="M-23 -37H13L29 -21V31A6 6 0 0 1 23 37H-23A6 6 0 0 1 -29 31V-31A6 6 0 0 1 -23 -37Z" fill="var(--c)"/>` + [-20, -11, -2, 7].map(x => box(x, -32, 5, 13, 1.5, pale)).join("") + face(0, 2, m) },
        floppy: { name: "A floppy disk", w: 92, h: 92, turn: 180, nose: 46, tall: 56, line: 20, deep: 100, hint: "Drive A is ready", no: ["Not a system disk. Try again"], yes: "All 1.44 MB of it", out: "Now insert disk 2 of 14",
            draw: m => `<path d="M-39 -46H37L46 -37V39A7 7 0 0 1 39 46H-39A7 7 0 0 1 -46 39V-39A7 7 0 0 1 -39 -46Z" fill="var(--c)"/>` + box(-24, -46, 48, 27, 3, pale) + box(7, -42, 9, 18, 1.5, dark) + box(-33, 7, 66, 39, 4, "#f3eefb") + box(-24, 30, 48, 2.5, 1, "#c4bcd8") + box(-24, 37, 34, 2.5, 1, "#c4bcd8") + face(0, -5, m).replace("0 12)", "0 19)") },
        cd: { name: "A CD", w: 90, h: 90, turn: 0, nose: 45, tall: 40, line: 19, deep: 98, hint: "Ooh, haven't seen one of those in a while", no: ["Shiny side down"], yes: "Whirrrrrrrrr", out: "Burned at 52x. Another?",
            draw: () => `<circle r="45" fill="var(--c)"/><circle r="40" fill="none" stroke="#fff" stroke-opacity=".22"/><circle r="26" fill="none" stroke="#fff" stroke-opacity=".22"/><path d="M-36 -14A39 39 0 0 1 -14 -36M36 14A39 39 0 0 1 14 36" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/><circle cy="8" r="12" fill="${pale}"/><circle cy="8" r="6" fill="${dark}"/>` + face(0, -15) },
        drive: { name: "An external drive", w: 104, h: 68, turn: 0, nose: 34, tall: 34, line: 30, deep: 20, behind: true, hint: "Pop it in the dock", no: ["It wants the other cable"], yes: "It's making the noise. The good one", out: "Ejected properly. Look at you",
            draw: m => box(-52, -34, 104, 68, 12, "var(--c)") + `<path d="M-52 14H52V22A12 12 0 0 1 40 34H-40A12 12 0 0 1 -52 22Z" fill="#000" fill-opacity=".22"/><circle cx="38" cy="24" r="4" fill="#7dffa8"/>` + face(0, -12, m) },
        laptop: { name: "A laptop", w: 116, h: 84, turn: 0, nose: 42, tall: 56, deep: 7, hint: "Have you tried turning it off?", no: ["Off"], yes: "And on again. Fixed it", out: "Works every time. Another?",
            draw: m => box(-46, -42, 92, 66, 8, "var(--c)") + box(-39, -35, 78, 52, 3, dark) + `<path d="M-46 25H46L58 37A3 3 0 0 1 56 42H-56A3 3 0 0 1 -58 37Z" fill="${pale}"/>` + box(-13, 28, 26, 5, 2, "#a59cbb") + face(0, -14, m, "#fff") },
        bin: { name: "A bin", w: 78, h: 92, turn: 0, nose: 46, tall: 40, line: 19, deep: 100, hint: "Empty it in here", no: ["Are you sure?"], yes: "Look at all that space", out: "Still in the Trash, just in case",
            draw: m => `<path d="M-32 -31H32L25 40A7 7 0 0 1 18 46H-18A7 7 0 0 1 -25 40Z" fill="var(--c)"/>` + [-14, 0, 14].map(x => `<path d="M${x} 17L${x * .9} 36" stroke="#000" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/>`).join("") + box(-11, -46, 22, 9, 4, "#a59cbb") + box(-39, -40, 78, 11, 5, pale) + face(0, -14, m) },
        mug: { name: "A mug of coffee", w: 96, h: 92, draw: m => `<path d="M30 -14H36A14 14 0 0 1 36 18H26" fill="none" stroke="var(--c)" stroke-width="9"/><g class="steam" fill="none" stroke="${pale}" stroke-width="4" stroke-linecap="round"><path d="M-22 -32q-5 -6 0 -12"/><path d="M-4 -32q-5 -6 0 -12"/><path d="M14 -32q-5 -6 0 -12"/></g><path d="M-40 -26H32V30A16 16 0 0 1 16 46H-24A16 16 0 0 1 -40 30Z" fill="var(--c)"/>` + box(-40, -26, 72, 9, 3, "#5b3a2e") + face(-4, 2, m) },
    }
    const style = document.createElement("style"); style.textContent = `
        .cast { display: flex; align-items: flex-end; gap: clamp(10px, 1.6vw, 22px) }
        .sitter { position: relative; flex: 0 1 auto; width: var(--w); padding: 0; border: 0; background: none; cursor: pointer; transform-origin: 50% 100%; transition: transform .25s cubic-bezier(.3, 1.8, .5, 1); -webkit-tap-highlight-color: #0000 } .sitter svg { display: block; width: 100%; height: auto; overflow: visible; transform-origin: 50% 100% } .sitter:hover { transform: translateY(-6px) rotate(-3deg) } .sitter .eyes { animation: blink 5s var(--d) infinite }
        .hop svg { animation: hop .6s cubic-bezier(.3, 1.3, .5, 1) } @keyframes hop { 0%, 100% { transform: none } 18% { transform: scale(1.12, .84) } 50% { transform: translateY(-34px) scale(.95, 1.06) rotate(5deg) } 82% { transform: scale(1.08, .9) } }
        .steam { animation: steam 2.4s infinite alternate ease-in-out } @keyframes steam { to { transform: translateY(-5px); opacity: .45 } }
        .bubble { position: absolute; z-index: 6; bottom: calc(100% + 12px); left: 50%; width: max-content; max-width: 230px; transform: translateX(calc(-50% + var(--over, 0px))); padding: 9px 15px; border-radius: 16px; background: var(--c); color: #15111f; font: 650 16px/1.25 Saira, sans-serif; pointer-events: none } .bubble:empty { display: none }
        @keyframes blink { 0%, 95%, 100% { transform: none } 97% { transform: scaleY(.08) } }
        @media (prefers-reduced-motion: reduce) { .sitter, .sitter * { transition: none !important; animation: none !important } }`; document.head.prepend(style)

    const colours = { violet: "#a78bfa", pink: "#ff7eb6", teal: "#5ed6c0", amber: "#ffb454", blue: "#6cb6ff", coral: "#ff8a70" }

    // <div class="cast" data-cast="bin amber 1 smile Feed me; usb pink .8 o"> sits them in a row: kind, colour, size, mouth and what it says when it's poked
    const sitting = []
    for (const row of document.querySelectorAll("[data-cast]")) for (const one of row.dataset.cast.split(";")) {
        const [kind, colour, size, mouth, ...words] = one.trim().split(" "), k = kinds[kind], el = document.createElement("button"); el.type = "button"; el.className = "sitter"; el.setAttribute("aria-label", k.name)
        el.style.cssText = `--c:${colours[colour]};--w:${k.w * size * 1.18}px;--d:${-Math.random() * 5}s`
        el.innerHTML = `<svg viewBox="${-k.w / 2} ${-k.h / 2} ${k.w} ${k.h}" aria-hidden="true">${k.draw(mouth)}</svg><span class="bubble" role="status"></span>`; row.append(el)
        const s = { el, pupils: el.querySelector(".pupils"), mouth: el.querySelector(".mouth"), svg: el.firstChild, seen: false }; sitting.push(s); let later
        el.addEventListener("click", () => { const b = el.lastChild; b.textContent = words.join(" "); el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); s.mouth?.setAttribute("d", mouths.smile)
            const r = el.getBoundingClientRect(), mid = r.left + r.width / 2, half = b.offsetWidth / 2 + 10; b.style.setProperty("--over", `${Math.max(half - mid, Math.min(0, document.documentElement.clientWidth - half - mid))}px`)   // kept on the screen
            clearTimeout(later); later = setTimeout(() => { el.classList.remove("hop"); b.textContent = ""; s.mouth?.setAttribute("d", mouths[mouth]) }, 2400) })
    }
    // Their eyes follow the pointer, but only for the ones you can see
    const eyes = new IntersectionObserver(l => { for (const e of l) sitting.find(s => s.el === e.target).seen = e.isIntersecting }); for (const s of sitting) eyes.observe(s.el)
    let at, due; const look = () => { due = 0; for (const s of sitting) if (s.seen) { const b = s.svg.getBoundingClientRect(), a = Math.atan2(at.clientY - b.top - b.height / 2, at.clientX - b.left - b.width / 2); s.pupils.setAttribute("transform", `translate(${(Math.cos(a) * 2.6).toFixed(1)} ${(Math.sin(a) * 2.6).toFixed(1)})`) } }
    if (sitting.length) addEventListener("pointermove", e => { at = e; due ||= requestAnimationFrame(look) }, { passive: true })
    return { kinds, mouths, colours }
})()
