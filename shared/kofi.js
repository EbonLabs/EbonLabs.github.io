// The tip button and its box, for this page and for the Nightboot and Kerric ones, which load it from here. It brings its own styles and takes the colours of the page.
// Links to Ko-fi open the box instead. Nothing is asked of Ko-fi until somebody clicks one, and without this they go to its site.
{
    const HOME = "https://ko-fi.com/ebonlabs", make = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild }
    const CUP = `<svg class="kofi-cup" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><g class="kofi-steam" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8.5 9q2-2 0-4t0-4"/><path d="M13 9q2-2 0-4t0-4"/><path d="M17.5 9q2-2 0-4t0-4"/></g><g class="kofi-mug"><path d="M5 12h16v4.5a6.5 6.5 0 0 1-6.5 6.5h-3A6.5 6.5 0 0 1 5 16.5z" fill="currentColor"/><path d="M21 13.5h1.2a2.7 2.7 0 0 1 0 5.4h-2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M2.5 24.5h21q-2 2.7-5 2.7h-11q-3 0-5-2.7z" fill="currentColor"/></g></svg>`
    document.head.append(make(`<style>
.kofi-button { display: inline-flex; align-items: center; justify-content: center; gap: 11px; padding: 12px 24px 12px 19px } .kofi-button:hover { box-shadow: 0 4px 30px color-mix(in srgb, var(--accent) 70%, transparent) }
.kofi-tip { position: fixed; z-index: 20; right: 24px; bottom: 24px; box-shadow: 0 10px 34px #0006; animation: kofi-pop .45s cubic-bezier(.2, 1.4, .4, 1) } .kofi-tip[hidden] { display: none } @keyframes kofi-pop { from { opacity: 0; transform: translateY(24px) } }
.kofi-cup { flex: none; overflow: visible } .kofi-mug { transform-origin: 13px 25px; transition: transform .35s cubic-bezier(.3, 1.8, .5, 1) } .kofi-button:hover .kofi-mug, .kofi-button:focus-visible .kofi-mug { transform: rotate(-9deg) }
.kofi-steam path { opacity: .8; animation: kofi-steam 2.4s ease-in-out infinite } .kofi-steam path:nth-child(2) { animation-delay: -.8s } .kofi-steam path:nth-child(3) { animation-delay: -1.6s } .kofi-button:hover .kofi-steam path { animation-duration: 1.2s } @keyframes kofi-steam { from { opacity: 0; transform: translateY(4px) } 50% { opacity: 1 } to { opacity: 0; transform: translateY(-4px) } }
.kofi-box { position: fixed; inset: auto 24px 24px auto; margin: 0; width: 400px; max-width: none; height: min(760px, 100dvh - 48px); max-height: none; padding: 0; border: 1px solid var(--line); border-radius: 26px; background: var(--card); color: var(--mid); overflow: hidden; box-shadow: 0 30px 90px #000a } .kofi-box[open] { display: flex; flex-direction: column; animation: kofi-pop .35s cubic-bezier(.2, 1.1, .4, 1) } .kofi-box::backdrop { background: #0b0813b3 }
.kofi-top { display: flex; align-items: center; justify-content: space-between; padding: 14px 14px 14px 22px } .kofi-top h2 { font-size: 22px; color: var(--text) } .kofi-top button { width: 38px; height: 38px; padding: 0; border: 0; border-radius: 50%; background: var(--quiet); color: var(--text); font: 24px/1 sans-serif; cursor: pointer } .kofi-top button:hover { background: color-mix(in srgb, var(--quiet), var(--text) 12%) }
.kofi-panel { position: relative; flex: 1; min-height: 0; background: #f9f9f9 } .kofi-panel p { position: absolute; inset: 0; display: grid; place-content: center; max-width: none; margin: 0; color: #4a4458 } .kofi-panel iframe { position: relative; display: block; width: 100%; height: 100%; border: 0; opacity: 0; transition: opacity .25s; color-scheme: light } .kofi-ready iframe { opacity: 1 } .kofi-ready p { visibility: hidden } .kofi-box .kofi-note { margin: 0; padding: 12px 22px 14px; font-size: 13.5px; color: var(--dim) }
@media (max-width: 560px) { .kofi-tip { right: 16px; bottom: 16px } .kofi-box { inset: auto 0 0; width: 100%; height: calc(100dvh - 28px); border-radius: 26px 26px 0 0; border-width: 1px 0 0 } body > footer { padding-bottom: 96px } }
@media (prefers-reduced-motion: reduce) { .kofi-tip, .kofi-box[open], .kofi-steam path { animation: none } .kofi-mug { transition: none } }
</style>`))
    const box = make(`<dialog class="kofi-box" aria-labelledby="kofi-title"><div class="kofi-top"><h2 id="kofi-title">Buy me a coffee</h2><button type="button" aria-label="Close">&times;</button></div><div class="kofi-panel"><p>Getting the kettle on</p></div><p class="kofi-note">Payments are handled by Ko-fi. <a href="${HOME}" target="_blank" rel="noopener" data-out>Open it in a new tab</a></p></dialog>`)
    const tip = make(`<a class="button kofi-button kofi-tip" href="${HOME}" hidden>Support me</a>`), panel = box.querySelector(".kofi-panel"), away = new Set()
    document.body.append(tip, box)
    for (const b of document.querySelectorAll(".kofi-button")) b.prepend(make(CUP))
    const open = () => {
        if (!panel.querySelector("iframe")) { const f = document.createElement("iframe"); f.title = "Support Ebon Labs on Ko-fi"; f.allow = "payment"; f.src = HOME + "/?hidefeed=true&widget=true&embed=true"; f.onload = () => panel.classList.add("kofi-ready"); panel.append(f) }
        box.showModal()
    }
    for (const a of document.querySelectorAll(`a[href="${HOME}"]:not([data-out])`)) a.addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey || !box.showModal) return; e.preventDefault(); open() })
    box.querySelector("button").onclick = () => box.close()
    box.addEventListener("click", e => { if (e.target === box) box.close() })   // the dimmed page around it
    // It keeps off the top of the page, and goes when a button in the page itself can be seen
    const look = new IntersectionObserver(l => { for (const x of l) x.isIntersecting ? away.add(x.target) : away.delete(x.target); tip.hidden = away.size > 0 })
    for (const x of document.querySelectorAll(".hero, .kofi-button:not(.kofi-tip)")) look.observe(x)
}
