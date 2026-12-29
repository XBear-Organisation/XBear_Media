/*
 * Tüm sayfalarda çalışan küçük yardımcılar:
 *  - Ölçüm (GA4 + Meta Pixel): ID girilene kadar hiçbir şey yüklenmez.
 *    ID girildiğinde ziyaretçiye çerez onayı sorulur; onay verilmeden yüklenmez.
 *  - Teklif formu: veriyi sunucuya göndermez, WhatsApp'ı hazır mesajla açar.
 *  - WhatsApp tıklamalarını "lead" olayı olarak ölçer.
 */

// Ölçüm kimlikleri. Boş bırakılırsa site hiçbir takip kodu yüklemez.
const GA4_ID = ""; // ör. "G-ABC123XYZ"
const META_PIXEL_ID = ""; // ör. "123456789012345"

const WA_NUMBER = "905064781490";
const CONSENT_KEY = "xb-consent";

function readConsent() {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

function saveConsent(value) {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* depolama kapalıysa bu oturumla sınırlı kalır */
  }
}

function loadScript(src) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadTracking() {
  if (GA4_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA4_ID, { anonymize_ip: true });
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`);
  }

  if (META_PIXEL_ID && !window.fbq) {
    const fbq = function fbq() {
      fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
    loadScript("https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
  }
}

function showConsent() {
  const bar = document.createElement("div");
  bar.className = "consent";
  bar.setAttribute("role", "dialog");
  bar.setAttribute("aria-label", "Çerez tercihi");
  bar.innerHTML = `
    <p>Siteyi geliştirmek ve reklamlarımızı ölçmek için Google Analytics ve Meta Pixel çerezlerini kullanmak istiyoruz.
    <a href="/gizlilik.html">Ayrıntılar</a></p>
    <div class="consent-actions">
      <button type="button" data-consent="no">Reddet</button>
      <button type="button" data-consent="yes" class="is-primary">Kabul et</button>
    </div>`;
  bar.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-consent]")?.dataset.consent;
    if (!choice) return;
    saveConsent(choice);
    bar.remove();
    if (choice === "yes") loadTracking();
  });
  document.body.appendChild(bar);
}

function initTracking() {
  if (!GA4_ID && !META_PIXEL_ID) return;
  const consent = readConsent();
  if (consent === "yes") loadTracking();
  else if (consent !== "no") showConsent();
}

export function trackLead(source) {
  try {
    window.gtag?.("event", "generate_lead", { method: "whatsapp", lead_source: source });
    window.fbq?.("track", "Contact", { content_name: source });
  } catch {
    /* ölçüm hatası kullanıcıyı etkilemesin */
  }
}

function initWhatsAppLinks() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-wa]");
    if (link) trackLead(link.dataset.wa || "link");
  });
}

function initBriefForms() {
  document.querySelectorAll("form[data-brief]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const value = (key) => String(data.get(key) || "").trim();
      const lines = [
        "Merhaba XBear Media, teklif almak istiyorum.",
        `Ad: ${value("ad")}`,
        value("isletme") && `İşletme: ${value("isletme")}`,
        value("hizmet") && `Hizmet: ${value("hizmet")}`,
        value("butce") && `Tahmini bütçe: ${value("butce")}`,
        value("not") && `Not: ${value("not")}`,
      ].filter(Boolean);
      const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
      trackLead(form.dataset.brief || "form");
      const opened = window.open(url, "_blank", "noopener");
      if (!opened) window.location.href = url;
    });
  });
}

initTracking();
initWhatsAppLinks();
initBriefForms();
