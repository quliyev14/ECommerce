/* =====================================================================
   1. HTML ELEMENTLERINI TAPMAQ
   ---------------------------------------------------------------------
   document.getElementById / querySelector HTML-deki elementi tapib
   JS deyisenine verir. Bundan sonra o elementi JS ile idare ede bilerik.
   getElementById("x")  -> id="x" olan elementi tapir
   querySelector("#x")  -> CSS selector ile tapir (# = id demekdir)
   ===================================================================== */
const productsContainer = document.getElementById("products");      // mehsul kartlarinin gosterildiyi yer
const searchStatus = document.getElementById("search-status"); // "5 result found" yazisi
const searchButton = document.getElementById("search-button"); // axtar duymesi
const searchInput = document.getElementById("search-input");  // axtaris input-u

const sliderImage = document.querySelector("#myimg");  // slider sekli
const leftButton = document.querySelector("#left");   // sol ox
const rightButton = document.querySelector("#right");  // sag ox

// Butun mehsullar JSON-dan gelende bu massive yazilacaq
let allProducts = [];

// Istifadeci katalogdan hansi bolmeni secib? Hec nece secmeyibse null
let selectedCatalogItem = null;


/* =====================================================================
   2. AXTARIS INPUT-UNDA "YAZILAN" PLACEHOLDER EFFEKTI
   ---------------------------------------------------------------------
   Meqsed: placeholder-de mehsul adlari herf-herf yazilsin,
   sonra herf-herf silinsin, sonra yeni ad secilsin (daktilo effekti).
   ===================================================================== */
const PLACEHOLDER_WORDS = [
    "Computer",
    "Iphone 18 Pro Max",
    "MacBook Air M6 Pro",
    "Samsung Galaxy S26 Ultra",
    "iPad Pro M5",
    "Apple Watch Ultra 3",
    "AirPods Pro 3",
    "Sony PlayStation 5",
    "Dell XPS 15",
    "Logitech MX Master 4"
];

// Math.random() 0 ile 1 arasi ededdir. Massiv uzunluguna vurub
// Math.floor ile asagi yuvarlayiriq -> tesadufi index alinir.
const getRandomWord = () =>
    PLACEHOLDER_WORDS[Math.floor(Math.random() * PLACEHOLDER_WORDS.length)];

let charCount = 0;                // hazirda nece herf gorsenir
let currentWord = getRandomWord();  // hazirda yazilan söz
let isDeleting = false;            // true = silir, false = yazir

// setInterval: her 100 millisaniyeden bir bu funksiyani isledir
setInterval(() => {
    if (!isDeleting) {
        // YAZMA REJIMI: substring(0, n) sözun ilk n herfini verir
        searchInput.placeholder = currentWord.substring(0, charCount + 1);
        charCount++;

        // Sözun hamisi yazildisa, indi silmeye kec
        if (charCount === currentWord.length) isDeleting = true;
    } else {
        // SILME REJIMI: bir herf az gosterir
        searchInput.placeholder = currentWord.substring(0, charCount - 1);
        charCount--;

        // Hamisi silindise, yeniden yazmaga kec ve yeni söz sec
        if (charCount === 0) {
            isDeleting = false;
            currentWord = getRandomWord();
        }
    }
}, 100);


/* =====================================================================
   3. SEKIL SLIDER-I
   ---------------------------------------------------------------------
   Sekiller siyahisi var. 4 saniyeden bir avtomatik novbeti sekle kecir.
   Sol/sag oxlarla elle de kecmek olur. Mouse ustune gelende dayanir.
   ===================================================================== */
const sliderImages = [
    "ecommerce.png",
    "kontak1.png",
    "kontak2.png",
    "kontak3.png",
    "kontak4.png"
];

let currentSlide = 1;                  // 1-den baslayir (massivde ise 0-dan, ona gore -1 edirik)
const FIRST_SLIDE = 1;
const LAST_SLIDE = sliderImages.length;
let slideTimer;                        // setInterval-in id-sini saxlayir ki dayandira bilek

