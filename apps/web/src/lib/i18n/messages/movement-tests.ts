import type { Messages } from '../language-provider';
import type { GuidanceCue } from '@/lib/cv/guidance-cue';
import { PITCH_TOO_HIGH_HINT, PITCH_TOO_LOW_HINT } from '@/lib/cv/guidance-cue';
import type { IdleNudge } from '@/lib/cv/idle-nudge';
import type { LightingResult } from '@/lib/cv/lighting';
import { ABSENT_HINT, CROWDED_HINT } from '@/lib/cv/occupancy';
import type { WalkingFault } from '@/lib/cv/walking-posture';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.
//
// Strings computed in lib/cv (guidance cues, lighting, idle nudges, walking
// faults) stay where they are; the English entries below return that text
// unchanged, and the Hindi entries rebuild it from the same key/kind.

/** Live camera flows (squats, walking): who's in frame, lighting, facing, framing. */
type FacingDirection = 'forward' | 'left' | 'right' | 'back' | 'unknown';

const enCamera = {
  startingCamera: 'Starting camera…',
  loadingPose: 'Loading pose tracking…',
  poseModelError: 'Could not load the pose-tracking model. Try reloading the page.',
  holdStill: 'Hold still — starting…',
  turnStraightOn: 'Turn to face the camera straight on',
  holdPosition: 'Great — hold that position, counting you in…',
  faceDirectly: 'Face the camera directly',
  liveCameraPreview: 'Live camera preview',
  regions: { head: 'Head', torso: 'Torso', arms: 'Arms', legs: 'Legs' },
  absent: ABSENT_HINT,
  crowded: CROWDED_HINT,
  pitchTooHigh: PITCH_TOO_HIGH_HINT,
  pitchTooLow: PITCH_TOO_LOW_HINT,
  /** The lighting hint from lib/cv/lighting, or null when the light is fine. */
  lightingHint: (lighting: LightingResult) => lighting.hint,
  /** The text to show/speak for a positioning cue from chooseGuidanceCue. */
  guidanceCue: (cue: GuidanceCue) => cue.text,
};

const HI_REGIONS: Record<string, string> = { head: 'सिर', torso: 'धड़', arms: 'बाँहें', legs: 'टाँगें' };
const hiRegionList = (missing: readonly string[]) => missing.map((r) => HI_REGIONS[r] ?? r).join(', ');

