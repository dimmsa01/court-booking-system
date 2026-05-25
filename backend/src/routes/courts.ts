import { Router, Request, Response } from 'express';
import { body } from 'express-validator';
import { prisma } from '../prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// GET /api/courts?facilityId=X
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const facilityId = req.query.facilityId
      ? parseInt(String(req.query.facilityId))
      : undefined;

    const courts = await prisma.court.findMany({
      where: facilityId ? { facilityId } : undefined,
      include: { facility: true },
    });

    res.json({ success: true, data: courts });
  } catch (error) {
    console.error('Get courts error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch courts' });
  }
});

// GET /api/courts/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const court = await prisma.court.findUnique({
      where: { id: parseInt(req.params.id as string) },
      include: { facility: true },
    });

    if (!court) {
      res.status(404).json({ success: false, error: 'Court not found' });
      return;
    }

    res.json({ success: true, data: court });
  } catch (error) {
    console.error('Get court error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch court' });
  }
});

// POST /api/courts (admin only)
router.post(
  '/',
  authenticate,
  requireAdmin,
  validate([
    body('facilityId').isInt().withMessage('Facility ID is required'),
    body('name').notEmpty().withMessage('Name is required'),
    body('surface').notEmpty().withMessage('Surface type is required'),
    body('isIndoor').isBoolean().withMessage('isIndoor must be a boolean'),
  ]),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { facilityId, name, surface, isIndoor } = req.body;

      const facility = await prisma.facility.findUnique({ where: { id: facilityId } });
      if (!facility) {
        res.status(404).json({ success: false, error: 'Facility not found' });
        return;
      }

      const court = await prisma.court.create({
        data: { facilityId, name, surface, isIndoor },
        include: { facility: true },
      });

      res.status(201).json({ success: true, data: court });
    } catch (error) {
      console.error('Create court error:', error);
      res.status(500).json({ success: false, error: 'Failed to create court' });
    }
  }
);

// PUT /api/courts/:id (admin only)
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validate([
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('surface').optional().notEmpty().withMessage('Surface cannot be empty'),
    body('isIndoor').optional().isBoolean().withMessage('isIndoor must be a boolean'),
  ]),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, surface, isIndoor } = req.body;

      const court = await prisma.court.update({
        where: { id: parseInt(req.params.id as string) },
        data: {
          ...(name && { name }),
          ...(surface && { surface }),
          ...(isIndoor !== undefined && { isIndoor }),
        },
        include: { facility: true },
      });

      res.json({ success: true, data: court });
    } catch (error) {
      console.error('Update court error:', error);
      res.status(500).json({ success: false, error: 'Failed to update court' });
    }
  }
);

// DELETE /api/courts/:id (admin only)
router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  async (req: Request, res: Response): Promise<void> => {
    try {
      await prisma.court.delete({ where: { id: parseInt(req.params.id as string) } });
      res.json({ success: true, data: { message: 'Court deleted' } });
    } catch (error) {
      console.error('Delete court error:', error);
      res.status(500).json({ success: false, error: 'Failed to delete court' });
    }
  }
);

export default router;
