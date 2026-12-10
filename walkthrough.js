const words = ["ངའི་", "གྲོགས་པོ་", "དོན་གྲུབ་", "ཀྱིས་", "ང་", "ལ་", "ཁ་ལག་", "གཅིག་", "སྤྲད་", "སོང་།"];

const phrases = {
  genitive: ["གི་P", 0, 1],
  friend: ["NP", 0, 2, 1],
  name: ["NP", 2, 3, 2],
  agent: ["གིས་P", 0, 4],
  me: ["NP", 4, 5, 4],
  recipient: ["ལ་P", 4, 6],
  food: ["NP", 6, 7, 6],
  portion: ["NP", 6, 8, 6],
};

const grammar = new Map([
  [3, "Agent case marker"],
  [5, "Recipient case marker"],
  [7, "Numeral"],
  [9, "Verbal auxiliary"],
]);

// Nested members are phrase IDs or positions in the original sentence.
const structure = {
  friend: ["genitive", 1],
  agent: ["friend", "name", 3],
  recipient: ["me", 5],
};


const slots = [
  ["Giver", "གིས་P", "agent"],
  ["Recipient", "ལ་P", "recipient"],
  ["Thing given", "NP", "portion"],
];

const steps = [
  { heard: 0, title: "Listen from the beginning", note: "The next word arrives on the tabletop." },
  { heard: 1, active: "genitive", title: "A genitive phrase opens a relation", note: "ངའི་ contains a pronoun and a genitive marker. The marker projects a noun to its right." },
  { heard: 2, active: "friend", title: "Build the noun phrase", note: "གྲོགས་པོ་ supplies the noun kernel. The genitive to its left attaches to it, forming one NP." },
  { heard: 3, active: "name", waiting: ["friend"], title: "A second noun phrase starts", note: "དོན་གྲུབ་ is a proper name with its own noun kernel. The first NP leaves the tabletop and waits above it." },
  { heard: 4, waiting: ["agent"], title: "Close both NPs with ཀྱིས་", note: "The description and the proper name stand in apposition. Retrieve the first NP, combine it with the proper-name NP, and close the pair as one གིས་P. The closed phrase goes above the tabletop." },
  { heard: 5, active: "me", waiting: ["agent"], title: "Start a new noun phrase", note: "ང་ is the kernel of a new NP." },
  { heard: 6, waiting: ["agent", "recipient"], title: "Close the ལ་P", note: "ལ་ closes the NP as a ལ་P. It goes to the waiting area." },
  { heard: 7, active: "food", waiting: ["agent", "recipient"], title: "Start the object phrase", note: "ཁ་ལག་ supplies the kernel of a new NP." },
  { heard: 8, active: "portion", waiting: ["agent", "recipient"], title: "Add the numeral", note: "གཅིག་ modifies the noun inside the same NP." },
  { heard: 9, waiting: ["agent", "recipient", "portion"], filled: [], title: "The verb opens three slots", note: "སྤྲད་ completes the object NP and sends it to the waiting area. Its frame has slots for a giver, a recipient, and a thing given. Fill the slots in the order the phrases appeared." },
  { heard: 9, waiting: ["recipient", "portion"], filled: ["agent"], title: "Attach the giver", note: "The first waiting block is the གིས་P. It fills the giver slot." },
  { heard: 9, waiting: ["portion"], filled: ["agent", "recipient"], title: "Attach the recipient", note: "The next block is the ལ་P. It fills the recipient slot." },
  { heard: 9, filled: ["agent", "recipient", "portion"], title: "Attach the thing given", note: "The last block is the unmarked NP. It fills the ‘thing given’ slot." },
  { heard: 10, filled: ["agent", "recipient", "portion"], title: "Complete the verb phrase", note: "སོང་ stays with སྤྲད་ inside the VP." },
  { heard: 10, saved: true, title: "Keep the completed parse", note: "The complete sentence moves from the tabletop to Parsed sentences." },
];

