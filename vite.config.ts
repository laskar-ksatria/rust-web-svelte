import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite'

/**
 * Google tag from GTM_ID in .env, added to production builds only (so local development
 * does not send traffic). GTM-XXXX installs a Tag Manager container; G-XXXX (a GA4
 * measurement ID) installs the Google tag (gtag.js) directly.
 */
function googleTag(id: string | undefined): Plugin {
  return {
    name: 'google-tag',
    apply: 'build',
    transformIndexHtml() {
      if (!id) return []
      if (!/^(GTM|G)-[A-Z0-9]+$/.test(id)) {
        this.warn(`GTM_ID "${id}" is not a GTM-… or G-… ID; no Google tag added.`)
        return []
      }
      const tags: HtmlTagDescriptor[] = id.startsWith('GTM-')
        ? [
            {
              tag: 'script',
              injectTo: 'head-prepend',
              children: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`,
            },
            {
              tag: 'noscript',
              injectTo: 'body-prepend',
              children: `<iframe src="https://www.googletagmanager.com/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
            },
          ]
        : [
            {
              tag: 'script',
              injectTo: 'head-prepend',
              attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` },
            },
            {
              tag: 'script',
              injectTo: 'head-prepend',
              children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`,
            },
          ]
      return tags
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.SITE_URL || env.VITE_SITE_URL || '').replace(/\/+$/, '')
  return {
    plugins: [tailwindcss(), svelte(), googleTag(env.GTM_ID)],
    // Dev server: single-page fallback. Preview serves the prerendered pages as they are, so
    // unknown paths return 404 like a static host would.
    appType: isPreview ? 'mpa' : 'spa',
    resolve: {
      alias: {
        $lib: fileURLToPath(new URL('./src/lib', import.meta.url)),
      },
    },
    define: {
      // Public origin for canonical URLs, Open Graph and structured data (SITE_URL in .env).
      __SITE_URL__: JSON.stringify(siteUrl),
      // Used for dateModified in structured data and lastmod in the sitemap.
      __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
      // Which Google tag is installed, so the router can report page changes to GTM.
      __GTM_MODE__: JSON.stringify(env.GTM_ID?.startsWith('GTM-') ? 'gtm' : env.GTM_ID?.startsWith('G-') ? 'gtag' : ''),
    },
    build: {
      // scripts/prerender.mjs reads the manifest to preload each page's content chunk.
      manifest: true,
    },
  }
})