// Ekrani cari slide-a gore yenileyir
function updateSlider() {
    // currentSlide 1-den basladigi ucun massivde [currentSlide - 1] goturulur
    sliderImage.src = `images/${sliderImages[currentSlide - 1]}`;

    // Ilk sekilde sol ox gizlenir, son sekilde sag ox gizlenir
    leftButton.style.display = currentSlide === FIRST_SLIDE ? "none" : "inline-block";
    rightButton.style.display = currentSlide === LAST_SLIDE ? "none" : "inline-block";
}

// HTML-de onclick="left()" ile cagirilir
function left() {
    if (currentSlide > FIRST_SLIDE) currentSlide--;
    updateSlider();
}

// HTML-de onclick="right()" ile cagirilir
function right() {
    if (currentSlide < LAST_SLIDE) currentSlide++;
    updateSlider();
}

// Avtomatik slayd: 4 saniyeden bir novbeti sekil
function Slide() {
    clearInterval(slideTimer);   // evvelki timer varsa legv et (iki timer toqqusmasin)

    slideTimer = setInterval(() => {
        currentSlide++;
        if (currentSlide > LAST_SLIDE) currentSlide = FIRST_SLIDE; // sondan sonra yene basa qayit
        updateSlider();
    }, 4000);
}

// Mouse slider-in ustune gelende avtomatik kecid dayansin
function MouseMove() {
    clearInterval(slideTimer);
}

// Mouse cixanda yeniden baslasin
function MouseOut() {
    Slide();
}

// Sehife acilanda ilk sekli goster ve avtomatik kecidi bashlat
updateSlider();
Slide();


/* =====================================================================
   4. MEHSULLARI JSON FAYLINDAN YUKLEMEK
   ---------------------------------------------------------------------
   fetch() -> serverden/fayldan melumat isteyir. Promise qaytarir,
   ona gore .then() zencirleri istifade olunur.
   ===================================================================== */
function GetProducts() {
    fetch("api/products.json")
        .then(response => {
            // response.ok false-dursa (meselen 404) xeta at
            if (!response.ok) throw new Error("JSON file not found!");
            return response.json();          // cavabi JS obyektine cevir
        })
        .then(data => {
            allProducts = data.products || []; // data.products yoxdursa bos massiv
            ShowProducts(allProducts);         // hamisini ekrana cixar
        })
        .catch(error => {
            // Yuxaridaki istenilen yerde xeta olsa bura isleyir
            console.error("Error:", error);
            searchStatus.textContent = "Products could not be loaded.";
        });
}


/* =====================================================================
   5. MEHSULLARI EKRANDA GOSTERMEK
   ---------------------------------------------------------------------
   Verilen siyahidaki (list) her mehsul ucun HTML kart yaradir.
   ===================================================================== */
function ShowProducts(list) {
    productsContainer.innerHTML = "";   // evvelkileri temizle

    // Siyahi bosdursa mesaj goster ve dayan
    if (list.length === 0) {
        productsContainer.innerHTML = `<div class="no-results">No products found.</div>`;
        return;
    }

    // list.map(...) -> her mehsulu HTML string-e cevirir
    // .join("")     -> hamisini bir uzun string edir
    // `${...}`      -> template literal, icine deyisen yazmaq olur
    productsContainer.innerHTML = list.map(product => `
        <div class="product-card ${product.inStock ? "" : "out-of-stock"}">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.brand}</h3>
            <p>${product.name}</p>
            <h4>${product.price} ${product.currency}</h4>
            <p>Category: ${product.category}</p>
            <p class="stock ${product.inStock ? "stock-in" : "stock-out"}">
                ${product.inStock ? "In Stock" : "Out of Stock"}
            </p>

            <div class="product-features">
                ${renderFeatures(product.features)}
            </div>

            <button class="basket-btn" onclick="AddBasket(${product.id})"
                ${product.inStock ? "" : "disabled"}>
                ${product.inStock ? "Add Basket" : "Unavailable"}
            </button>
            <button class="favorite-btn" onclick="AddFavorite(${product.id})">♥ Favorite</button>
        </div>
    `).join("");
}

