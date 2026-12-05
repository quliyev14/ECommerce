/* =========================================================
   QuickBuy - SADƏ VERSİYA
   Bu bir fayl 3 səhifə üçün işləyir: index, favorites, basket

   Faylın quruluşu (yuxarıdan aşağı):
   1. Dəyişənlər
   2. Yaddaş (localStorage)
   3. Səhifəni tanımaq və kiçik köməkçilər
   4. Axtarış xanasında yazı effekti
   5. (Slide tam CSS-ə köçürüldü, JS-də yoxdur)
   6. Məhsulları yükləmək
   7. Məhsulları ekrana çıxarmaq
   8. Axtarış
   9. Səbət və sevimlilər (əlavə et / sil)
   10. Favorites səhifəsi
   11. Basket səhifəsi (promo kod daxil)
   12. Tema (Dark / Light)
   13. Kataloq menyusu
   14. Proqramı başlatmaq
   ========================================================= */


/* ===== 1. DƏYİŞƏNLƏR ===== */

// Hansı səhifədəyik? "home", "favorites" və ya "basket"
let PAGE = "home";

// HTML-dəki elementlər (StartApp funksiyası onları tapacaq)
let productsContainer = null;
let searchStatus = null;
let searchButton = null;
let searchInput = null;

// JSON-dan gələn bütün məhsullar
let allProducts = [];

// JSON-dan gələn kataloq (menyu üçün)
let CATALOG = {};

// Menyudan seçilmiş bölmə. Seçilməyibsə null olur
let selectedCatalogItem = null;


/* ===== 2. YADDAŞ (localStorage) ===== */
// localStorage brauzerdə məlumat saxlayır, səhifəni bağlasan da silinmir.

// Yaddaşdan oxuyur. Tapmasa "fallback" qaytarır
function ReadStorage(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        if (data === null) {
            return fallback;
        }
        return JSON.parse(data);
    } catch (error) {
        return fallback;
    }
}

// Yaddaşa yazır
function WriteStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.log("Storage error:", error);
    }
}

let basketItems = ReadStorage("quickbuy-basket", {});

let favoriteIds = ReadStorage("quickbuy-favs", []);
if (!Array.isArray(favoriteIds)) {
    favoriteIds = [];
}
// Hamısını mətnə çeviririk ki, 1 və "1" qarışmasın
favoriteIds = favoriteIds.map(String);

// Alışdan sonra qalan say: { "2": 7, "5": 0 }
let stockData = ReadStorage("quickbuy-stock", {});

// Promo kodlar: kod → endirim faizi
const promo_codes = {
    "STEPIT20": 20,
    "STEPIT50": 50
};

// Tətbiq olunmuş promo kod (yoxdursa null)
let appliedPromo = ReadStorage("quickbuy-promo", null);





/* ===== 3. SƏHİFƏNİ TANIMAQ VƏ KİÇİK KÖMƏKÇİLƏR ===== */



