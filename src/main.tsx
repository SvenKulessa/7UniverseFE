import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

declare global {
  interface Window {
    gm_authFailure?: () => void;
  }
}

window.gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded', {detail: {source: 'gm_authFailure'}}));
};

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  if (
    args.some(
      (a) => typeof a === 'string' && /OverQuotaMapError|QuotaExceededError/i.test(a)
    )
  ) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded', {detail: {source: 'console'}}));
  }
  origConsoleError.apply(console, args);
};

createRoot(document.getElementById('root')!).render(<App />);
