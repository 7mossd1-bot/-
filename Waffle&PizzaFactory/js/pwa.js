/* ═══════════════════════════════════════════════════════
   PWA Install — iOS step-by-step modal
   الألوان: --primary #b7410e
   ═══════════════════════════════════════════════════════ */

(function injectStyles() {
  const style = document.createElement("style");
  style.textContent = `
    /* ── overlay الرئيسي ── */
    #ios-guide-overlay {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,.55);
      z-index: 99999;
      align-items: flex-end;
      justify-content: center;
    }
    #ios-guide-overlay.open { display: flex; }

    .ios-sheet {
      background: #fff;
      border-radius: 22px 22px 0 0;
      width: 100%;
      max-width: 500px;
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      animation: iosSlideUp .32s cubic-bezier(.32,1.2,.5,1);
    }
    @keyframes iosSlideUp {
      from { transform: translateY(100%); opacity: 0; }
      to   { transform: translateY(0);   opacity: 1; }
    }

    .ios-sheet-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 18px 20px 14px;
      border-bottom: 1px solid #f0ece8;
      flex-shrink: 0;
    }
    .ios-sheet-header h2 {
      font-size: 17px;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0;
    }
    .ios-sheet-close {
      width: 30px; height: 30px;
      border-radius: 50%;
      border: none;
      background: #f0ece8;
      color: #7a5a50;
      font-size: 16px;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .ios-sheet-close:hover { background: #e8ddd8; }

    .ios-lang-row {
      display: flex;
      gap: 8px;
      padding: 12px 20px;
      flex-shrink: 0;
      border-bottom: 1px solid #f0ece8;
    }
    .ios-lang-btn {
      flex: 1;
      padding: 9px;
      border-radius: 10px;
      border: 1.5px solid #e8ddd8;
      background: transparent;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      color: #7a5a50;
      transition: all .15s;
    }
    .ios-lang-btn.active {
      background: #b7410e;
      color: #fff;
      border-color: #b7410e;
    }

    .ios-steps-scroll {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      padding: 16px 20px 32px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .ios-step {
      border: 1px solid #f0ece8;
      border-radius: 16px;
      overflow: hidden;
      background: #fff;
      flex-shrink: 0;
    }
    .ios-step-top {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px 10px;
    }
    .ios-step-num {
      min-width: 28px; height: 28px;
      border-radius: 50%;
      background: #b7410e;
      color: #fff;
      font-size: 13px;
      font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .ios-step-title {
      font-size: 15px;
      font-weight: 700;
      color: #1a1a1a;
      margin-bottom: 5px;
    }
    .ios-step-desc {
      font-size: 13px;
      color: #636366;
      line-height: 1.65;
      margin-bottom: 10px;
    }

    /* ── زرار شوف الصورة ── */
    .ios-show-img-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #fdf2ee;
      color: #b7410e;
      border: 1.5px solid #f5d5c8;
      border-radius: 10px;
      padding: 7px 14px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all .15s;
      margin-bottom: 4px;
    }
    .ios-show-img-btn:hover {
      background: #f5d5c8;
    }
    .ios-show-img-btn svg {
      width: 16px; height: 16px;
      fill: none;
      stroke: #b7410e;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
      flex-shrink: 0;
    }

    .ios-step-tip {
      font-size: 12px;
      color: #8b320a;
      background: #fdf2ee;
      padding: 8px 14px 10px;
      display: flex;
      align-items: flex-start;
      gap: 6px;
      line-height: 1.5;
      border-top: 1px solid #f0ece8;
    }

    .ios-icon-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: #b7410e;
      color: #fff;
      border-radius: 8px;
      padding: 3px 9px;
      font-size: 13px;
      font-weight: 600;
      vertical-align: middle;
      line-height: 1.4;
    }
    .ios-icon-pill svg {
      width: 15px; height: 15px;
      fill: none;
      stroke: #fff;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
      flex-shrink: 0;
    }

    /* ══ Lightbox ══ */
    #ios-lightbox {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 999999;
      align-items: center;
      justify-content: center;
    }
    #ios-lightbox.open { display: flex; }

    #ios-lightbox-backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0,0,0,.6);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }

    #ios-lightbox-inner {
      position: relative;
      z-index: 1;
      max-width: 90vw;
      max-height: 80vh;
      border-radius: 18px;
      overflow: hidden;
      animation: lbPop .25s cubic-bezier(.32,1.2,.5,1);
      box-shadow: 0 24px 60px rgba(0,0,0,.45);
    }
    @keyframes lbPop {
      from { transform: scale(.88); opacity: 0; }
      to   { transform: scale(1);   opacity: 1; }
    }

    #ios-lightbox-img {
      display: block;
      max-width: 90vw;
      max-height: 78vh;
      object-fit: contain;
      border-radius: 18px;
    }

    #ios-lightbox-close {
      position: absolute;
      top: 10px;
      left: 10px;
      width: 32px; height: 32px;
      border-radius: 50%;
      border: none;
      background: rgba(0,0,0,.55);
      color: #fff;
      font-size: 16px;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      transition: background .15s;
    }
    #ios-lightbox-close:hover { background: rgba(0,0,0,.75); }

    #ios-lightbox-caption {
      position: absolute;
      bottom: 0; left: 0; right: 0;
      background: linear-gradient(transparent, rgba(0,0,0,.65));
      color: #fff;
      font-size: 13px;
      padding: 24px 16px 14px;
      text-align: center;
      border-radius: 0 0 18px 18px;
    }
  `;
  document.head.appendChild(style);
})();

