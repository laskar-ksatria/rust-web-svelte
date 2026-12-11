/// <reference types="svelte" />
/// <reference types="vite/client" />

/** Public origin of the site from SITE_URL in .env (canonical URLs, sitemap, Open Graph). Empty when unset. */
declare const __SITE_URL__: string;
/** Build date (YYYY-MM-DD), injected by vite.config.ts. */
declare const __BUILD_DATE__: string;
/** 'gtm' for a Tag Manager container, 'gtag' for a GA4 ID, '' when GTM_ID is unset. */
declare const __GTM_MODE__: '' | 'gtm' | 'gtag';

interface Window {
	dataLayer?: unknown[];
}
