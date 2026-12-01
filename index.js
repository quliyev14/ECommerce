const search_input = document.getElementById("search-input");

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
const randomWord = () => {
    const randomIndex = Math.floor(Math.random() * word.length);
    return word[randomIndex];
};

let lenght = 0;
let selectedWord = randomWord();
let deleting = false;

setInterval(() => {

    if (!deleting) {
        search_input.placeholder = selectedWord.substring(0, lenght + 1);
        lenght++;

        if (lenght === selectedWord.length) {
            deleting = true;
        }
    }
    else {
        search_input.placeholder = selectedWord.substring(0, lenght - 1);
        lenght--;

        if (lenght === 0) {
            deleting = false;
            selectedWord = randomWord();
        }
    }
}, 100);





























let images = ['ecommerce.png', 'kontak1.png', 'kontak2.png', 'kontak3.png', 'kontak4.png'];

let myimage = document.querySelector("#myimg");

let l = document.querySelector("#left");
let r = document.querySelector("#right");

let index = 1;
let min = 1;
let max = images.length;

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

    myimage.src = `images/${images[index - 1]}`;

}

left();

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

    myimage.src = `images/${images[index - 1]}`;
}

let hasAdded = false;


Slide();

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
            }, 500);
        }
        else {
            myimage.classList.add("animate__lightSpeedInRight");
            myimage.classList.remove("animate__lightSpeedOutLeft");
        }
        hasAdded = !hasAdded;
    }, 1000);
}

var clear;
function MouseMove() {
    clearTimeout(clear);
}

function MouseOut() {
    Slide();
}












// product list
const products = [
    {
        id: 1,
        name: "iPhone 18 Pro Max",
        price: 1499.99,
        image: "iphone-18-pro-max.png"
    },
    {
        id: 2,
        name: "iPhone 18 Pro",
        price: 1299.99,
        image: "iphone-18-pro.png"
    },
    {
        id: 3,
        name: "iPhone 17 Pro Max",
        price: 999.99,
        image: "iphone-17-pro-max.png"
    },
    {
        id: 4,
        name: "Samsung Galaxy S26 Ultra",
        price: 1399.99,
        image: "samsung-s-26-ultra.png"
    },
    {
        id: 5,
        name: "Samsung Galaxy S26+",
        price: 1099.99,
        image: "samsung-s-26-plus.png"
    },
    {
        id: 6,
        name: "Samsung Galaxy S26",
        price: 899.99,
        image: "samsung-s-26.png"
    }
];

const container = document.querySelector("#products");

products.forEach(product => {

    // Main Card
    const card = document.createElement("div");
    card.classList.add("product-card");

    // Image
    const img = document.createElement("img");
    img.src = `images/${product.image}`;
    img.alt = product.name;

    // Product Info
    const info = document.createElement("div");
    info.classList.add("product-info");

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = `$${product.price}`;

    info.append(name, price);

    // Action Buttons
    const actions = document.createElement("div");
    actions.classList.add("product-actions");

    const basketBtn = document.createElement("button");
    basketBtn.classList.add("add-basket");
    basketBtn.textContent = "Add to Basket";
    basketBtn.type = "button";

    const favoriteBtn = document.createElement("button");
    favoriteBtn.classList.add("favorite-btn");
    favoriteBtn.textContent = "♡";
    favoriteBtn.type = "button";
    favoriteBtn.setAttribute("aria-label", "Add to favorites");
    favoriteBtn.setAttribute("aria-pressed", "false");

    favoriteBtn.addEventListener("click", () => {
        const active = favoriteBtn.classList.toggle("active");

        favoriteBtn.textContent = active ? "♥" : "♡";
        favoriteBtn.setAttribute("aria-pressed", active);
    });

    basketBtn.addEventListener("click", () => {
        basketBtn.textContent = "Added ✓";
    });

    actions.append(basketBtn, favoriteBtn);

    card.append(img, info, actions);

    container.appendChild(card);
});



































































//catalog button 
// Catalog data: category → group → product types
const CATALOG = {
    "Electronics": {
        "TVs": ["Smart TVs", "OLED", "4K", "Projectors"],
        "Audio": ["Headphones", "Speakers", "Soundbars", "Microphones"],
        "Cameras": ["Action cameras", "Mirrorless", "Webcams"],
        "Smart home": ["Smart plugs", "Security cameras", "Robot vacuums"],
    },
    "Phone": {
        "Smartphones": ["Apple", "Samsung", "Xiaomi", "Honor"],
        "Accessories": ["Cases", "Chargers", "Screen protectors", "Power banks"],
        "Wearables": ["Smartwatches", "Fitness bands", "Air pods"],
        "Tablets": ["iPad", "Android tablets", "Tablet cases"],
    },
    "Computer & PC": {
        "Laptops": ["Gaming", "Ultrabooks", "Business", "Chromebooks"],
        "Desktops": ["Gaming PCs", "All-in-one", "Mini PCs"],
        "Components": ["Processors", "Graphics cards", "RAM", "SSD & HDD"],
        "Peripherals": ["Monitors", "Keyboards", "Mice", "Printers"],
    },
};

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

customElements.define("catalog-menu", class extends HTMLElement {
    connectedCallback() {
        this.style.display = "contents";
        const btn = this.querySelector("button"); // your own "Catalog" button
        const names = Object.keys(CATALOG);
        const list = el("ul", { className: "cm-list" }, ...names.map(n => el("li", {}, el("button", { type: "button" }, n))));
        const sub = el("div", { className: "cm-sub" });
        const panel = el("nav", { className: "cm-panel", hidden: true }, list, sub);
        const overlay = el("div", { className: "cm-overlay", hidden: true });

        const show = name => {
            list.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.textContent === name));
            sub.replaceChildren(el("h2", {}, name), el("div", { className: "cm-grid" },
                ...Object.entries(CATALOG[name]).map(([group, items]) =>
                    el("div", {}, el("h3", {}, group), el("ul", {}, ...items.map(t => el("li", {}, el("a", { href: "#" }, t))))))));
        };
        const setOpen = open => {
            if (open) { panel.style.top = btn.getBoundingClientRect().bottom + 8 + "px"; show(names[0]); }
            panel.hidden = overlay.hidden = !open;
            btn.setAttribute("aria-expanded", open);
        };

        ["mouseover", "click", "focusin"].forEach(type =>
            list.addEventListener(type, e => { const b = e.target.closest("button"); if (b) show(b.textContent); }));
        btn.addEventListener("click", () => setOpen(panel.hidden));
        overlay.addEventListener("click", () => setOpen(false));
        document.addEventListener("keydown", e => e.key === "Escape" && setOpen(false));

        this.append(overlay, panel);
    }
});