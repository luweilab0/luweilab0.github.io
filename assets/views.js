(() => {
  const box = document.querySelector('.lab-views');
  if (!box || location.origin !== 'https://luweilab.com' || navigator.webdriver) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const path = location.pathname.replace(/^\/zh\//, '/').replace(/index\.html$/, '');
  const key = 'lu:view:' + path;
  let sent = false;
  async function update() {
    if (sent || document.visibilityState !== 'visible') return;
    sent = true;
    const now = Date.now();
    let repeat = false;
    try { repeat = now - Number(sessionStorage.getItem(key)) < 60000; } catch {}
    try {
      const response = await fetch('/api/views', {
        method: repeat ? 'GET' : 'POST', cache: 'no-store', credentials: 'omit',
        headers: {'X-Lab-View':'1'}
      });
      const data = await response.json();
      if (data.views === null) {
        sent = false;
        const delay = Date.parse('2027-01-01T00:00:00+08:00') - now;
        if (delay > 0 && delay < 86400000) setTimeout(update, delay + 1000);
        return;
      }
      if (!Number.isSafeInteger(data.views) || data.views < 0) return;
      if (!repeat) try { sessionStorage.setItem(key, String(now)); } catch {}
      const n = data.views.toLocaleString('en-US');
      box.textContent = zh ? '自 2027 年 1 月 1 日起累计浏览 ' + n + ' 次'
        : n + (data.views === 1 ? ' page view' : ' page views') + ' since Jan 1, 2027';
      box.hidden = false;
    } catch { /* Leave the footer intact if analytics is unavailable. */ }
  }
  function schedule() {
    if (document.visibilityState === 'visible') setTimeout(update, 1500);
  }
  document.addEventListener('visibilitychange', schedule);
  schedule();
})();
