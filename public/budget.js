const STORAGE_KEY = "mc_budget_mapper_v1";

const quote = {
  baseGuests: 100,
  packages: {
    Silver: 1891.305,
    Gold: 2238.315,
    Platinum: 2349.315,
  },
  extraGuestBeforeIva: 2238.32,
  serviceRate: 0.15,
  ivaRate: 0.16,
};

const defaultControls = {
  guestCount: 132,
  packageOption: "Gold",
  fxRate: 18.5,
  contingency: 7.5,
  budgetCap: 750000,
  fridayGuests: 100,
  cenoteGuests: 40,
  extraHours: 0,
  depositUsd: 5000,
};

const defaultCosts = [
  { id: "dj", name: "DJ 7 hours", category: "Venue", type: "fixed", amount: 30000, note: "Gold PDF add-on." },
  { id: "light-curtain", name: "Cortina de luces", category: "Venue", type: "fixed", amount: 11100, note: "Reception light curtain." },
  { id: "flowers", name: "Flowers and table styling", category: "Decor", type: "fixed", amount: 33000, note: "Upgrades, bouquet, ceremony flowers, table styling." },
  { id: "attire", name: "Personal attire", category: "Personal", type: "fixed", amount: 55000, note: "Gown, accessories, and groom attire. Hair/makeup is on the timeline." },
  { id: "welcome-bags", name: "Welcome bags", category: "Guest experience", type: "perGuest", amount: 50, note: "Local snacks, sunscreen, itinerary." },
  { id: "stationery", name: "Stationery and signage", category: "Stationery", type: "fixed", amount: 11000, note: "Save-the-dates, invites, signage, menus." },
  { id: "tips", name: "Tips / gratuities", category: "Other", type: "fixed", amount: 10000, note: "Venue staff and vendor envelopes." },
];

