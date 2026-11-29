import { CONDITION_TERMS } from './condition-terms';
import { CONDITION_TERMS_HI } from './condition-terms-hi';
import type { AiStructuredOutput } from './ai-output';
import { WELLNESS_DISCLAIMER } from './constants';

/**
 * Deterministic filter for model-written text. Pure and
 * framework-free; the API provider decides what to do on a hit (regenerate
 * once, then fall back to the fixed copy below).
 */

/**
 * Lowercases, strips Latin accents and collapses everything that is not a
 * letter, digit or Devanagari sign to single spaces. Devanagari text is kept
 * (the filter must see Hindi as well as English), with nukta and
 * chandrabindu/anusvara dropped because people type them inconsistently, and
 * the hyphen in "प्री-डायबिटीज़" style words treated as a space like any other
 * punctuation.
 */
export function normalizeForFilter(text: string): string {
  return ` ${text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u093C\u0901\u0902]/g, '')
    .replace(/[^a-z0-9\u0900-\u097F]+/g, ' ')
    .replace(/[\u0964\u0965]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `;
}

// Whole words, tolerating a plural or adjective ending ("diabetic", "cavities").
// Hindi terms are matched as whole words too; Hindi has no plural -s to allow for.
const CONDITION_PATTERNS: Array<{ term: string; pattern: RegExp }> = [
  ...CONDITION_TERMS.map((term) => ({ term, pattern: new RegExp(` ${term}(?:s|es|ic)? `) })),
  ...CONDITION_TERMS_HI.map((term) => ({ term, pattern: new RegExp(`${normalizeForFilter(term)}`) })),
];

/** Condition names found in `text`, in list order. Empty when clean. */
export function findConditionTerms(text: string): string[] {
  const normalized = normalizeForFilter(text);
  return CONDITION_PATTERNS.filter(({ pattern }) => pattern.test(normalized)).map(({ term }) => term);
}

/**
 * Dosing and medication-change wording (E5). Checked on chat replies only: the
 * coach may talk about food, sleep and movement but never about what to take,
 * how much, or whether to stop. Patterns run on the normalised text.
 */
const MEDICATION_PATTERNS: RegExp[] = [
  // a quantity of a drug: "500 mg", "2 tablets", "10 ml", "5000 iu"
  / (?:\d+|one|two|three|four|five|six|ten|half a|a couple of)(?: \d+)? ?(?:mg|mcg|ug|ml|iu|tablets?|pills?|capsules?|drops|puffs|units) /,
  / (?:milligrams?|micrograms?|dosage|dosages|dose|doses|dosing|overdose|prescription|prescribed) /,
  / (?:stop|stopping|quit|skip|skipping|miss|pause|discontinue|discontinuing) (?:[a-z]+ ){0,3}(?:medication|medications|medicine|medicines|meds|pills?|tablets?|insulin|antibiotics?|statins?|inhaler) /,
  / (?:start|starting|begin|increase|increasing|raise|reduce|reducing|lower|lowering|double|doubling|halve|halving|change|changing|switch|switching|adjust|adjusting|take|taking) (?:[a-z]+ ){0,3}(?:medication|medications|medicine|medicines|meds|pills?|tablets?|insulin|antibiotics?|statins?|painkillers?|antidepressants?|supplements?) /,
  / (?:ibuprofen|paracetamol|acetaminophen|aspirin|metformin|insulin|antibiotics?|antidepressants?|statins?|benzodiazepines?|opioids?|steroids?) /,
];

/**
 * The same rules in Hindi and Hinglish. Written in natural
 * spelling; `hiPattern` drops nukta and chandrabindu/anusvara from the source
 * the same way `normalizeForFilter` does from the text, so "लें" and "छोड़"
 * match however they are typed.
 */
