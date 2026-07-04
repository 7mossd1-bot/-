async function loadProducts() {
    const res = await githubGetFileWithCacheBust(filePath);
    const data = await res.json();
    const jsCode = await decodeGithubFileContent(data.content);

    let STORE_PAUSED_LOADED = false;
    try {
        eval(jsCode.replace(/^(const\s+)?STORE_PAUSED\s*=/m, "STORE_PAUSED_LOADED ="));
    } catch (e) {}
    localStorage.setItem("store_orders_paused", STORE_PAUSED_LOADED.toString());

    eval(jsCode.replace(/^(const\s+)?PRODUCTS\s*=/m, "PRODUCTS ="));
    updatePauseBtn();
}

const PLACEHOLDER_IMG = "https://via.placeholder.com/300/f4f3f0/c0430e?text=+";

// بيرجع الصورة فوراً (sync) لو كانت محفوظة بالفعل في كاش الذاكرة من قبل
// وإلا بيرجع placeholder مؤقت لحد ما hydrateProductImage تجيبها من GitHub API
function getProductImgUrl(p) {
    if (!p.img) return PLACEHOLDER_IMG;
    if (!p.img.startsWith("../")) return p.img;
    const repoPath = p.img.replace("../", "");
    const cached = getCachedImageUrl(repoPath);
    return cached || PLACEHOLDER_IMG;
}

// بعد ما الـ <img> يتعرض في الصفحة، بيجيب الصورة الحقيقية من GitHub API بالتوكن ويحدث الـ src
// (مفيش تأثير لو كانت متحدثة already من getProductImgUrl، الدالة بترجع فوراً من الكاش)
async function hydrateProductImage(imgElId, imgPath) {
    if (!imgPath || !imgPath.startsWith("../")) return;
    const repoPath = imgPath.replace("../", "");
    const dataUrl = await fetchImageAsDataUrl(repoPath);
    const el = document.getElementById(imgElId);
    if (el && dataUrl && el.src !== dataUrl) el.src = dataUrl;
}

function getProductMinPrice(p) {
    const sizes = (p.sizes || []).filter(s => s.price !== undefined && s.price !== "" && !isNaN(Number(s.price)));
    if (!sizes.length) return null;
    return Math.min(...sizes.map(s => Number(s.price)));
}

function getCatLabel(catValue) {
    if (!catValue) return "بدون قسم";
    const c = MENU_CATEGORIES.find(c => c.value === catValue);
    return c ? `${c.icon || ""} ${c.label}` : catValue;
}

function renderTable(list = PRODUCTS) {
    document.getElementById("total-count").textContent = PRODUCTS.length;
    document.getElementById("hot-count").textContent = PRODUCTS.filter(p => p.isHot).length;
    document.getElementById("offer-count").textContent = PRODUCTS.filter(p => p.isOffer).length;
    document.getElementById("hidden-count").textContent = PRODUCTS.filter(p => p.isHidden).length;

    const grid = document.getElementById("productsGrid");
    grid.innerHTML = "";

    if (list.length === 0) {
        if (PRODUCTS.length === 0) {
            grid.innerHTML = `<div class="empty-state">
                <i class='bx bx-food-menu'></i>
                <p>لسه مفيش أي منتج في المنيو</p>
                <button class="btn btn-primary" style="margin-top:14px" onclick="addProduct()"><i class='bx bx-plus'></i> أضف أول منتج</button>
            </div>`;
        } else {
            grid.innerHTML = `<div class="empty-state">
                <i class='bx bx-search-alt'></i>
                <p>لا توجد نتائج تطابق البحث أو الفلتر</p>
                <button class="btn btn-ghost" style="margin-top:14px" onclick="clearProductFilters()"><i class='bx bx-x'></i> مسح الفلاتر</button>
            </div>`;
        }
        buildChips();
        return;
    }

    grid.innerHTML = list.map(p => {
        const pIdx = PRODUCTS.findIndex(o => o.id === p.id);
        const minPrice = getProductMinPrice(p);

        const badges = `
            ${p.isHot ? `<span class="pcard-badge hot"><i class="fas fa-fire"></i> الأكثر مبيعاً</span>` : ""}
            ${p.isOffer ? `<span class="pcard-badge offer"><i class="fas fa-tag"></i> عرض</span>` : ""}
            ${p.isNew ? `<span class="pcard-badge new"><i class="fas fa-star"></i> جديد</span>` : ""}
        `;

        return `
        <div class="product-card ${p.isHidden ? "is-unavailable" : ""}" id="card-${pIdx}">
            <div class="pcard-media">
                <img src="${getProductImgUrl(p)}" id="prev-${pIdx}" alt="${p.name || ""}"
                     onerror="this.onerror=null;this.src='https://via.placeholder.com/300/f4f3f0/c0430e?text=+';">
                <div class="pcard-badges">${badges}</div>
                ${p.isHidden ? `<div class="pcard-unavail-stamp">غير متوفر</div>` : ""}
            </div>
            <div class="pcard-body">
                <div class="pcard-name">${p.name || "بدون اسم"}</div>
                <div class="pcard-cat">${getCatLabel(p.cat)}</div>
                <div class="pcard-price-row">
                    <div class="pcard-price">${minPrice !== null ? `${minPrice} ج.م <small>يبدأ من</small>` : "<small>لا يوجد سعر</small>"}</div>
                    <div class="pcard-availability-pill ${p.isHidden ? "unavailable" : "available"}">${p.isHidden ? "غير متوفر" : "متوفر"}</div>
                </div>
            </div>
            <div class="pcard-footer">
                <button class="btn-edit-card" onclick="openProductModal(${pIdx})"><i class='bx bx-edit-alt'></i> تعديل</button>
                <button class="btn-del-card" onclick="deleteProduct(${pIdx})" title="حذف"><i class='bx bx-trash'></i></button>
            </div>
        </div>`;
    }).join("");

    list.forEach(p => {
        const pIdx = PRODUCTS.findIndex(o => o.id === p.id);
        hydrateProductImage(`prev-${pIdx}`, p.img);
    });

    buildChips();
}

