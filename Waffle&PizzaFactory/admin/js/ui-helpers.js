function toggleLoader(show) {
    const el = document.getElementById("main-loader");
    if (show) { el.style.opacity = "1"; el.style.visibility = "visible"; }
    else { el.style.opacity = "0"; el.style.visibility = "hidden"; }
}

function showToast(msg, type = "success") {
    const icons = { success: "bx-check-circle", warning: "bx-error-circle", error: "bx-error" };
    const t = document.createElement("div");
    t.className = `toast ${type}`;
    t.innerHTML = `<i class='bx ${icons[type]} toast-icon'></i><span>${msg}</span>`;
    document.getElementById("toastContainer").appendChild(t);
    setTimeout(() => {
        t.style.animation = "";
        t.style.opacity = "0";
        t.style.transform = "translateY(10px)";
        t.style.transition = "0.3s";
        setTimeout(() => t.remove(), 300);
    }, 3500);
}

const SAVE_ACTIONS = {
    products: { label: "حفظ المنتجات", fn: () => saveToGitHub() },
    categories: { label: "حفظ الأقسام", fn: () => saveCatsToGitHub() },
    addons: { label: "حفظ الإضافات", fn: () => saveAddonsToGitHub() },
    settings: { label: "حفظ الإعدادات", fn: () => saveSettingsToGitHub() }
};

function updateTopSaveButton() {
    const cfg = SAVE_ACTIONS[currentSection];
    if (!cfg) return;
    const btn = document.getElementById("topSaveBtn");
    const text = document.getElementById("topSaveText");
    text.textContent = cfg.label;
    btn.classList.remove("pulse-attn");
    void btn.offsetWidth;
    btn.classList.add("pulse-attn");
}

function handleTopSave() {
    const cfg = SAVE_ACTIONS[currentSection];
    if (cfg) cfg.fn();
}

function switchSection(name, btn) {
    document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-section").forEach(s => s.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("sec-" + name).classList.add("active");

    const titles = {
        products: ["المنتجات", "إدارة المنتجات"],
        categories: ["الأقسام", "إدارة أقسام المنيو"],
        addons: ["الإضافات", "إدارة إضافات المنتجات"],
        settings: ["الإعدادات", "إعدادات المطعم"]
    };
    document.getElementById("pageTitle").textContent = titles[name][0];
    document.getElementById("pageSub").textContent = titles[name][1];
    document.getElementById("fab").style.display = name === "products" ? "flex" : "none";
    currentSection = name;
    updateTopSaveButton();
}
