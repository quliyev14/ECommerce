var productsContainer = null;
var searchStatus = null;
var searchInput = null;





//************************************************VERILEN ELEMENTID YE GORE TAPIRAM BIR FUNC , NORMALIZE BOSLUQ SILIR LOWER EDIR.
function idFind(id) {
    return document.getElementById(id);
}
//************************************************VERILEN ELEMENTID YE GORE TAPIRAM BIR FUNC , NORMALIZE BOSLUQ SILIR LOWER EDIR.



// Mətni kiçik hərflərə çevirib boşluqları silir
function toLowerTrim(value) {
    if (value === undefined || value === null) {
        return "";
    }
    //trim evvel ve son bosluqlari silir, tolowercase ise herfleri kicildir
    return String(value).trim().toLowerCase();
}
//************************************************VERILEN ELEMENTID YE GORE TAPIRAM BIR FUNC , NORMALIZE BOSLUQ SILIR LOWER EDIR.




// ********************************************SETCOOKIE VE. GETCOOKIE FUNKSIYALRI
function setCookie(name, value, seconds = 1000) {
    const d = new Date();
    d.setTime(d.getTime() + seconds * 1000);

    let expires = "expires=" + d.toUTCString();

    document.cookie = name + "=" + value + ";" + expires + ";path=/";
}

function getCookieValue(key) {
    let name = key + "=";
    //username=
    let decodedCookie = decodeURIComponent(document.cookie);

    let components = decodedCookie.split(';');

    for (let i = 0; i < components.length; i++) {
        let section = components[i];
        //username=Elvin
        while (section.charAt(0) == " ") {
            section = section.substring(1);

            if (section.indexOf(name) == 0) {
                return section.substring(name.length, section.length);
            }
        }
    }
    return "";
}
// ********************************************SETCOOKIE VE. GETCOOKIE FUNKSIYALRI






//---------------------------------------- COOKIE-DƏN JSON OXUYUR. XETA OLSA VƏ YA BOS OLSA, DEFAULT QAYTARIR.
function readJsonCookie(name, defaultValue) {
    var text = getCookieValue(name);
    if (text === "") {
        return defaultValue;
    }
    try {
        return JSON.parse(text);
    } catch (error) {
        return defaultValue;
    }
}
//---------------------------------------- COOKIE-DƏN JSON OXUYUR. XETA OLSA VƏ YA BOS OLSA, DEFAULT QAYTARIR.





//-----------------------HAL HAZIRDA OLDUGUMUZ PAGE TAPMAQ UCUN BELE BIR FUNCTION YAZMISAM.
function isBasketPage() {
    if (document.body.dataset.page === "basket") {
        return true;
    }
    if (idFind("basket-root") !== null) {
        return true;
    }
    return location.pathname.indexOf("basket") !== -1;
}

function isFavoritesPage() {
    if (document.body.dataset.page === "favorites") {
        return true;
    }
    return location.pathname.toLowerCase().indexOf("fav") !== -1;
}

function isHomePage() {
    return !isBasketPage() && !isFavoritesPage();
}
//-----------------------HAL HAZIRDA OLDUGUMUZ PAGE TAPMAQ UCUN BELE BIR FUNCTION YAZMISAM.








