async function loadCategoriesAdmin() {
    try {
        const res = await githubGetFileWithCacheBust(catsPath);
        if (!res.ok) throw new Error("no file");
        const data = await res.json();
        const jsCode = await decodeGithubFileContent(data.content);
        eval(jsCode.replace(/^(const\s+)?MENU_CATEGORIES\s*=/m, "MENU_CATEGORIES ="));
    } catch (e) {
        MENU_CATEGORIES = [
            { label: "كل الأصناف", value: "all", icon: "bx-category" },
            { label: "عروض حصرية", value: "isOffer", icon: "🔥" },
            { label: "الأكثر مبيعاً", value: "isHot", icon: "🔥" },
            { label: "جديد", value: "isNew", icon: "🆕" },
            { label: "بيتزا", value: "بيتزا", icon: "🍕" },
            { label: "وافل", value: "وافل", icon: "🧇" },
            { label: "برجر", value: "برجر", icon: "🍔" },
            { label: "كريب", value: "كريب", icon: "🌮" },
            { label: "مقبلات", value: "مقبلات", icon: "🍟" },
            { label: "مشروبات", value: "مشروبات", icon: "🥤" }
        ];
    }
}

function renderCatManager() {
    const list = document.getElementById("catList");
    list.innerHTML = MENU_CATEGORIES.map((cat, i) => `
        <div class="cat-item" data-index="${i}" draggable="true"
            ondragstart="catDragStart(event,${i})" ondragover="catDragOver(event)" ondrop="catDrop(event,${i})">
            <i class='bx bx-menu drag-handle'></i>
            <button type="button" class="cat-icon-btn" onclick="openCatIconPicker(${i})" title="تغيير الأيقونة">
                ${renderCatIconDisplay(cat.icon)}
            </button>
            <div class="cat-item-fields">
                <input type="text" class="cat-item-label" value="${cat.label}" placeholder="اسم القسم"
                    oninput="onCatLabelInput(${i}, this.value)">
                <span class="cat-item-slug">${cat.value}</span>
            </div>
            <button class="btn-del-cat" onclick="deleteCat(${i})"><i class='bx bx-trash'></i></button>
        </div>`).join("");
    refreshCatPreview();
}

function onCatLabelInput(i, value) {
    MENU_CATEGORIES[i].label = value;
    MENU_CATEGORIES[i].value = slugifyCategoryName(value);
    renderCatManager();
}

function refreshCatPreview() {
    document.getElementById("catPreview").innerHTML = MENU_CATEGORIES.map((c, i) =>
        `<span class="preview-pill ${i === 0 ? "first" : ""}">${renderCatIconDisplay(c.icon)} ${c.label}</span>`).join("");
}

function addCategory() {
    const l = document.getElementById("newCatLabel").value.trim();
    const ic = document.getElementById("newCatIcon").value.trim() || "bx-category";
    if (!l) return showToast("أدخل اسم القسم", "error");

    const v = slugifyCategoryName(l);
    if (!v) return showToast("اسم القسم لازم يحتوي على حروف أو أرقام", "error");

    MENU_CATEGORIES.push({ label: l, value: v, icon: ic });
    document.getElementById("newCatLabel").value = "";
    document.getElementById("newCatIcon").value = "";
    document.getElementById("newCatIconPreview").innerHTML = renderCatIconDisplay("bx-category");
    renderCatManager();
    showToast(`تمت إضافة "${l}"`, "success");
}

function deleteCat(i) {
    if (!confirm(`حذف قسم "${MENU_CATEGORIES[i].label}"؟`)) return;
    MENU_CATEGORIES.splice(i, 1);
    renderCatManager();
}

let catDragIdx = null;
function catDragStart(e, i) { catDragIdx = i; e.dataTransfer.effectAllowed = "move"; }
function catDragOver(e) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; }
function catDrop(e, to) {
    e.preventDefault();
    if (catDragIdx === null || catDragIdx === to) return;
    const mv = MENU_CATEGORIES.splice(catDragIdx, 1)[0];
    MENU_CATEGORIES.splice(to, 0, mv);
    catDragIdx = null;
    renderCatManager();
}

async function saveCatsToGitHub() {
    const sb = document.getElementById("status-bar");
    sb.className = "syncing"; sb.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> طلب كود الأمان...";
    const sent = await sendTelegramPin();
    if (sent) {
        pendingSaveType = "categories";
        sb.innerHTML = "<i class='bx bx-time'></i> بانتظار رمز التأكيد...";
        openOtp();
    } else {
        alert("فشل إرسال الكود");
    }
}

async function executeActualCatSave() {
    toggleLoader(true);
    const sb = document.getElementById("status-bar");
    sb.className = "syncing"; sb.innerHTML = "<i class='bx bx-cloud-upload'></i> جاري حفظ الأقسام...";
    try {
        let sha = null;
        const gr = await githubGetFile(catsPath);
        if (gr.ok) { const d = await gr.json(); sha = d.sha; }

        const jsCode = "MENU_CATEGORIES = " + JSON.stringify(MENU_CATEGORIES, null, 2) + ";";
        const pr = await githubPutFile(catsPath, jsCode, "Update Categories", sha);

        if (pr.ok) {
            showToast("تم حفظ الأقسام ✅", "success");
            sb.className = ""; sb.innerHTML = "<i class='bx bx-check-circle'></i> تم الحفظ";
        }
    } catch (e) {
        showToast("خطأ في حفظ الأقسام", "error");
    } finally {
        toggleLoader(false);
    }
}
