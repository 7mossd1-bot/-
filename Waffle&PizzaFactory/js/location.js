function getLocation() {
    const btn = document.getElementById("locationBtn");
    const locInput = document.getElementById("custLoc");

    if (btn.classList.contains("loc-btn-reset")) { resetLocation(); return; }
    if (!navigator.geolocation) return;

    btn.innerHTML = "<i class='bx bx-compass bx-spin'></i>";
    btn.classList.add("loc-pulse-anim");
    btn.style.pointerEvents = "none";

    navigator.geolocation.getCurrentPosition(async pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        locInput.setAttribute("data-location-url", `https://www.google.com/maps?q=${lat},${lng}`);

        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=ar`);
            const data = await res.json();
            const { road, suburb, city, town, village } = data.address;
            const street = road || suburb || "";
            const cityStr = city || town || village || "";
            locInput.value = (street && cityStr) ? `${street}، ${cityStr}` : street || cityStr || "موقعك الحالي";
        } catch {
            locInput.value = "تم تحديد الموقع بنجاح";
        }

        locInput.readOnly = true;
        locInput.parentElement.classList.add("loc-input-success");
        btn.innerHTML = "<i class='bx bx-x'></i>";
        btn.style.background = "#333";
        btn.style.pointerEvents = "auto";
        btn.classList.remove("loc-pulse-anim");
        btn.classList.add("loc-btn-reset");

    }, err => {
        console.error(err);
        btn.innerHTML = "<i class='bx bx-map-pin'></i>";
        btn.style.pointerEvents = "auto";
        btn.classList.remove("loc-pulse-anim");
        showStatusToast("تنبيه", "يرجى تفعيل الـ GPS والسماح بالوصول للموقع", "error");
    });
}

function resetLocation() {
    const btn = document.getElementById("locationBtn");
    const locInput = document.getElementById("custLoc");

    locInput.value = "";
    locInput.placeholder = "العنوان أو حدد موقعك";
    locInput.readOnly = false;
    locInput.removeAttribute("data-location-url");
    locInput.parentElement.classList.remove("loc-input-success");

    btn.innerHTML = "<i class='bx bx-map-pin'></i>";
    btn.style.background = "#b7410e";
    btn.classList.remove("loc-btn-reset");
}
