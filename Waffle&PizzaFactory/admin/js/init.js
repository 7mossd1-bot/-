async function init() {
    toggleLoader(true);
    try {
        await Promise.all([loadProducts(), loadCategoriesAdmin(), loadAddons(), loadSettings()]);
    } catch (e) {
        showToast("فشل الاتصال بـ GitHub — تأكد من التوكن", "error");
    } finally {
        toggleLoader(false);
        renderTable();
        renderCatManager();
        renderAddonsTable();
        renderSettings();
    }
}
init();
