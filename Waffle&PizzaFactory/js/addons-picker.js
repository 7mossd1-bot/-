let tempProductData = null;
let editIndex = null;
let modalQty = 1;
let modalSelectedAddons = {};

function updateModalQty(delta) {
    modalQty = Math.min(50, Math.max(1, modalQty + delta));
    document.getElementById("modalQtyDisplay").innerText = modalQty;
}

function getProductAllowedAddons(product) {
    if (!product || !Array.isArray(product.allowedAddons) || !product.allowedAddons.length) return [];
    const allList = Array.isArray(ADDONS) ? ADDONS : [];
    return allList.filter(a => product.allowedAddons.includes(a.id));
}

function toggleAddonsPanel() {
    const panel = document.getElementById("addonsPanel");
    const chevron = document.getElementById("addonsChevron");
    const isOpen = panel.style.display !== "none";
    panel.style.display = isOpen ? "none" : "block";
    chevron.style.transform = isOpen ? "rotate(0deg)" : "rotate(180deg)";
}

function updateAddonsBadge() {
    const badge = document.getElementById("addonsBadge");
    if (!badge) return;
    const count = Object.keys(modalSelectedAddons).length;
    if (count > 0) {
        badge.style.display = "inline-block";
        badge.innerText = count + " مختار";
    } else {
        badge.style.display = "none";
    }
}

function renderAddonsPicker(product) {
    const section = document.getElementById("addonsSection");
    const list = document.getElementById("addonsList");
    if (!section || !list) return;

    const available = getProductAllowedAddons(product);

    if (!available.length) {
        section.style.display = "none";
        list.innerHTML = "";
        return;
    }

    const panel = document.getElementById("addonsPanel");
    const chevron = document.getElementById("addonsChevron");
    if (panel && Object.keys(modalSelectedAddons).length === 0) {
        panel.style.display = "none";
        if (chevron) chevron.style.transform = "rotate(0deg)";
    }

    section.style.display = "block";
    list.innerHTML = `<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">` +
        available.map(a => {
            const isUnavailable = a.active === false;
            const qty = modalSelectedAddons[a.id] || 0;
            const active = qty > 0 && !isUnavailable;

            if (isUnavailable) {
                return `
                <div style="cursor:not-allowed; border-radius:12px; padding:10px 12px;
                            border:2px solid rgba(128,128,128,0.1);
                            background:var(--bg); opacity:0.45; position:relative; user-select:none;">
                    <div style="position:absolute;top:6px;left:6px;background:rgba(0,0,0,0.12);border-radius:6px;padding:1px 6px;font-size:10px;color:#888;">غير متاح</div>
                    <div style="font-size:13px; font-weight:700; color:var(--text); margin-bottom:3px; margin-top:4px;">${a.name}</div>
                    <div style="font-size:12px; color:#999; font-weight:600;">+${a.price} ج.م</div>
                </div>`;
            }

            return `
            <div id="addon-card-${a.id}"
                 onclick="toggleAddonCard(${a.id})"
                 style="cursor:pointer; border-radius:12px; padding:10px 12px;
                        border:2px solid ${active ? "#b7410e" : "rgba(128,128,128,0.15)"};
                        background:${active ? "#fff5f0" : "var(--bg)"};
                        transition:all 0.2s; position:relative; user-select:none;">
                ${active ? `<div style="position:absolute;top:6px;left:6px;width:18px;height:18px;background:#b7410e;border-radius:50%;display:flex;align-items:center;justify-content:center;">
                    <i class='bx bx-check' style="color:#fff;font-size:11px;"></i>
                </div>` : ""}
                <div style="font-size:13px; font-weight:700; color:${active ? "#b7410e" : "var(--text)"}; margin-bottom:3px;">${a.name}</div>
                <div style="font-size:12px; color:${active ? "#b7410e" : "#999"}; font-weight:600;">+${a.price} ج.م</div>
                ${active ? `
                <div onclick="event.stopPropagation()" style="display:flex; align-items:center; justify-content:center; gap:0; margin-top:8px; background:#fff; border-radius:8px; border:1px solid #f0d5cc; overflow:hidden;">
                    <button type="button" onclick="changeAddonQty(${a.id}, -1)"
                            style="border:none; background:none; padding:4px 10px; font-size:16px; cursor:pointer; color:#555; font-weight:bold; line-height:1;">-</button>
                    <span id="addon-qty-${a.id}" style="font-weight:800; font-size:14px; color:#b7410e; min-width:20px; text-align:center;">${qty}</span>
                    <button type="button" onclick="changeAddonQty(${a.id}, 1)"
                            style="border:none; background:none; padding:4px 10px; font-size:16px; cursor:pointer; color:#b7410e; font-weight:bold; line-height:1;">+</button>
                </div>` : ""}
            </div>`;
        }).join("") + `</div>`;

    updateAddonsBadge();
}

function toggleAddonCard(addonId) {
    const isActive = (modalSelectedAddons[addonId] || 0) > 0;
    if (isActive) {
        delete modalSelectedAddons[addonId];
    } else {
        modalSelectedAddons[addonId] = 1;
    }
    const product = tempProductData
        ? PRODUCTS.find(p => p.id === tempProductData.id)
        : (editIndex !== null && cart[editIndex] ? PRODUCTS.find(p => p.id === cart[editIndex].id) : null);

    const panel = document.getElementById("addonsPanel");
    if (panel) panel.style.display = "block";
    const chevron = document.getElementById("addonsChevron");
    if (chevron) chevron.style.transform = "rotate(180deg)";
    renderAddonsPicker(product || { allowedAddons: Object.keys(modalSelectedAddons).map(Number) });
}

