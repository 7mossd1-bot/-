function openOrderModal() {
    if (!cart.length) return showStatusToast("تنبيه", "سلتك فارغة!", "error");
    document.getElementById("orderModal").style.display = "flex";
    const checked = document.querySelector('input[name="orderPlaceType"]:checked');
    const type = checked?.value === "تيك أواي" ? "takeaway" : "delivery";
    updateOrderSummaryInModal(type);
    profilesRender();
    addrRender();
}

function closeOrderModal() {
    document.getElementById("orderModal").style.display = "none";
    document.getElementById("customerDetailsSection").style.display = "none";
}

function showCustomerFields(type) {
    const section = document.getElementById("customerDetailsSection");
    const areaSection = document.getElementById("deliveryAreaSection");
    const locationBtn = document.getElementById("locationBtn");
    const paySection = document.getElementById("paymentSection");
    const locFieldGroup = document.getElementById("locationFieldGroup");
    const oldType = section.getAttribute("data-last-type");

    section.style.display = "block";

    if (oldType && oldType !== type) {
        resetLocation();
        const cashRadio = document.querySelector('input[name="payMethod"][value="كاش"]');
        if (cashRadio) { cashRadio.checked = true; togglePayUI("cash"); }
    }
    section.setAttribute("data-last-type", type);

    const isTakeaway = type === "takeaway";
    if (areaSection) areaSection.style.display = isTakeaway ? "none" : "block";
    if (paySection) paySection.style.display = "block";
    if (locationBtn) locationBtn.style.display = "none";

    if (locFieldGroup) locFieldGroup.style.display = isTakeaway ? "none" : "block";

    document.getElementById("locLabel").innerText = "عنوان التوصيل بالتفصيل";
    document.getElementById("custLoc").placeholder = "الشارع، الدور، علامة مميزة";
    document.getElementById("labelIn").style.background = isTakeaway ? "var(--primary)" : "#eee";
    document.getElementById("labelIn").style.color = isTakeaway ? "white" : "var(--text)";
    document.getElementById("labelOut").style.background = isTakeaway ? "#eee" : "var(--primary)";
    document.getElementById("labelOut").style.color = isTakeaway ? "var(--text)" : "white";

    applyPaymentMethodsVisibility(type);

    const addressBtn = document.getElementById("addrOpenBtn");
    if (addressBtn) {
        if (isTakeaway) {
            addressBtn.style.display = "none";
            document.getElementById("addrPanel").classList.remove("open");
        } else {
            addressBtn.style.display = "block";
        }
    }

    updateOrderSummaryInModal(type);
}

function updateOrderSummaryInModal(type) {
    let productsSubtotal = 0;
    let addonsSubtotal = 0;

    for (const item of cart) {
        const rp = PRODUCTS.find(p => p.id === item.id);
        if (!rp) continue;
        const rs = rp.sizes.find(s => s.name === item.size);
        if (!rs) continue;
        productsSubtotal += rs.price * item.qty;
        addonsSubtotal += getAddonsTotal(item);
    }

    const subtotal = productsSubtotal + addonsSubtotal;

    if (!type) {
        const checked = document.querySelector('input[name="orderPlaceType"]:checked');
        type = checked?.value === "تيك أواي" ? "takeaway" : "delivery";
    }

    let delivery = 0;
    if (type === "delivery") {
        const sel = document.getElementById("deliveryArea");
        if (sel) delivery = parseFloat(sel.options[sel.selectedIndex].getAttribute("data-price")) || 0;
    }

    const finalTotal = subtotal + delivery;
    const summaryDiv = document.getElementById("orderSummary");
    if (!summaryDiv) return;

    summaryDiv.innerHTML = `
        <div style="display:flex;justify-content:space-between;margin-bottom:5px">
            <span>الطلبات:</span><span>${productsSubtotal} ج.م</span>
        </div>
        ${addonsSubtotal > 0 ? `
        <div style="display:flex;justify-content:space-between;margin-bottom:5px;color:#b7410e">
            <span>الإضافات:</span><span>${addonsSubtotal} ج.م</span>
        </div>` : ""}
        ${type === "delivery" ? `
        <div style="display:flex;justify-content:space-between;margin-bottom:5px;color:green">
            <span>التوصيل:</span>
            <span>${delivery === 0 ? "مجاني" : delivery + " ج.م"}</span>
        </div>` : ""}
        <hr style="opacity:.2;margin:10px 0">
        <div style="display:flex;justify-content:space-between;font-weight:bold;font-size:16px;color:var(--primary)">
            <span>الإجمالي:</span><span>${finalTotal} ج.م</span>
        </div>`;

    window.lastCalculatedDelivery = delivery;
}
