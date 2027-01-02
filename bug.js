// The bug: how it is drawn, and where it hides. It sits behind the bin at the bottom of the home page and looks out now and then. Catch it and it owns up to the games in play/.
const bug = { name: "A bug", w: 64, h: 60, draw: () => `<g stroke="#8fd14f" stroke-width="5" stroke-linecap="round" fill="none"><path d="M-20 -6L-32 -14M-22 6H-34M-20 17L-31 26M20 -6L32 -14M22 6H34M20 17L31 26M-7 -24L-13 -33M7 -24L13 -33"/></g><ellipse cy="6" rx="23" ry="25" fill="#5f9e2b"/><path d="M0 -2V31" stroke="#37631a" stroke-width="3"/><circle cy="-13" r="16" fill="#8fd14f"/><g class="eyes"><circle cx="-7" cy="-14" r="5.5" fill="#fff"/><circle cx="7" cy="-14" r="5.5" fill="#fff"/><circle cx="-6" cy="-13" r="2.8" fill="#15111f"/><circle cx="6" cy="-13" r="2.8" fill="#15111f"/></g><path d="M-13 -21L-3 -18M13 -21L3 -18" stroke="#15111f" stroke-width="3" stroke-linecap="round"/>` }
{
    const crowd = document.querySelector(".crowd"), bin = crowd?.querySelector("[aria-label='A bin']")
    if (bin) {
        const style = document.createElement("style"); style.textContent = `
            .crowd { position: relative; isolation: isolate } .bug { position: absolute; z-index: -1; bottom: 0; left: 0; width: 56px; height: 56px; padding: 0; border: 0; background: none; cursor: pointer; pointer-events: none; transform-origin: 50% 100%; transform: scale(.45); transition: transform .35s cubic-bezier(.3, 1.6, .5, 1); -webkit-tap-highlight-color: #0000 }
            .bug svg { display: block; width: 100%; height: auto; overflow: visible } .bug:is(.up, :focus-visible) { pointer-events: auto; transform: translateY(var(--up)) } .bug.caught { z-index: 5; transform: translateY(calc(var(--up) - 46px)) rotate(8deg) } .bug .bubble { --c: #8fd14f }
            @media (prefers-reduced-motion: reduce) { .bug { transition: none } }`; document.head.append(style)
        const b = document.createElement("button"); b.type = "button"; b.className = "bug"; b.setAttribute("aria-label", "Something behind the bin"); b.innerHTML = `<svg viewBox="-34 -36 68 68" aria-hidden="true">${bug.draw()}</svg><span class="bubble" role="status"></span>`; crowd.append(b)
        const place = () => { b.style.left = `${bin.offsetLeft + bin.offsetWidth / 2 - 28}px`; b.style.setProperty("--up", `${-(bin.offsetHeight - 24)}px`) }; place(); new ResizeObserver(place).observe(crowd)   // far enough up to see its eyes over the lid
        const still = matchMedia("(prefers-reduced-motion: reduce)"); let here = false, timer
        const peek = () => { clearTimeout(timer); if (!here || b.matches(".caught")) return; b.classList.add("up"); timer = setTimeout(() => { if (!still.matches) b.classList.remove("up"); timer = setTimeout(peek, 3500 + Math.random() * 3500) }, 2200) }
        new IntersectionObserver(([e]) => { here = e.isIntersecting; clearTimeout(timer); if (here) timer = setTimeout(peek, 1800); else b.classList.remove("up") }).observe(crowd)
        b.addEventListener("click", () => { if (b.matches(".caught")) return; clearTimeout(timer); b.classList.add("caught"); b.lastChild.textContent = "Fine, you got me"; setTimeout(() => { location.href = "play/" }, 1100) })
        addEventListener("pageshow", e => { if (e.persisted) { b.classList.remove("caught", "up"); b.lastChild.textContent = "" } })   // back from the games
    }
}
