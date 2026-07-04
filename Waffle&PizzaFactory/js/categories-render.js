if (typeof MENU_CATEGORIES === "undefined") {
    var MENU_CATEGORIES = [];
}

function renderCategoryIcon(icon) {
    if (!icon) return "";
    const isBoxicon = /^bxs?-|^bxl-/.test(icon);
    return isBoxicon ? `<i class="bx ${icon}"></i>` : icon;
}

function renderCategories() {
    const group = document.getElementById("catGroup");
    if (!group) return;
    if (!MENU_CATEGORIES.length) { console.warn("MENU_CATEGORIES is empty!"); return; }

    group.innerHTML = MENU_CATEGORIES.map((cat, i) => `
        <button class="${i === 0 ? "active" : ""}" data-cat="${cat.value}"
                onclick="changeCat('${cat.value}', this)">
            <span class="cat-share-badge"
                  onclick="event.stopPropagation(); shareCat('${cat.value}', '${cat.label}')">
                <i class='bx bx-share-alt'></i>
            </span>
            ${cat.label} ${renderCategoryIcon(cat.icon)}
        </button>
    `).join("");
}

async function loadCategories() {
    await new Promise(r => setTimeout(r, 50));
    renderCategories();
}