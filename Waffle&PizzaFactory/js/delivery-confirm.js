const scriptUrl = "https://script.google.com/macros/s/AKfycbyzHNu8Uq8kuyWSCCK6NVHiqy8__Pgm56OVJX1dywlHY2575Nb_5MDr60l_Q_76hq20tQ/exec";

function showAlert(msg, type) {
    const alertBox = document.getElementById("customAlert");
    const alertMsg = document.getElementById("alertMsg");
    const alertIcon = document.getElementById("alertIcon");

    alertMsg.innerText = msg;
    alertBox.style.backgroundColor = type === "success" ? "#27ae60" : "#e74c3c";
    alertIcon.className = type === "success" ? "bx bxs-check-circle" : "bx bxs-error-circle";

    alertBox.style.top = "20px";
    setTimeout(() => { alertBox.style.top = "-100px"; }, 3000);
}

function checkCode() {
    const btn = document.getElementById("btnCheck");
    const code = document.getElementById("cCode").value.trim();

    if (code.length !== 6) {
        showAlert("يرجى إدخال 6 أرقام بشكل صحيح", "error");
        return;
    }

    btn.innerHTML = `<span>جاري التحقق...</span> <i class='bx bx-loader-alt bx-spin'></i>`;
    btn.disabled = true;

    fetch(`${scriptUrl}?action=check_code&code=${code}`)
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                document.getElementById("orderNumDisplay").innerText = "#" + data.orderNum;
                document.getElementById("confirmBox").style.display = "block";
                btn.style.display = "none";
                showAlert("تم العثور على الطلب بنجاح", "success");
            } else {
                showAlert("الكود غير صحيح أو تم استخدامه مسبقاً", "error");
                btn.innerHTML = `<span>التحقق من الكود</span> <i class='bx bx-search-alt-2'></i>`;
                btn.disabled = false;
            }
        })
        .catch(() => {
            showAlert("خطأ في الاتصال بالخادم", "error");
            btn.disabled = false;
            btn.innerHTML = `<span>التحقق من الكود</span> <i class='bx bx-search-alt-2'></i>`;
        });
}

function finalUpdate() {
    const btn = document.getElementById("btnFinalConfirm");
    const code = document.getElementById("cCode").value.trim();

    btn.innerHTML = `<span>جاري الحفظ...</span> <i class='bx bx-loader-alt bx-spin'></i>`;
    btn.disabled = true;

    fetch(`${scriptUrl}?action=confirm_delivery&code=${code}`)
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                showAlert("تم تحديث حالة الطلب بنجاح", "success");
                setTimeout(() => { location.reload(); }, 2000);
            }
        })
        .catch(() => {
            showAlert("حدث خطأ أثناء التحديث", "error");
            btn.disabled = false;
        });
}
