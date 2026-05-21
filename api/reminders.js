import supabase from './_supabase.js';

async function enrichReminders(reminders) {
  if (!reminders || reminders.length === 0) return [];

  const tagIds  = [...new Set(reminders.map(r => r.tag_id).filter(Boolean))];
  const listIds = [...new Set(reminders.map(r => r.list_id).filter(Boolean))];

  const [tagsRes, listsRes] = await Promise.all([
    tagIds.length  ? supabase.from('tags').select('id,name,color').in('id', tagIds)   : { data: [] },
    listIds.length ? supabase.from('lists').select('id,name,color').in('id', listIds) : { data: [] },
  ]);

  const tagsMap  = Object.fromEntries((tagsRes.data  || []).map(t => [t.id, t]));
  const listsMap = Object.fromEntries((listsRes.data || []).map(l => [l.id, l]));

  return reminders.map(r => ({
    ...r,
    tag_name:  tagsMap[r.tag_id]?.name  || '',
    tag_color: tagsMap[r.tag_id]?.color || '#999',
    list_name: listsMap[r.list_id]?.name || '',
  }));
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { uid } = req.query;
      if (!uid) return res.status(400).json({ error: 'uid required' });

      const { data, error } = await supabase
        .from('reminders').select('*').eq('uid', uid).order('id');
      if (error) throw error;

      const enriched = await enrichReminders(data || []);
      return res.status(200).json(enriched);
    }

    if (req.method === 'POST') {
      const { uid, title, description, location, time, tag_id, list_id } = req.body;
      const { data, error } = await supabase.from('reminders').insert({
        uid,
        title:       title?.trim(),
        description: description?.trim() || null,
        location:    location?.trim()    || null,
        time:        time || null,
        tag_id:      tag_id  ? parseInt(tag_id)  : null,
        list_id:     list_id ? parseInt(list_id) : null,
      }).select('*').single();
      if (error) throw error;

      const [enriched] = await enrichReminders([data]);
      return res.status(201).json(enriched);
    }

    if (req.method === 'PUT') {
      const { id, title, description, location, time, tag_id, list_id } = req.body;
      const { data, error } = await supabase.from('reminders').update({
        title:       title?.trim(),
        description: description?.trim() || null,
        location:    location?.trim()    || null,
        time:        time || null,
        tag_id:      tag_id  ? parseInt(tag_id)  : null,
        list_id:     list_id ? parseInt(list_id) : null,
      }).eq('id', id).select('*').single();
      if (error) throw error;

      const [enriched] = await enrichReminders([data]);
      return res.status(200).json(enriched);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('reminders').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('reminders error:', err);
    res.status(500).json({ error: err.message });
  }
}