// Hansı səhifədəyik?
function FindPage() {
    if (document.body.dataset.page) {
        return document.body.dataset.page;
    }
    if (document.getElementById("basket-root")) {
        return "basket";
    }
    if (location.pathname.indexOf("basket") !== -1) {
        return "basket";
    }
    if (location.pathname.indexOf("favorite") !== -1) {
        return "favorites";
    }
    return "home";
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

// Məhsulun şəkli yoxdursa göstərilən boz şəkil
const EMPTY_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect width='300' height='300' fill='%23888888'/%3E%3C/svg%3E";


/* ===== 4. AXTARIŞ XANASINDA YAZI EFFEKTİ ===== */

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

let charCount = 0;          // neçə hərf yazılıb
let isDeleting = false;     // silirik, yoxsa yazırıq?
let currentWord = "";       // hazırkı söz

// Siyahıdan təsadüfi söz seçir
function GetRandomWord() {
    const randomIndex = Math.floor(Math.random() * PLACEHOLDER_WORDS.length);
    return PLACEHOLDER_WORDS[randomIndex];
}

// Hər 100 millisaniyədən bir bir hərf yazır və ya silir
function StartPlaceholder() {
    if (!searchInput) return;
    currentWord = GetRandomWord();

    setInterval(function () {
        if (isDeleting === false) {
            // Yazırıq
            charCount++;
            searchInput.placeholder = currentWord.substring(0, charCount);
            if (charCount === currentWord.length) {
                isDeleting = true;
            }
        } else {
            // Silirik
            charCount--;
            searchInput.placeholder = currentWord.substring(0, charCount);
            if (charCount === 0) {
                isDeleting = false;
                currentWord = GetRandomWord();
            }
        }
    }, 100);
}


/* ===== 6. MƏHSULLARI YÜKLƏMƏK ===== */

// api/products.json faylını oxuyur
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
            allProducts = data.products || [];

            // Hər məhsulu yoxlayırıq
            for (let i = 0; i < allProducts.length; i++) {
                const product = allProducts[i];

                // Şəkli yoxdursa
                if (!product.image) {
                    if (typeof MakeArt === "function") {
                        product.image = MakeArt(product.color, product.category);
                    } else {
                        product.image = EMPTY_IMAGE;
                    }
                }

                // count (say) varsa, 0-dan çoxdursa məhsul stokdadır
                if (typeof product.count === "number") {
                    product.inStock = product.count > 0;
                }

                // Əvvəl alınmış məhsulların qalan sayını tətbiq et
                if (typeof stockData[product.id] === "number") {
                    product.count = stockData[product.id];
                    product.inStock = product.count > 0;
                }

                // Nə count, nə inStock yoxdursa, məhsul stokda sayılır
                if (product.inStock === undefined) {
                    product.inStock = true;
                }
            }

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

// Məhsullar yüklənəndən sonra səhifəyə uyğun işi görür
function OnProductsReady() {
    if (PAGE === "home") {
        // Adresdən kataloq seçimini və axtarış sözünü oxu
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

        // Adresdə parametr varsa, məhsullara qədər aşağı sürüş
        if (params.toString()) {
            const container = document.getElementById("products-container");
            if (container) {
                container.scrollIntoView();
            }
        }
    } else if (PAGE === "favorites") {
        RenderFavorites();
    } else if (PAGE === "basket") {
        RenderBasket();
    }
}

// Xəta mesajını göstərir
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

// Səbət düyməsinin yazısı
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

// Sevimli düyməsinin yazısı
function FavLabel(id) {
    if (favoriteIds.indexOf(String(id)) !== -1) {
        return "♥ Saved";
    }
    return "♥ Favorite";
}

// Məhsulun xüsusiyyətlərini (features) HTML kimi hazırlayır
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

    // Diqqət: id dırnaq içindədir ('...'), ona görə mətn də, rəqəm də işləyir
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

// Siyahıdakı bütün məhsulları ekrana çıxarır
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


/* ----- TEMPLATE VERSİYASI (əlavə) -----
   Yuxarıdakı köhnə funksiyalara toxunulmayıb.
   HTML-dəki <template id="product-template">-i kopyalayıb doldurur.
   İstifadə etmək üçün: ShowProducts əvəzinə ShowProductsFromTemplate(list) çağır. */

// Bir məhsul kartı hazırlayır (template-dən)
function ProductCardFromTemplate(product) {
    const template = document.getElementById("product-template");
    if (!template) return null;

    const card = template.content.firstElementChild.cloneNode(true);

    card.querySelector(".pc-tag").textContent = product.gender + " · " + product.sub;
    card.querySelector(".pc-name").textContent = product.name;
    card.querySelector(".pc-price").textContent = product.price + " " + product.currency;
    card.querySelector(".pc-category").textContent = "Category: " + product.category;

    const image = card.querySelector(".pc-image");
    image.src = product.image;
    image.alt = product.name;

    const stock = card.querySelector(".pc-stock");
    if (product.inStock) {
        stock.textContent = "In Stock";
        stock.classList.add("stock-in");
    } else {
        stock.textContent = "Out of Stock";
        stock.classList.add("stock-out");
        card.classList.add("out-of-stock");
    }

    const featuresBox = card.querySelector(".pc-features");
    if (product.features) {
        for (const key in product.features) {
            const p = document.createElement("p");
            const strong = document.createElement("strong");
            strong.textContent = key + ":";
            p.appendChild(strong);
            p.appendChild(document.createTextNode(" " + product.features[key]));
            featuresBox.appendChild(p);
        }
    }

    const basketButton = card.querySelector(".pc-basket");
    basketButton.dataset.basket = product.id;
    basketButton.textContent = BasketLabel(product);
    basketButton.disabled = !product.inStock;
    basketButton.addEventListener("click", function () {
        AddBasket(product.id);
    });

    const favButton = card.querySelector(".pc-fav");
    favButton.dataset.fav = product.id;
    favButton.textContent = FavLabel(product.id);
    favButton.addEventListener("click", function () {
        AddFavorite(product.id);
    });

    return card;
}

// Siyahıdakı bütün məhsulları template ilə ekrana çıxarır
function ShowProductsFromTemplate(list) {
    if (!productsContainer) return;

    if (list.length === 0) {
        productsContainer.innerHTML = `<div class="no-results">No products found.</div>`;
        return;
    }

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < list.length; i++) {
        fragment.appendChild(ProductCardFromTemplate(list[i]));
    }
    productsContainer.innerHTML = "";
    productsContainer.appendChild(fragment);
}


