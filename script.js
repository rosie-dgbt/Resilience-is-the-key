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

// STATE: Tracks resilience progress (0 to 30) and unlocked skills
let resilienceScore = 0;
let currentDay = 1;
let unlockedAchievements = [];

// ELEMENTS: Main Game HUD & Modals
const gameScreen = document.getElementById("gameScreen");
const backToCreatorBtn = document.getElementById("backToCreatorBtn");
const menuBtn = document.getElementById("menuBtn");
const trophyBtn = document.getElementById("trophyBtn");

const menuModal = document.getElementById("menuModal");
const goMainMenuBtn = document.getElementById("goMainMenuBtn");
const restartGameBtn = document.getElementById("restartGameBtn");
const continueGameBtn = document.getElementById("continueGameBtn");

const trophyModal = document.getElementById("trophyModal");
const closeTrophyBtn = document.getElementById("closeTrophyBtn");

// FUNCTION: Updates the Mood Bar emoji, color, and width based on score (0-30)
function updateMoodBar() {
  const moodFill = document.getElementById("moodFill");
  const moodEmoji = document.getElementById("moodEmoji");
  const moodLabel = document.getElementById("moodLabel");

  // Calculate percentage (minimum 4% so bar is visible at 0)
  const percent = Math.max(4, (resilienceScore / 30) * 100);
  moodFill.style.width = percent + "%";
  moodLabel.textContent = "Resilience: " + resilienceScore + " / 30";

  // Shift color and emoji from sad/red to happy/green
  if (resilienceScore < 10) {
    moodFill.style.backgroundColor = "#e53e3e"; // Red
    moodEmoji.textContent = "😢";
  } else if (resilienceScore < 20) {
    moodFill.style.backgroundColor = "#dd6b20"; // Orange
    moodEmoji.textContent = "😐";
  } else if (resilienceScore < 30) {
    moodFill.style.backgroundColor = "#3182ce"; // Blue
    moodEmoji.textContent = "🙂";
  } else {
    moodFill.style.backgroundColor = "#38a169"; // Green
    moodEmoji.textContent = "😄";
  }
}

// FUNCTION: Copies customized character appearance into the main game HUD
function loadCharacterToHUD() {
  document.getElementById("characterSpeech").textContent =
  "Hi " + playerData.name + ", today is tough... let's face it together.";
  document.getElementById("hudHead").style.backgroundColor = playerData.skin;
  document.getElementById("hudHair").style.backgroundColor = playerData.hair;
  document.getElementById("hudOutfit").textContent = playerData.clothes;
}

// EVENT: Start Day 1 and open the Main Game HUD
startJourneyBtn.addEventListener("click", function() {
  const typedName = playerNameInput.value.trim();
  playerData.name = typedName !== "" ? typedName : "Y/N";
  playerData.gender = document.getElementById("genderSelect").value;
  playerData.skin = skinSelect.value;
  playerData.hair = hairSelect.value;
  playerData.clothes = clothesSelect.value;

  loadCharacterToHUD();
  updateMoodBar();

  creatorScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
});

// EVENT: Back button from Game HUD to Character Creator
backToCreatorBtn.addEventListener("click", function() {
  gameScreen.classList.add("hidden");
  creatorScreen.classList.remove("hidden");
});

// EVENTS: 3-Line Menu Modal controls
menuBtn.addEventListener("click", function() {
  menuModal.classList.remove("hidden");
});

continueGameBtn.addEventListener("click", function() {
  menuModal.classList.add("hidden");
});

goMainMenuBtn.addEventListener("click", function() {
  menuModal.classList.add("hidden");
  gameScreen.classList.add("hidden");
  currentQuoteIndex = 0;
  renderIntroQuote();
  introScreen.classList.remove("hidden");
});

restartGameBtn.addEventListener("click", function() {
  // Reset gameplay progress back to Day 1 while keeping the current character
  resilienceScore = 0;
  currentDay = 1;
  unlockedAchievements = [];
  updateMoodBar();

  // Reset speech bubble and close the menu modal
  document.getElementById("characterSpeech").textContent =
    "Hi " + playerData.name + ", let's start fresh from Day 1 together!";
  menuModal.classList.add("hidden");
});

// EVENTS: Trophy Achievements Modal controls
trophyBtn.addEventListener("click", function() {
  trophyModal.classList.remove("hidden");
});

closeTrophyBtn.addEventListener("click", function() {
  trophyModal.classList.add("hidden");
});

// DATA: Story prompts and badge titles for each day (add Day 3+ here as you build them!)
const dayCatalog = {
  1: {
    title: "One Step at a Time",
    mission: "Even tough days become manageable when you stay patient and keep trying. Time your cut and land your focus block on the platform to build your resilience!",
    badge: "Steady Focus"
  },
  2: {
    title: "Calm Under Pressure",
    mission: "When things feel rushed, slowing down helps you make smarter choices. Complete Day 2 to strengthen your resilience!",
    badge: "Calm Under Pressure"
  }
};

// HELPER: Updates the story card and loads the matching mini-game file for currentDay
function loadDayStage(dayNumber) {
  const safeDay = Math.min(dayNumber, 30);
  const info = dayCatalog[safeDay] || {
    title: "Day " + safeDay + " Challenge",
    mission: "Keep practicing your resilience skills to complete Day " + safeDay + "!",
    badge: "Resilience Builder Day " + safeDay
  };

  document.querySelector(".day-badge").textContent = "DAY " + safeDay + " CHALLENGE";
  document.getElementById("dayTitle").textContent = info.title;
  document.getElementById("dayMissionText").textContent = info.mission;

  // Point the iframe to mini_games/game_1/game1.html, game_2/game2.html, etc.
  const frame = document.getElementById("miniGameFrame");
  const targetSrc = "mini_games/game_" + safeDay + "/game" + safeDay + ".html";
  if (!frame.getAttribute("src").endsWith(targetSrc)) {
    frame.src = targetSrc;
  }
}

