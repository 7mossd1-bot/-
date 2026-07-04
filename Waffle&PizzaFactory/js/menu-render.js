function checkStoreStatus() {
    const paused = (typeof STORE_PAUSED !== "undefined") ? STORE_PAUSED : false;

    const banner = document.getElementById("orders-paused-banner");
    const menuGrid = document.getElementById("menuGrid");
    const catGroup = document.getElementById("catGroup");
    const searchBar = document.querySelector(".search-bar");

    if (paused) {
        if (banner) banner.style.display = "flex";
        if (menuGrid) menuGrid.style.display = "none";
        if (catGroup) catGroup.style.display = "none";
        if (searchBar) searchBar.style.display = "none";
    } else {
        if (banner) banner.style.display = "none";
        if (menuGrid) menuGrid.style.display = "grid";
        if (catGroup) catGroup.style.display = "flex";
        if (searchBar) searchBar.style.display = "flex";
    }
}

function checkStatus() {
    const el = document.getElementById("shopStatus");
    if (!el) return;
    el.innerHTML = isShopOpen()
        ? `<i class='bx bxs-circle status-open'></i> مفتوح الآن`
        : `<i class='bx bxs-circle status-closed'></i> مغلق حالياً`;
}

function initLazyImages() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const img = entry.target;
            const tmp = new Image();
            tmp.onload = () => { img.src = img.dataset.src; img.classList.add("loaded"); };
            tmp.onerror = () => img.classList.add("loaded");
            tmp.src = img.dataset.src;
            observer.unobserve(img);
        });
    }, { rootMargin: "100px" });

    document.querySelectorAll(".product-img-fade").forEach(img => observer.observe(img));
}

function renderMenu(data = PRODUCTS) {
    const grid = document.getElementById("menuGrid");
    const sorted = [...data].sort((a, b) => (a.isHidden ? 1 : 0) - (b.isHidden ? 1 : 0));

    grid.innerHTML = sorted.map(p => {
        const offerSize = p.sizes.find(s => s.oldPrice);
        const defaultSz = offerSize || p.sizes[0];
        const showBadge = defaultSz.oldPrice ? "flex" : "none";
        const cardClass = `product-card animate__animated animate__fadeInUp${p.isHidden ? " card-unavailable" : ""}`;

        const hiddenOverlay = p.isHidden ? `
            <div class="unavailable-overlay">
                <i class='bx bx-block'></i>
                <span>غير متاح حالياً</span>
            </div>` : "";

        const sizeOptions = p.sizes.map(s => `
            <option value="${s.name}" ${s.name === defaultSz.name ? "selected" : ""}>
                ${s.name} - ${s.price}ج
            </option>`).join("");

        const sizesJson = JSON.stringify(p.sizes).replace(/"/g, "&quot;");

        return `
            <div class="${cardClass}" id="prod-${p.id}">
                ${hiddenOverlay}
                ${p.isNew ? '<span class="badge badge-new">جديد</span>' : ""}
                ${p.isHot ? '<span class="badge badge-hot">الأكثر مبيعاً</span>' : ""}

                <div class="badge-offer-edge" id="badge-offer-${p.id}" style="display:${showBadge}">
                    عرض <i class="bx bxs-offer"></i>
                </div>

                <div class="product-img">
                    <img data-src="${p.img}"
                         src="assets/img/logo.png"
                         class="product-img-fade"
                         data-fallback="assets/img/logo.png">
                    <div class="share-btn-action"
                         onclick="event.stopPropagation(); shareProduct('${p.name}', '${p.id}')">
                        <i class='bx bx-share-alt'></i>
                    </div>
                </div>

                <div class="product-details">
                    <h3>${p.name}</h3>
                    <p>${p.desc}</p>

                    <div class="price-section">
                        <div class="discount-info" id="discount-${p.id}">
                            ${defaultSz.oldPrice ? `
                                <span class="old-price-red">بدلاً من ${defaultSz.oldPrice}ج</span>
                                <span class="save-badge">وفر ${defaultSz.oldPrice - defaultSz.price}ج</span>
                            ` : ""}
                        </div>
                        <div class="price-row" style="display:flex; align-items:center; gap:5px;">
                            <select class="size-select" id="size-${p.id}"
                                    onchange="updateDiscountInfo(${p.id}, this, ${sizesJson})">
                                ${sizeOptions}
                            </select>
                            <button class="add-btn" onclick="addToCart(${p.id})" ${p.isHidden ? "disabled" : ""}>
                                <i class='bx bx-cart-add'></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;
    }).join("");

    initLazyImages();
    checkStoreStatus();
}

function updateDiscountInfo(id, select, sizes) {
    const size = sizes.find(s => s.name === select.value);
    const infoDiv = document.getElementById(`discount-${id}`);
    const badgeOffer = document.getElementById(`badge-offer-${id}`);

    if (size?.oldPrice) {
        infoDiv.innerHTML = `
            <span class="old-price-red">بدلاً من ${size.oldPrice}ج</span>
            <span class="save-badge">وفر ${size.oldPrice - size.price}ج</span>`;
        if (badgeOffer) badgeOffer.style.display = "flex";
    } else {
        const offerNames = sizes.filter(s => s.oldPrice).map(s => s.name);
        if (offerNames.length) {
            showStatusToast("ملحوظة", `العرض متاح على مقاس (${offerNames.join(" و ")}) فقط`, "error");
        }
        infoDiv.innerHTML = "";
        if (badgeOffer) badgeOffer.style.display = "none";
    }
}

function filterProducts() {
    const term = document.getElementById("searchInput").value.toLowerCase();
    renderMenu(PRODUCTS.filter(p => p.name.toLowerCase().includes(term)));
}

function changeCat(cat, btn) {
    document.querySelectorAll(".categories button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const filters = {
        all: () => PRODUCTS,
        new: () => PRODUCTS.filter(p => p.isNew),
        bestseller: () => PRODUCTS.filter(p => p.isBestSeller),
        hot: () => PRODUCTS.filter(p => p.isHot),
        offer: () => PRODUCTS.filter(p => p.isOffer),
    };
    renderMenu((filters[cat] || (() => PRODUCTS.filter(p => p.cat === cat)))());
}
