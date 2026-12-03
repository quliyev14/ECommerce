/* ===== 1. HTML ELEMENTLƏRİ VƏ DƏYİŞƏNLƏR ===== */
// Hazırda hansı səhifədəyik?
const PAGE = document.body.dataset.page || "home";
// HTML elementləri
const productsContainer = document.getElementById("products");
const searchStatus = document.getElementById("search-status");
const searchButton = document.getElementById("search-button");
const searchInput = document.getElementById("search-input");
const sliderImage = document.getElementById("myimg");
const leftButton = document.getElementById("left");
const rightButton = document.getElementById("right");
// Məhsullar və katalog
let allProducts = [];
let CATALOG = {};
// Menyudan seçilmiş kateqoriya
let selectedCatalogItem = null;
// Ekranda göstərilən məhsullar
let currentList = null;

/* ===== 2. LOCAL STORAGE ===== */
// Məlumatları localStorage-dan oxumaq və yazmaq
const store = {
    // Məlumatı oxuyur
    get: function (key, fallback) {
        try {
            const data = localStorage.getItem(key);
            if (data === null) {
                return fallback;
            }
            return JSON.parse(data);
        } catch (error) {
            return fallback;
        }
    },
    // Məlumatı yazır
    set: function (key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.log("Storage error:", error);
        }
    }
};
// Səbətdəki məhsullar
// Məsələn: { 1: 2, 3: 1 }
let basketItems = store.get("quickbuy-basket", {});
// Sevimli məhsulların ID-ləri
let favoriteIds = new Set(store.get("quickbuy-favs", []));
// Alınmış məhsullardan sonra qalan say (database əvəzi)
// Məsələn: { 2: 7, 5: 0 }  →  id 2 məhsuldan 7, id 5 məhsuldan 0 qalıb
let stockData = store.get("quickbuy-stock", {});

/* ===== 3. AXTARIŞ PLACEHOLDER EFFEKTİ ===== */
const PLACEHOLDER_WORDS = [
    "For ex: Handbag",
    "For ex: Summer Dress",
    "For ex: Sneakers",
    "For ex: Men's Jacket",
    "For ex: Kids Jacket",
    "For ex: Leather Boots",
    "For ex: School Bag",
    "For ex: High-Waist Jeans",
    "For ex: Oxford Shirt"
];
// Təsadüfi söz seçir
function GetRandomWord() {
    const randomIndex = Math.floor(
        Math.random() * PLACEHOLDER_WORDS.length
    );
    return PLACEHOLDER_WORDS[randomIndex];
}
let charCount = 0;
let currentWord = GetRandomWord();
let isDeleting = false;
if (searchInput) {
    setInterval(function () {
        // Sözü yazmaq
        if (isDeleting === false) {
            searchInput.placeholder =
                currentWord.substring(0, charCount + 1);
            charCount++;
            // Söz tamamlandısa silməyə başla
            if (charCount === currentWord.length) {
                isDeleting = true;
            }
        }
        // Sözü silmək
        else {
            searchInput.placeholder =
                currentWord.substring(0, charCount - 1);
            charCount--;
            // Söz tam silindisə yeni söz seç
            if (charCount === 0) {
                isDeleting = false;
                currentWord = GetRandomWord();
            }
        }
    }, 100);
}

//slide
let images = ['12441.jpg', '12442.jpg', '12443.jpg', '12444.jpg','12445.jpg','12446.jpg'];
let myimage = document.querySelector("#myimg");
let l = document.querySelector("#left");
let r = document.querySelector("#right");
let index = 1;
let min = 1;
let max = images.length;
// Slide: əvvəlki şəkilə keçir
function left() {
    if (index > min) {
        index--;
    }
    if (index == min) {
        l.style.display = "none";
    }
    else {
        l.style.display = "inline-block";
    }
    if (index < max) {
        r.style.display = "inline-block";
    }
    myimage.src = `${images[index - 1]}`;
}
if (myimage) left();
// Slide: növbəti şəkilə keçir
function right() {
    if (index < max) {
        index++;
    }
    if (index == max) {
        r.style.display = "none";
    }
    else {
        r.style.display = "inline-block";
    }
    if (index > min) {
        l.style.display = "inline-block";
    }
    myimage.src = `${images[index - 1]}`;
}
let hasAdded = false;
if (myimage) Slide();
// Slide: şəkilləri avtomatik dəyişir
function Slide() {
    clear = setInterval(() => {
        if (index == max) {
            index = 0;
        }
        if (index == min) {
            l.style.display = "none";
        }
        if (!hasAdded) {
            myimage.classList.remove("animate__lightSpeedInRight");
            myimage.classList.add("animate__lightSpeedOutLeft");
            setTimeout(() => {
                right();
            }, 1000);
        }
        else {
            myimage.classList.add("animate__lightSpeedInRight");
            myimage.classList.remove("animate__lightSpeedOutLeft");
        }
        hasAdded=!hasAdded;
    }, 2000);
}
var clear;
// Slide: mouse üzərinə gələndə dayandırır
function MouseMove() {
    clearTimeout(clear);
}
// Slide: mouse çıxanda yenidən başladır
function MouseOut() {
    Slide();
}
//slide