const defaultTimelineSteps = [
  { id: "fri-blessing", day: "Friday, 30 Apr", time: "9:00 AM", title: "Christian blessings", location: "TBD", notes: "Optional for guests.", type: "fixed", amount: 0, costGroup: "external", enabled: true },
  { id: "fri-ferry", day: "Friday, 30 Apr", time: "1:30 PM", title: "Meet guests at Playa del Carmen Ferry Port", location: "Playa del Carmen Ferry Port", notes: "Gather guests before traveling to Cozumel.", type: "fixed", amount: 0, costGroup: "external", enabled: true },
  { id: "fri-cozumel", day: "Friday, 30 Apr", time: "Afternoon", title: "Cozumel boat trip and icebreaker", location: "Cozumel", notes: "Swimming, snorkelling, rays, and guest introductions.", type: "perFridayGuest", amount: 300, costGroup: "external", enabled: true },
  { id: "fri-return", day: "Friday, 30 Apr", time: "Late afternoon", title: "Return to Playa del Carmen", location: "Playa del Carmen", notes: "Return in the late afternoon / early evening.", type: "fixed", amount: 0, costGroup: "external", enabled: true },
  { id: "sat-prep", day: "Saturday, 1 May", time: "1:00-3:45 PM", title: "Preparation and make-up", location: "Mariana: Blue Venado bridal suite / Cedric: hotel", notes: "Hair and makeup assigned here; personal outfits are a general cost.", type: "fixed", amount: 8000, costGroup: "external", enabled: true },
  { id: "sat-to-cenote", day: "Saturday, 1 May", time: "3:45-4:30 PM", title: "Transportation to Cenote", location: "Hotel / Blue Venado to Cenote", notes: "Who goes with what still TBD. Half of the guest transport budget.", type: "fixed", amount: 9100, costGroup: "external", enabled: true },
  { id: "sat-cenote-meet", day: "Saturday, 1 May", time: "4:30 PM", title: "Meeting at Cenote", location: "Cenote", notes: "Guest arrival and grouping before ritual.", type: "fixed", amount: 0, costGroup: "external", enabled: true },
  { id: "sat-ceremony-setup", day: "Saturday, 1 May", time: "4:30-4:45 PM", title: "Ceremony setup, officiant and altar decor", location: "Cenote", notes: "Officiant/legal paperwork plus arch/altar decor assigned to the ceremony moment.", type: "fixed", amount: 18000, costGroup: "external", enabled: true },
  { id: "sat-maya", day: "Saturday, 1 May", time: "4:45-5:30 PM", title: "Maya Wedding Ritual", location: "Cenote", notes: "Only 30 people inside; 1,600 USD base + 100 MXN per extra person.", type: "cenote", amount: 1600, costGroup: "external", enabled: true },
  { id: "sat-photo", day: "Saturday, 1 May", time: "4:45-6:30 PM", title: "Photography coverage", location: "Cenote and Blue Venado", notes: "Covers photographer question and photoshoot window.", type: "fixed", amount: 35000, costGroup: "external", enabled: true },
  { id: "sat-video", day: "Saturday, 1 May", time: "4:45-9:00 PM", title: "Videography coverage", location: "Cenote and Blue Venado", notes: "Optional video / drone coverage.", type: "fixed", amount: 25000, costGroup: "external", enabled: true },
  { id: "sat-to-blue-venado", day: "Saturday, 1 May", time: "5:30-6:00 PM", title: "Transportation to Blue Venado", location: "Cenote to Blue Venado", notes: "Second transport leg. Half of the guest transport budget.", type: "fixed", amount: 9100, costGroup: "external", enabled: true },
  { id: "sat-cocktail", day: "Saturday, 1 May", time: "6:00-6:30 PM", title: "Cocktail reception and photoshoot", location: "Blue Venado", notes: "Includes mezcal / tequila tasting and ceremony-cocktail sound package.", type: "fixed", amount: 4000, costGroup: "venue", enabled: true },
  { id: "sat-starter", day: "Saturday, 1 May", time: "6:30-7:00 PM", title: "Starter", location: "Blue Venado", notes: "Included in Gold package dinner.", type: "fixed", amount: 0, costGroup: "external", enabled: true },
  { id: "sat-mariachi", day: "Saturday, 1 May", time: "7:00-7:30 PM", title: "Mariachi performance", location: "Blue Venado", notes: "Pronto pago promotion secured.", type: "fixed", amount: 0, costGroup: "external", enabled: true },
  { id: "sat-main", day: "Saturday, 1 May", time: "7:30-8:00 PM", title: "Main course", location: "Blue Venado", notes: "Included in Gold package dinner.", type: "fixed", amount: 0, costGroup: "external", enabled: true },
  { id: "sat-presentation", day: "Saturday, 1 May", time: "8:00-8:20 PM", title: "Cedric presentation", location: "Blue Venado", notes: "Presentation / speeches moment.", type: "fixed", amount: 0, costGroup: "external", enabled: true },
  { id: "sat-dessert", day: "Saturday, 1 May", time: "8:30-9:00 PM", title: "Dessert", location: "Blue Venado", notes: "Wedding cake is separate from Gold package.", type: "fixed", amount: 8000, costGroup: "external", enabled: true },
  { id: "sat-dance", day: "Saturday, 1 May", time: "9:00 PM-late", title: "Dance", location: "Blue Venado", notes: "Opening dance: Baby I'm Yours. Second: Come Back And Stay. Third: Bad Bunny TBD.", type: "extraHours", amount: 10000, costGroup: "venue", enabled: true },
  { id: "sat-midnight", day: "Saturday, 1 May", time: "Late night", title: "Midnight snack", location: "Blue Venado", notes: "Tacos, churros, or similar late-night food.", type: "fixed", amount: 10000, costGroup: "external", enabled: true },
  { id: "sat-photobooth", day: "Saturday, 1 May", time: "Party", title: "Photobooth / polaroid station", location: "Blue Venado", notes: "Optional guest activity during dancing.", type: "fixed", amount: 5000, costGroup: "external", enabled: true },
];

let state = loadState();

const controls = {
  guestCount: document.querySelector("#guestCount"),
  packageOption: document.querySelector("#packageOption"),
  fxRate: document.querySelector("#fxRate"),
  contingency: document.querySelector("#contingency"),
  budgetCap: document.querySelector("#budgetCap"),
  fridayGuests: document.querySelector("#fridayGuests"),
  cenoteGuests: document.querySelector("#cenoteGuests"),
  extraHours: document.querySelector("#extraHours"),
  depositUsd: document.querySelector("#depositUsd"),
};

const rowsEl = document.querySelector("#costRows");
const breakdownEl = document.querySelector("#breakdown");
const addCostForm = document.querySelector("#addCostForm");
const restoreDefaults = document.querySelector("#restoreDefaults");
const timelineTrack = document.querySelector("#timelineTrack");
const timelineEditor = document.querySelector("#timelineEditor");
const addTimelineStep = document.querySelector("#addTimelineStep");
const budgetHome = document.querySelector("#budgetHome");
const eventDetail = document.querySelector("#eventDetail");

const eventImages = {
  beach: "https://delsolphotography.com/wp-content/uploads/2014/11/Blue-Venado-Venue-Riviera-Maya_0161.jpg",
  ceremony: "https://delsolphotography.com/wp-content/uploads/2016/06/Blue-Venado-Beach-Club-0068Wedding_PN_.jpg",
  reception: "https://delsolphotography.com/wp-content/uploads/2016/06/Blue-Venado-Beach-Club-0067Wedding_PN_.jpg",
  travel: "assets/beach.png",
  couple: "assets/invite-photo.png",
  jungle: "assets/xcaret.jpg",
  proposal: "assets/proposal.jpg",
};

