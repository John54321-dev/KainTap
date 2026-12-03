
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import supabase from '../supabaseClient.js';

const router = express.Router();

// ==========================================
// RATE LIMITERS
// ==========================================

const verificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const profileLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const walletLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

// ==========================================
// STUDENT ID VALIDATION
// ==========================================

function normalizeStudentId(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim().replace(/-/g, '');

  return /^[0-9]{7}$/.test(normalized)
    ? normalized
    : null;
}

// ==========================================
// VERIFY EXISTING STUDENT
// POST /api/student-verification/verify
// ==========================================

router.post('/verify', verificationLimiter, async (req, res) => {
  try {
    const normalizedId = normalizeStudentId(
      req.body?.studentId
    );

    if (!normalizedId) {
      return res.status(400).json({
        valid: false,
        message: 'Student ID must contain exactly 7 digits.',
      });
    }

    // Find an existing student.
    const { data: student, error: lookupError } = await supabase
      .from('students')
      .select('id, student_id, full_name, is_active')
      .eq('student_id', normalizedId)
      .maybeSingle();

    if (lookupError) {
      console.error('STUDENT LOOKUP ERROR:', lookupError);

      return res.status(500).json({
        valid: false,
        message: 'Unable to verify student account.',
      });
    }

    // Do not automatically register unknown students.
    if (!student) {
      return res.status(404).json({
        valid: false,
        message: 'Student ID was not found. Please contact the administrator.',
      });
    }

    if (student.is_active !== true) {
      return res.status(403).json({
        valid: false,
        message: 'This student account is inactive.',
      });
    }

    // Login history is optional.
    const { error: loginError } = await supabase
      .from('student_logins')
      .insert({
        student_id: normalizedId,
      });

    if (loginError) {
      console.warn(
        'LOGIN HISTORY WAS NOT SAVED:',
        loginError.message
      );
    }

    return res.status(200).json({
      valid: true,
      message: 'Student verified successfully.',
      student: {
        id: student.id,
        studentId: student.student_id,
        fullName: student.full_name || '',
        isActive: student.is_active,
      },
    });

  } catch (error) {
    console.error('STUDENT VERIFICATION ERROR:', error);

    return res.status(500).json({
      valid: false,
      message: 'An unexpected error occurred.',
    });
  }
});

// ==========================================
// GET STUDENT PROFILE
// GET /api/student-verification/:studentId/profile
// ==========================================

router.get(
  '/:studentId/profile',
  profileLimiter,
  async (req, res) => {
    try {
      const normalizedId = normalizeStudentId(
        req.params.studentId
      );

      if (!normalizedId) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Student ID.',
        });
      }

      const { data: student, error } = await supabase
        .from('students')
        .select('id, student_id, full_name, is_active')
        .eq('student_id', normalizedId)
        .maybeSingle();

      if (error) {
        console.error('PROFILE LOOKUP ERROR:', error);

        return res.status(500).json({
          success: false,
          message: 'Unable to load student profile.',
        });
      }

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student account was not found.',
        });
      }

      if (student.is_active !== true) {
        return res.status(403).json({
          success: false,
          message: 'This student account is inactive.',
        });
      }

      return res.json({
        success: true,
        student: {
          id: student.id,
          studentId: student.student_id,
          fullName: student.full_name || '',
          isActive: student.is_active,
        },
      });

    } catch (error) {
      console.error('GET PROFILE ERROR:', error);

      return res.status(500).json({
        success: false,
        message: 'Unable to load profile.',
      });
    }
  }
);

// ==========================================
// GET STUDENT WALLET AND REWARD POINTS
// GET /api/student-verification/:studentId/wallet
// ==========================================

router.get(
  '/:studentId/wallet',
  walletLimiter,
  async (req, res) => {
    try {
      const normalizedId = normalizeStudentId(
        req.params.studentId
      );

      if (!normalizedId) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Student ID.',
        });
      }

      // Find the student first.
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('id, student_id, is_active')
        .eq('student_id', normalizedId)
        .maybeSingle();

      if (studentError) {
        console.error('WALLET STUDENT LOOKUP ERROR:', studentError);

        return res.status(500).json({
          success: false,
          message: 'Unable to verify student account.',
        });
      }

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student account was not found.',
        });
      }

      if (student.is_active !== true) {
        return res.status(403).json({
          success: false,
          message: 'Student account is inactive.',
        });
      }

      // Retrieve the student's wallet.
      const { data: wallet, error: walletError } = await supabase
        .from('wallets')
        .select('balance, reward_points')
        .eq('student_uuid', student.id)
        .maybeSingle();

      if (walletError) {
        console.error('WALLET LOOKUP ERROR:', walletError);

        return res.status(500).json({
          success: false,
          message: 'Unable to retrieve student wallet.',
        });
      }

      const rewardPoints = Number(
        wallet?.reward_points ?? 0
      );

      const balance = Number(
        wallet?.balance ?? 0
      );

      return res.json({
        success: true,
        message: 'Student wallet retrieved successfully.',
        data: {
          studentId: student.student_id,
          balance,
          rewardPoints,
          reward_points: rewardPoints,
        },
      });

    } catch (error) {
      console.error('GET STUDENT WALLET ERROR:', error);

      return res.status(500).json({
        success: false,
        message: 'Unable to retrieve student wallet.',
      });
    }
  }
);

// ==========================================
// UPDATE STUDENT NAME
// PATCH /api/student-verification/:studentId/profile
// ==========================================

router.patch(
  '/:studentId/profile',
  profileLimiter,
  async (req, res) => {
    try {
      const normalizedId = normalizeStudentId(
        req.params.studentId
      );

      if (!normalizedId) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Student ID.',
        });
      }

      const fullName =
        typeof req.body?.fullName === 'string'
          ? req.body.fullName.trim().replace(/\s+/g, ' ')
          : '';

      if (fullName.length < 2 || fullName.length > 100) {
        return res.status(400).json({
          success: false,
          message: 'Name must be between 2 and 100 characters.',
        });
      }

      const { data: existingStudent, error: lookupError } =
        await supabase
          .from('students')
          .select('student_id, is_active')
          .eq('student_id', normalizedId)
          .maybeSingle();

      if (lookupError) {
        console.error('PROFILE UPDATE LOOKUP ERROR:', lookupError);

        return res.status(500).json({
          success: false,
          message: 'Unable to verify student profile.',
        });
      }

      if (!existingStudent) {
        return res.status(404).json({
          success: false,
          message: 'Student account was not found.',
        });
      }

      if (existingStudent.is_active !== true) {
        return res.status(403).json({
          success: false,
          message: 'Student account is inactive.',
        });
      }

      const { data: updatedStudent, error: updateError } =
        await supabase
          .from('students')
          .update({
            full_name: fullName,
          })
          .eq('student_id', normalizedId)
          .select('student_id, full_name, is_active')
          .single();

      if (updateError) {
        console.error('PROFILE UPDATE ERROR:', updateError);

        return res.status(500).json({
          success: false,
          message: 'Unable to save your name.',
        });
      }

      return res.json({
        success: true,
        message: 'Your profile was updated successfully.',
        student: {
          studentId: updatedStudent.student_id,
          fullName: updatedStudent.full_name || '',
          isActive: updatedStudent.is_active,
        },
      });

    } catch (error) {
      console.error('UPDATE PROFILE ERROR:', error);

      return res.status(500).json({
        success: false,
        message: 'An unexpected error occurred.',
      });
    }
  }
);

export default router;