function element(tag, className, value) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = value;
  return node;
}

function tibetan(value, className = "") {
  const node = element("span", className + " tibetan", value);
  node.lang = "bo";
  return node;
}

function badge(value) {
  return tibetan(value, "badge");
}

function sourceWord(index, sentence = sentences[sentenceIndex]) {
  const { words, grammar, splitGenitive } = sentence;
  const word = tibetan(index === splitGenitive ? "ང" : words[index], grammar.has(index) ? "grammatical" : "");
  word.dataset.wordIndex = index;
  if (index === splitGenitive) {
    const ending = element("span", "grammatical", "འི་");
    ending.title = "Genitive marker";
    word.append(ending);
  }
  if (grammar.has(index)) word.title = grammar.get(index);
  return word;
}

function constituent(type, members) {
  const box = element("div", "constituent", "");
  box.dataset.type = Array.isArray(type) ? type[0] : type;
  const content = element("div", "constituent-members", "");
  content.append(...members);
  if (type) {
    const tags = element("div", "constituent-tags", "");
    tags.append(...[].concat(type).map(badge));
    box.append(tags);
  }
  box.append(content);
  return box;
}

function phrase(id, sentence = sentences[sentenceIndex]) {
  const { phrases, structure } = sentence;
  const [type, start, end, kernel] = phrases[id];
  const members = structure[id] ?? Array.from({ length: end - start }, (_, offset) => start + offset);
  const content = members.map(member => {
    if (typeof member === "string") return phrase(member, sentence);
    if (typeof member === "object") {
      const ending = tibetan(sentence.parts[member.index][member.part], "grammatical");
      ending.dataset.wordIndex = member.index;
      ending.title = member.part === 0 ? "Nominaliser" : "Genitive marker";
      return ending;
    }
    const word = sourceWord(member, sentence);
    if (member === kernel || (Array.isArray(kernel) && kernel.includes(member))) word.classList.add("kernel");
    return word;
  });
  const box = constituent(type, content);
  if (sentence.meanings[id]) box.title = sentence.meanings[id];
  return box;
}

function withMeaning(node, meaning) {
  if (!meaning) return node;
  const item = element("div", "glossed", "");
  item.append(node, element("span", "meaning", meaning));
  return item;
}

function visiblePhrase(id) {
  const item = withMeaning(phrase(id), sentences[sentenceIndex].meanings[id]);
  item.dataset.phrase = id;
  return item;
}

const sentences = [{
  label: "ངའི་གྲོགས་པོ་", words, phrases, structure, steps, grammar, splitGenitive: 0,
  glosses: ["my", "friend", "Döndrup", "agent marker", "me", "to", "food", "one", "gave", "past auxiliary"],
  meanings: {
    genitive: "of me", friend: "my friend", name: "Döndrup", agent: "my friend Döndrup",
    me: "me", recipient: "to me", food: "food", portion: "some food",
  },
  translation: "My friend Döndrup gave me some food.",
}, verse, ...homage];
function separateWaitingSteps(sentence) {
  const steps = [sentence.steps[0]];

  for (const step of sentence.steps.slice(1)) {
    const previous = steps.at(-1);
    const oldWaiting = previous.waiting ?? [];
    const newWaiting = (step.waiting ?? []).filter(id => !oldWaiting.includes(id));
    if (step.heard > previous.heard && newWaiting.length) {
      const active = previous.active ? phrasePositions(previous.active, sentence) : [];
      const frame = previous.frame ?? previous.filled;
      const ready = newWaiting.filter(id => {
        const positions = phrasePositions(id, sentence);
        return positions.every(position => position < previous.heard)
          && (positions.some(position => active.includes(position))
            || (frame && positions.includes(previous.heard - 1)));
      });
      if (ready.length) {
        steps.push({ heard: previous.heard, waiting: [...oldWaiting, ...ready] });
      } else if (!step.active && !step.frame && !step.filled && newWaiting.length === 1) {
        const id = newWaiting[0];
        const positions = new Set(phrasePositions(id, sentence));
        steps.push({
          heard: step.heard,
          active: id,
          waiting: oldWaiting.filter(item =>
            !phrasePositions(item, sentence).some(position => positions.has(position))
          ),
        });
      }
    }
    steps.push(step);
  }

  return steps;
}

