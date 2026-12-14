const lunches = [
  { name: "Cheese Stuffed Breadsticks w/ Garlic Herb Seasoning", emoji: "🥖" },
  { name: "Walking Taco", emoji: "🌮" },
  { name: "Grape Uncrustable Entree w/ String Cheese and Crackers", emoji: "🥪" },
  { name: "Strawberry Uncrustable Entree w/ String Cheese and Crackers", emoji: "🍓" },
  { name: "Baked Potato w/ Ham, Cheese, or Chili", emoji: "🥔" },
  { name: "Chicken Tenders", emoji: "🍗" },
  { name: "Homemade Chili", emoji: "🍲" },
  { name: "Big Daddy's Four Cheese Pizza", emoji: "🍕" },
  { name: "Big Daddy's Pepperoni Pizza", emoji: "🍕" },
  { name: "Breaded Chicken Drumstick", emoji: "🍗" },
  { name: "Cheesy Bosco Sticks", emoji: "🧀" },
  { name: "Chicken Parmesan with Rotini Noodles", emoji: "🍝" },
  { name: "Cheesy Pizza Crunchers", emoji: "🍕" },
  { name: "Honey Sriracha Chicken", emoji: "🍗" },
  { name: "Nacho Bar Entree", emoji: "🌮" },
  { name: "Pork Tenderloin Sandwich", emoji: "🥪" },
  { name: "Breaded Chicken Sandwich", emoji: "🍗" },
  { name: "French Toast Sticks", emoji: "🥞" },
  { name: "Pork Sausage Patty", emoji: "🥓" },
  { name: "Hamburger", emoji: "🍔" },
  { name: "Pork Carnita Street Tacos", emoji: "🌮" },
  { name: "Big Daddy Buffalo Chicken Pizza", emoji: "🍕" },
  { name: "Breaded Mozzarella Cheese Sticks", emoji: "🧀" },
  { name: "Mandarin Orange Chicken", emoji: "🍊" },
  { name: "Build-Your-Own Burrito Bowl", emoji: "🍚" },
  { name: "Cheesy Garlic French Bread Pizza", emoji: "🍕" },
  { name: "Pepperoni French Bread Pizza", emoji: "🍕" },
  { name: "Italian Beef Pasta Bake", emoji: "🍝" },
  { name: "Wild Mike's Cheese Bites w/ Garlic Herb Seasoning", emoji: "🧀" },
  { name: "White Cheese Mac & Cheese", emoji: "🧀" },
  { name: "Wild Mike's Personal Cheese Pizza", emoji: "🍕" },
  { name: "Wild Mike's Personal Pepperoni Pizza", emoji: "🍕" },
  { name: "Bone-In Chicken Wings", emoji: "🍗" },
  { name: "Chicken Bowl", emoji: "🍚" },
  { name: "Spicy Chicken Sandwich", emoji: "🥪" }
];

const lunchBank = document.querySelector("#lunchBank");
const rankedCount = document.querySelector("#rankedCount");
const totalCount = document.querySelector("#totalCount");
const rankPop = document.querySelector("#rankPop");
let draggedCard = null;
let selectedCard = null;

const tierEffects = {
  S: {
    glow: "rgba(246, 214, 74, 0.42)",
    keyframes: [
      { transform: "scale(0.35) rotate(-18deg)", filter: "brightness(1.8)" },
      { transform: "scale(1.2) rotate(8deg)", filter: "brightness(1.5)", offset: 0.55 },
      { transform: "scale(1) rotate(0)", filter: "brightness(1)" }
    ]
  },
  A: {
    glow: "rgba(211, 168, 43, 0.38)",
    keyframes: [
      { transform: "translateY(24px) scale(0.8)" },
      { transform: "translateY(-8px) scale(1.08)", offset: 0.58 },
      { transform: "translateY(0) scale(1)" }
    ]
  },
  B: {
    glow: "rgba(129, 83, 174, 0.4)",
    keyframes: [
      { transform: "translateX(26px) rotate(8deg) scale(0.88)" },
      { transform: "translateX(-5px) rotate(-2deg) scale(1.04)", offset: 0.62 },
      { transform: "translateX(0) rotate(0) scale(1)" }
    ]
  },
  C: {
    glow: "rgba(96, 59, 134, 0.42)",
    keyframes: [
      { transform: "translateY(-16px) scale(0.9)", opacity: 0.55 },
      { transform: "translateY(3px) scale(1.03)", opacity: 1, offset: 0.65 },
      { transform: "translateY(0) scale(1)", opacity: 1 }
    ]
  },
  D: {
    glow: "rgba(67, 44, 93, 0.48)",
    keyframes: [
      { transform: "translateY(-22px) rotate(-7deg) scale(0.9)" },
      { transform: "translateY(5px) rotate(4deg)", offset: 0.48 },
      { transform: "translateY(-2px) rotate(-2deg)", offset: 0.72 },
      { transform: "translateY(0) rotate(0)" }
    ]
  }
};

