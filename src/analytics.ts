import { goatcounterCode } from './data';

/**
 * Visitor stats (GoatCounter): no cookies, no personal data, so no consent
 * banner is needed. Does nothing until `goatcounterCode` is set in data.ts,
 * and never counts local development.
 */
export function startAnalytics() {
  const code = goatcounterCode.trim();
  if (!code || !/^[a-z0-9-]+$/i.test(code)) return;
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
  document.head.appendChild(s);
}