// [axtarılan söz, alt kateqoriya adı]
var product_array = [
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

var allProducts = [];
var CATALOG = {};



// Stok melumatlari (cookie-den oxuyur)
var stockData = readJsonCookie("quickbuy-stock", {});

// axtardigim sozu qaytarir product_array qarsiligi
function guessSub(data) {
    var name = toLowerTrim(data.name);
    for (var i = 0; i < product_array.length; i++) {
        if (name.indexOf(product_array[i][0]) !== -1) {
            return product_array[i][1];
        }
    }
    return data.category;
}

//------------jsondan gelen melumatlari obyeyekt cevirir
function createProduct(data) {
    var product = {};

    for (var key in data) {
        product[key] = data[key];
    }

    if (data.sub) {
        product.sub = data.sub;
    } else {
        product.sub = guessSub(data);
    }

    if (data.image) {
        product.image = data.image;
    } else if (typeof MakeArt === "function") {
        product.image = MakeArt(data.color, data.category);
    }

    // stoke
    if (typeof product.count === "number") {
        product.inStock = product.count > 0;
    }
    if (typeof stockData[product.id] === "number") {
        product.count = stockData[product.id];
        product.inStock = product.count > 0;
    }
    if (product.inStock === undefined) {
        product.inStock = true;
    }
    return product;
}

function findProduct(id) {
    for (var i = 0; i < allProducts.length; i++) {
        if (String(allProducts[i].id) === String(id)) {
            return allProducts[i];
        }
    }
    return null;
}


// Mehsulun stock da olub olmamisi ucun yazmisam gorek mehsul sayi stock da varmi
function canBuy(product, quantity) {
    if (product.inStock === false) {//stock
        return false;
    }
    if (typeof product.count === "number" && quantity > product.count) {
        return false;
    }
    return true;
}


//satisdan sonra stock dan sayi azildir...azaltmaq
function reduceStock(product, amount) {
    if (typeof product.count !== "number") {
        return;
    }
    product.count = product.count - amount;
    if (product.count < 0) {
        product.count = 0;
    }
    product.inStock = product.count > 0;
}




//----------------MEHSULLARI .JSON CEKMEK

async function getProducts() {
    try {
        var response = await fetch("api/products.json");
        if (!response.ok) {
            throw new Error("JSON file not found!");
        }

        var data = await response.json();

        CATALOG = data.catalog || {};

        var list = data.products || [];
        allProducts = [];
        for (var i = 0; i < list.length; i++) {
            allProducts.push(createProduct(list[i]));
        }

        loadCart();
        // updateCounts();
        onProductsReady();
    } catch (error) {
        console.log("Error:", error);
        if (location.protocol === "file:") {
            showMessage("Open the site with a local server, not by double-clicking the file.");
        } else {
            showMessage("Products could not be loaded.");
        }
    }
}
//----------------MEHSULLARI .JSON CEKMEK




function showMessage(message) {
    if (searchStatus !== null) {
        searchStatus.textContent = message;
        return;
    }
    var root = idFind("basket-root");
    if (root !== null) {
        root.innerHTML = '<div class="empty-state">' + message + "</div>";
    }
}


// =====================================================================
// 4. MƏHSUL KARTLARI (EKRANDA GÖSTƏRMƏK)
// =====================================================================

function emptyState(message) {
    return '<div class="empty-state">' + message + '<br><a href="index.html">Continue shopping</a></div>';
}

function renderFeatures(features) {
    var html = "";
    if (!features) {
        return html;
    }
    for (var key in features) {
        html += "<p><strong>" + key + ":</strong> " + features[key] + "</p>";
    }
    return html;
}

function basketLabel(product) {
    if (!product.inStock) {
        return "Unavailable";
    }
    var q = getBasketProductQuantity(product.id);
    if (q > 0) {
        return "In Basket ×" + q + " +";
    }
    return "Add Basket";
}

function favLabel(id) {
    if (favoriteIds.indexOf(String(id)) !== -1) {
        return "♥ Saved";
    }
    return "♥ Favorite";
}

function productCard(p) {
    var cardClass = "product-card";
    var stockClass = "stock stock-out";
    var stockText = "Out of Stock";
    var disabled = "disabled";

    if (p.inStock) {
        cardClass = "product-card";
        stockClass = "stock stock-in";
        stockText = "In Stock";
        disabled = "";
    } else {
        cardClass = "product-card out-of-stock";
    }

    return '<div class="' + cardClass + '">' +
        '<img src="' + p.image + '" alt="' + p.name + '">' +
        "<h3>" + p.gender + " · " + p.sub + "</h3>" +
        "<p>" + p.name + "</p>" +
        "<h4>" + p.price + " " + p.currency + "</h4>" +
        "<p>Category: " + p.category + "</p>" +
        '<p class="' + stockClass + '">' + stockText + "</p>" +
        '<div class="product-features">' + renderFeatures(p.features) + "</div>" +
        '<button type="button" class="basket-btn" data-basket="' + p.id + '" onclick="AddBasket(\'' + p.id + '\')" ' + disabled + ">" + basketLabel(p) + "</button>" +
        '<button type="button" class="favorite-btn" data-fav="' + p.id + '" onclick="AddFavorite(\'' + p.id + '\')">' + favLabel(p.id) + "</button>" +
        "</div>";
}

function showProducts(list) {
    if (productsContainer === null) {
        return;
    }

    if (list.length === 0) {
        productsContainer.innerHTML = '<div class="no-results">No products found.</div>';
        return;
    }

    var html = "";
    for (var i = 0; i < list.length; i++) {
        html += productCard(list[i]);
    }
    productsContainer.innerHTML = html;
}

// Kartdakı düymələrin yazısını yeniləyir
function refreshCardButtons(id) {
    var product = findProduct(id);
    if (product === null) {
        return;
    }

    var basketButtons = document.querySelectorAll('[data-basket="' + id + '"]');
    for (var i = 0; i < basketButtons.length; i++) {
        basketButtons[i].textContent = basketLabel(product);
    }

    var favButtons = document.querySelectorAll('[data-fav="' + id + '"]');
    for (var j = 0; j < favButtons.length; j++) {
        favButtons[j].textContent = favLabel(id);
    }
}

function AddBasket(id) {
    var product = findProduct(id);
    if (product === null) {
        return;
    }
    addProductToCart(product);
    // updateCounts();
    refreshCardButtons(id);
    showToast("Mehsul elave olundu");
}




//___________________________________________________________________SEARCH INPUT 
var selectedCatalogItem = null;

function getBaseList() {
    var s = selectedCatalogItem;
    if (s === null) return allProducts;

    return allProducts.filter(function (p) {
        return toLowerTrim(p.gender) === toLowerTrim(s.main)
            && toLowerTrim(p.category) === toLowerTrim(s.group)
            && (!s.item || toLowerTrim(p.sub) === toLowerTrim(s.item));
    });
}

function searchProducts() {
    var text = searchInput === null ? "" : toLowerTrim(searchInput.value);
    var words = text === "" ? [] : text.split(" ");

    var result = getBaseList().filter(function (p) {
        var productText = (p.gender + " " + p.name + " " + p.category + " " + p.sub).toLowerCase();
        // Bütün sözlər məhsulda olmalıdır
        return words.every(function (w) {
            return w === "" || productText.indexOf(w) !== -1;
        });
    });
    showProducts(result);
}

function setupSearch() {
    if (searchInput === null) return;
    searchInput.addEventListener("input", function () {
        if (isHomePage()) searchProducts();
    });
};
//___________________________________________________________________SEARCH INPUT 






//-----------------------------PLACE HOLDER
var placeholder_words = [
    "For ex: Handbag", "For ex: Summer Dress", "For ex: Sneakers",
    "For ex: Men's Jacket", "For ex: Kids Jacket", "For ex: Leather Boots",
    "For ex: School Bag", "For ex: High-Waist Jeans", "For ex: Oxford Shirt"
];

function randomWord() {
    return placeholder_words[Math.floor(Math.random() * placeholder_words.length)];
}

//input random doldurur
function startPlaceholder() {
    if (searchInput === null) return;

    var word = randomWord();
    var count = 0;
    var deleting = false;

    setInterval(function () {
        count += deleting ? -1 : 1;
        searchInput.placeholder = word.substring(0, count);

        if (!deleting && count === word.length) {
            deleting = true;
        } else if (deleting && count === 0) {
            deleting = false;
            word = randomWord();
        }
    }, 50);
}
//-----------------------------PLACE HOLDER






// =====================================================================
// 6. SEVİMLİLƏR
// =====================================================================r

// Sevimli məhsulların id-ləri (cookie-dən oxunur)
var favoriteIds = readJsonCookie("quickbuy-favs", []);

//favorite mehsul elave edir sadace 
function AddFavorite(id) {
    var key = String(id);
    var position = favoriteIds.indexOf(key);

    if (position === -1) {
        favoriteIds.push(key);
    } else {
        favoriteIds.splice(position, 1);
    }

    setCookie("quickbuy-favs", JSON.stringify(favoriteIds));
    // updateCounts();
    refreshCardButtons(id);

    if (isFavoritesPage()) {
        renderFavorites();
    }
    showToast("Mehsul favorite elave olundu");
}


//favorite button clickledikde header right de bax onda bu renderFavorite ise dusur ve sevilen mehsullari gosterir.
function renderFavorites() {
    //favorite mehsullari tapir, ve mehsullari gosterir
    var list = [];
    for (var i = 0; i < allProducts.length; i++) {
        if (favoriteIds.indexOf(String(allProducts[i].id)) !== -1) {
            list.push(allProducts[i]);
        }
    }

    if (searchStatus !== null) {
        if (list.length > 0) {
            searchStatus.textContent = list.length + " saved item(s)";
        } else {
            searchStatus.textContent = "";
        }
    }

    if (list.length === 0) {
        if (productsContainer !== null) {
            productsContainer.innerHTML =
                '<div class="no-results">You have no favorites yet.<br><a href="index.html">Browse products</a></div>';
        }
        return;
    }

    showProducts(list);
}


// =====================================================================
// 7. SƏBƏT
// =====================================================================

var promo_codes = {
    STEPIT20: 20,
    STEPIT50: 50
};

var cartItems = [];  // SEBETIMIZDEKI MEHSULLARI BUNU ICERISNDE SAXLAYIRAM.
var cartPromo = "";






// -------------------------basketdeki mehsullar cookie vasitesile saxlayiriq ve saveCart ile yazir. loadCard() ilede melumatlari getiririk.
function loadCart() {
    var saved = readJsonCookie("quickbuy-basket", {});
    cartItems = [];

    for (var id in saved) {
        var product = findProduct(id);
        var quantity = saved[id];
        if (product !== null && quantity > 0) {
            cartItems.push({ product: product, quantity: quantity });
        }
    }

    cartPromo = getCookieValue("quickbuy-promo");
}

function saveCart() {
    var data = {};
    for (var i = 0; i < cartItems.length; i++) {
        data[cartItems[i].product.id] = cartItems[i].quantity;
    }
    setCookie("quickbuy-basket", JSON.stringify(data));
    setCookie("quickbuy-promo", cartPromo);
}
// -------------------------basketdeki mehsullar cookie vasitesile saxlayiriq ve saveCart ile yazir. loadCard() ilede melumatlari getiririk.



//drag drob, ve dialog elave elemeliyem, filter...............






//-----------------------------basket deki mehsuldaki hadisekler for ex: + -, clear(X),

//sebetdeki mehsulu tapiriq id ye gore tapmasaqda return null edirik
function findCartItem(id) {
    for (var i = 0; i < cartItems.length; i++) {
        if (String(cartItems[i].product.id) === String(id)) {
            return cartItems[i];
        }
    }
    return null;
}


function getBasketProductQuantity(id) {
    // basketdeki mehsulun sayini cixaririq ki bu id ye mexsus mehsulladan ne qeder var.
    var item = findCartItem(id);
    if (item === null) {
        return 0;
    }
    return item.quantity;
}


//-----------------------------------------------------------------------add basket basdiqdan isleyir
function addProductToCart(product) {
    var newQuantity = getBasketProductQuantity(product.id) + 1;
    if (!canBuy(product, newQuantity)) {
        return;
    }

    var item = findCartItem(product.id);
    if (item !== null) {
        item.quantity = item.quantity + 1;
    } else {
        cartItems.push({ product: product, quantity: 1 });
    }
    saveCart();
}
//-----------------------------------------------------------------------add basket basdiqdan isleyir



//Basketde mehsulu X basdiqdan silinsin. 
function removeFromCart(id) {
    var newItems = [];
    for (var i = 0; i < cartItems.length; i++) {
        if (String(cartItems[i].product.id) !== String(id)) {
            newItems.push(cartItems[i]);
        }
    }
    cartItems = newItems;
    saveCart();
}


//mehsulun sayini +1 -1 etmek ucundur basdiqda isleyir. 
function changeQuantity(id, change) {

    var item = findCartItem(id);
    if (item === null) {
        return;
    }

    var newQuantity = item.quantity + change;

    if (newQuantity <= 0) {
        removeFromCart(id);
        return;
    }
    if (!canBuy(item.product, newQuantity)) {
        return;
    }

    item.quantity = newQuantity;
    saveCart();
}
//mehsulun sayini +1 -1 etmek ucundur basdiqda isleyir. 


function clearCart() {
    cartItems = [];
    cartPromo = "";
    saveCart();
}





//----------------------------------------------------------------------PROMO CODE
// Promo kod düzdürsə true, deyilsə false qaytarır
function applyPromoCode(code) {
    //hasOwnProperty(code) soruşur: "Bu obyektin özündə code adlı açar varmı?" Cavab true və ya false olur.
    if (promo_codes.hasOwnProperty(code)) {
        cartPromo = code;
    } else {
        cartPromo = "";
    }
    saveCart();
    return cartPromo !== "";
}

function ApplyPromo() {
    var input = idFind("promo-input");
    var code = "";
    if (input !== null) {
        code = input.value.trim().toUpperCase();
    }

    var success = false;
    var message = "";

    if (code === "") {
        applyPromoCode("");
        message = "Enter a promo code.";
    } else if (applyPromoCode(code)) {
        success = true;
        message = "Promo code applied: " + promo_codes[code] + "% off.";
    } else {
        message = "Invalid promo code.";
    }

    renderBasket();

    var note = idFind("promo-message");
    if (note !== null) {
        note.textContent = message;
        if (success) {
            note.className = "promo-message promo-ok";
        } else {
            note.className = "promo-message promo-error";
        }
    }
}
//----------------------------------------------------------------------PROMO CODE










// ---------- Hesablamalar ----------

function getCartCount() {
    var total = 0;
    for (var i = 0; i < cartItems.length; i++) {
        total = total + cartItems[i].quantity;
    }
    return total;
}


//----------------------------------------------------------------bizim sebetde elave elediyimiz mehsullar endirimsiz sekilde hesablayir verir bize.
function getSubtotal() {
    var total = 0;
    for (var i = 0; i < cartItems.length; i++) {
        total = total + Number(cartItems[i].product.price) * cartItems[i].quantity;
    }
    return total;
}
//----------------------------------------------------------------bizim sebetde elave elediyimiz mehsullar endirimsiz sekilde hesablayir verir bize.



//----------------------------------------------------promo code gore verilen endirim deyerin alir.
function getDiscountPercent() {
    if (promo_codes.hasOwnProperty(cartPromo)) {
        return promo_codes[cartPromo];
    }
    return 0;
}
//----------------------------------------------------promo code gore verilen endirim deyerin alir.










//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
//----------------------------------------------------promo code aldigimiz deyere uygun endirimli qiymetin cixarir.
const getDiscount = () => getSubtotal() * getDiscountPercent() / 100;
//----------------------------------------------------promo code aldigimiz deyere uygun endirimli qiymetin cixarir.

const getDelivery = () => getSubtotal() >= 100 ? 0 : 5

const getTotal = () => getSubtotal() - getDiscount() + getDelivery();
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++









// ---------- Səbət səhifəsi (düymələr) ----------
function refreshBasketPage() {
    // updateCounts();
    renderBasket();
}

function ChangeQty(id, change) {
    changeQuantity(id, change);
    refreshBasketPage();
}

function RemoveFromBasket(id) {
    removeFromCart(id);
    refreshBasketPage();
}

function ClearBasket() {
    clearCart();
    refreshBasketPage();
}







// =====================================================================
// YENİ: MÜŞTƏRİ FORMASI VƏ TARİXÇƏ++++++++++++++++++++++++++++++++++++
// =====================================================================

// Müştəri məlumatı cookie-də varmı?
function hasCustomerInfo() {
    var customer = readJsonCookie("quickbuy-customer", null);
    return customer !== null && !!customer.firstName;
}

// Uğurlu alışdan sonra tarixçəyə ad və tarix yazır (ən çoxu 5 qeyd)
function addToHistory() {
    var customer = readJsonCookie("quickbuy-customer", null);
    if (customer === null) {
        return;
    }

    var now = new Date();
    var day = String(now.getDate()).padStart(2, "0");
    var month = String(now.getMonth() + 1).padStart(2, "0");

    var history = readJsonCookie("quickbuy-history", []);
    history.unshift({
        name: customer.firstName + " " + customer.lastName,
        date: day + "." + month + "." + now.getFullYear()
    });
    history = history.slice(0, 5);

    setCookie("quickbuy-history", encodeURIComponent(JSON.stringify(history)), 86400);
}

// Formanı (template-form) səbət səhifəsində göstərir
function showCustomerForm() {
    var root = idFind("basket-root");
    var sub = idFind("basket-sub");
    if (root === null) {
        return;
    }
    if (sub !== null) {
        sub.textContent = "Please fill in the form first";
    }

    var page = cloneTemplate("template-form");

    // Tarixçəni doldur
    var history = readJsonCookie("quickbuy-history", []);
    var list = page.querySelector(".history-list");
    list.innerHTML = "";

    if (history.length === 0) {
        page.querySelector(".history-empty").hidden = false;
    } else {
        history.forEach(function (entry) {
            var li = createElement("li", "history-item");
            li.appendChild(createElement("span", "history-name", entry.name));
            li.appendChild(createElement("span", "history-date", entry.date));
            list.appendChild(li);
        });
    }

    // Form göndəriləndə məlumatı saxla və səbətə qayıt
    page.querySelector("form").addEventListener("submit", function (event) {
        event.preventDefault();
        var form = event.target;

        var customer = {
            firstName: form.firstName.value.trim(),
            lastName: form.lastName.value.trim(),
            email: form.email.value.trim(),
            phone: form.phone.value.trim(),
            address: form.address.value.trim()
        };

        setCookie("quickbuy-customer", encodeURIComponent(JSON.stringify(customer)), 86400);
        renderBasket();
        showToast("Saved. Now click Buy");
    });

    root.innerHTML = "";
    root.appendChild(page);
}


function Buy() {
    if (!hasCustomerInfo()) {
        showToast("Please fill the form first", "error");
        showCustomerForm();
        return;
    }

    cartItems.forEach(function (item) {
        reduceStock(item.product, item.quantity);

        if (typeof item.product.count === "number") {
            stockData[item.product.id] = item.product.count;
        }
    });

    setCookie("quickbuy-stock", JSON.stringify(stockData));
    addToHistory(); // YENİ: tarixçəyə yaz
    clearCart();
    // updateCounts();

    var sub = idFind("basket-sub");
    var root = idFind("basket-root");
    if (sub !== null) sub.textContent = "";
    if (root !== null) root.innerHTML = emptyState("Thank you! Your purchase was successful.");
    showToast("Product sold");    //islemdi neyse bu.......
}


// =====================================================================
// YENİ: MÜŞTƏRİ FORMASI VƏ TARİXÇƏ
// =====================================================================

















function cloneTemplate(id) {
    return idFind(id).content.cloneNode(true);
}

function fill(node, name, text) {
    node.querySelector('[data-f="' + name + '"]').textContent = text;
}

function renderEmpty(root, message) {
    var box = cloneTemplate("tpl-empty");
    fill(box, "msg", message);
    root.innerHTML = "";
    root.appendChild(box);
}

function createRow(item) {
    var p = item.product;
    var row = cloneTemplate("tpl-basket-row");

    var img = row.querySelector("img");
    img.src = p.image;
    img.alt = p.name;

    fill(row, "tag", p.gender + " · " + p.sub);
    fill(row, "name", p.name);
    fill(row, "each", p.price + " " + p.currency + " each");
    fill(row, "qty", item.quantity);
    fill(row, "rowTotal", Number(p.price) * item.quantity + " " + p.currency);

    row.querySelector('[data-act="dec"]').onclick = function () { ChangeQty(p.id, -1); };
    row.querySelector('[data-act="inc"]').onclick = function () { ChangeQty(p.id, 1); };
    row.querySelector('[data-act="remove"]').onclick = function () { RemoveFromBasket(p.id); };

    return row;
}

function renderBasket() {
    var root = idFind("basket-root");
    var sub = idFind("basket-sub");
    if (root === null || sub === null) return;

    if (cartItems.length === 0) {
        sub.textContent = "";
        renderEmpty(root, "Your basket is empty.");
        return;
    }

    var currency = cartItems[0].product.currency;
    var discount = getDiscount();
    var delivery = getDelivery();
    var page = cloneTemplate("tpl-basket-layout");

    sub.textContent = getCartCount() + " item(s)";

    cartItems.forEach(function (item) {
        page.querySelector("[data-rows]").appendChild(createRow(item));
    });

    page.querySelector("#promo-input").value = cartPromo;
    page.querySelector('[data-act="promo"]').onclick = ApplyPromo;
    page.querySelector('[data-act="buy"]').onclick = Buy;
    page.querySelector('[data-act="clear"]').onclick = ClearBasket;

    fill(page, "subtotal", getSubtotal() + " " + currency);
    fill(page, "delivery", delivery === 0 ? "Free" : delivery + " " + currency);
    fill(page, "total", getTotal().toFixed(2) + " " + currency);

    if (discount > 0) {
        fill(page, "discountLabel", "Discount (" + cartPromo + " · −" + getDiscountPercent() + "%)");
        fill(page, "discount", "−" + discount.toFixed(2) + " " + currency);
    } else {
        page.querySelector(".promo-row").remove();
    }

    root.innerHTML = "";
    root.appendChild(page);
}






























// =====================================================================
// 10. KATALOQ MENYUSU
// =====================================================================

var navButtons = [];
var menuPanel = null;
var menuList = null;
var menuSub = null;
var menuAllButton = null;
var openMain = null;
var closeTimer = null;



// Element yaradan köməkçi funksiya
function createElement(tag, className, text, onClick) {
    var element = document.createElement(tag);

    if (tag === "button") {
        element.type = "button";
    }
    if (className) {
        element.className = className;
    }
    if (text) {
        element.textContent = text;
    }
    if (onClick) {
        element.addEventListener("click", onClick);
    }
    return element;
}



// ---------- Kataloqdan seçim ----------
function goToCatalog(main, group, item) {
    if (!isHomePage()) {
        var url = "index.html?main=" + encodeURIComponent(main) + "&group=" + encodeURIComponent(group);
        if (item) {
            url = url + "&item=" + encodeURIComponent(item);
        }
        location.href = url;
        return;
    }

    selectedCatalogItem = { main: main, group: group, item: item || null };

    if (searchInput !== null) {
        searchInput.value = "";
    }
    searchProducts();

    if (productsContainer !== null) {
        productsContainer.scrollIntoView({ behavior: "smooth" });
    }
}

function showAllProducts() {
    if (!isHomePage()) {
        location.href = "index.html";
        return;
    }

    selectedCatalogItem = null;

    if (searchInput !== null) {
        searchInput.value = "";
    }
    searchProducts();
}

//-----------------------------------------------------------------------Menyunu acilib baglanmasi ucun lazim olan funksiya
function setActiveNav(name) {
    for (var i = 0; i < navButtons.length; i++) {
        var button = navButtons[i];
        var isOpen = button.dataset.main === name;

        if (isOpen) {
            button.classList.add("open");
        } else {
            button.classList.remove("open");
        }
        button.setAttribute("aria-expanded", isOpen);
    }
}
//-----------------------------------------------------------------------Menyunu acilib baglanmasi ucun lazim olan funksiya



//-----------------------------------------------------------------------Menyunu  baglanmasi ucun lazim olan funksiya
function closeMenu() {
    if (menuPanel === null) {
        return;
    }
    menuPanel.hidden = true;
    openMain = null;
    setActiveNav(null);
}
//-----------------------------------------------------------------------Menyunu  baglanmasi ucun lazim olan funksiya













// Menyuda bir item duymesi yaradır
function createMenuItem(group, text, item, extraClass) {
    return createElement("button", "cm-item" + extraClass, text, function () {
        goToCatalog(openMain, group, item);
        closeMenu();
    });
}

// Sağ tərəfdə seçilmiş qrupun item-lərini göstərir
function showGroup(group) {
    if (!CATALOG[openMain] || !CATALOG[openMain][group]) {
        return;
    }
    var items = CATALOG[openMain][group];

    // Sol tərəfdə aktiv düyməni göstər
    var listButtons = menuList.querySelectorAll("button");
    for (var i = 0; i < listButtons.length; i++) {
        if (listButtons[i].textContent === group) {
            listButtons[i].classList.add("active");
        } else {
            listButtons[i].classList.remove("active");
        }
    }

    // Sağ tərəfdə item-ləri göstər
    var grid = createElement("div", "cm-grid");
    grid.appendChild(createMenuItem(group, "All " + group, null, " cm-item-all"));
    for (var j = 0; j < items.length; j++) {
        grid.appendChild(createMenuItem(group, items[j], items[j], ""));
    }

    var title = createElement("h2", "", openMain + " · " + group);

    menuSub.innerHTML = "";
    menuSub.appendChild(title);
    menuSub.appendChild(grid);
    menuSub.appendChild(menuAllButton);
}

// Qrup düyməsinə hadisələr əlavə edir
// (dövrdə funksiya yaratdığımız üçün ayrıca funksiya lazımdır - closure)
function addGroupEvents(button, groupName) {
    button.addEventListener("click", function () {
        showGroup(groupName);
    });
    button.addEventListener("mouseover", function () {
        showGroup(groupName);
    });
}

// Sol tərəfdə qrupların siyahısını göstərir
function showMain(name) {
    if (!CATALOG[name]) {
        return;
    }

    openMain = name;
    setActiveNav(name);

    var groups = Object.keys(CATALOG[name]);

    menuList.innerHTML = "";
    for (var i = 0; i < groups.length; i++) {
        var groupName = groups[i];
        var li = createElement("li");
        var button = createElement("button", "", groupName);

        addGroupEvents(button, groupName);

        li.appendChild(button);
        menuList.appendChild(li);
    }

    menuPanel.hidden = false;

    if (groups.length > 0) {
        showGroup(groups[0]);
    }
}




// ---------- Menyunun qurulması ----------
function addNavEvents(button) {
    button.addEventListener("mouseenter", function () {
        clearTimeout(closeTimer);
        showMain(button.dataset.main);
    });
    button.addEventListener("focus", function () {
        showMain(button.dataset.main);
    });
    button.addEventListener("click", function () {
        showMain(button.dataset.main);
    });
}

function setupCatalogMenu() {
    var menu = document.querySelector("catalog-menu");
    if (menu === null) {
        return;
    }
    var nav = menu.querySelector("#main-nav");
    if (nav === null) {
        return;
    }

    menu.style.display = "contents";
    navButtons = nav.querySelectorAll("button");

    var host = menu.closest(".container");
    if (host === null) {
        host = document.body;
    }

    menuPanel = createElement("nav", "cm-panel");
    menuPanel.id = "catalog-panel";
    menuPanel.hidden = true;
    menuPanel.setAttribute("aria-label", "Product catalog");

    menuList = createElement("ul", "cm-list");
    menuSub = createElement("div", "cm-sub");
    menuAllButton = createElement("button", "cm-all", "All Products", function () {
        showAllProducts();
        closeMenu();
    });

    menuPanel.appendChild(menuList);
    menuPanel.appendChild(menuSub);
    host.appendChild(menuPanel);

    for (var i = 0; i < navButtons.length; i++) {
        addNavEvents(navButtons[i]);
    }

    host.addEventListener("mouseenter", function () {
        clearTimeout(closeTimer);
    });
    host.addEventListener("mouseleave", function () {
        closeTimer = setTimeout(closeMenu, 200);
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeMenu();
        }
    });
}


