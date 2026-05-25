import { Router, Response } from 'express';
import { body, query } from 'express-validator';
import { prisma } from '../prisma';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types/express';

const router = Router();

// GET /api/players?facilityId=X
router.get(
  '/',
  authenticate,
  validate([
    query('facilityId').optional().isInt().withMessage('facilityId must be an integer'),
  ]),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const facilityId = req.query.facilityId ? parseInt(req.query.facilityId as string) : undefined;

      const profiles = await prisma.playerProfile.findMany({
        where: facilityId ? { facilityId } : undefined,
        include: {
          user: {
            select: { id: true, name: true, email: true, avatarUrl: true },
          },
          facility: true,
        },
        orderBy: { rating: 'desc' },
      });

      res.json({ success: true, data: profiles });
    } catch (error) {
      console.error('Get players error:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch players' });
    }
  }
);

// GET /api/players/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(req.params.id as string) },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        createdAt: true,
        playerProfiles: {
          include: { facility: true },
        },
      },
    });

    if (!user) {
      res.status(404).json({ success: false, error: 'Player not found' });
      return;
    }

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Get player error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch player' });
  }
});

// PUT /api/players/profile
router.put(
  '/profile',
  authenticate,
  validate([
    body('facilityId').isInt().withMessage('Facility ID is required'),
    body('availableDays').optional().isArray().withMessage('availableDays must be an array'),
    body('preferredTimes').optional().isArray().withMessage('preferredTimes must be an array'),
    body('notifyOnRelease').optional().isBoolean(),
    body('notifyAll').optional().isBoolean(),
  ]),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { facilityId, availableDays, preferredTimes, notifyOnRelease, notifyAll } = req.body;
      const userId = req.user!.id;

      const profile = await prisma.playerProfile.upsert({
        where: {
          userId_facilityId: { userId, facilityId },
        },
        update: {
          ...(availableDays !== undefined && { availableDays: JSON.stringify(availableDays) }),
          ...(preferredTimes !== undefined && { preferredTimes: JSON.stringify(preferredTimes) }),
          ...(notifyOnRelease !== undefined && { notifyOnRelease }),
          ...(notifyAll !== undefined && { notifyAll }),
        },
        create: {
          userId,
          facilityId,
          availableDays: JSON.stringify(availableDays || []),
          preferredTimes: JSON.stringify(preferredTimes || []),
          notifyOnRelease: notifyOnRelease ?? true,
          notifyAll: notifyAll ?? false,
        },
        include: { facility: true },
      });

      res.json({ success: true, data: profile });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ success: false, error: 'Failed to update profile' });
    }
  }
);

export default router;
