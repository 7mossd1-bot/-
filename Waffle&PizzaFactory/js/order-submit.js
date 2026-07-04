const BRANCH_ID = "branch_id";
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycby-SLfLiXaWx_SobRai56si4rWx99eCdRoWU9-HTvjF4eE2evp9ef2l17UAXMrB8Teb/exec";

const firebaseConfig = {
    databaseURL: "https://waffil-default-rtdb.firebaseio.com"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

async function requestNotificationPermission() {
    if (!("Notification" in window) || !("serviceWorker" in navigator)) return false;
    if (Notification.permission === "granted") return true;
    if (Notification.permission === "denied") return false;
    const permission = await Notification.requestPermission();
    return permission === "granted";
}

async function startWatchingOrder(orderCode) {
    try {
        const granted = await requestNotificationPermission();
        if (!granted) return;
        const reg = await navigator.serviceWorker.ready;
        if (reg.active) {
            reg.active.postMessage({ type: "WATCH_ORDER", orderCode });
        }
    } catch (e) {}
}

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", event => {
        const { type, orderCode } = event.data || {};
        if (type === "SCROLL_TO_TRACK" && orderCode) {
            const card = document.getElementById("trkCard_" + orderCode);
            if (card) {
                card.scrollIntoView({ behavior: "smooth", block: "center" });
                card.style.transition = "box-shadow 0.3s";
                card.style.boxShadow = "0 0 0 3px #c0392b55";
                setTimeout(() => { card.style.boxShadow = ""; }, 1500);
            }
        }
    });
}

