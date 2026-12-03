
import express from 'express';
import supabase from '../supabaseClient.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = express.Router();

// All routes in this file require an authenticated administrator.
router.use(requireAdmin);

function validId(value) {
  return /^\d+$/.test(value);
}

function sendError(res, error, message) {
  console.error(message, error);

  return res.status(500).json({
    success: false,
    message: error?.message || message,
  });
}

// ==========================================
// VERIFY ADMIN
// GET /api/admin/me
// ==========================================

router.get('/me', (req, res) => {
  return res.json({
    success: true,
    message: 'Administrator verified successfully.',
    admin: req.admin,
  });
});

// ==========================================
// MENU ITEMS
// ==========================================

// GET /api/admin/menu-items
router.get('/menu-items', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('id', { ascending: true });

    if (error) return sendError(res, error, 'Unable to load menu items.');

    return res.json({ success: true, data });
  } catch (error) {
    return sendError(res, error, 'Unable to load menu items.');
  }
});

// POST /api/admin/menu-items

router.post('/menu-items', async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      image_url,
      is_available = true,
      is_popular_today = false,
    } = req.body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof category !== 'string' ||
      !category.trim() ||
      price === undefined ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, category, and a valid non-negative price are required.',
      });
    }

    const { data, error } = await supabase
      .from('menu_items')
      .insert({
        name: name.trim(),
        description: description?.trim() || null,
        price: Number(price),
        category: category.trim(),
        image_url: image_url?.trim() || null,
        is_available: Boolean(is_available),
        is_popular_today: Boolean(is_popular_today),
      })
      .select()
      .single();

    if (error) return sendError(res, error, 'Unable to create menu item.');

    return res.status(201).json({ success: true, data });
  } catch (error) {
    return sendError(res, error, 'Unable to create menu item.');
  }
});


// PUT /api/admin/menu-items/:id

router.put('/menu-items/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid menu item ID.',
      });
    }

    const {
      name,
      description,
      price,
      category,
      image_url,
      is_available,
      is_popular_today,
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Name is required.',
        });
      }

      updates.name = name.trim();
    }

    if (description !== undefined) {
      updates.description = description?.trim() || null;
    }

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid price.',
        });
      }

      updates.price = Number(price);
    }

    if (category !== undefined) {
      if (typeof category !== 'string' || !category.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Category is required.',
        });
      }

      updates.category = category.trim();
    }

    if (image_url !== undefined) {
      updates.image_url = image_url?.trim() || null;
    }

    if (is_available !== undefined) {
      if (typeof is_available !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'Availability must be true or false.',
        });
      }

      updates.is_available = is_available;
    }

    // IMPORTANT: Save Popular Today status.
    if (is_popular_today !== undefined) {
      if (typeof is_popular_today !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'Popular Today must be true or false.',
        });
      }

      updates.is_popular_today = is_popular_today;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No changes supplied.',
      });
    }

    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('menu_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return sendError(res, error, 'Unable to update menu item.');
    }

    return res.json({
      success: true,
      message: 'Menu item updated successfully.',
      data,
    });
  } catch (error) {
    return sendError(res, error, 'Unable to update menu item.');
  }
});


// DELETE /api/admin/menu-items/:id
router.delete('/menu-items/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid menu item ID.',
      });
    }

    const { error } = await supabase
      .from('menu_items')
      .delete()
      .eq('id', id);

    if (error) return sendError(res, error, 'Unable to delete menu item.');

    return res.json({ success: true, message: 'Menu item deleted.' });
  } catch (error) {
    return sendError(res, error, 'Unable to delete menu item.');
  }
});

// ==========================================
// REWARDS
// ==========================================

// GET /api/admin/rewards
router.get('/rewards', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rewards')
      .select('*')
      .order('id', { ascending: true });

    if (error) return sendError(res, error, 'Unable to load rewards.');

    return res.json({ success: true, data });
  } catch (error) {
    return sendError(res, error, 'Unable to load rewards.');
  }
});

// POST /api/admin/rewards
router.post('/rewards', async (req, res) => {
  try {
    const {
      name,
      description,
      points_cost,
      icon,
      image_url,
      is_available = true,
    } = req.body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      !Number.isInteger(Number(points_cost)) ||
      Number(points_cost) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'A reward name and valid non-negative points cost are required.',
      });
    }

    const { data, error } = await supabase
      .from('rewards')
      .insert({
        name: name.trim(),
        description: description?.trim() || null,
        points_cost: Number(points_cost),
        icon: icon?.trim() || null,
        image_url: image_url?.trim() || null,
        is_available: Boolean(is_available),
      })
      .select()
      .single();

    if (error) return sendError(res, error, 'Unable to create reward.');

    return res.status(201).json({ success: true, data });
  } catch (error) {
    return sendError(res, error, 'Unable to create reward.');
  }
});

