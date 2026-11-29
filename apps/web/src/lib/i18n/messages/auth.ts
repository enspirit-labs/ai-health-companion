import type { Messages } from '../language-provider';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.

const en = {
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  backToSignIn: 'Back to sign in',
  email: 'Email',
  login: {
    title: 'Welcome back',
    description: 'Sign in to continue your wellness journey.',
    password: 'Password',
    forgotPassword: 'Forgot password?',
    submit: 'Sign in',
    submitting: 'Signing in…',
    noAccount: "Don't have an account?",
    createOne: 'Create one',
  },
  forgotPassword: {
    title: 'Forgot your password?',
    description: "Enter your email and we'll send you a reset link.",
    submit: 'Send reset link',
    submitting: 'Sending…',
    sentTitle: 'Check your email',
    sentDescription: (email: string) => `If an account exists for ${email}, we've sent a password reset link.`,
    devLinkNote: "No email provider is configured yet, so here's your reset link for local testing:",
    devLinkLabel: 'Reset your password',
  },
  resetPassword: {
    title: 'Reset your password',
    description: 'Choose a new password for your account.',
    newPassword: 'New password',
    confirmNewPassword: 'Confirm new password',
    showConfirmPassword: 'Show confirm password',
    hideConfirmPassword: 'Hide confirm password',
    submit: 'Reset password',
    submitting: 'Resetting…',
  },
  /**
   * The login / forgot-password / reset-password schemas' validation messages
   * (from @aidoctor/shared), keyed by their English text; keep in step with
   * LoginSchema, ForgotPasswordSchema and ResetPasswordSchema. A message
   * missing here is shown in English.
   */
  validation: {
    'Enter a valid email': 'Enter a valid email',
    'Password is required': 'Password is required',
    'Password must be at least 8 characters': 'Password must be at least 8 characters',
    'Password must include an uppercase letter': 'Password must include an uppercase letter',
    'Password must include a lowercase letter': 'Password must include a lowercase letter',
    'Password must include a number': 'Password must include a number',
    'Passwords do not match': 'Passwords do not match',
  } as Record<string, string>,
};

export const authMessages: Messages<typeof en> = {
  en,
  hi: {
    showPassword: 'पासवर्ड दिखाएँ',
    hidePassword: 'पासवर्ड छिपाएँ',
    backToSignIn: 'वापस साइन इन पर जाएँ',
    email: 'ईमेल',
    login: {
      title: 'आपका फिर से स्वागत है',
      description: 'अपनी वेलनेस यात्रा जारी रखने के लिए साइन इन करें।',
      password: 'पासवर्ड',
      forgotPassword: 'पासवर्ड भूल गए?',
      submit: 'साइन इन करें',
      submitting: 'साइन इन हो रहा है…',
      noAccount: 'अकाउंट नहीं है?',
      createOne: 'नया अकाउंट बनाएँ',
    },
    forgotPassword: {
      title: 'पासवर्ड भूल गए?',
      description: 'अपना ईमेल लिखें, हम आपको पासवर्ड रीसेट करने का लिंक भेज देंगे।',
      submit: 'रीसेट लिंक भेजें',
      submitting: 'भेजा जा रहा है…',
      sentTitle: 'अपना ईमेल देखें',
      sentDescription: (email: string) =>
        `अगर ${email} के लिए कोई अकाउंट है, तो हमने पासवर्ड रीसेट करने का लिंक भेज दिया है।`,
      devLinkNote: 'अभी कोई ईमेल सेवा सेट नहीं है, इसलिए लोकल टेस्टिंग के लिए आपका रीसेट लिंक यह है:',
      devLinkLabel: 'अपना पासवर्ड रीसेट करें',
    },
    resetPassword: {
      title: 'अपना पासवर्ड रीसेट करें',
      description: 'अपने अकाउंट के लिए नया पासवर्ड चुनें।',
      newPassword: 'नया पासवर्ड',
      confirmNewPassword: 'नया पासवर्ड दोबारा लिखें',
      showConfirmPassword: 'दोबारा लिखा पासवर्ड दिखाएँ',
      hideConfirmPassword: 'दोबारा लिखा पासवर्ड छिपाएँ',
      submit: 'पासवर्ड रीसेट करें',
      submitting: 'रीसेट हो रहा है…',
    },
    validation: {
      'Enter a valid email': 'सही ईमेल लिखें',
      'Password is required': 'पासवर्ड लिखें',
      'Password must be at least 8 characters': 'पासवर्ड में कम से कम 8 अक्षर होने चाहिए',
      'Password must include an uppercase letter': 'पासवर्ड में एक बड़ा अक्षर (A-Z) होना चाहिए',
      'Password must include a lowercase letter': 'पासवर्ड में एक छोटा अक्षर (a-z) होना चाहिए',
      'Password must include a number': 'पासवर्ड में एक नंबर (0-9) होना चाहिए',
      'Passwords do not match': 'दोनों पासवर्ड एक जैसे नहीं हैं',
    },
  },
};
