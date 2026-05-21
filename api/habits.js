import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { uid } = req.query;
      if (!uid) return res.status(400).json({ error: 'uid required' });
      const { data, error } = await supabase.from('habits').select('*').eq('uid', uid).order('id');
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { uid, title, time_start, time_end, emoji } = req.body;
      const { data, error } = await supabase.from('habits').insert({ uid, title, time_start, time_end, emoji }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, title, time_start, time_end, emoji } = req.body;
      const { data, error } = await supabase.from('habits').update({ title, time_start, time_end, emoji }).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('habits').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('habits error:', err);
    res.status(500).json({ error: err.message });
  }
}
