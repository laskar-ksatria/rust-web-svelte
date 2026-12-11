// Page changes inside the single-page app. GA4 (gtag.js) records them on its own through
// enhanced measurement ("page changes based on browser history events"), so only a
// Tag Manager container needs an explicit event to build a trigger on.
export function trackPageView() {
	if (__GTM_MODE__ !== 'gtm' || !window.dataLayer) return;
	window.dataLayer.push({
		event: 'virtual_page_view',
		page_location: location.href,
		page_path: location.pathname,
		page_title: document.title,
		page_language: document.documentElement.lang,
	});
}
