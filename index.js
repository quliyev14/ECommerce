const productsContainer = document.getElementById("products");
const searchStatus = document.getElementById("search-status");
const searchButton = document.getElementById("search-button");
const searchInput = document.getElementById("search-input");

let myimage = document.querySelector("#myimg");
let l = document.querySelector("#left");
let r = document.querySelector("#right");





// const left_h = document.querySelector("#header-left");
// left_h.addEventListener("click", (e) => { e.preventDefault() })

let allProducts = [];
let selectedCatalogItem = null;





const word = [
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

const randomWord = () =>
    word[Math.floor(Math.random() * word.length)];

let length = 0;
let selectedWord = randomWord();
let deleting = false;

setInterval(() => {

    if (!deleting) {

        searchInput.placeholder =
            selectedWord.substring(0, length + 1);

        length++;

        if (length === selectedWord.length) {
            deleting = true;
        }

    } else {

        searchInput.placeholder =
            selectedWord.substring(0, length - 1);

        length--;

        if (length === 0) {
            deleting = false;
            selectedWord = randomWord();
        }

    }

}, 100);



let images = [
    "ecommerce.png",
    "kontak1.png",
    "kontak2.png",
    "kontak3.png",
    "kontak4.png"
];

let index = 1;
let min = 1;
let max = images.length;

function UpdateSlider() {

    myimage.src = `images/${images[index - 1]}`;

    l.style.display = index === min ? "none" : "inline-block";
    r.style.display = index === max ? "none" : "inline-block";

}

function left() {

    if (index > min) {
        index--;
    }

    UpdateSlider();

}

function right() {

    if (index < max) {
        index++;
    }

    UpdateSlider();

}

let slideTimer;

function Slide() {

    clearInterval(slideTimer);

    slideTimer = setInterval(() => {

        index++;

        if (index > max) {
            index = min;
        }

        UpdateSlider();

    }, 4000);

}

function MouseMove() {
    clearInterval(slideTimer);
}

function MouseOut() {
    Slide();
}

UpdateSlider();
Slide();



function GetProducts() {

    fetch("api/products.json")

        .then(response => {

            if (!response.ok) {
                throw new Error("JSON file not found!");
            }

            return response.json();

        })

        .then(data => {

            allProducts = data.products;

            ShowProducts(allProducts);

        })

        .catch(error => {

            console.error("Error:", error);

            searchStatus.textContent =
                "Products could not be loaded.";

        });

}




function ShowProducts(list) {

    productsContainer.innerHTML = "";

    if (list.length === 0) {

        productsContainer.innerHTML = `
            <div class="no-results">
                No products found.
            </div>
        `;

        return;
    }

    productsContainer.innerHTML = list.map(product => `

        <div class="product-card">

            <img src="${product.image}" alt="${product.name}">

            <h3>${product.brand}</h3>

            <p>${product.name}</p>

            <h4>
                ${product.price} ${product.currency}
            </h4>

            <p>Category: ${product.category}</p>

            <p>
                ${product.inStock ? "In Stock" : "Out of Stock"}
            </p>

            <div class="product-features">

                ${Object.entries(product.features || {})
            .map(([key, value]) => `
                        <p>
                            <strong>${key}:</strong> ${value}
                        </p>
                    `).join("")}

            </div>

            <button
                class="basket-btn"
                onclick="AddBasket(${product.id})">

                Add Basket

            </button>

            <button
                class="favorite-btn"
                onclick="AddFavorite(${product.id})">

                ♥ Favorite

            </button>

        </div>

    `).join("");

}




const SEARCH_FIELDS = [
    "brand",
    "name",
    "category"
];

function SearchProducts() {

    const query = searchInput.value
        .trim()
        .toLowerCase();

    if (query === "") {

        if (selectedCatalogItem) {
            FilterCatalog(selectedCatalogItem);
        } else {
            searchStatus.textContent = "";
            ShowProducts(allProducts);
        }

        return;
    }

    const words = query.split(/\s+/);

    const found = allProducts.filter(product => {

        const text = SEARCH_FIELDS
            .map(field => product[field] || "")
            .join(" ")
            .toLowerCase();

        return words.every(word => text.includes(word));

    });

    searchStatus.textContent =
        `${found.length} result(s) found`;

    ShowProducts(found);

}




function FilterCatalog(item) {

    selectedCatalogItem = item;

    searchInput.value = "";

    const selected = item.item;

    const found = allProducts.filter(product => {

        const searchableText = [

            product.brand,
            product.name,
            product.category,
            product.subcategory,
            product.type

        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        return searchableText.includes(
            selected.toLowerCase()
        );

    });

    searchStatus.textContent =
        `${item.main} / ${item.group} / ${item.item} — ${found.length} product(s)`;

    ShowProducts(found);

}




document.addEventListener("catalog:select", event => {

    FilterCatalog(event.detail);

});




document.addEventListener("catalog:all", () => {

    selectedCatalogItem = null;

    searchInput.value = "";

    searchStatus.textContent = "";

    ShowProducts(allProducts);

});




let searchTimer;

searchInput.addEventListener("input", () => {

    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {

        SearchProducts();

    }, 200);

});

searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        clearTimeout(searchTimer);

        SearchProducts();

    }

});

searchButton.addEventListener("click", () => {

    clearTimeout(searchTimer);

    SearchProducts();

});




