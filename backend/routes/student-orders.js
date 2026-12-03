
import express from 'express';
import supabase from '../supabaseClient.js';

const router = express.Router();

function normalizeStudentId(value) {
  if (typeof value !== 'string') return null;

  const normalized = value.trim().replace(/-/g, '');

  return /^[0-9]{7}$/.test(normalized)
    ? normalized
    : null;
}

// ==========================================
// GET STUDENT ORDER HISTORY
// GET /api/student-orders/:studentId
// ==========================================

router.get('/:studentId', async (req, res) => {
  try {
    const studentId = normalizeStudentId(req.params.studentId);

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'A valid 7-digit Student ID is required.',
      });
    }

    // Find the existing student.
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, student_id, is_active')
      .eq('student_id', studentId)
      .maybeSingle();

    if (studentError) {
      console.error('ORDER HISTORY STUDENT LOOKUP ERROR:', studentError);

      return res.status(500).json({
        success: false,
        message: 'Unable to verify student.',
      });
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student ID was not found.',
      });
    }

    if (student.is_active !== true) {
      return res.status(403).json({
        success: false,
        message: 'Student account is inactive.',
      });
    }

    // Retrieve this student's orders and their items.
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select(`
        id,
        total_amount,
        status,
        payment_method,
        created_at,
        order_items (
          id,
          item_name,
          unit_price,
          quantity,
          line_total
        )
      `)
      .eq('student_uuid', student.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (ordersError) {
      console.error('ORDER HISTORY ERROR:', ordersError);

      return res.status(500).json({
        success: false,
        message: 'Unable to load order history.',
      });
    }

    return res.json({
      success: true,
      data: orders || [],
    });

  } catch (error) {
    console.error('GET ORDER HISTORY ERROR:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve order history.',
    });
  }
});

// ==========================================
// CREATE STUDENT ORDER
// POST /api/student-orders
// ==========================================

router.post('/', async (req, res) => {
  try {
    const studentId = normalizeStudentId(req.body?.studentId);
    const items = req.body?.items;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'A valid 7-digit Student ID is required.',
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty.',
      });
    }

    if (items.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Too many different items in one order.',
      });
    }

    // Validate and combine duplicate menu item IDs.
    const quantities = new Map();

    for (const item of items) {
      const menuItemId = Number(item?.menuItemId);
      const quantity = Number(item?.quantity);

      if (
        !Number.isSafeInteger(menuItemId) ||
        menuItemId <= 0 ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0 ||
        quantity > 100
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid menu item or quantity.',
        });
      }

      const combined = (quantities.get(menuItemId) || 0) + quantity;

      if (combined > 100) {
        return res.status(400).json({
          success: false,
          message: 'Maximum quantity per item is 100.',
        });
      }

      quantities.set(menuItemId, combined);
    }

    // Find an existing active student.
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, student_id, is_active')
      .eq('student_id', studentId)
      .maybeSingle();

    if (studentError) {
      console.error('ORDER STUDENT LOOKUP ERROR:', studentError);

      return res.status(500).json({
        success: false,
        message: 'Unable to verify student.',
      });
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student ID was not found.',
      });
    }

    if (student.is_active !== true) {
      return res.status(403).json({
        success: false,
        message: 'Student account is inactive.',
      });
    }

    // Fetch actual menu prices from Supabase.
    const menuItemIds = [...quantities.keys()];

    const { data: menuItems, error: menuError } = await supabase
      .from('menu_items')
      .select('id, name, price, is_available')
      .in('id', menuItemIds);

    if (menuError) {
      console.error('ORDER MENU LOOKUP ERROR:', menuError);

      return res.status(500).json({
        success: false,
        message: 'Unable to validate menu items.',
      });
    }

    if (!menuItems || menuItems.length !== menuItemIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more menu items do not exist.',
      });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const menuItem of menuItems) {
      if (!menuItem.is_available) {
        return res.status(400).json({
          success: false,
          message: `${menuItem.name} is currently unavailable.`,
        });
      }

      const quantity = quantities.get(menuItem.id);
      const unitPrice = Number(menuItem.price);

      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        return res.status(400).json({
          success: false,
          message: 'A menu item has an invalid price.',
        });
      }

      const lineTotal = Math.round(unitPrice * quantity * 100) / 100;

      totalAmount += lineTotal;

      orderItems.push({
        menu_item_id: menuItem.id,
        item_name: menuItem.name,
        unit_price: unitPrice,
        quantity,
        line_total: lineTotal,
      });
    }

    totalAmount = Math.round(totalAmount * 100) / 100;

    // Create the pending order.
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        student_uuid: student.id,
        total_amount: totalAmount,
        status: 'pending',
        payment_method: 'cash',
      })
      .select('id, student_uuid, total_amount, status, created_at')
      .single();

    if (orderError) {
      console.error('CREATE ORDER ERROR:', orderError);

      return res.status(500).json({
        success: false,
        message: 'Unable to create your order.',
      });
    }

    // Save the items belonging to the order.
    const itemsWithOrderId = orderItems.map((item) => ({
      ...item,
      order_id: order.id,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(itemsWithOrderId);

    if (itemsError) {
      console.error('SAVE ORDER ITEMS ERROR:', itemsError);

      // Prevent an incomplete order from being confirmed.
      const { error: cancelError } = await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', order.id)
        .eq('status', 'pending');

      if (cancelError) {
        console.error('ORDER CLEANUP ERROR:', cancelError);
      }

      return res.status(500).json({
        success: false,
        message: 'Unable to save order items. Please try again.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Order submitted. Please wait for cashier confirmation.',
      data: {
        orderId: order.id,
        studentId: student.student_id,
        totalAmount: order.total_amount,
        status: order.status,
      },
    });

  } catch (error) {
    console.error('CREATE STUDENT ORDER ERROR:', error);

    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred while creating your order.',
    });
  }
});

export default router;
