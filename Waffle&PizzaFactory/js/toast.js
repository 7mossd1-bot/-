function fireToast(title, msg, borderColor, imgSrc, duration = 2500) {
    const toast = document.getElementById("toast");
    const toastImg = document.getElementById("toastImg");
    const toastMsg = document.getElementById("toastMsg");
    const toastTitle = document.getElementById("toastTitle");

    toastImg.src = imgSrc || "assets/img/logo.png";
    toastTitle.innerText = title;
    toastMsg.innerText = msg;
    toast.style.borderRightColor = borderColor;
    toast.style.display = "flex";
    toast.classList.remove("animate__fadeOutUp");
    toast.classList.add("animate__fadeInDown");

    setTimeout(() => {
        toast.classList.replace("animate__fadeInDown", "animate__fadeOutUp");
        setTimeout(() => (toast.style.display = "none"), 500);
    }, duration);
}

function showProductToast(product, type = "success") {
    const title = type === "success" ? "تمت الإضافة بنجاح!" : "تم الحذف من السلة";
    const color = type === "success" ? "#2ecc71" : "#e74c3c";
    fireToast(title, product.name, color, product.img || "assets/img/logo.png");
}

function showStatusToast(title, message, type = "success") {
    const colors = { success: "#2ecc71", error: "#e74c3c" };
    fireToast(title, message, colors[type] || "#2ecc71", "assets/img/logo.png", 4000);
}