const hiCamera: typeof enCamera = {
  startingCamera: 'कैमरा शुरू हो रहा है…',
  loadingPose: 'पोज़ ट्रैकिंग लोड हो रही है…',
  poseModelError: 'पोज़-ट्रैकिंग मॉडल लोड नहीं हो सका। पेज को दोबारा लोड करके देखें।',
  holdStill: 'स्थिर रहें — शुरू हो रहा है…',
  turnStraightOn: 'कैमरे की तरफ़ सीधे मुँह करें',
  holdPosition: 'बढ़िया — ऐसे ही रहें, गिनती शुरू हो रही है…',
  faceDirectly: 'कैमरे की तरफ़ सीधे देखें',
  liveCameraPreview: 'लाइव कैमरा प्रीव्यू',
  regions: { head: HI_REGIONS.head, torso: HI_REGIONS.torso, arms: HI_REGIONS.arms, legs: HI_REGIONS.legs },
  absent: 'फ़्रेम में आइए ताकि मैं आपको देख सकूँ',
  crowded: 'फ़्रेम में सिर्फ़ एक व्यक्ति होना चाहिए — बाकी लोगों से थोड़ा हटने को कहें',
  pitchTooHigh: 'कैमरा थोड़ा नीचे करें ताकि आपकी टाँगें दिखें',
  pitchTooLow: 'कैमरा थोड़ा ऊपर करें ताकि वह आपके बिल्कुल सामने रहे',
  lightingHint: (lighting: LightingResult) =>
    lighting.hint === null
      ? null
      : lighting.tooDark
        ? 'बहुत अँधेरा है — किसी रोशनी वाली जगह पर जाएँ'
        : lighting.tooBright
          ? 'बहुत चमक है — रोशनी कम करें या सीधी धूप से हटें'
          : lighting.hint,
  guidanceCue: (cue: GuidanceCue) => {
    switch (cue.key) {
      case 'occupancy-absent':
        return hiCamera.absent;
      case 'occupancy-crowded':
        return hiCamera.crowded;
      case 'light-dark':
        return 'बहुत अँधेरा है — किसी रोशनी वाली जगह पर जाएँ';
      case 'light-bright':
        return 'बहुत चमक है — रोशनी कम करें या सीधी धूप से हटें';
      case 'facing-left':
        return 'कैमरे की तरफ़ मुँह करने के लिए अपनी बाईं ओर मुड़ें';
      case 'facing-right':
        return 'कैमरे की तरफ़ मुँह करने के लिए अपनी दाईं ओर मुड़ें';
      case 'facing-back':
        return 'पीछे घूमें और कैमरे की तरफ़ मुँह करें';
      case 'pitch-too-high':
        return hiCamera.pitchTooHigh;
      case 'pitch-too-low':
        return hiCamera.pitchTooLow;
      case 'ok-started':
        return 'बढ़िया लग रहा है — जारी रखें';
      case 'ok-ready':
        return 'बढ़िया — आपका पूरा शरीर फ़्रेम में है। तैयार हों तो स्टार्ट दबाएँ।';
    }
    if (cue.key.startsWith('facing-')) return 'कैमरे की तरफ़ सीधे मुँह करें';
    if (cue.key.startsWith('framing-')) {
      return `थोड़ा पीछे हटें ताकि ये हिस्से दिखें: ${hiRegionList(cue.key.slice('framing-'.length).split('-'))}`;
    }
    return cue.text;
  },
};

/** Text for an idle nudge; Hindi rebuilds it from the rep count and time left. */
type IdleNudgeText = (nudge: IdleNudge, repCount: number, secondsLeft: number) => string;

const enSquats = {
  skippedHeading: 'Squats check skipped',
  stoppedHeading: 'Test stopped',
  nothingRecorded: 'Nothing has been recorded for this check.',
  /** Appended to nothingRecorded after a mid-test stop; starts with a space. */
  stoppedAdvice: ' If you felt unwell, rest now. If it doesn’t pass, talking to a healthcare professional may help.',
  backToAssessments: 'Back to assessments',
  startAgain: 'Start again',
  readinessHeading: 'Before you start',
  readinessIntro: (seconds: number) =>
    `This check asks you to do squats for ${seconds} seconds. Only do it if you feel well enough.`,
  readinessSafety:
    'Stop straight away if you feel pain, dizziness or chest discomfort. A Stop button stays on screen for the whole test.',
  start: 'Start',
  skip: 'Skip this check',
  /** Spoken when the set begins. */
  letsStart: "Let's start",
  rejected: {
    shallow: 'Go a bit lower next time',
    stance: 'Fix your stance — that one didn’t count',
    other: 'Slow it down — that one didn’t count',
  },
  /** Spoken mid-set when the user turns away; the feed is mirrored, so "right" means the detector's right. */
  facingDuringSet: (direction: FacingDirection): string =>
    direction === 'right'
      ? 'Turn to your right and face the camera'
      : direction === 'left'
        ? 'Turn to your left and face the camera'
        : direction === 'back'
          ? 'Turn around and face the camera'
          : 'Face the camera to keep counting',
  partial: (missing: readonly string[]) => `Move back — I can't see your ${missing.join(', ')}`,
  stance: {
    'too-narrow': 'Move your feet a little further apart',
    'too-wide': 'Bring your feet a little closer together',
  },
  gettingReady: 'Getting ready…',
  down: 'Down — now stand back up',
  keepGoing: 'Keep going — one squat at a time',
  squatsUnit: 'squats',
  secondsLeft: (seconds: number) => `${seconds}s left`,
  finishNow: 'Finish now',
  stop: 'Stop',
  /** The idle nudge from lib/cv/idle-nudge, shown and spoken. */
  idleNudge: ((nudge: IdleNudge) => nudge.text) as IdleNudgeText,
};

