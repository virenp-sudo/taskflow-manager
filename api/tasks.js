import supabase from './_supabase.js';

// Manual join helper — avoids needing FK constraints in schema cache
async function enrichTasks(tasks) {
  if (!tasks || tasks.length === 0) return [];

  // Collect unique IDs
  const tagIds  = [...new Set(tasks.map(t => t.tag_id).filter(Boolean))];
  const listIds = [...new Set(tasks.map(t => t.list_id).filter(Boolean))];

  // Fetch tags and lists in parallel
  const [tagsRes, listsRes] = await Promise.all([
    tagIds.length  ? supabase.from('tags').select('id,name,color').in('id', tagIds)   : { data: [] },
    listIds.length ? supabase.from('lists').select('id,name,color').in('id', listIds) : { data: [] },
  ]);

  const tagsMap  = Object.fromEntries((tagsRes.data  || []).map(t => [t.id, t]));
  const listsMap = Object.fromEntries((listsRes.data || []).map(l => [l.id, l]));

  return tasks.map(t => ({
    ...t,
    tag_name:  tagsMap[t.tag_id]?.name  || '',
    tag_color: tagsMap[t.tag_id]?.color || '#999',
    list_name: listsMap[t.list_id]?.name || '',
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
        .from('tasks')
        .select('*')
        .eq('uid', uid)
        .order('created_at', { ascending: false });
      if (error) throw error;

      const enriched = await enrichTasks(data || []);
      return res.status(200).json(enriched);
    }

    if (req.method === 'POST') {
      const { uid, title, description, status, tag_id, list_id, due_date } = req.body;
      const { data, error } = await supabase.from('tasks').insert({
        uid,
        title:       title?.trim(),
        description: description?.trim() || null,
        status:      status || 'todo',
        tag_id:      tag_id  ? parseInt(tag_id)  : null,
        list_id:     list_id ? parseInt(list_id) : null,
        due_date:    due_date || null,
        deleted:     false,
      }).select('*').single();
      if (error) throw error;

      const [enriched] = await enrichTasks([data]);
      return res.status(201).json(enriched);
    }

    if (req.method === 'PUT') {
      const { id, title, description, status, tag_id, list_id, due_date, deleted } = req.body;
      const updateData = {};
      if (title       !== undefined) updateData.title       = title?.trim();
      if (description !== undefined) updateData.description = description?.trim() || null;
      if (status      !== undefined) updateData.status      = status;
      if (tag_id      !== undefined) updateData.tag_id      = tag_id  ? parseInt(tag_id)  : null;
      if (list_id     !== undefined) updateData.list_id     = list_id ? parseInt(list_id) : null;
      if (due_date    !== undefined) updateData.due_date    = due_date || null;
      if (deleted     !== undefined) updateData.deleted     = deleted;

      const { data, error } = await supabase
        .from('tasks').update(updateData).eq('id', id).select('*').single();
      if (error) throw error;

      const [enriched] = await enrichTasks([data]);
      return res.status(200).json(enriched);
    }

    if (req.method === 'DELETE') {
      // Soft-delete
      const { id } = req.body;
      const { error } = await supabase.from('tasks').update({ deleted: true }).eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('tasks error:', err);
    res.status(500).json({ error: err.message });
  }
}
