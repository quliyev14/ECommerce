
let searchStatus = null;
let searchButton = null;

let allProducts = [];

let selectedCatalogItem = null;

const EMPTY_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect width='300' height='300' fill='%23888888'/%3E%3C/svg%3E";




// Cookie -- SET
function setCookie(name, value, seconds = 1000) {
    const d = new Date();
    d.setTime(d.getTime() + seconds * 1000);

    let expires = "expires=" + d.toUTCString();

    document.cookie = name + "=" + encodeURIComponent(value) + ";" + expires + ";path=/";
}

// Cookie -- GET
function getCookieValue(key) {
    let name = key + "=";
    let components = document.cookie.split(';');

    for (let i = 0; i < components.length; i++) {
        let section = components[i];
        while (section.charAt(0) == " ") {
            section = section.substring(1);
        }
        if (section.indexOf(name) == 0) {
            return decodeURIComponent(section.substring(name.length, section.length));
        }
    }
    return "";
}

let favoriteIds = JSON.parse(getCookieValue("quickbuy-favs") || "[]").map(String);

let stockData = JSON.parse(getCookieValue("quickbuy-stock") || "{}");

// Promo kod
const promo_codes = {
    "STEPIT20": 20,
    "STEPIT50": 50
};


/* ===== 3. CLASS-LAR (OOP) ===== */

// Mətni müqayisə üçün hazırlayır: boşluqları silir, kiçik hərfə çevirir
function Norm(value) {
    return String(value || "").trim().toLowerCase();
}


function GuessSub(data) {
    const name = Norm(data.name);

    const rules = [
        ["school bag", "School Bags"],
        ["messenger", "Messenger Bags"],
        ["handbag", "Handbags"],
        ["backpack", "Backpacks"],
        ["clutch", "Clutches"],
        ["t-shirt", "T-Shirts"],
        ["jacket", "Jackets"],
        ["coat", "Coats"],
        ["dress", "Dresses"],
        ["jeans", "Jeans"],
        ["top", "Tops"],
        ["sneakers", "Sneakers"],
        ["casual", "Casual"],
        ["heels", "Heels"],
        ["boots", "Boots"]
    ];

    for (let i = 0; i < rules.length; i++) {
        if (name.indexOf(rules[i][0]) !== -1) {
            return rules[i][1];
        }
    }
    return data.category;
}

// Product class
class Product {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.price = data.price;
        this.currency = data.currency;
        this.category = data.category;
        this.gender = data.gender;
        // JSON-da sub varsa onu, yoxdursa adından tapılanı götürür
        this.sub = data.sub || GuessSub(data);
        this.features = data.features;
        this.count = data.count;
        this.inStock = data.inStock;

        if (data.image) {
            this.image = data.image;
        } else if (typeof MakeArt === "function") {
            this.image = MakeArt(data.color, data.category);
        } else {
            this.image = EMPTY_IMAGE;
        }

        if (typeof this.count === "number") {
            this.inStock = this.count > 0;
        }

        if (typeof stockData[this.id] === "number") {
            this.count = stockData[this.id];
            this.inStock = this.count > 0;
        }

        if (this.inStock === undefined) {
            this.inStock = true;
        }
    }

    // Bu sayda məhsulu səbətə qoymaq olar? (stokdan çox ola bilməz)
    canHave(quantity) {
        if (!this.inStock) {
            return false;
        }
        if (typeof this.count === "number" && quantity > this.count) {
            return false;
        }
        return true;
    }

    // Alışdan sonra stoku azaldır
    reduceStock(amount) {
        if (typeof this.count !== "number") {
            return;
        }
        this.count = this.count - amount;
        if (this.count <= 0) {
            this.count = 0;
            this.inStock = false;
        }
    }
}


// CART-ITEM class
class CartItem {
    constructor(product, quantity) {
        this.product = product;
        this.quantity = quantity;
    }

    // Bu sətrin qiyməti
    getTotal() {
        return Number(this.product.price) * this.quantity;
    }
}


// CART class
class Cart {
    constructor() {
        this.items = [];
        this.promo = null;
    }

    // Yaddaşdan oxuyur
    load() {
        const saved = JSON.parse(getCookieValue("quickbuy-basket") || "{}");
        this.items = [];
        for (const id in saved) {
            const product = FindProduct(id);
            if (product && saved[id] > 0) {
                this.items.push(new CartItem(product, saved[id]));
            }
        }
        this.promo = getCookieValue("quickbuy-promo") || null;
    }

