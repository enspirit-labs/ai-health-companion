// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.

import {
  ASSESSMENT_MODULES,
  SUPPORT_CARD_EMERGENCY,
  SUPPORT_CARD_MESSAGE,
  SUPPORT_CARD_OPTIONS,
  SUPPORT_CARD_TITLE,
  type AssessmentModuleId,
  type AssessmentType,
} from '@aidoctor/shared';

import type { Messages } from '../language-provider';

type ConsentKind = 'CAMERA' | 'MICROPHONE';

/**
 * The assessments area: the hub, history, the per-type assessment page and the
 * components only it uses (result card, consent gates, voice capture).
 * Assessment names and descriptions live in wellness-labels.ts; question text
 * in assessment-questions.ts.
 */
const en = {
  hub: {
    title: 'Assessments',
    description: "Start a new assessment, or retake one you've already completed.",
  },
  /**
   * Module names by id. English is built from ASSESSMENT_MODULES in
   * @aidoctor/shared, so it can never drift; other languages fill in each id.
   */
  modules: Object.fromEntries(
    ASSESSMENT_MODULES.map(({ id, label, description }) => [id, { label, description }]),
  ) as Partial<Record<AssessmentModuleId, { label: string; description: string }>>,
  section: {
    allComplete: 'All complete',
    someComplete: (done: number, total: number) => `${done} of ${total} complete`,
  },
  typeCard: {
    completed: 'Completed',
    retake: 'Retake',
    start: 'Start',
  },
  history: {
    title: 'Assessment history',
    loading: 'Loading assessment history…',
    error: 'Could not load your assessment history.',
  },
  page: {
    unknown: 'Unknown assessment',
    backToDashboard: 'Back to dashboard',
    comingSoon: (assessment: string) => `${assessment} is coming soon`,
    comingSoonBody:
      "This module hasn't been built yet. Check back later, or try one of the assessments already available from your dashboard.",
    genericError: 'Something went wrong. Please try again.',
    retakeAssessment: 'Retake assessment',
    loadError: 'Could not load this assessment.',
    loading: 'Loading…',
    backLabel: 'Assessments',
    getMyResult: 'Get my result',
    recordingCaptured: 'Recording captured. Ready to see your result.',
    testComplete: 'Test complete. Ready to see your result.',
    photoCaptured: 'Photo captured. Ready to see your result.',
    allAnswered: 'All questions answered. Ready to see your result.',
    // Consent wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
    videoConsent:
      'This assessment analyzes a short recording captured with your camera — nothing is saved unless you submit it.',
    squatsConsent:
      'This assessment tracks your movement live, entirely on your device — nothing is ever recorded or uploaded.',
    /** Overrides the generic single-photo capture heading for types where it doesn't quite fit. */
    capturePrompts: {
      TEETH: 'Smile with your teeth visible, centered in the circle',
      HAIR: 'Show your hair and scalp, centered in the circle',
      SKIN: 'Show a clear patch of skin, centered in the circle',
      TONGUE: 'Stick out your tongue, centered in the circle',
    } as Partial<Record<AssessmentType, string>>,
  },
  result: {
    title: (assessment: string) => `${assessment} result`,
    completed: (iso: string) => `Completed ${new Date(iso).toLocaleString()}`,
    confidence: (percent: number) => `${percent}% confidence`,
    /** Fixed copy, never model-written — shown on every result. */
    notAHealthCheck: 'This result is a wellness estimate, not a health check.',
    /** Vitals Scan: the AI explanation was requested but failed. */
    explanationUnavailable: 'The plain-language explanation is unavailable right now. Your result is saved.',
    /** Fixed signposting for the top wellness-signal band ("Talk to someone"). Names no
     * condition, calls nothing abnormal and quotes no thresholds. */
    topBandSignpost: 'If something here worries you, talking to a healthcare professional may help.',
    downloadPdf: 'Download PDF',
    observations: 'Observations',
    /** Fixed copy, never model-written; needs clinician review. */
    supportCard: {
      title: SUPPORT_CARD_TITLE as string,
      message: SUPPORT_CARD_MESSAGE as string,
      options: SUPPORT_CARD_OPTIONS as readonly string[],
      emergency: SUPPORT_CARD_EMERGENCY as string,
    },
  },
  // Consent wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
  consentGate: {
    loading: 'Loading…',
    copy: {
      CAMERA: {
        title: 'Camera access needed',
        description:
          'This assessment analyzes a photo captured with your camera — nothing is saved unless you submit it.',
        allow: 'Allow camera access',
      },
      MICROPHONE: {
        title: 'Microphone access needed',
        description:
          'This assessment analyzes your voice from a short recording — nothing is saved unless you submit it.',
        allow: 'Allow microphone access',
      },
    } as Record<ConsentKind, { title: string; description: string; allow: string }>,
    notNow: 'Not now',
    skipNote: "Skip anytime — we'll score you on the assessments you complete.",
  },
  // Consent wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
  aiConsentGate: {
    loading: 'Loading…',
    title: 'Allow AI analysis?',
    /** Rendered as `${bodyBefore}<settings link>${bodyBetween}<policy link>${bodyAfter}` so word order can differ. */
    bodyBefore:
      'To analyse your results and reply in chat, your answers, photos, voice recordings and chat messages are sent to Anthropic (USA), the company that runs our AI. They are used only to generate your result or reply. You can withdraw this at any time in ',
    settingsLink: 'privacy settings',
    bodyBetween: '. See our ',
    policyLink: 'privacy policy',
    bodyAfter: '.',
    saveError: "We couldn't save your choice. Please try again.",
    notNow: 'Not now',
    allow: 'Allow AI analysis',
    note: 'You can still answer questions and capture photos or recordings without allowing this.',
  },
  voice: {
    /** The pre-recording briefing, shown as text and spoken in the display language. */
    instructions: [
      'Find a quiet spot and hold your device about an arm’s length away.',
      'Speak louder than usual, and pronounce each word clearly.',
      'Read the whole passage at your normal pace — don’t rush it.',
    ],
    /** Spoken immediately before recording starts. */
    goLine: 'Recording now — start reading.',
    passage:
      '"The sun was warm on my face this morning, and I felt ready to take on the day. ' +
      'I made a cup of tea, checked in with a friend, and got started on my plans."',
    beforeYouStart: 'Before you start',
    readPassage: 'Read the passage below out loud:',
    listenBack: 'Listen back before submitting:',
    levelWarning: {
      quiet: 'Your voice came through quietly',
      loud: 'Your voice was loud enough to distort',
    },
    retakeIfUnclear: (warning: string) => `${warning}. Retake if it sounds unclear.`,
    retake: 'Retake',
    uploading: 'Uploading…',
    useRecording: 'Use this recording',
    startingMic: 'Starting microphone…',
    tapBelow: 'Tap below — I’ll read out the instructions first.',
    listening: 'Listen to the instructions…',
    recording: (elapsed: number, max: number) => `Recording… ${elapsed}s / ${max}s`,
    /** Live level coaching, by mic-level verdict (lib/media/mic-level.ts). */
    levelHints: {
      silent: 'I can’t hear you — start reading out loud',
      quiet: 'Speak louder and more clearly',
      loud: 'A little softer — you’re too loud for the mic',
    },
    meterLabel: 'Microphone level',
    playAndStart: 'Play instructions & start',
    preparing: 'Preparing…',
    skip: 'Skip to recording',
    stop: 'Stop recording',
  },
};

