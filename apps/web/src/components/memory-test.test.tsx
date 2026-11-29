import { act, fireEvent, render, screen } from '@testing-library/react';

import { clearSavedLanguage, renderInLanguage } from '@/lib/i18n/test-utils';
import { MemoryTest } from './memory-test';

describe('MemoryTest', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('before starting', () => {
    it('explains how to repeat the pattern', () => {
      render(<MemoryTest isSubmitting={false} onComplete={jest.fn()} />);

      expect(screen.getByText('Memory check')).toBeInTheDocument();
      expect(screen.getByText(/repeat it by tapping the tiles in the same order/)).toBeInTheDocument();
    });
  });

  describe('once started', () => {
    it('plays the pattern back, then hands over to the player', async () => {
      render(<MemoryTest isSubmitting={false} onComplete={jest.fn()} />);

      fireEvent.click(screen.getByRole('button', { name: 'Start' }));
      expect(screen.getByText('Round 1: watch the pattern')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Tile 1' })).toBeDisabled();

      await act(async () => {
        await jest.advanceTimersByTimeAsync(1000);
      });
      expect(screen.getByText('Round 1: your turn')).toBeInTheDocument();
    });
  });

  describe('in Hindi', () => {
    afterEach(() => {
      clearSavedLanguage();
    });

    it('gives the instructions, round prompt and tile names in Hindi', async () => {
      await renderInLanguage(<MemoryTest isSubmitting={false} onComplete={jest.fn()} />, 'hi');

      expect(screen.getByText('याददाश्त का टेस्ट')).toBeInTheDocument();
      expect(screen.getByText(/उसी क्रम में टाइल टैप करके पैटर्न दोहराएँ/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'शुरू करें' }));

      expect(screen.getByText('राउंड 1: पैटर्न देखें')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'टाइल 4' })).toBeInTheDocument();
    });
  });
});
