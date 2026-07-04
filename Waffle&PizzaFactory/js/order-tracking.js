const ONE_HOUR = 60 * 60 * 1000;
const ONE_DAY = 24 * 60 * 60 * 1000;

let trkOrderTypes = {};

const STEPS_NORMAL = [
    { key: "تم الطلب", icon: "bx-receipt" },
    { key: "تحضير", icon: "bx-bowl-hot" },
    { key: "توصيل", icon: "bx-cycling" },
    { key: "تم التوصيل", icon: "bx-check-double" }
];

const STEPS_ONLINE_PAY = [
    { key: "تم الطلب", icon: "bx-receipt" },
    { key: "تأكيد الدفع", icon: "bx-credit-card" },
    { key: "تحضير", icon: "bx-bowl-hot" },
    { key: "توصيل", icon: "bx-cycling" },
    { key: "تم التوصيل", icon: "bx-check-double" }
];

const STEPS_TAKEAWAY = [
    { key: "تم الطلب", icon: "bx-receipt" },
    { key: "تحضير", icon: "bx-bowl-hot" },
    { key: "جاهز للاستلام", icon: "bx-store" },
    { key: "تم الاستلام", icon: "bx-check-double" }
];

const STEPS_TAKEAWAY_ONLINE = [
    { key: "تم الطلب", icon: "bx-receipt" },
    { key: "تأكيد الدفع", icon: "bx-credit-card" },
    { key: "تحضير", icon: "bx-bowl-hot" },
    { key: "جاهز للاستلام", icon: "bx-store" },
    { key: "تم الاستلام", icon: "bx-check-double" }
];

const trkStatesNormal = {
    "استلام": { step: 0, fill: "0%" },
    "تحضير": { step: 1, fill: "33%" },
    "خرج للتوصيل": { step: 2, fill: "66%" },
    "تم التوصيل": { step: 3, fill: "92%" },
    "تم التوصيل ✅": { step: 3, fill: "92%" }
};

const trkStatesOnline = {
    "استلام": { step: 0, fill: "0%" },
    "في انتظار تأكيد الدفع": { step: 1, fill: "25%" },
    "دفع مرفوض": { step: 1, fill: "25%" },
    "تحضير": { step: 2, fill: "50%" },
    "خرج للتوصيل": { step: 3, fill: "75%" },
    "تم التوصيل": { step: 4, fill: "95%" },
    "تم التوصيل ✅": { step: 4, fill: "95%" }
};

const trkStatesTakeaway = {
    "استلام": { step: 0, fill: "0%" },
    "تحضير": { step: 1, fill: "33%" },
    "جاهز للاستلام": { step: 2, fill: "66%" },
    "تم التوصيل ✅": { step: 3, fill: "92%" }
};

const trkStatesTakeawayOnline = {
    "استلام": { step: 0, fill: "0%" },
    "في انتظار تأكيد الدفع": { step: 1, fill: "25%" },
    "دفع مرفوض": { step: 1, fill: "25%" },
    "تحضير": { step: 2, fill: "50%" },
    "جاهز للاستلام": { step: 3, fill: "75%" },
    "تم التوصيل ✅": { step: 4, fill: "95%" }
};

function trkUpdateCard(orderCode, status) {
    const orderType = trkOrderTypes[orderCode];
    const isTakeaway = orderType === "takeaway" || orderType === "takeaway-online";
    const isOnline = orderType === "online" || orderType === "takeaway-online";

    let steps, statesMap;
    if (isTakeaway && isOnline) {
        steps = STEPS_TAKEAWAY_ONLINE;
        statesMap = trkStatesTakeawayOnline;
    } else if (isTakeaway) {
        steps = STEPS_TAKEAWAY;
        statesMap = trkStatesTakeaway;
    } else if (isOnline) {
        steps = STEPS_ONLINE_PAY;
        statesMap = trkStatesOnline;
    } else {
        steps = STEPS_NORMAL;
        statesMap = trkStatesNormal;
    }

    const currentState = statesMap[status] || statesMap["استلام"];

    const overlay = document.getElementById("trkOverlay_" + orderCode);
    const stepsArea = document.getElementById("trkStepsArea_" + orderCode);

    if (status === "دفع مرفوض") {
        handlePaymentRejection(orderCode, stepsArea, overlay);
        return;
    }

    removePaymentRejectionEffects(stepsArea, overlay);
    updateProgressBar(orderCode, currentState.fill);
    updateTrackingSteps(orderCode, steps, currentState.step);
    togglePaymentBanner(orderCode);
    togglePickupCode(orderCode, status);

    if (status === "تم التوصيل" || status === "تم التوصيل ✅") {
        saveDeliveryTime(orderCode);
    }
}