const hiSquats: typeof enSquats = {
  skippedHeading: 'स्क्वैट टेस्ट छोड़ दिया गया',
  stoppedHeading: 'टेस्ट रोक दिया गया',
  nothingRecorded: 'इस टेस्ट का कुछ भी रिकॉर्ड नहीं हुआ है।',
  stoppedAdvice:
    ' अगर आपकी तबीयत ठीक नहीं लगी, तो अभी आराम करें। अगर आराम करने पर भी ठीक न लगे, तो किसी डॉक्टर या हेल्थकेयर प्रोफ़ेशनल से बात करना मददगार हो सकता है।',
  backToAssessments: 'जाँचों पर वापस जाएँ',
  startAgain: 'फिर से शुरू करें',
  readinessHeading: 'शुरू करने से पहले',
  readinessIntro: (seconds: number) =>
    `इस टेस्ट में आपको ${seconds} सेकंड तक स्क्वैट करने हैं। यह तभी करें जब आप ठीक महसूस कर रहे हों।`,
  readinessSafety:
    'अगर दर्द, चक्कर या सीने में तकलीफ़ महसूस हो, तो तुरंत रुक जाएँ। पूरे टेस्ट के दौरान स्क्रीन पर "रोकें" बटन रहेगा।',
  start: 'शुरू करें',
  skip: 'यह टेस्ट छोड़ें',
  letsStart: 'चलिए, शुरू करें',
  rejected: {
    shallow: 'अगली बार थोड़ा और नीचे जाएँ',
    stance: 'पैरों की पोज़ीशन ठीक करें — यह वाला गिना नहीं गया',
    other: 'थोड़ा धीरे करें — यह वाला गिना नहीं गया',
  },
  facingDuringSet: (direction: FacingDirection) =>
    direction === 'right'
      ? 'अपनी दाईं ओर मुड़ें और कैमरे की तरफ़ मुँह करें'
      : direction === 'left'
        ? 'अपनी बाईं ओर मुड़ें और कैमरे की तरफ़ मुँह करें'
        : direction === 'back'
          ? 'पीछे घूमें और कैमरे की तरफ़ मुँह करें'
          : 'गिनती जारी रखने के लिए कैमरे की तरफ़ मुँह करें',
  partial: (missing: readonly string[]) => `थोड़ा पीछे जाएँ — ये हिस्से नहीं दिख रहे: ${hiRegionList(missing)}`,
  stance: {
    'too-narrow': 'पैरों के बीच थोड़ी और दूरी रखें',
    'too-wide': 'पैरों को थोड़ा पास लाएँ',
  },
  gettingReady: 'तैयारी हो रही है…',
  down: 'नीचे — अब वापस खड़े हो जाएँ',
  keepGoing: 'करते रहें — एक बार में एक स्क्वैट',
  squatsUnit: 'स्क्वैट',
  secondsLeft: (seconds: number) => `${seconds} सेकंड बाकी`,
  finishNow: 'अभी खत्म करें',
  stop: 'रोकें',
  idleNudge: (nudge: IdleNudge, repCount: number, secondsLeft: number) => {
    const started = repCount > 0;
    if (nudge.key === 'idle-1') return started ? 'करते रहें — अगला स्क्वैट!' : 'चलिए — स्क्वैट शुरू करें!';
    if (nudge.key === 'idle-2') {
      return started ? 'अभी रुकें नहीं — घुटने मोड़ें और नीचे जाएँ!' : 'घुटने मोड़ें और नीचे बैठें — आप कर सकते हैं!';
    }
    if (nudge.key === 'idle-3') {
      return `बस ${Math.max(0, Math.ceil(secondsLeft))} सेकंड बाकी — अभी स्क्वैट करें, पूरा ज़ोर लगाएँ!`;
    }
    return nudge.text;
  },
};