// =====================================================================
// 11. MƏHSULLAR YÜKLƏNƏNDƏ VƏ BAŞLANĞIC.                                
// =====================================================================



function onProductsReady() {
    if (isHomePage()) {
        var params = new URLSearchParams(location.search);

        if (params.get("main") && params.get("group")) {
            selectedCatalogItem = {
                main: params.get("main"),
                group: params.get("group"),
                item: params.get("item") || null
            };
        }

        if (params.get("q") && searchInput !== null) {
            searchInput.value = params.get("q");
        }

        searchProducts();

        if (params.toString() !== "" && productsContainer !== null) {
            productsContainer.scrollIntoView();
        }
    } else if (isFavoritesPage()) {
        renderFavorites();
    } else {
        renderBasket();
    }
}

document.addEventListener("DOMContentLoaded", function () {
    productsContainer = idFind("products");
    if (productsContainer === null) {
        productsContainer = idFind("products-container");
    }
    searchStatus = idFind("search-status");
    searchInput = idFind("search-input");

    //setupTheme();
    setupSearch();
    startPlaceholder();
    setupCatalogMenu();

    setupProductDialog();

    // updateCounts();
    getProducts();
});

window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        location.reload();
    }
});























































//--------------------------------------------------TOAST NOTIFICATIONS
const toast = document.querySelector("#toast");

