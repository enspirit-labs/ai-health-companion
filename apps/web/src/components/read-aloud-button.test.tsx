import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { isSpeechSynthesisSupported, speak, stopSpeaking } from '@/lib/voice/speak';
import { ReadAloudButton } from './read-aloud-button';

jest.mock('@/lib/voice/speak', () => ({
  isSpeechSynthesisSupported: jest.fn(),
  speak: jest.fn(),
  stopSpeaking: jest.fn(),
}));

const mockSupported = isSpeechSynthesisSupported as jest.Mock;
const mockSpeak = speak as jest.Mock;
const mockStop = stopSpeaking as jest.Mock;

describe('ReadAloudButton', () => {
  beforeEach(() => {
    mockSupported.mockReturnValue(true);
    mockSpeak.mockReset();
    mockStop.mockReset();
  });

  it('renders nothing in a browser without speech synthesis', () => {
    mockSupported.mockReturnValue(false);
    render(<ReadAloudButton text="Hello" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('reads the message aloud and offers to stop while reading', async () => {
    let finish: () => void = () => {};
    mockSpeak.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
    render(<ReadAloudButton text="Your scores look steady." />);

    await userEvent.click(screen.getByRole('button', { name: 'Read aloud' }));

    expect(mockSpeak).toHaveBeenCalledWith('Your scores look steady.', 'en');
    expect(screen.getByRole('button', { name: 'Stop reading' })).toBeInTheDocument();

    await act(async () => finish());
    expect(screen.getByRole('button', { name: 'Read aloud' })).toBeInTheDocument();
  });

  it('stops reading when tapped again', async () => {
    mockSpeak.mockReturnValue(new Promise<void>(() => {}));
    render(<ReadAloudButton text="Hello" />);

    await userEvent.click(screen.getByRole('button', { name: 'Read aloud' }));
    await userEvent.click(screen.getByRole('button', { name: 'Stop reading' }));

    expect(mockStop).toHaveBeenCalledTimes(1);
  });

  it('stops its own reading when it leaves the page', async () => {
    mockSpeak.mockReturnValue(new Promise<void>(() => {}));
    const { unmount } = render(<ReadAloudButton text="Hello" />);
    await userEvent.click(screen.getByRole('button', { name: 'Read aloud' }));

    unmount();

    expect(mockStop).toHaveBeenCalledTimes(1);
  });
});
