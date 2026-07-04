const checkAuth = () => {
    if (sessionStorage.getItem("adminLoggedIn") !== "true") {
        alert("عذراً، يجب تسجيل الدخول أولاً.");
        window.location.href = "../../../login/login.html";
    }
};
checkAuth();

document.addEventListener("DOMContentLoaded", () => {
    if (sessionStorage.getItem("adminLoggedIn") === "true") {
        document.body.style.display = "block";
    }
});
