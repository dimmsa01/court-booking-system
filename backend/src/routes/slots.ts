import { Router, Request, Response } from 'express';
import { body, query } from 'express-validator';
import { prisma } from '../prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// GET /api/slots?courtId=X&weekStart=Y
router.get(
  '/',
  validate([
    query('courtId').isInt().withMessage('courtId is required'),
    query('weekStart').isISO8601().withMessage('weekStart must be a valid date'),
  ]),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const courtId = parseInt(req.query.courtId as string);
      const weekStart = new Date(req.query.weekStart as string);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const slots = await prisma.timeSlot.findMany({
        where: {
          courtId,
          date: {
            gte: weekStart,
            lt: weekEnd,
          },
        },
        include: {
          bookings: {
            where: {
              status: { in: ['PENDING', 'CONFIRMED'] },
            },
            include: {
              player: {
                select: { id: true, name: true },
              },
            },
          },
        },
        orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      });

      res.json({ success: true, data: slots });
    } catch (error) {
      console.error('Get slots error:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch slots' });
    }
  }
);

// POST /api/slots/generate (admin only)
router.post(
  '/generate',
  authenticate,
  requireAdmin,
  validate([
    body('courtId').isInt().withMessage('Court ID is required'),
    body('startDate').isISO8601().withMessage('Start date is required'),
    body('endDate').isISO8601().withMessage('End date is required'),
    body('slotDuration').isInt({ min: 30, max: 180 }).withMessage('Slot duration must be 30-180 minutes'),
    body('dayStartHour').isInt({ min: 0, max: 23 }).withMessage('Day start hour must be 0-23'),
    body('dayEndHour').isInt({ min: 1, max: 24 }).withMessage('Day end hour must be 1-24'),
  ]),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { courtId, startDate, endDate, slotDuration, dayStartHour, dayEndHour } = req.body;

      const court = await prisma.court.findUnique({ where: { id: courtId } });
      if (!court) {
        res.status(404).json({ success: false, error: 'Court not found' });
        return;
      }

      const slots: Array<{
        courtId: number;
        date: Date;
        startTime: string;
        endTime: string;
      }> = [];

      const current = new Date(startDate);
      const end = new Date(endDate);

      while (current <= end) {
        let hour = dayStartHour;
        let minute = 0;

        while (hour * 60 + minute + slotDuration <= dayEndHour * 60) {
          const startH = hour.toString().padStart(2, '0');
          const startM = minute.toString().padStart(2, '0');

          const endTotalMin = hour * 60 + minute + slotDuration;
          const endH = Math.floor(endTotalMin / 60).toString().padStart(2, '0');
          const endM = (endTotalMin % 60).toString().padStart(2, '0');

          slots.push({
            courtId,
            date: new Date(current),
            startTime: `${startH}:${startM}`,
            endTime: `${endH}:${endM}`,
          });

          minute += slotDuration;
          while (minute >= 60) {
            hour++;
            minute -= 60;
          }
        }

        current.setDate(current.getDate() + 1);
      }

      const result = await prisma.timeSlot.createMany({
        data: slots,
      });

      res.status(201).json({
        success: true,
        data: { created: result.count, total: slots.length },
      });
    } catch (error) {
      console.error('Generate slots error:', error);
      res.status(500).json({ success: false, error: 'Failed to generate slots' });
    }
  }
);

export default router;
