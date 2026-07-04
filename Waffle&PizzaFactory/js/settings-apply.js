if (typeof SETTINGS === "undefined") {
    var SETTINGS = {};
}

function getSettingsSafe() {
    return (typeof SETTINGS === "object" && SETTINGS) ? SETTINGS : {};
}

function applySettingsColors() {
    const colors = getSettingsSafe().colors;
    if (!colors) return;
    const root = document.documentElement;
    if (colors.primary) {
        root.style.setProperty("--primary", colors.primary);
        const secondary = colors.secondary || colors.primary;
        root.style.setProperty("--grad", `linear-gradient(135deg, ${colors.primary} 0%, ${secondary} 100%)`);
    }
    if (colors.secondary) root.style.setProperty("--secondary", colors.secondary);
    if (colors.accent) root.style.setProperty("--accent", colors.accent);
}

function applyHeaderBackground() {
    const bg = getSettingsSafe().headerBg;
    if (!bg) return;
    const header = document.querySelector("header");
    if (!header) return;
    header.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url("${bg}")`;
}

function applyRestaurantInfo() {
    const r = getSettingsSafe().restaurant;
    if (!r) return;

    if (r.address && r.mapLink) {
        const mapLink = document.getElementById("headerMapLink");
        if (mapLink) {
            mapLink.setAttribute("href", r.mapLink);
            mapLink.innerHTML = '<i class="bx bxs-map-pin"></i> ' + r.address;
        }
    }

    const phoneContainer = document.getElementById("phoneContainer");
    const phones = Array.isArray(r.phones) ? r.phones.filter(Boolean) : [];

    if (phoneContainer) {
        phoneContainer.innerHTML = "";
        phones.forEach(phone => {
            const a = document.createElement("a");
            a.href = "tel:" + phone;
            a.className = "phone-pill";
            a.innerHTML = `<i class='bx bxs-phone-call'></i> ${phone}`;
            phoneContainer.appendChild(a);
        });
    }
}

function applySocialMedia() {
    const list = getSettingsSafe().socialMedia;
    const wrap = document.getElementById("footerSocialLinks");
    if (!wrap || !Array.isArray(list) || !list.length) return;

    const iconClassMap = {
        "bxl-facebook": "fb",
        "bxl-instagram": "insta",
        "bxl-whatsapp": "wa",
        "bxl-tiktok": "tiktok",
        "bxl-twitter": "twitter",
        "bxl-youtube": "youtube",
        "bxl-telegram": "telegram",
        "bxl-snapchat": "snapchat"
    };

    wrap.innerHTML = list
        .filter(s => s.active !== false && s.url)
        .map(s => {
            const extraClass = iconClassMap[s.icon] || "";
            return `<a href="${s.url}" class="s-link ${extraClass}" aria-label="${s.platform || ''}" target="_blank"><i class='bx ${s.icon}'></i></a>`;
        }).join("");
}

function buildWorkingHoursSummary(workingHours) {
    if (!Array.isArray(workingHours) || !workingHours.length) return [];
    const groups = [];
    let i = 0;
    while (i < workingHours.length) {
        const cur = workingHours[i];
        let j = i;
        while (j + 1 < workingHours.length &&
               workingHours[j + 1].open === cur.open &&
               workingHours[j + 1].from === cur.from &&
               workingHours[j + 1].to === cur.to) {
            j++;
        }
        const label = (i === j) ? cur.day : `${cur.day} - ${workingHours[j].day}`;
        groups.push({ label, open: cur.open, from: cur.from, to: cur.to });
        i = j + 1;
    }
    return groups;
}

function applyWorkingHoursDisplay() {
    const wh = getSettingsSafe().workingHours;
    const body = document.getElementById("scheduleDetailsBody");
    if (!body || !Array.isArray(wh) || !wh.length) return;

    const groups = buildWorkingHoursSummary(wh);
    body.innerHTML = groups.map(g =>
        g.open
            ? `<p>${g.label} : ${g.from} - ${g.to}</p>`
            : `<p style="color:#e74c3c;">${g.label} : مغلق</p>`
    ).join("");
}

function timeStringToMinutes(t) {
    if (!t || typeof t !== "string" || !t.includes(":")) return null;
    const [h, m] = t.split(":").map(Number);
    if (isNaN(h) || isNaN(m)) return null;
    return h * 60 + m;
}

function isShopOpen() {
    const wh = getSettingsSafe().workingHours;
    if (!Array.isArray(wh) || wh.length !== 7) {
        const h = new Date().getHours();
        return (h >= 13) || (h < 2);
    }

    const now = new Date();
    const dayIndex = now.getDay();
    const today = wh[dayIndex];
    if (!today || !today.open) return false;

    const fromMin = timeStringToMinutes(today.from);
    const toMin = timeStringToMinutes(today.to);
    if (fromMin === null || toMin === null) return false;

    const nowMin = now.getHours() * 60 + now.getMinutes();

    if (toMin <= fromMin) {
        return nowMin >= fromMin || nowMin < toMin;
    }
    return nowMin >= fromMin && nowMin < toMin;
}

function applyDeliveryAreasSelect() {
    const areas = getSettingsSafe().deliveryAreas;
    const sel = document.getElementById("deliveryArea");
    if (!sel || !Array.isArray(areas) || !areas.length) return;

    sel.innerHTML = areas.map(a =>
        `<option value="${a.name}" data-price="${a.price}">${a.name} (${a.price} ج.م)</option>`
    ).join("");
}

function applyPaymentMethodsVisibility(orderType) {
    const payment = getSettingsSafe().payment;
    if (!payment) return;

    const config = orderType === "takeaway" ? (payment.takeaway || payment.dineIn) : payment.delivery;
    if (!config) return;

    const map = {
        "كاش": config.cash,
        "إنستا باي": config.instapay,
        "محفظة": config.wallet
    };

    const options = document.querySelectorAll('input[name="payMethod"]');
    let visibleCount = 0;

    options.forEach(input => {
        const allowed = map[input.value];
        const optionEl = input.closest(".pay-option");
        if (!optionEl) return;

        optionEl.style.display = (allowed === false) ? "none" : "";
        if (allowed !== false) visibleCount++;
    });

    const gridContainer = document.querySelector('#paymentSection > div[style*="grid"]');
    if (gridContainer && visibleCount > 0) {
        gridContainer.style.gridTemplateColumns = `repeat(${visibleCount}, 1fr)`;
    }

    const checked = document.querySelector('input[name="payMethod"]:checked');
    if (checked && map[checked.value] === false) {
        const firstAvailable = Array.from(options).find(input => map[input.value] !== false);
        if (firstAvailable) {
            firstAvailable.checked = true;
            togglePayUI(firstAvailable.value === "كاش" ? "cash" : "digital");
        }
    }
}

function toggleSchedule() {
    const panel = document.getElementById("scheduleDetails");
    if (!panel) return;
    panel.classList.toggle("open");
    panel.classList.toggle("show");
}

function applySettingsToSite() {
    applySettingsColors();
    applyHeaderBackground();
    applyRestaurantInfo();
    applySocialMedia();
    applyWorkingHoursDisplay();
    applyDeliveryAreasSelect();
}
