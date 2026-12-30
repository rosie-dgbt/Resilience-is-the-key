//=====================================================
// RESILIENCE IS THE KEY - main game script
//=====================================================


//----- 1. SETTINGS -----
const TOTAL_DAYS = 30;
const SAVE_KEY = "resilience-save";

//The character a new player starts with 
const defaultCharacter = { name: "", gender: "boy", skin: "#e8b48a", hair: 
    "#2b1d14", outfit: "#3b82f6"};


//----- 2. GAME STATE (this is what gets saved) ------
function newState() {
    return {
        player: null,                       // set by the character creator
        points: 0,                          // resilience points (0 to 30)
        day: 1,                             // current day 
        badges:{}                           // e.g. { 1: "unlocked"} or { 1: "collected" }
    };
}

let state = newState();


// ----- 3. SAVE AND LOAD (localStorage) -----
function saveGame() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function loadGame() {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
        state = JSON.parse(saved);
        if (state.player) {
            // older saves don't have new character options, so fill them in
            state.player = Object.assign({}, defaultCharacter, state.player);
        }
    }
}


//----- 4. SCREEN NAVIGATION -----
function showScreen(id) {
    document.querySelectorAll(".screen").forEach(function (screen) {
        screen.classList.remove("active");
    });
    document.querySelector("#" + id).classList.add("active");
}


// =====================================================
// SCREEN 1: INTRO QUOTES
// =====================================================
// Intro screen quotes
const quotes = [
    { icon: "🌱", title: "What is resilience?",
      text: "Resilience is your ability to bounce back when things get hard. It isn't something you're born with. It's a skill." },

    { icon: "🧱", title: "Built one step at a time",
      text: "Like a muscle, resilience grows a little every time you try again after a setback." },
    
    { icon: "🌧️", title: "Tough days are part of it",
      text: "\"Do not judge me by my success, judge me by how many times I fell down and got back up again.\"— Nelson Mandela" },

    { icon: "🔑", title: "Your 30-day challenge",
      text: "Each day brings one small challenge. Finish it to earn +1 Resilience and a badge. Ready?" }
];


let quoteIndex = 0;
const backBtn = document.querySelector("#backBtn");
const continueBtn = document.querySelector("#continueBtn");

function showQuote() {
    const quote = quotes[quoteIndex];
    document.querySelector ("#quoteIcon").textContent = quote.icon;
    document.querySelector ("#quoteTitle").textContent = quote.title;
    document.querySelector ("#quoteText").textContent = quote.text;
// one dot per quote, the current one is wider
let dotsHTML = "";
quotes.forEach(function (q, i) {
if (i === quoteIndex) {
    dotsHTML += '<span class="dot-step current"></span>';
} else {
    dotsHTML += '<span class="dot-step"></span>';
}
});
document.querySelector("#quoteDots").innerHTML = dotsHTML;

backBtn.disabled = quoteIndex === 0;
if (quoteIndex === quotes.length - 1) {
    continueBtn.textContent = state.player ? "Back to the game →" : "Create my character →";
 } else {
    continueBtn.textContent = "Continue";
 }
}

backBtn.addEventListener("click", function() {
    if (quoteIndex > 0) {
        quoteIndex = quoteIndex - 1;
        showQuote();
    }
});

continueBtn.addEventListener("click", function () {
    if (quoteIndex < quotes.length - 1) {
        quoteIndex = quoteIndex + 1;
        showQuote();
    } else if (state.player) {
        showScreen("gameScreen");
    } else {
        openCreator();
    }
});


// =====================================================
// START THE APP 
// =====================================================
loadGame();
showQuote();
showScreen("introScreen");