// JSON faylından məhsulları və kataloqu oxuyur
function GetProducts() {
    fetch("api/products.json")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("JSON file not found!");
            }
            return response.json();
        })
        .then(function (data) {
            // Kataloq məlumatları
            CATALOG = data.catalog || {};
            // Məhsulları massivdə saxla
            allProducts = data.products || [];
            // Şəkli olmayan məhsullara şəkil əlavə et
            for (let i = 0; i < allProducts.length; i++) {
                const product = allProducts[i];
                if (!product.image) {
                    product.image = MakeArt(
                        product.color,
                        product.category
                    );
                }
                // Stok sayı (count) varsa, inStock ondan təyin olunur (count müştəriyə göstərilmir)
                if (typeof product.count === "number") {
                    product.inStock = product.count > 0;
                }
                // Alınmış məhsulların qalıq sayını tətbiq et
                if (stockData[product.id] !== undefined) {
                    product.count = stockData[product.id];
                    product.inStock = product.count > 0;
                }
            }
            // Məhsullar yükləndi
            OnProductsReady();
        })
        .catch(function (error) {
            console.log("Error:", error);
            if (location.protocol === "file:") {
                ShowMessage(
                    "Open the site with a local server, not by double-clicking the file."
                );
            } else {
                ShowMessage("Products could not be loaded.");
            }
        });
}
// Məhsullar gələndən sonra səhifəni hazırlayır
function OnProductsReady() {
    if (PAGE === "home") {
        const params = new URLSearchParams(location.search);
        // URL-dən katalog seçimini götür
        if (params.get("main") && params.get("group")) {
            selectedCatalogItem = {
                main: params.get("main"),
                group: params.get("group"),
                item: params.get("item") || null
            };
        }
        // URL-dən axtarış sözünü götür
        if (params.get("q") && searchInput) {
            searchInput.value = params.get("q");
        }
        SearchProducts();
        // URL parametrləri varsa məhsullara keç
        if (params.toString()) {
            const container = document.getElementById("products-container");
            if (container) {
                container.scrollIntoView();
            }
        }
    }
    else if (PAGE === "favorites") {
        RenderFavorites();
    }
    else if (PAGE === "basket") {
        RenderBasket();
    }
}
// Xəta və ya məlumat mesajı göstərir
function ShowMessage(message) {
    if (searchStatus) {
        searchStatus.textContent = message;
    }
    else {
        const root = document.getElementById("basket-root");
        if (root) {
            root.innerHTML = `<div class="empty-state">${message}</div>`;
        }
    }
}

