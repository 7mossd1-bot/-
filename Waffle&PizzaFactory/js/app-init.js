document.addEventListener("DOMContentLoaded", () => {
    applySettingsToSite();

    const savedTheme = localStorage.getItem("selected-theme") || "light";
    document.body.setAttribute("data-theme", savedTheme);
    applyThemeIcon(savedTheme);

    loadCart();

    checkStatus();
    renderMenu();
    updateCartUI();
    checkStoreStatus();

    initProfiles();
    initAddressBook();

    loadCategories().then(() => {
        const params = new URLSearchParams(location.search);
        const encoded = params.get("cat");
        if (!encoded) return;

        const catValue = decodeCat(encoded);
        if (!catValue) return;

        setTimeout(() => {
            const btn = document.querySelector(`.categories button[data-cat="${catValue}"]`);
            if (!btn) return;
            changeCat(catValue, btn);
            btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
            showStatusToast("أهلاً👋", `إنت دلوقتي في قسم ${btn.innerText.trim()}`, "info");
            history.replaceState({}, "", location.pathname);
        }, 300);
    });

    initBlurEffect();
});

setInterval(checkStatus, 60000);

document.querySelector(".copy-text").innerHTML =
    `&copy; ${new Date().getFullYear()} <b>Waffle & Pizza Factory</b>. All Rights Reserved.`;