    // Yaddaşa yazır
    save() {
        const data = {};
        for (let i = 0; i < this.items.length; i++) {
            data[this.items[i].product.id] = this.items[i].quantity;
        }
        setCookie("quickbuy-basket", JSON.stringify(data));
        // Promo yoxdursa boş mətn yazırıq
        setCookie("quickbuy-promo", this.promo || "");
    }

    // Nömrəyə görə səbət sətrini tapır
    findItem(id) {
        for (let i = 0; i < this.items.length; i++) {
            if (String(this.items[i].product.id) === String(id)) {
                return this.items[i];
            }
        }
        return null;
    }

    // Məhsuldan səbətdə neçə dənə var
    getQuantity(id) {
        const item = this.findItem(id);
        if (item) {
            return item.quantity;
        }
        return 0;
    }

    // Səbətə 1 ədəd əlavə edir
    add(product) {
        const item = this.findItem(product.id);
        const current = this.getQuantity(product.id);

        if (!product.canHave(current + 1)) {
            return;
        }

        if (item) {
            item.quantity++;
        } else {
            this.items.push(new CartItem(product, 1));
        }
        this.save();
    }

    // Məhsulu səbətdən silir
    remove(id) {
        const newItems = [];
        for (let i = 0; i < this.items.length; i++) {
            if (String(this.items[i].product.id) !== String(id)) {
                newItems.push(this.items[i]);
            }
        }
        this.items = newItems;
        this.save();
    }

    // Sayı dəyişir (+1 və ya -1)
    updateQuantity(id, change) {
        const item = this.findItem(id);
        if (!item) {
            return;
        }

        const newQuantity = item.quantity + change;

        if (newQuantity <= 0) {
            this.remove(id);
            return;
        }
        if (!item.product.canHave(newQuantity)) {
            return;
        }

        item.quantity = newQuantity;
        this.save();
    }

    // Səbəti boşaldır
    clear() {
        this.items = [];
        this.promo = null;
        this.save();
    }

    // Promo kodu yoxlayır. Düzdürsə true qaytarır
    applyPromo(code) {
        if (promo_codes.hasOwnProperty(code)) {
            this.promo = code;
        } else {
            this.promo = null;
        }
        this.save();
        return this.promo !== null;
    }

    // Səbətdəki ümumi say
    getCount() {
        let count = 0;
        for (let i = 0; i < this.items.length; i++) {
            count += this.items[i].quantity;
        }
        return count;
    }

    // Endirimsiz məbləğ
    getSubtotal() {
        let subtotal = 0;
        for (let i = 0; i < this.items.length; i++) {
            subtotal += this.items[i].getTotal();
        }
        return subtotal;
    }

    // Endirim faizi
    getDiscountPercent() {
        if (this.promo && promo_codes.hasOwnProperty(this.promo)) {
            return promo_codes[this.promo];
        }
        return 0;
    }

    // Endirimin məbləği
    getDiscount() {
        return this.getSubtotal() * this.getDiscountPercent() / 100;
    }

    // Çatdırılma: 100-dən azdırsa 5, əks halda pulsuz
    getDelivery() {
        if (this.getSubtotal() >= 100) {
            return 0;
        }
        return 5;
    }

    // Yekun məbləğ
    calculateTotal() {
        return this.getSubtotal() - this.getDiscount() + this.getDelivery();
    }
}

// Proqramda bir dənə səbət olacaq
const cart = new Cart();


/* ===== 4. SƏHİFƏNİ TANIMAQ VƏ KİÇİK KÖMƏKÇİLƏR ===== */

// Basket səhifəsidir?
function IsBasketPage() {
    if (document.body.dataset.page === "basket") {
        return true;
    }
    if (document.getElementById("basket-root")) {
        return true;
    }
    return location.pathname.indexOf("basket") !== -1;
}

// Favorites səhifəsidir?
function IsFavoritesPage() {
    if (document.body.dataset.page === "favorites") {
        return true;
    }
    return location.pathname.toLowerCase().indexOf("fav") !== -1;
}

// Ana səhifədir? (yuxarıdakı ikisi deyilsə, ana səhifədir)
function IsHomePage() {
    return !IsBasketPage() && !IsFavoritesPage();
}

