/* Clarity is loaded only after explicit analytics consent on public pages. */
(() => {
  "use strict";
  const config = document.currentScript;
  if (!config || !/^[a-z0-9]+$/.test(config.dataset.project || "")) return;
  const allowed = (config.dataset.paths || "/,/index.php").split(",");
  if (!allowed.includes(location.pathname)) return;
  const isQuoteUrl = url => url.pathname === "/refbook.sk.php" && /^\?data=[1-9][0-9]*$/.test(url.search);
  if (location.pathname === "/refbook.sk.php" ? !isQuoteUrl(location) : location.search !== "") return;
  if (location.hash && !["#obsah", "#citat"].includes(location.hash)) return;
  // Clarity can also record the referring URL, independently of page text masking.
  if (document.referrer) {
    let referrer;
    try {
      referrer = new URL(document.referrer);
    } catch {
      return;
    }
    if (referrer.search && !(referrer.origin === location.origin && isQuoteUrl(referrer))) return;
  }
  const project = config.dataset.project;
  const external = config.dataset.consent === "external";
  const key = "clarity-consent-v1-" + project;
  const sk = document.documentElement.lang.startsWith("sk");
  const consentDuration = 180 * 86400000;
  const maxTimeout = 2 ** 31 - 1;
  let loaded = false;
  let expiresAt = null;
  let expiryTimer;
  let banner;
  let openedFromSettings = false;
  const read = () => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const save = (granted, expires) => { try { localStorage.setItem(key, JSON.stringify({granted, expires})); } catch { /* Consent still applies for this page. */ } };
  const isCurrent = value => value && typeof value.granted === "boolean"
    && Number.isFinite(value.expires) && value.expires > Date.now();
  function closeBanner() {
    if (!banner) return;
    banner.close();
    banner.remove();
    banner = null;
    openedFromSettings = false;
    settings.setAttribute("aria-expanded", "false");
  }
  function promptAgain() {
    try { localStorage.removeItem(key); } catch { /* Ask again even if storage cannot be cleared. */ }
    if (!banner && !["/privacy", "/privacy.php"].includes(location.pathname)) show();
  }
  function checkExpiry() {
    clearTimeout(expiryTimer);
    if (expiresAt === null) return;
    const remaining = expiresAt - Date.now();
    if (remaining <= 0) {
      const sdkLoaded = loaded;
      apply(false, false);
      if (!sdkLoaded) promptAgain();
    } else {
      expiryTimer = setTimeout(checkExpiry, Math.min(remaining, maxTimeout));
    }
  }
  function apply(granted, persist = true, expires = null) {
    // Capture before closeBanner() clears the flag (Escape path already restores focus).
    const returnToSettings = openedFromSettings;
    if (persist && !external) {
      expires = Date.now() + consentDuration;
      save(granted, expires);
    }
    if (granted) {
      if (!loaded) {
        // Mask text before the Clarity tag runs, including quote pages with ?data=.
        document.documentElement.setAttribute("data-clarity-mask", "true");
        if (document.body) document.body.setAttribute("data-clarity-mask", "true");
      }
      if (!window.clarity) window.clarity = function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity("consentv2", {analytics_Storage: "granted", ad_Storage: "denied"});
      if (!loaded) {
        const script = document.createElement("script");
        script.async = true;
        script.src = "https://www.clarity.ms/tag/" + project;
        document.head.appendChild(script);
        loaded = true;
      }
      expiresAt = expires;
      checkExpiry();
    } else {
      expiresAt = null;
      clearTimeout(expiryTimer);
      if (window.clarity) window.clarity("consentv2", {analytics_Storage: "denied", ad_Storage: "denied"});
      // Mazanie musí trafiť Path, Domain aj Secure, inak Secure cookie v prehliadači ostane.
      const expireCookie = (name) => {
        const domains = [""];
        const parts = location.hostname.split(".");
        while (parts.length > 1) {
          domains.push("." + parts.join("."));
          parts.shift();
        }
        const variants = [
          "; Path=/; SameSite=Lax",
          "; Path=/; Secure; SameSite=Lax",
          "; Path=/; Secure; SameSite=None",
        ];
        for (const domain of domains) {
          const domainAttr = domain === "" ? "" : "; Domain=" + domain;
          for (const variant of variants) {
            document.cookie = name + "=; Max-Age=0" + variant + domainAttr;
          }
        }
      };
      for (const name of ["_clck", "_clsk"]) expireCookie(name);
      // Stop the already loaded SDK, including its cookieless mode.
      // Same boolean that gates reload: do not focus then reload.
      if (loaded) {
        closeBanner();
        location.reload();
        return;
      }
      // A stored denial expires on the same schedule as a grant, including in an open tab.
      if (Number.isFinite(expires) && expires > Date.now()) {
        expiresAt = expires;
        checkExpiry();
      }
    }
    closeBanner();
    if (returnToSettings && document.contains(settings)) {
      settings.focus();
    }
  }
  if (external) {
    window.addEventListener("site:analytics-consent", e => apply(e.detail === true));
    return;
  }
  const css = document.createElement("link");
  css.rel = "stylesheet";
  const cssHref = new URL("clarity-consent.css", config.src);
  const cssV = (config.dataset.cssV || "").replace(/\D/g, "");
  if (cssV) cssHref.searchParams.set("v", cssV);
  css.href = cssHref.href;
  document.head.appendChild(css);
  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "clarity-settings";
  settings.setAttribute("aria-expanded", "false");
  settings.setAttribute("aria-haspopup", "dialog");
  settings.textContent = sk ? "Nastavenia analytiky" : "Analytics settings";
  settings.addEventListener("click", () => show(true));
  (config.closest("footer") || document.body).appendChild(settings);
  function show(fromSettings = false) {
    if (banner) return;
    openedFromSettings = fromSettings;
    banner = document.createElement("dialog");
    banner.className = "clarity-consent";
    banner.setAttribute("aria-labelledby", "clarity-consent-title");
    banner.setAttribute("aria-describedby", "clarity-consent-desc");
    banner.addEventListener("cancel", e => {
      e.preventDefault();
      if (openedFromSettings) {
        closeBanner();
        settings.focus();
      } else {
        apply(false);
      }
    });
    const title = document.createElement("h2");
    title.id = "clarity-consent-title";
    title.textContent = sk ? "Voliteľná analytika" : "Optional analytics";
    const text = document.createElement("p");
    text.id = "clarity-consent-desc";
    text.textContent = sk
      ? "S vaším súhlasom používame Microsoft Clarity na meranie návštevnosti, kliknutí, posúvania a záznamov používania verejných stránok. Text je maskovaný. Bez súhlasu sa Clarity nenačíta. Reklamný súhlas zostáva vypnutý. Voľbu môžete kedykoľvek zmeniť v nastaveniach analytiky."
      : "With your consent, we use Microsoft Clarity for visits, clicks, scrolling and session recordings on public pages. Text is masked. Clarity does not load without consent. Advertising consent stays denied. You can change your choice in Analytics settings at any time.";
    const link = document.createElement("a");
    link.href = config.dataset.privacy || "/privacy";
    link.textContent = sk ? "Ochrana súkromia" : "Privacy policy";
    const decline = document.createElement("button");
    decline.type = "button";
    decline.setAttribute("autofocus", "");
    decline.textContent = sk ? "Odmietnuť" : "Decline";
    decline.addEventListener("click", () => apply(false));
    const accept = document.createElement("button");
    accept.type = "button";
    accept.textContent = sk ? "Povoliť analytiku" : "Allow analytics";
    accept.addEventListener("click", () => apply(true));
    banner.append(title, text, link, decline, accept);
    document.body.appendChild(banner);
    banner.showModal();
    settings.setAttribute("aria-expanded", "true");
  }
  const stored = read();
  if (isCurrent(stored)) apply(stored.granted, false, stored.expires);
  // The dialog links here so a first-time visitor can read the policy before choosing.
  else if (!["/privacy", "/privacy.php"].includes(location.pathname)) show();
  const syncConsent = () => {
    const value = read();
    if (isCurrent(value) && value.granted) {
      if (!loaded) {
        apply(true, false, value.expires);
      } else {
        expiresAt = value.expires;
        checkExpiry();
      }
    } else if (loaded || isCurrent(value)) {
      apply(false, false, isCurrent(value) ? value.expires : null);
    } else {
      expiresAt = null;
      clearTimeout(expiryTimer);
      if (!loaded && !banner && !["/privacy", "/privacy.php"].includes(location.pathname)) show();
    }
  };
  window.addEventListener("storage", e => {
    if (e.storageArea === localStorage && (e.key === key || e.key === null)) syncConsent();
  });
  window.addEventListener("pageshow", e => { if (e.persisted) syncConsent(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkExpiry(); });
})();
