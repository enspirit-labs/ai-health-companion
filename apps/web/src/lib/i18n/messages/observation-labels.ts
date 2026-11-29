// Hindi reviewed and approved by a native speaker (review sheet 3, 27 Nov 2026).
// Claims rules apply: wellness wording only, no diagnosis or condition names.
//
// Observation labels. The AI writes observation values in the user's language
// but always returns the label as a fixed English camelCase name: one of
// OBSERVATION_LABEL_ALLOWLISTS (packages/shared/src/observation-labels.ts) for
// camera and questionnaire modules, or an interactive-test result key
// (apps/api/src/assessments/hand-coordination-summary.ts, the memoryTest /
// squats / eye sub-test keys). English is exactly what humanizeLabel has
// always shown, so nothing changes on English screens.

import type { Language } from '../language';
import { messagesFor, type Messages } from '../language-provider';
import { humanizeLabel } from '@/lib/utils';

const LABELS = [
  // FACE
  'skinTexture',
  'skinToneEvenness',
  'skinRedness',
  'darkCircles',
  'underEyePuffiness',
  'eyeOpenness',
  'restedAppearance',
  'facialSymmetry',
  'expressionSymmetry',
  'lipDryness',
  // EYE (darkCircles, underEyePuffiness, eyeOpenness, restedAppearance above)
  'eyeMovementRange',
  'eyeRedness',
  'eyeTiredness',
  'screenComfort',
  'contrastSensitivity',
  // TEETH
  'toothShade',
  'surfaceStaining',
  'stainPattern',
  'smileAlignment',
  'smileBrightness',
  // HAIR
  'hairVolume',
  'hairShine',
  'hairTexture',
  'frizz',
  'splitEnds',
  'breakage',
  'scalpFlaking',
  'scalpOiliness',
  'scalpDryness',
  // SKIN (skinTexture above)
  'toneEvenness',
  'dryness',
  'oiliness',
  'redness',
  'visibleBlemishes',
  'radiance',
  // TONGUE
  'tongueColour',
  'surfaceCoating',
  'tongueTexture',
  'moisture',
  // VOICE
  'fluency',
  'clarity',
  'speechPace',
  'coherence',
  'energyTone',
  'moodTone',
  // WALKING
  'walkingPace',
  'strideConsistency',
  'stepRhythm',
  'walkingPosture',
  'armSwing',
  'sideToSideEvenness',
  // POSTURE
  'headForwardOfShoulders',
  'roundedShoulders',
  'unevenShoulderHeight',
  'headTilt',
  'slouching',
  'leaningToOneSide',
  // LIFESTYLE
  'exerciseDaysPerWeek',
  'waterGlassesPerDay',
  'dietQuality',
  'smokes',
  'alcoholFrequency',
  'sleepHoursPerNight',
  // MENTAL_WELLNESS
  'moodRating',
  'stressLevel',
  'sleepQuality',
  'socialConnection',
  'anxietyFrequency',
  'copingConfidence',
  // Interactive tests: summarizeHandCoordinationResult keys, then the raw
  // result keys the web records (memoryTest, squats, eye sub-tests) and the
  // fields inside them that the AI prompts name.
  'accuracy',
  'averageReactionTime',
  'consistency',
  'missPattern',
  'rating',
  'handCoordination',
  'memoryTest',
  'longestSequence',
  'squats',
  'repCount',
  // VITALS: fixed labels from the rule-based result (packages/shared/src/vitals-complete.ts)
  'heartRate',
  'breathingRate',
  'relaxationLevel',
  'bloodPressure',
  'oxygenSaturation',
  'signalQuality',
  'formScore',
  'durationSeconds',
  'dryEyeQuestionnaire',
  // Mock provider and the output filter's fallback observation.
  'capture',
  'captureLabels',
  'transcript',
  'Overview',
] as const;

export type ObservationLabel = (typeof LABELS)[number];

const en = Object.fromEntries(LABELS.map((label) => [label, humanizeLabel(label)])) as Record<
  ObservationLabel,
  string
>;