// Mehsulun xususiyyetlerini (RAM, Storage ...) <p> setirlerine cevirir
// Object.entries({a:1}) -> [["a",1]]  (acar-deyer cütleri)
function renderFeatures(features = {}) {
    return Object.entries(features)
        .map(([key, value]) => `<p><strong>${key}:</strong> ${value}</p>`)
        .join("");
}


/* =====================================================================
   6. AXTARIS
   ---------------------------------------------------------------------
   Istifadecinin yazdigi sözlere göre brand, name, category sahelerinde
   axtarir. Bütün sözler tapilmalidir (AND mentiqi).
   ===================================================================== */
const SEARCH_FIELDS = ["brand", "name", "category"];

function SearchProducts() {
    // trim() -> evvel/sonundaki bosluqlari silir, toLowerCase() -> kicik herf
    const query = searchInput.value.trim().toLowerCase();

    // Input bosdursa: katalog secilibse onu goster, yoxsa hamisini
    if (query === "") {
        if (selectedCatalogItem) {
            FilterCatalog(selectedCatalogItem);
        } else {
            searchStatus.textContent = "";
            ShowProducts(allProducts);
        }
        return;
    }

    // "iphone pro" -> ["iphone", "pro"]   (\s+ = bir ve ya cox bosluq)
    const queryWords = query.split(/\s+/);

    const found = allProducts.filter(product => {
        // brand + name + category-ni bir text-e birlesdir
        const productText = SEARCH_FIELDS
            .map(field => product[field] || "")
            .join(" ")
            .toLowerCase();

        // every -> BÜTÜN sözler textde olmalidir
        return queryWords.every(w => productText.includes(w));
    });

    searchStatus.textContent = `${found.length} result(s) found`;
    ShowProducts(found);
}


/* =====================================================================
   7. KATALOQ ILE SUZGEC (FILTER)
   ---------------------------------------------------------------------
   Istifadeci katalogdan bir madde secende (meselen "Gaming")
   bu funksiya mehsullari suzur.
   item = { main: "Computer & PC", group: "Laptops", item: "Gaming" }
   ===================================================================== */
function FilterCatalog(item) {
    selectedCatalogItem = item;   // secimi yadda saxla
    searchInput.value = "";       // axtaris inputunu temizle

    const selected = item.item.toLowerCase();

    const found = allProducts.filter(product => {
        // Mehsulun butun aidiyyat sahelerini birlesdir
        const searchableText = [
            product.brand,
            product.name,
            product.category,
            product.subcategory,
            product.type
        ]
            .filter(Boolean)   // undefined/bos olanlari at
            .join(" ")
            .toLowerCase();

        return searchableText.includes(selected);
    });

    searchStatus.textContent =
        `${item.main} / ${item.group} / ${item.item} — ${found.length} product(s)`;
    ShowProducts(found);
}


/* =====================================================================
   8. HADISELERI (EVENT) DINLEMEK
   ===================================================================== */

// --- Kataloqdan gelen xususi hadiseler (asagidaki catalog-menu gönderir) ---
// "catalog:select" -> istifadeci bir madde secdi
document.addEventListener("catalog:select", event => {
    FilterCatalog(event.detail);   // detail = { main, group, item }
});

// "catalog:all" -> "All Products" duymesi basildi
document.addEventListener("catalog:all", () => {
    selectedCatalogItem = null;
    searchInput.value = "";
    searchStatus.textContent = "";
    ShowProducts(allProducts);
});

// --- Axtaris hadiseleri ---
// DEBOUNCE: Her herf yazanda yox, yazmagi dayandirandan 200ms sonra axtar.
// Bu, lazimsiz cox axtarisin qarsisini alir (performans).
let searchTimer;

searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);                 // evvelki gozlemeni legv et
    searchTimer = setTimeout(SearchProducts, 200);
});

// Enter basilanda gozlemeden derhal axtar
searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        clearTimeout(searchTimer);
        SearchProducts();
    }
});

