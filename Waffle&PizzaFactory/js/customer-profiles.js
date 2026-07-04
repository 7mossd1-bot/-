const PROFILES_KEY = "wf_saved_profiles";
const PROFILE_ICONS = [
    "bx bx-user",
    "bx bxs-user",
    "bx bx-user-circle",
    "bx bxs-user-circle",
    "bx bx-user-pin",
    "bx bx-id-card",
    "bx bxs-id-card",
    "bx bx-user-check",
    "bx bx-group",
    "bx bxs-heart"
];

let _profiles = [];
let _profileSel = null;
let _profileEditIdx = null;
let _profileActiveIcon = PROFILE_ICONS[0];

function profilesLoad() {
    try {
        const raw = localStorage.getItem(PROFILES_KEY);
        _profiles = raw ? JSON.parse(raw) : [];
    } catch { _profiles = []; }
}

function profilesSave() {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(_profiles));
}

function profilesRender() {
    const list = document.getElementById("profileList");
    const count = document.getElementById("profileCountLabel");
    const useBtn = document.getElementById("profileUseBtn");
    if (!list) return;

    if (count) count.textContent = _profiles.length
        ? `${_profiles.length} محفوظ`
        : "لا يوجد";

    if (useBtn) useBtn.disabled = _profileSel === null || !_profiles.length;

    if (!_profiles.length) {
        list.innerHTML = `<div class="prof-empty">لا توجد بيانات محفوظة — أضف بياناتك الأول</div>`;
        return;
    }

    list.innerHTML = _profiles.map((p, i) => `
        <div class="prof-card${_profileSel === i ? " prof-selected" : ""}" onclick="profileSelect(${i})">
            <div class="prof-radio"><div class="prof-radio-dot"></div></div>
            <div class="prof-avatar"><i class='${p.icon || "bx bx-user"}'></i></div>
            <div style="flex:1;min-width:0">
                <div class="prof-name">${p.name}</div>
                <div class="prof-phone">${p.phone}</div>
                ${_profileSel === i ? `<span class="prof-chip">✓ محدد</span>` : ""}
            </div>
            <div style="display:flex;gap:4px">
                <button class="addr-btn-icon" onclick="event.stopPropagation();profileEdit(${i})" title="تعديل"><i class='bx bx-edit'></i></button>
                <button class="addr-btn-icon addr-del" onclick="event.stopPropagation();profileDelete(${i})" title="حذف"><i class='bx bx-trash'></i></button>
            </div>
        </div>`).join("");
}

function profilesRenderIcons() {
    const g = document.getElementById("profileIconGrid");
    if (!g) return;
    g.innerHTML = PROFILE_ICONS.map(ic => `
        <button class="addr-icon-btn${ic === _profileActiveIcon ? " addr-icon-active" : ""}"
                onclick="profilePickIcon('${ic}')">
            <i class='${ic}'></i>
        </button>`).join("");
}

function profilePickIcon(ic) { _profileActiveIcon = ic; profilesRenderIcons(); }
function profileSelect(i) { _profileSel = i; profilesRender(); }

function profileToggleForm() {
    _profileEditIdx = null;
    _profileActiveIcon = PROFILE_ICONS[0];
    document.getElementById("profileFName").value = "";
    document.getElementById("profileFPhone").value = "";
    profilesRenderIcons();
    const fw = document.getElementById("profileFormWrap");
    fw.classList.toggle("open");
}

function profileCancelForm() {
    document.getElementById("profileFormWrap").classList.remove("open");
    _profileEditIdx = null;
}

function profileEdit(i) {
    _profileEditIdx = i;
    const p = _profiles[i];
    _profileActiveIcon = p.icon || PROFILE_ICONS[0];
    document.getElementById("profileFName").value = p.name;
    document.getElementById("profileFPhone").value = p.phone;
    profilesRenderIcons();
    document.getElementById("profileFormWrap").classList.add("open");
}

function profileSaveForm() {
    const name = document.getElementById("profileFName").value.trim();
    const phone = document.getElementById("profileFPhone").value.trim();

    if (!name || !phone) {
        const bad = document.getElementById(name ? "profileFPhone" : "profileFName");
        bad.style.borderColor = "#e74c3c";
        setTimeout(() => {
            document.getElementById("profileFName").style.borderColor = "";
            document.getElementById("profileFPhone").style.borderColor = "";
        }, 1500);
        return;
    }

    if (_profileEditIdx !== null) {
        _profiles[_profileEditIdx] = { name, phone, icon: _profileActiveIcon };
    } else {
        _profiles.push({ name, phone, icon: _profileActiveIcon });
        _profileSel = _profiles.length - 1;
    }
    profilesSave();
    profileCancelForm();
    profilesRender();
}

function profileDelete(i) {
    _profiles.splice(i, 1);
    if (_profileSel === i) _profileSel = _profiles.length ? 0 : null;
    else if (_profileSel > i) _profileSel--;
    profilesSave();
    profilesRender();
}

function profileApplySelected() {
    if (_profileSel === null || !_profiles[_profileSel]) return;
    const p = _profiles[_profileSel];

    const nameEl = document.getElementById("custName");
    const phoneEl = document.getElementById("custPhone");
    if (nameEl) nameEl.value = p.name;
    if (phoneEl) phoneEl.value = p.phone;

    showStatusToast("تم", `أهلاً ${p.name}! تم ملء بياناتك`, "success");

    const panel = document.getElementById("profilePanel");
    if (panel) panel.classList.remove("open");
}

function maybeSaveCustomerProfile() {
    const name = document.getElementById("custName")?.value.trim() || "";
    const phone = document.getElementById("custPhone")?.value.trim() || "";
    if (!name || !phone) return;

    const exists = _profiles.find(p => p.phone === phone);
    if (!exists) {
        _profiles.push({ name, phone, icon: PROFILE_ICONS[0] });
        profilesSave();
        profilesRender();
    }
}

function initProfiles() {
    profilesLoad();
    profilesRender();
    profilesRenderIcons();
}
