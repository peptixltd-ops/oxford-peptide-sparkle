// Google Tag Manager (server-side container served via Stape).
// Marketing loaders are injected by consentBootstrapScript() only after Accept.
// Override per environment with NEXT_PUBLIC_GTM_ID / NEXT_PUBLIC_GTM_SERVER_URL.
export const GTM_ID = (process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-K8DXDC28").trim();
export const GTM_SERVER_URL = (process.env.NEXT_PUBLIC_GTM_SERVER_URL ?? "https://bhs.oxfordresearchpeptides.com").trim().replace(/\/+$/, "");

/** Standard GTM loader, pointed at the Stape server container. Goes as high in <head> as possible. */
export function gtmHeadScript(): string {
  return `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=${JSON.stringify(GTM_SERVER_URL)}+'/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(GTM_ID)});`;
}

export const gtmNoscriptSrc = () => `${GTM_SERVER_URL}/ns.html?id=${encodeURIComponent(GTM_ID)}`;

// ---- Other tags carried over from the live site ----
// GA4 is loaded ONLY through gtag.js here. The GTM web container (GTM-K8DXDC28) has no GA4 tag
// (only Google Ads), so this is the single GA4 path and purchases are not double counted.
export const GA4_ID = "G-VKHQ1KX316";
export const TIKTOK_PIXEL_ID = "DB3R1ARC77UA626EL34G";
export const SEARCH_ATLAS_SRC = "https://dashboard.blackhatstrategy.com/scripts/dynamic_optimization.js";
export const SEARCH_ATLAS_UUID = "b0670d1d-8d1a-464f-9237-3287f366b553";

export const ga4InitScript = () =>
  `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA4_ID}');`;

/** Base TikTok pixel with consent held until the cookie banner choice (same as the live site). */
export const tiktokBaseScript = () =>
  `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};if(/(^|\\.)oxfordresearchpeptides\\.com$/.test(w.location.hostname)){var c=null;try{c=localStorage.getItem('orp_cookie_consent_v1')}catch(x){}ttq.holdConsent();if(c==='accepted')ttq.grantConsent();else if(c==='rejected')ttq.revokeConsent();ttq.load('${TIKTOK_PIXEL_ID}');ttq.page();}}(window,document,'ttq');`;
