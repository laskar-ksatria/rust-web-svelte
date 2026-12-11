import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import { startRouter } from './lib/router.svelte'

// Built pages ship prerendered HTML for search engines, AI crawlers and readers without
// JavaScript. In the browser the app renders everything itself, so that copy is removed
// first, together with its <head> tags, to avoid duplicate titles, canonicals and JSON-LD.
function dropPrerendered() {
  let inside = false
  for (const node of [...document.head.childNodes]) {
    if (node.nodeType === Node.COMMENT_NODE && node.nodeValue === 'ssr-head:start') inside = true
    const end = node.nodeType === Node.COMMENT_NODE && node.nodeValue === 'ssr-head:end'
    if (inside) node.remove()
    if (end) inside = false
  }
  document.querySelector('[data-prerendered]')?.remove()
}

dropPrerendered()
document.documentElement.dataset.app = 'ready'

const app = mount(App, {
  target: document.getElementById('app')!,
})

void startRouter()

export default app
