import express from 'express';
import crypto from 'crypto';
import supabase from '../supabaseClient.js';

const router = express.Router();

function hashPin(pin, studentUuid) {
  return crypto
    .createHash('sha256')
    .update(`${studentUuid}:${String(pin).trim()}`)
    .digest('hex');
}

function isValidPinFormat(pin) {
  return /^\d{4,6}$/.test(String(pin || '').trim());
}

// Helper: find student row & wallet balance by 7-digit student_id
async function getStudentAndWallet(studentId) {
  const { data: student, error: studentError } = await supabase
    .from('students')
    .select('id, student_id, full_name, is_active, redemption_pin')
    .eq('student_id', studentId)
    .single();

  if (studentError || !student) {
    throw new Error('Student not found.');
  }

  if (student.is_active !== true) {
    throw new Error('Student account is inactive.');
  }

  const { data: wallet, error: walletError } = await supabase
    .from('wallets')
    .select('student_uuid, balance, reward_points')
    .eq('student_uuid', student.id)
    .single();

  if (walletError || !wallet) {
    throw new Error('Student wallet not found.');
  }

  return { student, wallet };
}

// ==========================================
// 0A. CHECK IF STUDENT HAS A REDEMPTION PIN
// ==========================================
router.get('/pin-status/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!/^\d{7}$/.test(String(studentId || ''))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Student ID.',
      });
    }

    const { data: student, error } = await supabase
      .from('students')
      .select('redemption_pin')
      .eq('student_id', studentId)
      .single();

    if (error || !student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    return res.json({
      success: true,
      hasPin: Boolean(student.redemption_pin),
    });
  } catch (error) {
    console.error('PIN STATUS ERROR:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to check PIN status.',
    });
  }
});

// ==========================================
// 0B. SET UP OR CHANGE REDEMPTION PIN
// ==========================================
router.post('/setup-pin', async (req, res) => {
  try {
    const { studentId, pin, currentPin } = req.body;

    if (!/^\d{7}$/.test(String(studentId || ''))) {
      return res.status(400).json({
        success: false,
        message: 'A valid 7-digit Student ID is required.',
      });
    }

    if (!isValidPinFormat(pin)) {
      return res.status(400).json({
        success: false,
        message: 'PIN must be 4 to 6 digits (numbers only).',
      });
    }

    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, redemption_pin')
      .eq('student_id', String(studentId))
      .single();

    if (studentError || !student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    // If a PIN already exists, require currentPin to change it
    if (student.redemption_pin) {
      if (!currentPin || hashPin(currentPin, student.id) !== student.redemption_pin) {
        return res.status(403).json({
          success: false,
          message: 'Current PIN is incorrect.',
        });
      }
    }

    const hashed = hashPin(pin, student.id);

    const { error: updateError } = await supabase
      .from('students')
      .update({ redemption_pin: hashed })
      .eq('id', student.id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return res.json({
      success: true,
      message: student.redemption_pin
        ? 'Redemption PIN updated successfully.'
        : 'Redemption PIN set up successfully!',
      hasPin: true,
    });
  } catch (error) {
    console.error('SETUP PIN ERROR:', error);
    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to save PIN.',
    });
  }
});

