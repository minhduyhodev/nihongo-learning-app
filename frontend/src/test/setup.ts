import '@testing-library/jest-dom';

// Minimal stubs for jsdom test environment
if (typeof window !== 'undefined') {
  window.scrollTo = () => {};
  if (typeof HTMLCanvasElement !== 'undefined') {
    HTMLCanvasElement.prototype.getContext = (() => ({
      clearRect: () => {},
      beginPath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      stroke: () => {},
      lineCap: 'round',
      lineJoin: 'round',
      lineWidth: 7,
      strokeStyle: '#E85D4A',
    })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  }
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });

  if (!('speechSynthesis' in window)) {
    Object.defineProperty(window, 'speechSynthesis', {
      writable: true,
      value: {
        speak: () => {},
        cancel: () => {},
      },
    });
  }

  if (typeof SpeechSynthesisUtterance === 'undefined') {
    class MockUtterance {
      text: string;
      lang = 'ja-JP';
      rate = 1;
      constructor(text: string) {
        this.text = text;
      }
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      writable: true,
      value: MockUtterance,
    });
  }
}
