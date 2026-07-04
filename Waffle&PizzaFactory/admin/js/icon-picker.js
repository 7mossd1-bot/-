const CATEGORY_ICONS_BOXICONS = [
  { id: "bx-category", label: "الكل" },
  { id: "bxs-hot", label: "الأكثر مبيعاً" },
  { id: "bxs-offer", label: "عروض " },
  { id: "bx-bulb", label: "جديد" },
  { id: "bxs-star", label: "مميز" },
  { id: "bxs-hide", label: "مخفي" },

  { id: "bx-restaurant", label: "مطعم" },
  { id: "bx-store", label: "متجر" },
  { id: "bx-food-menu", label: "منيو" },
  { id: "bx-food-tag", label: "تصنيف أكل" },

  { id: "bxs-dish", label: "طبق رئيسي" },
  { id: "bxs-bowl-hot", label: "شوربة / طبق ساخن" },
  { id: "bxs-bowl-rice", label: "أرز" },
  { id: "bx-fridge", label: "ثلاجة / مبردات" },
  { id: "bx-coffee", label: "قهوة" },
  { id: "bx-coffee-togo", label: "مشروب سفري" },
  { id: "bx-drink", label: "مشروب" },
  { id: "bxs-baguette", label: "خبز ومخبوزات" },
  { id: "bxs-cheese", label: "أجبان" },
  { id: "bx-cake", label: "حلويات" },
  { id: "bx-cookie", label: "بسكويت" },
  { id: "bxs-lemon", label: "حمضيات / فواكه" },
  { id: "bxs-popsicle", label: "آيس كريم" },
];

const CATEGORY_ICONS_EMOJI = [
  { id: "🔥", label: "عروض / الأكثر مبيعاً" },
  { id: "🆕", label: "جديد" },
  { id: "⭐", label: "مميز" },

  { id: "🍕", label: "بيتزا" },
  { id: "🍔", label: "برجر" },
  { id: "🌮", label: "تاكو" },
  { id: "🌯", label: "شاورما / راب" },
  { id: "🥙", label: "ساندوتش" },
  { id: "🍞", label: "خبز" },

  { id: "🍗", label: "فراخ" },
  { id: "🍖", label: "مشويات" },
  { id: "🥩", label: "لحوم" },
  { id: "🥓", label: "بيكون" },

  { id: "🍟", label: "بطاطس" },
  { id: "🍝", label: "مكرونة" },
  { id: "🥗", label: "سلطة" },
  { id: "🍛", label: "أرز" },
  { id: "🍳", label: "بيض" },
  { id: "🧀", label: "جبنة" },

  { id: "🍣", label: "سوشي" },
  { id: "🦐", label: "مأكولات بحرية" },

  { id: "🧇", label: "وافل" },
  { id: "🥞", label: "بان كيك" },
  { id: "🍰", label: "كيك" },
  { id: "🍩", label: "دونات" },
  { id: "🍪", label: "بسكويت" },
  { id: "🍦", label: "آيس كريم" },
  { id: "🍫", label: "شوكولاتة" },

  { id: "🥤", label: "مشروبات" },
  { id: "☕", label: "قهوة" },
  { id: "🧃", label: "عصير" },
  { id: "🧉", label: "شاي / أعشاب" },
];

let _catIconPickerTarget = null;

function isBoxiconClass(icon) {
  return /^bxs?-|^bxl-/.test(icon || "");
}

function slugifyCategoryName(name) {
  return name
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-zA-Z0-9-]/g, "");
}

function renderCatIconDisplay(icon) {
  if (!icon) return `<i class="bx bx-category"></i>`;
  return isBoxiconClass(icon) ? `<i class="bx ${icon}"></i>` : icon;
}

function openCatIconPicker(target) {
  _catIconPickerTarget = target;
  const grid = document.getElementById("catIconPickerGrid");
  const current =
    target === "new"
      ? document.getElementById("newCatIcon").value
      : MENU_CATEGORIES[target].icon;

  const boxiconButtons = CATEGORY_ICONS_BOXICONS.map(
    (ic) => `
        <button type="button" class="cat-icon-pick${ic.id === current ? " selected" : ""}"
                onclick="chooseCatIcon('${ic.id}')" title="${ic.label}">
            <i class="bx ${ic.id}"></i>
        </button>`,
  ).join("");

  const emojiButtons = CATEGORY_ICONS_EMOJI.map(
    (ic) => `
        <button type="button" class="cat-icon-pick cat-icon-pick-emoji${ic.id === current ? " selected" : ""}"
                onclick="chooseCatIcon('${ic.id}')" title="${ic.label}">
            ${ic.id}
        </button>`,
  ).join("");

  grid.innerHTML = `
<div class="picker-container">
    <div class="cat-icon-group">
        <div class="cat-icon-group-label">أيقونات</div>
        <div class="cat-icon-picker-grid">${boxiconButtons}</div>
    </div>

    <div class="cat-icon-group">
        <div class="cat-icon-group-label">إيموجي</div>
        <div class="cat-icon-picker-grid">${emojiButtons}</div>
    </div>
</div>
    `;

  document.getElementById("catIconPickerModal").classList.add("open");
}

function closeCatIconPicker() {
  document.getElementById("catIconPickerModal").classList.remove("open");
  _catIconPickerTarget = null;
}

function chooseCatIcon(iconId) {
  if (_catIconPickerTarget === "new") {
    document.getElementById("newCatIcon").value = iconId;
    document.getElementById("newCatIconPreview").innerHTML =
      renderCatIconDisplay(iconId);
  } else if (_catIconPickerTarget !== null) {
    MENU_CATEGORIES[_catIconPickerTarget].icon = iconId;
    refreshCatPreview();
    renderCatManager();
  }
  closeCatIconPicker();
}
