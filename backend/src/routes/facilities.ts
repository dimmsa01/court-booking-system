import { Router, Request, Response } from 'express';
import { body } from 'express-validator';
import { prisma } from '../prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// GET /api/facilities
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const facilities = await prisma.facility.findMany({
      include: {
        courts: true,
        _count: { select: { courts: true, playerProfiles: true } },
      },
    });

    res.json({ success: true, data: facilities });
  } catch (error) {
    console.error('Get facilities error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch facilities' });
  }
});

// GET /api/facilities/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const facility = await prisma.facility.findUnique({
      where: { id: parseInt(req.params.id as string) },
      include: {
        courts: true,
        _count: { select: { playerProfiles: true } },
      },
    });

    if (!facility) {
      res.status(404).json({ success: false, error: 'Facility not found' });
      return;
    }

    res.json({ success: true, data: facility });
  } catch (error) {
    console.error('Get facility error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch facility' });
  }
});

// POST /api/facilities (admin only)
router.post(
  '/',
  authenticate,
  requireAdmin,
  validate([
    body('name').notEmpty().withMessage('Name is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('address').notEmpty().withMessage('Address is required'),
  ]),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, city, address, description, imageUrl } = req.body;

      const facility = await prisma.facility.create({
        data: { name, city, address, description, imageUrl },
      });

      res.status(201).json({ success: true, data: facility });
    } catch (error) {
      console.error('Create facility error:', error);
      res.status(500).json({ success: false, error: 'Failed to create facility' });
    }
  }
);

// PUT /api/facilities/:id (admin only)
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validate([
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('city').optional().notEmpty().withMessage('City cannot be empty'),
    body('address').optional().notEmpty().withMessage('Address cannot be empty'),
  ]),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, city, address, description, imageUrl } = req.body;

      const facility = await prisma.facility.update({
        where: { id: parseInt(req.params.id as string) },
        data: {
          ...(name && { name }),
          ...(city && { city }),
          ...(address && { address }),
          ...(description !== undefined && { description }),
          ...(imageUrl !== undefined && { imageUrl }),
        },
      });

      res.json({ success: true, data: facility });
    } catch (error) {
      console.error('Update facility error:', error);
      res.status(500).json({ success: false, error: 'Failed to update facility' });
    }
  }
);

export default router;