// Axtar duymesine basilanda
searchButton.addEventListener("click", () => {
    clearTimeout(searchTimer);
    SearchProducts();
});


/* =====================================================================
   9. SEBET VE SEVIMLILER (hele yalniz konsola yazir)
   ---------------------------------------------------------------------
   Real sebet mentiqi hele yoxdur. Bura gelecekde elave olunacaq.
   ===================================================================== */
function AddBasket(id) {
    // Elave tehlukesizlik: stokda olmayan mehsul sebete dusmesin
    const product = allProducts.find(p => p.id === id);
    if (!product || !product.inStock) return;

    console.log("Basket Product ID:", id);
}

function AddFavorite(id) {
    console.log("Favorite Product ID:", id);
}


/* =====================================================================
   10. KATALOQ MELUMATI
   ---------------------------------------------------------------------
   Struktur:  Esas bolme -> Qrup -> Maddeler
   Menyu bu obyektden avtomatik yaradilir. Yeni bolme elave etmek
   ucun yalniz bura yazmaq kifayetdir.
   ===================================================================== */
const CATALOG = {
    "Phone": {
        "Smartphones": ["Apple", "Samsung", "Xiaomi", "Honor", "Huawei", "OPPO", "Google", "Nokia", "ASUS", "Nothing", "Poco", "Redmi"],
    },
    "Computer & PC": {
        "Laptops": ["Apple", "Dell", "HP", "Lenovo", "ASUS", "Acer", "MSI", "Microsoft", "Razer", "Samsung", "Huawei", "Honor", "Xiaomi", "Gigabyte", "Alienware", "Monster", "Casper"]
    },
    "Watches": {
        "Watch": ["Apple", "Samsung", "Xiaomi", "Huawei", "Honor", "Google", "OPPO", "Casio"]

    }
};









(function () {
    var root = document.documentElement;
    var btn = document.getElementById('theme-toggle');
    var label = document.getElementById('theme-label');

    function apply(theme) {
        root.setAttribute('data-theme', theme);
        // Düymənin yazısı: basanda hansı rejimə keçəcəyini göstərir
        label.textContent = theme === 'dark' ? 'Light' : 'Dark';
        try { localStorage.setItem('quickbuy-theme', theme); } catch (e) { }
    }

    apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

    btn.addEventListener('click', function () {
        apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('year').textContent = new Date().getFullYear();
})();


/* =====================================================================
   11. HTML ELEMENT YARADAN KOMEKCI FUNKSIYA
   ---------------------------------------------------------------------
   el("div", { className: "x" }, "salam")  ->  <div class="x">salam</div>
   tag   = element adi
   props = xususiyyetler (className, textContent, href ...)
   kids  = icindeki usaq elementler / yazilar
   ...kids -> istenilen sayda arqument qebul edir (rest parametr)
   ===================================================================== */
const el = (tag, props = {}, ...kids) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...kids);
    return element;
};


/* =====================================================================
   12. XUSUSI KOMPONENT: <catalog-menu>
   ---------------------------------------------------------------------
   Custom Element = oz HTML teqini yaratmaq. HTML-de
   <catalog-menu> ... </catalog-menu> yazilanda bu sinif isleyir.
   connectedCallback -> teq sehifeye elave olunanda avtomatik cagirilir.
   Menyu: sol terefde esas bolmeler, sagda qruplar ve maddeler.
   ===================================================================== */