/* ===== 8. MƏHSULLARI EKRANA ÇIXARMAQ ===== */
// Səbət düyməsinin yazısını qaytarır
function BasketLabel(product) {
    if (!product.inStock) {
        return "Unavailable";
    }
    const quantity = basketItems[product.id] || 0;
    if (quantity > 0) {
        return `In Basket ×${quantity} +`;
    }
    return "Add Basket";
}
// Sevimli düyməsinin yazısını qaytarır
function FavLabel(id) {
    if (favoriteIds.has(id)) {
        return "♥ Saved";
    }
    return "♥ Favorite";
}
// Məhsulun xüsusiyyətlərini göstərir
function RenderFeatures(features = {}) {
    let html = "";
    for (const key in features) {
        html += `
            <p>
                <strong>${key}:</strong>
                ${features[key]}
            </p>
        `;
    }
    return html;
}
// Bir məhsul kartı yaradır
function ProductCard(product) {
    let stockText = "Out of Stock";
    let stockClass = "stock-out";
    let cardClass = "out-of-stock";
    if (product.inStock) {
        stockText = "In Stock";
        stockClass = "stock-in";
        cardClass = "";
    }
    const html = `
        <div class="product-card ${cardClass}">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.gender} · ${product.sub}</h3>
            <p>${product.name}</p>
            <h4>${product.price} ${product.currency}</h4>
            <p>Category: ${product.category}</p>
            <p class="stock ${stockClass}">
                ${stockText}
            </p>
            <div class="product-features">
                ${RenderFeatures(product.features)}
            </div>
            <button class="basket-btn"
                    data-basket="${product.id}"
                    onclick="AddBasket(${product.id})"
                    ${product.inStock ? "" : "disabled"}>
                ${BasketLabel(product)}
            </button>
            <button class="favorite-btn"
                    data-fav="${product.id}"
                    onclick="AddFavorite(${product.id})">
                ${FavLabel(product.id)}
            </button> 
        </div>
    `;
    return html;
}
// Bütün məhsulları ekrana çıxarır
function ShowProducts(list) {
    if (!productsContainer) return;
    currentList = list;
    productsContainer.innerHTML = "";
    // Məhsul yoxdursa
    if (list.length === 0) {
        productsContainer.innerHTML = `
            <div class="no-results">
                No products found.
            </div>
        `;
        return;
    }
    let html = "";
    for (let i = 0; i < list.length; i++) {
        html += ProductCard(list[i]);
    }
    productsContainer.innerHTML = html;
}

/* ===== 9. AXTARIŞ SİSTEMİ ===== */
// Menyudan seçilmiş bölməyə görə məhsulları tapır
function GetBaseList() {
    if (!selectedCatalogItem) {
        return allProducts;
    }
    const main = selectedCatalogItem.main;
    const group = selectedCatalogItem.group;
    const item = selectedCatalogItem.item;
    const filtered = allProducts.filter(function (product) {
        // Əsas bölmə
        if (product.gender !== main) {
            return false;
        }
        // Kateqoriya
        if (product.category !== group) {
            return false;
        }
        // Alt kateqoriya
        if (item && product.sub !== item) {
            return false;
        }
        return true;
    });
    return filtered;
}
// Axtarış nəticəsinin sayını və başlığını göstərir
function UpdateStatus(count) {
    if (!searchStatus) return;
    const query = searchInput ? searchInput.value.trim() : "";
    let path = "";
    if (selectedCatalogItem) {
        path = [
            selectedCatalogItem.main,
            selectedCatalogItem.group,
            selectedCatalogItem.item
        ].filter(Boolean).join(" / ");
    }
    if (path || query) {
        searchStatus.textContent =
            `${path}${path && query ? " · " : ""}` +
            `${query ? '"' + query + '"' : ""}` +
            ` — ${count} product(s)`;
    } else {
        searchStatus.textContent = "";
    }
}
// Məhsulları axtarır
function SearchProducts() {
    // Home səhifəsində deyiliksə
    if (PAGE !== "home") {
        GoToHomePage();
        return;
    }
    const query = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";
    // Axtarış sözlərini ayır
    const queryWords = query ? query.split(/\s+/) : [];
    // İlk öncə menyu seçiminə görə məhsulları götür
    const baseList = GetBaseList();
    const foundProducts = baseList.filter(function (product) {
        const productText = [
            product.gender,
            product.name,
            product.category,
            product.sub
        ].join(" ").toLowerCase();
        // Bütün axtarış sözləri tapılmalıdır
        for (let i = 0; i < queryWords.length; i++) {
            if (!productText.includes(queryWords[i])) {
                return false;
            }
        }
        return true;
    });
    UpdateStatus(foundProducts.length);
    ShowProducts(foundProducts);
}
// Başqa səhifədən ana səhifəyə keçir
function GoToHomePage() {
    const query = searchInput ? searchInput.value.trim() : "";
    if (query) {
        location.href = `index.html?q=${encodeURIComponent(query)}`;
    } else {
        location.href = "index.html";
    }
}

/* ===== 10. KATALOQ FİLTER ===== */
// Menyudan seçilən bölməyə görə məhsulları filtrləyir
function FilterCatalog(item) {
    selectedCatalogItem = item;
    if (searchInput) {
        searchInput.value = "";
    }
    SearchProducts();
    const container = document.getElementById("products-container");
    if (container) {
        container.scrollIntoView({ behavior: "smooth" });
    }
}