let toastTimer;

function showToast(message, type = "success") {
    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.dataset.type = type;

    if (!toast.matches(":popover-open")) {
        toast.showPopover();
    }

    toastTimer = setTimeout(() => {
        toast.hidePopover();
    }, 3000);
};
//--------------------------------------------------TOAST NOTIFICATIONS

























































//------------------------------------------------------------------------DIALOG
function openProductDialog(id) {
    var p = findProduct(id);
    var d = idFind("product-dialog");
    if (p === null || d === null) return;

    var texts = {
        ".pd-tag": p.gender + " · " + p.sub,
        ".pd-name": p.name,
        ".pd-price": p.price + " " + p.currency,
        ".pd-category": "Category: " + p.category,
        ".pd-stock": p.inStock ? "In Stock" : "Out of Stock"
    };
    for (var sel in texts) {
        d.querySelector(sel).textContent = texts[sel];
    }

    var img = d.querySelector(".pd-image");
    img.src = p.image;
    img.alt = p.name;

    d.querySelector(".pd-stock").className = "stock pd-stock " + (p.inStock ? "stock-in" : "stock-out");
    d.querySelector(".pd-features").innerHTML = renderFeatures(p.features);

    var basketBtn = idFind("pd-basket");
    basketBtn.dataset.basket = p.id;
    basketBtn.textContent = basketLabel(p);
    basketBtn.disabled = !p.inStock;

    var favBtn = idFind("pd-fav");
    favBtn.dataset.fav = p.id;
    favBtn.textContent = favLabel(p.id);

    d.showModal();
}