function buildChips() {
    const sel = document.getElementById("categoryFilter");
    const row = document.getElementById("chipsRow");
    const cur = sel.value || "all";
    sel.innerHTML = "";
    MENU_CATEGORIES.forEach(c => {
        const o = document.createElement("option");
        o.value = c.value; o.textContent = `${c.icon || ""} ${c.label}`;
        sel.appendChild(o);
    });
    sel.value = cur;
    row.innerHTML = MENU_CATEGORIES.map(c =>
        `<div class="chip ${c.value === cur ? "active" : ""}" data-val="${c.value}" onclick="applyChip('${c.value}',this)">
            ${c.icon || ""} ${c.label}
         </div>`
    ).join("");
}

function onSelectChange() {
    const val = document.getElementById("categoryFilter").value;
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.val === val));
    handleFilters();
}

function applyChip(val, el) {
    document.getElementById("categoryFilter").value = val;
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    el.classList.add("active");
    handleFilters();
    el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
}

function clearProductFilters() {
    document.getElementById("searchInput").value = "";
    document.getElementById("categoryFilter").value = "all";
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.val === "all"));
    handleFilters();
}

function handleFilters() {
    const q = document.getElementById("searchInput").value.toLowerCase();
    const cat = document.getElementById("categoryFilter").value;
    const out = PRODUCTS.filter(p => {
        const ms = p.name.toLowerCase().includes(q) || (p.desc || "").toLowerCase().includes(q);
        let mc = cat === "all" || cat === ""
            ? true
            : cat === "isHot" || cat === "hot" ? !!p.isHot
            : cat === "isOffer" || cat === "offer" ? !!p.isOffer
            : cat === "isNew" || cat === "new" ? !!p.isNew
            : cat === "isHidden" || cat === "hidden" ? !!p.isHidden
            : p.cat === cat;
        return ms && mc;
    });
    renderTable(out);
}

function toggleOfferRow(pIdx, v) { PRODUCTS[pIdx].isOffer = v; renderProductModal(pIdx); }

function toggleHidden(pIdx, v) {
    PRODUCTS[pIdx].isHidden = v;
    renderProductModal(pIdx);
    showToast(
        v ? `تم تحديد "${PRODUCTS[pIdx].name}" كغير متوفر` : `تم تحديد "${PRODUCTS[pIdx].name}" كمتوفر`,
        v ? "warning" : "success"
    );
}

function updateSize(pIdx, sIdx, key, val) {
    if (key === "name") PRODUCTS[pIdx].sizes[sIdx][key] = val;
    else PRODUCTS[pIdx].sizes[sIdx][key] = val ? Number(val) : undefined;
}

function addSize(pIdx) {
    if (!PRODUCTS[pIdx].sizes) PRODUCTS[pIdx].sizes = [];
    PRODUCTS[pIdx].sizes.push({ name: "", price: 0 });
    renderProductModal(pIdx);
}

function removeSize(pIdx, sIdx) {
    PRODUCTS[pIdx].sizes.splice(sIdx, 1);
    renderProductModal(pIdx);
}

let _addingNewProduct = false;

function addProduct() {
    PRODUCTS.unshift({ id: Date.now(), name: "", cat: "", desc: "", img: "", isOffer: false, isHidden: false, sizes: [{ name: "عادي", price: 0 }], allowedAddons: [] });
    _addingNewProduct = true;
    renderTable();
    window.scrollTo({ top: 0, behavior: "smooth" });
    openProductModal(0);
}