/* ===== 8. AXTARIŞ ===== */

// Menyudan seçilmiş bölməyə görə məhsulları süzür
function GetBaseList() {
    // Heç nə seçilməyibsə, hamısı
    if (!selectedCatalogItem) {
        return allProducts;
    }

    const result = [];
    for (let i = 0; i < allProducts.length; i++) {
        const product = allProducts[i];

        if (product.gender !== selectedCatalogItem.main) continue;
        if (product.category !== selectedCatalogItem.group) continue;
        if (selectedCatalogItem.item && product.sub !== selectedCatalogItem.item) continue;

        result.push(product);
    }
    return result;
}

// "Men / Shoes — 5 product(s)" kimi yazını göstərir
function UpdateStatus(count) {
    if (!searchStatus) return;

    const query = searchInput ? searchInput.value.trim() : "";
    let path = "";

    if (selectedCatalogItem) {
        const parts = [selectedCatalogItem.main, selectedCatalogItem.group];
        if (selectedCatalogItem.item) {
            parts.push(selectedCatalogItem.item);
        }
        path = parts.join(" / ");
    }

    if (path === "" && query === "") {
        searchStatus.textContent = "";
        return;
    }

    let text = path;
    if (path !== "" && query !== "") {
        text += " · ";
    }
    if (query !== "") {
        text += '"' + query + '"';
    }
    searchStatus.textContent = text + " — " + count + " product(s)";
}

// Axtarış (yalnız ana səhifədə)
function SearchProducts() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    // Axtarış sözlərini ayırırıq: "men shoes" → ["men", "shoes"]
    const words = query === "" ? [] : query.split(" ");

    const baseList = GetBaseList();
    const found = [];

    for (let i = 0; i < baseList.length; i++) {
        const product = baseList[i];
        const text = (product.gender + " " + product.name + " " + product.category + " " + product.sub).toLowerCase();

        // Bütün sözlər məhsulda tapılmalıdır
        let allWordsFound = true;
        for (let j = 0; j < words.length; j++) {
            if (words[j] !== "" && text.indexOf(words[j]) === -1) {
                allWordsFound = false;
            }
        }
        if (allWordsFound) {
            found.push(product);
        }
    }

    UpdateStatus(found.length);
    ShowProducts(found);
}

// Ana səhifəyə keçir (axtarış sözü ilə birlikdə)
function GoToHomePage() {
    const query = searchInput ? searchInput.value.trim() : "";
    if (query !== "") {
        location.href = "index.html?q=" + encodeURIComponent(query);
    } else {
        location.href = "index.html";
    }
}

// Axtarış düyməsi və ya Enter basılanda
function DoSearch() {
    if (PAGE === "home") {
        SearchProducts();
    } else {
        GoToHomePage();
    }
}

// Axtarış xanasının və düyməsinin hadisələri
function SetupSearch() {
    if (searchInput) {
        // Yazdıqca axtar (yalnız ana səhifədə)
        searchInput.addEventListener("input", function () {
            if (PAGE === "home") {
                SearchProducts();
            }
        });
        // Enter basılanda
        searchInput.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                DoSearch();
            }
        });
    }
    if (searchButton) {
        searchButton.addEventListener("click", DoSearch);
    }
}


/* ===== 9. SƏBƏT VƏ SEVİMLİLƏR ===== */

