function defaultSettings() {
    return {
        restaurant: { name: "", phones: [""], address: "", mapLink: "" },
        payment: {
            dineIn: { cash: true, instapay: true, wallet: true },
            delivery: { cash: true, instapay: true, wallet: true },
            instapayId: "", instapayName: "", instapayLink: "", walletNumber: "", walletName: ""
        },
        workingHours: DAY_NAMES.map(day => ({ day, open: true, from: "12:00", to: "02:00" })),
        deliveryAreas: [{ name: "داخل سمسطا", price: 10 }],
        socialMedia: [
            { platform: "facebook", icon: "bxl-facebook", url: "#", active: true },
            { platform: "instagram", icon: "bxl-instagram", url: "#", active: true },
            { platform: "whatsapp", icon: "bxl-whatsapp", url: "#", active: true }
        ],
        colors: { primary: "#b7410e", secondary: "#8b320a", accent: "#b7410e" },
        headerBg: ""
    };
}

function migrateSettings(loaded) {
    const def = defaultSettings();
    if (!loaded || typeof loaded !== "object") return def;

    const out = def;

    if (loaded.restaurant) {
        out.restaurant.name = loaded.restaurant.name || "";
        out.restaurant.address = loaded.restaurant.address || "";
        out.restaurant.mapLink = loaded.restaurant.mapLink || "";
        if (Array.isArray(loaded.restaurant.phones) && loaded.restaurant.phones.length) {
            out.restaurant.phones = loaded.restaurant.phones;
        } else if (loaded.restaurant.phone) {
            out.restaurant.phones = [loaded.restaurant.phone];
        }
        if (loaded.restaurant.instapayAccount) out.payment.instapayId = loaded.restaurant.instapayAccount;
        if (loaded.restaurant.walletNumber) out.payment.walletNumber = loaded.restaurant.walletNumber;
    }

    if (loaded.payment) {
        out.payment.dineIn = loaded.payment.dineIn || out.payment.dineIn;
        out.payment.delivery = loaded.payment.delivery || out.payment.delivery;
        if (loaded.payment.instapayId) out.payment.instapayId = loaded.payment.instapayId;
        if (loaded.payment.instapayName) out.payment.instapayName = loaded.payment.instapayName;
        if (loaded.payment.instapayLink) out.payment.instapayLink = loaded.payment.instapayLink;
        if (loaded.payment.walletNumber) out.payment.walletNumber = loaded.payment.walletNumber;
        if (loaded.payment.walletName) out.payment.walletName = loaded.payment.walletName;
    }

    if (Array.isArray(loaded.workingHours) && loaded.workingHours.length === 7) {
        out.workingHours = loaded.workingHours;
    } else if (Array.isArray(loaded.schedule) && loaded.schedule.length) {
        const firstActive = loaded.schedule.find(s => s.active) || loaded.schedule[0];
        if (firstActive) {
            out.workingHours = DAY_NAMES.map(day => ({
                day, open: true,
                from: firstActive.from || "12:00",
                to: firstActive.to || "02:00"
            }));
        }
    }

    if (Array.isArray(loaded.deliveryAreas) && loaded.deliveryAreas.length) out.deliveryAreas = loaded.deliveryAreas;
    if (Array.isArray(loaded.socialMedia) && loaded.socialMedia.length) out.socialMedia = loaded.socialMedia;

    if (loaded.colors) {
        out.colors.primary = loaded.colors.primary || out.colors.primary;
        out.colors.secondary = loaded.colors.secondary || out.colors.secondary;
        out.colors.accent = loaded.colors.accent || out.colors.accent;
    }

    out.headerBg = loaded.headerBg || "";

    return out;
}

async function loadSettings() {
    try {
        const res = await githubGetFileWithCacheBust(settingsPath);
        if (!res.ok) throw new Error("no settings file");
        const data = await res.json();
        const jsCode = await decodeGithubFileContent(data.content);
        let SETTINGS_LOADED = {};
        eval(jsCode.replace(/^(const\s+)?SETTINGS\s*=/m, "SETTINGS_LOADED ="));
        SETTINGS = migrateSettings(SETTINGS_LOADED);
    } catch (e) {
        SETTINGS = defaultSettings();
    }
}

