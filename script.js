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