(() => {
  const container = document.querySelector('#vesti-sochi-news');
  if (!container) return;

  const feedUrl = 'https://feeds.feedburner.com/vesti-sochi/news';
  const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`;

  function makeLink(title, href, className = '') {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = title;
    if (className) link.className = className;
    return link;
  }

  async function loadHeadlines() {
    try {
      const response = await fetch(apiUrl, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('News feed request failed');
      const data = await response.json();
      const items = data.status === 'ok' && Array.isArray(data.items)
        ? data.items.filter(item => item.title && item.link).slice(0, 3)
        : [];

      container.replaceChildren();
      if (!items.length) {
        const empty = document.createElement('p');
        empty.className = 'news-loading';
        empty.textContent = 'Свежих новостей пока нет.';
        container.append(empty);
      } else {
        items.forEach(item => {
          let url;
          try { url = new URL(item.link); } catch { return; }
          if (!['https:', 'http:'].includes(url.protocol)) return;

          const row = document.createElement('article');
          const dot = document.createElement('span');
          dot.className = 'news-dot';
          const title = document.createElement('strong');
          title.append(makeLink(item.title.trim(), url.href));
          const date = document.createElement('time');
          date.className = 'news-date';
          const published = new Date(item.pubDate || item.pubdate || '');
          if (Number.isNaN(published.getTime())) {
            date.textContent = 'Сочи';
          } else {
            date.dateTime = published.toISOString();
            date.textContent = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(published).replace('.', '');
          }
          row.append(dot, date, title);
          container.append(row);
        });
      }

      const credit = document.createElement('div');
      credit.className = 'news-credit';
      credit.append('Источник: ', makeLink('Вести Сочи', 'https://vesti-sochi.tv/'));
      container.append(credit);
    } catch (error) {
      container.replaceChildren();
      const unavailable = document.createElement('p');
      unavailable.className = 'news-loading';
      unavailable.textContent = 'Не удалось загрузить новости. ';
      unavailable.append(makeLink('Открыть Вести Сочи ↗', 'https://vesti-sochi.tv/'));
      container.append(unavailable);
    }
  }

  loadHeadlines();
})();
