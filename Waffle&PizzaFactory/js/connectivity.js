function checkConnection() {
    const overlay = document.getElementById("offline-overlay");
    if (!overlay) return;
    overlay.style.display = navigator.onLine ? "none" : "flex";
    document.body.style.overflow = navigator.onLine ? "auto" : "hidden";
}

window.addEventListener("online", checkConnection);
window.addEventListener("offline", checkConnection);
document.addEventListener("DOMContentLoaded", checkConnection);