function renderSettings() {
    if (!SETTINGS || !SETTINGS.restaurant) return;

    const r = SETTINGS.restaurant;
    document.getElementById("set-name").value = r.name || "";
    document.getElementById("set-address").value = r.address || "";
    document.getElementById("set-maplink").value = r.mapLink || "";
    renderPhonesList();

    const pay = SETTINGS.payment || {};
    document.getElementById("set-instapay").value = pay.instapayId || "";
    document.getElementById("set-instapay-name").value = pay.instapayName || "";
    document.getElementById("set-instapay-link").value = pay.instapayLink || "";
    document.getElementById("set-wallet").value = pay.walletNumber || "";
    document.getElementById("set-wallet-name").value = pay.walletName || "";

    renderScheduleList();
    renderAreasList();

    const p = SETTINGS.payment || {};
    const di = p.dineIn || {};
    const dv = p.delivery || {};
    document.getElementById("pay-dinein-cash").checked = !!di.cash;
    document.getElementById("pay-dinein-instapay").checked = !!di.instapay;
    document.getElementById("pay-dinein-wallet").checked = !!di.wallet;
    document.getElementById("pay-delivery-cash").checked = !!dv.cash;
    document.getElementById("pay-delivery-instapay").checked = !!dv.instapay;
    document.getElementById("pay-delivery-wallet").checked = !!dv.wallet;

    renderSocialList();

    const colors = SETTINGS.colors || {};
    const colP = colors.primary || "#b7410e";
    const colS = colors.secondary || "#8b320a";
    const colA = colors.accent || "#b7410e";
    document.getElementById("set-color").value = colP;
    document.getElementById("set-color-hex").value = colP;
    document.getElementById("colorPreviewBar").style.background = colP;
    document.getElementById("set-color-secondary").value = colS;
    document.getElementById("set-color-secondary-hex").value = colS;
    document.getElementById("set-color-accent").value = colA;
    document.getElementById("set-color-accent-hex").value = colA;

    if (SETTINGS.headerBg) {
        document.getElementById("headerBgImg").style.display = "block";
        document.getElementById("headerBgLabel").style.display = "none";
        if (SETTINGS.headerBg.startsWith("../")) {
            hydrateProductImage("headerBgImg", SETTINGS.headerBg);
        } else {
            document.getElementById("headerBgImg").src = SETTINGS.headerBg;
        }
    }
}

function renderPhonesList() {
    const list = document.getElementById("phonesList");
    if (!list) return;
    const phones = (SETTINGS.restaurant && SETTINGS.restaurant.phones) || [""];
    list.innerHTML = phones.map((ph, i) => `
        <div style="display:flex;align-items:center;gap:8px;">
            <input class="filter-select" style="flex:1;padding:9px 12px;border-radius:var(--radius-sm);" type="tel" placeholder="01xxxxxxxxx"
                value="${ph}" oninput="SETTINGS.restaurant.phones[${i}]=this.value">
            <button class="btn-del-row" onclick="removePhoneRow(${i})" style="font-size:18px;color:#d32f2f;background:none;border:none;" ${phones.length <= 1 ? 'disabled style="opacity:.3;cursor:default;font-size:18px;"' : ""}><i class="bx bx-trash"></i></button>
        </div>`).join("");
}

function addPhoneRow() {
    if (!SETTINGS.restaurant.phones) SETTINGS.restaurant.phones = [];
    SETTINGS.restaurant.phones.push("");
    renderPhonesList();
}

function removePhoneRow(i) {
    if (SETTINGS.restaurant.phones.length <= 1) return;
    SETTINGS.restaurant.phones.splice(i, 1);
    renderPhonesList();
}

