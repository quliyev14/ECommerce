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





























let images = ['sarah-b-H7u88py0YSc-unsplash (1).png','kontak1.png','kontak2.png','kontak3.png','kontak4.png'];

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
            }, 1000);
        }
        else {
            myimage.classList.add("animate__lightSpeedInRight");
            myimage.classList.remove("animate__lightSpeedOutLeft");
        }

        hasAdded = !hasAdded;
    }, 2000);

}

var clear;
function MouseMove() {
    clearTimeout(clear);
}

function MouseOut() {
    Slide();
}