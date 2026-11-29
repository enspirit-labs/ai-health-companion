// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker and approved by the privacy owner on 27 Nov 2026, no changes.
// Claims rules apply: wellness wording only, no diagnosis or condition names.
// Reviewed and approved by the privacy owner on 27 Nov 2026, English and Hindi, no changes. A separate legal review is still due before wider release.

import Link from 'next/link';
import type { ReactNode } from 'react';

import type { Messages } from '../language-provider';

/** One policy section: its heading and its body (rich text, so a function). */
interface Section {
  title: string;
  body: () => ReactNode;
}

const en = {
  /** Shared by both policy pages (components/legal/legal-page.tsx). */
  page: {
    lastUpdated: (date: string) => `Last updated: ${date}`,
    onThisPage: 'On this page',
    contactNoEmail: 'Questions or requests about your data? Ask the Enspirit team who gave you access to the app.',
    contactWithEmail: (email: string): ReactNode => (
      <p>
        Questions or requests about your data? Email <a href={`mailto:${email}`}>{email}</a>.
      </p>
    ),
  },
  privacy: {
    title: 'Privacy',
    intro: 'This page explains, in plain language, what we do with your data today.',
    /** Keyed by section id (the in-page anchor); shown in this order. */
    sections: {
      'who-we-are': {
        title: 'Who we are',
        body: () => (
          <p>
            AI Health Companion is a prototype built by a team at Enspirit. It is not a finished commercial product.
          </p>
        ),
      },
      'intended-use': {
        title: 'What the app is for',
        body: () => (
          <p>
            This is a general-wellness app for adults aged 18 and over. It does not identify, check for, monitor, treat or
            prevent any health condition, and it gives no medical opinion. It is not a medical device and does not replace professional care. In an emergency,
            contact your local emergency services.
          </p>
        ),
      },
      'data-we-handle': {
        title: 'What data we handle',
        body: () => (
          <ul>
            <li>Account details, such as your name and email address.</li>
            <li>Your health profile answers.</li>
            <li>Your questionnaire answers.</li>
            <li>Photos you choose to take for self-checks.</li>
            <li>Your chat messages.</li>
            <li>Your scores and reports.</li>
            <li>
              Technical logs, such as your IP address and browser type, kept for security and as a record of the consents
              you give.
            </li>
          </ul>
        ),
      },
      'who-processes-it': {
        title: 'Who processes it',
        body: () => (
          <ul>
            <li>
              Anthropic, in the USA, analyses your photos, answers and chat messages to produce your scores and the
              coach&apos;s replies.
            </li>
            <li>The app is hosted on Enspirit&apos;s server, which is currently in India. Your data is stored there.</li>
            <li>Face and body tracking (MediaPipe) runs on your own device.</li>
            {/* Wording approved by the privacy owner, 26 Nov 2026. */}
            <li>
              If you use the microphone button in the coach chat, your browser&apos;s own speech service turns your voice
              into text (Google for Chrome, Apple for Safari). The audio goes to that service, not to us, and we only
              receive the text you choose to send. &ldquo;Read aloud&rdquo; uses your browser&apos;s own voices; we send no audio.
            </li>
          </ul>
        ),
      },
      // New section: approved by the privacy owner and the legal review, both on 27 Nov 2026.
      'vitals-scan': {
        title: 'Vitals Scan',
        body: () => (
          <ul>
            <li>
              The Vitals Scan uses your camera for 60 seconds. The video is processed on your device and never uploaded:
              no frames, photos or face data are stored or sent.
            </li>
            <li>
              We store the numbers the scan produces (heart rate, breathing rate, relaxation level and signal quality),
              any blood pressure or SpO₂ you type in from your own device, your age range if you give it, and your
              answers about recent activity and caffeine.
            </li>
            <li>
              Those numbers go to Anthropic for a plain-language explanation only if you choose that after the scan. If
              you don&apos;t, they are not sent to the AI at all, including for your report and the coach chat.
            </li>
            <li>Camera readings are a wellness guide, not a medical measurement.</li>
          </ul>
        ),
      },
      why: {
        title: 'Why we use it',
        body: () => (
          <p>
            We use your data to give you the app&apos;s features: self-checks, scores, reports and the wellness coach. Your
            consent is the basis for AI analysis and for using your camera or microphone.
          </p>
        ),
      },
      'your-choices': {
        title: 'Your choices',
        body: () => (
          <>
            <p>
              You can allow or withdraw AI analysis, camera access and microphone access at any time in{' '}
              <Link href="/settings/privacy">Settings &rarr; Privacy</Link>.
            </p>
            <p>
              You can download a copy of your data as a JSON file, and delete your account and all your data (including any
              stored photos and recordings), in <Link href="/settings/data">Settings &rarr; Your data</Link>. Deleting is
              permanent.
            </p>
          </>
        ),
      },
      retention: {
        title: 'How long we keep it',
        body: () => (
          <p>
            We keep your data until your account is deleted. Raw photos, clips and recordings are deleted automatically 30
            days after the assessment they belong to is completed; your scores and reports are kept.
          </p>
        ),
      },
      security: {
        title: 'Security',
        body: () => (
          <p>
            Data sent between your device and the app uses HTTPS. Access to the stored data is restricted to the team
            running the prototype.
          </p>
        ),
      },
      'your-rights': {
        title: 'Your rights',
        body: () => (
          <>
            <p>In short, you can:</p>
            <ul>
              <li>be told how your data is used (this page);</li>
              <li>ask us to correct data that is wrong;</li>
              <li>withdraw your consent at any time;</li>
              <li>ask us to erase your data.</li>
            </ul>
            <p>To use any of these rights, see the contact section below.</p>
          </>
        ),
      },
      children: {
        title: 'Children',
        body: () => <p>The app is for adults aged 18 and over. Please do not use it if you are under 18.</p>,
      },
      changes: {
        title: 'Changes to this policy',
        body: () => <p>We may update this page as the prototype changes. The date at the top shows when it last changed.</p>,
      },
    } satisfies Record<string, Section>,
    contactTitle: 'Contact',
  },
  terms: {
    title: 'Terms of use',
    intro: 'These terms explain the rules for using the app, in plain language.',
    /** Keyed by section id (the in-page anchor); shown in this order. */
    sections: {
      about: {
        title: 'About these terms',
        body: () => (
          <p>
            AI Health Companion is a prototype built by a team at Enspirit. By creating an account or using the app you agree to these terms.
          </p>
        ),
      },
      'wellness-only': {
        title: 'Wellness only, not medical advice',
        body: () => (
          <>
            <p>
              This is a general-wellness app for adults aged 18 and over. It does not identify, check for, monitor, treat
              or prevent any health condition, and it gives no medical opinion. It is not a medical device and does not replace professional care. Talk to a
              qualified healthcare professional about any health concern.
            </p>
            <p>In an emergency, contact your local emergency services.</p>
          </>
        ),
      },
      'ai-limits': {
        title: 'Limits of the AI',
        body: () => (
          <p>
            Scores and coach replies are produced by AI. They are estimates and can be wrong. They have not been validated
            clinically. Please do not make health decisions based only on them.
          </p>
        ),
      },
      'acceptable-use': {
        title: 'Acceptable use',
        body: () => (
          <ul>
            <li>Use the app only if you are 18 or over.</li>
            <li>Give accurate information and only photos of yourself.</li>
            <li>Do not try to break, overload or get around the security of the app.</li>
            <li>Do not use the app for anything unlawful or to harm others.</li>
          </ul>
        ),
      },
      'your-account': {
        title: 'Your account',
        body: () => (
          <p>
            Keep your password private and tell us if you think someone else has used your account. You are responsible for
            what happens under your account.
          </p>
        ),
      },
      availability: {
        title: 'Availability',
        body: () => (
          <p>
            This is a prototype. It may change, stop working or be taken down at any time, and we give no guarantees about
            availability or accuracy.
          </p>
        ),
      },
      liability: {
        title: 'Liability',
        body: () => (
          <p>
            The app is provided as it is. To the extent the law allows, Enspirit is not responsible for losses that come
            from relying on the app&apos;s scores or replies. Nothing here limits any right you have that cannot be
            limited by law.
          </p>
        ),
      },
      'your-data': {
        title: 'Your data',
        body: () => (
          <p>
            How we handle your data is explained on the <Link href="/privacy">Privacy page</Link>.
          </p>
        ),
      },
      changes: {
        title: 'Changes to these terms',
        body: () => <p>We may update these terms as the prototype changes. The date at the top shows when they last changed.</p>,
      },
    } satisfies Record<string, Section>,
    contactTitle: 'Contact',
  },
};

