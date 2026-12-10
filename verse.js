// Tree Structure Presentation, slides 1–20. Indices address the written verse.
const verse = (() => {
  const words = [
    "དལ་འབྱོར་", "གྲུ་", "ཆེན་", "རྙེད་", "དཀའ་", "ཐོབ་", "དུས་", "འདི", "ར། །",
    "བདག་", "གཞན་", "འཁོར་བ", "འི་", "མཚོ་", "ལས་", "བསྒྲལ་", "བྱ", "འི་", "ཕྱིར། །",
    "ཉིན་", "དང་", "མཚན་", "དུ་", "གཡེལ་", "བ་", "མེད་", "པ", "ར་", "ནི། །",
    "ཉན་", "སེམས་", "སྒོམ་", "པ་", "རྒྱལ་སྲས་", "ལག་ལེན་", "ཡིན། །",
  ];
  const grammar = new Map([
    [8, "Time marker"], [12, "Genitive"], [14, "Source case"], [17, "Genitive"],
    [18, "Purpose marker"], [20, "Coordinator"], [22, "Time marker"],
    [24, "Nominaliser"], [26, "Nominaliser"], [27, "Adverbial marker"],
    [28, "Emphatic particle"], [32, "Nominaliser"],
  ]);
  const phrases = {};
  const structure = {};
  function box(id, type, members, kernel) {
    phrases[id] = [type, undefined, undefined, kernel];
    structure[id] = members;
  }

  box("freedoms", "NP", [0], 0);
  box("boat", "NP", ["freedoms", 1], 1);
  box("greatBoat", "NP", ["freedoms", 1, 2], 1);
  box("find", "Clause", ["greatBoat", 3]);
  box("difficult", "Clause", ["find", 4]);
  box("obtain", "Clause", ["difficult", 5]);
  box("time", "NP", ["obtain", 6], 6);
  box("thisTime", "NP", ["obtain", 6, 7], 6);
  box("timePhrase", "ལ་P", ["thisTime", 8]);

  box("self", "NP", [9], 9);
  box("selfOthers", "NP", [9, 10], [9, 10]);
  box("samsara", "NP", [11], 11);
  box("genitive", "གི་P", ["samsara", 12]);
  box("ocean", "NP", ["genitive", 13], 13);
  box("source", "ལས་P", ["ocean", 14]);
  box("free", "Clause", ["selfOthers", "source", 15]);
  box("do", "Clause", ["free", 16]);
  box("purposeNP", "NP", ["do"]);
  box("purposeComplement", "གི་P", ["purposeNP", 17]);
  box("purpose", "Purpose", ["purposeComplement", 18]);

  box("day", "NP", [19], 19);
  box("dayOpen", "NP + དང་", [19, 20], 19);
  box("dayNight", "NP", [19, 20, 21], [19, 21]);
  box("dayNightPhrase", "ལ་P", ["dayNight", 22]);
  box("neglect", "Clause", ["dayNightPhrase", 23]);
  box("neglectNP", "NP", ["neglect", 24]);
  box("absence", "Clause", ["neglectNP", 25]);
  box("absenceNP", "NP", ["absence", 26]);
  box("manner", "ལ་P", ["absenceNP", 27]);
  box("markedManner", ["ལ་P", "Context"], ["absenceNP", 27, 28]);
  box("context", "", ["timePhrase", "purpose", "markedManner"]);

  box("listen", "VP", [29]);
  box("reflect", "VP", [30]);
  box("meditate", "VP", [31]);
  box("actionSeries", "Clause", ["listen", "reflect", "meditate"]);
  box("practiceActions", "NP", ["actionSeries", 32]);
  box("bodhisattva", "NP", [33], 33);
  box("practice", "NP", ["bodhisattva", 34], 34);
  box("copula", "VP", [35]);

  const steps = [{ heard: 0 }];
  function read(heard, active, waiting = []) {
    steps.push({ heard, active, waiting });
  }
  // An unstated slot has no phrase ID. Attested slots fill in source order.
  function frame(heard, form, slots, waiting = []) {
    const filled = [];
    steps.push({ heard, frame: { form, slots, filled: [] }, waiting: [...waiting, ...slots.flatMap(slot => slot[2] ? [slot[2]] : [])] });
    for (const [, , id] of slots) {
      if (!id) continue;
      filled.push(id);
      steps.push({
        heard,
        frame: { form, slots, filled: [...filled] },
        waiting: [...waiting, ...slots.flatMap(slot => slot[2] && !filled.includes(slot[2]) ? [slot[2]] : [])],
      });
    }
  }

  const agent = ["Agent", "གིས་P"];
  const time = ["timePhrase"];
  const grounds = [...time, "purpose"];
  const context = ["context"];

  read(1, "freedoms");
  read(2, "boat");
  read(3, "greatBoat");
  frame(4, "༡༡གིས་ ༢༢ རྙེད།", [agent, ["Object", "NP", "greatBoat"]]);
  frame(5, "[༡༡གིས་ ༢༢ རྙེད་] པར་ དཀའ་བ་ཡིན།", [["Complement", "པར་", "find"]]);
  frame(6, "༡༡གིས་ ༢༢ ཐོབ།", [agent, ["Object", "NP", "difficult"]]);
  read(7, "time");
  read(8, "thisTime");
  read(9, null, time);

  read(10, "self", time);
  read(11, "selfOthers", time);
  read(12, "samsara", [...time, "selfOthers"]);
  read(13, "genitive", [...time, "selfOthers"]);
  read(14, "ocean", [...time, "selfOthers"]);
  read(15, null, [...time, "selfOthers", "source"]);
  frame(16, "༡༡གིས་ ༢༢ ༣༣ལས་ སྒྲོལ།", [agent, ["Object", "NP", "selfOthers"], ["Source", "ལས་P", "source"]], time);
  frame(17, "[༡༡གིས་ ༢༢ ༣༣ལས་ སྒྲོལ།] བར་ བྱེད།", [["Complement", "བར་", "free"]], time);
  read(18, "purposeComplement", time);
  read(19, null, grounds);

  read(20, "day", grounds);
  read(21, "dayOpen", grounds);
  read(22, "dayNight", grounds);
  read(23, null, [...grounds, "dayNightPhrase"]);
  frame(24, "༡༡གིས་ ༢༢ གཡེལ།", [agent, ["Object", "NP"]], [...grounds, "dayNightPhrase"]);
  read(25, "neglectNP", grounds);
  frame(26, "༡༡ལ་ ༢༢ ཡོད།", [["ལ་ argument", "ལ་P"], ["Entity", "NP", "neglectNP"]], grounds);
  read(27, "absenceNP", grounds);
  read(28, null, [...grounds, "manner"]);
  read(29, "markedManner", grounds);
  read(29, null, context);

  frame(30, "༡༡གིས་ ༢༢ལ་ ཉན།", [agent, ["ལ་ argument", "ལ་P"]], context);
  frame(31, "༡༡གིས་ ༢༢ལ་ བསམ།", [agent, ["ལ་ argument", "ལ་P"]], [...context, "listen"]);
  frame(32, "༡༡གིས་ ༢༢ སྒོམ།", [agent, ["Object", "NP"]], [...context, "listen", "reflect"]);
  read(33, "practiceActions", context);
  read(34, "bodhisattva", [...context, "practiceActions"]);
  read(35, "practice", [...context, "practiceActions"]);
  const copulaFrame = "༡༡ ༢༢ ཡིན།";
  const copulaSlots = [["Subject", "NP", "practiceActions"], ["Predicate", "NP", "practice"]];
  frame(36, copulaFrame, copulaSlots, context);

  // The context belongs before the copula's two arguments in the written sentence.
  const contextSlots = [
    ["Time", "ལ་P", "timePhrase"],
    ["Purpose", "Purpose", "purpose"],
    ["Manner", "ལ་P", "markedManner"],
  ];
  const contextIds = contextSlots.map(([, , id]) => id);
  for (let count = 0; count <= contextIds.length; count++) {
    steps.push({
      heard: 36,
      waiting: contextIds.slice(count),
      frame: {
        form: copulaFrame,
        slots: [...contextSlots, ...copulaSlots],
        filled: [...contextIds.slice(0, count), ...copulaSlots.map(([, , id]) => id)],
      },
    });
  }
  steps.push({ heard: 36, complete: true }, { heard: 36, saved: true });

  const glosses = [
    "freedoms and endowments", "ship", "great", "find", "hard", "obtain", "time", "this", "at",
    "self", "others", "saṃsāra", "of", "ocean", "from", "liberate", "do", "of", "for the sake of",
    "day", "and", "night", "during", "be negligent", "nominaliser", "there is no", "nominaliser",
    "adverbial ending", "emphatic particle", "listen", "reflect", "meditate", "nominaliser",
    "bodhisattva", "practice", "is",
  ];
  const meanings = {
    freedoms: "freedoms and endowments", boat: "ship of freedoms and endowments",
    greatBoat: "great ship of freedoms and endowments",
    find: "to find the great ship of freedoms and endowments",
    difficult: "the great ship of freedoms and endowments, hard to find",
    obtain: "having obtained the great ship that is hard to find",
    time: "the time of obtaining it", thisTime: "this time of obtaining it",
    timePhrase: "now that it has been obtained", self: "oneself", selfOthers: "oneself and others",
    samsara: "saṃsāra", genitive: "of saṃsāra", ocean: "the ocean of saṃsāra",
    source: "from the ocean of saṃsāra", free: "to free oneself and others from the ocean of saṃsāra",
    do: "to bring about that liberation", purposeNP: "bringing about that liberation", purposeComplement: "of bringing about that liberation",
    purpose: "in order to free oneself and others from the ocean of saṃsāra",
    day: "day", dayOpen: "day and …", dayNight: "day and night", dayNightPhrase: "by day and by night",
    neglect: "to be negligent by day and night", neglectNP: "negligence by day and night",
    absence: "there is no negligence by day or night", absenceNP: "the absence of negligence by day and night",
    manner: "without negligence by day or night", markedManner: "without negligence by day or night",
    context: "now that the ship has been obtained, for the sake of liberation, without negligence by day or night",
    listen: "listen", reflect: "reflect", meditate: "meditate",
    practiceActions: "listening, reflecting, and meditating", bodhisattva: "bodhisattva",
    practice: "a bodhisattva’s practice", copula: "is",
  };
  const translation = "Now that you have obtained the great ship of freedoms and endowments, so hard to find, the practice of a bodhisattva is to listen, reflect, and meditate without negligence, day and night, in order to free yourself and others from the ocean of saṃsāra.";

  return { label: "Tree Structure Presentation", words, grammar, phrases, structure, steps, glosses, meanings, translation,
    completed: ["timePhrase", "purpose", "markedManner", "practiceActions", "practice", "copula"] };
})();