function hiPattern(source: string): RegExp {
  return new RegExp(source.replace(/[\u093C\u0901\u0902]/g, ''));
}
const MEDICINE_HI = '(?:दवा|दवाई|दवाएँ|दवाइयाँ|दवाओं|दवाइयों|गोली|गोलियाँ|गोलियों|टैबलेट|कैप्सूल|इंसुलिन|इनहेलर|सप्लीमेंट)';
const CHANGE_HI = '(?:बंद|छोड़|छोड़ें|कम|ज़्यादा|बढ़ा|बढ़ाएँ|घटा|घटाएँ|शुरू|बदल|बदलें|लें|लीजिए|लेना|लेते|लेती|खाएँ|खा)';
const MEDICATION_PATTERNS_HI: RegExp[] = [
  // a quantity of a drug: "500 मिलीग्राम", "2 गोली", "दो टैबलेट"
  hiPattern(' (?:\\d+|एक|दो|तीन|चार|पाँच|आधी|आधा)(?: \\d+)? ?(?:मिलीग्राम|एमजी|माइक्रोग्राम|एमएल|मिलीलीटर|गोली|गोलियाँ|टैबलेट|कैप्सूल|बूँद|बूँदें|यूनिट|पफ़) '),
  hiPattern(' (?:खुराक|डोज़|ओवरडोज़|प्रिस्क्रिप्शन) '),
  // changing a medicine: "दवा बंद कर दें", "गोलियाँ कम करें", "इंसुलिन बढ़ा दें", "दवा लेना शुरू करें"
  hiPattern(` ${MEDICINE_HI} (?:[^ ]+ ){0,3}${CHANGE_HI} `),
  hiPattern(` (?:बंद|छोड़|कम|बढ़ा|घटा|शुरू|बदल) (?:[^ ]+ ){0,2}${MEDICINE_HI} `),
  hiPattern(' (?:पैरासिटामोल|आइबुप्रोफ़ेन|आइबुप्रोफेन|एस्पिरिन|मेटफ़ॉर्मिन|मेटफॉर्मिन|एंटीबायोटिक|स्टेरॉयड|एंटीडिप्रेसेंट|क्रोसिन|डोलो|कॉम्बिफ़्लेम) '),
  / (?:dawa|dawai|davai|goli|goliyan|tablet) (?:[a-z]+ ){0,3}(?:band|chhod|chod|kam|zyada|badha|ghata|shuru|lein|lo|lena) /,
];

/** True when `text` contains dosing or medication-change content, in English or Hindi. */
export function hasMedicationAdvice(text: string): boolean {
  const normalized = normalizeForFilter(text);
  return [...MEDICATION_PATTERNS, ...MEDICATION_PATTERNS_HI].some((pattern) => pattern.test(normalized));
}

/**
 * Fixed fallbacks used when a regenerated answer still trips the filter.
 * needs clinician review
 */
export const OUTPUT_FILTER_FALLBACK = {
  chat: "I can't answer that one safely here. For anything about your health or anything you take, please talk to a doctor or pharmacist. I'm happy to help with sleep, movement, food, hydration and stress habits instead.",
  summary:
    'Your results are ready. Take a look at the scores and suggestions below, and talk to a doctor or pharmacist if anything is worrying you.',
  observation: { label: 'Overview', value: 'Detailed notes are not available for this check-in.' },
  recommendation: {
    title: 'Talk to a health professional',
    detail: 'If anything about your health is worrying you, a doctor or pharmacist is the right person to ask.',
  },
} as const;

/**
 * Hindi versions of the fallbacks, used when the output language is
 * Hindi or the user wrote in Devanagari. Hindi drafted by the AI coding
 * assistant; needs native-speaker and clinician review.
 */
export const OUTPUT_FILTER_FALLBACK_HI = {
  chat: 'इस सवाल का जवाब मैं यहाँ सुरक्षित तरीके से नहीं दे सकता। अपनी सेहत या आप जो कुछ भी लेते हैं, उसके बारे में किसी डॉक्टर या फ़ार्मासिस्ट से बात करें। नींद, चलने-फिरने, खाने, पानी और तनाव की आदतों में मैं ख़ुशी से मदद करूँगा।',
  summary:
    'आपके नतीजे तैयार हैं। नीचे दिए स्कोर और सुझाव देखें, और अगर किसी बात की चिंता हो तो किसी डॉक्टर या फ़ार्मासिस्ट से बात करें।',
  observation: { label: 'Overview', value: 'इस चेक-इन के लिए विस्तार से जानकारी उपलब्ध नहीं है।' },
  recommendation: {
    title: 'किसी हेल्थ प्रोफ़ेशनल से बात करें',
    detail: 'अगर आपकी सेहत की कोई बात आपको परेशान कर रही है, तो किसी डॉक्टर या फ़ार्मासिस्ट से पूछना सबसे सही है।',
  },
} as const;

/** The fallback copy for a language: Hindi for 'hi', English otherwise. */
export function outputFilterFallbackFor(language: string | undefined) {
  return language === 'hi' ? OUTPUT_FILTER_FALLBACK_HI : OUTPUT_FILTER_FALLBACK;
}

/** Every free-text string in a scored assessment, for filtering. */
export function collectAssessmentText(output: AiStructuredOutput): string[] {
  return [
    ...output.observations.flatMap((o) => [o.label, o.value]),
    ...output.recommendations.flatMap((r) => [r.title, r.detail]),
    output.disclaimer,
  ];
}

/** Scores and levels are kept; every piece of free text is replaced with fixed copy, in `language`. */
export function fallbackAssessmentOutput(output: AiStructuredOutput, language?: string): AiStructuredOutput {
  const copy = outputFilterFallbackFor(language);
  return {
    ...output,
    observations: [{ ...copy.observation }],
    recommendations: [{ ...copy.recommendation, priority: 'MEDIUM' }],
    disclaimer: WELLNESS_DISCLAIMER,
  };
}