/* ===== 11. SEARCH VƏ CATALOG HADİSƏLƏRİ ===== */
// Menyudan seçim
document.addEventListener("catalog:select", function (event) {
    const main = event.detail.main;
    const group = event.detail.group;
    const item = event.detail.item;
    // Başqa səhifədəyiksə home-a keç
    if (PAGE !== "home") {
        let url =
            `index.html?main=${encodeURIComponent(main)}` +
            `&group=${encodeURIComponent(group)}`;
        if (item) {
            url += `&item=${encodeURIComponent(item)}`;
        }
        location.href = url;
        return;
    }
    FilterCatalog(event.detail);
});
// Bütün məhsulları göstər
document.addEventListener("catalog:all", function () {
    if (PAGE !== "home") {
        location.href = "index.html";
        return;
    }
    selectedCatalogItem = null;
    if (searchInput) {
        searchInput.value = "";
    }
    SearchProducts();
});
// Axtarış üçün debounce
let searchTimer;
if (searchInput) {
    searchInput.addEventListener("input", function () {
        if (PAGE !== "home") return;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
            SearchProducts();
        }, 200);
    });
    // Enter basıldıqda axtar
    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            clearTimeout(searchTimer);
            SearchProducts();
        }
    });
}
// Search düyməsi
if (searchButton) {
    searchButton.addEventListener("click", function () {
        clearTimeout(searchTimer);
        SearchProducts();
    });
}

/* ===== 12. SƏBƏT VƏ SEVİMLİLƏR ===== */
// Məlumatları localStorage-a yazır
function SaveState() {
    store.set("quickbuy-basket", basketItems);
    store.set("quickbuy-favs", [...favoriteIds]);
}
// Header-dəki məhsul saylarını yeniləyir
function UpdateCounts() {
    let total = 0;
    // Səbətdəki bütün məhsulların sayını hesabla
    for (const id in basketItems) {
        total += basketItems[id];
    }
    const basketCount = document.getElementById("basket-count");
    const favCount = document.getElementById("fav-count");
    if (basketCount) {
        basketCount.textContent = total;
    }
    if (favCount) {
        favCount.textContent = favoriteIds.size;
    }
}
// Məhsul kartındakı düymələri yeniləyir
function RefreshCardButtons(id) {
    const product = allProducts.find(function (p) {
        return p.id === id;
    });
    if (!product) return;
    const basketButtons = document.querySelectorAll(
        `[data-basket="${id}"]`
    );
    const favoriteButtons = document.querySelectorAll(
        `[data-fav="${id}"]`
    );
    basketButtons.forEach(function (button) {
        button.textContent = BasketLabel(product);
    });
    favoriteButtons.forEach(function (button) {
        button.textContent = FavLabel(id);
    });
}
// Səbətə məhsul əlavə edir
function AddBasket(id) {
    const product = allProducts.find(function (p) {
        return p.id === id;
    });
    // Məhsul yoxdursa və ya stokda deyilsə
    if (!product || !product.inStock) {
        return;
    }
    // Səbətdəki say stok sayını (count) keçməsin
    if ((basketItems[id] || 0) >= product.count) {
        return;
    }
    // Səbətdə varsa sayını artır
    if (basketItems[id]) {
        basketItems[id]++;
    } else {
        basketItems[id] = 1;
    }
    SaveState();
    UpdateCounts();
    RefreshCardButtons(id);
}
// Sevimlilərə əlavə edir və ya silir
function AddFavorite(id) {
    if (favoriteIds.has(id)) {
        favoriteIds.delete(id);
    } else {
        favoriteIds.add(id);
    }
    SaveState();
    UpdateCounts();
    RefreshCardButtons(id);
    // Favorites səhifəsində məhsul silinibsə siyahını yenilə
    if (PAGE === "favorites") {
        RenderFavorites();
    }
}