function renderScheduleList() {
    const list = document.getElementById("scheduleList");
    if (!list) return;
    const rows = SETTINGS.workingHours || [];

    list.innerHTML = rows.map((row, i) => `
        <div style="display:flex;align-items:center;gap:8px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);padding:9px 12px;flex-wrap:wrap;">
            <div style="width:64px;flex-shrink:0;font-size:13px;font-weight:800;color:var(--text);">${row.day}</div>
            <label style="display:flex;align-items:center;gap:5px;font-size:11px;color:var(--text-3);cursor:pointer;flex-shrink:0;">
                <input type="checkbox" class="sw" style="width:30px;height:17px;" ${row.open ? "checked" : ""}
                    onchange="SETTINGS.workingHours[${i}].open=this.checked; renderSchedulePreview();">
                مفتوح
            </label>
            <div style="display:flex;align-items:center;gap:6px;flex:1;min-width:200px;${row.open ? "" : "opacity:.4;pointer-events:none;"}">
                <label style="font-size:11px;color:var(--text-3);white-space:nowrap;">من</label>
                <input type="time" class="filter-select" style="flex:1;padding:6px 8px;border-radius:8px;font-size:12px;"
                    value="${row.from}" oninput="SETTINGS.workingHours[${i}].from=this.value; renderSchedulePreview();">
                <label style="font-size:11px;color:var(--text-3);white-space:nowrap;">لحد</label>
                <input type="time" class="filter-select" style="flex:1;padding:6px 8px;border-radius:8px;font-size:12px;"
                    value="${row.to}" oninput="SETTINGS.workingHours[${i}].to=this.value; renderSchedulePreview();">
            </div>
        </div>`).join("");

    list.innerHTML += `
        <div style="margin-top:6px;padding:12px;background:var(--brand-light);border-radius:var(--radius-sm);">
            <div style="font-size:11px;font-weight:700;color:var(--brand);margin-bottom:6px;"><i class="bx bx-show"></i> هيظهر في الموقع كذا:</div>
            <div id="schedulePreview" style="font-size:12.5px;color:var(--text-2);line-height:1.8;"></div>
        </div>`;

    renderSchedulePreview();
}

function buildScheduleSummary(workingHours) {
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

function renderSchedulePreview() {
    const el = document.getElementById("schedulePreview");
    if (!el) return;
    const groups = buildScheduleSummary(SETTINGS.workingHours || []);
    el.innerHTML = groups.map(g =>
        g.open
            ? `<div>${g.label} : ${g.from} - ${g.to}</div>`
            : `<div style="color:#c0392b;">${g.label} : مغلق</div>`
    ).join("");
}

function renderAreasList() {
    const list = document.getElementById("areasList");
    if (!list) return;
    const areas = SETTINGS.deliveryAreas || [];
    list.innerHTML = areas.map((area, i) => `
        <div style="display:flex;align-items:center;gap:8px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);padding:8px 10px;">
            <input class="filter-select" style="flex:1;padding:7px 10px;border-radius:8px;" placeholder="اسم المنطقة"
                value="${area.name}" oninput="SETTINGS.deliveryAreas[${i}].name=this.value">
            <input type="number" class="filter-select" style="width:80px;padding:7px 10px;border-radius:8px;text-align:center;" placeholder="السعر"
                value="${area.price}" oninput="SETTINGS.deliveryAreas[${i}].price=Number(this.value)||0">
            <span style="font-size:11px;color:var(--text-3);flex-shrink:0;">ج.م</span>
            <button class="btn-del-row" onclick="removeAreaRow(${i})" style="font-size:18px;color:#d32f2f;background:none;border:none;"><i class="bx bx-trash"></i></button>
        </div>`).join("");
}

function addAreaRow() {
    if (!SETTINGS.deliveryAreas) SETTINGS.deliveryAreas = [];
    SETTINGS.deliveryAreas.push({ name: "", price: 0 });
    renderAreasList();
}

function removeAreaRow(i) {
    SETTINGS.deliveryAreas.splice(i, 1);
    renderAreasList();
}

function renderSocialList() {
    const list = document.getElementById("socialList");
    if (!list) return;
    const items = SETTINGS.socialMedia || [];
    list.innerHTML = items.map((s, i) => `
        <div style="display:flex;align-items:center;gap:8px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);padding:8px 10px;">
            <input type="checkbox" class="sw" ${s.active ? "checked" : ""} onchange="SETTINGS.socialMedia[${i}].active=this.checked">
<select class="filter-select" style="width:130px;padding:6px 8px;border-radius:8px;" 
    onchange="SETTINGS.socialMedia[${i}].icon=this.value; renderSocialList();"> 
    ${SOCIAL_ICONS.map(ic => `<option value="${ic.id}" ${s.icon === ic.id ? "selected" : ""}>${ic.label}</option>`).join("")}
</select>
            <div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;background:var(--surface);border-radius:8px;border:1px solid var(--border);">
                <i class="bx ${s.icon}" style="font-size:16px;color:var(--brand);"></i>
            </div>
            <input class="filter-select" style="flex:1;padding:7px 10px;border-radius:8px;" placeholder="https://..."
                value="${s.url}" oninput="SETTINGS.socialMedia[${i}].url=this.value">
            <button class="btn-del-row" onclick="removeSocialRow(${i})" style="font-size:18px;color:#d32f2f;background:none;border:none;"><i class="bx bx-trash"></i></button>
        </div>`).join("");

    list.innerHTML += `
        <button class="btn btn-outline-brand" style="width:100%;justify-content:center;padding:8px;font-size:12px;margin-top:4px;" onclick="addSocialRow()">
            <i class="bx bx-plus"></i> إضافة منصة
        </button>`;
}

function addSocialRow() {
    if (!SETTINGS.socialMedia) SETTINGS.socialMedia = [];
    SETTINGS.socialMedia.push({ platform: "custom", icon: "bxl-facebook", url: "#", active: true });
    renderSocialList();
}

function removeSocialRow(i) {
    SETTINGS.socialMedia.splice(i, 1);
    renderSocialList();
}

function previewColor(val) {
    document.getElementById("set-color-hex").value = val;
    document.getElementById("colorPreviewBar").style.background = val;
    if (!SETTINGS.colors) SETTINGS.colors = {};
    SETTINGS.colors.primary = val;
}

function syncColorFromHex(val) {
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        document.getElementById("set-color").value = val;
        document.getElementById("colorPreviewBar").style.background = val;
        if (!SETTINGS.colors) SETTINGS.colors = {};
        SETTINGS.colors.primary = val;
    }
}