function handlePaymentRejection(orderCode, stepsArea, overlay) {
    saveRejectionTime(orderCode);

    if (stepsArea) {
        stepsArea.style.filter = "blur(4px)";
        stepsArea.style.opacity = "0.3";
        stepsArea.style.pointerEvents = "none";

        const orderSpan = document.getElementById("orderNumber_" + orderCode);
        if (orderSpan) {
            orderSpan.style.filter = "none";
            orderSpan.style.opacity = "1";
            orderSpan.style.background = "#fff";
        }
    }

    if (overlay) {
        overlay.style.display = "flex";
        overlay.style.justifyContent = "center";
        overlay.style.alignItems = "center";
        overlay.innerHTML = `
            <div style="
                background: #fff;
                border-radius: 12px;
                padding: 12px 15px;
                text-align: center;
                box-shadow: 0 5px 15px rgba(0,0,0,0.08);
                width: 210px;
                font-family: sans-serif;
                border: 1px solid #f1f1f1;
            ">
                <div style="margin-bottom: 8px; display: flex; justify-content: center;">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="2" y="6" width="20" height="12" rx="1.5" stroke="#c0392b" stroke-width="1.2"/>
                        <path d="M2 10H22" stroke="#c0392b" stroke-width="1.2"/>
                        <circle cx="18" cy="14" r="3.5" fill="#fff" stroke="#c0392b" stroke-width="1.2"/>
                        <path d="M18 12.5V14" stroke="#c0392b" stroke-width="1.2" stroke-linecap="round"/>
                        <circle cx="18" cy="15.5" r="0.4" fill="#c0392b"/>
                    </svg>
                </div>
                <div style="font-size: 11.5px; font-weight: 800; color: #c0392b; margin-bottom: 4px;">
                    تعذّر تأكيد الدفع
                </div>
                <div style="font-size: 9.5px; color: #777; line-height: 1.4; margin-bottom: 10px;">
                    لم نتمكن من التحقق من العملية.<br>كلمنا وهنحلها فوراً
                </div>
                <a href="tel:01552935600"
                   style="
                       display: flex; align-items: center; justify-content: center; gap: 4px;
                       background: #e74c3c;
                       color: #fff; font-size: 10px; font-weight: 700;
                       padding: 7px 0; border-radius: 8px;
                       text-decoration: none;
                       width: 100%;
                   ">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l2.27-2.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                    اتصل بنا الآن
                </a>
            </div>
        `;
    }
}

function removePaymentRejectionEffects(stepsArea, overlay) {
    if (stepsArea) {
        stepsArea.style.filter = "none";
        stepsArea.style.opacity = "1";
        stepsArea.style.pointerEvents = "auto";
    }
    if (overlay) {
        overlay.style.display = "none";
    }
}

function updateProgressBar(orderCode, fillPercentage) {
    const fillElement = document.getElementById("trkFill_" + orderCode);
    if (fillElement) {
        fillElement.style.width = fillPercentage;
    }
}

function updateTrackingSteps(orderCode, steps, currentStep) {
    steps.forEach((step, index) => {
        const dot = document.getElementById("trkDot_" + orderCode + "_" + index);
        const label = document.getElementById("trkLbl_" + orderCode + "_" + index);

        if (!dot) return;

        if (index < currentStep) {
            setCompletedStep(dot, label);
        } else if (index === currentStep) {
            setActiveStep(dot, label, step.icon);
        } else {
            setPendingStep(dot, label, step.icon);
        }
    });
}