/* ===== 13. FAVORITES SƏHİFƏSİ ===== */
// Sevimli məhsulları səhifədə göstərir
function RenderFavorites() {
    const favoriteProducts = [];
    // Bütün məhsulları yoxla
    for (let i = 0; i < allProducts.length; i++) {
        const product = allProducts[i];
        if (favoriteIds.has(product.id)) {
            favoriteProducts.push(product);
        }
    }
    if (searchStatus) {
        searchStatus.textContent = favoriteProducts.length
            ? `${favoriteProducts.length} saved item(s)`
            : "";
    }
    // Sevimli məhsul yoxdur
    if (favoriteProducts.length === 0) {
        currentList = null;
        if (productsContainer) {
            productsContainer.innerHTML = `
                <div class="no-results">
                    You have no favorites yet.
                    <br>
                    <a href="index.html">Browse products</a>
                </div>
            `;
        }
        return;
    }
    ShowProducts(favoriteProducts);
}

/* ===== 14. BASKET SƏHİFƏSİ ===== */
// Səbətdəki məhsulları və ümumi məbləği göstərir
function RenderBasket() {
    const root = document.getElementById("basket-root");
    const sub = document.getElementById("basket-sub");
    if (!root || !sub) return;
    const rows = [];
    // Səbətdəki məhsulları tap
    for (const id in basketItems) {
        const quantity = basketItems[id];
        const product = allProducts.find(function (p) {
            return p.id === Number(id);
        });
        if (product && quantity > 0) {
            rows.push({
                product: product,
                qty: quantity
            });
        }
    }
    // Səbət boşdursa
    if (rows.length === 0) {
        sub.textContent = "";
        root.innerHTML = `
            <div class="empty-state">
                Your basket is empty.
                <br>
                <a href="index.html">Continue shopping</a>
            </div>
        `;
        return;
    }
    // Səbətin məlumatları
    let count = 0;
    let subtotal = 0;
    const currency = rows[0].product.currency;
    for (let i = 0; i < rows.length; i++) {
        const product = rows[i].product;
        const quantity = rows[i].qty;
        count += quantity;
        subtotal += product.price * quantity;
    }
    // Çatdırılma haqqı
    let delivery = 5;
    if (subtotal >= 100) {
        delivery = 0;
    }
    sub.textContent = `${count} item(s)`;
    // Səbət məhsullarını HTML-ə çevir
    let productsHTML = "";
    for (let i = 0; i < rows.length; i++) {
        const product = rows[i].product;
        const quantity = rows[i].qty;
        productsHTML += `
            <div class="basket-row">
                <img src="${product.image}" alt="${product.name}">
                <div class="br-info">
                    <span class="tag">
                        ${product.gender} · ${product.sub}
                    </span>
                    <h3>${product.name}</h3>
                    <p>${product.price} ${product.currency} each</p>
                </div>
                <div class="qty">
                    <button type="button"
                            onclick="ChangeQty(${product.id}, -1)"
                            aria-label="Decrease">
                        −
                    </button>
                    <span>${quantity}</span>
                    <button type="button"
                            onclick="ChangeQty(${product.id}, 1)"
                            aria-label="Increase">
                        +
                    </button>
                </div>
                <div class="br-price">
                    ${product.price * quantity} ${product.currency}
                </div>
                <button type="button"
                        class="remove"
                        onclick="RemoveFromBasket(${product.id})"
                        aria-label="Remove">
                    ✕
                </button>
            </div>
        `;
    }
    // Səbətin ümumi HTML-i
    root.innerHTML = `
        <div class="basket-layout">
            <div>
                ${productsHTML}
            </div>
            <aside class="summary">
                <h2>Order summary</h2>
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>${subtotal} ${currency}</span>
                </div>
                <div class="summary-row">
                    <span>Delivery</span>
                    <span>
                        ${delivery === 0 ? "Free" : delivery + " " + currency}
                    </span>
                </div>
                <div class="summary-row summary-total">
                    <span>Total</span>
                    <span>${subtotal + delivery} ${currency}</span>
                </div>
                <button type="button"
                        class="checkout-btn"
                        onclick="Buy()">
                    Buy
                </button>
                <button type="button"
                        class="clear-btn"
                        onclick="ClearBasket()">
                    Clear basket
                </button>
                <p class="summary-note" id="summary-note"></p>
            </aside>
        </div>
    `;
}
// Səbətdə məhsulun sayını dəyişir
function ChangeQty(id, delta) {
    let quantity = basketItems[id] || 0;
    quantity += delta;
    // Say stok sayını (count) keçməsin
    const product = allProducts.find(function (p) {
        return p.id === id;
    });
    if (product && quantity > product.count) {
        return;
    }
    if (quantity <= 0) {
        delete basketItems[id];
    } else {
        basketItems[id] = quantity;
    }
    SaveState();
    UpdateCounts();
    RenderBasket();
}
// Məhsulu səbətdən silir
function RemoveFromBasket(id) {
    delete basketItems[id];
    SaveState();
    UpdateCounts();
    RenderBasket();
}
// Səbəti tam təmizləyir
function ClearBasket() {
    basketItems = {};
    SaveState();
    UpdateCounts();
    RenderBasket();
}
// Buy düyməsi: alınan məhsulların sayını stokdan çıxır, count 0 olanda inStock false edir
function Buy() {
    for (const id in basketItems) {
        const product = allProducts.find(function (p) {
            return p.id === Number(id);
        });
        if (!product) continue;
        // Alınan say stokdakından çox ola bilməz
        const bought = Math.min(basketItems[id], product.count);
        product.count -= bought;
        // Məhsul bitdisə inStock false olur
        if (product.count <= 0) {
            product.count = 0;
            product.inStock = false;
        }
        // Qalan sayı yadda saxla
        stockData[product.id] = product.count;
    }
    store.set("quickbuy-stock", stockData);
    // Səbəti təmizlə
    basketItems = {};
    SaveState();
    UpdateCounts();
    // Uğurlu alış mesajı
    const root = document.getElementById("basket-root");
    const sub = document.getElementById("basket-sub");
    if (sub) {
        sub.textContent = "";
    }
    if (root) {
        root.innerHTML = `
            <div class="empty-state">
                Thank you! Your purchase was successful.
                <br>
                <a href="index.html">Continue shopping</a>
            </div>
        `;
    }
}

