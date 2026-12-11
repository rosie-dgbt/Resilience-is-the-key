// ELEMENT: Connects to the starter test button (replace with your partner's real win condition)
const completeDay2Btn = document.getElementById("completeDay2Btn");

// FUNCTION: Tells the main parent HUD (index.html) that Day 2 is complete
function finishDay2() {
  window.parent.postMessage({
    type: "DAY_COMPLETE",
    day: 2,
    badgeTitle: "Calm Under Pressure"
  }, "*");
}

// EVENT: Triggers completion when clicked
completeDay2Btn.addEventListener("click", finishDay2);