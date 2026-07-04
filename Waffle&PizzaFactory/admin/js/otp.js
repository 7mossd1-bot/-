let generatedPin = "", pendingSaveType = "products";

async function sendTelegramPin() {
    generatedPin = Math.floor(100000 + Math.random() * 900000).toString();
    const msg = `<b>تحديث المنيو</b>\n\nالرمز:\n<code>${generatedPin}</code>`;
    try {
        await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage?chat_id=${TG_CHAT_ID}&text=${encodeURIComponent(msg)}&parse_mode=HTML`);
        return true;
    } catch (e) {
        return false;
    }
}

function openOtp() {
    document.getElementById("otpModal").classList.add("open");
    document.querySelectorAll(".otp-inputs input")[0].focus();
}

function closeOtp() {
    document.getElementById("otpModal").classList.remove("open");
    document.querySelectorAll(".otp-inputs input").forEach(i => i.value = "");
}

function moveNext(el) {
    if (el.value.length === 1 && el.nextElementSibling) el.nextElementSibling.focus();
}

document.querySelectorAll(".otp-inputs input").forEach((inp, i) => {
    inp.addEventListener("keydown", e => {
        if (e.key === "Backspace" && !inp.value && i > 0) {
            document.querySelectorAll(".otp-inputs input")[i - 1].focus();
        }
    });
});

document.querySelector(".otp-inputs").addEventListener("paste", e => {
    const d = e.clipboardData.getData("text").trim();
    if (d.length === 6 && !isNaN(d)) {
        document.querySelectorAll(".otp-inputs input").forEach((inp, i) => inp.value = d[i]);
        verifyPin();
    }
});

async function verifyPin() {
    let pin = "";
    document.querySelectorAll(".otp-inputs input").forEach(i => pin += i.value);

    if (pin === generatedPin) {
        closeOtp();
        if (pendingSaveType === "categories") await executeActualCatSave();
        else if (pendingSaveType === "addons") await executeActualAddonsSave();
        else if (pendingSaveType === "settings") await executeActualSettingsSave();
        else await executeActualSave();
    } else {
        document.getElementById("otpBox").classList.add("shake-anim");
        setTimeout(() => document.getElementById("otpBox").classList.remove("shake-anim"), 400);
    }
}