/* ===== 17. DARK / LIGHT THEME ===== */
(function () {
    const root = document.documentElement;
    const button = document.getElementById("theme-toggle");
    const label = document.getElementById("theme-label");
    const year = document.getElementById("year");
    // Temanı tətbiq edir
    function ApplyTheme(theme) {
        root.setAttribute("data-theme", theme);
        if (label) {
            label.textContent =
                theme === "dark" ? "Light" : "Dark";
        }
        try {
            localStorage.setItem("quickbuy-theme", theme);
        } catch (error) {
            console.log("Theme storage error:", error);
        }
    }
    // Səhifə açılanda əvvəlcə saxlanmış temanı localStorage-dan oxu
    let savedTheme = "dark";
    try {
        if (localStorage.getItem("quickbuy-theme") === "light") {
            savedTheme = "light";
        }
    } catch (error) {
        console.log("Theme read error:", error);
    }
    ApplyTheme(savedTheme);
    // Tema düyməsinə klik
    if (button) {
        button.addEventListener("click", function () {
            const currentTheme = root.getAttribute("data-theme");
            if (currentTheme === "dark") {
                ApplyTheme("light");
            } else {
                ApplyTheme("dark");
            }
        });
    }
    // Cari ili göstər
    if (year) {
        year.textContent = new Date().getFullYear();
    }
})();

/* ===== 18. HTML ELEMENT YARATMA FUNKSİYASI ===== */
// JavaScript ilə HTML elementi yaradır
function el(tag, props = {}, ...kids) {
    const element = document.createElement(tag);
    Object.assign(element, props);
    element.append(...kids);
    return element;
}