for (const sentence of sentences) sentence.steps = separateWaitingSteps(sentence);

let sentenceIndex = 0;
const visitedSteps = new Map();

const sentenceSelect = document.querySelector("#sentence");
const timeline = document.querySelector("#words");
const waiting = document.querySelector("#waiting");
const tabletop = document.querySelector("#tabletop");
const progress = document.querySelector("#progress");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const restart = document.querySelector("#restart");
const end = document.querySelector("#end");
const previousSentence = document.querySelector("#previous-sentence");
const nextSentence = document.querySelector("#next-sentence");

const passages = [];
for (const [index, sentence] of sentences.entries()) {
  const title = sentence.passage ?? sentence.label;
  const previousPassage = passages.at(-1);
  if (sentence.passage && previousPassage?.title === title) {
    previousPassage.indices.push(index);
  } else {
    passages.push({ title, indices: [index] });
  }
}
for (const [index, passage] of passages.entries()) {
  const option = element("option", "", passage.title);
  option.value = index;
  sentenceSelect.append(option);
}
sentenceSelect.addEventListener("change", () => {
  const passage = passages[Number(sentenceSelect.value)];
  if (passage) showSentence(passage.indices[0]);
});

function passageIndex() {
  return passages.findIndex(passage => passage.indices.includes(sentenceIndex));
}

function neighboringSentence(direction) {
  const index = sentenceIndex + direction;
  return passages[passageIndex()].indices.includes(index) ? index : null;
}

function moveSentence(direction) {
  const neighbor = neighboringSentence(direction);
  if (neighbor !== null) showSentence(neighbor);
}

function moveStep(direction) {
  const { steps } = sentences[sentenceIndex];
  const index = current + direction;
  if (index >= 0 && index < steps.length) {
    show(index);
  } else {
    const neighbor = neighboringSentence(direction);
    if (neighbor !== null) {
      showSentence(neighbor, direction < 0 ? sentences[neighbor].steps.length - 1 : 0);
    }
  }
}

let wordButtons = [];

function showSentence(index, step = visitedSteps.get(index) ?? 0) {
  if (index < 0 || index >= sentences.length) return;
  sentenceIndex = index;
  sentenceSelect.value = passageIndex();
  const { words, steps, start = 0, end = words.length } = sentences[index];
  wordButtons = words.slice(start, end).map((_, offset) => {
    const wordIndex = start + offset;
    const button = element("button", "word", "");
    button.type = "button";
    button.append(sourceWord(wordIndex));
    button.addEventListener("click", () => show(steps.findIndex(step => step.heard === wordIndex + 1)));
    return button;
  });
  timeline.replaceChildren(...wordButtons);
  sizeBoard();
  show(step, false);
}

let current = 0;

function arrangeTags(region) {
  const groups = region.querySelectorAll(".constituent:not(.constituent .constituent)");
  for (const group of groups) {
    const tags = Array.from(group.querySelectorAll(".constituent-tags")).reverse();
    const rows = [];

    for (const tag of tags) {
      const { width } = tag.getBoundingClientRect();
      tag.parentElement.style.setProperty("--tag-width", `calc(${Math.ceil(width)}px + .6rem)`);
    }

    for (const tag of tags) {
      const { left, right } = tag.getBoundingClientRect();
      let row = rows.findIndex(tagsInRow =>
        tagsInRow.every(span => right + 3 <= span.left || left >= span.right + 3)
      );
      if (row === -1) row = rows.push([]) - 1;
      rows[row].push({ left, right });
      tag.parentElement.style.setProperty("--tag-row", row);
    }
  }
}