function setCompletedStep(dot, label) {
    dot.className = "bx bx-check";
    dot.style.background = "#c0392b";
    dot.style.borderColor = "#c0392b";
    dot.style.color = "#fff";
    dot.style.boxShadow = "none";
    dot.style.animation = "none";
    if (label) label.style.color = "#222";
}

function setActiveStep(dot, label, icon) {
    dot.className = "bx " + icon;
    dot.style.background = "#c0392b";
    dot.style.borderColor = "#c0392b";
    dot.style.color = "#fff";
    dot.style.animation = "trkPulse 1.4s infinite";
    if (label) label.style.color = "#c0392b";
}

function setPendingStep(dot, label, icon) {
    dot.className = "bx " + icon;
    dot.style.background = "#f0f0f0";
    dot.style.borderColor = "#e0e0e0";
    dot.style.color = "#bbb";
    dot.style.boxShadow = "none";
    dot.style.animation = "none";
    if (label) label.style.color = "#bbb";
}

function togglePaymentBanner(orderCode) {
    const payBanner = document.getElementById("payBanner_" + orderCode);
    if (payBanner) {
        payBanner.style.display = "none";
    }
}

function togglePickupCode(orderCode, status) {
    const codeDiv = document.getElementById("codeDisplay_" + orderCode);
    if (codeDiv) {
        codeDiv.style.display = (status === "خرج للتوصيل" || status === "جاهز للاستلام") ? "block" : "none";
    }
}

function saveDeliveryTime(orderCode) {
    const orderKey = `activeOrder_${BRANCH_ID}_${orderCode}`;
    const orderData = localStorage.getItem(orderKey);

    if (orderData) {
        try {
            const order = JSON.parse(orderData);
            if (!order.deliveredAt) {
                order.deliveredAt = Date.now();
                localStorage.setItem(orderKey, JSON.stringify(order));
            }
        } catch (error) {}
    }
}

function saveRejectionTime(orderCode) {
    const orderKey = `activeOrder_${BRANCH_ID}_${orderCode}`;
    const orderData = localStorage.getItem(orderKey);

    if (orderData) {
        try {
            const order = JSON.parse(orderData);
            if (!order.rejectedAt) {
                order.rejectedAt = Date.now();
                localStorage.setItem(orderKey, JSON.stringify(order));
            }
        } catch (error) {}
    }
}

function removeTrackCardWithAnimation(orderCode) {
    const card = document.getElementById("trkCard_" + orderCode);
    if (!card) return;

    card.style.transition = "all 0.5s ease-out";
    card.style.transform = "translateX(-100%)";
    card.style.opacity = "0";
    card.style.height = card.offsetHeight + "px";

    setTimeout(() => {
        card.style.height = "0";
        card.style.marginBottom = "0";
        card.style.padding = "0";
    }, 100);

    setTimeout(() => {
        if (card && card.parentNode) {
            card.parentNode.removeChild(card);
        }

        localStorage.removeItem(`activeOrder_${BRANCH_ID}_${orderCode}`);

        const currentActive = localStorage.getItem(`activeOrderCode_${BRANCH_ID}`);
        if (currentActive === orderCode) {
            localStorage.removeItem(`activeOrderCode_${BRANCH_ID}`);
            localStorage.removeItem(`activeOrderConfirm_${BRANCH_ID}`);
            localStorage.removeItem(`activeOrderType_${BRANCH_ID}`);
        }

        const container = document.getElementById("trkContainer");
        if (container && container.children.length === 0) {
            container.style.display = "none";
        }
    }, 600);
}