// PUT /api/admin/rewards/:id
router.put('/rewards/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid reward ID.' });
    }

    const {
      name,
      description,
      points_cost,
      icon,
      image_url,
      is_available,
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ success: false, message: 'Reward name is required.' });
      }
      updates.name = name.trim();
    }

    if (description !== undefined) updates.description = description?.trim() || null;

    if (points_cost !== undefined) {
      if (!Number.isInteger(Number(points_cost)) || Number(points_cost) < 0) {
        return res.status(400).json({ success: false, message: 'Invalid points cost.' });
      }
      updates.points_cost = Number(points_cost);
    }

    if (icon !== undefined) updates.icon = icon?.trim() || null;
    if (image_url !== undefined) updates.image_url = image_url?.trim() || null;
    if (is_available !== undefined) updates.is_available = Boolean(is_available);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No changes supplied.' });
    }

    const { data, error } = await supabase
      .from('rewards')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) return sendError(res, error, 'Unable to update reward.');

    return res.json({ success: true, data });
  } catch (error) {
    return sendError(res, error, 'Unable to update reward.');
  }
});

// DELETE /api/admin/rewards/:id
router.delete('/rewards/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid reward ID.' });
    }

    const { error } = await supabase
      .from('rewards')
      .delete()
      .eq('id', id);

    if (error) return sendError(res, error, 'Unable to delete reward.');

    return res.json({ success: true, message: 'Reward deleted.' });
  } catch (error) {
    return sendError(res, error, 'Unable to delete reward.');
  }
});

// ==========================================
// ANNOUNCEMENTS
// Requires the announcements table below.
// ==========================================

router.get('/announcements', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return sendError(res, error, 'Unable to load announcements.');

    return res.json({ success: true, data });
  } catch (error) {
    return sendError(res, error, 'Unable to load announcements.');
  }
});

router.post('/announcements', async (req, res) => {
  try {
    const { title, message, is_published = true } = req.body;

    if (
      typeof title !== 'string' || !title.trim() ||
      typeof message !== 'string' || !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Announcement title and message are required.',
      });
    }

    const { data, error } = await supabase
      .from('announcements')
      .insert({
        title: title.trim(),
        message: message.trim(),
        is_published: Boolean(is_published),
      })
      .select()
      .single();

    if (error) return sendError(res, error, 'Unable to create announcement.');

    return res.status(201).json({ success: true, data });
  } catch (error) {
    return sendError(res, error, 'Unable to create announcement.');
  }
});

router.put('/announcements/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, is_published } = req.body;

    if (!validId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID.' });
    }

    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Title is required.' });
      }
      updates.title = title.trim();
    }

    if (message !== undefined) {
      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ success: false, message: 'Message is required.' });
      }
      updates.message = message.trim();
    }

    if (is_published !== undefined) updates.is_published = Boolean(is_published);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No changes supplied.' });
    }

    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('announcements')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) return sendError(res, error, 'Unable to update announcement.');

    return res.json({ success: true, data });
  } catch (error) {
    return sendError(res, error, 'Unable to update announcement.');
  }
});

router.delete('/announcements/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID.' });
    }

    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id);

    if (error) return sendError(res, error, 'Unable to delete announcement.');

    return res.json({ success: true, message: 'Announcement deleted.' });
  } catch (error) {
    return sendError(res, error, 'Unable to delete announcement.');
  }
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
      message: error.message,
    });
  }

  return res.json({ success: true, data });
});

router.put('/dashboard-content', async (req, res) => {
  const {
    welcome_title,
    welcome_message,
    promo_title,
    promo_message,
  } = req.body;

  const updates = {};

  if (typeof welcome_title === 'string') {
    updates.welcome_title = welcome_title.trim();
  }

  if (typeof welcome_message === 'string') {
    updates.welcome_message = welcome_message.trim();
  }

  if (typeof promo_title === 'string') {
    updates.promo_title = promo_title.trim();
  }

  if (typeof promo_message === 'string') {
    updates.promo_message = promo_message.trim();
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No dashboard content changes supplied.',
    });
  }

  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('dashboard_content')
    .update(updates)
    .eq('id', 1)
    .select()
    .single();

  if (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }

  return res.json({ success: true, data });
});

function isUuid(value) {
  return typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

// ==========================================
// PENDING CHECKOUTS
// ==========================================

// GET /api/admin/orders/pending
router.get('/orders/pending', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id,
        student_uuid,
        total_amount,
        status,
        payment_method,
        created_at,
        students (
          student_id,
          full_name
        ),
        order_items (
          id,
          item_name,
          unit_price,
          quantity,
          line_total
        )
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    if (error) {
      return sendError(res, error, 'Unable to load pending checkouts.');
    }

    return res.json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    return sendError(res, error, 'Unable to load pending checkouts.');
  }
});

// ==========================================
// CONFIRM CHECKOUT
// POST /api/admin/orders/:id/confirm
// ==========================================

router.post('/orders/:id/confirm', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isUuid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.',
      });
    }

    const { data, error } = await supabase.rpc(
      'admin_confirm_checkout',
      {
        p_order_id: id,
      }
    );

    if (error) {
      console.error('CHECKOUT CONFIRMATION ERROR:', error);

      return res.status(400).json({
        success: false,
        message: error.message || 'Unable to confirm checkout.',
      });
    }

    return res.json({
      success: true,
      message: 'Checkout confirmed and reward points awarded.',
      data,
    });
  } catch (error) {
    return sendError(res, error, 'Unable to confirm checkout.');
  }
});

export default router;
