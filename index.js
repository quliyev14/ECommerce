const search_input = document.getElementById("search-input");

const word = [
    "Computer",
    "iPhone 18 Pro Max",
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

let index = 0;
let selectedWord = randomWord();
let deleting = false;

setInterval(() => {

    if (!deleting) {
        search_input.placeholder = selectedWord.substring(0, index + 1);
        index++;

        if (index === selectedWord.length) {
            deleting = true;
        }
    }
    else {
        search_input.placeholder = selectedWord.substring(0, index - 1);
        index--;

        if (index === 0) {
            deleting = false;
            selectedWord = randomWord();
        }
    }

}, 100);