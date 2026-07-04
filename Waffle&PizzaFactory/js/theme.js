function applyThemeIcon(theme) {
    const icon = document.querySelector("#themeBtn i");
    if (!icon) return;
    theme === "dark"
        ? icon.classList.replace("bx-moon", "bx-sun")
        : icon.classList.replace("bx-sun", "bx-moon");
}

function toggleTheme() {
    const body = document.body;
    const newTheme = body.getAttribute("data-theme") === "dark" ? "light" : "dark";
    body.setAttribute("data-theme", newTheme);
    localStorage.setItem("selected-theme", newTheme);
    applyThemeIcon(newTheme);
}