export type LegalMessages = typeof en;

export const legalMessages: Messages<LegalMessages> = {
  en,
  hi: {
    page: {
      lastUpdated: (date: string) => `अंतिम अपडेट: ${date}`,
      onThisPage: 'इस पेज पर',
      contactNoEmail:
        'अपने डेटा के बारे में कोई सवाल या अनुरोध है? Enspirit की उस टीम से पूछें जिसने आपको इस ऐप का एक्सेस दिया।',
      contactWithEmail: (email: string): ReactNode => (
        <p>
          अपने डेटा के बारे में कोई सवाल या अनुरोध है? <a href={`mailto:${email}`}>{email}</a> पर ईमेल करें।
        </p>
      ),
    },
    privacy: {
      title: 'प्राइवेसी',
      intro: 'यह पेज आसान भाषा में बताता है कि आज हम आपके डेटा के साथ क्या करते हैं।',
      sections: {
        'who-we-are': {
          title: 'हम कौन हैं',
          body: () => (
            <p>
              AI Health Companion, Enspirit की एक टीम का बनाया हुआ एक प्रोटोटाइप है। यह कोई तैयार व्यावसायिक प्रोडक्ट
              नहीं है।
            </p>
          ),
        },
        'intended-use': {
          title: 'यह ऐप किसलिए है',
          body: () => (
            <p>
              यह 18 साल और उससे ज़्यादा उम्र के वयस्कों के लिए एक सामान्य वेलनेस ऐप है। यह किसी भी स्वास्थ्य स्थिति की
              पहचान, जाँच, निगरानी, इलाज या रोकथाम नहीं करता, और कोई मेडिकल राय नहीं देता। यह कोई मेडिकल डिवाइस नहीं
              है और पेशेवर देखभाल की जगह नहीं लेता। आपात स्थिति में, अपनी स्थानीय आपातकालीन सेवाओं से संपर्क करें।
            </p>
          ),
        },
        'data-we-handle': {
          title: 'हम कौन-सा डेटा संभालते हैं',
          body: () => (
            <ul>
              <li>अकाउंट की जानकारी, जैसे आपका नाम और ईमेल पता।</li>
              <li>आपकी हेल्थ प्रोफ़ाइल के जवाब।</li>
              <li>आपकी प्रश्नावली के जवाब।</li>
              <li>वे फ़ोटो जो आप खुद की जाँच के लिए लेना चुनते हैं।</li>
              <li>आपके चैट मैसेज।</li>
              <li>आपके स्कोर और रिपोर्ट।</li>
              <li>
                तकनीकी लॉग, जैसे आपका IP पता और ब्राउज़र का प्रकार, जो सुरक्षा के लिए और आपकी दी गई सहमतियों के रिकॉर्ड
                के रूप में रखे जाते हैं।
              </li>
            </ul>
          ),
        },
        'who-processes-it': {
          title: 'इसे कौन प्रोसेस करता है',
          body: () => (
            <ul>
              <li>
                Anthropic, अमेरिका (USA) में, आपके स्कोर और कोच के जवाब तैयार करने के लिए आपकी फ़ोटो, जवाबों और चैट
                मैसेज का विश्लेषण करता है।
              </li>
              <li>ऐप Enspirit के सर्वर पर होस्ट किया गया है, जो फ़िलहाल भारत में है। आपका डेटा वहीं स्टोर होता है।</li>
              <li>चेहरे और शरीर की ट्रैकिंग (MediaPipe) आपके अपने डिवाइस पर चलती है।</li>
              {/* English wording approved by the privacy owner, 26 Nov 2026; this Hindi is not yet approved. */}
              <li>
                अगर आप कोच चैट में माइक्रोफ़ोन बटन का इस्तेमाल करते हैं, तो आपके ब्राउज़र की अपनी स्पीच सेवा आपकी आवाज़
                को टेक्स्ट में बदलती है (Chrome के लिए Google, Safari के लिए Apple)। ऑडियो उसी सेवा को जाता है, हमें
                नहीं, और हमें सिर्फ़ वह टेक्स्ट मिलता है जिसे आप भेजना चुनते हैं। &ldquo;सुनें&rdquo; (Read aloud)
                आपके ब्राउज़र की अपनी आवाज़ों का इस्तेमाल करता है; हम कोई ऑडियो नहीं भेजते।
              </li>
            </ul>
          ),
        },
        // AI-drafted; reviewed by a native Hindi speaker on 27 Nov 2026; approved by the privacy owner and the legal review, both on 27 Nov 2026.
        'vitals-scan': {
          title: 'वाइटल्स स्कैन',
          body: () => (
            <ul>
              <li>
                वाइटल्स स्कैन 60 सेकंड के लिए आपके कैमरे का इस्तेमाल करता है। वीडियो आपके डिवाइस पर ही प्रोसेस होता है और कभी अपलोड नहीं
                होता: कोई फ़्रेम, फ़ोटो या चेहरे का डेटा न सेव होता है, न भेजा जाता है।
              </li>
              <li>
                हम स्कैन से मिले नंबर (दिल की धड़कन, साँस की दर, रिलैक्सेशन स्तर और सिग्नल की क्वालिटी), आपके अपने डिवाइस से लिखा गया
                ब्लड प्रेशर या SpO₂, अगर आप बताएँ तो आपकी उम्र, और हाल की भाग-दौड़ व कैफ़ीन के बारे में आपके जवाब सेव करते हैं।
              </li>
              <li>
                ये नंबर आसान भाषा में व्याख्या के लिए Anthropic को तभी भेजे जाते हैं जब आप स्कैन के बाद ऐसा चुनें। अगर आप नहीं चुनते, तो ये AI
                को बिल्कुल नहीं भेजे जाते, न आपकी रिपोर्ट के लिए, न कोच चैट के लिए।
              </li>
              <li>कैमरे की रीडिंग वेलनेस के लिए एक गाइड है, कोई मेडिकल माप नहीं।</li>
            </ul>
          ),
        },
        why: {
          title: 'हम इसका इस्तेमाल क्यों करते हैं',
          body: () => (
            <p>
              हम आपके डेटा का इस्तेमाल आपको ऐप के फ़ीचर देने के लिए करते हैं: खुद की जाँच, स्कोर, रिपोर्ट और वेलनेस कोच।
              AI विश्लेषण के लिए, और आपके कैमरे या माइक्रोफ़ोन के इस्तेमाल के लिए, आपकी सहमति ही आधार है।
            </p>
          ),
        },
        'your-choices': {
          title: 'आपके विकल्प',
          body: () => (
            <>
              <p>
                आप AI विश्लेषण, कैमरा एक्सेस और माइक्रोफ़ोन एक्सेस की अनुमति कभी भी{' '}
                <Link href="/settings/privacy">सेटिंग्स &rarr; प्राइवेसी</Link> में दे सकते हैं या वापस ले सकते हैं।
              </p>
              <p>
                आप अपने डेटा की एक कॉपी JSON फ़ाइल के रूप में डाउनलोड कर सकते हैं, और अपना अकाउंट और अपना सारा डेटा
                (स्टोर की गई सभी फ़ोटो और रिकॉर्डिंग सहित) <Link href="/settings/data">सेटिंग्स &rarr; आपका डेटा</Link>{' '}
                में डिलीट कर सकते हैं। डिलीट करना स्थायी है।
              </p>
            </>
          ),
        },
        retention: {
          title: 'हम इसे कितने समय तक रखते हैं',
          body: () => (
            <p>
              हम आपका डेटा तब तक रखते हैं जब तक आपका अकाउंट डिलीट नहीं हो जाता। मूल (raw) फ़ोटो, क्लिप और रिकॉर्डिंग,
              जिस जाँच से वे जुड़ी हैं उसके पूरा होने के 30 दिन बाद अपने-आप डिलीट हो जाती हैं; आपके स्कोर और रिपोर्ट रखे
              जाते हैं।
            </p>
          ),
        },
        security: {
          title: 'सुरक्षा',
          body: () => (
            <p>
              आपके डिवाइस और ऐप के बीच भेजा जाने वाला डेटा HTTPS से जाता है। स्टोर किए गए डेटा तक पहुँच सिर्फ़ प्रोटोटाइप
              चलाने वाली टीम तक सीमित है।
            </p>
          ),
        },
        'your-rights': {
          title: 'आपके अधिकार',
          body: () => (
            <>
              <p>संक्षेप में, आप:</p>
              <ul>
                <li>यह जान सकते हैं कि आपके डेटा का इस्तेमाल कैसे होता है (यही पेज);</li>
                <li>हमसे गलत डेटा को ठीक करने के लिए कह सकते हैं;</li>
                <li>कभी भी अपनी सहमति वापस ले सकते हैं;</li>
                <li>हमसे अपना डेटा मिटाने के लिए कह सकते हैं।</li>
              </ul>
              <p>इनमें से किसी भी अधिकार का इस्तेमाल करने के लिए, नीचे दिया गया संपर्क वाला हिस्सा देखें।</p>
            </>
          ),
        },
        children: {
          title: 'बच्चे',
          body: () => (
            <p>
              यह ऐप 18 साल और उससे ज़्यादा उम्र के वयस्कों के लिए है। अगर आपकी उम्र 18 साल से कम है, तो कृपया इसका
              इस्तेमाल न करें।
            </p>
          ),
        },
        changes: {
          title: 'इस पॉलिसी में बदलाव',
          body: () => (
            <p>
              प्रोटोटाइप में बदलाव होने पर हम इस पेज को अपडेट कर सकते हैं। सबसे ऊपर दी गई तारीख बताती है कि इसमें आखिरी
              बार कब बदलाव हुआ।
            </p>
          ),
        },
      },
      contactTitle: 'संपर्क',
    },
    terms: {
      title: 'इस्तेमाल की शर्तें',
      intro: 'ये शर्तें आसान भाषा में बताती हैं कि ऐप इस्तेमाल करने के नियम क्या हैं।',
      sections: {
        about: {
          title: 'इन शर्तों के बारे में',
          body: () => (
            <p>
              AI Health Companion, Enspirit की एक टीम का बनाया हुआ एक प्रोटोटाइप है। अकाउंट बनाकर या ऐप का इस्तेमाल
              करके आप इन शर्तों से सहमत होते हैं।
            </p>
          ),
        },
        'wellness-only': {
          title: 'सिर्फ़ वेलनेस के लिए, मेडिकल सलाह नहीं',
          body: () => (
            <>
              <p>
                यह 18 साल और उससे ज़्यादा उम्र के वयस्कों के लिए एक सामान्य वेलनेस ऐप है। यह किसी भी स्वास्थ्य स्थिति की
                पहचान, जाँच, निगरानी, इलाज या रोकथाम नहीं करता, और कोई मेडिकल राय नहीं देता। यह कोई मेडिकल डिवाइस नहीं
                है और पेशेवर देखभाल की जगह नहीं लेता। स्वास्थ्य से जुड़ी किसी भी चिंता के बारे में किसी योग्य स्वास्थ्य
                विशेषज्ञ से बात करें।
              </p>
              <p>आपात स्थिति में, अपनी स्थानीय आपातकालीन सेवाओं से संपर्क करें।</p>
            </>
          ),
        },
        'ai-limits': {
          title: 'AI की सीमाएँ',
          body: () => (
            <p>
              स्कोर और कोच के जवाब AI तैयार करता है। ये अनुमान हैं और गलत हो सकते हैं। इन्हें क्लिनिकल तौर पर प्रमाणित
              (validate) नहीं किया गया है। कृपया सिर्फ़ इनके आधार पर स्वास्थ्य से जुड़े फ़ैसले न लें।
            </p>
          ),
        },
        'acceptable-use': {
          title: 'स्वीकार्य इस्तेमाल',
          body: () => (
            <ul>
              <li>ऐप का इस्तेमाल तभी करें जब आपकी उम्र 18 साल या उससे ज़्यादा हो।</li>
              <li>सही जानकारी दें और सिर्फ़ अपनी ही फ़ोटो दें।</li>
              <li>ऐप को तोड़ने, उस पर ज़रूरत से ज़्यादा लोड डालने या उसकी सुरक्षा से बचकर निकलने की कोशिश न करें।</li>
              <li>ऐप का इस्तेमाल किसी भी गैर-कानूनी काम के लिए या दूसरों को नुकसान पहुँचाने के लिए न करें।</li>
            </ul>
          ),
        },
        'your-account': {
          title: 'आपका अकाउंट',
          body: () => (
            <p>
              अपना पासवर्ड निजी रखें, और अगर आपको लगता है कि किसी और ने आपके अकाउंट का इस्तेमाल किया है तो हमें बताएँ।
              आपके अकाउंट से जो कुछ भी होता है, उसकी ज़िम्मेदारी आपकी है।
            </p>
          ),
        },
        availability: {
          title: 'उपलब्धता',
          body: () => (
            <p>
              यह एक प्रोटोटाइप है। इसमें कभी भी बदलाव हो सकता है, यह कभी भी काम करना बंद कर सकता है या इसे हटाया जा
              सकता है, और हम इसकी उपलब्धता या सटीकता की कोई गारंटी नहीं देते।
            </p>
          ),
        },
        liability: {
          title: 'दायित्व',
          body: () => (
            <p>
              ऐप जैसा है, वैसा ही दिया जाता है। कानून जितनी अनुमति देता है, उस हद तक, ऐप के स्कोर या जवाबों पर भरोसा
              करने से होने वाले नुकसान के लिए Enspirit ज़िम्मेदार नहीं है। यहाँ लिखी कोई भी बात आपके ऐसे किसी अधिकार को
              सीमित नहीं करती जिसे कानून के तहत सीमित नहीं किया जा सकता।
            </p>
          ),
        },
        'your-data': {
          title: 'आपका डेटा',
          body: () => (
            <p>
              हम आपके डेटा को कैसे संभालते हैं, यह <Link href="/privacy">प्राइवेसी पेज</Link> पर बताया गया है।
            </p>
          ),
        },
        changes: {
          title: 'इन शर्तों में बदलाव',
          body: () => (
            <p>
              प्रोटोटाइप में बदलाव होने पर हम इन शर्तों को अपडेट कर सकते हैं। सबसे ऊपर दी गई तारीख बताती है कि इनमें
              आखिरी बार कब बदलाव हुआ।
            </p>
          ),
        },
      },
      contactTitle: 'संपर्क',
    },
  },
};
