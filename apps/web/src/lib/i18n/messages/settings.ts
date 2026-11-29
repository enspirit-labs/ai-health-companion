import { PERSONAL_GOAL_DESCRIPTIONS, PERSONAL_GOAL_LABELS, type ConsentType, type PersonalGoal } from '@aidoctor/shared';

import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.
//
// My goals, Privacy settings and Your data screens. Links are rendered as
// `${before}<link>${link}</link>${after}` so word order can differ by language.

const en = {
  /** Sign-in prompt and privacy-policy line shared by Privacy settings and Your data. */
  shared: {
    loading: 'Loading…',
    signIn: 'Sign in',
    privacyPolicyBefore: 'Read our ',
    privacyPolicyLink: 'privacy policy',
    privacyPolicyAfter: '.',
  },
  // Goal wording needs clinician review.
  goals: {
    title: 'My goals',
    description: "Pick one or two things you'd like to focus on. You can change them any time.",
    loading: 'Loading your goals…',
    error: 'Could not load your goals.',
    listLabel: 'Goals',
    /** English is the shared map itself, so it can never drift from the server. */
    labels: PERSONAL_GOAL_LABELS as Record<PersonalGoal, string>,
    descriptions: PERSONAL_GOAL_DESCRIPTIONS as Record<PersonalGoal, string>,
    chosen: (n: number, max: number) => `${n} of ${max} chosen`,
    saveError: "We couldn't save your goals. Please try again.",
    saved: 'Your goals are saved.',
    saving: 'Saving…',
    save: 'Save goals',
  },
  // Consent wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
  privacy: {
    title: 'Privacy settings',
    description: 'Choose what this app may use. Turning something off takes effect straight away.',
    signInAfter: ' to manage your privacy settings.',
    toggles: {
      CAMERA: {
        label: 'Camera',
        description: 'Lets visual assessments capture photos or short clips with your camera.',
      },
      MICROPHONE: {
        label: 'Microphone',
        description: 'Lets the voice assessment record a short clip with your microphone.',
      },
      DATA_PROCESSING: {
        label: 'AI analysis',
        description:
          'Your answers, photos, voice recordings and chat messages are sent to Anthropic (USA) so the AI can analyse them and reply. Turn this off and the AI result and coach chat stop working until you allow it again.',
      },
    } as Record<Extract<ConsentType, 'CAMERA' | 'MICROPHONE' | 'DATA_PROCESSING'>, { label: string; description: string }>,
    saveError: "We couldn't save that change. Please try again.",
  },
  // Wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
  data: {
    title: 'Your data',
    description: 'Control the information this app keeps about you.',
    signInAfter: ' to manage your data.',
    exportHeading: 'Download my data',
    exportDescription:
      'Get a copy of your profile, consents, assessments and scores, reports and chat history as a JSON file. Photos and recordings are not included in the file.',
    exportPreparing: 'Preparing…',
    exportButton: 'Download my data',
    exportError: "We couldn't prepare your download. Please try again.",
    deleteHeading: 'Delete my data',
    deleteDescription:
      'This permanently deletes your account and everything linked to it: your profile, answers, scores, reports, chat history, goals, and any photos or recordings we stored. It cannot be undone.',
    deleteButton: 'Delete my data',
    dialogTitle: 'Delete your account and all your data?',
    /** `word` is the confirmation word (DELETE); it is typed as-is in every language. */
    dialogDescription: (word: string) => `This cannot be undone. Type ${word} and enter your password to confirm.`,
    confirmationLabel: (word: string) => `Type ${word} to confirm`,
    passwordLabel: 'Your password',
    cancel: 'Cancel',
    deleting: 'Deleting…',
    confirmDelete: 'Permanently delete',
  },
};