const detailCopy = {
  "fri-blessing": {
    mood: "A calm, optional start for anyone who wants a spiritual moment before the beach weekend begins.",
    details: ["Keep it intimate and low-pressure.", "Clarify the location and whether transport is needed.", "Useful as a slower morning before the ferry meeting point."],
    open: ["Confirm church / blessing location.", "Decide whether this needs transport or a simple meet-there plan."],
  },
  "fri-ferry": {
    mood: "A clear rally point so the international groups start moving as one.",
    details: ["Use this as the guest check-in point.", "Assign one person to count arrivals before ferry/boat movement.", "Send guests the exact pin and buffer time."],
    open: ["Confirm ferry timing.", "Decide who manages late arrivals."],
  },
  "fri-cozumel": {
    mood: "The icebreaker: water, snorkelling, rays, and an easy first shared memory before the wedding day.",
    details: ["Budget scales with Friday welcome guests.", "Keep drinks, towels, sunscreen, and motion-sickness basics in mind.", "This is the best place for low-stakes guest mingling."],
    open: ["Confirm boat operator and what is included.", "Confirm whether ferry tickets are part of the cost."],
  },
  "sat-prep": {
    mood: "A quiet preparation window before the day starts moving quickly.",
    details: ["Mariana gets ready at the Blue Venado bridal suite.", "Cedric hotel location is still open.", "Hair and makeup budget is assigned here."],
    open: ["Confirm Cedric's getting-ready location.", "Lock beauty vendor start time."],
  },
  "sat-to-cenote": {
    mood: "The first logistics handoff of the wedding day.",
    details: ["This step carries half of the guest transport budget.", "Keep a named car/bus list here.", "Build in buffer for beach traffic and guest grouping."],
    open: ["Who goes with what?", "Confirm pickup locations and transport company."],
  },
  "sat-maya": {
    mood: "The intimate ritual moment before the larger Blue Venado celebration.",
    details: ["Modeled as 1,600 USD base plus 100 MXN per person above 30.", "Only 30 people fit inside by default.", "Photographer coverage overlaps this moment."],
    open: ["Confirm guest list for the 30-person inside group.", "Confirm ritual inclusions and shaman/officiant details."],
  },
  "sat-cocktail": {
    mood: "Arrival at Blue Venado: cocktails, photos, and a tequila/mezcal welcome.",
    details: ["This step carries the venue ceremony/cocktail sound package.", "It bridges the ceremony into the palapa reception.", "Use it for family photos and guest reset."],
    open: ["Confirm tasting setup.", "Confirm exact photo list."],
  },
  "sat-mariachi": {
    mood: "The paid-early win: a free mariachi burst while dinner energy rises.",
    details: ["Promotion secured through the deposit.", "Great during dinner transition.", "Keep it in the timeline even at zero cost so it does not get forgotten."],
    open: ["Confirm repertoire and exact set length.", "Confirm placement in the palapa / reception space."],
  },
  "sat-dance": {
    mood: "The party: first dance, family moments, and then late-night Blue Venado beach energy.",
    details: ["Music notes are stored here.", "Extra reception hours scale from this step.", "Current songs: Baby I'm Yours, Come Back And Stay, Bad Bunny TBD."],
    open: ["Lock opening song.", "Decide parent/sibling/great-grandparent dance flow.", "Confirm DJ extension policy."],
  },
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      controls: { ...defaultControls, ...(saved?.controls || {}) },
      disabledIds: saved?.disabledIds || [],
      removedIds: saved?.removedIds || [],
      customCosts: saved?.customCosts || [],
      timelineSteps: normalizeTimelineSteps(saved?.timelineSteps),
    };
  } catch {
    return {
      controls: { ...defaultControls },
      disabledIds: [],
      removedIds: [],
      customCosts: [],
      timelineSteps: cloneDefaults(defaultTimelineSteps),
    };
  }
}

function cloneDefaults(items) {
  return JSON.parse(JSON.stringify(items));
}

function normalizeTimelineSteps(savedSteps) {
  if (!Array.isArray(savedSteps) || savedSteps.length === 0) {
    return cloneDefaults(defaultTimelineSteps);
  }
  return savedSteps.map((step) => ({
    id: step.id || timelineId(),
    day: step.day || "Saturday, 1 May",
    time: step.time || "",
    title: step.title || "Untitled step",
    location: step.location || "",
    notes: step.notes || "",
    type: step.type || "fixed",
    amount: number(step.amount),
    costGroup: step.costGroup || "external",
    enabled: step.enabled !== false,
  }));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(Math.round(value || 0));
}

