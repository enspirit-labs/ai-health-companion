import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 26 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.
// Consent wording, English and Hindi, approved by the privacy owner, 26 Nov 2026.

const en = {
  title: 'Create your account',
  description: 'Start your guided wellness assessment.',
  fullName: 'Full name',
  email: 'Email',
  password: 'Password',
  confirmPassword: 'Confirm password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  showConfirmPassword: 'Show confirm password',
  hideConfirmPassword: 'Hide confirm password',
  deviceNote:
    'Some assessments use your camera or microphone. You can change these later, and nothing is captured without asking again first.',
  consentCamera: 'I consent to camera access for visual assessments',
  consentMicrophone: 'I consent to microphone access for voice assessments',
  consentAiProcessing:
    'I agree that my answers, photos and chat messages are sent to Anthropic (USA) so the AI can analyse them and reply. I can withdraw this at any time in Settings. (Optional.)',
  confirmedAdult: 'I am 18 or older',
  acceptBefore: 'I accept the',
  terms: 'terms',
  and: 'and',
  privacyPolicy: 'privacy policy',
  acceptAfter: ', and understand this app provides wellness self-checks only and is not a medical service',
  submit: 'Create account',
  submitting: 'Creating account…',
  haveAccount: 'Already have an account?',
  signIn: 'Sign in',
  /**
   * The sign-up schema's validation messages (from @aidoctor/shared), keyed by
   * their English text; keep in step with SignupSchema. A message missing here
   * is shown in English.
   */
  validation: {
    'Enter your full name': 'Enter your full name',
    'Enter a valid email': 'Enter a valid email',
    'Password must be at least 8 characters': 'Password must be at least 8 characters',
    'Password must include an uppercase letter': 'Password must include an uppercase letter',
    'Password must include a lowercase letter': 'Password must include a lowercase letter',
    'Password must include a number': 'Password must include a number',
    'Passwords do not match': 'Passwords do not match',
    'You must confirm you are 18 or older to continue': 'You must confirm you are 18 or older to continue',
    'You must accept the terms to continue': 'You must accept the terms to continue',
  } as Record<string, string>,
};

export const signupMessages: Messages<typeof en> = {
  en,
  hi: {
    title: 'अपना अकाउंट बनाएँ',
    description: 'अपनी गाइडेड वेलनेस जाँच शुरू करें।',
    fullName: 'पूरा नाम',
    email: 'ईमेल',
    password: 'पासवर्ड',
    confirmPassword: 'पासवर्ड दोबारा लिखें',
    showPassword: 'पासवर्ड दिखाएँ',
    hidePassword: 'पासवर्ड छिपाएँ',
    showConfirmPassword: 'दोबारा लिखा पासवर्ड दिखाएँ',
    hideConfirmPassword: 'दोबारा लिखा पासवर्ड छिपाएँ',
    deviceNote:
      'कुछ जाँचों में आपके कैमरे या माइक्रोफ़ोन का इस्तेमाल होता है। आप इन्हें बाद में बदल सकते हैं, और आपसे दोबारा पूछे बिना कुछ भी रिकॉर्ड नहीं किया जाता।',
    consentCamera: 'मैं दिखने वाली जाँचों के लिए कैमरा इस्तेमाल करने की अनुमति देता/देती हूँ',
    consentMicrophone: 'मैं आवाज़ वाली जाँचों के लिए माइक्रोफ़ोन इस्तेमाल करने की अनुमति देता/देती हूँ',
    consentAiProcessing:
      'मैं सहमत हूँ कि मेरे जवाब, फ़ोटो और चैट मैसेज Anthropic (अमेरिका) को भेजे जाते हैं, ताकि AI उन्हें समझकर जवाब दे सके। मैं यह सहमति कभी भी सेटिंग्स में जाकर वापस ले सकता/सकती हूँ। (वैकल्पिक)',
    confirmedAdult: 'मेरी उम्र 18 साल या उससे ज़्यादा है',
    acceptBefore: 'मैं',
    terms: 'शर्तें',
    and: 'और',
    privacyPolicy: 'प्राइवेसी पॉलिसी',
    acceptAfter:
      ' स्वीकार करता/करती हूँ, और समझता/समझती हूँ कि यह ऐप सिर्फ़ वेलनेस से जुड़ी खुद की जाँच के लिए है, यह कोई मेडिकल सेवा नहीं है',
    submit: 'अकाउंट बनाएँ',
    submitting: 'अकाउंट बन रहा है…',
    haveAccount: 'पहले से अकाउंट है?',
    signIn: 'साइन इन करें',
    validation: {
      'Enter your full name': 'अपना पूरा नाम लिखें',
      'Enter a valid email': 'सही ईमेल लिखें',
      'Password must be at least 8 characters': 'पासवर्ड में कम से कम 8 अक्षर होने चाहिए',
      'Password must include an uppercase letter': 'पासवर्ड में एक बड़ा अक्षर (A-Z) होना चाहिए',
      'Password must include a lowercase letter': 'पासवर्ड में एक छोटा अक्षर (a-z) होना चाहिए',
      'Password must include a number': 'पासवर्ड में एक नंबर (0-9) होना चाहिए',
      'Passwords do not match': 'दोनों पासवर्ड एक जैसे नहीं हैं',
      'You must confirm you are 18 or older to continue':
        'आगे बढ़ने के लिए पुष्टि करें कि आपकी उम्र 18 साल या उससे ज़्यादा है',
      'You must accept the terms to continue': 'आगे बढ़ने के लिए शर्तें स्वीकार करें',
    },
  },
};