// FUNCTION: Renders all unlocked badges and Collect Award buttons in the Trophy modal
function renderAchievements() {
  const achievementList = document.getElementById("achievementList");
  achievementList.innerHTML = "";

  if (unlockedAchievements.length === 0) {
    achievementList.innerHTML =
      '<li class="empty-msg">No skills unlocked yet. Complete Day 1 to earn your first badge!</li>';
    return;
  }

  let hasUnclaimed = false;

  unlockedAchievements.forEach(function(badgeObj, index) {
    if (!badgeObj.claimed) hasUnclaimed = true;

    const item = document.createElement("li");
    item.style.display = "flex";
    item.style.justifyContent = "space-between";
    item.style.alignItems = "center";
    item.style.gap = "10px";

    const label = document.createElement("span");
    label.innerHTML = "🏅 <strong>" + badgeObj.title + "</strong> (Day " + badgeObj.day + ")";
    item.appendChild(label);

    if (!badgeObj.claimed) {
      const btn = document.createElement("button");
      btn.className = "btn primary-btn";
      btn.style.padding = "6px 12px";
      btn.style.fontSize = "0.85rem";
      btn.textContent = "Collect Award";

      btn.addEventListener("click", function() {
        unlockedAchievements[index].claimed = true;
        document.getElementById("characterSpeech").textContent =
          "Awesome job " + playerData.name + "! You collected the " + badgeObj.title + " award!";
        renderAchievements();
        saveGameProgress();
      });

      item.appendChild(btn);
    } else {
      const status = document.createElement("span");
      status.style.color = "#16a34a";
      status.style.fontWeight = "700";
      status.textContent = "✅ Collected";
      item.appendChild(status);
    }

    achievementList.appendChild(item);
  });

  // Highlight trophy icon whenever at least one award is waiting to be collected
  trophyBtn.textContent = hasUnclaimed ? "🏆✨" : "🏆";
}

// FUNCTION: Handles completing any day (works for both Day 1 and your partner's Game 2+)
function handleDayCompleted(completedDay, customBadgeTitle) {
  // Prevent awarding the same day twice
  const alreadyEarned = unlockedAchievements.some(function(b) {
    return b.day === completedDay;
  });
  if (alreadyEarned) return;

  const catalogEntry = dayCatalog[completedDay];
  const badgeTitle = customBadgeTitle || (catalogEntry ? catalogEntry.badge : "Day " + completedDay + " Star");

  unlockedAchievements.push({
    day: completedDay,
    title: badgeTitle,
    claimed: false
  });

  resilienceScore = Math.min(30, resilienceScore + 1);
  currentDay = Math.min(30, completedDay + 1);

  updateMoodBar();
  renderAchievements();
  loadDayStage(currentDay);

  document.getElementById("hudFace").textContent = "🙂";
  document.getElementById("characterSpeech").textContent =
    "Day " + completedDay + " complete, " + playerData.name + "! Resilience +1. Click the trophy to collect your award, or start Day " + currentDay + "!";

  saveGameProgress();
}

// EVENT: Listen for completion messages from Day 1 (DAY_1_COMPLETE) or Day 2+ (DAY_COMPLETE)
window.addEventListener("message", function(event) {
  if (!event.data) return;

  if (event.data.type === "DAY_1_COMPLETE") {
    handleDayCompleted(1, "Steady Focus");
  } else if (event.data.type === "DAY_COMPLETE") {
    handleDayCompleted(event.data.day || currentDay, event.data.badgeTitle);
  }
});

// STORAGE KEY: Name used to store non-sensitive game progress in browser localStorage
const SAVE_KEY = "resilienceJourneySave_v1";

// FUNCTION: Saves character, score, current day, and all unlocked achievements
function saveGameProgress() {
  const saveData = {
    playerData: playerData,
    resilienceScore: resilienceScore,
    currentDay: currentDay,
    unlockedAchievements: unlockedAchievements
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
}

// FUNCTION: Loads saved progress from localStorage and resumes the Main Game HUD
function loadGameProgress() {
  const rawSave = localStorage.getItem(SAVE_KEY);
  if (!rawSave) return;

  try {
    const saved = JSON.parse(rawSave);
    if (!saved || !saved.playerData) return;

    playerData = saved.playerData;
    resilienceScore = saved.resilienceScore || 0;
    currentDay = saved.currentDay || 1;
    unlockedAchievements = Array.isArray(saved.unlockedAchievements) ? saved.unlockedAchievements : [];

    loadCharacterToHUD();
    updateMoodBar();
    renderAchievements();
    loadDayStage(currentDay);

    if (unlockedAchievements.length > 0) {
      document.getElementById("hudFace").textContent = "🙂";
      document.getElementById("characterSpeech").textContent =
        "Welcome back, " + playerData.name + "! Resilience: " + resilienceScore + " / 30. Ready for Day " + currentDay + "!";
    }

    introScreen.classList.add("hidden");
    creatorScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
  } catch (err) {
    localStorage.removeItem(SAVE_KEY);
  }
}

// Check for saved progress when the page loads
loadGameProgress();
