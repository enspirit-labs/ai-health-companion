import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.
// Strings for the camera-based assessments: Face, Eye, Skin, Teeth and Posture
// capture screens, plus the Eye flow's contrast check and screen-comfort questions.

type Side = 'left' | 'right';

/**
 * Some guidance text is produced in English by pure helpers outside the
 * components (lib/cv/teeth-capture-guidance.ts, lib/media/user-media.ts) and
 * shared with other screens. Rather than change those helpers, the component
 * translates their output at the point it is shown or spoken. English passes
 * it through unchanged; another language looks it up and falls back to the
 * English text for anything it does not know.
 */
const passThrough = (text: string) => text;
const lookup = (table: Record<string, string>) => (text: string) => table[text] ?? text;

const en = {
  common: {
    closeCamera: 'Close camera',
    livePreview: 'Live camera preview',
    capturedPhoto: 'Captured photo',
    capturePhoto: 'Capture photo',
    retake: 'Retake',
    uploading: 'Uploading…',
    usePhoto: 'Use this photo',
    startingCamera: 'Starting camera…',
    initializing: 'Initializing…',
    capturingIn: 'Capturing in',
    initializingVision: 'Initializing AI Vision…',
    loadingFaceTracking: 'Loading face tracking…',
    scanningCamera: 'Scanning camera…',
    allowCamera: 'Please allow camera access.',
    /** Spoken and shown once every check has held long enough to capture. */
    readyToCapture: 'Great — hold steady, you can capture now',
    photoStep: (n: number, total: number) => `Photo ${n} of ${total}`,
    getMyResult: 'Get my result',
    /** Camera/microphone and model-loading errors shown by MediaErrorState. */
    mediaError: passThrough,
  },
  faceCapture: {
    centerTarget: "Center what you'd like scanned inside the circle",
    positionInCircle: 'Position yourself inside the circle',
    holdSteady: 'Hold steady…',
  },
  faceMesh: {
    reject: {
      frontal: 'Please face the camera directly.',
      faceTooSmall: 'Move closer so your face fills more of the circle.',
      faceTooBig: 'Move back a little.',
      clipped: 'Center your face in the frame.',
      eyeSymmetry: 'Please face the camera directly.',
      mouthNotOpen: 'Please open your mouth wider and extend your tongue.',
      occluded: 'Make sure nothing is blocking your mouth.',
      faceSize: 'Move closer or further so your face fills the circle.',
      faceBlocked: 'Your face is blocked. Please make sure your face is fully visible.',
      eyesOutOfFrame: 'Keep both eyes fully inside the frame.',
      headTilted: 'Please level your head — try not to tilt it to either side.',
      blurry: 'Hold still — the image looks blurry.',
      turnLeftMore: 'Please turn your head further to the left.',
      turnRightMore: 'Please turn your head further to the right.',
      multipleFaces: 'More than one person is in frame. Please make sure you are the only person visible.',
      notLive: 'We can’t confirm a live person. Please use your own live camera — photos, screens and paused videos aren’t accepted.',
      awaitingBlink: 'Please blink naturally so we can confirm you’re live.',
    },
    lighting: {
      too_dark: "It's too dark. Please move to a brighter area.",
      too_bright: 'Lighting is too bright/washed out. Please reduce direct light or move away from strong backlight.',
      uneven: 'Lighting is uneven on your face. Please face a light source directly or reduce shadows from one side.',
      backlit: "You're backlit — try facing a window or light source instead of having it behind you.",
    },
    positionFace: 'Position your face inside the circle',
    captured: 'Image captured successfully. Analyzing…',
    chips: {
      face: 'Face',
      eyes: 'Eyes',
      pose: 'Pose',
      distance: 'Distance',
      light: 'Light',
      mouth: 'Mouth',
      jaw: 'Jaw',
      focus: 'Focus',
      live: 'Live',
    },
    verified: 'Verification successful',
    analyzingFace: 'Analyzing your face',
    allSet: "You're all set",
    wontTakeLong: "This won't take long",
    verifiedSr: 'Verification successful.',
    checksPassed: (passed: number, total: number) => `${passed} of ${total} checks passed.`,
    /** Face region the scan highlight is pointing at, by SCAN_CATEGORIES key. A region name, never a finding. */
    scanCategories: {
      underEye: 'Under-Eye Area',
      skinTone: 'Skin Tone',
      texture: 'Skin Texture',
      tZone: 'T-Zone',
    } as Record<string, string>,
  },
  teeth: {
    positionFace: 'Position your face inside the frame.',
    captured: 'Image captured successfully. Analyzing your teeth…',
    capturedAlt: 'Captured photo of teeth',
    teethVisible: 'Teeth visible',
    teethVisibleReady: 'Teeth visible — ready to capture.',
    positionMouth: 'Position your mouth in view.',
    mouthArea: 'Mouth Area',
    /** Live instruction from evaluateTeethCaptureFrame. */
    instruction: passThrough,
  },
  posture: {
    reject: {
      back: 'Your back is facing the camera. Please turn around to face the camera.',
      side: 'You appear to be sideways. Please face the camera directly.',
      eyes: 'Make sure both your eyes are visible.',
      ears: 'Turn to face the camera so both ears are equally visible.',
      shouldersHips: 'Step back so your shoulders and hips are both visible.',
      tilt: 'Stand up straight and level your shoulders.',
      distanceTooFar: 'Step closer so your body fills more of the frame.',
      distanceTooClose: 'Step back so your whole body is visible.',
    },
    backView: 'We can no longer see your face. Please turn back slightly so your side profile is visible.',
    notTurned: (side: Side) => `Turn your body to show your ${side} side to the camera.`,
    wrongSide: (side: Side) =>
      `That's your ${side === 'left' ? 'right' : 'left'} side — please turn the other way to show your ${side} side instead.`,
    nearSideHidden: (side: Side) => `Step back so your ${side} shoulder and hip are both clearly visible.`,
    lighting: {
      too_dark: "It's too dark. Please move to a brighter area.",
      too_bright: 'Lighting is too bright/washed out. Please reduce direct light or move away from strong backlight.',
      uneven: 'Lighting is uneven. Please face a light source directly or reduce shadows from one side.',
      backlit: "You're backlit — try facing a window or light source instead of having it behind you.",
    },
    /** Same text as occupancy.ts's CROWDED_HINT. */
    crowded: 'Only one person should be in frame — please ask others to step away',
    standUpright: 'Please face the camera and stand upright.',
    captured: 'Image captured successfully. Analyzing your posture…',
    loadingPose: 'Loading pose tracking…',
    head: 'Head',
    turn: 'Turn',
    torso: 'Torso',
    position: 'Position',
    arms: 'Arms',
    legs: 'Legs',
    defaultFront: 'Step back so your head, torso, arms, and legs are all visible',
    defaultSide: (side: Side) => `Turn to show your ${side} side, with your whole body visible`,
  },
  postureFlow: {
    steps: {
      front: 'Stand facing the camera, arms relaxed at your sides',
      left: 'Turn to your left side, keep your posture natural',
      right: 'Turn to your right side, keep your posture natural',
    },
    complete: 'All photos captured. Ready to see your result.',
  },
  eyeFlow: {
    directions: {
      center: 'Look straight ahead at the camera',
      left: 'Turn your head slightly to look left',
      right: 'Turn your head slightly to look right',
    },
    complete: 'All photos and checks complete. Ready to see your result.',
  },
  contrast: {
    title: 'Contrast sensitivity check',
    intro: 'The letter below will get fainter each round. Type what you see for as long as you can.',
    check: 'Check',
    cantSee: "Can't see it",
  },
  screenComfort: {
    eyebrow: 'Screen-comfort habits',
    questions: {
      grittiness: 'Do your eyes feel scratchy after a long stretch of screen time?',
      burning: 'Do your eyes sting after reading or screen work?',
      lightSensitivity: 'Do bright screens or lights feel uncomfortable?',
      screenDiscomfort: 'Do your eyes feel tired after screen use?',
      blurryByEvening: 'Does focusing on your screen feel harder by the end of the day?',
    } as Record<string, string>,
    /** Answer labels by stored value (0 = Never … 4 = Always). */
    frequency: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
    continue: 'Continue',
    done: 'Done',
  },
};