function completedReading(sentence) {
  const reading = element("div", "completed-reading", "");
  const phrases = sentence.completed
    ? sentence.completed.map(id => phrase(id, sentence))
    : [
        ...slots.map(([, , id]) => phrase(id, sentence)),
        constituent("VP", [sourceWord(8, sentence), sourceWord(9, sentence)]),
      ];

  const sentenceBox = element("div", "sentence-box", "");
  sentenceBox.append(badge("Sentence"), ...phrases);
  reading.append(sentenceBox, element("p", "meaning", sentence.translation));
  if (sentence.analysisNote) reading.append(element("p", "meaning", sentence.analysisNote));
  return reading;
}

function renderFrame(slots, filled, verbIndex, form, proposed) {
  const view = element("div", "", "");
  const frame = element("div", "frame", "");
  if (form) {
    const notation = tibetan(form, "frame-notation");
    notation.title = proposed ? "Proposed verb frame for this reading" : "Verb frame from Tree Structure Presentation";
    if (proposed) view.append(element("span", "frame-source", "Proposed frame"));
    view.append(notation);
  }
  for (const [label, type, id] of slots) {
    const attached = id && filled.includes(id);
    const slot = element("div", attached ? "slot filled" : "slot", "");
    slot.append(element("h3", "", label));
    slot.append(attached ? visiblePhrase(id) : badge(type));
    if (!id) slot.append(element("span", "unstated", "Unstated"));
    frame.append(slot);
  }
  frame.append(withMeaning(constituent("VP", [sourceWord(verbIndex)]), sentences[sentenceIndex].glosses[verbIndex]));
  view.append(frame);
  return view;
}

function renderBoard(step, sentence, waitingArea, tabletopArea) {
  waitingArea.replaceChildren(...(step.waiting?.length
    ? step.waiting.map(visiblePhrase)
    : [element("p", "empty", "No phrases waiting.")]));

  if (step.frame) {
    tabletopArea.replaceChildren(renderFrame(step.frame.slots, step.frame.filled, step.heard - 1, step.frame.form, step.frame.proposed));
  } else if (step.saved || step.complete || (!sentence.end && step.heard === sentence.words.length)) {
    tabletopArea.replaceChildren(completedReading(sentence));
  } else if (step.filled) {
    tabletopArea.replaceChildren(renderFrame(slots, step.filled, 8));
  } else {
    tabletopArea.replaceChildren(step.active
      ? visiblePhrase(step.active)
      : element("p", "empty", "Waiting for the next word."));
  }

  arrangeTags(waitingArea);
  arrangeTags(tabletopArea);
}

function sizeBoard() {
  const board = tabletop.closest(".board");
  const width = board.getBoundingClientRect().width;
  if (width <= 0) return;

  const probe = element("div", "board measure-board", "");
  probe.style.width = `${width}px`;
  probe.setAttribute("aria-hidden", "true");
  const waitingSection = element("section", "waiting", "");
  const tabletopSection = element("section", "tabletop", "");
  const waitingArea = element("div", waiting.className, "");
  const tabletopArea = element("div", tabletop.className, "");
  waitingSection.append(waitingArea);
  tabletopSection.append(tabletopArea);
  probe.append(waitingSection, tabletopSection);
  board.after(probe);

  const sentence = sentences[sentenceIndex];
  let waitingHeight = 0;
  let tabletopHeight = 0;
  try {
    for (const step of sentence.steps) {
      renderBoard(step, sentence, waitingArea, tabletopArea);
      waitingHeight = Math.max(waitingHeight, waitingArea.getBoundingClientRect().height);
      tabletopHeight = Math.max(tabletopHeight, tabletopArea.getBoundingClientRect().height);
    }
  } finally {
    probe.remove();
  }
  waiting.style.minHeight = `${Math.ceil(waitingHeight)}px`;
  tabletop.style.minHeight = `${Math.ceil(tabletopHeight)}px`;
}

