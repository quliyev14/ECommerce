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
        name: "Nike Shoes",
        price: 89.99,
        image: "samsung-s-26.png"
    }
    //,
    // {
    //     id: 2,
    //     name: "Adidas Shoes",
    //     price: 99.99,
    //     image: "quickbuy_logo.png"
    // },
    // {
    //     id: 3,
    //     name: "Puma Shoes",
    //     price: 79.99,
    //     image: "quickbuy_icon.png"
    // },
    // {
    //     id: 4,
    //     name: "New Balance",
    //     price: 109.99,
    //     image: "quickbuy_logo.png"
    // }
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

    // Favorite Toggle
    favoriteBtn.addEventListener("click", () => {
        const active = favoriteBtn.classList.toggle("active");

        favoriteBtn.textContent = active ? "♥" : "♡";
        favoriteBtn.setAttribute("aria-pressed", active);
    });

    // Basket Button
    basketBtn.addEventListener("click", () => {
        basketBtn.textContent = "Added ✓";
    });

    actions.append(basketBtn, favoriteBtn);

    // Add everything to Card
    card.append(img, info, actions);

    // Add Card to Container
    container.appendChild(card);
});