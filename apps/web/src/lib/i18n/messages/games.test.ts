import { nextTangoHint, validateTangoGrid, type TangoConstraint, type TangoGrid } from '@aidoctor/shared';

import { gamesMessages } from './games';

const en = gamesMessages.en.tango;
const hi = gamesMessages.hi!.tango;

const SOLUTION: TangoGrid = [
  ['SUN', 'MOON', 'MOON', 'SUN'],
  ['MOON', 'SUN', 'SUN', 'MOON'],
  ['SUN', 'MOON', 'SUN', 'MOON'],
  ['MOON', 'SUN', 'MOON', 'SUN'],
];

const emptyGrid = (): TangoGrid => SOLUTION.map((row) => row.map(() => 'EMPTY'));

describe('gamesMessages.tango', () => {
  describe('hintReason', () => {
    it('passes the English reasoning through unchanged', () => {
      const grid = emptyGrid();
      grid[0][0] = 'SUN';
      const constraints: TangoConstraint[] = [{ a: [0, 0], b: [0, 1], type: 'EQUAL' }];
      const hint = nextTangoHint(grid, constraints, 4, SOLUTION)!;

      expect(en.hintReason(hint, grid)).toBe(hint.reason);
    });

    it('explains an = clue in Hindi, naming the symbol it forces', () => {
      const grid = emptyGrid();
      grid[0][0] = 'SUN';
      const constraints: TangoConstraint[] = [{ a: [0, 0], b: [0, 1], type: 'EQUAL' }];
      const hint = nextTangoHint(grid, constraints, 4, SOLUTION)!;

      expect(hint.technique).toBe('CONSTRAINT');
      expect(hi.hintReason(hint, grid)).toBe(
        'यह सेल = से एक सूरज से जुड़ा है, इसलिए इसे उसके जैसा होना होगा — यहाँ सूरज आएगा।',
      );
    });

    it('explains a pair that blocks a third in Hindi', () => {
      const grid = emptyGrid();
      grid[0][1] = 'MOON';
      grid[0][2] = 'MOON';
      const hint = nextTangoHint(grid, [], 4, SOLUTION)!;

      expect(hint.technique).toBe('PAIR_BLOCKS');
      expect(hi.hintReason(hint, grid)).toMatch(/^दो चाँद पहले से आड़े साथ-साथ हैं।.*इस सेल में सूरज आएगा।$/);
    });
  });

  describe('violation', () => {
    it('tells a broken × clue apart from a broken = clue in Hindi', () => {
      const grid = emptyGrid();
      grid[0][0] = 'SUN';
      grid[0][1] = 'SUN';
      const [violation] = validateTangoGrid(grid, [{ a: [0, 0], b: [0, 1], type: 'OPPOSITE' }], 4);

      expect(en.violation(violation, grid)).toBe(violation.message);
      expect(hi.violation(violation, grid)).toBe('× से जुड़े सेल एक-दूसरे से उल्टे होने चाहिए।');
    });
  });
});