async function deleteProduct(idx) {
    const p = PRODUCTS[idx];
    if (!confirm(`حذف "${p.name || "هذا الصنف"}" نهائياً؟`)) return;

    if (p.img && p.img.startsWith("../images/")) {
        const imgPath = p.img.replace("../", "");
        await githubDeleteIfExists(imgPath, `Delete: ${p.name}`);
    }

    PRODUCTS.splice(idx, 1);
    renderTable();
    closeProductModal();
    showToast("تم الحذف — اضغط حفظ لاعتماده", "warning");
}

function openProductModal(pIdx) {
    editingProductIdx = pIdx;
    renderProductModal(pIdx);
    document.getElementById("productModal").classList.add("open");
    document.body.style.overflow = "hidden";
}

function closeProductModal() {
    document.getElementById("productModal").classList.remove("open");
    document.body.style.overflow = "";

    if (_addingNewProduct && editingProductIdx !== null) {
        const p = PRODUCTS[editingProductIdx];
        if (p && !p.name.trim()) {
            PRODUCTS.splice(editingProductIdx, 1);
        }
        _addingNewProduct = false;
    }

    if (editingProductIdx !== null) handleFilters();
    editingProductIdx = null;
}

document.addEventListener("click", function (e) {
    if (e.target.id === "productModal") closeProductModal();
});

function renderProductModal(pIdx) {
    const p = PRODUCTS[pIdx];
    if (!p) return;
    document.getElementById("pmodalTitle").textContent = p.name ? `تعديل "${p.name}"` : "وجبة جديدة";

    const catOptions = MENU_CATEGORIES
        .filter(c => !["all", "isOffer", "isHot", "isNew", "isHidden"].includes(c.value))
        .map(c => `<option value="${c.value}" ${p.cat === c.value ? "selected" : ""}>${c.icon || ""} ${c.label}</option>`)
        .join("");

    const sizesHtml = (p.sizes || []).map((s, sIdx) => `
        <div class="size-row">
            <input class="size-input name" type="text" placeholder="حجم" value="${s.name || ""}" oninput="updateSize(${pIdx},${sIdx},'name',this.value)">
            <span class="size-divider">•</span>
            <input class="size-input price" type="number" placeholder="سعر" value="${s.price || ""}" oninput="updateSize(${pIdx},${sIdx},'price',this.value)">
            ${p.isOffer ? `<span class="size-divider">قبل:</span><input class="size-input old-price" type="number" placeholder="قبل" value="${s.oldPrice || ""}" oninput="updateSize(${pIdx},${sIdx},'oldPrice',this.value)">` : ""}
            <button class="btn-del-size" onclick="removeSize(${pIdx},${sIdx})" title="حذف"><i class='bx bx-x'></i></button>
        </div>`).join("");

    document.getElementById("pmodalBody").innerHTML = `
        <div>
            <label class="field-label">اسم الوجبة</label>
            <input class="field-input" type="text" value="${p.name || ""}" placeholder="اسم الوجبة" oninput="PRODUCTS[${pIdx}].name=this.value">
        </div>

        <div>
            <label class="field-label">وصف مختصر</label>
            <textarea class="field-textarea" placeholder="وصف مختصر للوجبة..." oninput="PRODUCTS[${pIdx}].desc=this.value">${p.desc || ""}</textarea>
        </div>

        <div class="field-row">
            <div>
                <label class="field-label">القسم</label>
                <select class="field-select" onchange="PRODUCTS[${pIdx}].cat=this.value">
                    <option value="">اختر القسم</option>
                    ${catOptions}
                </select>
            </div>
        </div>

        <div>
            <label class="field-label">صورة الوجبة</label>
            <div class="pmodal-img-section">
                <div class="pmodal-img-wrap">
                    <img src="${getProductImgUrl(p)}" id="modal-prev-${pIdx}" alt=""
                         onerror="this.onerror=null;this.src='https://via.placeholder.com/300/f4f3f0/c0430e?text=+';">
                    <label class="pmodal-img-upload" title="تغيير الصورة">
                        <i class='bx bxs-camera'></i>
                        <input type="file" hidden accept="image/*" onchange="uploadImage(this,${pIdx})">
                    </label>
                </div>
                <div style="font-size:12px;color:var(--text-3);">دوس على أيقونة الكاميرا لتغيير الصورة</div>
            </div>
        </div>

        <div>
            <div class="modal-section-title"><i class='bx bx-toggle-right'></i> الخصائص</div>
            <div class="toggles-grid">
                <label class="toggle-row" style="cursor:pointer;">
                    <div class="toggle-label">أكثر مبيعاً <i class="fas fa-fire" style="color:#e67e22;"></i></div>
                    <input type="checkbox" class="sw" ${p.isHot ? "checked" : ""} onchange="PRODUCTS[${pIdx}].isHot=this.checked">
                </label>
                <label class="toggle-row" style="cursor:pointer;">
                    <div class="toggle-label">عرض <i class="fas fa-tag" style="color:#27ae60;"></i></div>
                    <input type="checkbox" class="sw" ${p.isOffer ? "checked" : ""} onchange="toggleOfferRow(${pIdx},this.checked)">
                </label>
                <label class="toggle-row" style="cursor:pointer;">
                    <div class="toggle-label">جديد <i class="fas fa-star" style="color:#f1c40f;"></i></div>
                    <input type="checkbox" class="sw" ${p.isNew ? "checked" : ""} onchange="PRODUCTS[${pIdx}].isNew=this.checked">
                </label>
                <label class="toggle-row" style="cursor:pointer;">
                    <div class="toggle-label" style="color:${p.isHidden ? "var(--bad)" : "var(--good)"}">
                        <span>${p.isHidden ? "غير متوفر" : "متوفر"}</span>
                    </div>
                    <input type="checkbox" class="sw sw-gray" ${p.isHidden ? "checked" : ""} onchange="toggleHidden(${pIdx}, this.checked)">
                </label>
            </div>
        </div>

        <div>
            <div class="modal-section-title"><i class='bx bx-purchase-tag'></i> الأحجام والأسعار</div>
            <div class="sizes-list" id="sizes-${pIdx}">${sizesHtml}</div>
            <button class="btn-add-size" style="margin-top:8px;" onclick="addSize(${pIdx})"><i class='bx bx-plus'></i> إضافة حجم</button>
        </div>

        <div>
            <div class="modal-section-title"><i class='bx bx-add-to-queue'></i> الإضافات المتاحة</div>
            ${buildAddonPicker(pIdx)}
        </div>
    `;

    hydrateProductImage(`modal-prev-${pIdx}`, p.img);
}

