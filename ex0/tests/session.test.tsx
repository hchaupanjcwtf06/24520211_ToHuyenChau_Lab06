import { StrictMode, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AuthService } from '../src/auth/service';
import { useSession } from '../src/auth/useSession';

describe('auth subscription', () => {
  it('keeps one live listener through typing, rerenders and StrictMode; cleans up', () => {
    let live = 0;
    const unsubscribe = vi.fn(() => { live--; });
    const auth: AuthService = {
      subscribe: vi.fn(listener => { live++; listener(null); return unsubscribe; }),
      login: vi.fn(), register: vi.fn(), logout: vi.fn(), signInGoogle: vi.fn(), getToken: vi.fn(),
    };
    function Harness() {
      const session = useSession(auth);
      const [name, setName] = useState('');
      return <><label>Tên<input value={name} onChange={event => setName(event.target.value)} /></label>
        <p>{session.loading ? 'loading' : 'ready'}</p></>;
    }
    const view = render(<StrictMode><Harness /></StrictMode>);
    expect(live).toBe(1);
    const calls = vi.mocked(auth.subscribe).mock.calls.length;
    for (const value of ['a', 'ab', 'abc']) fireEvent.change(screen.getByLabelText('Tên'), { target: { value } });
    expect(auth.subscribe).toHaveBeenCalledTimes(calls);
    expect(screen.getByText('ready')).toBeInTheDocument();
    view.unmount();
    expect(live).toBe(0);
    expect(unsubscribe).toHaveBeenCalledTimes(calls);
  });
});