function checkAndRemoveOldOrders() {
    const now = Date.now();

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);

        if (key && key.startsWith(`activeOrder_${BRANCH_ID}_`)) {
            try {
                const orderData = JSON.parse(localStorage.getItem(key));

                if (orderData && orderData.code) {
                    const orderCode = orderData.code;

                    db.ref("orders/" + orderCode + "/status").once("value").then(snapshot => {
                        const currentStatus = snapshot.val();
                        let savedOrder = null;

                        for (let j = 0; j < localStorage.length; j++) {
                            const k = localStorage.key(j);
                            if (k && k.startsWith(`activeOrder_${BRANCH_ID}_`)) {
                                const temp = JSON.parse(localStorage.getItem(k));
                                if (temp && temp.code === orderCode) {
                                    savedOrder = temp;
                                    break;
                                }
                            }
                        }

                        if (!savedOrder) return;

                        const timeSinceCreation = now - savedOrder.savedAt;

                        const rejectedStatuses = ["دفع مرفوض"];
                        const incompleteStatuses = ["استلام", "في انتظار تأكيد الدفع"];

                        if (rejectedStatuses.indexOf(currentStatus) !== -1) {
                            if (!savedOrder.rejectedAt) {
                                savedOrder.rejectedAt = Date.now();
                                localStorage.setItem(`activeOrder_${BRANCH_ID}_${orderCode}`, JSON.stringify(savedOrder));
                            } else {
                                const timeSinceRejection = now - savedOrder.rejectedAt;
                                if (timeSinceRejection >= ONE_DAY) {
                                    removeTrackCardWithAnimation(orderCode);
                                }
                            }
                        } else if (incompleteStatuses.indexOf(currentStatus) !== -1) {
                            if (timeSinceCreation >= ONE_DAY) {
                                removeTrackCardWithAnimation(orderCode);
                            }
                        } else if (currentStatus === "تم التوصيل" || currentStatus === "تم التوصيل ✅") {
                            if (savedOrder.deliveredAt) {
                                const timeSinceDelivery = now - savedOrder.deliveredAt;
                                if (timeSinceDelivery >= ONE_HOUR) {
                                    removeTrackCardWithAnimation(orderCode);
                                }
                            }
                        }
                    });
                }
            } catch (error) {}
        }
    }
}

