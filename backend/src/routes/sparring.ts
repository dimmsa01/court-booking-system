import { Router, Response } from 'express';
import { body, query } from 'express-validator';
import { prisma } from '../prisma';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createNotification } from '../services/notificationService';
import { AuthRequest } from '../types/express';

const router = Router();

// GET /api/sparring?facilityId=X
router.get(
  '/',
  authenticate,
  validate([
    query('facilityId').optional().isInt().withMessage('facilityId must be an integer'),
  ]),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const facilityId = req.query.facilityId ? parseInt(req.query.facilityId as string) : undefined;

      const requests = await prisma.sparringRequest.findMany({
        where: {
          ...(facilityId ? { facilityId } : {}),
          status: 'OPEN',
          date: { gte: new Date() },
        },
        include: {
          fromPlayer: {
            select: { id: true, name: true, avatarUrl: true },
          },
          facility: true,
        },
        orderBy: { date: 'asc' },
      });

      res.json({ success: true, data: requests });
    } catch (error) {
      console.error('Get sparring requests error:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch sparring requests' });
    }
  }
);

// POST /api/sparring
router.post(
  '/',
  authenticate,
  validate([
    body('facilityId').isInt().withMessage('Facility ID is required'),
    body('date').isISO8601().withMessage('Date is required'),
    body('startTime').matches(/^\d{2}:\d{2}$/).withMessage('Start time must be HH:MM format'),
    body('endTime').matches(/^\d{2}:\d{2}$/).withMessage('End time must be HH:MM format'),
    body('level').optional().isString(),
    body('message').optional().isString(),
  ]),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { facilityId, date, startTime, endTime, level, message } = req.body;

      const request = await prisma.sparringRequest.create({
        data: {
          fromPlayerId: req.user!.id,
          facilityId,
          date: new Date(date),
          startTime,
          endTime,
          level,
          message,
        },
        include: {
          fromPlayer: { select: { id: true, name: true } },
          facility: true,
        },
      });

      const interestedProfiles = await prisma.playerProfile.findMany({
        where: {
          facilityId,
          notifyAll: true,
          userId: { not: req.user!.id },
        },
      });

      for (const profile of interestedProfiles) {
        await createNotification(
          profile.userId,
          'SPARRING_REQUEST',
          `${request.fromPlayer.name} is looking for a sparring partner at ${request.facility.name} on ${new Date(date).toISOString().split('T')[0]} at ${startTime}.`
        );
      }

      res.status(201).json({ success: true, data: request });
    } catch (error) {
      console.error('Create sparring request error:', error);
      res.status(500).json({ success: false, error: 'Failed to create sparring request' });
    }
  }
);

// PUT /api/sparring/:id/accept
router.put(
  '/:id/accept',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const requestId = parseInt(req.params.id as string);

      const sparring = await prisma.sparringRequest.findUnique({
        where: { id: requestId },
        include: { fromPlayer: { select: { id: true, name: true } }, facility: true },
      });

      if (!sparring) {
        res.status(404).json({ success: false, error: 'Sparring request not found' });
        return;
      }

      if (sparring.status !== 'OPEN') {
        res.status(400).json({ success: false, error: 'Request is no longer open' });
        return;
      }

      if (sparring.fromPlayerId === req.user!.id) {
        res.status(400).json({ success: false, error: 'Cannot accept your own request' });
        return;
      }

      const updated = await prisma.sparringRequest.update({
        where: { id: requestId },
        data: {
          status: 'ACCEPTED',
          acceptedByPlayerId: req.user!.id,
        },
        include: {
          fromPlayer: { select: { id: true, name: true } },
          acceptedBy: { select: { id: true, name: true } },
          facility: true,
        },
      });

      const acceptorName = updated.acceptedBy?.name || 'Someone';
      await createNotification(
        sparring.fromPlayerId,
        'SPARRING_ACCEPTED',
        `${acceptorName} accepted your sparring request at ${sparring.facility.name} on ${sparring.date.toISOString().split('T')[0]} at ${sparring.startTime}.`
      );

      res.json({ success: true, data: updated });
    } catch (error) {
      console.error('Accept sparring request error:', error);
      res.status(500).json({ success: false, error: 'Failed to accept sparring request' });
    }
  }
);

export default router;
