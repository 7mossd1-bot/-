const repoOwner = "7m-com0";
const repoName = "nmuna-v1p";
const filePath = "Waffle&PizzaFactory/data/products.js";
const catsPath = "Waffle&PizzaFactory/data/categories.js";
const addonsPath = "Waffle&PizzaFactory/data/addons.js";
const settingsPath = "Waffle&PizzaFactory/data/settings.js";
const token = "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";
const TG_BOT_TOKEN = "8595824557:AAEt110Eu8_E3XWTeJYI4niT2JoL4SmXFzE";
const TG_CHAT_ID = "5471126331";

let PRODUCTS = [];
let MENU_CATEGORIES = [];
let ADDONS = [];
let SETTINGS = {};
let editingProductIdx = null;
let currentSection = "products";

const DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

const SOCIAL_ICONS = [
    { id: "bxl-facebook", label: "Facebook" },
    { id: "bxl-instagram", label: "Instagram" },
    { id: "bxl-whatsapp", label: "WhatsApp" },
    { id: "bxl-tiktok", label: "TikTok" },
    { id: "bxl-twitter", label: "Twitter/X" },
    { id: "bxl-youtube", label: "YouTube" },
    { id: "bxl-telegram", label: "Telegram" },
    { id: "bxl-snapchat", label: "Snapchat" }
];
