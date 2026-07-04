function githubHeaders(extra = {}) {
    return { Authorization: `token ${token}`, ...extra };
}

async function githubGetFile(path) {
    const res = await fetch(
        `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${path}`,
        { headers: githubHeaders() }
    );
    return res;
}

async function githubGetFileWithCacheBust(path) {
    const res = await fetch(
        `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${path}?v=${Date.now()}`,
        { headers: githubHeaders() }
    );
    return res;
}

async function githubPutFile(path, jsCode, message, sha) {
    const content = btoa(unescape(encodeURIComponent(jsCode)));
    const body = { message, content };
    if (sha) body.sha = sha;
    return fetch(
        `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${path}`,
        {
            method: "PUT",
            headers: githubHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify(body)
        }
    );
}

async function githubPutBase64(path, base64Content, message) {
    return fetch(
        `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${path}`,
        {
            method: "PUT",
            headers: githubHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ message, content: base64Content })
        }
    );
}

async function githubDeleteIfExists(path, message) {
    try {
        const gf = await githubGetFile(path);
        if (gf.ok) {
            const fj = await gf.json();
            await fetch(
                `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${path}`,
                {
                    method: "DELETE",
                    headers: githubHeaders({ "Content-Type": "application/json" }),
                    body: JSON.stringify({ message, sha: fj.sha })
                }
            );
        }
    } catch (e) {}
}

async function decodeGithubFileContent(base64) {
    return decodeURIComponent(escape(atob(base64)));
}

// كاش بسيط في الذاكرة عشان منكررش طلبات لنفس الصورة
// بيخزن الـ Promise نفسه (مش بس النتيجة) عشان لو 5 كروت طلبوا نفس الصورة
// في نفس اللحظة، يتعمل طلب واحد بس لـ GitHub مش 5 طلبات متزامنة
const _imgDataUrlCache = {};

function guessMimeFromPath(path) {
    const ext = (path.split(".").pop() || "").toLowerCase();
    const map = {
        webp: "image/webp", png: "image/png", jpg: "image/jpeg",
        jpeg: "image/jpeg", gif: "image/gif", svg: "image/svg+xml"
    };
    return map[ext] || "image/webp";
}

// نحدد أقصى عدد طلبات متزامنة لـ GitHub API عشان منضربش rate limit
// لو فيه منتجات كتير وكل واحد بيطلب صورته في نفس اللحظة وقت الرندر
const _MAX_CONCURRENT_IMG_FETCHES = 3;
let _activeImgFetches = 0;
const _imgFetchQueue = [];

function _runNextQueuedFetch() {
    if (_activeImgFetches >= _MAX_CONCURRENT_IMG_FETCHES) return;
    const next = _imgFetchQueue.shift();
    if (!next) return;
    _activeImgFetches++;
    next().finally(() => {
        _activeImgFetches--;
        _runNextQueuedFetch();
    });
}

function _enqueueImgFetch(fn) {
    return new Promise((resolve) => {
        _imgFetchQueue.push(() => fn().then(resolve));
        _runNextQueuedFetch();
    });
}

async function _fetchImageOnce(repoPath, attempt = 1) {
    try {
        const res = await githubGetFile(repoPath);
        if (!res.ok) {
            // لو الملف لسه مش متاح (تأخير لحظي بعد الرفع) أو فيه rate limit مؤقت، نعيد المحاولة
            if (attempt < 3) {
                await new Promise(r => setTimeout(r, 500 * attempt));
                return _fetchImageOnce(repoPath, attempt + 1);
            }
            return null;
        }
        const data = await res.json();
        const mime = guessMimeFromPath(repoPath);
        return `data:${mime};base64,${data.content.replace(/\n/g, "")}`;
    } catch (e) {
        if (attempt < 3) {
            await new Promise(r => setTimeout(r, 500 * attempt));
            return _fetchImageOnce(repoPath, attempt + 1);
        }
        return null;
    }
}

// بيجيب الصورة من GitHub Contents API (بالتوكن) لأن الريبو Private
// وbيرجعها كـ data URL يصلح يتحط مباشرة في <img src="">
async function fetchImageAsDataUrl(repoPath) {
    if (_imgDataUrlCache[repoPath]) return _imgDataUrlCache[repoPath];

    const promise = _enqueueImgFetch(() => _fetchImageOnce(repoPath)).then(url => {
        if (url) {
            _imgDataUrlCache[repoPath] = url; // نخزن النتيجة النهائية (مش الـ promise) بعد النجاح
        } else {
            delete _imgDataUrlCache[repoPath]; // فشل؟ منسيبش promise فاشل محفوظ، نسمح بإعادة المحاولة لاحقاً
        }
        return url;
    });

    _imgDataUrlCache[repoPath] = promise; // نمسك الـ promise فوراً عشان نمنع التكرار
    return promise;
}

function invalidateImageCache(repoPath) {
    delete _imgDataUrlCache[repoPath];
}

// قراءة sync فورية: بترجع الصورة بس لو خلصت تحميلها وموجودة فعلياً (string)
// لو لسه promise شغال أو مفيش حاجة، بترجع null عشان نستخدم placeholder مؤقت
function getCachedImageUrl(repoPath) {
    const cached = _imgDataUrlCache[repoPath];
    return typeof cached === "string" ? cached : null;
}

// تخزين مباشر في الكاش (مثلاً بعد رفع صورة جديدة، عشان منستناش fetch تاني من GitHub)
function setCachedImageUrl(repoPath, dataUrl) {
    _imgDataUrlCache[repoPath] = dataUrl;
}