/* ══════════════════════════════════════════
   SVG أيقونات inline
══════════════════════════════════════════ */
const IOS_ICONS = {
  share: `<svg viewBox="0 0 24 24"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>`,
  plus:  `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`,
  check: `<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`,
  home:  `<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  img:   `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,

};

function pill(icon, label) {
  return `<span class="ios-icon-pill">${IOS_ICONS[icon]}${label}</span>`;
}

/* ══════════════════════════════════════════
   Lightbox
══════════════════════════════════════════ */
function buildLightbox() {
  if (document.getElementById("ios-lightbox")) return;
  const lb = document.createElement("div");
  lb.id = "ios-lightbox";
  lb.innerHTML = `
    <div id="ios-lightbox-backdrop"></div>
    <div id="ios-lightbox-inner">
      <img id="ios-lightbox-img" src="" alt="" />
      <div id="ios-lightbox-caption"></div>
      <button id="ios-lightbox-close" aria-label="إغلاق">✕</button>
    </div>
  `;
  document.body.appendChild(lb);

  document.getElementById("ios-lightbox-close").addEventListener("click", closeLightbox);
  document.getElementById("ios-lightbox-backdrop").addEventListener("click", closeLightbox);
}

function openLightbox(src, caption) {
  buildLightbox();
  document.getElementById("ios-lightbox-img").src = src;
  document.getElementById("ios-lightbox-img").alt = caption;
  document.getElementById("ios-lightbox-caption").textContent = caption;
  document.getElementById("ios-lightbox").classList.add("open");
}

function closeLightbox() {
  const lb = document.getElementById("ios-lightbox");
  if (lb) lb.classList.remove("open");
}

/* ══════════════════════════════════════════
   محتوى الخطوات
══════════════════════════════════════════ */
const iosGuideContent = {
  ar: {
    dir: "rtl",
    title: "كيف تثبّت التطبيق على الآيفون؟",
    imgLabel: " صوره للشرح",
    steps: [
      {
        title: "اضغط على زر المشاركة",
        desc: () => `في أسفل الشاشة في المنتصف، اضغط على ${pill("share","مشاركة")} — المربع اللي فيه سهم لفوق.`,
        img: "https://www.howtogeek.com/wp-content/uploads/2021/01/share-icon-iphone-safari.jpg",
    
      },
      {
        title: 'اختار "Add to Home Screen"',
        desc: () => `هيظهر لك قايمة — اسحبها لفوق وهتلاقي ${pill("plus","Add to Home Screen")}. اضغط عليها.`,
        img: "https://www.howtogeek.com/wp-content/uploads/2021/05/iphone-add-to-home-screen.jpg",
      },
      {
        title: 'اضغط "Add" للتأكيد',
        desc: () => `هيظهر لك اسم التطبيق في مربع. قدر تعدّله لو عايز، وبعدين اضغط ${pill("check","Add")} في أعلى الشاشة.`,
        img: "https://cdn.mos.cms.futurecdn.net/MxGEHXFTnohzYJxpEnK2yf.jpg",
     
      },
      {
        title: " التطبيق اتضاف على شاشتك!  <i class='bx bxs-check-circle' style='color:#34c724 ;font-size:20px'  ></i>",
        desc: () =>` Go to the home screen ${pill("home","")} and you'll find the app icon, just like any regular app.`,
        img: "https://9to5mac.com/wp-content/uploads/sites/6/2023/05/pwa-homescreen-ios.jpg",
      }
    ]
  },
  en: {
    dir: "ltr",
    title: "How to install the app on iPhone",
    imgLabel: "View image",
    steps: [
      {
        title: "Tap the Share button",
        desc: () => `At the bottom center of the screen, tap the ${pill("share","Share")} icon — the box with an upward arrow.`,
        img: "https://www.howtogeek.com/wp-content/uploads/2021/01/share-icon-iphone-safari.jpg",
      },
      {
        title: 'Tap "Add to Home Screen"',
        desc: () => `A menu will appear. Scroll up and tap ${pill("plus","Add to Home Screen")}.`,
        img: "https://www.howtogeek.com/wp-content/uploads/2021/05/iphone-add-to-home-screen.jpg",
       
      },
      {
        title: 'Tap "Add" to confirm',
        desc: () => `A dialog will show the app name. You can rename it, then tap ${pill("check","Add")} in the top-right corner.`,
        img: "https://cdn.mos.cms.futurecdn.net/MxGEHXFTnohzYJxpEnK2yf.jpg",
    
      },
      {
        title: " App added to your home screen!  <i class='bx bxs-check-circle' style='color:#34c724 ;font-size:20px'  ></i>",
        desc: () => `Go to your ${pill("home","")} home screen and find the app icon just like any native app. Tap it to launch without the browser bar!`,
        img: "https://9to5mac.com/wp-content/uploads/sites/6/2023/05/pwa-homescreen-ios.jpg",
      }
    ]
  }
};

