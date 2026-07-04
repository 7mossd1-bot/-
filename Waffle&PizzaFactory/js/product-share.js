function encodeCat(value) {
    const bytes = new TextEncoder().encode("cat-" + value);
    const binString = String.fromCodePoint(...bytes);
    return btoa(binString).replace(/=/g, "");
}

function decodeCat(encoded) {
    try {
        const padded = encoded + "==".slice(0, (4 - encoded.length % 4) % 4);
        const decoded = new TextDecoder().decode(
            Uint8Array.from(atob(padded), m => m.codePointAt(0))
        );
        return decoded.startsWith("cat-") ? decoded.replace("cat-", "") : null;
    } catch (e) {
        console.error("decodeCat error:", e);
        return null;
    }
}

function shareCat(value, label) {
    const url = `${location.origin}${location.pathname}?cat=${encodeCat(value)}`;
    if (navigator.share) {
        navigator.share({
            title: `${label} - Waffle Factory`,
            text: `شوف قسم ${label} من Waffle Factory `,
            url,
        }).catch(() => copyToClip(url));
    } else {
        copyToClip(url);
    }
}

function encodeProductLink(id) { return btoa("item-" + id).replace(/=/g, ""); }

function decodeProductLink(enc) {
    try { return atob(enc).split("item-")[1]; } catch { return null; }
}

function shareProduct(name, id) {
    const url = `${location.origin}${location.pathname}?p=${encodeProductLink(id)}`;
    if (navigator.share) {
        navigator.share({ title: name, text: `جرب ${name} من Waffle Factory `, url })
            .catch(() => copyToClip(url));
    } else {
        copyToClip(url);
    }
}

function initBlurEffect() {
    const encodedId = new URLSearchParams(location.search).get("p");
    if (!encodedId) return;

    const productId = decodeProductLink(encodedId);
    if (!productId) return;

    setTimeout(() => {
        const el = document.getElementById("prod-" + productId);
        if (!el) return;
        document.body.classList.add("is-sharing-active");
        el.classList.add("focus-item");
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        showStatusToast("طلبك هنا", "تم تحديد الوجبة المطلوبة بنجاح", "info");
        document.addEventListener("mousedown", () => {
            document.body.classList.remove("is-sharing-active");
            el.classList.remove("focus-item");
            history.replaceState({}, "", location.pathname);
        }, { once: true });
    }, 800);
}