// Səbəti və sevimliləri yaddaşa yazır
function SaveAll() {
    WriteStorage("quickbuy-basket", basketItems);
    WriteStorage("quickbuy-favs", favoriteIds);
}

// Yuxarıdakı sayğacları yeniləyir
function UpdateCounts() {
    let total = 0;
    for (const id in basketItems) {
        total += basketItems[id];
    }

    const basketCount = document.getElementById("basket-count");
    const favCount = document.getElementById("fav-count");

    if (basketCount) {
        basketCount.textContent = total;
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

    // Məhsul tapılmadısa və ya stokda deyilsə, heç nə etmə
    if (!product || !product.inStock) {
        return;
    }

    const current = basketItems[id] || 0;

    // Səbətdəki say stokdakından çox ola bilməz
    if (typeof product.count === "number" && current >= product.count) {
        return;
    }

    basketItems[id] = current + 1;

    SaveAll();
    UpdateCounts();
    RefreshCardButtons(id);
}

// Sevimlilərə əlavə edir, artıq varsa silir
function AddFavorite(id) {
    const key = String(id);
    const position = favoriteIds.indexOf(key);

    if (position === -1) {
        favoriteIds.push(key);          // yoxdur → əlavə et
    } else {
        favoriteIds.splice(position, 1); // var → sil
    }

    SaveAll();
    UpdateCounts();
    RefreshCardButtons(id);

    // Favorites səhifəsindəyiksə, siyahını yenilə
    if (PAGE === "favorites") {
        RenderFavorites();
    }
}


/* ===== 10. FAVORITES SƏHİFƏSİ ===== */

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


/* ===== 11. BASKET SƏHİFƏSİ ===== */

function RenderBasket() {
    const root = document.getElementById("basket-root");
    const sub = document.getElementById("basket-sub");
    if (!root || !sub) return;

    // Səbətdəki məhsulları siyahıya yığırıq
    const rows = [];
    for (const id in basketItems) {
        const product = FindProduct(id);
        const quantity = basketItems[id];
        if (product && quantity > 0) {
            rows.push({ product: product, qty: quantity });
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

    // Ümumi say və məbləği hesabla
    let count = 0;
    let subtotal = 0;
    const currency = rows[0].product.currency;

    for (let i = 0; i < rows.length; i++) {
        count += rows[i].qty;
        subtotal += Number(rows[i].product.price) * rows[i].qty;
    }

    // Çatdırılma: 100-dən azdırsa 5, əks halda pulsuz
    let delivery = 5;
    if (subtotal >= 100) {
        delivery = 0;
    }

    // Promo kod endirimi
    let discountPercent = 0;
    let discount = 0;
    if (appliedPromo && promo_codes.hasOwnProperty(appliedPromo)) {
        discountPercent = promo_codes[appliedPromo];
        discount = subtotal * discountPercent / 100;
    }
    const total = subtotal - discount + delivery;

    let discountHTML = "";
    if (discount > 0) {
        discountHTML = `
            <div class="summary-row promo-row">
                <span>Discount (${appliedPromo} · −${discountPercent}%)</span>
                <span>−${discount.toFixed(2)} ${currency}</span>
            </div>
        `;
    }

    sub.textContent = count + " item(s)";

    // Hər məhsul üçün bir sətir
    let productsHTML = "";
    for (let i = 0; i < rows.length; i++) {
        const product = rows[i].product;
        const quantity = rows[i].qty;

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
                    <span>${quantity}</span>
                    <button type="button" onclick="ChangeQty('${product.id}', 1)" aria-label="Increase">+</button>
                </div>
                <div class="br-price">${Number(product.price) * quantity} ${product.currency}</div>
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
                    <input type="text" id="promo-input" placeholder="Promo code"
                           value="${appliedPromo || ""}" autocomplete="off"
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

// Apply düyməsi: promo kodu yoxlayır və tətbiq edir
function ApplyPromo() {
    const input = document.getElementById("promo-input");
    const code = input ? input.value.trim().toUpperCase() : "";

    let message = "";
    let ok = false;

    if (code === "") {
        appliedPromo = null;
        message = "Enter a promo code.";
    } else if (promo_codes.hasOwnProperty(code)) {
        appliedPromo = code;
        ok = true;
        message = "Promo code applied: " + promo_codes[code] + "% off.";
    } else {
        appliedPromo = null;
        message = "Invalid promo code.";
    }

    WriteStorage("quickbuy-promo", appliedPromo);
    RenderBasket();   // səhifəni yenidən çəkir, endirim sətri görünür

    const note = document.getElementById("promo-message");
    if (note) {
        note.textContent = message;
        note.className = "promo-message " + (ok ? "promo-ok" : "promo-error");
    }
}

// Səbətdə sayı dəyişir (+1 və ya -1)
function ChangeQty(id, change) {
    const newQuantity = (basketItems[id] || 0) + change;
    const product = FindProduct(id);

    // Stokdakından çox ola bilməz
    if (product && typeof product.count === "number" && newQuantity > product.count) {
        return;
    }

    if (newQuantity <= 0) {
        delete basketItems[id];     // say 0 oldu → səbətdən sil
    } else {
        basketItems[id] = newQuantity;
    }

    SaveAll();
    UpdateCounts();
    RenderBasket();
}

// Məhsulu səbətdən silir
function RemoveFromBasket(id) {
    delete basketItems[id];
    SaveAll();
    UpdateCounts();
    RenderBasket();
}

// Səbəti tam boşaldır
function ClearBasket() {
    basketItems = {};
    appliedPromo = null;
    WriteStorage("quickbuy-promo", null);
    SaveAll();
    UpdateCounts();
    RenderBasket();
}

// Buy düyməsi: alınan sayı stokdan çıxır
function Buy() {
    for (const id in basketItems) {
        const product = FindProduct(id);
        if (!product) continue;

        // Yalnız say (count) olan məhsullarda stok azalır
        if (typeof product.count === "number") {
            let bought = basketItems[id];
            if (bought > product.count) {
                bought = product.count;
            }
            product.count = product.count - bought;

            if (product.count <= 0) {
                product.count = 0;
                product.inStock = false;
            }
            stockData[product.id] = product.count;
        }
    }

    WriteStorage("quickbuy-stock", stockData);

    // Səbəti təmizlə
    basketItems = {};
    appliedPromo = null;
    WriteStorage("quickbuy-promo", null);
    SaveAll();
    UpdateCounts();

    // Təşəkkür mesajı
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


/* ===== 12. TEMA (DARK / LIGHT) ===== */

function SetupTheme() {
    const root = document.documentElement;
    const button = document.getElementById("theme-toggle");
    const label = document.getElementById("theme-label");
    const year = document.getElementById("year");

    // Temanı tətbiq edir və yadda saxlayır
    function ApplyTheme(theme) {
        root.setAttribute("data-theme", theme);
        if (label) {
            if (theme === "dark") {
                label.textContent = "Light";
            } else {
                label.textContent = "Dark";
            }
        }
        WriteStorage("quickbuy-theme", theme);
    }

    // Əvvəl seçilmiş temanı oxu (yoxdursa dark)
    let savedTheme = ReadStorage("quickbuy-theme", "dark");
    if (savedTheme !== "light") {
        savedTheme = "dark";
    }
    ApplyTheme(savedTheme);

    // Düyməyə basanda tema dəyişir
    if (button) {
        button.addEventListener("click", function () {
            if (root.getAttribute("data-theme") === "dark") {
                ApplyTheme("light");
            } else {
                ApplyTheme("dark");
            }
        });
    }

    // Aşağıda cari ili yazır
    if (year) {
        year.textContent = new Date().getFullYear();
    }
}


/* ===== 13. KATALOQ MENYUSU ===== */
// HTML-də <catalog-menu> etiketi və içində id="main-nav" olan düymələr var.
// Bu kod həmin düymələrin üstünə gələndə açılan paneli yaradır.

let navButtons = [];        // yuxarıdakı əsas düymələr (Men, Women ...)
let menuPanel = null;       // açılan panel
let menuList = null;        // panelin sol tərəfi (kateqoriyalar)
let menuSub = null;         // panelin sağ tərəfi (alt kateqoriyalar)
let menuAllButton = null;   // "All Products" düyməsi
let openMain = null;        // hazırda açıq olan bölmə
let closeTimer = null;      // menyunu gecikmə ilə bağlamaq üçün

// Kataloqdan seçim edildikdə işə düşür
function GoToCatalog(main, group, item) {
    if (PAGE !== "home") {
        // Başqa səhifədəyiksə, ana səhifəyə keç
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

    const container = document.getElementById("products-container");
    if (container) {
        container.scrollIntoView({ behavior: "smooth" });
    }
}

// "All Products" seçiləndə
function ShowAllProducts() {
    if (PAGE !== "home") {
        location.href = "index.html";
        return;
    }
    selectedCatalogItem = null;
    if (searchInput) {
        searchInput.value = "";
    }
    SearchProducts();
}

// Menyunu bağlayır
function CloseMenu() {
    if (!menuPanel) return;
    menuPanel.hidden = true;
    openMain = null;
    for (let i = 0; i < navButtons.length; i++) {
        navButtons[i].classList.remove("open");
        navButtons[i].setAttribute("aria-expanded", "false");
    }
}

// Alt kateqoriya düyməsi yaradır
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

// Seçilmiş kateqoriyanın alt məhsullarını sağ tərəfdə göstərir
function ShowGroup(group) {
    if (!openMain || !CATALOG[openMain]) return;
    const items = CATALOG[openMain][group];
    if (!items) return;

    // Sol tərəfdə seçilmiş kateqoriyanı "active" et
    const groupButtons = menuList.querySelectorAll("button");
    for (let i = 0; i < groupButtons.length; i++) {
        if (groupButtons[i].textContent === group) {
            groupButtons[i].classList.add("active");
        } else {
            groupButtons[i].classList.remove("active");
        }
    }

    // Sağ tərəfi sıfırdan qur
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

// Sol tərəfdəki kateqoriya düyməsi yaradır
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

// Əsas düyməyə (məs. Men) basanda/üstünə gələndə paneli açır
function ShowMain(mainName) {
    if (!CATALOG[mainName]) return;   // JSON-da yoxdursa açma
    openMain = mainName;

    // Aktiv düyməni işarələ
    for (let i = 0; i < navButtons.length; i++) {
        if (navButtons[i].dataset.main === mainName) {
            navButtons[i].classList.add("open");
            navButtons[i].setAttribute("aria-expanded", "true");
        } else {
            navButtons[i].classList.remove("open");
            navButtons[i].setAttribute("aria-expanded", "false");
        }
    }

    // Sol siyahını qur
    const groups = Object.keys(CATALOG[mainName]);
    menuList.innerHTML = "";
    for (let i = 0; i < groups.length; i++) {
        menuList.appendChild(MakeGroupButton(groups[i]));
    }

    menuPanel.hidden = false;

    // İlk kateqoriyanı göstər
    if (groups.length > 0) {
        ShowGroup(groups[0]);
    }
}

// Əsas düymələrə hadisə bağlayır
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

    // Menyu hansı qutunun içindədir?
    const host = menu.closest(".container") || document.body;

    // Panel, sol siyahı, sağ hissə və "All Products" düyməsini yaradırıq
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

    // Düymələri bağla
    for (let i = 0; i < navButtons.length; i++) {
        ConnectNavButton(navButtons[i]);
    }

    host.addEventListener("mouseenter", function () {
        clearTimeout(closeTimer);
    });
    host.addEventListener("mouseleave", function () {
        closeTimer = setTimeout(CloseMenu, 200);
    });

    // Escape düyməsi menyunu bağlayır
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            CloseMenu();
        }
    });
}


/* ===== 14. PROQRAMI BAŞLATMAQ ===== */

function StartApp() {
    // Səhifəni tanı və HTML elementlərini tap
    PAGE = FindPage();
    productsContainer = document.getElementById("products");
    searchStatus = document.getElementById("search-status");
    searchButton = document.getElementById("search-button");
    searchInput = document.getElementById("search-input");

    // Hər şeyi hazırla
    SetupTheme();
    SetupSearch();
    StartPlaceholder();
    SetupCatalogMenu();
    UpdateCounts();

    // Məhsulları yüklə (qalan işlər yükləndikdən sonra OnProductsReady-də olur)
    GetProducts();
}

// Səhifə tam yüklənəndən sonra başla
document.addEventListener("DOMContentLoaded", StartApp);

// "Geri" düyməsi ilə qayıdanda köhnə vəziyyət görünməsin deyə səhifəni yenilə
window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        location.reload();
    }
});