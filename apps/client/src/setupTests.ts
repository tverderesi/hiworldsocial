// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// jsdom does not implement the Web Animations method used by UI SDK popups.
if (!Element.prototype.getAnimations) {
  Object.defineProperty(Element.prototype, 'getAnimations', {
    configurable: true,
    value: () => [],
  });
}

// The dialog scroll lock detects scrollbar-gutter support, which jsdom omits.
if (typeof CSS !== 'undefined' && typeof CSS.supports !== 'function') {
  Object.defineProperty(CSS, 'supports', { configurable: true, value: () => false });
}
