let cart = [];

function sanitizeCartAddons(rawAddons, allowedIds) {
    if (!Array.isArray(rawAddons)) return [];
    const allowedList = Array.isArray(ADDONS) ? ADDONS : [];

    return rawAddons.reduce((acc, a) => {
        if (!a || typeof a.id === "undefined") return acc;
        if (typeof a.qty !== "number" || a.qty <= 0) return acc;

        const realAddon = allowedList.find(x => x.id === a.id);
        if (!realAddon || realAddon.active === false) return acc;
        if (Array.isArray(allowedIds) && allowedIds.length && !allowedIds.includes(a.id)) return acc;

        acc.push({
            id: realAddon.id,
            name: realAddon.name,
            price: realAddon.price,
            qty: Math.min(a.qty, 20)
        });
        return acc;
    }, []);
}

function loadCart() {
    try {
        const raw = localStorage.getItem(`my_factory_cart_${BRANCH_ID}`);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return;

        cart = parsed.filter(item => {
            if (!item || typeof item.id === "undefined") return false;
            if (typeof item.qty !== "number" || item.qty <= 0) return false;
            item.qty = Math.min(item.qty, 50);

            const realProduct = PRODUCTS.find(p => p.id === item.id);
            if (realProduct) {
                const realSize = realProduct.sizes.find(s => s.name === item.size)
                              || realProduct.sizes[0];
                item.price = realSize.price;
                item.size = realSize.name;
                item.img = realProduct.img;
                item.name = realProduct.name;
                item.addons = sanitizeCartAddons(item.addons, realProduct.allowedAddons);
            } else {
                item.addons = [];
            }
            return true;
        });
    } catch (e) {
        cart = [];
    }
}

function getAddonsTotal(item) {
    if (!item || !Array.isArray(item.addons)) return 0;
    return item.addons.reduce((sum, a) => sum + (a.price * a.qty), 0);
}

function getItemUnitTotal(item) {
    return (item.price || 0);
}

function getItemLineTotal(item) {
    return ((item.price || 0) * (item.qty || 0)) + getAddonsTotal(item);
}

function addonsSignature(addons) {
    if (!Array.isArray(addons) || !addons.length) return "";
    return addons
        .map(a => `${a.id}:${a.qty}`)
        .sort()
        .join("|");
}

function consolidateCart() {
    const newCart = [];
    cart.forEach(item => {
        const sig = addonsSignature(item.addons);
        const dup = newCart.find(i =>
            i.id === item.id && i.size === item.size && i.note === item.note &&
            addonsSignature(i.addons) === sig
        );
        dup ? (dup.qty = Math.min(dup.qty + item.qty, 50)) : newCart.push({ ...item });
    });
    cart.length = 0;
    cart.push(...newCart);
}

function deleteItem(index) {
    if (index < 0 || index >= cart.length) return;
    const item = cart.splice(index, 1)[0];
    updateCartUI();
    showProductToast(item, "error");
}

function changeQty(index, delta) {
    if (index < 0 || index >= cart.length) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    } else if (cart[index].qty > 50) {
        cart[index].qty = 50;
    }
    updateCartUI();
}

function updateCartUI() {
    localStorage.setItem(`my_factory_cart_${BRANCH_ID}`, JSON.stringify(cart));
    document.getElementById("cartBadgeCount").innerText = cart.reduce((a, b) => a + b.qty, 0);

    let total = 0;
    document.getElementById("cartItemsList").innerHTML = cart.map((item, index) => {
        const itemTotal = getItemLineTotal(item);
        total += itemTotal;

        const addonsHtml = (item.addons && item.addons.length)
            ? `<div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:4px; cursor:pointer" onclick="editItemNote(${index})">
                   ${item.addons.map(a => `
                       <span style="display:inline-flex; align-items:center; gap:3px;
                                    background:#fff3ee; border:1px solid #f0c5b3;
                                    border-radius:6px; padding:2px 7px; font-size:11px; color:#b7410e; font-weight:700;">
                           <i class='bx bx-plus' style="font-size:9px;"></i>${a.name}
                           ${a.qty > 1 ? `<span style="background:#b7410e;color:#fff;border-radius:4px;padding:0 4px;font-size:10px;">×${a.qty}</span>` : ""}
                           <span style="color:#999; font-weight:400;">+${a.price * a.qty}ج</span>
                       </span>`).join("")}
               </div>`
            : "";

        return `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}" onerror="this.onerror=null;this.src='assets/img/logo.png'">
                <div style="flex:1">
                    <h4 style="font-size:14px">${item.name} (${item.size})</h4>
                    <div style="margin-top:2px">
                        ${item.note
                            ? `<p style="font-size:11px;color:#b7410e;margin:0;cursor:pointer"
                                  onclick="editItemNote(${index})">
                                   <i class='bx bx-edit-alt'></i> ملحوظة: ${item.note}
                               </p>`
                            : `<button onclick="editItemNote(${index})"
                                       style="background:none;border:none;color:#888;font-size:10px;
                                              padding:0;cursor:pointer;text-decoration:underline">
                                   + إضافة ملحوظة / إضافات
                               </button>`
                        }
                    </div>
                    ${addonsHtml}
                    <div style="font-weight:bold;color:#b7410e;font-size:13px;margin-top:2px">
                        ${itemTotal} ج.م
                    </div>
                    <div class="qty-box" style="margin-top:5px;width:fit-content;background:var(--bg)">
                        <button onclick="changeQty(${index}, 1)"
                                style="border:none;cursor:pointer;color:var(--text);background:none">+</button>
                        <span>${item.qty}</span>
                        <button onclick="changeQty(${index}, -1)"
                                style="border:none;cursor:pointer;color:var(--text);background:none">-</button>
                    </div>
                </div>
                <i class='bx bx-trash remove-item' onclick="deleteItem(${index})"></i>
            </div>`;
    }).join("");

    document.getElementById("totalPrice").innerText = total + " ج.م";
}

function toggleCart() {
    document.getElementById("cartPanel").classList.toggle("active");
    document.getElementById("cartOverlay").classList.toggle("active");
}
