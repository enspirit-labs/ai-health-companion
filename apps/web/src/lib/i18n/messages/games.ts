import type { Messages } from '../language-provider';
import type { TangoCell, TangoGrid, TangoHint, TangoSymbol, TangoViolation } from '@aidoctor/shared';

// Hindi drafted by the AI coding assistant; reviewed by a native Hindi speaker on 27 Nov 2026 with no changes.
// Game names (Tango, Pinpoint) are product names and stay as they are. Puzzle
// content from the server (Tango title, Pinpoint clues and category) stays as sent.
//
// Tango rule-breach and hint wording is computed in @aidoctor/shared; English
// returns that text unchanged, Hindi rebuilds it from the rule / technique.

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

const en = {
  page: {
    notFound: "That game doesn't exist.",
    loading: "Loading today's puzzle…",
    loadError: "Could not load today's puzzle.",
    locked: "Today's game unlocks once you've completed your Daily Pulse check-in.",
    wrongGame: (today: string, requested: string) => `Today's puzzle is ${today}, not ${requested}.`,
    noPuzzle: 'No puzzle here yet',
    backToDashboard: 'Back to dashboard',
  },
  shell: {
    gentle: 'Gentle',
    standard: 'Standard',
    howToPlay: 'How to play',
  },
  completion: {
    time: 'Time',
    hintsUsed: 'Hints used',
    daysInARow: (n: number) => `${n} day${n === 1 ? '' : 's'} in a row`,
    comeBack: '— come back tomorrow to keep it alive.',
    noHints: 'Solved without a single hint.',
    backToDashboard: 'Back to dashboard',
  },
  feedback: {
    oops: 'Oops!',
  },
  hintPanel: {
    doItMyself: "I'll do it",
    gotIt: 'Got it',
    placeForMe: 'Place it for me',
  },
  tango: {
    rules: [
      'Fill every cell with either a sun or a moon.',
      'No more than 2 suns or moons may sit next to each other, across or down.',
      'Each row and column must end up with the same number of suns and moons.',
      'Cells joined by = must match. Cells joined by × must be opposite.',
      'Every puzzle has exactly one solution — you never have to guess.',
    ],
    completeTitle: 'Grid complete — nicely reasoned.',
    undo: 'Undo',
    hint: 'Hint',
    reset: 'Reset',
    tapToCycle: 'Tap a cell to cycle sun → moon → empty.',
    cellNames: { EMPTY: 'empty', SUN: 'sun', MOON: 'moon' } as Record<TangoCell, string>,
    cellLabel: (row: number, col: number, cellName: string, locked: boolean) =>
      `Row ${row}, column ${col}: ${cellName}${locked ? ', locked' : ''}`,
    noClues: 'This puzzle has no equals or cross clues.',
    clue: (aRow: number, aCol: number, bRow: number, bCol: number, equal: boolean) =>
      `Row ${aRow} column ${aCol} and row ${bRow} column ${bCol} must ${equal ? 'match' : 'differ'}.`,
    /** The live rule-breach banner. */
    violation: ((v: TangoViolation) => v.message) as (v: TangoViolation, grid: TangoGrid) => string,
    /** The hint's explanation. */
    hintReason: ((hint: TangoHint) => hint.reason) as (hint: TangoHint, grid: TangoGrid) => string,
  },
  pinpoint: {
    rules: [
      'All the clues belong to one common category.',
      'Guess the category in as few clue reveals as possible.',
      'Each wrong guess reveals the next clue, so a miss still moves you forward.',
      'Close wording counts — you do not have to match the phrasing exactly.',
      'Stuck? A hint reveals the shape of the answer before giving anything away.',
    ],
    tagline: 'Guess the category from the clues',
    foundTagline: 'You found the connection',
    outOfGuesses: 'Out of guesses',
    completeTitle: 'You pinpointed it.',
    guesses: 'Guesses',
    todaysCategory: (theme: string) => `Today's category was "${theme}".`,
    backToDashboard: 'Back to dashboard',
    hint: 'Hint',
    shapeHint: (wordCount: number, firstWord: string) =>
      `The answer is ${wordCount} word${plural(wordCount, '', 's')}, and the first one looks like ${firstWord} (each dot is a letter).`,
    freeClue: "Here's another clue, free of charge — that one didn't cost you a guess.",
    wholeShape: (shape: string) => `Every clue is showing, so here's the whole shape: ${shape}`,
    close: (guess: string, percent: number) =>
      `"${guess}" was close (${percent}% match) — you're on the right track. Another clue is showing.`,
    wrong: (guess: string, percent: number) => `"${guess}" wasn't it (${percent}% match). Another clue is showing.`,
    placeholder: 'Guess the category…',
    guessLabel: 'Guess the category',
    guess: 'Guess',
    cluesRevealed: (shown: number, total: number) => `${shown} of ${total} clues revealed`,
    clueN: (n: number) => `Clue ${n}`,
  },
};

