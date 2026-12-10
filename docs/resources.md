# Parser resources

## Translation Model

- The lead translator’s [verb-frame table](https://github.com/Shechen-Translations/translation-model/blob/main/Translation%20Guidelines/Oral%20Register/FRAMES.tsv) contains 97 rows in the checkout reviewed. It includes spoken and literary frames and entries marked `dang`. Each row records a register, a numbered frame, the verb, and a gloss.
- The [reading guide](https://github.com/Shechen-Translations/translation-model/blob/main/Translation%20Guidelines/Oral%20Register/READING.md) explains how to distinguish frames from the translator’s sheet, frames confirmed in a passage, and model proposals. It also describes how to match particles to slots and recover unstated participants.
- The [structure checker](https://github.com/Shechen-Translations/translation-model/blob/main/tools/parse.py) includes frame-slot extraction and checks that annotated blocks reconstruct the Tibetan. The [derived readings](https://github.com/Shechen-Translations/translation-model/tree/main/contributions/readings/derived) provide examples and a separate proposed-frame table.
- Keep alternate frames with their sources. For example, the literary sheet leaves the first argument of སྒྲོལ་ unmarked, while the slide walkthrough shows it with གིས་.

## Transcript Engine

- [Syllable tokenization and offsets](https://github.com/Rabsal-Dawa/transcript-engine/blob/main/src/core/tokenize.ts) are a starting point for exact-text highlights. Word segmentation remains a separate task, and the tokenizer’s treatment of Tibetan punctuation needs checking before reuse.
- [Particle forms](https://github.com/Rabsal-Dawa/transcript-engine/blob/main/src/core/particles.ts) can help identify surface variants. The parse still determines their role in context.

## Transcription Bench

- The [dictionary adapter](https://github.com/Rabsal-Dawa/transcription-bench/blob/main/web/src/dictionary.ts) exposes dictionary lookup and verb tense forms. These can help connect inflected predicates to the verb-frame table.
