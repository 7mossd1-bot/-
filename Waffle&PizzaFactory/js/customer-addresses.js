const ADDRESS_KEY = "wf_addresses";
const ADDRESS_ICONS = [
    "bx bx-home",
    "bx bxs-home",
    "bx bx-building",
    "bx bx-store",
    "bx bx-map-pin",
    "bx bx-dumbbell",
    "bx bx-plus-medical",
    "bx bx-swim",
    "bx bx-cart",
    "bx bxs-heart"
];

let _addrList = [];
let _addrSelected = null;
let _addrEditIdx = null;
let _addrActiveIcon = ADDRESS_ICONS[0];

function addrLoad() {
    try {
        const raw = localStorage.getItem(ADDRESS_KEY);
        _addrList = raw ? JSON.parse(raw) : [];
    } catch { _addrList = []; }
}

function addrSave() {
    localStorage.setItem(ADDRESS_KEY, JSON.stringify(_addrList));
}

function addrRender() {
    const list = document.getElementById("addrList");
    const count = document.getElementById("addrCountLabel");
    const useBtn = document.getElementById("addrUseBtn");
    if (!list) return;

    if (count) count.textContent = _addrList.length
        ? `${_addrList.length} عنوان محفوظ`
        : "لا توجد عناوين محفوظة";

    if (useBtn) useBtn.disabled = _addrSelected === null || !_addrList.length;

    if (!_addrList.length) {
        list.innerHTML = `<div style="padding:1.2rem;text-align:center;font-size:13px;color:var(--color-text-secondary)">لا توجد عناوين بعد — أضف عنوانك الأول</div>`;
        return;
    }

    list.innerHTML = _addrList.map((a, i) => `
        <div class="addr-card${_addrSelected === i ? " addr-selected" : ""}"
             onclick="addrSelect(${i})">
            <div class="addr-radio"><div class="addr-radio-dot"></div></div>
            <div class="addr-icon-circle"><i class='${a.icon || "bx bx-map-pin"}'></i></div>
            <div style="flex:1;min-width:0">
                <div class="addr-label">${a.label}</div>
                <div class="addr-text">${a.address}</div>
                ${_addrSelected === i ? `<span class="addr-chip">✓ محدد</span>` : ""}
            </div>
            <div style="display:flex;gap:4px;align-items:center">
                <button class="addr-btn-icon" onclick="event.stopPropagation();addrEdit(${i})" title="تعديل"><i class='bx bx-edit'></i></button>
                <button class="addr-btn-icon addr-del" onclick="event.stopPropagation();addrDelete(${i})" title="حذف"><i class='bx bx-trash'></i></button>
            </div>
        </div>`).join("");
}

function addrRenderIcons() {
    const g = document.getElementById("addrIconGrid");
    if (!g) return;
    g.innerHTML = ADDRESS_ICONS.map(ic => `
        <button class="addr-icon-btn${ic === _addrActiveIcon ? " addr-icon-active" : ""}"
                onclick="addrPickIcon('${ic}')">
            <i class='${ic}'></i>
        </button>`).join("");
}

function addrPickIcon(ic) { _addrActiveIcon = ic; addrRenderIcons(); }
function addrSelect(i) { _addrSelected = i; addrRender(); }

function addrToggleForm() {
    _addrEditIdx = null;
    _addrActiveIcon = ADDRESS_ICONS[0];
    document.getElementById("addrFLabel").value = "";
    document.getElementById("addrFAddress").value = "";
    addrRenderIcons();
    const fw = document.getElementById("addrFormWrap");
    fw.classList.toggle("open");
}

function addrCancelForm() {
    document.getElementById("addrFormWrap").classList.remove("open");
    _addrEditIdx = null;
}

function addrEdit(i) {
    _addrEditIdx = i;
    const a = _addrList[i];
    _addrActiveIcon = a.icon || ADDRESS_ICONS[0];
    document.getElementById("addrFLabel").value = a.label;
    document.getElementById("addrFAddress").value = a.address;
    addrRenderIcons();
    document.getElementById("addrFormWrap").classList.add("open");
}

function addrSaveForm() {
    const label = document.getElementById("addrFLabel").value.trim();
    const address = document.getElementById("addrFAddress").value.trim();
    if (!label || !address) {
        const badEl = document.getElementById(label ? "addrFAddress" : "addrFLabel");
        badEl.style.borderColor = "#e74c3c";
        setTimeout(() => {
            document.getElementById("addrFLabel").style.borderColor = "";
            document.getElementById("addrFAddress").style.borderColor = "";
        }, 1500);
        return;
    }

    if (_addrEditIdx !== null) {
        _addrList[_addrEditIdx] = { label, address, icon: _addrActiveIcon };
    } else {
        _addrList.push({ label, address, icon: _addrActiveIcon });
        _addrSelected = _addrList.length - 1;
    }
    addrSave();
    addrCancelForm();
    addrRender();
}

function addrDelete(i) {
    _addrList.splice(i, 1);
    if (_addrSelected === i) _addrSelected = _addrList.length ? 0 : null;
    else if (_addrSelected > i) _addrSelected--;
    addrSave();
    addrRender();
}

function addrApplySelected() {
    if (_addrSelected === null || !_addrList[_addrSelected]) return;
    const a = _addrList[_addrSelected];
    const locInput = document.getElementById("custLoc");
    if (locInput) {
        locInput.value = a.address;
        locInput.readOnly = false;
        showStatusToast("تم", `تم اختيار عنوان: ${a.label}`, "success");
    }
    const panel = document.getElementById("addrPanel");
    if (panel) panel.classList.remove("open");
}

function initAddressBook() {
    addrLoad();
    addrRender();
    addrRenderIcons();
}
