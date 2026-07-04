function showInvoice(orderCode) {
    const raw = localStorage.getItem(`activeOrder_${BRANCH_ID}_${orderCode}`);
    if (!raw) return;
    const order = JSON.parse(raw);

    const cartArr = order.cartArray || [];
    const invProductsOnly = cartArr.reduce((a, b) => a + (b.price * b.qty), 0);
    const invAddonsOnly = cartArr.reduce((a, b) => {
        return a + (Array.isArray(b.addons) ? b.addons.reduce((s, ad) => s + (ad.price * ad.qty), 0) : 0);
    }, 0);
    const subtotal = invProductsOnly + invAddonsOnly;
    const isTakeaway = order.orderPlace === "تيك أواي";
    const delivery = order.delivery || "مجاني";
    const total = order.total || (subtotal + " ج.م");
    const orderPlaceLabel = isTakeaway ? "تيك أواي" : "توصيل";

    const itemsHTML = cartArr.map(i => {
        const addonsForItem = Array.isArray(i.addons) ? i.addons : [];
        const addonsCost = addonsForItem.reduce((s, ad) => s + (ad.price * ad.qty), 0);
        const lineTotal = (i.price * i.qty) + addonsCost;
        const addonsLine = addonsForItem.length
            ? `<div style="margin-top:3px; display:flex; flex-wrap:wrap; gap:3px;">
                ${addonsForItem.map(ad => `
                    <span style="font-size:10px; background:#fff3ee; color:#b7410e; border-radius:4px; padding:1px 5px; font-weight:600;">
                        +${ad.name}${ad.qty > 1 ? " ×" + ad.qty : ""} (${ad.price * ad.qty}ج)
                    </span>`).join("")}
               </div>`
            : "";
        return `
        <div style="display:flex;justify-content:space-between;
                    align-items:flex-start;padding:8px 0;
                    border-bottom:1px solid #f5f5f5;font-size:12px;">
            <div style="flex:1">
                <div style="color:#333;font-weight:600;">${i.name}</div>
                <div style="color:#999;font-size:11px;">× ${i.qty} — ${i.size}</div>
                ${addonsLine}
            </div>
            <div style="font-weight:700; flex-shrink:0; margin-right:8px;">${lineTotal} ج.م</div>
        </div>
    `}).join("");

    const dateStr = new Date().toLocaleDateString("ar-EG");

    const modal = document.createElement("div");
    modal.id = "invModal_" + orderCode;
    modal.style.cssText = `
        position:fixed;inset:0;background:rgba(0,0,0,0.5);
        z-index:9999;display:flex;align-items:flex-end;
        justify-content:center;direction:rtl;
    `;
    modal.onclick = e => { if (e.target === modal) modal.remove(); };

    modal.innerHTML = `
        <div id="invSheet_${orderCode}" style="background:#ffffff;border-radius:24px 24px 0 0;
              width:100%;max-width:480px;max-height:90vh;overflow-y:auto;padding:0 0 24px;">
            <div style="width:40px;height:4px;background:#ddd;border-radius:2px;margin:12px auto 0;"></div>
            <div style="padding:16px;">

                <div style="border-radius:16px;text-align:center;padding:18px 16px 16px;margin-bottom:14px;">
                    <div style="font-size:22px;font-weight:900;color:#000;letter-spacing:0.5px;">
                      Waffle <span style="color:#b7410e"> &  </span> Pizza<span style="color:#b7410e"> Factory </span>
                    </div>
                    <div style="font-size:12px;color:#222;background:#ffffff;
                                display:inline-block;padding:2px 14px;border-radius:20px;
                                margin-top:8px;font-weight:700;">
                        فاتورة
                    </div>
                    <div style="font-size:11px;color:#111;margin-top:8px;letter-spacing:1px;">
                        #${orderCode}
                    </div>
                    <div style="color:#222; font-size:9px">${orderPlaceLabel}</div>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">
                    <div style="background:#f4f4f4;border-radius:10px;padding:8px 10px;font-size:11px;">
                        <div style="color:#aaa;margin-bottom:2px;">اسم العميل</div>
                        <div style="color:#222;font-weight:700;">${order.name || "-"}</div>
                    </div>
                    <div style="background:#f4f4f4;border-radius:10px;padding:8px 10px;font-size:11px;">
                        <div style="color:#aaa;margin-bottom:2px;">رقم الهاتف</div>
                        <div style="color:#222;font-weight:700;">${order.phone || "-"}</div>
                    </div>
                    <div style="background:#f4f4f4;border-radius:10px;padding:8px 10px;font-size:11px;">
                        <div style="color:#aaa;margin-bottom:2px;">طريقة الدفع</div>
                        <div style="color:#222;font-weight:700;">${order.payMethod || "-"}</div>
                    </div>
                    <div style="background:#f4f4f4;border-radius:10px;padding:8px 10px;font-size:11px;">
                        <div style="color:#aaa;margin-bottom:2px;">التاريخ</div>
                        <div style="color:#222;font-weight:700;">${dateStr}</div>
                    </div>
                </div>

                <div style="margin-bottom:14px;">${itemsHTML}</div>

                <div style="background:#fff3ee;border-radius:12px;padding:12px;margin-bottom:14px;">
                    <div style="display:flex;justify-content:space-between;font-size:12px;color:#666;margin-bottom:6px;">
                        <span>إجمالي الطلب</span>
                        <span style="font-weight:700;color:#333;">${invProductsOnly} ج.م</span>
                    </div>
                    ${invAddonsOnly > 0 ? `
                    <div style="display:flex;justify-content:space-between;font-size:12px;color:#666;margin-bottom:6px;">
                        <span>إجمالي الإضافات</span>
                        <span style="font-weight:700;color:#b7410e;">+${invAddonsOnly} ج.م</span>
                    </div>` : ""}
                    ${!isTakeaway ? `
                    <div style="display:flex;justify-content:space-between;font-size:12px;color:#666;margin-bottom:6px;">
                        <span>رسوم التوصيل</span>
                        <span style="color:#27ae60;font-weight:700;">${delivery}</span>
                    </div>` : ""}
                    <div style="display:flex;justify-content:space-between;font-size:15px;
                                font-weight:900;color:#b7410e;margin-top:8px;padding-top:8px;
                                border-top:1px dashed #b7410e;margin-bottom:0;">
                        <span>الإجمالي</span><span>${total}</span>
                    </div>
                </div>

                <div style="text-align:center;font-size:10px;color:#ccc;margin-bottom:14px;">
                    Thank you for your trust in us, Waffle Factory
                </div>

                <button onclick="downloadInvoiceImg('${orderCode}')" data-html2canvas-ignore="true"
                    style="width:100%;padding:13px 0;
                           background:linear-gradient(135deg,#b7410e 0%,#8b320a 100%);
                           border:none;border-radius:12px;color:#fff;font-size:13px;
                           font-weight:700;cursor:pointer;display:flex;align-items:center;
                           justify-content:center;gap:6px;font-family:sans-serif;">
                    تحميل الفاتورة ⬇
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

async function downloadInvoiceImg(orderCode) {
    const sheet = document.getElementById("invSheet_" + orderCode);
    if (!sheet) return;
    const btn = sheet.querySelector("button");
    if (btn) { btn.textContent = "جاري التحميل..."; btn.disabled = true; }

    const originalMaxHeight = sheet.style.maxHeight;
    const originalOverflow = sheet.style.overflowY;
    const originalHeight = sheet.style.height;

    sheet.style.maxHeight = "none";
    sheet.style.overflowY = "visible";
    sheet.style.height = "auto";

    try {
        const canvas = await html2canvas(sheet, {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            scrollY: -window.scrollY,
            scrollX: -window.scrollX,
            windowHeight: sheet.scrollHeight
        });

        const link = document.createElement("a");
        link.download = "فاتورة-" + orderCode + ".png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    } catch (e) {
        console.error(e);
    }

    sheet.style.maxHeight = originalMaxHeight;
    sheet.style.overflowY = originalOverflow;
    sheet.style.height = originalHeight;

    if (btn) { btn.textContent = "تحميل الفاتورة ⬇"; btn.disabled = false; }
}