/* ══════════════════════════════════════════
   بناء وعرض الـ Modal
══════════════════════════════════════════ */
let iosGuideLang = "ar";

function buildIosGuideModal() {
  if (document.getElementById("ios-guide-overlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "ios-guide-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");

  overlay.innerHTML = `
    <div class="ios-sheet">
      <div class="ios-sheet-header">
        <h2 id="ios-guide-title"></h2>
        <button class="ios-sheet-close" id="ios-guide-close" aria-label="إغلاق">✕</button>
      </div>
      <div class="ios-lang-row">
        <button class="ios-lang-btn active" id="ios-btn-ar" onclick="iosGuideSetLang('ar')">عربي 🇪🇬</button>
        <button class="ios-lang-btn"        id="ios-btn-en" onclick="iosGuideSetLang('en')">English 🇺🇸</button>
      </div>
      <div class="ios-steps-scroll" id="ios-steps-container"></div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.getElementById("ios-guide-close").addEventListener("click", closeIosGuide);
  overlay.addEventListener("click", e => { if (e.target === overlay) closeIosGuide(); });
}

function renderIosSteps() {
  const lang = iosGuideContent[iosGuideLang];
  const overlay = document.getElementById("ios-guide-overlay");
  overlay.dir = lang.dir;
  document.getElementById("ios-guide-title").textContent = lang.title;

  document.getElementById("ios-steps-container").innerHTML = lang.steps.map((s, i) => `
    <div class="ios-step">
      <div class="ios-step-top">
        <div class="ios-step-num">${i + 1}</div>
        <div style="flex:1">
          <div class="ios-step-title">${s.title}</div>
          <div class="ios-step-desc">${s.desc()}</div>
          <button
            class="ios-show-img-btn"
            onclick="openLightbox('${s.img}','${s.title}')"
          >
            ${IOS_ICONS.img} ${lang.imgLabel}
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

window.iosGuideSetLang = function(lang) {
  iosGuideLang = lang;
  document.getElementById("ios-btn-ar").classList.toggle("active", lang === "ar");
  document.getElementById("ios-btn-en").classList.toggle("active", lang === "en");
  renderIosSteps();
};

function openIosGuide() {
  buildIosGuideModal();
  renderIosSteps();
  document.getElementById("ios-guide-overlay").classList.add("open");
}

function closeIosGuide() {
  const overlay = document.getElementById("ios-guide-overlay");
  if (overlay) overlay.classList.remove("open");
}

/* ══════════════════════════════════════════
   كودك الأصلي — معدّل
══════════════════════════════════════════ */
let deferredPrompt;
const installBtn = document.getElementById("installBtn");
const pwaToast   = document.getElementById("pwa-toast");
const pwaConfirm = document.getElementById("pwa-confirm");
const pwaClose   = document.getElementById("pwa-close");
const pwaText    = document.querySelector(".pwa-content span");

const isIos = () => /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase());
const isInStandaloneMode = () =>
  "standalone" in navigator || matchMedia("(display-mode: standalone)").matches;
const isDismissedSession = () =>
  sessionStorage.getItem("pwa_dismissed_session") === "true";

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = "inline-flex";
  if (!isDismissedSession()) setTimeout(() => pwaToast.classList.add("show"), 3000);
});

if (isIos() && !isInStandaloneMode()) {
  installBtn.style.display = "inline-flex";
  if (!isDismissedSession()) {
    setTimeout(() => {
      pwaText.innerHTML =
        'ثبّت التطبيق: اضغط على <b>مشاركة ↑</b> ثم <b>Add to Home Screen ⊞</b>';
      pwaConfirm.style.display = "none";
      pwaToast.classList.add("show");
    }, 3000);
  }
}

installBtn.addEventListener("click", () => {
  if (isIos()) {
    openIosGuide();
  } else {
    deferredPrompt?.prompt();
  }
});

pwaConfirm.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === "accepted") installBtn.style.display = "none";
  deferredPrompt = null;
  pwaToast.classList.remove("show");
});

pwaClose.addEventListener("click", () => {
  pwaToast.classList.remove("show");
  sessionStorage.setItem("pwa_dismissed_session", "true");
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}