customElements.define("catalog-menu", class extends HTMLElement {
    connectedCallback() {
        // display: contents -> bu teqin ozu layout-a tesir etmesin
        this.style.display = "contents";

        // Menyunu acan duyme (HTML-de id="catalog" olmalidir)
        const btn = this.querySelector("#catalog");
        if (!btn) return;   // duyme yoxdursa hec ne etme

        const mainNames = Object.keys(CATALOG); // ["Electronics", "Phone", "Computer & PC"]

        // SOL SIYAHI: esas bolme duymeleri
        const list = el("ul", { className: "cm-list" },
            ...mainNames.map(name =>
                el("li", {},
                    el("button", { type: "button", textContent: name })
                )
            )
        );

        // SAG HISSE: secilen bolmenin qruplari burada gorsenir
        const sub = el("div", { className: "cm-sub" });

        // "All Products" duymesi
        const allButton = el("button", {
            type: "button",
            className: "cm-all",
            textContent: "All Products"
        });

        // Butun menyunun qabi (panel)
        const panel = el("nav", {
            className: "cm-panel",
            id: "catalog-panel",
            hidden: true,                  // evvelce gizlidir
            ariaLabel: "Product catalog"   // ekran oxuyucular ucun
        }, list, sub);

        // Menyu acilanda arxa fon (kenara basanda baglanir)
        const overlay = el("div", {
            className: "cm-overlay",
            hidden: true,
            ariaHidden: "true"
        });

        // --- Secilen esas bolmenin mezmununu sagda gostermek ---
        function showMain(mainName) {
            // Aktiv duymeye "active" class-i ver, digerlerinden al
            list.querySelectorAll("button").forEach(button => {
                button.classList.toggle("active", button.textContent === mainName);
            });

            // Her qrup ucun basliq + maddeler siyahisi
            const content = el("div", { className: "cm-grid" },
                ...Object.entries(CATALOG[mainName]).map(([group, items]) =>
                    el("div", {},
                        el("h3", { textContent: group }),
                        el("ul", {},
                            ...items.map(item =>
                                el("li", {},
                                    el("a", { href: "#", textContent: item })
                                )
                            )
                        )
                    )
                )
            );

            // replaceChildren -> sagdaki köhne mezmunu yenisi ile evez edir
            sub.replaceChildren(
                el("h2", { textContent: mainName }),
                content,
                allButton
            );
        }

        // --- Menyunu ac / bagla ---
        function setOpen(open) {
            if (open) {
                // Paneli duymenin 8px asagisinda yerlesdir
                const buttonPosition = btn.getBoundingClientRect();
                panel.style.top = buttonPosition.bottom + 8 + "px";
                showMain(mainNames[0]);    // ilk bolmeni defolt goster
            }

            panel.hidden = !open;
            overlay.hidden = !open;

            btn.classList.toggle("active", open);
            btn.setAttribute("aria-expanded", String(open)); // aksesibillik
        }

        // Duymeye basanda: aciqdirsa bagla, baglidirsa ac
        btn.addEventListener("click", () => {
            const isOpen = btn.getAttribute("aria-expanded") === "true";
            setOpen(!isOpen);
        });

        // Sol siyahida bolmeye basanda sagda onun mezmununu goster
        // EVENT DELEGATION: her duymeye ayri listener yox, ata elemente bir dene
        list.addEventListener("click", event => {
            const button = event.target.closest("button");
            if (!button) return;
            showMain(button.textContent);
        });

        // Sagda maddeye (link) basanda
        sub.addEventListener("click", event => {
            const link = event.target.closest("a");
            if (!link) return;

            event.preventDefault();  // href="#" sehifeni yuxari atmasin

            const main = list.querySelector("button.active")?.textContent;       // aktiv esas bolme
            const group = link.closest("ul")?.previousElementSibling?.textContent; // <h3> qrup adi
            const item = link.textContent;                                        // maddenin adi

            // Xususi hadise gonder -> yuxarida FilterCatalog bunu tutur
            document.dispatchEvent(new CustomEvent("catalog:select", {
                detail: { main, group, item }
            }));

            setOpen(false);
        });

        // Kenara (overlay-e) basanda bagla
        overlay.addEventListener("click", () => setOpen(false));

        // Escape duymesi ile bagla
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") setOpen(false);
        });

        // "All Products" -> filteri sifirla
        allButton.addEventListener("click", () => {
            document.dispatchEvent(new CustomEvent("catalog:all"));
            setOpen(false);
        });

        // Overlay ve paneli sehifeye elave et
        this.append(overlay, panel);
    }
});


/* =====================================================================
   13. BASLATMA
   ---------------------------------------------------------------------
   Sehife yuklenenda mehsullari serverden/JSON-dan cek.
   ===================================================================== */
GetProducts();