function pickColorPreset(val) {
    document.getElementById("set-color").value = val;
    document.getElementById("set-color-hex").value = val;
    document.getElementById("colorPreviewBar").style.background = val;
    if (!SETTINGS.colors) SETTINGS.colors = {};
    SETTINGS.colors.primary = val;
}

function previewSecondaryColor(val) {
    document.getElementById("set-color-secondary-hex").value = val;
    if (!SETTINGS.colors) SETTINGS.colors = {};
    SETTINGS.colors.secondary = val;
}

function syncSecondaryColorFromHex(val) {
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        document.getElementById("set-color-secondary").value = val;
        if (!SETTINGS.colors) SETTINGS.colors = {};
        SETTINGS.colors.secondary = val;
    }
}

function previewAccentColor(val) {
    document.getElementById("set-color-accent-hex").value = val;
    if (!SETTINGS.colors) SETTINGS.colors = {};
    SETTINGS.colors.accent = val;
}

function syncAccentColorFromHex(val) {
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        document.getElementById("set-color-accent").value = val;
        if (!SETTINGS.colors) SETTINGS.colors = {};
        SETTINGS.colors.accent = val;
    }
}

async function uploadHeaderBg(input) {
    const file = input.files[0]; if (!file) return;
    const sb = document.getElementById("status-bar");
    sb.className = "syncing"; sb.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> رفع صورة الهيدر...";
    const compressed = await compressImage(file, 1200, 0.8);
    const content = compressed.split(",")[1];
    const fn = `header_bg_${Date.now()}.webp`;
    try {
        const r = await githubPutBase64(`images/${fn}`, content, "Upload header bg");
        if (r.ok) {
            const url = `../images/${fn}`;
            SETTINGS.headerBg = url;
            document.getElementById("headerBgImg").src = compressed;
            document.getElementById("headerBgImg").style.display = "block";
            document.getElementById("headerBgLabel").style.display = "none";
            sb.className = ""; sb.innerHTML = "<i class='bx bx-check-circle'></i> تم الرفع";
            showToast("تم رفع صورة الهيدر ✅", "success");
        }
    } catch (e) {
        sb.innerHTML = "❌ خطأ";
    }
}

function clearHeaderBg() {
    SETTINGS.headerBg = "";
    document.getElementById("headerBgImg").src = "";
    document.getElementById("headerBgImg").style.display = "none";
    document.getElementById("headerBgLabel").style.display = "";
    showToast("تم إزالة صورة الهيدر", "warning");
}

