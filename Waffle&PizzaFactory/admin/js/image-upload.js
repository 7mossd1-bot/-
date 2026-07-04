function compressImage(file, maxW, q) {
    return new Promise((res, rej) => {
        const r = new FileReader();
        r.readAsDataURL(file);
        r.onload = e => {
            const img = new Image();
            img.src = e.target.result;
            img.onload = () => {
                const c = document.createElement("canvas");
                let w = img.width, h = img.height;
                if (w > maxW) { h = (maxW / w) * h; w = maxW; }
                c.width = w; c.height = h;
                c.getContext("2d").drawImage(img, 0, 0, w, h);
                res(c.toDataURL("image/webp", q));
            };
        };
        r.onerror = rej;
    });
}

async function uploadImage(input, idx) {
    const file = input.files[0]; if (!file) return;
    const sb = document.getElementById("status-bar");
    const oldImg = PRODUCTS[idx].img;
    sb.className = "syncing"; sb.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> ضغط الصورة...";
    const compressed = await compressImage(file, 800, 0.7);
    const content = compressed.split(",")[1];

    if (oldImg && oldImg.startsWith("../images/")) {
        const imgPath = oldImg.replace("../", "");
        await githubDeleteIfExists(imgPath, "Delete old image");
    }

    const fn = `img_${Date.now()}.webp`;
    sb.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> رفع الصورة...";
    try {
        const r = await githubPutBase64(`images/${fn}`, content, "Upload image");
        if (r.ok) {
            const url = `../images/${fn}`;
            const repoPath = `images/${fn}`;
            PRODUCTS[idx].img = url;

            // نخزن الصورة المضغوطة في الكاش مباشرة بنفس مفتاح المسار الجديد
            // كده أي رندر جاي (كارت أو مودال) هياخدها فوراً من الكاش من غير حتى استدعاء GitHub تاني
            setCachedImageUrl(repoPath, compressed);

            const modalImgEl = document.getElementById(`modal-prev-${idx}`);
            if (modalImgEl) modalImgEl.src = compressed;
            const cardImgEl = document.getElementById(`prev-${idx}`);
            if (cardImgEl) cardImgEl.src = compressed;

            sb.className = ""; sb.innerHTML = "<i class='bx bx-check-circle'></i> تم الرفع";
        }
    } catch (e) {
        sb.innerHTML = "❌ خطأ في الرفع";
    }
}