const LEFT_RIGHT_HI: Record<Side, { fem: string; masc: string }> = {
  left: { fem: 'बाईं', masc: 'बायाँ' },
  right: { fem: 'दाईं', masc: 'दायाँ' },
};

const MEDIA_ERRORS_HI: Record<string, string> = {
  'Could not access your camera. This requires a secure connection (HTTPS or localhost) and browser permission.':
    'आपका कैमरा नहीं खुल सका। इसके लिए सुरक्षित कनेक्शन (HTTPS या localhost) और ब्राउज़र की अनुमति ज़रूरी है।',
  'Could not access your microphone. This requires a secure connection (HTTPS or localhost) and browser permission.':
    'आपका माइक्रोफ़ोन नहीं खुल सका। इसके लिए सुरक्षित कनेक्शन (HTTPS या localhost) और ब्राउज़र की अनुमति ज़रूरी है।',
  "Camera access was denied. Enable it in your browser's site settings to continue.":
    'कैमरे की अनुमति नहीं मिली। आगे बढ़ने के लिए ब्राउज़र की साइट सेटिंग में इसे चालू करें।',
  "Microphone access was denied. Enable it in your browser's site settings to continue.":
    'माइक्रोफ़ोन की अनुमति नहीं मिली। आगे बढ़ने के लिए ब्राउज़र की साइट सेटिंग में इसे चालू करें।',
  'No camera was found on this device.': 'इस डिवाइस पर कोई कैमरा नहीं मिला।',
  'No microphone was found on this device.': 'इस डिवाइस पर कोई माइक्रोफ़ोन नहीं मिला।',
  'Could not access your camera. Check your browser permissions.': 'आपका कैमरा नहीं खुल सका। ब्राउज़र की अनुमतियाँ जाँचें।',
  'Could not access your microphone. Check your browser permissions.': 'आपका माइक्रोफ़ोन नहीं खुल सका। ब्राउज़र की अनुमतियाँ जाँचें।',
  'Could not load the face-tracking model. Try reloading the page.': 'फ़ेस ट्रैकिंग मॉडल लोड नहीं हो सका। पेज दोबारा लोड करके देखें।',
  'Could not load the pose-tracking model. Try reloading the page.': 'पोज़ ट्रैकिंग मॉडल लोड नहीं हो सका। पेज दोबारा लोड करके देखें।',
};