function collectSettings() {
    const phones = (SETTINGS.restaurant && SETTINGS.restaurant.phones || [])
        .map(p => p.trim()).filter(Boolean);

    SETTINGS.restaurant = {
        name: document.getElementById("set-name").value.trim(),
        phones: phones.length ? phones : [""],
        address: document.getElementById("set-address").value.trim(),
        mapLink: document.getElementById("set-maplink").value.trim()
    };
    SETTINGS.payment = {
        dineIn: {
            cash: document.getElementById("pay-dinein-cash").checked,
            instapay: document.getElementById("pay-dinein-instapay").checked,
            wallet: document.getElementById("pay-dinein-wallet").checked
        },
        delivery: {
            cash: document.getElementById("pay-delivery-cash").checked,
            instapay: document.getElementById("pay-delivery-instapay").checked,
            wallet: document.getElementById("pay-delivery-wallet").checked
        },
        instapayId: document.getElementById("set-instapay").value.trim(),
        instapayName: document.getElementById("set-instapay-name").value.trim(),
        instapayLink: document.getElementById("set-instapay-link").value.trim(),
        walletNumber: document.getElementById("set-wallet").value.trim(),
        walletName: document.getElementById("set-wallet-name").value.trim()
    };
}

function validateSettings() {
    const errors = [];

    if (!document.getElementById("set-name").value.trim()) {
        errors.push("اسم المطعم مطلوب");
    }
    const phones = (SETTINGS.restaurant && SETTINGS.restaurant.phones || []).map(p => p.trim()).filter(Boolean);
    if (!phones.length) {
        errors.push("لازم رقم تواصل واحد على الأقل");
    }
    phones.forEach(p => {
        if (!/^01[0-9]{9}$/.test(p)) errors.push(`رقم الهاتف "${p}" غير صحيح`);
    });

    SETTINGS.workingHours.forEach(d => {
        if (d.open && (!d.from || !d.to)) errors.push(`مواعيد يوم ${d.day} غير مكتملة`);
    });

    (SETTINGS.deliveryAreas || []).forEach(a => {
        if (!a.name || !a.name.trim()) errors.push("فيه منطقة توصيل بدون اسم");
        if (isNaN(Number(a.price)) || Number(a.price) < 0) errors.push(`سعر التوصيل لمنطقة "${a.name || "بدون اسم"}" غير صحيح`);
    });

    const di = document.getElementById("pay-dinein-instapay").checked;
    const dv = document.getElementById("pay-delivery-instapay").checked;
    const wi = document.getElementById("pay-dinein-wallet").checked;
    const wv = document.getElementById("pay-delivery-wallet").checked;
    const instapayId = document.getElementById("set-instapay").value.trim();
    const walletNum = document.getElementById("set-wallet").value.trim();
    if ((di || dv) && !instapayId) errors.push("فعّلت InstaPay لكن لم تدخل حساب InstaPay");
    if ((wi || wv) && !walletNum) errors.push("فعّلت المحفظة لكن لم تدخل رقم المحفظة");

    return errors;
}

async function saveSettingsToGitHub() {
    collectSettings();
    const errors = validateSettings();
    if (errors.length) {
        showToast(errors[0], "error");
        return;
    }
    const sb = document.getElementById("status-bar");
    sb.className = "syncing"; sb.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> طلب كود الأمان...";
    const sent = await sendTelegramPin();
    if (sent) {
        pendingSaveType = "settings";
        sb.innerHTML = "<i class='bx bx-time'></i> بانتظار رمز التأكيد...";
        openOtp();
    } else {
        alert("فشل إرسال الكود");
    }
}

async function executeActualSettingsSave() {
    toggleLoader(true);
    const sb = document.getElementById("status-bar");
    sb.className = "syncing"; sb.innerHTML = "<i class='bx bx-cloud-upload'></i> جاري حفظ الإعدادات...";
    try {
        let sha = null;
        const gr = await githubGetFile(settingsPath);
        if (gr.ok) { const d = await gr.json(); sha = d.sha; }

        const jsCode = "SETTINGS = " + JSON.stringify(SETTINGS, null, 2) + ";";
        const pr = await githubPutFile(settingsPath, jsCode, "Update Settings", sha);

        if (pr.ok) {
            showToast("تم حفظ الإعدادات ✅", "success");
            sb.className = ""; sb.innerHTML = "<i class='bx bx-check-circle'></i> تم الحفظ";
        } else {
            showToast("خطأ في حفظ الإعدادات", "error");
        }
    } catch (e) {
        showToast("خطأ: " + e.message, "error");
    } finally {
        toggleLoader(false);
    }
}