function changeAddonQty(addonId, delta) {
    const current = modalSelectedAddons[addonId] || 1;
    const next = Math.min(20, Math.max(1, current + delta));
    modalSelectedAddons[addonId] = next;
    const qtyEl = document.getElementById(`addon-qty-${addonId}`);
    if (qtyEl) qtyEl.innerText = next;
}

function buildSelectedAddonsArray() {
    const allList = Array.isArray(ADDONS) ? ADDONS : [];
    return Object.keys(modalSelectedAddons).map(idStr => {
        const id = Number(idStr);
        const real = allList.find(a => a.id === id);
        if (!real || real.active === false) return null;
        return { id: real.id, name: real.name, price: real.price, qty: modalSelectedAddons[id] };
    }).filter(Boolean);
}

function addToCart(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p || p.isHidden) return;

    const sizeName = document.getElementById(`size-${id}`).value;
    const sizeData = p.sizes.find(s => s.name === sizeName);
    if (!sizeData) return;

    tempProductData = { ...p, price: sizeData.price, size: sizeName };
    editIndex = null;
    modalQty = 1;
    modalSelectedAddons = {};

    document.getElementById("noteModalProductName").innerText = `${p.name} (${sizeName})`;
    document.getElementById("noteInput").value = "";
    document.getElementById("modalQtyDisplay").innerText = 1;
    const deleteBtn = document.getElementById("deleteNoteBtn");
    if (deleteBtn) deleteBtn.style.display = "none";

    const qtyContainer = document.getElementById("modal-qty-container");
    if (qtyContainer) qtyContainer.style.display = "flex";

    renderAddonsPicker(p);

    document.getElementById("noteModal").style.display = "flex";
    document.getElementById("noteInput").dispatchEvent(new Event("input"));
}

function editItemNote(index) {
    if (index < 0 || index >= cart.length) return;
    editIndex = index;
    const item = cart[index];
    modalQty = item.qty;
    modalSelectedAddons = {};
    (item.addons || []).forEach(a => { modalSelectedAddons[a.id] = a.qty; });

    document.getElementById("noteModalProductName").innerText = `${item.name} (${item.size})`;
    document.getElementById("noteInput").value = item.note || "";
    document.getElementById("modalQtyDisplay").innerText = modalQty;

    const qtyContainer = document.getElementById("modal-qty-container");
    if (qtyContainer) qtyContainer.style.display = "none";
    const deleteBtn = document.getElementById("deleteNoteBtn");
    if (deleteBtn) deleteBtn.style.display = "block";

    const realProduct = PRODUCTS.find(p => p.id === item.id);
    renderAddonsPicker(realProduct || item);

    document.getElementById("noteModal").style.display = "flex";
    document.getElementById("noteInput").dispatchEvent(new Event("input"));
}

function finalizeAddToCart() {
    const note = document.getElementById("noteInput").value.trim();

    if (note.length > 200) {
        return showStatusToast("تنبيه", "الملحوظة طويلة جداً (الحد 200 حرف)", "error");
    }

    const selectedAddons = buildSelectedAddonsArray();

    if (editIndex !== null) {
        if (editIndex >= 0 && editIndex < cart.length) {
            cart[editIndex].note = note;
            cart[editIndex].addons = selectedAddons;
            consolidateCart();
        }
    } else {
        if (!tempProductData) return;

        const realProduct = PRODUCTS.find(p => p.id === tempProductData.id);
        if (!realProduct || realProduct.isHidden) return;
        const realSize = realProduct.sizes.find(s => s.name === tempProductData.size);
        if (!realSize) return;
        tempProductData.price = realSize.price;

        const sig = addonsSignature(selectedAddons);
        const exist = cart.find(i =>
            i.id === tempProductData.id &&
            i.size === tempProductData.size &&
            i.note === note &&
            addonsSignature(i.addons) === sig
        );
        if (exist) {
            exist.qty = Math.min(exist.qty + modalQty, 50);
        } else {
            cart.push({ ...tempProductData, qty: modalQty, note, addons: selectedAddons });
        }
        showProductToast(tempProductData, "success");
    }

    closeNoteModal();
    updateCartUI();
}

function removeNote() {
    if (editIndex !== null && editIndex >= 0 && editIndex < cart.length) {
        cart[editIndex].note = "";
        consolidateCart();
        closeNoteModal();
        updateCartUI();
    }
}

function closeNoteModal() {
    document.getElementById("noteModal").style.display = "none";
    editIndex = null;
    tempProductData = null;
    modalSelectedAddons = {};
}

document.getElementById("noteInput").addEventListener("input", function () {
    const btn = document.getElementById("confirmNoteBtn");
    const isEditing = editIndex !== null;
    const hasText = this.value.trim().length > 0;

    btn.innerText = hasText
        ? (isEditing ? "حفظ التعديل" : "تأكيد الملحوظة")
        : (isEditing ? "حفظ (بدون ملحوظة)" : "إضافة بدون ملحوظة");
    btn.style.background = hasText ? "#b7410e" : "#555";
});
