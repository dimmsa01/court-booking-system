import { Router, Request, Response } from 'express';
import { body } from 'express-validator';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateRatings } from '../services/ratingService';

const router = Router();

// POST /api/ratings/record-match (admin only)
router.post(
  '/record-match',
  authenticate,
  requireAdmin,
  validate([
    body('winnerId').isInt().withMessage('Winner ID is required'),
    body('loserId').isInt().withMessage('Loser ID is required'),
    body('facilityId').isInt().withMessage('Facility ID is required'),
  ]),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { winnerId, loserId, facilityId } = req.body;

      if (winnerId === loserId) {
        res.status(400).json({ success: false, error: 'Winner and loser must be different players' });
        return;
      }

      const result = await updateRatings(winnerId, loserId, facilityId);

      res.json({ success: true, data: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to record match';
      console.error('Record match error:', error);
      res.status(500).json({ success: false, error: message });
    }
  }
);

export default router;
