import { hydrate, mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import { loadingDone, loadingSettled } from './lib/loading'
import { progress } from './lib/progress.svelte'
import { startPwa } from './lib/pwa.svelte'
import { rail } from './lib/rail.svelte'
import { initialRoute, prepare, router, startRouter } from './lib/router.svelte'

// Built pages ship prerendered HTML (for search engines, AI crawlers, readers without
// JavaScript, and a fast first paint). When it is the page for the current route, the app
// hydrates it in place; otherwise (dev server, "/" in another language) it renders fresh.
function dropPrerenderedHead() {
  let inside = false
  for (const node of [...document.head.childNodes]) {
    if (node.nodeType === Node.COMMENT_NODE && node.nodeValue === 'ssr-head:start') inside = true
    const end = node.nodeType === Node.COMMENT_NODE && node.nodeValue === 'ssr-head:end'
    if (inside) node.remove()
    if (end) inside = false
  }
}

async function start() {
  const target = document.getElementById('app')!
  const route = initialRoute()
  const prerendered = target.dataset.route === `${route.lang}/${route.page}` && target.firstChild !== null
  try {
    await prepare(route)
  } catch {
    // The page's files could not be loaded. A prerendered page stays readable as it is, with plain links.
    if (prerendered) return loadingDone()
    router.offline = true
  }
  await loadingSettled()
  router.route = route
  router.ready = true

  if (prerendered) {
    hydrate(App, { target })
  } else {
    // Drop the prerendered copy and its <head> tags so titles, canonicals and JSON-LD are not doubled.
    target.textContent = ''
    dropPrerenderedHead()
    mount(App, { target })
  }
  document.documentElement.classList.remove('swap')
  loadingDone()

  // Saved progress and panel state are applied after hydration, so the first render matches the HTML.
  progress.load()
  rail.load()
  startRouter(route)
}

startPwa()
void start()
