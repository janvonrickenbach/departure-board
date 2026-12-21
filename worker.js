// Departure board for old e-readers: passes on the page and the timetable over plain http.
const PAGE = 'https://janvonrickenbach.github.io/departure-board/';
const API = 'https://transport.opendata.ch';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const send = (body, status, type) => new Response(body, {
      status, headers: { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' }
    });
    try {
      if (url.pathname === '/') {
        const r = await fetch(PAGE);
        const html = (await r.text()).replace("var API = '" + API + "'", "var API = ''");
        return send(html, r.status, 'text/html');
      }
      if (url.pathname === '/v1/stationboard' || url.pathname === '/v1/locations') {
        const r = await fetch(API + url.pathname + url.search, { cf: { cacheTtl: 30, cacheEverything: true } });
        return send(await r.text(), r.status, 'application/json');
      }
      return send('Not found', 404, 'text/plain');
    } catch (e) {
      return send('{}', 502, 'application/json');
    }
  }
};