let transfers = [];

function stopTransfers() {
  for (const transfer of transfers) transfer.cancel();
  transfers = [];
}

function phrasePositions(id, sentence) {
  const members = sentence.structure[id];
  if (!members) {
    const [, start, end] = sentence.phrases[id];
    return Array.from({ length: end - start }, (_, offset) => start + offset);
  }
  return members.flatMap(member => {
    if (typeof member === "string") return phrasePositions(member, sentence);
    return [typeof member === "number" ? member : member.index];
  });
}

function captureTransfers(previousStep, nextStep, sentence) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return [];
  const filled = nextStep.frame?.filled ?? nextStep.filled ?? [];
  const wasFilled = previousStep.frame?.filled ?? previousStep.filled ?? [];
  const moves = Array.from(waiting.children)
    .filter(node => filled.includes(node.dataset.phrase) && !wasFilled.includes(node.dataset.phrase))
    .map(node => ({
      id: node.dataset.phrase,
      from: node.getBoundingClientRect(),
      copy: node.cloneNode(true),
      toWaiting: false,
    }));

  const oldWaiting = previousStep.waiting ?? [];
  const newWaiting = (nextStep.waiting ?? []).filter(id => !oldWaiting.includes(id));
  if (!newWaiting.length) return moves;

  const sources = Array.from(tabletop.querySelectorAll("[data-phrase]")).map(node => ({
    node, positions: phrasePositions(node.dataset.phrase, sentence),
  }));
  const verb = tabletop.querySelector('.frame > [data-type="VP"], .frame > .glossed > [data-type="VP"]');
  if (verb) sources.push({ node: verb, positions: [previousStep.heard - 1] });

  for (const id of newWaiting) {
    const positions = new Set(phrasePositions(id, sentence));
    const source = sources.find(item => item.node.dataset.phrase === id)
      ?? sources.find(item => item.positions.some(position => positions.has(position)));
    if (source) moves.push({ id, from: source.node.getBoundingClientRect(), toWaiting: true });
  }
  return moves;
}