function buildAddonPicker(pIdx) {
    if (!ADDONS.length) {
        return `<div class="prod-addons-empty">لا توجد إضافات بعد — أضفها من تاب "الإضافات"</div>`;
    }
    if (!Array.isArray(PRODUCTS[pIdx].allowedAddons)) PRODUCTS[pIdx].allowedAddons = [];
    const allowed = PRODUCTS[pIdx].allowedAddons;
    const chips = ADDONS.map(a => {
        const checked = allowed.includes(a.id);
        return `
            <label class="addon-pick-chip${checked ? " checked" : ""}" onclick="event.stopPropagation()">
                <input type="checkbox" ${checked ? "checked" : ""} onchange="toggleProductAddon(${pIdx}, ${a.id}, this.checked, this)">
                <span>${a.name}</span>
                <span class="achip-price">+${a.price}ج</span>
            </label>`;
    }).join("");
    return `<div class="addon-chip-list">${chips}</div>`;
}

function toggleProductAddon(pIdx, addonId, isChecked, inputEl) {
    if (!Array.isArray(PRODUCTS[pIdx].allowedAddons)) PRODUCTS[pIdx].allowedAddons = [];
    const arr = PRODUCTS[pIdx].allowedAddons;
    const i = arr.indexOf(addonId);
    if (isChecked && i === -1) arr.push(addonId);
    else if (!isChecked && i !== -1) arr.splice(i, 1);

    const chip = inputEl.closest(".addon-pick-chip");
    if (chip) chip.classList.toggle("checked", isChecked);
}

async function saveToGitHub() {
    const sb = document.getElementById("status-bar");
    sb.className = "syncing"; sb.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> طلب كود الأمان...";
    const sent = await sendTelegramPin();
    if (sent) {
        pendingSaveType = "products";
        sb.innerHTML = "<i class='bx bx-time'></i> بانتظار رمز التأكيد...";
        openOtp();
    } else {
        alert("فشل إرسال الكود");
    }
}

async function executeActualSave() {
    toggleLoader(true);
    const sb = document.getElementById("status-bar");
    sb.className = "syncing"; sb.innerHTML = "<i class='bx bx-cloud-upload'></i> جاري المزامنة...";
    const isPaused = localStorage.getItem("store_orders_paused") === "true";
    try {
        const getR = await githubGetFile(filePath);
        const fd = await getR.json();
        const jsCode = `STORE_PAUSED = ${isPaused};\n\nPRODUCTS = ${JSON.stringify(PRODUCTS, null, 2)};`;
        const pR = await githubPutFile(filePath, jsCode, isPaused ? "Pause + Update" : "Resume + Update", fd.sha);
        if (pR.ok) {
            showToast("تم تحديث المنيو بنجاح ✅", "success");
            sb.className = ""; sb.innerHTML = "<i class='bx bx-check-circle'></i> تم التحديث";
        }
    } catch (e) {
        showToast("خطأ في المزامنة", "error");
    } finally {
        toggleLoader(false);
    }
}