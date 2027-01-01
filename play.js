// The fun parts of the page. The banner itself is in shared/banner.js. Without this the page still reads fine.
{
    const $ = s => document.querySelector(s), port = $(".port"), says = $("#says"); port.hidden = false
    const { violet, pink, teal, amber, blue, coral } = cast.colours   // drawn in shared/cast.js, as the rest of the page uses them too
    // Who is there, where they start, and how big they are. A phone gets the first seven
    const near = [["usb", violet, .13, .27, 1, "smile"], ["floppy", pink, .1, .62, 1, "o"], ["laptop", teal, .87, .25, 1, "smile"], ["cd", coral, .9, .6, 1], ["sd", blue, .3, .84, 1, "flat"], ["bin", amber, .72, .84, 1, "o"], ["usb", amber, .5, .15, .9, "o"],
        ["drive", blue, .27, .15, .95, "smile"], ["usb", pink, .84, .86, .95, "smile"], ["floppy", amber, .7, .15, .75, "smile"], ["sd", violet, .16, .88, .85, "o"]]
    const far = [["usb", teal, .04, .5, .42, "o"], ["laptop", pink, .94, .43, .5, "smile"], ["floppy", blue, .25, .66, .4, "smile"], ["cd", teal, .78, .7, .42], ["usb", coral, .39, .17, .45, "smile"], ["drive", violet, .6, .17, .42, "o"], ["usb", blue, .22, .95, .4, "o"], ["sd", coral, .95, .8, .45, "smile"], ["bin", teal, .04, .82, .42, "o"], ["cd", violet, .93, .95, .4]]

    // The port turns into whatever fits what you're holding. It never goes in the first time
    const goes = {}, top = k => port.offsetTop + 60 - k.tall
    async function go(s, { glide, wait, rand, feel, free, rush, size }) {
        const k = s.k, x = size()[0] / 2, at = top(k), line = at + (k.behind || !k.line ? 0 : k.line), tip = d => line + d - k.nose * s.u, tries = goes[s.kind] = (goes[s.kind] || 0) + 1
        await glide(s, { x, y: tip(-26), r: Math.round((s.r - k.turn) / 360) * 360 + k.turn }, 340); if (!k.behind) s.el.classList.add("over"); if (k.line) s.line = at + k.line
        await glide(s, { y: tip(k.line ? -3 : 5) }, 110); await glide(s, { y: tip(-22) }, 160); if (k.no[tries - 1]) says.textContent = k.no[tries - 1]
        if (tries < (k.tries || 2)) { await wait(750); s.r += rand(-10, 10); free(s, rand(60, 260) * (Math.random() < .5 ? -1 : 1), -rand(260, 420), rand(-160, 160)); return }
        if (k.no[tries - 1]) await wait(700); await glide(s, { y: tip(k.deep * (k.line ? s.u : 1)) }, k.deep > 60 ? 520 : 200); feel(s, "smile"); port.classList.add("on"); says.textContent = k.yes; rush()
        await wait(3000); port.classList.remove("on"); says.textContent = k.out; goes[s.kind] = 0; await glide(s, { y: tip(-20) }, 260); free(s, rand(-140, 140), -520, rand(-200, 200))
    }
    const { still, seen } = banner({ near, far, off: (W, H) => [[W / 2, H * .45, W * .43, H * .24, 1, .3]], suit: s => { port.dataset.kind = s.kind; says.textContent = s.k.hint }, into: { at: (s, W) => [W / 2, top(s.k)], near: 150, go } })

    // What the tools are for
    const job = $("#job"), jobs = [job.textContent, "drives that won't eject", "PCs that won't start", "TVs that can't read your stick", "sticks that suddenly look tiny", "that one old laptop", "Macs that are mysteriously full"]; let n = 0
    const tell = () => { n = (n + 1) % jobs.length; let k = 0; job.replaceChildren(...jobs[n].split(" ").flatMap((w, i) => { const o = document.createElement("i"); o.textContent = w; o.style.animationDelay = `${k++ * 70}ms`; return i ? [" ", o] : [o] })) }
    if (!still.matches) setInterval(() => { if (seen() && !document.hidden) tell() }, 3200)

    // The black hole leans away from the pointer
    const card = $(".nightboot"), hole = $(".hole"); card.addEventListener("pointermove", e => { if (still.matches) return; const b = card.getBoundingClientRect(); hole.style.setProperty("--x", `${(.5 - (e.clientX - b.left) / b.width) * 34}px`); hole.style.setProperty("--y", `${(.5 - (e.clientY - b.top) / b.height) * 24}px`) })
}
