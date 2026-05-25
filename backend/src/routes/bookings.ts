import { Router, Request, Response } from 'express';
import { body } from 'express-validator';
import { prisma } from '../prisma';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { notifyInterestedPlayers, createNotification } from '../services/notificationService';
import { AuthRequest } from '../types/express';

const router = Router();

// POST /api/bookings
router.post(
  '/',
  authenticate,
  validate([
    body('slotId').isInt().withMessage('Slot ID is required'),
  ]),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { slotId } = req.body;
      const playerId = req.user!.id;

      const slot = await prisma.timeSlot.findUnique({
        where: { id: slotId },
        include: { bookings: { where: { status: { in: ['PENDING', 'CONFIRMED'] } } } },
      });

      if (!slot) {
        res.status(404).json({ success: false, error: 'Time slot not found' });
        return;
      }

      if (slot.status !== 'AVAILABLE' && slot.status !== 'RELEASED') {
        res.status(400).json({ success: false, error: 'Slot is not available for booking' });
        return;
      }

      if (slot.bookings.length > 0) {
        res.status(400).json({ success: false, error: 'Slot already has an active booking' });
        return;
      }

      const [booking] = await prisma.$transaction([
        prisma.booking.create({
          data: { playerId, slotId },
          include: {
            slot: { include: { court: { include: { facility: true } } } },
            player: { select: { id: true, name: true, email: true } },
          },
        }),
        prisma.timeSlot.update({
          where: { id: slotId },
          data: { status: 'PENDING_CONFIRMATION' },
        }),
      ]);

      res.status(201).json({ success: true, data: booking });
    } catch (error) {
      console.error('Create booking error:', error);
      res.status(500).json({ success: false, error: 'Failed to create booking' });
    }
  }
);

// PUT /api/bookings/:id/confirm
router.put(
  '/:id/confirm',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const bookingId = parseInt(req.params.id as string);

      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { slot: { include: { court: true } } },
      });

      if (!booking) {
        res.status(404).json({ success: false, error: 'Booking not found' });
        return;
      }

      if (booking.playerId !== req.user!.id && req.user!.role !== 'ADMIN') {
        res.status(403).json({ success: false, error: 'Not authorized' });
        return;
      }

      if (booking.status !== 'PENDING') {
        res.status(400).json({ success: false, error: 'Booking is not in pending status' });
        return;
      }

      const [updated] = await prisma.$transaction([
        prisma.booking.update({
          where: { id: bookingId },
          data: { status: 'CONFIRMED', confirmedAt: new Date() },
          include: {
            slot: { include: { court: { include: { facility: true } } } },
            player: { select: { id: true, name: true } },
          },
        }),
        prisma.timeSlot.update({
          where: { id: booking.slotId },
          data: { status: 'BOOKED' },
        }),
      ]);

      await createNotification(
        booking.playerId,
        'BOOKING_CONFIRMED',
        `Ваша бронь на ${booking.slot.court.name} на ${booking.slot.date.toISOString().split('T')[0]} в ${booking.slot.startTime} подтверждена.`,
        bookingId
      );

      res.json({ success: true, data: updated });
    } catch (error) {
      console.error('Confirm booking error:', error);
      res.status(500).json({ success: false, error: 'Failed to confirm booking' });
    }
  }
);

// PUT /api/bookings/:id/release
router.put(
  '/:id/release',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const bookingId = parseInt(req.params.id as string);

      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          slot: { include: { court: { include: { facility: true } } } },
        },
      });

      if (!booking) {
        res.status(404).json({ success: false, error: 'Booking not found' });
        return;
      }

      if (booking.playerId !== req.user!.id && req.user!.role !== 'ADMIN') {
        res.status(403).json({ success: false, error: 'Not authorized' });
        return;
      }

      if (booking.status === 'CANCELLED' || booking.status === 'RELEASED') {
        res.status(400).json({ success: false, error: 'Booking already cancelled or released' });
        return;
      }

      const [updated] = await prisma.$transaction([
        prisma.booking.update({
          where: { id: bookingId },
          data: { status: 'RELEASED' },
          include: {
            slot: { include: { court: { include: { facility: true } } } },
            player: { select: { id: true, name: true } },
          },
        }),
        prisma.timeSlot.update({
          where: { id: booking.slotId },
          data: { status: 'RELEASED' },
        }),
      ]);

      // Notify interested players about the released slot
      await notifyInterestedPlayers(
        booking.slot,
        booking.slot.court.facilityId
      );

      res.json({ success: true, data: updated });
    } catch (error) {
      console.error('Release booking error:', error);
      res.status(500).json({ success: false, error: 'Failed to release booking' });
    }
  }
);

// GET /api/bookings/my
router.get('/my', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { playerId: req.user!.id },
      include: {
        slot: {
          include: {
            court: { include: { facility: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch bookings' });
  }
});

export default router;