const HI_SYMBOL: Record<TangoSymbol, string> = { SUN: 'सूरज', MOON: 'चाँद' };
const opposite = (s: TangoSymbol): TangoSymbol => (s === 'SUN' ? 'MOON' : 'SUN');

function hiHintReason(hint: TangoHint, grid: TangoGrid): string {
  const [row, col] = hint.cell;
  const sym = HI_SYMBOL[hint.symbol];
  switch (hint.technique) {
    case 'CONSTRAINT': {
      const [sr, sc] = hint.because[0] ?? [-1, -1];
      const source = grid[sr]?.[sc];
      if (source !== 'SUN' && source !== 'MOON') break;
      const equal = source === hint.symbol;
      return `यह सेल ${equal ? '=' : '×'} से एक ${HI_SYMBOL[source]} से जुड़ा है, इसलिए इसे ${equal ? 'उसके जैसा' : 'उसका उल्टा'} होना होगा — यहाँ ${sym} आएगा।`;
    }
    case 'PAIR_BLOCKS': {
      const [a, b] = hint.because;
      const across = a && b && a[0] === b[0];
      return `दो ${HI_SYMBOL[opposite(hint.symbol)]} पहले से ${across ? 'आड़े' : 'खड़े'} साथ-साथ हैं। तीसरा लगाने से एक लाइन में तीन हो जाएँगे, इसलिए इस सेल में ${sym} आएगा।`;
    }
    case 'SANDWICH': {
      const [a, b] = hint.because;
      const across = a && b && a[0] === b[0];
      const other = HI_SYMBOL[opposite(hint.symbol)];
      return `इस सेल के ${across ? 'दोनों तरफ़' : 'ऊपर और नीचे'} ${other} है। यहाँ भी ${other} लगाने से एक लाइन में तीन हो जाएँगे, इसलिए यहाँ ${sym} आएगा।`;
    }
    case 'LINE_COMPLETE': {
      const isRow = hint.because.length > 0 && hint.because.every(([r]) => r === row);
      const line = isRow ? 'पंक्ति' : 'कॉलम';
      const index = (isRow ? row : col) + 1;
      return `इस ${line} में ${grid.length / 2} ${HI_SYMBOL[opposite(hint.symbol)]} पहले ही पूरे हो चुके हैं, इसलिए ${line} ${index} के बाकी सभी सेल में ${sym} आएगा।`;
    }
    case 'LAST_CELL':
      return `अभी बोर्ड पर कोई और चाल तय नहीं हो रही — हो सकता है पहले कहीं गलती हुई हो। इस सेल में ${sym} आना चाहिए।`;
  }
  return hint.reason;
}

function hiViolation(v: TangoViolation, grid: TangoGrid): string {
  switch (v.rule) {
    case 'ADJACENCY':
      return 'आड़े या खड़े, सिर्फ़ 2 सूरज या चाँद ही एक-दूसरे से सट सकते हैं।';
    case 'BALANCE':
      return 'हर पंक्ति और कॉलम में सूरज और चाँद बराबर संख्या में होने चाहिए।';
    case 'CONSTRAINT': {
      const [[ar, ac] = [-1, -1], [br, bc] = [-1, -1]] = v.cells;
      // A broken pair holding the same symbol can only have broken a × clue.
      return grid[ar]?.[ac] === grid[br]?.[bc]
        ? '× से जुड़े सेल एक-दूसरे से उल्टे होने चाहिए।'
        : '= से जुड़े सेल एक जैसे होने चाहिए।';
    }
  }
  return v.message;
}