export const settingsMessages: Messages<typeof en> = {
  en,
  hi: {
    shared: {
      loading: 'लोड हो रहा है…',
      signIn: 'साइन इन करें',
      privacyPolicyBefore: 'हमारी ',
      privacyPolicyLink: 'प्राइवेसी पॉलिसी',
      privacyPolicyAfter: ' पढ़ें।',
    },
    goals: {
      title: 'मेरे लक्ष्य',
      description: 'एक या दो चीज़ें चुनें जिन पर आप ध्यान देना चाहते हैं। आप इन्हें कभी भी बदल सकते हैं।',
      loading: 'आपके लक्ष्य लोड हो रहे हैं…',
      error: 'आपके लक्ष्य लोड नहीं हो सके।',
      listLabel: 'लक्ष्य',
      labels: {
        MOVEMENT: 'ज़्यादा चलना-फिरना',
        SLEEP: 'बेहतर नींद',
        STRESS: 'ज़्यादा शांत महसूस करना',
        HYDRATION: 'ज़्यादा पानी पीना',
        SELF_CARE: 'अपना ख़याल रखना',
      },
      descriptions: {
        MOVEMENT: 'हफ़्ते भर ज़्यादा एक्टिव रहने के छोटे-छोटे तरीके।',
        SLEEP: 'हल्की-फुल्की आदतें जो दिन के अंत में सुकून और आराम दिलाएँ।',
        STRESS: 'शांत दिन के लिए छोटे ब्रेक और रोज़ के तरीके।',
        HYDRATION: 'पानी पास रखने के लिए आसान रिमाइंडर।',
        SELF_CARE: 'छोटी-छोटी चीज़ें जिनमें आप सबसे पहले हों।',
      },
      chosen: (n: number, max: number) => `${max} में से ${n} चुने गए`,
      saveError: 'हम आपके लक्ष्य सेव नहीं कर पाए। कृपया फिर से कोशिश करें।',
      saved: 'आपके लक्ष्य सेव हो गए हैं।',
      saving: 'सेव हो रहा है…',
      save: 'लक्ष्य सेव करें',
    },
    // Wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
    privacy: {
      title: 'प्राइवेसी सेटिंग्स',
      description: 'चुनें कि यह ऐप किन चीज़ों का इस्तेमाल कर सकता है। कुछ भी बंद करने पर वह तुरंत लागू हो जाता है।',
      signInAfter: ' और अपनी प्राइवेसी सेटिंग्स संभालें।',
      toggles: {
        CAMERA: {
          label: 'कैमरा',
          description: 'फ़ोटो और वीडियो वाली जाँचों को आपके कैमरे से फ़ोटो या छोटी क्लिप लेने देता है।',
        },
        MICROPHONE: {
          label: 'माइक्रोफ़ोन',
          description: 'आवाज़ की जाँच को आपके माइक्रोफ़ोन से एक छोटी क्लिप रिकॉर्ड करने देता है।',
        },
        DATA_PROCESSING: {
          label: 'AI से जाँच',
          description:
            'आपके जवाब, फ़ोटो, आवाज़ की रिकॉर्डिंग और चैट मैसेज Anthropic (अमेरिका) को भेजे जाते हैं, ताकि AI उन्हें समझकर जवाब दे सके। इसे बंद करने पर AI का नतीजा और कोच चैट तब तक काम नहीं करेंगे, जब तक आप इसे फिर से चालू नहीं करते।',
        },
      },
      saveError: 'हम यह बदलाव सेव नहीं कर पाए। कृपया फिर से कोशिश करें।',
    },
    // Wording: reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes.
    data: {
      title: 'आपका डेटा',
      description: 'यह ऐप आपके बारे में जो जानकारी रखता है, उसे आप खुद संभालें।',
      signInAfter: ' और अपना डेटा संभालें।',
      exportHeading: 'मेरा डेटा डाउनलोड करें',
      exportDescription:
        'अपनी प्रोफ़ाइल, सहमतियों, जाँचों और स्कोर, रिपोर्ट और चैट हिस्ट्री की एक कॉपी JSON फ़ाइल के रूप में पाएँ। फ़ोटो और रिकॉर्डिंग इस फ़ाइल में शामिल नहीं हैं।',
      exportPreparing: 'तैयार हो रहा है…',
      exportButton: 'मेरा डेटा डाउनलोड करें',
      exportError: 'हम आपका डाउनलोड तैयार नहीं कर पाए। कृपया फिर से कोशिश करें।',
      deleteHeading: 'मेरा डेटा मिटाएँ',
      deleteDescription:
        'इससे आपका अकाउंट और उससे जुड़ी हर चीज़ हमेशा के लिए मिट जाती है: आपकी प्रोफ़ाइल, जवाब, स्कोर, रिपोर्ट, चैट हिस्ट्री, लक्ष्य, और हमारे पास रखी कोई भी फ़ोटो या रिकॉर्डिंग। इसे वापस नहीं लाया जा सकता।',
      deleteButton: 'मेरा डेटा मिटाएँ',
      dialogTitle: 'अपना अकाउंट और अपना सारा डेटा मिटाएँ?',
      dialogDescription: (word: string) =>
        `इसे वापस नहीं लाया जा सकता। पक्का करने के लिए ${word} टाइप करें और अपना पासवर्ड डालें।`,
      confirmationLabel: (word: string) => `पक्का करने के लिए ${word} टाइप करें`,
      passwordLabel: 'आपका पासवर्ड',
      cancel: 'रद्द करें',
      deleting: 'मिटाया जा रहा है…',
      confirmDelete: 'हमेशा के लिए मिटाएँ',
    },
  },
};
