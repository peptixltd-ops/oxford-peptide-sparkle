// Google Tag Manager (server-side container served via Stape).
// Override per environment with NEXT_PUBLIC_GTM_ID / NEXT_PUBLIC_GTM_SERVER_URL.
export const GTM_ID = (process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-K8DXDC28").trim();
export const GTM_SERVER_URL = (process.env.NEXT_PUBLIC_GTM_SERVER_URL ?? "https://bhs.oxfordresearchpeptides.com").trim().replace(/\/+$/, "");

/** Standard GTM loader, pointed at the Stape server container. Goes as high in <head> as possible. */
export function gtmHeadScript(): string {
  return `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=${JSON.stringify(GTM_SERVER_URL)}+'/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(GTM_ID)});`;
}

export const gtmNoscriptSrc = () => `${GTM_SERVER_URL}/ns.html?id=${encodeURIComponent(GTM_ID)}`;
