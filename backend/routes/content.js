
import express from 'express';
import supabase from '../supabaseClient.js';

const router = express.Router();

// Available menu items for the student dashboard.
router.get('/menu-items', async (req, res) => {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .eq('is_available', true)
    .order('id', { ascending: true });

  if (error) {
    console.error('PUBLIC MENU ERROR:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to load menu.',
    });
  }

  return res.json({ success: true, data });
});

// Available rewards for the student dashboard.
router.get('/rewards', async (req, res) => {
  const { data, error } = await supabase
    .from('rewards')
    .select('*')
    .eq('is_available', true)
    .order('id', { ascending: true });

  if (error) {
    console.error('PUBLIC REWARDS ERROR:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to load rewards.',
    });
  }

  return res.json({ success: true, data });
});

// Published announcements for students.
router.get('/announcements', async (req, res) => {
  const { data, error } = await supabase
    .from('announcements')
    .select('id, title, message, created_at')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('PUBLIC ANNOUNCEMENTS ERROR:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to load announcements.',
    });
  }

  return res.json({ success: true, data });
});

router.get('/dashboard-content', async (req, res) => {
  const { data, error } = await supabase
    .from('dashboard_content')
    .select('*')
    .eq('id', 1)
    .single();

  if (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to load dashboard content.',
    });
  }

  return res.json({ success: true, data });
});

export default router;
