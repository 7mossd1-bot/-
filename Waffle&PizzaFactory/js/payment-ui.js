function togglePayUI(mode) {
    const panel = document.getElementById("digitalPayInfo");
    const addr = document.getElementById("payAddress");
    const hiddenInput = document.getElementById("hiddenNum");
    const stepsList = document.getElementById("stepsList");
    if (!panel) return;

    if (mode !== "digital") { panel.style.display = "none"; return; }

    panel.style.display = "block";
    const method = document.querySelector('input[name="payMethod"]:checked')?.value || "";
    stepsList.innerHTML = "";

    const paymentInfo = getSettingsSafe().payment || {};

    if (method === "إنستا باي") {
        const target = paymentInfo.instapayId || "yourname@instapay";
        const instapayName = paymentInfo.instapayName || "";
        const instapayLink = paymentInfo.instapayLink || "";
        addr.innerText = hiddenInput.value = target;

        const nameLine = instapayName
            ? `<li>اسم صاحب الحساب: <strong>${instapayName}</strong></li>` : "";

        const linkBtn = instapayLink
            ? `<li style="list-style-type: none;">
                   <a href="${instapayLink}" target="_blank" rel="noopener"
                      style="display:inline-flex; align-items:center; gap:6px;
                             background:#b7410e; color:#fff; text-decoration:none;
                             padding:6px 14px; border-radius:8px; font-size:12px; font-weight:700;
                             margin-top:4px;">
                        ضغط هنا للتحويل<img src="/Waffle&PizzaFactory/assets/img/IPN.svg" style="width: 14px; height: 14px; vertical-align: middle;">
                   </a>
               </li>` : "";

        stepsList.innerHTML = `
            ${linkBtn}
            <li style="list-style-type: none;"> او </li>
            <ol start="1" style="list-style-type: decimal; padding-right: 20px;">
                <li>انسخ العنوان أعلاه</li>
                <li>افتح تطبيق InstaPay</li>
                <li>اختر "إرسال نقود" ثم "عنوان دفع"</li>
                ${nameLine}
                <li>أتمم التحويل</li>
                <li>ارفع لقطة الشاشة للتأكيد</li>
            </ol>`;

    } else if (method === "محفظة") {
        const target = paymentInfo.walletNumber || "01552935600";
        const walletNameLine = paymentInfo.walletName
            ? `<li>اسم صاحب المحفظة: <strong>${paymentInfo.walletName}</strong></li>` : "";

        const walletIcons = `
            <span style="display: inline-flex; align-items: center; gap: 3px; vertical-align: middle; margin-right: 4px;">
                <img src="assets/img/vf.png" width="12" height="12" style="display: block; object-fit: contain; transform: rotate(-15deg);">
                <img src="assets/img/orang.png" width="12" height="12" style="display: block; object-fit: contain; transform: rotate(-15deg);">
                <img src="assets/img/etisalat.svg" width="12" height="12" style="display: block; object-fit: contain; transform: rotate(-15deg);">
                <img src="assets/img/we.png" width="12" height="12" style="display: block; object-fit: contain; transform: rotate(-15deg);">
            </span>`;
        addr.innerText = hiddenInput.value = target;

        stepsList.innerHTML = `
            <li>انسخ الرقم أعلاه</li>
            <li>
                افتح تطبيق المحفظة
                ${walletIcons}
            </li>
            <li>اختر تحويل أموال</li>
            <li>تأكد من الرقم <strong>${target}</strong></li>
            ${walletNameLine}
            <li>أتمم التحويل</li>
            <li>ارفع صورة التحويل هنا</li>`;
    }
}

function copyNumber() {
    const input = document.getElementById("hiddenNum");
    input.select();
    input.setSelectionRange(0, 99999);
    try {
        document.execCommand("copy");
        const btn = document.querySelector(".copy-btn");
        btn.innerHTML = "<i class='bx bx-check'></i> تم النسخ";
        btn.classList.add("copy-success");
        setTimeout(() => { btn.innerHTML = "<i class='bx bx-copy'></i> نسخ"; btn.classList.remove("copy-success"); }, 2000);
    } catch {
        alert("برجاء نسخ الرقم يدوياً");
    }
}
