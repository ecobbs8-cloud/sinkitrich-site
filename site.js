// Sink It Rich press site: language switcher and shared text
(function () {
  var LANGS = [["en","English"],["ar","العربية"],["de","Deutsch"],["es","Español"],["fr","Français"],["hi","हिन्दी"],["id","Bahasa Indonesia"],["it","Italiano"],["ja","日本語"],["ko","한국어"],["nl","Nederlands"],["pl","Polski"],["pt-BR","Português (BR)"],["ru","Русский"],["th","ไทย"],["tl","Filipino"],["tr","Türkçe"],["vi","Tiếng Việt"],["zh-Hant","繁體中文"]];
  var DATA = window.SIR_I18N || {};
  var VALID = {};
  LANGS.forEach(function (x) { VALID[x[0]] = true; });
  var SIZES = { zip: window.SIR_ZIP_MB || "", trailer: window.SIR_TRAILER_MB || "" };
  var STORE = "sir_site_lang";

  function norm(v) {
    if (!v) return null;
    if (VALID[v]) return v;
    var l = String(v).toLowerCase().replace(/_/g, "-");
    for (var k in VALID) if (k.toLowerCase() === l) return k;
    var base = l.split("-")[0];
    if (base === "zh") {
      if (/hant|tw|hk|mo/.test(l)) return "zh-Hant";
      return null;
    }
    if (base === "pt") return "pt-BR";
    if (base === "fil") return "tl";
    if (base === "in") return "id";
    if (VALID[base]) return base;
    return null;
  }
  function initialLang() {
    try { var n = norm(new URLSearchParams(window.location.search).get("lang")); if (n) return n; } catch (e) {}
    try { var s = norm(localStorage.getItem(STORE)); if (s) return s; } catch (e) {}
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || navigator.userLanguage];
    for (var i = 0; i < list.length; i++) { var m = norm(list[i]); if (m) return m; }
    return "en";
  }
  function t(lang, key) {
    var d = DATA[lang] || {};
    var v = d[key];
    if (v == null && DATA.en) v = DATA.en[key];
    if (v == null) return "";
    return v.replace(/\{zip\}/g, SIZES.zip).replace(/\{trailer\}/g, SIZES.trailer);
  }
  function withLang(href, lang) {
    if (!href || /^(https?:|mailto:|#)/.test(href)) return href;
    var hash = "";
    var h = href.indexOf("#");
    if (h >= 0) { hash = href.slice(h); href = href.slice(0, h); }
    href = href.replace(/([?&])lang=[^&]*&?/, "$1").replace(/[?&]$/, "");
    return href + (href.indexOf("?") >= 0 ? "&" : "?") + "lang=" + encodeURIComponent(lang) + hash;
  }
  var page = document.body.getAttribute("data-page") || "home";

  function apply(lang, pushUrl) {
    if (!VALID[lang]) lang = "en";
    var d = DATA[lang] || DATA.en || {};
    var html = document.documentElement;
    html.setAttribute("lang", d.htmlLang || lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(lang, el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      el.setAttribute("alt", t(lang, el.getAttribute("data-i18n-alt")));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(lang, el.getAttribute("data-i18n-aria")));
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      el.setAttribute("title", t(lang, el.getAttribute("data-i18n-title")));
    });
    var titleKey = page === "presskit" ? "pk_title" : page === "trailer" ? "tr_title" : "home_title";
    var descKey = page === "presskit" ? "pk_desc" : page === "trailer" ? "tr_desc" : "home_desc";
    document.title = t(lang, titleKey);
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", t(lang, descKey));
    var ot = document.querySelector('meta[property="og:title"]'); if (ot) ot.setAttribute("content", t(lang, titleKey));
    var od = document.querySelector('meta[property="og:description"]'); if (od) od.setAttribute("content", t(lang, descKey));
    document.querySelectorAll("a[data-lang-link]").forEach(function (a) {
      a.setAttribute("href", withLang(a.getAttribute("data-base-href") || a.getAttribute("href"), lang));
      if (!a.getAttribute("data-base-href")) a.setAttribute("data-base-href", a.getAttribute("href").replace(/[?&]lang=[^&#]*/, ""));
    });
    document.querySelectorAll(".lang-pill").forEach(function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    try { localStorage.setItem(STORE, lang); } catch (e) {}
    if (pushUrl) {
      try { var u = new URL(window.location.href); u.searchParams.set("lang", lang); window.history.replaceState({}, "", u.toString()); } catch (e) {}
    }
    window.SIR_LANG = lang;
  }
  function buildBar() {
    var bar = document.getElementById("lang-bar");
    if (!bar) return;
    bar.innerHTML = LANGS.map(function (x) {
      return '<button type="button" class="lang-pill" data-lang="' + x[0] + '" lang="' + x[0] + '" aria-pressed="false">' + x[1] + "</button>";
    }).join("");
    bar.addEventListener("click", function (ev) {
      var b = ev.target.closest(".lang-pill");
      if (b) apply(b.getAttribute("data-lang"), true);
    });
  }
  // remember base hrefs before any rewrite
  document.querySelectorAll("a[data-lang-link]").forEach(function (a) { a.setAttribute("data-base-href", a.getAttribute("href")); });
  buildBar();
  apply(initialLang(), false);
})();