// Nömrəyə görə məhsulu tapır. Tapmasa null qaytarır
function FindProduct(id) {
    for (let i = 0; i < allProducts.length; i++) {
        // String() ilə yoxlayırıq ki, 1 və "1" eyni sayılsın
        if (String(allProducts[i].id) === String(id)) {
            return allProducts[i];
        }
    }
    return null;
}


/* ===== 5. AXTARIŞ XANASINDA YAZI EFFEKTİ ===== */
const placeholder_words = [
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

let searchInput = null;
let charCount = 0;
let isDeleting = false;
let currentWord = "";

// Array içindən təsadüfi söz seçir
function GetRandomWord() {
    const randomIndex = Math.floor(Math.random() * placeholder_words.length);
    return placeholder_words[randomIndex];
}

function StartPlaceholder() {
    if (!searchInput) return;
    currentWord = GetRandomWord();
    setInterval(writeAndRead, 50);
}

function writeAndRead() {
    if (isDeleting === false) {
        charCount++;
        searchInput.placeholder = currentWord.substring(0, charCount);
        if (charCount === currentWord.length) {
            isDeleting = true;
        }
    } else {
        charCount--;
        searchInput.placeholder = currentWord.substring(0, charCount);
        if (charCount === 0) {
            isDeleting = false;
            currentWord = GetRandomWord();
        }
    }
}


/* ===== 6. MƏHSULLARI YÜKLƏMƏK ===== */
let CATALOG = {};

function GetProducts() {
    fetch("api/products.json")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("JSON file not found!");
            }
            return response.json();
        })
        .then(function (data) {
            CATALOG = data.catalog || {};

            // JSON-dakı hər məhsuldan Product obyekti yaradırıq
            const list = data.products || [];
            allProducts = [];
            for (let i = 0; i < list.length; i++) {
                allProducts.push(new Product(list[i]));
            }

            cart.load();
            UpdateCounts();

            OnProductsReady();
        })
        .catch(function (error) {
            console.log("Error:", error);
            if (location.protocol === "file:") {
                ShowMessage("Open the site with a local server, not by double-clicking the file.");
            } else {
                ShowMessage("Products could not be loaded.");
            }
        });
}


