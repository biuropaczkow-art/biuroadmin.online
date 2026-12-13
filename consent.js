/* Biuro Admin – zgoda na cookies i Google Analytics 4 (G-WNWQHTSD3G).
   Analytics ładuje się dopiero po kliknięciu „Akceptuję”. */
(function () {
  var GA_ID = 'G-WNWQHTSD3G';
  var KEY = 'biuroadmin_cookie_consent';
  var loaded = false;

  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadGA() {
    if (loaded) return; loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function clearGACookies() {
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n.indexOf('_ga') === 0) {
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  function injectStyles() {
    if (document.getElementById('cc-style')) return;
    var st = document.createElement('style'); st.id = 'cc-style';
    st.textContent =
      '#cc-banner{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;color:#16202b;border:1px solid #e3e9ef;border-radius:14px;box-shadow:0 10px 30px rgba(22,32,43,.18);padding:18px 18px 16px;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}' +
      '#cc-banner p{margin:0 0 14px}#cc-banner a{color:#1d6a5f;text-decoration:underline}' +
      '#cc-banner .cc-btns{display:flex;gap:10px;flex-wrap:wrap}' +
      '#cc-banner button{flex:1 1 140px;min-height:44px;border-radius:10px;font:600 15px/1 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;cursor:pointer;padding:12px 16px}' +
      '#cc-accept{background:#1d6a5f;color:#fff;border:1px solid #1d6a5f}#cc-reject{background:#fff;color:#16202b;border:1px solid #c9d3dc}' +
      '#cc-banner button:focus-visible{outline:3px solid #b7791f;outline-offset:2px}' +
      '@media print{#cc-banner{display:none}}';
    document.head.appendChild(st);
  }

  function showBanner() {
    if (document.getElementById('cc-banner')) return;
    injectStyles();
    var b = document.createElement('div');
    b.id = 'cc-banner'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-live', 'polite'); b.setAttribute('aria-label', 'Zgoda na pliki cookies');
    b.innerHTML = '<p>Używamy plików cookies Google Analytics, żeby sprawdzać, jak odwiedzający korzystają ze strony. Włączymy je tylko za Twoją zgodą. Więcej w <a href="/polityka-prywatnosci/#cookies">polityce prywatności</a>.</p>' +
      '<div class="cc-btns"><button type="button" id="cc-reject">Odrzucam</button><button type="button" id="cc-accept">Akceptuję</button></div>';
    document.body.appendChild(b);
    document.getElementById('cc-accept').onclick = function () { setChoice('granted'); b.remove(); loadGA(); };
    document.getElementById('cc-reject').onclick = function () {
      var had = getChoice() === 'granted';
      setChoice('denied'); b.remove();
      if (loaded && window.gtag) gtag('consent', 'update', { analytics_storage: 'denied' });
      clearGACookies();
      if (had && loaded) location.reload();
    };
  }

  window.biuroCookies = { open: showBanner };

  function init() {
    var c = getChoice();
    if (c === 'granted') loadGA();
    else if (c === 'denied') clearGACookies();
    else showBanner();
    document.querySelectorAll('[data-cookie-settings]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
