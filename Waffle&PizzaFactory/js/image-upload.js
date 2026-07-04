window._compressedScreenshot = null;

function previewImage(input) {
    const preview = document.getElementById("screenshotPreview");
    const placeholder = document.getElementById("uploadPlaceholder");
    const removeBtn = document.getElementById("removeBtnContainer");

    if (!input.files?.[0]) return;

    window._compressedScreenshot = null;

    const file = input.files[0];

    placeholder.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; gap:10px;">
            <i class='bx bx-loader-alt bx-spin' style="font-size:30px; color:#b7410e;"></i>
            <span style="font-size:13px; color:#888;">جاري معالجة الصورة...</span>
            <div style="width:100%; background:#f0f0f0; border-radius:10px; height:6px; overflow:hidden;">
                <div id="uploadProgressBar" style="height:100%; background:#b7410e; border-radius:10px; width:0%; transition:width 0.2s ease;"></div>
            </div>
        </div>
    `;
    placeholder.style.display = "flex";
    preview.style.display = "none";

    let progress = 0;
    const progressInterval = setInterval(() => {
        const bar = document.getElementById("uploadProgressBar");
        if (bar && progress < 85) {
            progress += Math.random() * 18;
            bar.style.width = Math.min(progress, 85) + "%";
        }
    }, 80);

    let settled = false;

    const stuckTimer = setTimeout(() => {
        if (settled) return;
        settled = true;
        clearInterval(progressInterval);
        placeholder.innerHTML = `
            <i class='bx bx-error-circle' style="color:#e74c3c;"></i>
            <span style="color:#e74c3c;">معالجة الصورة استغرقت وقتاً طويلاً، حاول مرة أخرى</span>
        `;
    }, 12000);

    compressAndGetBase64(file)
        .catch(() => getBase64(file))
        .then(base64 => {
            if (settled) return;
            settled = true;
            clearTimeout(stuckTimer);
            clearInterval(progressInterval);

            window._compressedScreenshot = base64;

            const bar = document.getElementById("uploadProgressBar");
            if (bar) bar.style.width = "100%";

            setTimeout(() => {
                preview.src = base64;
                preview.style.display = "block";
                placeholder.style.display = "none";
                placeholder.innerHTML = `
                    <i class='bx bx-cloud-upload'></i>
                    <span>ارفق صورة التحويل (Screen)</span>
                `;
                removeBtn.style.display = "block";
            }, 250);
        })
        .catch(() => {
            if (settled) return;
            settled = true;
            clearTimeout(stuckTimer);
            clearInterval(progressInterval);
            placeholder.innerHTML = `
                <i class='bx bx-error-circle' style="color:#e74c3c;"></i>
                <span style="color:#e74c3c;">فشل في معالجة الصورة، حاول مرة أخرى</span>
            `;
        });
}

function removeSelectedImage() {
    document.getElementById("payScreenshot").value = "";
    document.getElementById("screenshotPreview").style.display = "none";
    document.getElementById("removeBtnContainer").style.display = "none";
    window._compressedScreenshot = null;
    const placeholder = document.getElementById("uploadPlaceholder");
    placeholder.innerHTML = `
        <i class='bx bx-cloud-upload'></i>
        <span>ارفق صورة التحويل (Screen)</span>
    `;
    placeholder.style.display = "flex";
}

function withTimeout(promise, ms, label = "العملية") {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new Error(`${label} استغرقت وقتاً طويلاً (timeout)`));
        }, ms);

        promise.then(
            (val) => { clearTimeout(timer); resolve(val); },
            (err) => { clearTimeout(timer); reject(err); }
        );
    });
}

function compressAndGetBase64(file, maxWidth = 1200, quality = 0.75) {
    const core = new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = e => {
            const img = new Image();
            img.onerror = reject;
            img.onload = () => {
                try {
                    const canvas = document.createElement("canvas");
                    let w = img.width;
                    let h = img.height;
                    if (w > maxWidth) {
                        h = Math.round(h * maxWidth / w);
                        w = maxWidth;
                    }
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, w, h);
                    resolve(canvas.toDataURL("image/jpeg", quality));
                } catch (err) {
                    reject(err);
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });

    return withTimeout(core, 8000, "معالجة الصورة");
}

function getBase64(file) {
    const core = new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = err => reject(err);
    });

    return withTimeout(core, 8000, "قراءة الصورة");
}