// ==========================================
// 1. REDEEM A REWARD (WITH PIN VERIFICATION)
// ==========================================
router.post('/redeem', async (req, res) => {
  try {
    const { studentId, rewardId, pin } = req.body;

    if (!/^\d{7}$/.test(String(studentId || ''))) {
      return res.status(400).json({
        success: false,
        message: 'A valid 7-digit Student ID is required.',
      });
    }

    if (!rewardId) {
      return res.status(400).json({
        success: false,
        message: 'Reward ID is required.',
      });
    }

    // 1. Fetch student & wallet
    const { student, wallet } = await getStudentAndWallet(String(studentId));

    // 2. Verify PIN setup and PIN match
    if (!student.redemption_pin) {
      return res.status(403).json({
        success: false,
        code: 'PIN_NOT_SET',
        message: 'Please set up your Redemption PIN first before redeeming rewards.',
      });
    }

    if (!pin || hashPin(pin, student.id) !== student.redemption_pin) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_PIN',
        message: 'Incorrect Redemption PIN. Please try again.',
      });
    }

    // 3. Fetch reward
    const { data: reward, error: rewardError } = await supabase
      .from('rewards')
      .select('id, name, points_cost, is_available')
      .eq('id', Number(rewardId))
      .single();

    if (rewardError || !reward || !reward.is_available) {
      return res.status(404).json({
        success: false,
        message: 'This reward is no longer available.',
      });
    }

    const currentPoints = Number(wallet.reward_points ?? 0);
    const cost = Number(reward.points_cost);

    if (currentPoints < cost) {
      return res.status(400).json({
        success: false,
        message: `Insufficient points. You need ${cost - currentPoints} more pts.`,
      });
    }

    // 4. Deduct points from wallets table
    const updatedPoints = currentPoints - cost;
    const { error: deductError } = await supabase
      .from('wallets')
      .update({ reward_points: updatedPoints })
      .eq('student_uuid', student.id);

    if (deductError) {
      throw new Error(deductError.message);
    }

    // 5. Create Pending Claim voucher in reward_redemptions
    const { data: redemption, error: insertError } = await supabase
      .from('reward_redemptions')
      .insert({
        student_uuid: student.id,
        reward_id: reward.id,
        reward_name: reward.name,
        points_spent: cost,
        status: 'pending',
      })
      .select('*')
      .single();

    if (insertError) {
      // Rollback points if voucher creation fails
      await supabase
        .from('wallets')
        .update({ reward_points: currentPoints })
        .eq('student_uuid', student.id);

      throw new Error(insertError.message);
    }

    const voucherCode = `KT-${redemption.id.slice(0, 6).toUpperCase()}`;

    return res.status(201).json({
      success: true,
      message: `Redeemed "${reward.name}"! Show voucher ${voucherCode} at the cashier.`,
      data: {
        redemption: {
          ...redemption,
          voucher_code: voucherCode,
        },
        remainingPoints: updatedPoints,
      },
    });
  } catch (error) {
    console.error('REWARD REDEEM ERROR:', error);
    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to redeem reward.',
    });
  }
});

// ==========================================
// 2. STUDENT REDEMPTION HISTORY / VOUCHERS
// ==========================================
router.get('/student/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id')
      .eq('student_id', studentId)
      .single();

    if (studentError || !student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    const { data, error } = await supabase
      .from('reward_redemptions')
      .select('*')
      .eq('student_uuid', student.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    const formatted = (data || []).map((row) => ({
      ...row,
      voucher_code: `KT-${row.id.slice(0, 6).toUpperCase()}`,
    }));

    return res.json({ success: true, data: formatted });
  } catch (error) {
    console.error('STUDENT REDEMPTIONS ERROR:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to load vouchers.',
    });
  }
});

// ==========================================
// 3. CASHIER / ADMIN: PENDING VOUCHERS
// ==========================================
router.get('/admin/pending', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('reward_redemptions')
      .select(`
        id,
        student_uuid,
        reward_id,
        reward_name,
        points_spent,
        status,
        created_at,
        students (
          student_id,
          full_name
        )
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    const formatted = (data || []).map((row) => ({
      ...row,
      voucher_code: `KT-${row.id.slice(0, 6).toUpperCase()}`,
    }));

    return res.json({ success: true, data: formatted });
  } catch (error) {
    console.error('ADMIN PENDING REDEMPTIONS ERROR:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to load pending reward vouchers.',
    });
  }
});

// ==========================================
// 4. CASHIER / ADMIN: CONFIRM CLAIM
// ==========================================
router.post('/admin/:id/confirm', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: existing, error: fetchError } = await supabase
      .from('reward_redemptions')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({
        success: false,
        message: 'Voucher not found.',
      });
    }

    if (existing.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Voucher is already ${existing.status}.`,
      });
    }

    const { data: updated, error: updateError } = await supabase
      .from('reward_redemptions')
      .update({ status: 'claimed' })
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) {
      throw new Error(updateError.message);
    }

    return res.json({
      success: true,
      message: 'Reward voucher confirmed as claimed.',
      data: updated,
    });
  } catch (error) {
    console.error('CONFIRM REDEMPTION ERROR:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to confirm voucher.',
    });
  }
});

export default router;