function usd(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.round(value || 0));
}

function number(value) {
  return Number.parseFloat(value) || 0;
}

function guestCount() {
  return Math.max(1, Math.round(number(state.controls.guestCount)));
}

function allCosts() {
  return [...defaultCosts, ...state.customCosts].filter((cost) => !state.removedIds.includes(cost.id));
}

function isEnabled(cost) {
  return !state.disabledIds.includes(cost.id);
}

function customId() {
  return `custom-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function timelineId() {
  return `timeline-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function packageBase() {
  const rate = quote.packages[state.controls.packageOption] || quote.packages.Gold;
  return rate * quote.baseGuests;
}

function extraGuestBeforeTax() {
  return Math.max(0, guestCount() - quote.baseGuests) * quote.extraGuestBeforeIva;
}

function costAmount(cost) {
  if (!cost) return 0;
  const guests = guestCount();
  const friday = Math.max(0, Math.round(number(state.controls.fridayGuests)));
  const cenote = Math.max(0, Math.round(number(state.controls.cenoteGuests)));
  const fx = number(state.controls.fxRate);
  const extraHours = Math.max(0, number(state.controls.extraHours));
  const amount = number(cost.amount);

  if (cost.type === "perGuest") return amount * guests;
  if (cost.type === "perExtraGuest") return amount * Math.max(0, guests - quote.baseGuests);
  if (cost.type === "perFridayGuest") return amount * friday;
  if (cost.type === "perCenoteGuest") return amount * cenote;
  if (cost.type === "extraHours") return amount * extraHours;
  if (cost.type === "transport") return amount + Math.max(0, guests - quote.baseGuests) * 100;
  if (cost.type === "cenote") return amount * fx + Math.max(0, cenote - 30) * 100;
  return amount;
}

function timelineStepAmount(step) {
  if (!step || step.enabled === false) return 0;
  const guests = guestCount();
  const friday = Math.max(0, Math.round(number(state.controls.fridayGuests)));
  const cenote = Math.max(0, Math.round(number(state.controls.cenoteGuests)));
  const fx = number(state.controls.fxRate);
  const extraHours = Math.max(0, number(state.controls.extraHours));
  const amount = number(step.amount);

  if (step.type === "perGuest") return amount * guests;
  if (step.type === "perExtraGuest") return amount * Math.max(0, guests - quote.baseGuests);
  if (step.type === "perFridayGuest") return amount * friday;
  if (step.type === "perCenoteGuest") return amount * cenote;
  if (step.type === "extraHours") return amount * extraHours;
  if (step.type === "cenote") return amount * fx + Math.max(0, cenote - 30) * 100;
  return amount;
}

function timelineFormulaLabel(step) {
  if (step.type === "perGuest") return `${currency(step.amount)} x guests`;
  if (step.type === "perExtraGuest") return `${currency(step.amount)} x guests above 100`;
  if (step.type === "perFridayGuest") return `${currency(step.amount)} x Friday guests`;
  if (step.type === "perCenoteGuest") return `${currency(step.amount)} x cenote guests`;
  if (step.type === "extraHours") return `${currency(step.amount)} x extra hours`;
  if (step.type === "cenote") return `${usd(step.amount)} x FX + cenote extras`;
  return "Fixed";
}

function timelineTotals() {
  return state.timelineSteps.reduce(
    (totals, step) => {
      const amount = timelineStepAmount(step);
      if (step.costGroup === "venue") {
        totals.venue += amount;
      } else {
        totals.external += amount;
      }
      return totals;
    },
    { venue: 0, external: 0 },
  );
}

function activeCostById(id) {
  const cost = allCosts().find((item) => item.id === id);
  return cost && isEnabled(cost) ? costAmount(cost) : 0;
}

function formulaLabel(cost) {
  if (cost.type === "perGuest") return `${currency(cost.amount)} x guests`;
  if (cost.type === "perExtraGuest") return `${currency(cost.amount)} x guests above 100`;
  if (cost.type === "perFridayGuest") return `${currency(cost.amount)} x Friday guests`;
  if (cost.type === "perCenoteGuest") return `${currency(cost.amount)} x cenote guests`;
  if (cost.type === "extraHours") return `${currency(cost.amount)} x extra hours`;
  if (cost.type === "transport") return `${currency(cost.amount)} + extra guest buffer`;
  if (cost.type === "cenote") return `${usd(cost.amount)} x FX + extras`;
  return "Fixed";
}

function compute() {
  const enabledCosts = allCosts().filter(isEnabled);
  const stepTotals = timelineTotals();
  const venueExtras = enabledCosts
    .filter((cost) => cost.category === "Venue")
    .reduce((sum, cost) => sum + costAmount(cost), 0) + stepTotals.venue;
  const external = enabledCosts
    .filter((cost) => cost.category !== "Venue")
    .reduce((sum, cost) => sum + costAmount(cost), 0) + stepTotals.external;

  const base = packageBase();
  const extraGuest = extraGuestBeforeTax();
  const venueSubtotalBeforeTax = base + extraGuest + venueExtras;
  const service = base * quote.serviceRate;
  const iva = venueSubtotalBeforeTax * quote.ivaRate;
  const venueTotal = venueSubtotalBeforeTax + service + iva;
  const subtotal = venueTotal + external;
  const contingency = subtotal * (number(state.controls.contingency) / 100);
  const grandTotal = subtotal + contingency;
  const deposit = number(state.controls.depositUsd) * number(state.controls.fxRate);

  return {
    base,
    extraGuest,
    timelineVenue: stepTotals.venue,
    timelineExternal: stepTotals.external,
    venueExtras,
    venueSubtotalBeforeTax,
    service,
    iva,
    venueTotal,
    external,
    subtotal,
    contingency,
    grandTotal,
    deposit,
    remaining: Math.max(0, grandTotal - deposit),
    perGuest: grandTotal / guestCount(),
    headroom: number(state.controls.budgetCap) - grandTotal,
  };
}

function syncControls() {
  Object.entries(controls).forEach(([key, input]) => {
    input.value = state.controls[key];
  });
}

function bindControls() {
  Object.entries(controls).forEach(([key, input]) => {
    input.addEventListener("input", () => {
      const value = input.tagName === "SELECT" ? input.value : number(input.value);
      state.controls[key] = key === "packageOption" ? value : value;
      saveState();
      render();
    });
  });
}

function renderSummary(totals) {
  document.querySelector("#grandTotal").textContent = currency(totals.grandTotal);
  document.querySelector("#remainingTotal").textContent = currency(totals.remaining);
  document.querySelector("#perGuest").textContent = currency(totals.perGuest);
  document.querySelector("#budgetHeadroom").textContent = currency(totals.headroom);

  const capCard = document.querySelector("#capCard");
  capCard.classList.toggle("positive", totals.headroom >= 0);
  capCard.classList.toggle("negative", totals.headroom < 0);
}

function renderRows() {
  rowsEl.replaceChildren();
  allCosts().forEach((cost) => {
    const row = document.createElement("tr");
    row.className = isEnabled(cost) ? "" : "disabled";

    const useCell = document.createElement("td");
    useCell.className = "use-cell";
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = isEnabled(cost);
    check.setAttribute("aria-label", `Use ${cost.name}`);
    check.addEventListener("change", () => {
      state.disabledIds = check.checked
        ? state.disabledIds.filter((id) => id !== cost.id)
        : [...new Set([...state.disabledIds, cost.id])];
      saveState();
      render();
    });
    useCell.append(check);

    const nameCell = document.createElement("td");
    nameCell.innerHTML = `<span class="cost-name">${escapeHtml(cost.name)}</span><span class="cost-note">${escapeHtml(cost.note || "")}</span>`;

    const categoryCell = document.createElement("td");
    categoryCell.innerHTML = `<span class="category-pill">${escapeHtml(cost.category || "Other")}</span>`;

    const formulaCell = document.createElement("td");
    formulaCell.textContent = formulaLabel(cost);

    const amountCell = document.createElement("td");
    amountCell.className = "amount-cell";
    amountCell.textContent = currency(isEnabled(cost) ? costAmount(cost) : 0);

    const actionCell = document.createElement("td");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.setAttribute("aria-label", `Remove ${cost.name}`);
    remove.textContent = "x";
    remove.addEventListener("click", () => {
      state.removedIds = [...new Set([...state.removedIds, cost.id])];
      state.disabledIds = state.disabledIds.filter((id) => id !== cost.id);
      if (cost.id.startsWith("custom-")) {
        state.customCosts = state.customCosts.filter((item) => item.id !== cost.id);
      }
      saveState();
      render();
    });
    actionCell.append(remove);

    row.append(useCell, nameCell, categoryCell, formulaCell, amountCell, actionCell);
    rowsEl.append(row);
  });
}

function renderBreakdown(totals) {
  const rows = [
    ["Base package", currency(totals.base)],
    ["Extra guests before IVA", currency(totals.extraGuest)],
    ["Venue add-ons", currency(totals.venueExtras)],
    ["Timeline venue add-ons", currency(totals.timelineVenue)],
    ["Service 15%", currency(totals.service)],
    ["IVA 16%", currency(totals.iva)],
    ["Venue total", currency(totals.venueTotal)],
    ["Timeline external costs", currency(totals.timelineExternal)],
    ["External + general costs", currency(totals.external)],
    ["Contingency", currency(totals.contingency)],
    ["Deposit credit", currency(totals.deposit)],
  ];

  breakdownEl.replaceChildren();
  rows.forEach(([label, value]) => {
    const wrap = document.createElement("div");
    wrap.innerHTML = `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>`;
    breakdownEl.append(wrap);
  });
}

function timelineItems(totals) {
  return state.timelineSteps.map((step) => ({
    id: step.id,
    date: [step.day, step.time].filter(Boolean).join(" · "),
    title: step.title,
    text: [step.location, step.notes].filter(Boolean).join(" - "),
    value: currency(timelineStepAmount(step)),
    enabled: step.enabled,
  }));
}

function renderTimeline(totals) {
  document.querySelector("#timelinePeople").textContent = `${guestCount()} people`;
  document.querySelector("#timelineRemaining").textContent = `${currency(totals.remaining)} remaining`;

  timelineTrack.replaceChildren();
  timelineItems(totals).forEach((item, index) => {
    const step = document.createElement("article");
    step.className = item.enabled === false ? "timeline-step disabled" : "timeline-step";
    step.innerHTML = `
      <div class="timeline-dot">${index + 1}</div>
      <button class="timeline-card timeline-card-button" type="button" data-open-event="${escapeHtml(item.id)}">
        <time>${escapeHtml(item.date)}</time>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.text)}</p>
        <span class="timeline-money">${escapeHtml(item.value)}</span>
      </button>
    `;
    step.querySelector("[data-open-event]").addEventListener("click", () => {
      openEvent(item.id);
    });
    timelineTrack.append(step);
  });
}

function renderTimelineEditor() {
  timelineEditor.replaceChildren();
  state.timelineSteps.forEach((step, index) => {
    const row = document.createElement("article");
    row.className = step.enabled === false ? "timeline-edit-row disabled" : "timeline-edit-row";
    row.dataset.id = step.id;
    row.innerHTML = `
      <label class="timeline-use">
        <span>Use</span>
        <input data-field="enabled" type="checkbox" ${step.enabled === false ? "" : "checked"} aria-label="Use ${escapeHtml(step.title)}" />
      </label>
      <label>
        <span>Day</span>
        <input data-field="day" value="${escapeHtml(step.day)}" />
      </label>
      <label>
        <span>Time</span>
        <input data-field="time" value="${escapeHtml(step.time)}" />
      </label>
      <label class="timeline-title-input">
        <span>Step</span>
        <input data-field="title" value="${escapeHtml(step.title)}" />
      </label>
      <label>
        <span>Location</span>
        <input data-field="location" value="${escapeHtml(step.location)}" />
      </label>
      <label>
        <span>Cost</span>
        <input data-field="amount" type="number" min="0" step="100" value="${escapeHtml(step.amount)}" />
      </label>
      <label>
        <span>Scale</span>
        <select data-field="type">
          ${timelineTypeOptions(step.type)}
        </select>
      </label>
      <label>
        <span>Cost group</span>
        <select data-field="costGroup">
          <option value="external" ${step.costGroup === "external" ? "selected" : ""}>External/weekend</option>
          <option value="venue" ${step.costGroup === "venue" ? "selected" : ""}>Venue add-on</option>
        </select>
      </label>
      <label class="timeline-notes-input">
        <span>Notes</span>
        <textarea data-field="notes" rows="2">${escapeHtml(step.notes)}</textarea>
      </label>
      <div class="timeline-row-total">
        <span>${escapeHtml(timelineFormulaLabel(step))}</span>
        <strong>${currency(timelineStepAmount(step))}</strong>
      </div>
      <button class="remove-button" data-remove-step type="button" aria-label="Remove ${escapeHtml(step.title)}">x</button>
    `;

    row.querySelectorAll("[data-field]").forEach((field) => {
      const liveField = field.type === "number" || field.type === "checkbox" || field.tagName === "SELECT";
      field.addEventListener("input", () => {
        updateTimelineStep(index, field, liveField);
      });
      field.addEventListener("change", () => {
        updateTimelineStep(index, field, true);
      });
    });
    row.querySelector("[data-remove-step]").addEventListener("click", () => {
      state.timelineSteps.splice(index, 1);
      saveState();
      render();
    });
    timelineEditor.append(row);
  });
}

function timelineTypeOptions(selected) {
  const options = [
    ["fixed", "Fixed cost"],
    ["perGuest", "Per guest"],
    ["perExtraGuest", "Per guest above 100"],
    ["perFridayGuest", "Per Friday guest"],
    ["perCenoteGuest", "Per cenote guest"],
    ["cenote", "Cenote ritual USD + extras"],
    ["extraHours", "Extra reception hours"],
  ];
  return options
    .map(([value, label]) => `<option value="${value}" ${selected === value ? "selected" : ""}>${label}</option>`)
    .join("");
}

function updateTimelineStep(index, field, shouldRender) {
  const step = state.timelineSteps[index];
  if (!step) return;
  const key = field.dataset.field;
  if (key === "enabled") {
    step.enabled = field.checked;
  } else if (key === "amount") {
    step.amount = number(field.value);
  } else {
    step[key] = field.value;
  }
  saveState();
  if (shouldRender) render();
}

function currentEventId() {
  const hash = window.location.hash.replace(/^#/, "");
  const params = new URLSearchParams(hash);
  return params.get("event");
}

function findStepIndex(id) {
  return state.timelineSteps.findIndex((step) => step.id === id);
}

function openEvent(id) {
  window.location.hash = `event=${encodeURIComponent(id)}`;
  renderRoute(true);
}

function closeEvent() {
  history.pushState("", document.title, window.location.pathname);
  renderRoute(true);
}

function renderRoute(shouldScroll) {
  const id = currentEventId();
  const index = findStepIndex(id);
  if (index >= 0) {
    budgetHome.hidden = true;
    eventDetail.hidden = false;
    renderEventDetail(state.timelineSteps[index], index);
    if (shouldScroll) window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  eventDetail.hidden = true;
  budgetHome.hidden = false;
  if (shouldScroll) window.scrollTo({ top: 0, behavior: "smooth" });
}

function detailForStep(step) {
  const generic = {
    mood: eventMood(step),
    details: [
      "Use this page to shape what guests see, where they go, and what this moment costs.",
      "The cost field below feeds the main budget total immediately.",
      "Add practical notes here while the plan is still moving.",
    ],
    open: ["Confirm final owner.", "Confirm exact timing and vendor dependencies."],
  };
  return { ...generic, ...(detailCopy[step.id] || {}) };
}

function eventMood(step) {
  if (/cozumel|boat|ferry|return/i.test(`${step.title} ${step.location}`)) return "A travel-and-water moment that helps guests meet before the wedding day.";
  if (/cenote|maya|ritual/i.test(`${step.title} ${step.location}`)) return "An intimate ceremonial moment before the larger Blue Venado reception.";
  if (/dance|mariachi|dinner|starter|dessert|cocktail|blue venado|main course/i.test(`${step.title} ${step.location}`)) return "A warm Blue Venado reception moment shaped by sea air, palapa light, food, and music.";
  if (/photo|video|make-up|preparation/i.test(step.title)) return "A behind-the-scenes window to make the rest of the day feel composed.";
  return "A planned moment in the wedding weekend with its own logistics, mood, and cost.";
}

function detailImagesForStep(step) {
  const text = `${step.id} ${step.title} ${step.location}`.toLowerCase();
  if (text.includes("cozumel") || text.includes("ferry") || text.includes("return")) {
    return [eventImages.travel, eventImages.beach, eventImages.proposal];
  }
  if (text.includes("cenote") || text.includes("maya") || text.includes("ritual") || text.includes("altar")) {
    return [eventImages.jungle, eventImages.ceremony, eventImages.couple];
  }
  if (text.includes("prep") || text.includes("make") || text.includes("photo") || text.includes("video")) {
    return [eventImages.couple, eventImages.beach, eventImages.ceremony];
  }
  if (text.includes("blue venado") || text.includes("dance") || text.includes("mariachi") || text.includes("dessert") || text.includes("starter") || text.includes("main")) {
    return [eventImages.reception, eventImages.beach, eventImages.ceremony];
  }
  return [eventImages.beach, eventImages.ceremony, eventImages.reception];
}

function renderEventDetail(step, index) {
  const detail = detailForStep(step);
  const totals = compute();
  const images = detailImagesForStep(step);
  eventDetail.innerHTML = `
    <button class="back-button" type="button" data-back-to-budget>Back to timeline</button>
    <section class="event-hero-detail">
      <img src="${escapeHtml(images[0])}" alt="${escapeHtml(step.title)} visual reference" />
      <div class="event-hero-copy">
        <span>${escapeHtml(step.day)} · ${escapeHtml(step.time || "Time TBD")}</span>
        <h1>${escapeHtml(step.title)}</h1>
        <p>${escapeHtml(detail.mood)}</p>
      </div>
    </section>
    <section class="event-detail-grid">
      <div class="event-gallery">
        ${images.map((src, photoIndex) => `<img src="${escapeHtml(src)}" alt="${escapeHtml(step.title)} reference ${photoIndex + 1}" />`).join("")}
      </div>
      <aside class="event-facts">
        <div><span>Location</span><strong>${escapeHtml(step.location || "TBD")}</strong></div>
        <div><span>Assigned cost</span><strong>${currency(timelineStepAmount(step))}</strong></div>
        <div><span>Scale</span><strong>${escapeHtml(timelineFormulaLabel(step))}</strong></div>
        <div><span>Budget impact</span><strong>${currency(totals.grandTotal)} total</strong></div>
      </aside>
    </section>
    <section class="event-workspace">
      <article>
        <h2>How it will be</h2>
        <ul>${detail.details.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </article>
      <article>
        <h2>Open questions</h2>
        <ul>${detail.open.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </article>
      <article class="event-edit-panel">
        <h2>Edit this step</h2>
        <div class="event-edit-grid">
          <label><span>Use</span><input data-detail-field="enabled" type="checkbox" ${step.enabled === false ? "" : "checked"} /></label>
          <label><span>Day</span><input data-detail-field="day" value="${escapeHtml(step.day)}" /></label>
          <label><span>Time</span><input data-detail-field="time" value="${escapeHtml(step.time)}" /></label>
          <label><span>Title</span><input data-detail-field="title" value="${escapeHtml(step.title)}" /></label>
          <label><span>Location</span><input data-detail-field="location" value="${escapeHtml(step.location)}" /></label>
          <label><span>Cost</span><input data-detail-field="amount" type="number" min="0" step="100" value="${escapeHtml(step.amount)}" /></label>
          <label><span>Scale</span><select data-detail-field="type">${timelineTypeOptions(step.type)}</select></label>
          <label><span>Cost group</span><select data-detail-field="costGroup">
            <option value="external" ${step.costGroup === "external" ? "selected" : ""}>External/weekend</option>
            <option value="venue" ${step.costGroup === "venue" ? "selected" : ""}>Venue add-on</option>
          </select></label>
          <label class="event-notes-field"><span>Notes</span><textarea data-detail-field="notes" rows="4">${escapeHtml(step.notes)}</textarea></label>
        </div>
      </article>
    </section>
  `;

  eventDetail.querySelector("[data-back-to-budget]").addEventListener("click", closeEvent);
  eventDetail.querySelectorAll("img").forEach((image, imageIndex) => {
    const fallbacks = ["assets/beach.png", "assets/invite-photo.png", "assets/xcaret.jpg"];
    image.addEventListener("error", () => {
      image.src = fallbacks[imageIndex % fallbacks.length];
    }, { once: true });
  });
  eventDetail.querySelectorAll("[data-detail-field]").forEach((field) => {
    const liveField = field.type === "number" || field.type === "checkbox" || field.tagName === "SELECT";
    field.addEventListener("input", () => updateDetailStep(index, field, liveField));
    field.addEventListener("change", () => updateDetailStep(index, field, true));
  });
}

function updateDetailStep(index, field, shouldRender) {
  const step = state.timelineSteps[index];
  if (!step) return;
  const key = field.dataset.detailField;
  if (key === "enabled") {
    step.enabled = field.checked;
  } else if (key === "amount") {
    step.amount = number(field.value);
  } else {
    step[key] = field.value;
  }
  saveState();
  if (shouldRender) render();
}

function render() {
  syncControls();
  const totals = compute();
  renderSummary(totals);
  renderRows();
  renderBreakdown(totals);
  renderTimeline(totals);
  renderTimelineEditor();
  renderRoute(false);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

addCostForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(addCostForm);
  const name = String(form.get("name") || "").trim();
  if (!name) return;

  state.customCosts.push({
    id: customId(),
    name,
    category: String(form.get("category") || "Other").trim() || "Other",
    type: String(form.get("scale") || "fixed"),
    amount: number(form.get("amount")),
    note: "Added in this browser.",
  });
  addCostForm.reset();
  saveState();
  render();
});

restoreDefaults.addEventListener("click", () => {
  state.controls = { ...defaultControls };
  state.disabledIds = [];
  state.removedIds = [];
  state.customCosts = [];
  state.timelineSteps = cloneDefaults(defaultTimelineSteps);
  saveState();
  render();
});

addTimelineStep.addEventListener("click", () => {
  state.timelineSteps.push({
    id: timelineId(),
    day: "Saturday, 1 May",
    time: "",
    title: "New timeline step",
    location: "Blue Venado",
    notes: "",
    type: "fixed",
    amount: 0,
    costGroup: "external",
    enabled: true,
  });
  saveState();
  render();
});

window.addEventListener("hashchange", () => renderRoute(true));

bindControls();
document.querySelectorAll(".venue-strip img").forEach((image, index) => {
  const fallbacks = ["assets/beach.png", "assets/invite-photo.png", "assets/xcaret.jpg"];
  image.addEventListener("error", () => {
    image.src = fallbacks[index] || fallbacks[0];
  }, { once: true });
});
render();
