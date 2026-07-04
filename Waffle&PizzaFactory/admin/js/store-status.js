function togglePauseOrders() {
    const was = localStorage.getItem("store_orders_paused") === "true";
    localStorage.setItem("store_orders_paused", String(!was));
    updatePauseBtn();
    showToast(
        !was ? "⚠️ الطلبات موقفة — احفظ لتطبيق التغيير" : "✅ الطلبات مستأنفة — احفظ لتطبيق التغيير",
        !was ? "warning" : "success"
    );
}

function updatePauseBtn() {
    const p = localStorage.getItem("store_orders_paused") === "true";
    const btn = document.getElementById("pauseBtn");
    const txt = document.getElementById("pauseBtnText");
    const ban = document.getElementById("pause-banner");
    const dot = document.getElementById("sidebarDot");
    const sst = document.getElementById("sidebarStatus");

    if (p) {
        btn.classList.add("is-paused"); txt.textContent = "استئناف الطلبات ▶";
        ban.classList.add("visible");
        dot.classList.add("paused"); sst.textContent = "الطلبات موقفة";
    } else {
        btn.classList.remove("is-paused"); txt.textContent = "إيقاف الطلبات";
        ban.classList.remove("visible");
        dot.classList.remove("paused"); sst.textContent = "المطعم مفتوح";
    }
}