const enWalking = {
  /** Review-panel line (and spoken wrap-up) for each persistent fault, by kind. */
  faultSummary: {
    'shoulder-tilt': 'Your shoulders stayed uneven while walking',
    'hip-drop': 'One hip dropped as you walked',
    'lateral-lean': 'Your trunk leaned to one side',
    'head-forward': 'Your head was carried off-centre',
    'trunk-flexion': 'You walked hunched forward',
  } as Record<string, string>,
  checkPosture: 'Check your walking posture',
  couldNotSee: 'I could not see you well enough to check your posture',
  niceWalking: 'Nice walking posture',
  letsStart: "Let's start — walk normally",
  /** The live fault chip and coaching cue from lib/cv/walking-posture. */
  faultLabel: (fault: Pick<WalkingFault, 'kind' | 'label'>) => fault.label,
  faultHint: (fault: Pick<WalkingFault, 'kind' | 'hint'>) => fault.hint,
  inconclusive: 'Couldn’t see your body well enough to check your posture — retake if you’d like a posture read.',
  walkingPosture: 'Walking posture',
  clean: 'No posture problems detected — nice walking form.',
  retake: 'Retake',
  preparing: 'Preparing…',
  uploading: 'Uploading…',
  useRecording: 'Use this recording',
  partial: (missing: readonly string[]) => `Step back — I can't see your ${missing.join(', ')}`,
  enableVoiceBegin: 'Enable voice & begin',
  tapToBegin: (button: string) => `Tap “${button}” when you’re ready.`,
  walkingProgress: (elapsed: number, max: number) => `Walking… ${elapsed}s / ${max}s`,
  stopRecording: 'Stop recording',
};

const HI_FAULT_LABEL: Record<string, string> = {
  'shoulder-tilt': 'कंधे बराबर नहीं',
  'hip-drop': 'कूल्हा नीचे झुक रहा है',
  'lateral-lean': 'एक तरफ़ झुकाव',
  'head-forward': 'सिर बीच में नहीं',
  'trunk-flexion': 'आगे झुके हुए',
};
const HI_FAULT_HINT: Record<string, string> = {
  'shoulder-tilt': 'कंधे बराबर रखें — चलते समय उन्हें सीधा रखें',
  'hip-drop': 'कूल्हे बराबर रखें — एक तरफ़ नीचे न झुकने दें',
  'lateral-lean': 'सीधे हो जाएँ — आप एक तरफ़ झुक रहे हैं',
  'head-forward': 'सिर ऊपर रखें और कंधों के बीच सीधा रखें',
  'trunk-flexion': 'सीधे खड़े रहें — सीना ऊपर रखें, आगे न झुकें',
};

