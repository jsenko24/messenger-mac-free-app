// Zasady: co zostaje w aplikacji, a co otwiera się w zwykłej przeglądarce.
const HOME = 'https://www.facebook.com/messages/';
// Strony Facebooka potrzebne do czatów, logowania i potwierdzania tożsamości.
const INSIDE = /^\/(messages|messenger_media|t\/|e2ee|groupcall|videocall|calls?\/|login|logout|checkpoint|two_step_verification|two_factor|recover|auth_platform|authentication|device-based|privacy\/consent|cookie|consent|confirmemail|security|captcha|x\/)/;
const CALL = /^\/(groupcall|videocall|calls?\/|messages\/(groupcall|call))/;
const TRACKING = /^(utm_[a-z]+|fbclid|gclid|dclid|msclkid|igshid|mc_eid|h|__tn__|__cft__.*)$/i;

function parse(url) { try { return new URL(url); } catch { return null; } }
const within = (host, domain) => host === domain || host.endsWith(`.${domain}`);
const isRedirector = u => /^lm?\.(facebook|messenger)\.com$/.test(u.hostname);

function isMeta(url) {
  const u = parse(url);
  return !!u && u.protocol === 'https:' && !isRedirector(u) && (within(u.hostname, 'facebook.com') || within(u.hostname, 'messenger.com'));
}
// 'inside' | 'home' (tablica Facebooka: wracamy do czatów) | 'file' | 'outside'
function route(url) {
  const u = parse(url);
  if (!u) return 'outside';
  if (u.protocol === 'https:' && (within(u.hostname, 'fbsbx.com') || within(u.hostname, 'fbcdn.net'))) return 'file';
  if (!isMeta(url)) return 'outside';
  if (u.pathname === '/' || u.pathname === '/home.php') return 'home';
  return INSIDE.test(u.pathname) ? 'inside' : 'outside';
}
const isCall = url => isMeta(url) && CALL.test(parse(url).pathname);

// Prawdziwy adres linku, bez przekierowania i śledzenia. null = nie otwieraj.
function cleanLink(url) {
  let u = parse(url);
  if (u && isRedirector(u)) u = parse(u.searchParams.get('u') || '');
  if (!u || !['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol)) return null;
  for (const key of [...u.searchParams.keys()]) if (TRACKING.test(key)) u.searchParams.delete(key);
  return u.href;
}
module.exports = { HOME, INSIDE, parse, isMeta, route, isCall, cleanLink };