function addTrackCard(orderFullID, confirmationCode, isOnlinePay, isTakeaway) {
    const container = document.getElementById("trkContainer");
    if (!container) return;

    container.style.display = "block";

    if (document.getElementById("trkCard_" + orderFullID)) return;

    if (isTakeaway && isOnlinePay) {
        trkOrderTypes[orderFullID] = "takeaway-online";
    } else if (isTakeaway) {
        trkOrderTypes[orderFullID] = "takeaway";
    } else if (isOnlinePay) {
        trkOrderTypes[orderFullID] = "online";
    } else {
        trkOrderTypes[orderFullID] = "normal";
    }

    const orderType = trkOrderTypes[orderFullID];
    let steps;
    if (orderType === "takeaway-online") steps = STEPS_TAKEAWAY_ONLINE;
    else if (orderType === "takeaway") steps = STEPS_TAKEAWAY;
    else if (orderType === "online") steps = STEPS_ONLINE_PAY;
    else steps = STEPS_NORMAL;

    if (!document.getElementById("trkPulseStyle")) {
        const styleEl = document.createElement("style");
        styleEl.id = "trkPulseStyle";
        styleEl.textContent = `
            @keyframes trkPulse {
                0%   { box-shadow: 0 0 0 0   rgba(192,57,43,0.35); }
                70%  { box-shadow: 0 0 0 7px rgba(192,57,43,0);    }
                100% { box-shadow: 0 0 0 0   rgba(192,57,43,0);    }
            }
        `;
        document.head.appendChild(styleEl);
    }

    const card = document.createElement("div");
    card.id = "trkCard_" + orderFullID;
    card.style.cssText = [
        "background:#fff",
        "border-radius:18px",
        "border:1px solid #f0e0dd",
        "padding:18px 16px 14px",
        "margin-bottom:14px",
        "box-shadow:0 4px 12px rgba(0,0,0,0.05)",
        "position:relative",
        "overflow:hidden"
    ].join(";");

    card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <div style="display:flex; flex-direction:column;">
                <span style="font-size:13px;font-weight:700;color:#222;">تتبع طلبك</span>
                <div id="codeDisplay_${orderFullID}"
                     style="display:none; font-size:11px; color:#27ae60; font-weight:bold; margin-top:2px;">
                    كود الاستلام:
                    <span style="background:#e8f5e9; padding:2px 5px; border-radius:4px; border:1px dashed #27ae60;">
                        ${confirmationCode}
                    </span>
                </div>
            </div>
            <span style="font-size:10px;color:#aaa;background:#f9f9f9;padding:3px 10px;border-radius:20px;border:1px solid #eee; z-index: 11; position: relative;">
                رقم الطلب: <b style="color:#c0392b; font-family:monospace;">${orderFullID}</b>
            </span>
        </div>

        <div id="trkStepsArea_${orderFullID}" style="transition:filter .4s, opacity .4s;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;position:relative;margin-bottom:14px;">
                <div style="position:absolute;top:17px;right:8%;left:8%;height:3px;background:#f0f0f0;border-radius:2px;z-index:0;"></div>
                <div id="trkFill_${orderFullID}"
                     style="position:absolute;top:17px;right:8%;height:3px;background:#c0392b;
                            border-radius:2px;z-index:1;width:0%;transition:width .7s ease;"></div>
                ${steps.map((step, i) => `
                <div style="display:flex;flex-direction:column;align-items:center;gap:5px;flex:1;z-index:2;">
                    <div id="trkDot_${orderFullID}_${i}"
                         class="bx ${step.icon}"
                         style="width:34px;height:34px;border-radius:50%;background:#f0f0f0;
                                border:2px solid #e0e0e0;display:flex;align-items:center;
                                justify-content:center;font-size:17px;line-height:1;
                                transition:background .4s,border-color .4s,color .4s;color:#bbb;">
                    </div>
                    <div id="trkLbl_${orderFullID}_${i}"
                         style="font-size:9px;color:#bbb;font-weight:700;text-align:center;">
                        ${step.key}
                    </div>
                </div>
                `).join("")}
            </div>

            <div id="payBanner_${orderFullID}"
                 style="display:none; align-items:center; gap:8px;
                        padding:10px 14px; border-radius:12px;
                        border:1px dashed #f39c12; margin-bottom:6px;">
            </div>
        </div>

        <div id="trkOverlay_${orderFullID}"
             style="display:none; position:absolute; inset:0;
                    background:rgba(255,255,255,0.6);
                    backdrop-filter:blur(5px); -webkit-backdrop-filter:blur(5px);
                    border-radius:18px; z-index:10;
                    align-items:center; justify-content:center;">
        </div>

        <div id="trkNote_${orderFullID}" style="font-size:10px;color:#ccc;text-align:center;"></div>

        <button onclick="showInvoice('${orderFullID}')"
          style="width:100%;max-width:280px;margin-top:10px;padding:9px 0;
                 background:transparent;border:1.5px dashed #c0392b;
                 border-radius:10px;color:#c0392b;font-size:12px;
                 font-weight:700;cursor:pointer;display:flex;
                 align-items:center;justify-content:center;gap:6px; margin:auto">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2.5"
               stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
          عرض الفاتورة
        </button>
    `;

    container.appendChild(card);
    trkUpdateCard(orderFullID, "استلام");

    db.ref("orders/" + orderFullID).on("value", snapshot => {
        const data = snapshot.val();
        if (data && data.status) {
            trkUpdateCard(orderFullID, data.status);
        }
    });
}

(function initTrackingFromStorage() {
    if (!document.getElementById("trkRemoveStyle")) {
        const styleEl = document.createElement("style");
        styleEl.id = "trkRemoveStyle";
        styleEl.textContent = `
            #trkContainer > div {
                transition: all 0.5s ease-out;
            }
        `;
        document.head.appendChild(styleEl);
    }

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);

        if (key && key.startsWith(`activeOrder_${BRANCH_ID}_`)) {
            try {
                const orderData = JSON.parse(localStorage.getItem(key));

                if (orderData && orderData.code && orderData.confirm) {
                    addTrackCard(
                        orderData.code,
                        orderData.confirm,
                        orderData.type === "online" || orderData.type === "takeaway-online",
                        orderData.type === "takeaway" || orderData.type === "takeaway-online"
                    );

                    db.ref("orders/" + orderData.code + "/status").once("value").then(snapshot => {
                        if (snapshot.exists()) {
                            trkUpdateCard(orderData.code, snapshot.val());
                        }
                    });

                    startWatchingOrder(orderData.code);
                }
            } catch (error) {}
        }
    }

    checkAndRemoveOldOrders();
    setInterval(checkAndRemoveOldOrders, 60000);
})();