export const assessmentsMessages: Messages<typeof en> = {
  en,
  hi: {
    hub: {
      title: 'जाँच',
      description: 'नई जाँच शुरू करें, या पहले की हुई जाँच फिर से करें।',
    },
    modules: {
      VISUAL: { label: 'कैमरे से जाँच', description: 'कैमरे से ली गई फ़ोटो, जिसे AI देखकर समझता है।' },
      PHYSICAL_MOVEMENT: {
        label: 'शरीर और हरकत',
        description: 'चलने-फिरने की आसानी, सही तरीके और तालमेल के लिए लाइव पोज़ ट्रैकिंग।',
      },
      VOCAL: { label: 'आवाज़', description: 'आवाज़ की एक छोटी रिकॉर्डिंग, जिससे बोलने का तरीका समझा जाता है।' },
      MENTAL_COGNITIVE: { label: 'मन और सोच-समझ', description: 'मन की सेहत पर छोटे-छोटे टेस्ट और चेक-इन।' },
      LIFESTYLE: { label: 'लाइफ़स्टाइल', description: 'रोज़ की आदतों पर कुछ छोटे सवाल।' },
      // AI-drafted; reviewed by a native Hindi speaker on 27 Nov 2026.
      VITALS: { label: 'वाइटल्स', description: '60 सेकंड का चेहरे का स्कैन, आपके फ़ोन पर ही मापा जाता है। कोई वीडियो आपके फ़ोन से बाहर नहीं जाता।' },
    },
    section: {
      allComplete: 'सब पूरी',
      someComplete: (done: number, total: number) => `${total} में से ${done} पूरी`,
    },
    typeCard: {
      completed: 'पूरी हुई',
      retake: 'फिर से करें',
      start: 'शुरू करें',
    },
    history: {
      title: 'पिछली जाँचें',
      loading: 'पिछली जाँचें लोड हो रही हैं…',
      error: 'आपकी पिछली जाँचें लोड नहीं हो सकीं।',
    },
    page: {
      unknown: 'यह जाँच नहीं मिली',
      backToDashboard: 'डैशबोर्ड पर वापस जाएँ',
      comingSoon: (assessment: string) => `${assessment}: जल्द ही उपलब्ध`,
      comingSoonBody: 'यह मॉड्यूल अभी तैयार नहीं हुआ है। थोड़ी देर बाद फिर देखें, या तब तक डैशबोर्ड से कोई और जाँच आज़माएँ।',
      genericError: 'कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें।',
      retakeAssessment: 'जाँच फिर से करें',
      loadError: 'यह जाँच लोड नहीं हो सकी।',
      loading: 'लोड हो रहा है…',
      backLabel: 'जाँच',
      getMyResult: 'मेरा नतीजा देखें',
      recordingCaptured: 'रिकॉर्डिंग हो गई। अब अपना नतीजा देखें।',
      testComplete: 'टेस्ट पूरा हुआ। अब अपना नतीजा देखें।',
      photoCaptured: 'फ़ोटो ले ली गई। अब अपना नतीजा देखें।',
      allAnswered: 'सारे सवालों के जवाब हो गए। अब अपना नतीजा देखें।',
      videoConsent:
        'इस जाँच में आपके कैमरे से ली गई एक छोटी रिकॉर्डिंग देखी जाती है — जब तक आप उसे जमा न करें, कुछ भी सेव नहीं होता।',
      squatsConsent:
        'इस जाँच में आपकी हरकतें लाइव, पूरी तरह आपके डिवाइस पर ही देखी जाती हैं — कुछ भी रिकॉर्ड या अपलोड नहीं होता।',
      capturePrompts: {
        TEETH: 'दाँत दिखाते हुए मुस्कुराएँ, गोले के बीच में',
        HAIR: 'अपने बाल और स्कैल्प गोले के बीच में दिखाएँ',
        SKIN: 'त्वचा का कोई साफ़ हिस्सा गोले के बीच में दिखाएँ',
        TONGUE: 'अपनी जीभ बाहर निकालें, गोले के बीच में',
      },
    },
    result: {
      title: (assessment: string) => `${assessment} का नतीजा`,
      completed: (iso: string) => `पूरा होने का समय: ${new Date(iso).toLocaleString('hi-IN')}`,
      confidence: (percent: number) => `${percent}% भरोसा`,
      notAHealthCheck: 'यह नतीजा सेहत का एक अनुमान है, डॉक्टरी जाँच नहीं।',
      // AI-drafted; reviewed by a native Hindi speaker on 27 Nov 2026.
      explanationUnavailable: 'आसान भाषा वाली व्याख्या अभी उपलब्ध नहीं है। आपका नतीजा सेव हो गया है।',
      topBandSignpost: 'अगर यहाँ की कोई बात आपको परेशान करे, तो किसी डॉक्टर या हेल्थ प्रोफ़ेशनल से बात करना मददगार हो सकता है।',
      downloadPdf: 'PDF डाउनलोड करें',
      observations: 'मुख्य बातें',
      // needs clinician review
      supportCard: {
        title: 'आपको यह सब अकेले नहीं सहना है',
        message:
          'ईमानदारी से जवाब देने के लिए धन्यवाद। यह कोई डॉक्टरी राय नहीं है, लेकिन आपके जवाबों से लगता है कि पिछला कुछ समय आपके लिए मुश्किल रहा है, और किसी इंसान से बात करना मदद कर सकता है।',
        options: [
          'किसी भरोसेमंद इंसान से बात करें, जैसे कोई दोस्त या परिवार का सदस्य।',
          'अपने डॉक्टर या पास के किसी क्लिनिक में मिलने का समय लें।',
          'किसी प्रशिक्षित व्यक्ति से बात करें: भारत में टेली-मानस को 14416 पर कॉल करें (मुफ़्त, 24 घंटे), या किसी स्थानीय हेल्पलाइन से संपर्क करें।',
        ],
        emergency:
          'अगर आप या कोई और खतरे में है, तो अभी इमरजेंसी नंबर पर कॉल करें: भारत में 112, UAE में 999 (पुलिस) या 998 (एम्बुलेंस), यूरोप के ज़्यादातर हिस्सों में 112, या अमेरिका में 911।',
      },
    },
    consentGate: {
      loading: 'लोड हो रहा है…',
      copy: {
        CAMERA: {
          title: 'कैमरे की इजाज़त चाहिए',
          description:
            'इस जाँच में आपके कैमरे से ली गई एक फ़ोटो देखी जाती है — जब तक आप उसे जमा न करें, कुछ भी सेव नहीं होता।',
          allow: 'कैमरे की इजाज़त दें',
        },
        MICROPHONE: {
          title: 'माइक्रोफ़ोन की इजाज़त चाहिए',
          description:
            'इस जाँच में एक छोटी रिकॉर्डिंग से आपकी आवाज़ समझी जाती है — जब तक आप उसे जमा न करें, कुछ भी सेव नहीं होता।',
          allow: 'माइक्रोफ़ोन की इजाज़त दें',
        },
      },
      notNow: 'अभी नहीं',
      skipNote: 'जब चाहें छोड़ दें — आप जो जाँचें पूरी करेंगे, उन्हीं पर आपका स्कोर बनेगा।',
    },
    aiConsentGate: {
      loading: 'लोड हो रहा है…',
      title: 'AI विश्लेषण की इजाज़त दें?',
      bodyBefore:
        'आपके नतीजे निकालने और चैट में जवाब देने के लिए आपके जवाब, फ़ोटो, आवाज़ की रिकॉर्डिंग और चैट मैसेज Anthropic (अमेरिका) को भेजे जाते हैं, जो कंपनी हमारा AI चलाती है। इनका इस्तेमाल सिर्फ़ आपका नतीजा या जवाब तैयार करने के लिए होता है। आप यह इजाज़त कभी भी ',
      settingsLink: 'प्राइवेसी सेटिंग्स',
      bodyBetween: ' में जाकर वापस ले सकते हैं। ज़्यादा जानकारी के लिए हमारी ',
      policyLink: 'प्राइवेसी पॉलिसी',
      bodyAfter: ' देखें।',
      saveError: 'हम आपकी पसंद सेव नहीं कर पाए। कृपया फिर से कोशिश करें।',
      notNow: 'अभी नहीं',
      allow: 'AI विश्लेषण की इजाज़त दें',
      note: 'इसकी इजाज़त दिए बिना भी आप सवालों के जवाब दे सकते हैं और फ़ोटो या रिकॉर्डिंग ले सकते हैं।',
    },
    voice: {
      instructions: [
        'कोई शांत जगह चुनें और डिवाइस को हाथ भर की दूरी पर रखें।',
        'आम तौर से थोड़ा ज़ोर से बोलें, और हर शब्द साफ़-साफ़ बोलें।',
        'पूरा पैराग्राफ़ अपनी आम रफ़्तार से पढ़ें — जल्दबाज़ी न करें।',
      ],
      goLine: 'रिकॉर्डिंग शुरू — अब पढ़ना शुरू करें।',
      passage:
        '"आज सुबह चेहरे पर धूप गुनगुनी लग रही थी, और दिन की शुरुआत के लिए मन तैयार था। ' +
        'एक कप चाय बनाई, एक दोस्त का हालचाल पूछा, और फिर अपने कामों की शुरुआत की।"',
      beforeYouStart: 'शुरू करने से पहले',
      readPassage: 'नीचे दिया पैराग्राफ़ ज़ोर से पढ़ें:',
      listenBack: 'जमा करने से पहले एक बार सुन लें:',
      levelWarning: {
        quiet: 'आपकी आवाज़ धीमी आई',
        loud: 'आपकी आवाज़ इतनी तेज़ थी कि साफ़ नहीं आई',
      },
      retakeIfUnclear: (warning: string) => `${warning}। अगर साफ़ न लगे तो फिर से रिकॉर्ड करें।`,
      retake: 'फिर से रिकॉर्ड करें',
      uploading: 'अपलोड हो रहा है…',
      useRecording: 'यही रिकॉर्डिंग भेजें',
      startingMic: 'माइक्रोफ़ोन चालू हो रहा है…',
      tapBelow: 'नीचे टैप करें — पहले निर्देश बोलकर सुनाए जाएँगे।',
      listening: 'निर्देश सुनें…',
      recording: (elapsed: number, max: number) => `रिकॉर्डिंग… ${elapsed} / ${max} सेकंड`,
      levelHints: {
        silent: 'आपकी आवाज़ नहीं आ रही — ज़ोर से पढ़ना शुरू करें',
        quiet: 'थोड़ा ज़ोर से और साफ़ बोलें',
        loud: 'थोड़ा धीरे — माइक के लिए आवाज़ बहुत तेज़ है',
      },
      meterLabel: 'माइक्रोफ़ोन की आवाज़ का स्तर',
      playAndStart: 'निर्देश सुनें और शुरू करें',
      preparing: 'तैयारी हो रही है…',
      skip: 'सीधे रिकॉर्डिंग शुरू करें',
      stop: 'रिकॉर्डिंग रोकें',
    },
  },
};