export const gamesMessages: Messages<typeof en> = {
  en,
  hi: {
    page: {
      notFound: 'यह गेम मौजूद नहीं है।',
      loading: 'आज की पहेली लोड हो रही है…',
      loadError: 'आज की पहेली लोड नहीं हो सकी।',
      locked: 'अपना डेली पल्स चेक-इन पूरा करने के बाद आज का गेम खुलेगा।',
      wrongGame: (today: string, requested: string) => `आज की पहेली ${today} है, ${requested} नहीं।`,
      noPuzzle: 'अभी यहाँ कोई पहेली नहीं है',
      backToDashboard: 'डैशबोर्ड पर वापस जाएँ',
    },
    shell: {
      gentle: 'आसान',
      standard: 'सामान्य',
      howToPlay: 'कैसे खेलें',
    },
    completion: {
      time: 'समय',
      hintsUsed: 'लिए गए हिंट',
      daysInARow: (n: number) => `लगातार ${n} दिन`,
      comeBack: '— स्ट्रीक बनाए रखने के लिए कल फिर आएँ।',
      noHints: 'एक भी हिंट लिए बिना हल किया।',
      backToDashboard: 'डैशबोर्ड पर वापस जाएँ',
    },
    feedback: {
      oops: 'अरे!',
    },
    hintPanel: {
      doItMyself: 'ख़ुद करके देखें',
      gotIt: 'ठीक है',
      placeForMe: 'मेरे लिए भर दें',
    },
    tango: {
      rules: [
        'हर सेल में सूरज या चाँद भरें।',
        'आड़े या खड़े, 2 से ज़्यादा सूरज या चाँद एक साथ नहीं हो सकते।',
        'हर पंक्ति और कॉलम में आख़िर में सूरज और चाँद बराबर संख्या में होने चाहिए।',
        '= से जुड़े सेल एक जैसे होने चाहिए। × से जुड़े सेल एक-दूसरे से उल्टे होने चाहिए।',
        'हर पहेली का सिर्फ़ एक ही हल है — आपको कभी अंदाज़ा नहीं लगाना पड़ेगा।',
      ],
      completeTitle: 'ग्रिड पूरा — बहुत बढ़िया सोचा!',
      undo: 'वापस लें',
      hint: 'हिंट',
      reset: 'रीसेट',
      tapToCycle: 'सेल पर टैप करते जाएँ: सूरज → चाँद → खाली।',
      cellNames: { EMPTY: 'खाली', SUN: 'सूरज', MOON: 'चाँद' },
      cellLabel: (row: number, col: number, cellName: string, locked: boolean) =>
        `पंक्ति ${row}, कॉलम ${col}: ${cellName}${locked ? ', लॉक' : ''}`,
      noClues: 'इस पहेली में कोई = या × निशान नहीं है।',
      clue: (aRow: number, aCol: number, bRow: number, bCol: number, equal: boolean) =>
        `पंक्ति ${aRow} कॉलम ${aCol} और पंक्ति ${bRow} कॉलम ${bCol} ${equal ? 'एक जैसे होने चाहिए' : 'अलग-अलग होने चाहिए'}।`,
      violation: hiViolation,
      hintReason: hiHintReason,
    },
    pinpoint: {
      rules: [
        'सारे इशारे एक ही कैटेगरी से जुड़े हैं।',
        'जितने कम इशारे खुलें, उतने में ही कैटेगरी पहचानने की कोशिश करें।',
        'हर गलत अंदाज़े पर अगला इशारा खुल जाता है, तो गलत अंदाज़ा भी आपको आगे बढ़ाता है।',
        'मिलते-जुलते शब्द भी चलेंगे — बिल्कुल वही शब्द लिखना ज़रूरी नहीं।',
        'अटक गए? हिंट पहले जवाब की बनावट बताता है, जवाब नहीं।',
      ],
      tagline: 'इशारों से कैटेगरी पहचानें',
      foundTagline: 'आपने कड़ी पहचान ली',
      outOfGuesses: 'अंदाज़े खत्म हो गए',
      completeTitle: 'आपने सही पहचाना!',
      guesses: 'अंदाज़े',
      todaysCategory: (theme: string) => `आज की कैटेगरी थी "${theme}"।`,
      backToDashboard: 'डैशबोर्ड पर वापस जाएँ',
      hint: 'हिंट',
      shapeHint: (wordCount: number, firstWord: string) =>
        `जवाब ${wordCount} ${plural(wordCount, 'शब्द', 'शब्दों')} का है, और पहला शब्द ऐसा दिखता है: ${firstWord} (हर बिंदु एक अक्षर है)।`,
      freeClue: 'यह लीजिए एक और इशारा, मुफ़्त में — इसके लिए आपका कोई अंदाज़ा खर्च नहीं हुआ।',
      wholeShape: (shape: string) => `सारे इशारे खुल चुके हैं, तो यह रही जवाब की पूरी बनावट: ${shape}`,
      close: (guess: string, percent: number) =>
        `"${guess}" करीब था (${percent}% मेल) — आप सही राह पर हैं। एक और इशारा खुल गया है।`,
      wrong: (guess: string, percent: number) => `"${guess}" सही नहीं था (${percent}% मेल)। एक और इशारा खुल गया है।`,
      placeholder: 'कैटेगरी का अंदाज़ा लगाएँ…',
      guessLabel: 'कैटेगरी का अंदाज़ा लगाएँ',
      guess: 'अंदाज़ा लगाएँ',
      cluesRevealed: (shown: number, total: number) => `${total} में से ${shown} इशारे खुले`,
      clueN: (n: number) => `इशारा ${n}`,
    },
  },
};
