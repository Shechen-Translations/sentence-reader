// The verse as supplied, with line breaks retained separately from the token text.
const homage = (() => {
  const words = [
    "སྟོན་ཟླ་", "རྒྱས་", "པའི་", "དཔལ་", "ལས་", "ལྷག་པར་", "མཛེས། །",
    "ཚངས་དབྱངས་", "སྙན་", "པའི་", "གདངས་", "ཀྱང་", "ཟིལ་", "གྱིས་", "གནོན། །",
    "ཟབ་", "ཡངས་", "རྒྱ་མཚོ", "འི་", "འཇིང་", "ལྟར་", "དཔག་", "དཀའ་", "བ།",
    "དབྱངས་ཅན་ལྷ་མོ", "འི་", "སྐུ་", "གསུང་", "ཐུགས་", "ལ་", "འདུད། །",
  ];
  const glosses = [
    "autumn moon", "be full", "nominaliser + genitive", "splendor", "than", "surpassingly", "be beautiful",
    "Brahmā’s voice", "be melodious", "nominaliser + genitive", "tone", "even", "splendor", "by", "outshine",
    "deep", "vast", "ocean", "of", "depth", "like", "fathom", "be difficult", "nominaliser",
    "Goddess Sarasvatī", "of", "body", "speech", "mind", "to", "bow",
  ];
  const grammar = new Map([
    [2, "Nominaliser and genitive"], [4, "Comparison marker"], [5, "Adverb"], [9, "Nominaliser and genitive"],
    [11, "Focus particle"], [13, "Instrumental marker"], [18, "Genitive"], [20, "Similative marker"],
    [23, "Nominaliser"], [25, "Genitive"], [29, "Target marker"],
  ]);
  const parts = {
    2: ["པ", "འི་"],
    9: ["པ", "འི་"],
  };
  const phrases = {}, structure = {}, meanings = {};
  function box(id, type, members, meaning, kernel) {
    phrases[id] = [type, undefined, undefined, kernel];
    structure[id] = members;
    meanings[id] = meaning;
  }

  box("moon", "NP", [0], "autumn moon", 0);
  box("full", "Clause", ["moon", 1], "the autumn moon is full");
  box("fullNP", "NP", ["full", { index: 2, part: 0 }], "the full autumn moon");
  box("fullGen", "གི་P", ["fullNP", { index: 2, part: 1 }], "of the full autumn moon");
  box("splendor", "NP", ["fullGen", 3], "the splendor of the full autumn moon", 3);
  box("standard", "ལས་P", ["splendor", 4], "than the splendor of the full autumn moon");
  box("exceed", "Adverb", [5], "surpassingly");
  box("beautiful", "VP", [6], "be beautiful");

  box("brahma", "NP", [7], "Brahmā’s voice", 7);
  box("melodious", "Clause", ["brahma", 8], "Brahmā’s voice is melodious");
  box("melodyNP", "NP", ["melodious", { index: 9, part: 0 }], "Brahmā’s melodious voice");
  box("melodyGen", "གི་P", ["melodyNP", { index: 9, part: 1 }], "of Brahmā’s melodious voice");
  box("tone", "NP", ["melodyGen", 10], "the tone of Brahmā’s melodious voice", 10);
  box("evenTone", "NP", ["melodyGen", 10, 11], "even the tone of Brahmā’s melodious voice", 10);
  box("brilliance", "NP", [12], "splendor", 12);
  box("means", "གྱིས་P", ["brilliance", 13], "by its splendor");
  box("outshine", "VP", [14], "outshine");

  box("deep", "Modifier", [15], "deep");
  box("deepVast", "Modifiers", [15, 16], "deep and vast");
  box("ocean", "NP", [15, 16, 17], "the deep, vast ocean", 17);
  box("seaGen", "གི་P", ["ocean", 18], "of the deep, vast ocean");
  box("depth", "NP", ["seaGen", 19], "the depths of the deep, vast ocean", 19);
  box("simile", "ལྟར་P", ["depth", 20], "like the depths of the deep, vast ocean");
  box("measure", "VP", [21], "to fathom");
  box("hard", "Clause", ["simile", "measure", 22], "hard to fathom, like the depths of the deep, vast ocean");
  box("mindLine", "NP", ["hard", 23], "hard to fathom, like the depths of the deep, vast ocean");

  box("goddess", "NP", [24], "Goddess Sarasvatī", 24);
  box("owner", "གི་P", ["goddess", 25], "of Goddess Sarasvatī");
  box("body", "NP", ["owner", 26], "the body of Goddess Sarasvatī", 26);
  box("bodySpeech", "NP", ["owner", 26, 27], "the body and speech of Goddess Sarasvatī", [26, 27]);
  box("three", "NP", ["owner", 26, 27, 28], "the body, speech, and mind of Goddess Sarasvatī", [26, 27, 28]);
  box("target", "ལ་P", ["three", 29], "to the body, speech, and mind of Goddess Sarasvatī");
  box("bow", "VP", [30], "I bow");

  const steps = [{ heard: 0 }];
  function read(heard, active, waiting = []) {
    steps.push({ heard, active, waiting });
  }
  function frame(heard, form, slots, waiting = []) {
    const ids = slots.flatMap(([, , id]) => id ? [id] : []);
    for (let count = 0; count <= ids.length; count++) {
      steps.push({
        heard,
        waiting: [...waiting, ...ids.slice(count)],
        frame: { form, slots, filled: ids.slice(0, count), proposed: true },
      });
    }
  }

  read(1, "moon");
  frame(2, "༡༡ རྒྱས།", [["Subject", "NP", "moon"]]);
  read(3, "fullNP");
  read(3, "fullGen");
  read(4, "splendor");
  read(5, null, ["standard"]);
  read(6, "exceed", ["standard"]);
  frame(7, "༡༡ (༢༢ལས་) མཛེས།", [["Subject", "NP"], ["Comparison", "ལས་P", "standard"], ["Manner", "Adverb", "exceed"]]);
  const firstSteps = steps.splice(0);
  firstSteps.push({ heard: 7, complete: true }, { heard: 7, saved: true });
  steps.push({ heard: 7 });

  const body = [];
  read(8, "brahma", body);
  frame(9, "༡༡ སྙན།", [["Subject", "NP", "brahma"]], body);
  read(10, "melodyNP", body);
  read(10, "melodyGen", body);
  read(11, "tone", body);
  read(12, "evenTone", body);
  read(13, "brilliance", [...body, "evenTone"]);
  read(14, null, [...body, "evenTone", "means"]);
  frame(15, "༡༡གིས་ ༢༢ (༣༣གྱིས་) གནོན།", [
    ["Subject", "གིས་P"], ["Object", "NP", "evenTone"], ["Means", "གྱིས་P", "means"],
  ], body);
  const secondSteps = steps.splice(0);
  secondSteps.push({ heard: 15, complete: true }, { heard: 15, saved: true });
  steps.push({ heard: 15 });

  const descriptions = [];
  read(16, "deep", descriptions);
  read(17, "deepVast", descriptions);
  read(18, "ocean", descriptions);
  read(19, "seaGen", descriptions);
  read(20, "depth", descriptions);
  read(21, null, [...descriptions, "simile"]);
  frame(22, "༡༡གིས་ ༢༢ དཔག།", [["Subject", "གིས་P"], ["Object", "NP"]], [...descriptions, "simile"]);
  frame(23, "[༡༡གིས་ ༢༢ དཔག་] པར་ དཀའ་བ་ཡིན།", [
    ["Simile", "ལྟར་P", "simile"], ["Complement", "VP", "measure"],
  ], descriptions);
  read(24, "mindLine", descriptions);

  const prelude = [...descriptions, "mindLine"];
  read(25, "goddess", prelude);
  read(26, "owner", prelude);
  read(27, "body", prelude);
  read(28, "bodySpeech", prelude);
  read(29, "three", prelude);
  read(30, null, [...prelude, "target"]);
  const bowSlots = [["Subject", "NP"], ["Target", "ལ་P", "target"]];
  const bowForm = "༡༡ ༢༢ལ་ འདུད།";
  frame(31, bowForm, bowSlots, prelude);
  const descriptionSlots = [["Mind description", "NP", "mindLine"]];
  for (let count = 0; count <= prelude.length; count++) {
    steps.push({
      heard: 31, waiting: prelude.slice(count),
      frame: {
        form: bowForm, proposed: true,
        slots: [...descriptionSlots, ...bowSlots],
        filled: [...prelude.slice(0, count), "target"],
      },
    });
  }
  steps.push({ heard: 31, complete: true }, { heard: 31, saved: true });

  const annotated = { passage: "Sarasvatī homage", words, glosses, grammar, parts, phrases, structure, meanings };
  return [
    {
      ...annotated,
      start: 0, end: 7, steps: firstSteps, completed: ["standard", "exceed", "beautiful"],
      translation: "Her body is more beautiful than the splendor of the full autumn moon.",
      analysisNote: "མཛེས། closes the sentence. The body is inferred from the stanza’s body, speech, and mind parallel.",
    },
    {
      ...annotated,
      start: 7, end: 15, steps: secondSteps, completed: ["evenTone", "means", "outshine"],
      translation: "Her speech outshines even the tone of Brahmā’s melodious voice.",
      analysisNote: "གནོན། closes the sentence. The speech is inferred from the stanza’s parallel.",
    },
    {
      ...annotated,
      start: 15, end: 31, steps, completed: [...prelude, "target", "bow"],
      translation: "I bow to the body, speech, and mind of Goddess Sarasvatī, whose mind is as hard to fathom as the depths of the vast, deep ocean.",
      analysisNote: "དཔག་དཀའ་བ། closes a nominalised description and carries into the final line, where འདུད། closes the sentence. The link to her mind comes from the stanza’s parallel.",
    },
  ];
})();