function buildReviewModalContent(orderData, cart, payMethod, areaName, isTakeaway, visibleText, name, phone, orderPlace, notes) {
    const productsOnly = cart.reduce((a, b) => a + (b.price * b.qty), 0);
    const addonsOnly = cart.reduce((a, b) => {
        return a + (Array.isArray(b.addons) ? b.addons.reduce((s, ad) => s + (ad.price * ad.qty), 0) : 0);
    }, 0);

    const custFirstLetter = (name && name.trim().length > 0) ? name.trim().charAt(0) : "؟";
    const hasNotes = notes && notes !== "لا يوجد";

    const receiptRow = (label, value) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:9px 0; border-bottom:1px dashed #e8d5c4;">
            <span style="font-size:12px; color:#a08a78;">${label}</span>
            <span style="font-size:13px; color:#1a1410; font-weight:700; max-width:62%; text-align:left; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${value}</span>
        </div>
    `;

    const infoHTML = isTakeaway
        ? receiptRow("طريقة الدفع", payMethod)
        : receiptRow("المنطقة", areaName) + receiptRow("العنوان", visibleText) + receiptRow("طريقة الدفع", payMethod);

    const notesHTML = hasNotes ? `
        <div style="margin-top:10px; background:#fff3ec; border-radius:10px; padding:10px 12px; border-right:3px solid #b7410e;">
            <div style="font-size:10px; color:#b7410e; font-weight:700; margin-bottom:3px;">ملاحظة</div>
            <div style="font-size:12px; color:#5a4a3e; line-height:1.4;">${notes}</div>
        </div>
    ` : "";

    const productsListHTML = cart.map(item => {
        const addonsForItem = Array.isArray(item.addons) ? item.addons : [];
        const addonsCost = addonsForItem.reduce((s, ad) => s + (ad.price * ad.qty), 0);
        const lineTotal = (item.price * item.qty) + addonsCost;
        const addonsHtml = addonsForItem.length
            ? `<div style="margin-top:5px; display:flex; flex-wrap:wrap; gap:4px;">
                ${addonsForItem.map(ad => `
                    <span style="font-size:10px; background:#fff3ee; color:#b7410e; border:1px solid #f0c5b3; border-radius:5px; padding:2px 6px; font-weight:700;">
                        +${ad.name}${ad.qty > 1 ? " ×" + ad.qty : ""} (${ad.price * ad.qty}ج)
                    </span>`).join("")}
               </div>`
            : "";
        return `
        <div style="background:#fff; border-radius:15px; padding:10px; margin-bottom:10px; border:1px solid #f0f0f0; display:flex; gap:12px; align-items:flex-start; box-shadow:0 2px 4px rgba(0,0,0,0.02);">
            <img src="${item.image || item.img || "https://via.placeholder.com/80?text=Food"}"
                 style="width:60px; height:60px; border-radius:12px; object-fit:cover; background:#f9f9f9; border:1px solid #eee; flex-shrink:0;"
                 onerror="this.onerror=null; this.src='assets/img/logo.png';">
            <div style="flex:1;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h5 style="margin:0; font-size:14px; color:#222; font-weight:700;">${item.name}</h5>
                    <span style="font-size:13px; font-weight:900; color:var(--primary);">x${item.qty}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                    <span style="font-size:11px; color:#888; background:#f5f5f5; padding:1px 6px; border-radius:4px;">${item.size}</span>
                    <span style="font-size:12px; font-weight:700; color:#444;">${lineTotal} ج.م</span>
                </div>
                ${addonsHtml}
                ${item.note ? `<div style="font-size:10px; color:#d9534f; margin-top:5px; background:#fff5f5; padding:3px 8px; border-radius:6px; display:inline-block;"><i class='bx bx-edit'></i> : ${item.note}</div>` : ""}
            </div>
        </div>
    `}).join("");

    const deliveryValue = isTakeaway ? 0 : (window.lastCalculatedDelivery || 0);

    return `
        <div style="text-align:right; font-family:'Cairo',sans-serif; background:#fcfcfc;">
            <div style="background:#fff8f3; border-radius:20px; overflow:hidden; border:1px solid #e8d5c4; box-shadow:0 5px 15px rgba(26,20,16,0.08);">
                <div style="background:#1a1410; position:relative; padding:18px 18px 20px;">
                    <div style="position:absolute; bottom:-8px; left:0; right:0; height:16px; background:repeating-radial-gradient(circle at 12px 0, transparent 0 7px, #fff8f3 7px 8px); background-size:24px 16px;"></div>
                    <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                        <div style="display:flex; align-items:center; gap:10px;">
                            <div style="width:38px; height:38px; border-radius:10px; background:#b7410e; display:flex; align-items:center; justify-content:center; font-size:18px; color:#fff8f3; font-weight:700; flex-shrink:0;">${custFirstLetter}</div>
                            <div>
                                <div style="color:#fff8f3; font-size:15px; font-weight:700;">${name}</div>
                                <div style="color:#cbb8a8; font-size:12px; letter-spacing:0.5px; font-family:monospace; direction:ltr; text-align:right;">${phone}</div>
                            </div>
                        </div>
                        <span style="background:rgba(183,65,14,0.25); color:#f0997b; font-size:10px; padding:4px 10px; border-radius:20px; font-weight:700; border:1px solid rgba(183,65,14,0.4); white-space:nowrap;">${orderPlace}</span>
                    </div>
                </div>
                <div style="padding:20px 18px 16px;">
                    ${infoHTML}
                    ${notesHTML}
                </div>
            </div>

            <div style="padding:15px;">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:15px; padding:0 5px;">
                    <h4 style="margin:0; font-size:15px; color:#333; font-weight:800;">
                        <i class='bx bxs-dish' style="color:var(--primary); margin-left:5px;"></i> تفاصيل طلبك
                    </h4>
                    <span style="font-size:12px; color:#999;">${cart.length} أصناف</span>
                </div>
                <div style="max-height:250px; overflow-y:auto; padding:2px; scrollbar-width:none; -ms-overflow-style:none;">
                    ${productsListHTML}
                </div>
                <div style="margin-top:20px; background:#fff; border-radius:20px; padding:15px; border:1px solid #eee; box-shadow:0 -5px 15px rgba(0,0,0,0.02);">
                    <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px; color:#777;">
                        <span>إجمالي الطلب</span>
                        <span style="font-weight:bold; color:#333;">${productsOnly} ج.م</span>
                    </div>
                    ${addonsOnly > 0 ? `
                    <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px; color:#777;">
                        <span>إجمالي الإضافات</span>
                        <span style="font-weight:bold; color:#b7410e;">+${addonsOnly} ج.م</span>
                    </div>` : ""}
                    ${!isTakeaway ? `
                    <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px; color:#777;">
                        <span>رسوم التوصيل</span>
                        <span style="font-weight:bold; color:#2ecc71;">${deliveryValue === 0 ? "مجاني" : "+" + deliveryValue + " ج.م"}</span>
                    </div>` : ""}
                    <div style="height:1px; background:#f0f0f0; margin:10px 0;"></div>
                    <div style="background:var(--primary); border-radius:15px; padding:15px; display:flex; justify-content:space-between; align-items:center;">
                        <span style="color:#fff; font-size:15px; font-weight:bold;">المبلغ المطلوب</span>
                        <span style="color:#fff; font-size:22px; font-weight:900;">${orderData.total}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function submitOrder(isFinal = false) {
    if (!isShopOpen()) {
        return showStatusToast("نعتذر", "المطعم مغلق حالياً، لا يمكن استقبال طلبات", "error");
    }

    const name = document.getElementById("custName").value.trim();
    const phone = document.getElementById("custPhone").value.trim();
    const addressInput = document.getElementById("custLoc");
    const hiddenLink = addressInput.getAttribute("data-location-url");
    const visibleText = addressInput.value.trim();
    const addressData = hiddenLink ? `${visibleText} \nالرابط: ${hiddenLink}` : visibleText;
    const notes = document.getElementById("custNotes").value || "لا يوجد";
    const orderPlaceEl = document.querySelector('input[name="orderPlaceType"]:checked');
    const orderPlace = orderPlaceEl ? orderPlaceEl.value : "توصيل";
    const isTakeaway = orderPlace === "تيك أواي";
    const areaSelect = document.getElementById("deliveryArea");
    const areaName = areaSelect ? areaSelect.value : "غير محدد";
    const payMethodEl = document.querySelector('input[name="payMethod"]:checked');
    const payMethod = payMethodEl ? payMethodEl.value : "كاش";

    if (!name || !phone || (!isTakeaway && !visibleText)) {
        const msg = isTakeaway ? "برجاء إدخال الاسم والتليفون" : "برجاء إدخال البيانات كاملة";
        return showStatusToast("تنبيه", msg, "error");
    }

    const fileInput = document.getElementById("payScreenshot");
    if (payMethod === "إنستا باي" || payMethod === "محفظة") {
        if (!fileInput || fileInput.files.length === 0) {
            return showStatusToast("تنبيه", "لازم ترفع صورة التحويل قبل تأكيد الطلب", "error");
        }
    }

    const productsOnly = cart.reduce((a, b) => a + (b.price * b.qty), 0);
    const addonsOnly = cart.reduce((a, b) => {
        return a + (Array.isArray(b.addons) ? b.addons.reduce((s, ad) => s + (ad.price * ad.qty), 0) : 0);
    }, 0);
    const subtotal = productsOnly + addonsOnly;
    const deliveryValue = isTakeaway ? 0 : (window.lastCalculatedDelivery || 0);
    const finalTotal = subtotal + deliveryValue;

    const productsSummary = cart.map(i => {
        const itemNote = (i.note && i.note.trim() !== "") ? ` - (📝 ${i.note})` : "";
        return `${i.name} (${i.size}) x${i.qty}${itemNote}`;
    }).join(" ، ");

    const orderData = {
        name,
        phone,
        orderPlace,
        area: areaName,
        address: addressData,
        notes,
        payMethod,
        products: productsSummary,
        subtotal: subtotal + " ج.م",
        delivery: deliveryValue === 0 ? "مجاني" : deliveryValue + " ج.م",
        total: finalTotal + " ج.م",
        cartArray: cart,
        screenshot: ""
    };

    if (isFinal === false) {
        const reviewDetails = document.getElementById("reviewDetails");
        reviewDetails.innerHTML = buildReviewModalContent(
            orderData, cart, payMethod, areaName, isTakeaway, visibleText, name, phone, orderPlace, notes
        );
        document.getElementById("reviewModal").style.display = "flex";
        return;
    }

    const finalBtn = document.querySelector("#reviewModal .btn-confirm");
    const originalText = finalBtn.innerHTML;
    finalBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> جاري الإرسال...";
    finalBtn.disabled = true;

    try {
        if (fileInput && fileInput.files.length > 0) {
            if (window._compressedScreenshot) {
                orderData.screenshot = window._compressedScreenshot;
            } else {
                try {
                    orderData.screenshot = await compressAndGetBase64(fileInput.files[0]);
                } catch (imgErr) {
                    try {
                        orderData.screenshot = await getBase64(fileInput.files[0]);
                    } catch (imgErr2) {
                        showStatusToast("تنبيه", "تعذّر معالجة صورة التحويل، برجاء المحاولة مرة أخرى أو اختيار صورة مختلفة", "error");
                        finalBtn.innerHTML = originalText;
                        finalBtn.disabled = false;
                        return;
                    }
                }
            }
        }

        const controller = new AbortController();
        const fetchTimeout = setTimeout(() => controller.abort(), 25000);

        let response;
        try {
            response = await fetch(SCRIPT_URL, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(orderData),
                signal: controller.signal
            });
        } finally {
            clearTimeout(fetchTimeout);
        }

        const result = await response.json();

        const orderFullID = result.orderFullID || null;
        const confirmationCode = result.confirmationCode || null;
        const isOnlinePay = (payMethod === "إنستا باي" || payMethod === "محفظة");

        let orderTypeKey;
        if (isTakeaway && isOnlinePay) orderTypeKey = "takeaway-online";
        else if (isTakeaway) orderTypeKey = "takeaway";
        else if (isOnlinePay) orderTypeKey = "online";
        else orderTypeKey = "normal";

        if (orderFullID) {
            localStorage.setItem(`activeOrder_${BRANCH_ID}_${orderFullID}`, JSON.stringify({
                code: orderFullID,
                confirm: confirmationCode,
                type: orderTypeKey,
                savedAt: Date.now(),
                status: "استلام",
                name: name,
                phone: phone,
                payMethod: payMethod,
                orderPlace: orderPlace,
                cartArray: cart,
                delivery: deliveryValue === 0 ? "مجاني" : deliveryValue + " ج.م",
                total: finalTotal + " ج.م"
            }));

            localStorage.setItem(`activeOrderCode_${BRANCH_ID}`, orderFullID);
            localStorage.setItem(`activeOrderConfirm_${BRANCH_ID}`, confirmationCode);
            localStorage.setItem(`activeOrderType_${BRANCH_ID}`, orderTypeKey);
        }

        showStatusToast("تم استلام طلبك", "شكراً لك!", "success");
        cart = [];
        updateCartUI();
        document.getElementById("reviewModal").style.display = "none";
        if (fileInput) fileInput.value = "";
        if (typeof removeSelectedImage === "function") removeSelectedImage();
        window._compressedScreenshot = null;
        closeOrderModal();
        toggleCart();

        if (orderFullID) {
            addTrackCard(orderFullID, confirmationCode, isOnlinePay, isTakeaway);

            if (isOnlinePay) {
                trkUpdateCard(orderFullID, "في انتظار تأكيد الدفع");
            }

            startWatchingOrder(orderFullID);
        }

    } catch (error) {
        if (error && error.name === "AbortError") {
            showStatusToast("تنبيه", "الاتصال بطيء جداً، يرجى التأكد من الإنترنت والمحاولة مرة أخرى", "error");
        } else {
            showStatusToast("فشل الإرسال", "حدث خطأ ما، حاول مرة أخرى", "error");
        }
    } finally {
        finalBtn.innerHTML = originalText;
        finalBtn.disabled = false;
    }
}

function closeReviewModal() {
    document.getElementById("reviewModal").style.display = "none";
}
