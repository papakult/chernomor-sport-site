(() => {
  const key = 'chernomorsport-analytics-choice';
  const version = '2026-11-30';
  const duration = 180 * 24 * 60 * 60 * 1000;
  const counter = 110980772;
  const banner = document.getElementById('privacy-banner');
  const checkbox = document.getElementById('analytics-allowed');
  const settings = document.getElementById('privacy-settings');
  let analyticsStarted = false;

  function readChoice() {
    try {
      const choice = JSON.parse(localStorage.getItem(key));
      if (choice?.version === version && typeof choice.allowed === 'boolean' &&
          Number.isFinite(choice.savedAt) && choice.savedAt <= Date.now() &&
          Date.now() - choice.savedAt < duration) return choice;
    } catch {
      // The site still works when browser storage is disabled.
    }
    return null;
  }

  function startAnalytics() {
    if (analyticsStarted) return;
    analyticsStarted = true;
    window.ym = function () { (window.ym.a ||= []).push(arguments); };
    window.ym.l = Date.now();
    window.ym(counter, 'init', {
      defer: true,
      webvisor: false,
      clickmap: false,
      trackLinks: false,
      accurateTrackBounce: false,
      sendTitle: false,
    });
    window.ym(counter, 'hit', location.origin + location.pathname, { referer: '' });

    const script = document.createElement('script');
    script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + counter;
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    document.head.append(script);
  }

  function removeAnalyticsCookies() {
    for (const entry of document.cookie.split(';')) {
      const name = entry.trim().split('=')[0];
      if (!name.startsWith('_ym_')) continue;
      document.cookie = name + '=; Max-Age=0; Path=/';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=chernomorsport.ru';
    }
  }

  let choice = readChoice();
  settings.hidden = false;
  banner.hidden = Boolean(choice);
  if (choice?.allowed) startAnalytics();
  else removeAnalyticsCookies();

  function save(allowed) {
    choice = { allowed, savedAt: Date.now(), version };
    try {
      localStorage.setItem(key, JSON.stringify(choice));
    } catch {
      // Keep the choice for the current page if it cannot be stored.
    }
    banner.hidden = true;
    if (banner.contains(document.activeElement)) document.activeElement.blur();
    if (!allowed) {
      removeAnalyticsCookies();
      if (analyticsStarted) location.reload();
    } else {
      startAnalytics();
    }
  }

  settings.addEventListener('click', () => {
    checkbox.checked = Boolean(choice?.allowed);
    banner.hidden = false;
    checkbox.focus();
  });
  document.getElementById('analytics-decline').addEventListener('click', () => save(false));
  document.getElementById('privacy-save').addEventListener('click', () => save(checkbox.checked));
  window.addEventListener('storage', event => {
    if (event.key === key && analyticsStarted && !readChoice()?.allowed) location.reload();
  });
})();