function setupProductDialog() {
    var dialog = idFind("product-dialog");
    if (dialog === null || productsContainer === null) return;

    productsContainer.addEventListener("click", function (e) {
        if (e.target.closest("button")) return;

        var card = e.target.closest(".product-card");
        if (card === null) return;

        var basketBtn = card.querySelector("[data-basket]");
        if (basketBtn !== null) {
            openProductDialog(basketBtn.dataset.basket);
        }
    });



    idFind("pd-basket").addEventListener("click", function () {
        AddBasket(this.dataset.basket);
    });
    idFind("pd-fav").addEventListener("click", function () {
        AddFavorite(this.dataset.fav);
    });




    //SAGA SOLA CLICK ETDIKDE BAGLANACAQ DIALOGUMUZ
    dialog.addEventListener("click", function (e) {
        if (e.target === dialog) dialog.close();
    });
}
//------------------------------------------------------------------------DIALOG

































//---------------------------------------------------------------------------------DARK ve LIGHT bolumu 
const themeBtn = document.querySelector("#theme-btn");

const systemTheme = window.matchMedia("(prefers-color-scheme:dark)");

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;

    themeBtn.textContent =
        theme === "dark" ? "🌕" : "🌙";
}

function initializeTheme() {
    const savedTheme = localStorage.getItem("taskflow-theme");

    const defaultTheme = systemTheme.matches ? "dark" : "light";

    applyTheme(savedTheme || defaultTheme);
}

initializeTheme();

themeBtn.addEventListener("click", () => {
    const currentTheme =
        document.documentElement.dataset.theme;

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    localStorage.setItem("taskflow-theme", newTheme);

    applyTheme(newTheme);

});

systemTheme.addEventListener("change", event => {
    const savedTheme = localStorage.getItem("taskflow-theme");

    if (!savedTheme) {
        applyTheme(event.matches ? "dark" : "light");
    }
})
//---------------------------------------------------------------------------------DARK ve LIGHT bolumu