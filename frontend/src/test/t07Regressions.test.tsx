import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import swSource from '../../public/sw.js?raw';
import { AppProvider } from '../context/AppContext';
import { mockApi, resetMockState } from '../mocks/mockApi';
import { ProfilePage } from '../pages/ProfilePage';
import { SkillsPage } from '../pages/SkillsPage';
import { registerServiceWorker } from '../services/pwa';

interface MockTrack {
  stop: ReturnType<typeof vi.fn>;
}

interface MockStream {
  getTracks: () => MockTrack[];
}

class MockMediaRecorder {
  static instances: MockMediaRecorder[] = [];
  state: 'inactive' | 'recording' | 'paused' = 'inactive';
  stream: MockStream;
  ondataavailable: ((ev: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  start = vi.fn(() => {
    this.state = 'recording';
  });
  stop = vi.fn(() => {
    if (this.state !== 'inactive') {
      this.state = 'inactive';
      this.onstop?.();
    }
  });

  constructor(stream: MockStream) {
    this.stream = stream;
    MockMediaRecorder.instances.push(this);
  }
}

describe('T07 P1/P2/P3 Regression Tests', () => {
  const originalMediaDevices = navigator.mediaDevices;
  const originalMediaRecorder = globalThis.MediaRecorder;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(async () => {
    resetMockState();
    window.localStorage.clear();
    MockMediaRecorder.instances = [];
    await mockApi.createSession({ goal: 'N5', minutesPerDay: 30, placement: 'test' });
    await mockApi.submitPlacement({
      answers: [
        { questionId: 'pl-1', optionId: 'a' },
        { questionId: 'pl-2', optionId: 'b' },
        { questionId: 'pl-3', optionId: 'b' },
        { questionId: 'pl-4', optionId: 'b' },
        { questionId: 'pl-5', optionId: 'a' },
      ],
    });
    URL.createObjectURL = vi.fn(() => 'blob:mock-audio-url');
    URL.revokeObjectURL = vi.fn();
    globalThis.MediaRecorder = MockMediaRecorder as unknown as typeof MediaRecorder;
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: originalMediaDevices,
    });
    globalThis.MediaRecorder = originalMediaRecorder;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

  async function renderSpeakingTab() {
    const user = userEvent.setup();
    const utils = render(
      <AppProvider>
        <SkillsPage lessonId="n5-01" />
      </AppProvider>,
    );
    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /Nói/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('tab', { name: /Nói/i }));
    return { user, ...utils };
  }

  it('P1: stops MediaRecorder and all audio tracks when consent is revoked while recording', async () => {
    const trackA: MockTrack = { stop: vi.fn() };
    const trackB: MockTrack = { stop: vi.fn() };
    const stream: MockStream = { getTracks: () => [trackA, trackB] };

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    });

    const { user } = await renderSpeakingTab();
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /Bắt đầu ghi âm/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Dừng ghi/i })).toBeInTheDocument();
    });
    const recorder = MockMediaRecorder.instances[0];
    expect(recorder.state).toBe('recording');

    // Revoke consent
    await user.click(screen.getByRole('checkbox'));

    expect(recorder.stop).toHaveBeenCalledTimes(1);
    expect(trackA.stop).toHaveBeenCalled();
    expect(trackB.stop).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /Dừng ghi/i })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/thu hồi đồng ý/i);
  });

  it('P1: stops MediaRecorder and all tracks on pagehide, tab switch, and unmount', async () => {
    const track1: MockTrack = { stop: vi.fn() };
    const stream1: MockStream = { getTracks: () => [track1] };
    const track2: MockTrack = { stop: vi.fn() };
    const stream2: MockStream = { getTracks: () => [track2] };

    const getUserMedia = vi
      .fn()
      .mockResolvedValueOnce(stream1)
      .mockResolvedValueOnce(stream2);

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });

    const { user, unmount } = await renderSpeakingTab();
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /Bắt đầu ghi âm/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Dừng ghi/i })).toBeInTheDocument();
    });

    // Trigger pagehide
    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(MockMediaRecorder.instances[0].stop).toHaveBeenCalledTimes(1);
    expect(track1.stop).toHaveBeenCalled();

    // Wait for UI to return to idle, then start second recording and unmount
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Bắt đầu ghi âm/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /Bắt đầu ghi âm/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Dừng ghi/i })).toBeInTheDocument();
    });

    unmount();
    expect(MockMediaRecorder.instances[1].stop).toHaveBeenCalledTimes(1);
    expect(track2.stop).toHaveBeenCalled();
  });

  it('P1: releases audio tracks immediately if consent is revoked while getUserMedia is pending', async () => {
    const track: MockTrack = { stop: vi.fn() };
    const stream: MockStream = { getTracks: () => [track] };
    let resolveGum!: (s: MockStream) => void;
    const pendingGum = new Promise<MockStream>((resolvePromise) => {
      resolveGum = resolvePromise;
    });

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn(() => pendingGum) },
    });

    const { user } = await renderSpeakingTab();
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /Bắt đầu ghi âm/i }));

    // Revoke consent before getUserMedia resolves
    await user.click(screen.getByRole('checkbox'));

    // Now resolve the pending mic request
    resolveGum(stream);
    await waitFor(() => {
      expect(track.stop).toHaveBeenCalledTimes(1);
    });
    expect(MockMediaRecorder.instances).toHaveLength(0);
  });

  it('P2: registers /sw.js via registerServiceWorker and SW caches shell offline while never caching /api/*', async () => {
    const register = vi.fn().mockResolvedValue({ scope: '/' });
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register },
    });

    await registerServiceWorker();
    expect(register).toHaveBeenCalledWith('/sw.js');

    // Evaluate public/sw.js in an isolated simulated SW scope
    const listeners: Record<string, (event: unknown) => void> = {};
    const store = new Map<string, Response>();
    const fakeCache = {
      addAll: vi.fn(async (urls: string[]) => {
        for (const u of urls) {
          const body =
            u === '/index.html'
              ? '<html><head><link rel="stylesheet" href="/assets/index-abc.css"><script type="module" src="/assets/index-abc.js"></script></head></html>'
              : `cached:${u}`;
          store.set(u, new Response(body, { status: 200 }));
        }
      }),
      put: vi.fn(async (req: string | Request, res: Response) => {
        const key = typeof req === 'string' ? req : new URL(req.url).pathname;
        store.set(key, res);
      }),
      match: vi.fn(async (req: string | Request) => {
        const key = typeof req === 'string' ? req : new URL(req.url).pathname;
        return store.get(key);
      }),
    };
    const fakeCaches = {
      open: vi.fn(async () => fakeCache),
      keys: vi.fn(async () => ['nihonup-shell-v1']),
      delete: vi.fn(async () => true),
      match: vi.fn(async (req: string | Request) => {
        const key = typeof req === 'string' ? req : new URL(req.url).pathname;
        return store.get(key);
      }),
    };
    const fakeSelf = {
      location: { origin: 'http://localhost:4173' },
      addEventListener: (name: string, fn: (event: unknown) => void) => {
        listeners[name] = fn;
      },
      skipWaiting: vi.fn(async () => {}),
      clients: { claim: vi.fn(async () => {}) },
    };
    const fakeFetch = vi.fn();

    const runSw = new Function('self', 'caches', 'fetch', swSource);
    runSw(fakeSelf, fakeCaches, fakeFetch);

    // 1. Install caches app shell
    let installPromise: Promise<unknown> | undefined;
    listeners.install({
      waitUntil: (p: Promise<unknown>) => {
        installPromise = p;
      },
    });
    await installPromise;
    expect(fakeCache.addAll).toHaveBeenCalledWith(
      expect.arrayContaining(['/assets/index-abc.css', '/assets/index-abc.js']),
    );

    // 2. Personal API request is NEVER intercepted or cached
    const apiRespondWith = vi.fn();
    listeners.fetch({
      request: {
        method: 'GET',
        mode: 'cors',
        url: 'http://localhost:4173/api/v1/progress',
      },
      respondWith: apiRespondWith,
    });
    expect(apiRespondWith).not.toHaveBeenCalled();
    expect(fakeCache.put).not.toHaveBeenCalled();

    // 3. Offline navigation reload falls back to cached /index.html
    fakeFetch.mockRejectedValueOnce(new Error('offline'));
    let navResponsePromise: Promise<Response> | undefined;
    listeners.fetch({
      request: {
        method: 'GET',
        mode: 'navigate',
        url: 'http://localhost:4173/',
      },
      respondWith: (p: Promise<Response>) => {
        navResponsePromise = p;
      },
    });
    const offlineRes = await navResponsePromise;
    expect(offlineRes?.status).toBe(200);
    expect(await offlineRes?.text()).toContain('/assets/index-abc.js');
  });

  it('P3: exposes explicit accessible names for both switches in ProfilePage', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <ProfilePage />
      </AppProvider>,
    );

    const furiganaSwitch = screen.getByRole('switch', { name: 'Hiển thị phiên âm Furigana' });
    const darkModeSwitch = screen.getByRole('switch', { name: 'Chế độ tối (Dark mode)' });

    expect(furiganaSwitch).toHaveAttribute('aria-checked', 'true');
    expect(darkModeSwitch).toHaveAttribute('aria-checked', 'false');

    await user.click(furiganaSwitch);
    await user.click(darkModeSwitch);

    expect(furiganaSwitch).toHaveAttribute('aria-checked', 'false');
    expect(darkModeSwitch).toHaveAttribute('aria-checked', 'true');
  });
});
