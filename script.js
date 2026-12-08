// DATA: Intro quotes from the game design
const introQuotes = [
  "Do you know what resilience is?",
  "It's not about never failing, it's about finding the courage to get back up.",
  "Sometimes, life knocks us down, but resilience gives us the strength to rise again."
];

// STATE: Tracks which quote is currently shown and stores player info
let currentQuoteIndex = 0;
let playerData = {
  name: "Friend",
  gender: "Student",
  skin: "#f9d5b8",
  hair: "#2c221e",
  clothes: "👕"
};

// ELEMENTS: Connect to HTML elements
const introScreen = document.getElementById("introScreen");
const creatorScreen = document.getElementById("creatorScreen");
const introQuote = document.getElementById("introQuote");
const nextQuoteBtn = document.getElementById("nextQuoteBtn");

const playerNameInput = document.getElementById("playerNameInput");
const skinSelect = document.getElementById("skinSelect");
const hairSelect = document.getElementById("hairSelect");
const clothesSelect = document.getElementById("clothesSelect");
const startJourneyBtn = document.getElementById("startJourneyBtn");

// ELEMENTS: Connect to navigation buttons
const prevQuoteBtn = document.getElementById("prevQuoteBtn");
const backToIntroBtn = document.getElementById("backToIntroBtn");

// FUNCTION: Updates the quote text and shows/hides the Back button
function renderIntroQuote() {
  introQuote.textContent = introQuotes[currentQuoteIndex];

  // Hide Back button on the very first quote (index 0)
  if (currentQuoteIndex === 0) {
    prevQuoteBtn.classList.add("hidden");
  } else {
    prevQuoteBtn.classList.remove("hidden");
  }
}

// EVENT: Advance through intro quotes, then open Character Creation
nextQuoteBtn.addEventListener("click", function() {
  currentQuoteIndex++;

  if (currentQuoteIndex < introQuotes.length) {
    renderIntroQuote();
  } else {
    // Hide intro and show character creator
    introScreen.classList.add("hidden");
    creatorScreen.classList.remove("hidden");
  }
});

// EVENT: Go back to the previous quote
prevQuoteBtn.addEventListener("click", function() {
  if (currentQuoteIndex > 0) {
    currentQuoteIndex--;
    renderIntroQuote();
  }
});

// EVENT: Go back from Character Creator to the last Intro quote
backToIntroBtn.addEventListener("click", function() {
  creatorScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");
  currentQuoteIndex = introQuotes.length - 1;
  renderIntroQuote();
});

// FUNCTION: Updates the character preview live as the player changes options
function updateCharacterPreview() {
  document.getElementById("charHead").style.backgroundColor = skinSelect.value;
  document.getElementById("charHair").style.backgroundColor = hairSelect.value;
  document.getElementById("charOutfit").textContent = clothesSelect.value;
}

// Listen for customization changes
skinSelect.addEventListener("change", updateCharacterPreview);
hairSelect.addEventListener("change", updateCharacterPreview);
clothesSelect.addEventListener("change", updateCharacterPreview);

// EVENT: Save character data when clicking Start Day 1
startJourneyBtn.addEventListener("click", function() {
  // Use typed name, or default to "Y/N" if left blank
  const typedName = playerNameInput.value.trim();
  playerData.name = typedName !== "" ? typedName : "Y/N";
  playerData.gender = document.getElementById("genderSelect").value;
  playerData.skin = skinSelect.value;
  playerData.hair = hairSelect.value;
  playerData.clothes = clothesSelect.value;

  alert("Welcome, " + playerData.name + "! Ready for Day 1!");
});