// Favorites səhifəsində sevimli məhsulları göstərir
function RenderFavorites() {
    const favoriteProducts = [];

    for (let i = 0; i < allProducts.length; i++) {
        if (favoriteIds.indexOf(String(allProducts[i].id)) !== -1) {
            favoriteProducts.push(allProducts[i]);
        }
    }

    if (searchStatus) {
        if (favoriteProducts.length > 0) {
            searchStatus.textContent = favoriteProducts.length + " saved item(s)";
        } else {
            searchStatus.textContent = "";
        }
    }

    if (favoriteProducts.length === 0) {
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

// Basket səhifəsini çəkir
function RenderBasket() {
    const root = document.getElementById("basket-root");
    const sub = document.getElementById("basket-sub");
    if (!root || !sub) return;

    // Səbət boşdursa
    if (cart.items.length === 0) {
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

    // Hesablamalar Cart class-ından gəlir
    const currency = cart.items[0].product.currency;
    const subtotal = cart.getSubtotal();
    const discount = cart.getDiscount();
    const delivery = cart.getDelivery();
    const total = cart.calculateTotal();

    let discountHTML = "";
    if (discount > 0) {
        discountHTML = `
            <div class="summary-row promo-row">
                <span>Discount (${cart.promo} · −${cart.getDiscountPercent()}%)</span>
                <span>−${discount.toFixed(2)} ${currency}</span>
            </div>
        `;
    }

    sub.textContent = cart.getCount() + " item(s)";

    // Hər məhsul üçün bir sətir
    let productsHTML = "";
    for (let i = 0; i < cart.items.length; i++) {
        const item = cart.items[i];
        const product = item.product;

        productsHTML += `
            <div class="basket-row">
                <img src="${product.image}" alt="${product.name}">
                <div class="br-info">
                    <span class="tag">${product.gender} · ${product.sub}</span>
                    <h3>${product.name}</h3>
                    <p>${product.price} ${product.currency} each</p>
                </div>
                <div class="qty">
                    <button type="button" onclick="ChangeQty('${product.id}', -1)" aria-label="Decrease">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" onclick="ChangeQty('${product.id}', 1)" aria-label="Increase">+</button>
                </div>
                <div class="br-price">${item.getTotal()} ${product.currency}</div>
                <button type="button" class="remove" onclick="RemoveFromBasket('${product.id}')" aria-label="Remove">✕</button>
            </div>
        `;
    }

    let deliveryText = delivery + " " + currency;
    if (delivery === 0) {
        deliveryText = "Free";
    }

    root.innerHTML = `
        <div class="basket-layout">
            <div>${productsHTML}</div>
            <aside class="summary">
                <h2>Order summary</h2>

                <div class="promo-box">
                    <input type="text" id="promo-input" placeholder="STEPIT50 or STEPIT20"
                           value="${cart.promo || ""}" autocomplete="off"
                           aria-label="Promo code">
                    <button type="button" class="promo-btn" onclick="ApplyPromo()">Apply</button>
                </div>
                <p class="promo-message" id="promo-message"></p>

                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>${subtotal} ${currency}</span>
                </div>
                ${discountHTML}
                <div class="summary-row">
                    <span>Delivery</span>
                    <span>${deliveryText}</span>
                </div>
                <div class="summary-row summary-total">
                    <span>Total</span>
                    <span>${total.toFixed(2)} ${currency}</span>
                </div>
                <button type="button" class="checkout-btn" onclick="Buy()">Buy</button>
                <button type="button" class="clear-btn" onclick="ClearBasket()">Clear basket</button>
                <p class="summary-note" id="summary-note"></p>
            </aside>
        </div>
    `;
}

// Məhsullar yüklənəndən sonra səhifəyə uyğun işi görür
function OnProductsReady() {
    if (IsHomePage()) {
        // URL-dəki parametrləri oxuyuruq (?main=...&group=...&item=...&q=...)
        const params = new URLSearchParams(location.search);

        if (params.get("main") && params.get("group")) {
            selectedCatalogItem = {
                main: params.get("main"),
                group: params.get("group"),
                item: params.get("item") || null
            };
        }
        if (params.get("q") && searchInput) {
            searchInput.value = params.get("q");
        }

        SearchProducts();

        if (params.toString() && productsContainer) {
            productsContainer.scrollIntoView();
        }
    } else if (IsFavoritesPage()) {
        RenderFavorites();
    } else if (IsBasketPage()) {
        RenderBasket();
    }
}

function ShowMessage(message) {
    if (searchStatus) {
        searchStatus.textContent = message;
        return;
    }
    const root = document.getElementById("basket-root");
    if (root) {
        root.innerHTML = `<div class="empty-state">${message}</div>`;
    }
}


/* ===== 7. MƏHSULLARI EKRANA ÇIXARMAQ ===== */

function BasketLabel(product) {
    if (!product.inStock) {
        return "Unavailable";
    }
    const quantity = cart.getQuantity(product.id);
    if (quantity > 0) {
        return `In Basket ×${quantity} +`;
    }
    return "Add Basket";
}

// Məhsulda saved klikləyəndə dəyişən yazı
function FavLabel(id) {
    if (favoriteIds.indexOf(String(id)) !== -1) {
        return "♥ Saved";
    }
    return "♥ Favorite";
}

function RenderFeatures(features) {
    let html = "";
    if (!features) {
        return html;
    }
    for (const key in features) {
        html += `<p><strong>${key}:</strong> ${features[key]}</p>`;
    }
    return html;
}

// Bir məhsul kartının HTML-ini hazırlayır
function ProductCard(product) {
    let stockText = "Out of Stock";
    let stockClass = "stock-out";
    let cardClass = "out-of-stock";
    let disabledText = "disabled";

    if (product.inStock) {
        stockText = "In Stock";
        stockClass = "stock-in";
        cardClass = "";
        disabledText = "";
    }

    return `
        <div class="product-card ${cardClass}">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.gender} · ${product.sub}</h3>
            <p>${product.name}</p>
            <h4>${product.price} ${product.currency}</h4>
            <p>Category: ${product.category}</p>
            <p class="stock ${stockClass}">${stockText}</p>
            <div class="product-features">
                ${RenderFeatures(product.features)}
            </div>
            <button type="button" class="basket-btn"
                    data-basket="${product.id}"
                    onclick="AddBasket('${product.id}')"
                    ${disabledText}>
                ${BasketLabel(product)}
            </button>
            <button type="button" class="favorite-btn"
                    data-fav="${product.id}"
                    onclick="AddFavorite('${product.id}')">
                ${FavLabel(product.id)}
            </button>
        </div>
    `;
}

// Məhsulların hamısını ekranda göstəririk
let productsContainer = null;
function ShowProducts(list) {
    if (!productsContainer) return;

    if (list.length === 0) {
        productsContainer.innerHTML = `<div class="no-results">No products found.</div>`;
        return;
    }

    let html = "";
    for (let i = 0; i < list.length; i++) {
        html += ProductCard(list[i]);
    }
    productsContainer.innerHTML = html;
}


/* ===== 8. AXTARIŞ ===== */

// Menyudan seçilmiş bölməyə görə məhsulları süzür

function GetBaseList() {
    if (!selectedCatalogItem) {
        return allProducts;
    }

    const result = [];

    for (let i = 0; i < allProducts.length; i++) {
        const product = allProducts[i];

        if (Norm(product.gender) !== Norm(selectedCatalogItem.main)) continue;
        if (Norm(product.category) !== Norm(selectedCatalogItem.group)) continue;

        if (selectedCatalogItem.item &&
            Norm(product.sub) !== Norm(selectedCatalogItem.item)) continue;

        result.push(product);
    }

    return result;
}

// Məhsulları axtarır və göstərir
function SearchProducts() {
    const query = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const words = query === "" ? [] : query.split(/\s+/);

    const baseList = GetBaseList();
    const found = [];

    for (let i = 0; i < baseList.length; i++) {
        const product = baseList[i];

        const text = (
            product.gender + " " +
            product.name + " " +
            product.category + " " +
            product.sub
        ).toLowerCase();

        let allWordsFound = true;

        for (let j = 0; j < words.length; j++) {
            if (text.indexOf(words[j]) === -1) {
                allWordsFound = false;
                break;
            }
        }

        if (allWordsFound) {
            found.push(product);
        }
    }

    ShowProducts(found);
}

// Axtarış xanasının hadisəsi
function SetupSearch() {
    if (!searchInput) return;

    searchInput.addEventListener("input", function () {
        if (IsHomePage()) {
            SearchProducts();
        }
    });
}


/* ===== 9. SƏBƏT VƏ SEVİMLİLƏR ===== */

// Sevimliləri yaddaşa yazır
function SaveFavorites() {
    setCookie("quickbuy-favs", JSON.stringify(favoriteIds));
}

// Yuxarıdakı sayğacları yeniləyir.
function UpdateCounts() {
    const basketCount = document.getElementById("basket-count");
    const favCount = document.getElementById("fav-count");

    if (basketCount) {
        basketCount.textContent = cart.getCount();
    }
    if (favCount) {
        favCount.textContent = favoriteIds.length;
    }
}

// Kartdakı düymələrin yazısını yeniləyir
function RefreshCardButtons(id) {
    const product = FindProduct(id);
    if (!product) return;

    const basketButtons = document.querySelectorAll('[data-basket="' + id + '"]');
    for (let i = 0; i < basketButtons.length; i++) {
        basketButtons[i].textContent = BasketLabel(product);
    }

    const favButtons = document.querySelectorAll('[data-fav="' + id + '"]');
    for (let i = 0; i < favButtons.length; i++) {
        favButtons[i].textContent = FavLabel(id);
    }
}

// Səbətə 1 ədəd əlavə edir
function AddBasket(id) {
    const product = FindProduct(id);
    if (!product) {
        return;
    }

    cart.add(product);
    UpdateCounts();
    RefreshCardButtons(id);
}

// Sevimlilərə əlavə edir, artıq varsa silir
function AddFavorite(id) {
    const key = String(id);
    const position = favoriteIds.indexOf(key);

    if (position === -1) {
        favoriteIds.push(key);           // yoxdur → əlavə et
    } else {
        favoriteIds.splice(position, 1); // var → sil
    }

    SaveFavorites();
    UpdateCounts();
    RefreshCardButtons(id);

    // Favorites səhifəsindəyiksə, siyahını yenilə
    if (IsFavoritesPage()) {
        RenderFavorites();
    }
}


/* ===== 10. BASKET ƏMƏLİYYATLARI ===== */

// Apply düyməsi: promo kodu yoxlayır və tətbiq edir
function ApplyPromo() {
    const input = document.getElementById("promo-input");
    const code = input ? input.value.trim().toUpperCase() : "";

    let message = "";
    let ok = false;

    if (code === "") {
        cart.applyPromo("");
        message = "Enter a promo code.";
    } else if (cart.applyPromo(code)) {
        ok = true;
        message = "Promo code applied: " + promo_codes[code] + "% off.";
    } else {
        message = "Invalid promo code.";
    }

    RenderBasket();   // səhifəni yenidən çəkir, endirim sətri görünür

    const note = document.getElementById("promo-message");
    if (note) {
        note.textContent = message;
        note.className = "promo-message " + (ok ? "promo-ok" : "promo-error");
    }
}

// Səbətdə sayı dəyişir (+1 və ya -1)
function ChangeQty(id, change) {
    cart.updateQuantity(id, change);
    UpdateCounts();
    RenderBasket();
}

// Məhsulu səbətdən silir
function RemoveFromBasket(id) {
    cart.remove(id);
    UpdateCounts();
    RenderBasket();
}

// Səbəti tam boşaldır
function ClearBasket() {
    cart.clear();
    UpdateCounts();
    RenderBasket();
}

// --------------------------- BUY
function Buy() {
    for (let i = 0; i < cart.items.length; i++) {
        const product = cart.items[i].product;
        product.reduceStock(cart.items[i].quantity);

        if (typeof product.count === "number") {
            stockData[product.id] = product.count;
        }
    }
    setCookie("quickbuy-stock", JSON.stringify(stockData));

    cart.clear();
    UpdateCounts();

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
// --------------------------- BUY


/* ===== 12. TEMA (Dark / Light) ===== */
function SetupTheme() {
    const root = document.documentElement;
    const button = document.getElementById("theme-toggle");
    const label = document.getElementById("theme-label");
    const year = document.getElementById("year");

    function ApplyTheme(theme) {
        root.setAttribute("data-theme", theme);
        if (label) {
            if (theme === "dark") {
                label.textContent = "Light";
            } else {
                label.textContent = "Dark";
            }
        }
        setCookie("quickbuy-theme", theme);
    }

    let savedTheme = getCookieValue("quickbuy-theme");
    if (savedTheme !== "light") {
        savedTheme = "dark";
    }
    ApplyTheme(savedTheme);

    if (button) {
        button.addEventListener("click", function () {
            if (root.getAttribute("data-theme") === "dark") {
                ApplyTheme("light");
            } else {
                ApplyTheme("dark");
            }
        });
    }
    if (year) {
        year.textContent = new Date().getFullYear();
    }
}


/* ===== 13. KATALOQ MENYUSU ===== */
let navButtons = [];
let menuPanel = null;
let menuList = null;
let menuSub = null;
let menuAllButton = null;
let openMain = null;
let closeTimer = null;

// Katalogdan Men / Women / Kids seçimləri
function GoToCatalog(main, group, item) {
    if (!IsHomePage()) {
        let url = "index.html?main=" + encodeURIComponent(main) + "&group=" + encodeURIComponent(group);
        if (item) {
            url += "&item=" + encodeURIComponent(item);
        }
        location.href = url;
        return;
    }

    selectedCatalogItem = { main: main, group: group, item: item || null };
    if (searchInput) {
        searchInput.value = "";
    }
    SearchProducts();

    if (productsContainer) {
        productsContainer.scrollIntoView({ behavior: "smooth" });
    }
}

function ShowAllProducts() {
    if (!IsHomePage()) {
        location.href = "index.html";
        return;
    }
    selectedCatalogItem = null;
    if (searchInput) {
        searchInput.value = "";
    }
    SearchProducts();
}

function CloseMenu() {
    if (!menuPanel) return;
    menuPanel.hidden = true;
    openMain = null;
    for (let i = 0; i < navButtons.length; i++) {
        navButtons[i].classList.remove("open");
        navButtons[i].setAttribute("aria-expanded", "false");
    }
}

function MakeItemButton(group, text, item, extraClass) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cm-item " + extraClass;
    button.textContent = text;
    button.addEventListener("click", function () {
        GoToCatalog(openMain, group, item);
        CloseMenu();
    });
    return button;
}

function ShowGroup(group) {
    if (!openMain || !CATALOG[openMain]) return;
    const items = CATALOG[openMain][group];
    if (!items) return;

    const groupButtons = menuList.querySelectorAll("button");
    for (let i = 0; i < groupButtons.length; i++) {
        if (groupButtons[i].textContent === group) {
            groupButtons[i].classList.add("active");
        } else {
            groupButtons[i].classList.remove("active");
        }
    }

    menuSub.innerHTML = "";

    const title = document.createElement("h2");
    title.textContent = openMain + " · " + group;

    const grid = document.createElement("div");
    grid.className = "cm-grid";
    grid.appendChild(MakeItemButton(group, "All " + group, null, "cm-item-all"));
    for (let i = 0; i < items.length; i++) {
        grid.appendChild(MakeItemButton(group, items[i], items[i], ""));
    }

    menuSub.appendChild(title);
    menuSub.appendChild(grid);
    menuSub.appendChild(menuAllButton);
}

function MakeGroupButton(group) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = group;
    button.addEventListener("mouseover", function () {
        ShowGroup(group);
    });
    button.addEventListener("click", function () {
        ShowGroup(group);
    });
    const li = document.createElement("li");
    li.appendChild(button);
    return li;
}

function ShowMain(mainName) {
    if (!CATALOG[mainName]) return;
    openMain = mainName;

    for (let i = 0; i < navButtons.length; i++) {
        if (navButtons[i].dataset.main === mainName) {
            navButtons[i].classList.add("open");
            navButtons[i].setAttribute("aria-expanded", "true");
        } else {
            navButtons[i].classList.remove("open");
            navButtons[i].setAttribute("aria-expanded", "false");
        }
    }

    const groups = Object.keys(CATALOG[mainName]);
    menuList.innerHTML = "";
    for (let i = 0; i < groups.length; i++) {
        menuList.appendChild(MakeGroupButton(groups[i]));
    }

    menuPanel.hidden = false;

    if (groups.length > 0) {
        ShowGroup(groups[0]);
    }
}

function ConnectNavButton(button) {
    button.addEventListener("mouseenter", function () {
        clearTimeout(closeTimer);
        ShowMain(button.dataset.main);
    });
    button.addEventListener("focus", function () {
        ShowMain(button.dataset.main);
    });
    button.addEventListener("click", function () {
        ShowMain(button.dataset.main);
    });
}

// Menyunu hazırlayır
function SetupCatalogMenu() {
    const menu = document.querySelector("catalog-menu");
    if (!menu) return;
    const nav = menu.querySelector("#main-nav");
    if (!nav) return;

    menu.style.display = "contents";
    navButtons = nav.querySelectorAll("button");

    const host = menu.closest(".container") || document.body;

    menuPanel = document.createElement("nav");
    menuPanel.className = "cm-panel";
    menuPanel.id = "catalog-panel";
    menuPanel.hidden = true;
    menuPanel.setAttribute("aria-label", "Product catalog");

    menuList = document.createElement("ul");
    menuList.className = "cm-list";

    menuSub = document.createElement("div");
    menuSub.className = "cm-sub";

    menuAllButton = document.createElement("button");
    menuAllButton.type = "button";
    menuAllButton.className = "cm-all";
    menuAllButton.textContent = "All Products";
    menuAllButton.addEventListener("click", function () {
        ShowAllProducts();
        CloseMenu();
    });

    menuPanel.appendChild(menuList);
    menuPanel.appendChild(menuSub);
    host.appendChild(menuPanel);

    for (let i = 0; i < navButtons.length; i++) {
        ConnectNavButton(navButtons[i]);
    }

    host.addEventListener("mouseenter", function () {
        clearTimeout(closeTimer);
    });
    host.addEventListener("mouseleave", function () {
        closeTimer = setTimeout(CloseMenu, 200);
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            CloseMenu();
        }
    });
}


/* ===== 14. PROQRAMI BAŞLATMAQ ===== */

function StartApp() {
    productsContainer =
        document.getElementById("products") ||
        document.getElementById("products-container");
    searchStatus = document.getElementById("search-status");
    searchButton = document.getElementById("search-button");
    searchInput = document.getElementById("search-input");

    // Hər şeyi hazırla
    SetupTheme();
    SetupSearch();
    StartPlaceholder();
    SetupCatalogMenu();
    UpdateCounts();

    GetProducts();
}

document.addEventListener("DOMContentLoaded", StartApp);

window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        location.reload();
    }
});