export const observationLabelMessages: Messages<typeof en> = {
  en,
  hi: {
    skinTexture: 'त्वचा की बनावट',
    skinToneEvenness: 'त्वचा की रंगत कितनी एक-सी है',
    skinRedness: 'त्वचा पर लाली',
    darkCircles: 'आँखों के नीचे काले घेरे',
    underEyePuffiness: 'आँखों के नीचे सूजन',
    eyeOpenness: 'आँखें कितनी खुली हैं',
    restedAppearance: 'कितने तरोताज़ा दिखते हैं',
    facialSymmetry: 'चेहरे का संतुलन',
    expressionSymmetry: 'हाव-भाव का संतुलन',
    lipDryness: 'होंठों का रूखापन',
    eyeMovementRange: 'आँखों की हरकत का दायरा',
    eyeRedness: 'आँखों में लाली',
    eyeTiredness: 'आँखों की थकान',
    screenComfort: 'स्क्रीन देखने में आराम',
    contrastSensitivity: 'हल्के-गहरे रंग की पहचान',
    toothShade: 'दाँतों का रंग',
    surfaceStaining: 'ऊपर के दाग',
    stainPattern: 'दागों का पैटर्न',
    smileAlignment: 'मुस्कान की बनावट',
    smileBrightness: 'मुस्कान की चमक',
    hairVolume: 'बालों की घनता',
    hairShine: 'बालों की चमक',
    hairTexture: 'बालों की बनावट',
    frizz: 'बालों का रूखापन (फ़्रिज़)',
    splitEnds: 'दोमुँहे बाल',
    breakage: 'बालों का टूटना',
    scalpFlaking: 'स्कैल्प पर पपड़ी',
    scalpOiliness: 'स्कैल्प का तैलीयपन',
    scalpDryness: 'स्कैल्प का रूखापन',
    toneEvenness: 'रंगत कितनी एक-सी है',
    dryness: 'रूखापन',
    oiliness: 'तैलीयपन',
    redness: 'लाली',
    visibleBlemishes: 'दिखने वाले दाग-धब्बे',
    radiance: 'चेहरे की चमक',
    tongueColour: 'जीभ का रंग',
    surfaceCoating: 'जीभ पर परत',
    tongueTexture: 'जीभ की बनावट',
    moisture: 'नमी',
    fluency: 'बोलने का प्रवाह',
    clarity: 'आवाज़ कितनी साफ़ है',
    speechPace: 'बोलने की रफ़्तार',
    coherence: 'बात कितनी जुड़ी हुई है',
    energyTone: 'आवाज़ में जोश',
    moodTone: 'आवाज़ में मूड',
    walkingPace: 'चलने की रफ़्तार',
    strideConsistency: 'कदम कितने एक-से हैं',
    stepRhythm: 'कदमों की लय',
    walkingPosture: 'चलते समय पोस्चर',
    armSwing: 'हाथों का हिलना',
    sideToSideEvenness: 'दोनों तरफ़ का संतुलन',
    headForwardOfShoulders: 'सिर कंधों से आगे',
    roundedShoulders: 'झुके हुए कंधे',
    unevenShoulderHeight: 'कंधों की ऊँचाई में फ़र्क',
    headTilt: 'सिर का झुकाव',
    slouching: 'झुककर बैठना',
    leaningToOneSide: 'एक तरफ़ झुकना',
    exerciseDaysPerWeek: 'हफ़्ते में कसरत के दिन',
    waterGlassesPerDay: 'रोज़ पानी के गिलास',
    dietQuality: 'खान-पान',
    smokes: 'धूम्रपान',
    alcoholFrequency: 'शराब कितनी बार',
    sleepHoursPerNight: 'रात में नींद के घंटे',
    moodRating: 'मूड',
    stressLevel: 'तनाव',
    sleepQuality: 'नींद कैसी रही',
    socialConnection: 'लोगों से जुड़ाव',
    anxietyFrequency: 'घबराहट कितनी बार',
    copingConfidence: 'मुश्किलें संभालने का भरोसा',
    accuracy: 'सही टैप',
    averageReactionTime: 'औसत रिएक्शन टाइम',
    consistency: 'टाइमिंग कितनी एक-सी रही',
    missPattern: 'चूके हुए राउंड',
    rating: 'रेटिंग',
    handCoordination: 'हाथों का तालमेल',
    memoryTest: 'याददाश्त टेस्ट',
    longestSequence: 'सबसे लंबा याद किया पैटर्न',
    squats: 'स्क्वैट्स',
    repCount: 'स्क्वैट्स की गिनती',
    // AI-drafted; reviewed by a native Hindi speaker on 27 Nov 2026.
    heartRate: 'दिल की धड़कन',
    breathingRate: 'साँस की दर',
    relaxationLevel: 'रिलैक्सेशन स्तर',
    bloodPressure: 'ब्लड प्रेशर',
    oxygenSaturation: 'ऑक्सीजन (SpO₂)',
    signalQuality: 'सिग्नल की क्वालिटी',
    formScore: 'फ़ॉर्म स्कोर',
    durationSeconds: 'समय (सेकंड)',
    dryEyeQuestionnaire: 'आँखों के आराम के सवाल',
    capture: 'फ़ोटो',
    captureLabels: 'ली गई फ़ोटो',
    transcript: 'आपकी बोली गई बात',
    Overview: 'झलक',
  },
};

/**
 * An observation label for display: the Hindi name when the language is Hindi
 * and the label is known, otherwise the humanized English label shown today
 * ("darkCircles" → "Dark circles").
 */
export function localizeObservationLabel(label: string, language: Language): string {
  const names = messagesFor(observationLabelMessages, language) as Record<string, string>;
  return Object.prototype.hasOwnProperty.call(names, label) ? names[label] : humanizeLabel(label);
}