function AddBasket(id) {

    console.log("Basket Product ID:", id);

}

function AddFavorite(id) {

    console.log("Favorite Product ID:", id);

}




const CATALOG = {

    "Electronics": {

        "TVs": [
            "Smart TVs",
            "OLED",
            "4K",
            "Projectors"
        ],

        "Audio": [
            "Headphones",
            "Speakers",
            "Soundbars",
            "Microphones"
        ],

        "Cameras": [
            "Action cameras",
            "Mirrorless",
            "Webcams"
        ],

        "Smart home": [
            "Smart plugs",
            "Security cameras",
            "Robot vacuums"
        ]

    },

    "Phone": {

        "Smartphones": [
            "Apple",
            "Samsung",
            "Xiaomi",
            "Honor"
        ],

        "Accessories": [
            "Cases",
            "Chargers",
            "Screen protectors",
            "Power banks"
        ],

        "Wearables": [
            "Smartwatches",
            "Fitness bands",
            "Air pods"
        ],

        "Tablets": [
            "iPad",
            "Android tablets",
            "Tablet cases"
        ]

    },

    "Computer & PC": {

        "Laptops": [
            "Gaming",
            "Ultrabooks",
            "Business",
            "Chromebooks"
        ],

        "Desktops": [
            "Gaming PCs",
            "All-in-one",
            "Mini PCs"
        ],

        "Components": [
            "Processors",
            "Graphics cards",
            "RAM",
            "SSD & HDD"
        ],

        "Peripherals": [
            "Monitors",
            "Keyboards",
            "Mice",
            "Printers"
        ]

    }

};




const el = (tag, props = {}, ...kids) => {

    const element = Object.assign(
        document.createElement(tag),
        props
    );

    element.append(...kids);

    return element;

};




customElements.define("catalog-menu",

    class extends HTMLElement {

        connectedCallback() {

            this.style.display = "contents";

            const btn = this.querySelector("button");

            const names = Object.keys(CATALOG);

            const list = el(
                "ul",
                { className: "cm-list" },

                ...names.map(name =>

                    el(
                        "li",
                        {},

                        el(
                            "button",
                            {
                                type: "button",
                                textContent: name
                            }
                        )

                    )

                )
            );

            const sub = el("div", {
                className: "cm-sub"
            });

            const panel = el(
                "nav",
                {
                    className: "cm-panel",
                    hidden: true
                },
                list,
                sub
            );

            const overlay = el("div", {
                className: "cm-overlay",
                hidden: true
            });


            // SHOW SELECTED CATEGORY

            const show = mainName => {

                list.querySelectorAll("button")
                    .forEach(button => {

                        button.classList.toggle(
                            "active",
                            button.textContent === mainName
                        );

                    });

                sub.replaceChildren(

                    el("h2", {
                        textContent: mainName
                    }),

                    el(
                        "div",
                        { className: "cm-grid" },

                        ...Object.entries(CATALOG[mainName])
                            .map(([group, items]) =>

                                el(
                                    "div",
                                    {},

                                    el("h3", {
                                        textContent: group
                                    }),

                                    el(
                                        "ul",
                                        {},

                                        ...items.map(item =>

                                            el(
                                                "li",
                                                {},

                                                el(
                                                    "a",
                                                    {
                                                        href: "#",
                                                        textContent: item
                                                    }
                                                )

                                            )

                                        )

                                    )

                                )

                            )

                    )

                );

            };


            // OPEN / CLOSE MENU

            const setOpen = open => {

                if (open) {

                    panel.style.top =
                        btn.getBoundingClientRect().bottom + 8 + "px";

                    show(names[0]);

                }

                panel.hidden = !open;
                overlay.hidden = !open;

                btn.setAttribute(
                    "aria-expanded",
                    String(open)
                );

            };


            // CATEGORY CLICK

            list.addEventListener("click", event => {

                const button = event.target.closest("button");

                if (!button) return;

                show(button.textContent);

            });


            // PRODUCT SELECTION

            sub.addEventListener("click", event => {

                const link = event.target.closest("a");

                if (!link) return;

                event.preventDefault();

                const main = list.querySelector("button.active")
                    ?.textContent;

                const groupElement = link.closest("ul")
                    ?.previousElementSibling;

                const group = groupElement?.textContent;

                const item = link.textContent;

                document.dispatchEvent(

                    new CustomEvent("catalog:select", {

                        detail: {
                            main,
                            group,
                            item
                        }

                    })

                );

                setOpen(false);

            });


            // CATALOG BUTTON

            btn.addEventListener("click", () => {

                setOpen(panel.hidden);

            });


            // OVERLAY CLICK

            overlay.addEventListener("click", () => {

                setOpen(false);

            });


            // ESCAPE KEY

            document.addEventListener("keydown", event => {

                if (event.key === "Escape") {
                    setOpen(false);
                }

            });


            // ALL PRODUCTS BUTTON

            const allButton = el(
                "button",
                {
                    type: "button",
                    className: "cm-all",
                    textContent: "All Products"
                }
            );

            allButton.addEventListener("click", () => {

                document.dispatchEvent(
                    new CustomEvent("catalog:all")
                );

                setOpen(false);

            });

            sub.append(allButton);

            this.append(overlay, panel);

        }

    }

);




GetProducts();



