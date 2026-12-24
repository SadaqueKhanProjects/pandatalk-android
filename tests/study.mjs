import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

export const assets = new URL('../app/src/main/assets/', import.meta.url);

// Load the actual classic scripts in document order without a browser or a network.
export function study() {
  const element = { classList: { add() {}, remove() {} } };
  const context = createContext({
    document: {
      addEventListener() {}, querySelector: () => element, querySelectorAll: () => []
    },
    window: { addEventListener() {} },
    matchMedia: () => ({ matches: true, addEventListener() {} }),
    localStorage: { getItem: () => null, setItem() {} },
    setTimeout() {}, clearTimeout() {},
    Audio: class { play() { return Promise.resolve() } pause() {} }
  });
  const evaluate = code => runInContext(code, context);
  const html = readFileSync(new URL('index.html', assets), 'utf8');
  for (const [, file] of html.matchAll(/<script src="([\w.-]+)"/g)) {
    runInContext(readFileSync(new URL(file, assets), 'utf8'), context, { filename: file });
  }
  return evaluate;
}
