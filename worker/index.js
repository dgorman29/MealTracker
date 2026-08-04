const CATEGORIES = new Set(['good', 'fair', 'poor']);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/entries' && request.method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT id, date, meal, category, foods, notes, created_at FROM entries ORDER BY created_at ASC'
      ).all();
      return json(results.map(rowToEntry));
    }

    if (url.pathname === '/api/entries' && request.method === 'POST') {
      let body;
      try {
        body = await request.json();
      } catch (e) {
        return json({ error: 'Invalid JSON body' }, 400);
      }

      const { date, meal, category, foods, notes } = body;
      if (typeof date !== 'string' || typeof meal !== 'string' || !CATEGORIES.has(category) ||
          !Array.isArray(foods) || foods.length === 0) {
        return json({ error: 'Missing or invalid fields' }, 400);
      }

      const id = crypto.randomUUID();
      const createdAt = Date.now();
      await env.DB.prepare(
        'INSERT INTO entries (id, date, meal, category, foods, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, date, meal, category, JSON.stringify(foods), notes || '', createdAt).run();

      return json({ id, date, meal, category, foods, notes: notes || '', createdAt }, 201);
    }

    const deleteMatch = url.pathname.match(/^\/api\/entries\/([^/]+)$/);
    if (deleteMatch && request.method === 'DELETE') {
      const id = decodeURIComponent(deleteMatch[1]);
      await env.DB.prepare('DELETE FROM entries WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }

    // Anything else falls through to the static frontend (public/).
    return env.ASSETS.fetch(request);
  }
};

function rowToEntry(row) {
  return {
    id: row.id,
    date: row.date,
    meal: row.meal,
    category: row.category,
    foods: JSON.parse(row.foods),
    notes: row.notes,
    createdAt: row.created_at
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