function playTransfers(moves) {
  if (!moves.length) return;
  const destinations = Array.from(tabletop.querySelectorAll(".slot.filled > [data-phrase]"));
  for (const { id, from, copy, toWaiting } of moves) {
    const targets = toWaiting ? Array.from(waiting.children) : destinations;
    const destination = targets.find(node => node.dataset.phrase === id);
    if (!destination || !from.width || !from.height) continue;

    const flyer = copy ?? destination.cloneNode(true);
    if (typeof flyer.animate !== "function") continue;
    const to = destination.getBoundingClientRect();
    flyer.classList.add("phrase-in-flight");
    flyer.setAttribute("aria-hidden", "true");
    Object.assign(flyer.style, {
      left: `${from.left}px`, top: `${from.top}px`, width: `${toWaiting ? to.width : from.width}px`,
    });
    document.body.append(flyer);
    destination.style.visibility = "hidden";

    const animation = flyer.animate([
      { transform: "translate(0, 0)" },
      { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px)` },
    ], { duration: 420, easing: "cubic-bezier(.25,.65,.3,1)" });
    const restore = () => {
      flyer.remove();
      destination.style.visibility = "";
    };
    animation.onfinish = restore;
    transfers.push({ cancel() { animation.cancel(); restore(); } });
  }
}

function playIncomingWord(source, index) {
  const token = source.firstElementChild;
  if (!token) return;
  const flyer = token.cloneNode(true);
  if (typeof flyer.animate !== "function") return;

  const targets = Array.from(tabletop.querySelectorAll(`[data-word-index="${index}"]`));
  const from = source.getBoundingClientRect();
  const to = (targets[0] ?? tabletop).getBoundingClientRect();
  if (!from.width || !from.height) return;

  flyer.classList.add("word-in-flight");
  flyer.setAttribute("aria-hidden", "true");
  Object.assign(flyer.style, { left: `${from.left}px`, top: `${from.top}px` });
  document.body.append(flyer);

  const dx = to.left - from.left;
  const dy = to.top - from.top;
  for (const target of targets) target.style.visibility = "hidden";
  const animation = flyer.animate([
    { transform: "translateY(-.15rem) scale(.86)", opacity: .4 },
    { transform: `translate(${dx}px, ${dy + 4}px) scale(1.05)`, opacity: 1, offset: .82 },
    { transform: `translate(${dx}px, ${dy}px) scale(1)`, opacity: 1 },
  ], { duration: 300, easing: "ease-out" });
  const restore = () => {
    flyer.remove();
    for (const target of targets) target.style.visibility = "";
  };
  animation.onfinish = restore;
  transfers.push({ cancel() { animation.cancel(); restore(); } });
}

function show(index, animate = true) {
  const sentence = sentences[sentenceIndex];
  const { steps, start = 0 } = sentence;
  const nextIndex = Math.max(0, Math.min(steps.length - 1, index));
  stopTransfers();
  const forward = animate && nextIndex === current + 1;
  const moves = forward ? captureTransfers(steps[current], steps[nextIndex], sentence) : [];
  const arriving = forward && steps[nextIndex].heard > steps[current].heard
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  current = nextIndex;
  const step = steps[current];
  visitedSteps.set(sentenceIndex, current);

  wordButtons.forEach((button, offset) => {
    const wordIndex = start + offset;
    const active = wordIndex === step.heard - 1;
    button.classList.toggle("heard", wordIndex < step.heard);
    button.classList.toggle("current", active);
    if (active) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });

  const passage = passages[passageIndex()];
  const stepBadge = step.saved ? "Complete" : current === 0 ? "Ready" : `Step ${current} of ${steps.length - 1}`;
  progress.textContent = passage.indices.length > 1
    ? `Sentence ${passage.indices.indexOf(sentenceIndex) + 1} of ${passage.indices.length} · ${stepBadge}`
    : stepBadge;
  renderBoard(step, sentence, waiting, tabletop);
  playTransfers(moves);
  if (arriving) {
    const index = step.heard - 1;
    playIncomingWord(wordButtons[index - start], index);
  }

  previousSentence.disabled = neighboringSentence(-1) === null;
  nextSentence.disabled = neighboringSentence(1) === null;
  previous.disabled = current === 0 && neighboringSentence(-1) === null;
  restart.disabled = current === 0;
  next.disabled = current === steps.length - 1 && neighboringSentence(1) === null;
  end.disabled = current === steps.length - 1;
}

previousSentence.addEventListener("click", () => moveSentence(-1));
nextSentence.addEventListener("click", () => moveSentence(1));
previous.addEventListener("click", () => moveStep(-1));
next.addEventListener("click", () => moveStep(1));
restart.addEventListener("click", () => show(0));
end.addEventListener("click", () => show(sentences[sentenceIndex].steps.length - 1));
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (!event.shiftKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
    event.preventDefault();
    moveSentence(event.key === "ArrowUp" ? -1 : 1);
    return;
  }
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

  event.preventDefault();
  const backward = event.key === "ArrowLeft";
  if (event.shiftKey) {
    show(backward ? 0 : sentences[sentenceIndex].steps.length - 1);
  } else {
    moveStep(backward ? -1 : 1);
  }
});

function refreshLayout() {
  stopTransfers();
  sizeBoard();
  for (const region of [waiting, tabletop]) arrangeTags(region);
}

window.addEventListener("resize", refreshLayout);
document.fonts?.ready.then(refreshLayout);

showSentence(0);