const TEETH_INSTRUCTIONS_HI: Record<string, string> = {
  'Camera resolution is too low — use a camera with at least 720p.': 'कैमरे की क्वालिटी कम है — कम से कम 720p वाला कैमरा इस्तेमाल करें।',
  'Make sure only one person is in frame.': 'ध्यान दें कि फ़्रेम में सिर्फ़ एक ही व्यक्ति हो।',
  'Center your face in the frame.': 'चेहरा फ़्रेम के बीच में लाएँ।',
  'Center your face.': 'चेहरा बीच में लाएँ।',
  'Straighten your head.': 'सिर सीधा रखें।',
  'Move closer to the camera.': 'कैमरे के थोड़ा पास आएँ।',
  'Move back from the camera.': 'कैमरे से थोड़ा पीछे जाएँ।',
  'Move back so your whole mouth is visible.': 'थोड़ा पीछे जाएँ, ताकि पूरा मुँह दिखे।',
  'Open your mouth wider.': 'मुँह थोड़ा और खोलें।',
  'Improve the lighting.': 'लाइट थोड़ी बेहतर करें।',
  'Hold still.': 'स्थिर रहें।',
  'Perfect! Hold still while we capture your image.': 'बढ़िया! फ़ोटो लेते समय स्थिर रहें।',
};