const hiWalking: typeof enWalking = {
  faultSummary: {
    'shoulder-tilt': 'चलते समय आपके कंधे बराबर नहीं रहे',
    'hip-drop': 'चलते समय एक तरफ़ का कूल्हा नीचे झुका',
    'lateral-lean': 'आपका धड़ एक तरफ़ झुका रहा',
    'head-forward': 'आपका सिर बीच में नहीं रहा',
    'trunk-flexion': 'आप आगे की ओर झुककर चले',
  },
  checkPosture: 'अपने चलने का पोस्चर देखें',
  couldNotSee: 'आप ठीक से नहीं दिखे, इसलिए पोस्चर की जाँच नहीं हो सकी',
  niceWalking: 'चलने का पोस्चर बढ़िया रहा',
  letsStart: 'चलिए, शुरू करें — जैसे रोज़ चलते हैं, वैसे ही चलें',
  faultLabel: (fault: Pick<WalkingFault, 'kind' | 'label'>) => HI_FAULT_LABEL[fault.kind] ?? fault.label,
  faultHint: (fault: Pick<WalkingFault, 'kind' | 'hint'>) => HI_FAULT_HINT[fault.kind] ?? fault.hint,
  inconclusive: 'आपका शरीर ठीक से नहीं दिखा, इसलिए पोस्चर की जाँच नहीं हो सकी — पोस्चर देखना हो तो दोबारा रिकॉर्ड करें।',
  walkingPosture: 'चलने का पोस्चर',
  clean: 'पोस्चर में कोई दिक्कत नहीं दिखी — बढ़िया चाल।',
  retake: 'दोबारा रिकॉर्ड करें',
  preparing: 'तैयारी हो रही है…',
  uploading: 'अपलोड हो रहा है…',
  useRecording: 'यह रिकॉर्डिंग इस्तेमाल करें',
  partial: (missing: readonly string[]) => `थोड़ा पीछे हटें — ये हिस्से नहीं दिख रहे: ${hiRegionList(missing)}`,
  enableVoiceBegin: 'आवाज़ चालू करें और शुरू करें',
  tapToBegin: (button: string) => `तैयार हों तो “${button}” दबाएँ।`,
  walkingProgress: (elapsed: number, max: number) => `चल रहे हैं… ${elapsed} / ${max} सेकंड`,
  stopRecording: 'रिकॉर्डिंग रोकें',
};

const enHandCoordination = {
  title: 'Hand coordination check',
  intro: (practiceRounds: number, scoredRounds: number) =>
    `A target will pop up in random spots — tap it as quickly as you can. The first ${practiceRounds} rounds are practice; your score is based on the ${scoredRounds} rounds after that.`,
  start: 'Start',
  round: (round: number, total: number, practice: boolean) =>
    `Round ${round} of ${total}${practice ? ' (practice)' : ''}`,
  target: 'Target',
};

const enMemory = {
  title: 'Memory check',
  intro:
    'Watch the pattern light up, then repeat it by tapping the tiles in the same order. The pattern gets longer each round.',
  start: 'Start',
  round: (round: number, playingBack: boolean) => `Round ${round}: ${playingBack ? 'watch the pattern' : 'your turn'}`,
  tile: (n: number) => `Tile ${n}`,
};

const en = {
  camera: enCamera,
  squats: enSquats,
  walking: enWalking,
  handCoordination: enHandCoordination,
  memory: enMemory,
  /** Spoken by useSpeechCue when voice is first unlocked. */
  speechCue: { primer: 'Voice guidance on' },
};

export const movementTestMessages: Messages<typeof en> = {
  en,
  hi: {
    camera: hiCamera,
    squats: hiSquats,
    walking: hiWalking,
    handCoordination: {
      title: 'हाथों के तालमेल का टेस्ट',
      intro: (practiceRounds: number, scoredRounds: number) =>
        `स्क्रीन पर अलग-अलग जगह एक गोला दिखेगा — उसे जितनी जल्दी हो सके टैप करें। पहले ${practiceRounds} राउंड प्रैक्टिस के हैं; आपका स्कोर उसके बाद के ${scoredRounds} राउंड पर आधारित होगा।`,
      start: 'शुरू करें',
      round: (round: number, total: number, practice: boolean) =>
        `राउंड ${round} / ${total}${practice ? ' (प्रैक्टिस)' : ''}`,
      target: 'गोला',
    },
    memory: {
      title: 'याददाश्त का टेस्ट',
      intro:
        'देखें कि टाइल किस क्रम में चमकते हैं, फिर उसी क्रम में टाइल टैप करके पैटर्न दोहराएँ। हर राउंड में पैटर्न थोड़ा लंबा होता जाएगा।',
      start: 'शुरू करें',
      round: (round: number, playingBack: boolean) => `राउंड ${round}: ${playingBack ? 'पैटर्न देखें' : 'अब आपकी बारी'}`,
      tile: (n: number) => `टाइल ${n}`,
    },
    speechCue: { primer: 'आवाज़ से गाइडेंस चालू है' },
  },
};
