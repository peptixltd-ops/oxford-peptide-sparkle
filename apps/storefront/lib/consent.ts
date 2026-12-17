// Cookie consent + Google Consent Mode v2.
// Marketing tags (GTM/Stape, GA4, Meta via GTM, TikTok) load only after Accept.
// The banner UI is unchanged; this file only controls tag behaviour.

import { GA4_ID, TIKTOK_PIXEL_ID, gtmHeadScript } from "./gtm";

export const COOKIE_CONSENT_KEY = "orp_cookie_consent_v1";
export type CookieConsentValue = "accepted" | "rejected";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    __orpLoadMarketing?: () => void;
    __orpDenyMarketing?: () => void;
    __orpMarketingLoaded?: boolean;
  }
}

export function getCookieConsent(): CookieConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent(): boolean {
  return getCookieConsent() === "accepted";
}

export function setCookieConsent(value: CookieConsentValue): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, value);
  } catch {
    /* storage may be blocked */
  }
  applyCookieConsent(value);
}

export function applyCookieConsent(value: CookieConsentValue): void {
  if (typeof window === "undefined") return;
  if (value === "accepted") window.__orpLoadMarketing?.();
  else window.__orpDenyMarketing?.();
}

/**
 * First script in <head>. Sets Consent Mode v2 defaults to denied, then
 * loads GTM/GA4/TikTok only when the stored choice is already accepted
 * (or when __orpLoadMarketing is called from the banner).
 */
export function consentBootstrapScript(): string {
  const gtmLoader = gtmHeadScript();
  const gaId = JSON.stringify(GA4_ID);
  const pixelId = JSON.stringify(TIKTOK_PIXEL_ID);
  return `(function(){
  var KEY=${JSON.stringify("orp_cookie_consent_v1")};
  window.dataLayer=window.dataLayer||[];
  function gtag(){dataLayer.push(arguments);}
  window.gtag=gtag;
  gtag('consent','default',{
    ad_storage:'denied',
    ad_user_data:'denied',
    ad_personalization:'denied',
    analytics_storage:'denied',
    functionality_storage:'granted',
    personalization_storage:'denied',
    security_storage:'granted',
    wait_for_update:500
  });
  function stored(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
  function update(granted){
    gtag('consent','update', granted
      ? {ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted',personalization_storage:'granted',functionality_storage:'granted',security_storage:'granted'}
      : {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',personalization_storage:'denied',functionality_storage:'granted',security_storage:'granted'});
  }
  function loadTikTok(){
    if(!/(^|\\.)oxfordresearchpeptides\\.com$/.test(location.hostname)) return;
    var w=window,d=document,t='ttq';
    w.TiktokAnalyticsObject=t;
    var ttq=w[t]=w[t]||[];
    ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"];
    ttq.setAndDefer=function(obj,m){obj[m]=function(){obj.push([m].concat(Array.prototype.slice.call(arguments,0)));}};
    for(var i=0;i<ttq.methods.length;i++) ttq.setAndDefer(ttq,ttq.methods[i]);
    ttq.instance=function(id){for(var e=ttq._i[id]||[],n=0;n<ttq.methods.length;n++) ttq.setAndDefer(e,ttq.methods[n]);return e;};
    ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=r;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var s=document.createElement("script");s.type="text/javascript";s.async=true;s.src=r+"?sdkid="+e+"&lib="+t;var x=document.getElementsByTagName("script")[0];x.parentNode.insertBefore(s,x);};
    try{if(typeof ttq.grantConsent==="function") ttq.grantConsent();}catch(e){}
    ttq.load(${pixelId});
    ttq.page();
  }
  function isProd(){return /(^|\.)oxfordresearchpeptides\.com$/.test(location.hostname);}
  window.__orpLoadMarketing=function(){
    if(window.__orpMarketingLoaded){
      update(true);
      try{if(window.ttq&&typeof window.ttq.grantConsent==="function") window.ttq.grantConsent();}catch(e){}
      return;
    }
    window.__orpMarketingLoaded=true;
    update(true);
    if(!isProd()) return;
    ${gtmLoader}
    var gs=document.createElement('script');
    gs.async=true;
    gs.src='https://www.googletagmanager.com/gtag/js?id='+${gaId};
    var gf=document.getElementsByTagName('script')[0];
    if(gf&&gf.parentNode) gf.parentNode.insertBefore(gs,gf);
    else (document.head||document.documentElement).appendChild(gs);
    gtag('js',new Date());
    gtag('config',${gaId});
    loadTikTok();
  };
  window.__orpDenyMarketing=function(){
    update(false);
    try{if(window.ttq&&typeof window.ttq.revokeConsent==="function") window.ttq.revokeConsent();}catch(e){}
  };
  var c=stored();
  if(c==='accepted') window.__orpLoadMarketing();
  else if(c==='rejected') window.__orpDenyMarketing();
})();`;
}