export const cameraAssessmentMessages: Messages<typeof en> = {
  en,
  hi: {
    common: {
      closeCamera: 'कैमरा बंद करें',
      livePreview: 'कैमरे का लाइव प्रीव्यू',
      capturedPhoto: 'ली गई फ़ोटो',
      capturePhoto: 'फ़ोटो लें',
      retake: 'दोबारा लें',
      uploading: 'अपलोड हो रही है…',
      usePhoto: 'यही फ़ोटो इस्तेमाल करें',
      startingCamera: 'कैमरा चालू हो रहा है…',
      initializing: 'शुरू हो रहा है…',
      capturingIn: 'फ़ोटो लेने में',
      initializingVision: 'AI विज़न शुरू हो रहा है…',
      loadingFaceTracking: 'फ़ेस ट्रैकिंग लोड हो रही है…',
      scanningCamera: 'कैमरा खोजा जा रहा है…',
      allowCamera: 'कृपया कैमरे की अनुमति दें।',
      readyToCapture: 'बढ़िया — स्थिर रहें, अब फ़ोटो ले सकते हैं',
      photoStep: (n: number, total: number) => `${total} में से फ़ोटो ${n}`,
      getMyResult: 'मेरा नतीजा देखें',
      mediaError: lookup(MEDIA_ERRORS_HI),
    },
    faceCapture: {
      centerTarget: 'जिस हिस्से को स्कैन करना है, उसे गोले के बीच में लाएँ',
      positionInCircle: 'खुद को गोले के अंदर लाएँ',
      holdSteady: 'स्थिर रहें…',
    },
    faceMesh: {
      reject: {
        frontal: 'कृपया सीधे कैमरे की तरफ़ देखें।',
        faceTooSmall: 'थोड़ा पास आएँ, ताकि चेहरा गोले में ज़्यादा भरे।',
        faceTooBig: 'थोड़ा पीछे जाएँ।',
        clipped: 'चेहरा फ़्रेम के बीच में लाएँ।',
        eyeSymmetry: 'कृपया सीधे कैमरे की तरफ़ देखें।',
        mouthNotOpen: 'कृपया मुँह और खोलें और जीभ बाहर निकालें।',
        occluded: 'ध्यान दें कि मुँह के आगे कुछ न हो।',
        faceSize: 'आगे या पीछे होकर चेहरे को गोले में भरें।',
        faceBlocked: 'आपका चेहरा ढका हुआ है। कृपया पूरा चेहरा दिखने दें।',
        eyesOutOfFrame: 'दोनों आँखें पूरी तरह फ़्रेम के अंदर रखें।',
        headTilted: 'कृपया सिर सीधा रखें — किसी भी तरफ़ न झुकाएँ।',
        blurry: 'स्थिर रहें — फ़ोटो धुँधली आ रही है।',
        turnLeftMore: 'कृपया सिर थोड़ा और बाईं तरफ़ घुमाएँ।',
        turnRightMore: 'कृपया सिर थोड़ा और दाईं तरफ़ घुमाएँ।',
        multipleFaces: 'फ़्रेम में एक से ज़्यादा लोग हैं। कृपया ध्यान दें कि सिर्फ़ आप ही दिखें।',
        notLive:
          'हम पक्का नहीं कर पा रहे कि कैमरे के सामने आप ख़ुद हैं। कृपया अपना लाइव कैमरा इस्तेमाल करें — फ़ोटो, स्क्रीन या रुके हुए वीडियो नहीं चलेंगे।',
        awaitingBlink: 'कृपया आराम से पलक झपकाएँ, ताकि हम पक्का कर सकें कि आप लाइव हैं।',
      },
      lighting: {
        too_dark: 'बहुत अँधेरा है। कृपया ज़्यादा रोशनी वाली जगह पर जाएँ।',
        too_bright: 'लाइट बहुत तेज़ है। कृपया सीधी लाइट कम करें या पीछे की तेज़ रोशनी से हटें।',
        uneven: 'चेहरे पर लाइट बराबर नहीं पड़ रही। कृपया लाइट की तरफ़ मुँह करें या एक तरफ़ की परछाईं कम करें।',
        backlit: 'लाइट आपके पीछे है — खिड़की या लाइट की तरफ़ मुँह करके बैठें।',
      },
      positionFace: 'अपना चेहरा गोले के अंदर लाएँ',
      captured: 'फ़ोटो ले ली गई। अब इसे देखा जा रहा है…',
      chips: {
        face: 'चेहरा',
        eyes: 'आँखें',
        pose: 'पोज़',
        distance: 'दूरी',
        light: 'लाइट',
        mouth: 'मुँह',
        jaw: 'जबड़ा',
        focus: 'फ़ोकस',
        live: 'लाइव',
      },
      verified: 'जाँच पूरी हुई',
      analyzingFace: 'आपका चेहरा देखा जा रहा है',
      allSet: 'सब तैयार है',
      wontTakeLong: 'बस थोड़ी देर',
      verifiedSr: 'जाँच पूरी हुई।',
      checksPassed: (passed: number, total: number) => `${total} में से ${passed} जाँचें पूरी हुईं।`,
      scanCategories: {
        underEye: 'आँखों के नीचे का हिस्सा',
        skinTone: 'त्वचा का रंग',
        texture: 'त्वचा की बनावट',
        tZone: 'टी-ज़ोन',
      },
    },
    teeth: {
      positionFace: 'अपना चेहरा फ़्रेम के अंदर लाएँ।',
      captured: 'फ़ोटो ले ली गई। अब आपके दाँत देखे जा रहे हैं…',
      capturedAlt: 'दाँतों की ली गई फ़ोटो',
      teethVisible: 'दाँत दिख रहे हैं',
      teethVisibleReady: 'दाँत दिख रहे हैं — फ़ोटो लेने के लिए तैयार।',
      positionMouth: 'मुँह को कैमरे के सामने लाएँ।',
      mouthArea: 'मुँह का हिस्सा',
      instruction: lookup(TEETH_INSTRUCTIONS_HI),
    },
    posture: {
      reject: {
        back: 'आपकी पीठ कैमरे की तरफ़ है। कृपया घूमकर कैमरे की तरफ़ मुँह करें।',
        side: 'लगता है आप तिरछे खड़े हैं। कृपया सीधे कैमरे की तरफ़ मुँह करें।',
        eyes: 'ध्यान दें कि आपकी दोनों आँखें दिखें।',
        ears: 'कैमरे की तरफ़ ऐसे मुड़ें कि दोनों कान बराबर दिखें।',
        shouldersHips: 'थोड़ा पीछे जाएँ, ताकि कंधे और कूल्हे दोनों दिखें।',
        tilt: 'सीधे खड़े हों और कंधे बराबर रखें।',
        distanceTooFar: 'थोड़ा पास आएँ, ताकि शरीर फ़्रेम में ज़्यादा भरे।',
        distanceTooClose: 'थोड़ा पीछे जाएँ, ताकि पूरा शरीर दिखे।',
      },
      backView: 'अब आपका चेहरा नहीं दिख रहा। कृपया थोड़ा वापस मुड़ें, ताकि आपकी साइड प्रोफ़ाइल दिखे।',
      notTurned: (side: Side) => `शरीर को ऐसे घुमाएँ कि आपकी ${LEFT_RIGHT_HI[side].fem} तरफ़ कैमरे को दिखे।`,
      wrongSide: (side: Side) =>
        `यह आपकी ${LEFT_RIGHT_HI[side === 'left' ? 'right' : 'left'].fem} तरफ़ है — कृपया दूसरी तरफ़ मुड़ें और अपनी ${LEFT_RIGHT_HI[side].fem} तरफ़ दिखाएँ।`,
      nearSideHidden: (side: Side) =>
        `थोड़ा पीछे जाएँ, ताकि आपका ${LEFT_RIGHT_HI[side].masc} कंधा और कूल्हा दोनों साफ़ दिखें।`,
      lighting: {
        too_dark: 'बहुत अँधेरा है। कृपया ज़्यादा रोशनी वाली जगह पर जाएँ।',
        too_bright: 'लाइट बहुत तेज़ है। कृपया सीधी लाइट कम करें या पीछे की तेज़ रोशनी से हटें।',
        uneven: 'लाइट बराबर नहीं पड़ रही। कृपया लाइट की तरफ़ मुँह करें या एक तरफ़ की परछाईं कम करें।',
        backlit: 'लाइट आपके पीछे है — खिड़की या लाइट की तरफ़ मुँह करके खड़े हों।',
      },
      crowded: 'फ़्रेम में सिर्फ़ एक ही व्यक्ति होना चाहिए — कृपया बाकी लोगों से हटने को कहें',
      standUpright: 'कृपया कैमरे की तरफ़ मुँह करके सीधे खड़े हों।',
      captured: 'फ़ोटो ले ली गई। अब आपका पोस्चर देखा जा रहा है…',
      loadingPose: 'पोज़ ट्रैकिंग लोड हो रही है…',
      head: 'सिर',
      turn: 'घुमाव',
      torso: 'धड़',
      position: 'पोज़िशन',
      arms: 'बाँहें',
      legs: 'पैर',
      defaultFront: 'थोड़ा पीछे जाएँ, ताकि सिर, धड़, बाँहें और पैर सब दिखें',
      defaultSide: (side: Side) => `अपनी ${LEFT_RIGHT_HI[side].fem} तरफ़ दिखाएँ, पूरा शरीर फ़्रेम में रखें`,
    },
    postureFlow: {
      steps: {
        front: 'कैमरे की तरफ़ मुँह करके खड़े हों, बाँहें ढीली छोड़कर बगल में रखें',
        left: 'बाईं तरफ़ मुड़ें, शरीर को सहज रखें',
        right: 'दाईं तरफ़ मुड़ें, शरीर को सहज रखें',
      },
      complete: 'सारी फ़ोटो ले ली गईं। अब आप अपना नतीजा देख सकते हैं।',
    },
    eyeFlow: {
      directions: {
        center: 'सीधे कैमरे की तरफ़ देखें',
        left: 'सिर थोड़ा घुमाकर बाईं तरफ़ देखें',
        right: 'सिर थोड़ा घुमाकर दाईं तरफ़ देखें',
      },
      complete: 'सारी फ़ोटो और जाँचें पूरी हो गईं। अब आप अपना नतीजा देख सकते हैं।',
    },
    contrast: {
      title: 'हल्के अक्षर पहचानने की जाँच',
      intro: 'नीचे दिया अंग्रेज़ी अक्षर हर बार और हल्का होता जाएगा। जब तक दिखे, जो अक्षर दिख रहा है उसे टाइप करें।',
      check: 'जाँचें',
      cantSee: 'नहीं दिख रहा',
    },
    screenComfort: {
      eyebrow: 'स्क्रीन इस्तेमाल की आदतें',
      questions: {
        grittiness: 'देर तक स्क्रीन देखने के बाद क्या आँखों में किरकिरापन लगता है?',
        burning: 'पढ़ने या स्क्रीन पर काम करने के बाद क्या आँखों में चुभन होती है?',
        lightSensitivity: 'क्या तेज़ स्क्रीन या तेज़ रोशनी से परेशानी होती है?',
        screenDiscomfort: 'स्क्रीन इस्तेमाल करने के बाद क्या आँखें थकी हुई लगती हैं?',
        blurryByEvening: 'दिन ख़त्म होते-होते क्या स्क्रीन पर नज़र टिकाना मुश्किल लगने लगता है?',
      },
      frequency: ['कभी नहीं', 'बहुत कम', 'कभी-कभी', 'अक्सर', 'हमेशा'],
      continue: 'आगे बढ़ें',
      done: 'हो गया',
    },
  },
};