function makeCard(lunch) {
  const card = document.createElement("div");
  card.className = "lunch-card";
  card.tabIndex = 0;
  card.setAttribute("role", "group");
  card.draggable = true;
  card.dataset.name = lunch.name;
  card.setAttribute("aria-label", lunch.name);
  const tierChoices = ["S", "A", "B", "C", "D"]
    .map((tier) => `<button class="tier-choice tier-choice-${tier.toLowerCase()}" type="button" aria-label="Rank ${lunch.name} in ${tier} tier" title="${tier} tier">${tier}</button>`)
    .join("");
  card.innerHTML = `<span class="emoji" aria-hidden="true">${lunch.emoji}</span><span class="name">${lunch.name}</span><span class="tier-choices" aria-label="Choose a tier">${tierChoices}</span>`;

  card.addEventListener("dragstart", () => {
    draggedCard = card;
    card.classList.add("dragging");
  });

  card.addEventListener("dragend", () => {
    draggedCard = null;
    card.classList.remove("dragging");
  });

  card.addEventListener("click", (event) => {
    if (!event.target.closest(".tier-choice")) selectCard(card);
  });
  card.addEventListener("keydown", (event) => {
    if (event.target !== card || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    selectCard(card);
  });
  card.querySelectorAll(".tier-choice").forEach((choice) => {
    choice.addEventListener("click", (event) => {
      event.stopPropagation();
      const zone = document.querySelector(`.tier-row[data-tier="${choice.textContent}"] .tier-dropzone`);
      placeCard(card, zone);
    });
  });
  return card;
}

function selectCard(card) {
  document.querySelectorAll(".lunch-card.selected").forEach((item) => item.classList.remove("selected"));
  if (selectedCard === card) {
    selectedCard = null;
    return;
  }
  selectedCard = card;
  card.classList.add("selected");
  card.animate(
    [
      { transform: "translateY(0) scale(1)" },
      { transform: "translateY(-7px) scale(1.04)" },
      { transform: "translateY(0) scale(1)" }
    ],
    { duration: 320, easing: "ease-out" }
  );
  showMessage(`Tap a tier to rank ${card.dataset.name}`);
}

function placeCard(card, zone) {
  zone.appendChild(card);
  card.classList.remove("selected");
  selectedCard = null;
  updateCount();
  const tier = zone.closest(".tier-row").dataset.tier;
  const effect = tierEffects[tier];
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    card.animate(effect.keyframes, { duration: 720, easing: "cubic-bezier(.2,.8,.25,1)" });
    zone.animate(
      [
        { backgroundColor: effect.glow, boxShadow: `inset 0 0 0 3px ${effect.glow}` },
        { backgroundColor: "rgba(0, 0, 0, 0)", boxShadow: "inset 0 0 0 0 transparent" }
      ],
      { duration: 620, easing: "ease-out" }
    );
  }
  showMessage(`${card.dataset.name} joined Tier ${tier}!`);
}

function showMessage(message) {
  rankPop.textContent = message;
  rankPop.classList.add("show");
  clearTimeout(showMessage.timeout);
  showMessage.timeout = setTimeout(() => rankPop.classList.remove("show"), 1500);
}

function updateCount() {
  const count = document.querySelectorAll(".tier-dropzone .lunch-card").length;
  rankedCount.textContent = count;
  if (count === lunches.length) showMessage("Every lunch ranked — nice work!");
}

totalCount.textContent = lunches.length;
lunches.forEach((lunch) => lunchBank.appendChild(makeCard(lunch)));

document.querySelectorAll(".tier-dropzone").forEach((zone) => {
  zone.addEventListener("dragover", (event) => {
    event.preventDefault();
    zone.classList.add("drag-over");
  });
  zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));
  zone.addEventListener("drop", (event) => {
    event.preventDefault();
    zone.classList.remove("drag-over");
    if (draggedCard) placeCard(draggedCard, zone);
  });
  zone.addEventListener("click", (event) => {
    if (selectedCard && event.target === zone) placeCard(selectedCard, zone);
  });
});

document.querySelectorAll(".tier-row").forEach((row) => {
  row.addEventListener("click", (event) => {
    if (!selectedCard || event.target.closest(".lunch-card")) return;
    placeCard(selectedCard, row.querySelector(".tier-dropzone"));
  });
});

document.querySelector("#resetButton").addEventListener("click", () => {
  document.querySelectorAll(".tier-dropzone .lunch-card").forEach((card) => lunchBank.appendChild(card));
  selectedCard = null;
  document.querySelectorAll(".lunch-card.selected").forEach((card) => card.classList.remove("selected"));
  updateCount();
  showMessage("Fresh menu — start ranking!");
});