/* ===== 19. CATALOG MENU COMPONENT ===== */
customElements.define("catalog-menu", class extends HTMLElement {
    // Menyu səhifəyə əlavə olunanda işə düşür
    connectedCallback() {
        this.style.display = "contents";
        const nav = this.querySelector("#main-nav");
        if (!nav) return;
        const navButtons = [...nav.querySelectorAll("button")];
        // Menyu hansı elementin içində yerləşir?
        const host = this.closest(".container") || document.body;
        // Menyu elementlərini yarat
        const list = el("ul", {
            className: "cm-list"
        });
        const sub = el("div", {
            className: "cm-sub"
        });
        const panel = el("nav", {
            className: "cm-panel",
            id: "catalog-panel",
            hidden: true,
            ariaLabel: "Product catalog"
        }, list, sub);
        const allButton = el("button", {
            type: "button",
            className: "cm-all",
            textContent: "All Products"
        });
        let openMain = null;
        let closeTimer;
        // Kateqoriyanın alt məhsullarını göstərir
        function ShowGroup(group) {
            if (!openMain || !CATALOG[openMain]) return;
            list.querySelectorAll("button").forEach(function (button) {
                button.classList.toggle(
                    "active",
                    button.textContent === group
                );
            });
            const items = CATALOG[openMain][group];
            if (!items) return;
            // Alt kateqoriya düyməsi yaradır
            function MakeItem(text, item, extra = "") {
                const button = el("button", {
                    type: "button",
                    className: "cm-item " + extra,
                    textContent: text
                });
                button.dataset.group = group;
                button.dataset.item = item;
                return button;
            }
            // Bütün alt kateqoriyaları yarat
            const itemButtons = [];
            itemButtons.push(
                MakeItem(`All ${group}`, "", "cm-item-all")
            );
            for (let i = 0; i < items.length; i++) {
                itemButtons.push(
                    MakeItem(items[i], items[i])
                );
            }
            sub.replaceChildren(
                el("h2", {
                    textContent: `${openMain} · ${group}`
                }),
                el("div", {
                    className: "cm-grid"
                }, ...itemButtons),
                allButton
            );
        }
        // Əsas menyunu açır
        function ShowMain(mainName) {
            // JSON-da bu bölmə yoxdursa açma
            if (!CATALOG[mainName]) return;
            openMain = mainName;
            // Aktiv düyməni dəyiş
            navButtons.forEach(function (button) {
                const isActive = button.dataset.main === mainName;
                button.classList.toggle("open", isActive);
                button.setAttribute(
                    "aria-expanded",
                    String(isActive)
                );
            });
            // Kateqoriyaları götür
            const groups = Object.keys(CATALOG[mainName]);
            // Sol siyahını yarat
            const groupElements = [];
            for (let i = 0; i < groups.length; i++) {
                const button = el("button", {
                    type: "button",
                    textContent: groups[i]
                });
                groupElements.push(
                    el("li", {}, button)
                );
            }
            list.replaceChildren(...groupElements);
            panel.hidden = false;
            // İlk kateqoriyanı göstər
            if (groups.length > 0) {
                ShowGroup(groups[0]);
            }
        }
        // Menyunu bağlayır
        function CloseMenu() {
            panel.hidden = true;
            openMain = null;
            navButtons.forEach(function (button) {
                button.classList.remove("open");
                button.setAttribute("aria-expanded", "false");
            });
        }
        // Əsas menyu düymələrinin hadisələri
        navButtons.forEach(function (button) {
            // Mouse düymənin üstünə gələndə
            button.addEventListener("mouseenter", function () {
                clearTimeout(closeTimer);
                ShowMain(button.dataset.main);
            });
            // Klaviatura ilə fokus
            button.addEventListener("focus", function () {
                ShowMain(button.dataset.main);
            });
            // Telefon üçün klik
            button.addEventListener("click", function () {
                ShowMain(button.dataset.main);
            });
        });
        // Sol kateqoriya siyahısı
        list.addEventListener("mouseover", function (event) {
            const button = event.target.closest("button");
            if (button) {
                ShowGroup(button.textContent);
            }
        });
        list.addEventListener("click", function (event) {
            const button = event.target.closest("button");
            if (button) {
                ShowGroup(button.textContent);
            }
        });
        // Alt kateqoriyaya klik
        sub.addEventListener("click", function (event) {
            const button = event.target.closest("button.cm-item");
            if (!button) return;
            document.dispatchEvent(
                new CustomEvent("catalog:select", {
                    detail: {
                        main: openMain,
                        group: button.dataset.group,
                        item: button.dataset.item || null
                    }
                })
            );
            CloseMenu();
        });
        // All Products düyməsi
        allButton.addEventListener("click", function () {
            document.dispatchEvent(
                new CustomEvent("catalog:all")
            );
            CloseMenu();
        });
        // Mouse headerdən çıxanda menyunu bağla
        host.addEventListener("mouseenter", function () {
            clearTimeout(closeTimer);
        });
        host.addEventListener("mouseleave", function () {
            closeTimer = setTimeout(CloseMenu, 200);
        });
        // Escape ilə menyunu bağla
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                CloseMenu();
            }
        });
        // Menyunu HTML-ə əlavə et
        host.append(panel);
    }
});

/* ===== 20. LAYİHƏNİ BAŞLAT ===== */
// Səhifə açılanda səbət və sevimli saylarını göstər
UpdateCounts();
// JSON-dan məhsulları yüklə
GetProducts();