
import express from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = express.Router();

// Verify the authenticated administrator.
router.get('/me', requireAdmin, (req, res) => {
  return res.json({
    success: true,
    message: 'Administrator verified successfully.',
    admin: req.admin,
  });
});

export default router;
