async function loadAddons() {
    try {
        const res = await githubGetFileWithCacheBust(addonsPath);
        if (!res.ok) throw new Error("no file");
        const data = await res.json();
        const jsCode = await decodeGithubFileContent(data.content);
        eval(jsCode.replace(/^(const\s+)?ADDONS\s*=/m, "ADDONS ="));
    } catch (e) {
        ADDONS = [];
    }
}

function renderAddonsTable() {
    document.getElementById("addon-total-count").textContent = ADDONS.length;
    document.getElementById("addon-active-count").textContent = ADDONS.filter(a => a.active !== false).length;
    document.getElementById("addon-hidden-count").textContent = ADDONS.filter(a => a.active === false).length;

    const grid = document.getElementById("addonsGrid");
    if (!ADDONS.length) {
        grid.innerHTML = `<div class="empty-state"><i class='bx bx-add-to-queue'></i><p>لا توجد إضافات بعد — أضف أول إضافة فوق</p></div>`;
        return;
    }

    grid.innerHTML = ADDONS.map((a, i) => {
        const on = a.active !== false;
        return `
        <div class="addon-row ${on ? "" : "is-inactive"}">
            <div class="addon-row-name-wrap">
                <input class="addon-row-name" type="text" value="${a.name || ""}"
                    placeholder="اسم الإضافة" oninput="ADDONS[${i}].name = this.value">
                <span class="addon-row-status ${on ? "on" : "off"}">${on ? "متوفر" : "غير متوفر"}</span>
            </div>
            <div class="addon-row-price-wrap">
                <input type="number" class="addon-row-price" value="${a.price ?? 0}"
                    oninput="ADDONS[${i}].price = this.value ? Number(this.value) : 0">
                <span class="addon-row-unit">ج.م</span>
            </div>
            <label class="addon-row-toggle">
                <input type="checkbox" class="sw sw-good" ${on ? "checked" : ""}
                    onchange="toggleAddonActive(${i}, this.checked)">
            </label>
            <button class="addon-row-del" onclick="deleteAddon(${i})" title="حذف">
                <i class='bx bx-trash'></i>
            </button>
        </div>`;
    }).join("");
}

function addAddon() {
    const nameEl = document.getElementById("newAddonName");
    const priceEl = document.getElementById("newAddonPrice");
    const name = nameEl.value.trim();
    const price = Number(priceEl.value) || 0;

    if (!name) return showToast("أدخل اسم الإضافة", "error");

    ADDONS.push({ id: Date.now(), name, price, active: true, createdAt: Date.now() });

    nameEl.value = "";
    priceEl.value = "";
    renderAddonsTable();
    showToast(`تمت إضافة "${name}"`, "success");
}

function toggleAddonActive(i, v) {
    ADDONS[i].active = v;
    renderAddonsTable();
    showToast(
        v ? `تم تحديد "${ADDONS[i].name}" كمتوفرة` : `تم تحديد "${ADDONS[i].name}" كغير متوفرة`,
        v ? "success" : "warning"
    );
}

function deleteAddon(i) {
    const a = ADDONS[i];
    if (!confirm(`حذف الإضافة "${a.name || "هذه الإضافة"}" نهائياً؟\nسيتم إزالتها أيضاً من كل المنتجات المرتبطة بها.`)) return;

    const removedId = a.id;
    ADDONS.splice(i, 1);

    PRODUCTS.forEach(p => {
        if (Array.isArray(p.allowedAddons)) {
            p.allowedAddons = p.allowedAddons.filter(id => id !== removedId);
        }
    });

    renderAddonsTable();
    showToast("تم حذف الإضافة — اضغط حفظ لاعتماده", "warning");
}

async function saveAddonsToGitHub() {
    const sb = document.getElementById("status-bar");
    sb.className = "syncing";
    sb.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> طلب كود الأمان...";
    const sent = await sendTelegramPin();
    if (sent) {
        pendingSaveType = "addons";
        sb.innerHTML = "<i class='bx bx-time'></i> بانتظار رمز التأكيد...";
        openOtp();
    } else {
        alert("فشل إرسال الكود");
    }
}

async function executeActualAddonsSave() {
    toggleLoader(true);
    const sb = document.getElementById("status-bar");
    sb.className = "syncing";
    sb.innerHTML = "<i class='bx bx-cloud-upload'></i> جاري حفظ الإضافات...";
    try {
        let sha = null;
        const gr = await githubGetFile(addonsPath);
        if (gr.ok) { const d = await gr.json(); sha = d.sha; }

        const jsCode = "ADDONS = " + JSON.stringify(ADDONS, null, 2) + ";";
        const pr = await githubPutFile(addonsPath, jsCode, "Update Addons", sha);

        if (pr.ok) {
            showToast("تم حفظ الإضافات ✅", "success");
            sb.className = "";
            sb.innerHTML = "<i class='bx bx-check-circle'></i> تم الحفظ";
            await executeActualSave();
        }
    } catch (e) {
        showToast("خطأ في حفظ الإضافات", "error");
    } finally {
        toggleLoader(false);
    }
}