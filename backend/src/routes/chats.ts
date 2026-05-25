import { Router, Response } from 'express';
import { body } from 'express-validator';
import { prisma } from '../prisma';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types/express';

const router = Router();

const MESSAGE_DELETED_TEXT = 'Сообщение удалено';

const canonicalPair = (left: number, right: number) =>
  left < right ? { userOneId: left, userTwoId: right } : { userOneId: right, userTwoId: left };

function getConversationById(conversationId: number) {
  return prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      userOne: { select: { id: true, name: true, avatarUrl: true } },
      userTwo: { select: { id: true, name: true, avatarUrl: true } },
    },
  });
}

async function ensureConversationAccess(conversationId: number, userId: number) {
  const conversation = await getConversationById(conversationId);

  if (!conversation) {
    return { conversation: null, allowed: false };
  }

  const allowed = conversation.userOneId === userId || conversation.userTwoId === userId;
  return { conversation, allowed };
}

function getParticipantFields(conversation: any, userId: number) {
  const isUserOne = conversation.userOneId === userId;

  return {
    otherUser: isUserOne ? conversation.userTwo : conversation.userOne,
    pinnedField: isUserOne ? 'userOnePinned' : 'userTwoPinned',
    hiddenField: isUserOne ? 'userOneHidden' : 'userTwoHidden',
    orderField: isUserOne ? 'userOneOrder' : 'userTwoOrder',
    pinned: Boolean(isUserOne ? conversation.userOnePinned : conversation.userTwoPinned),
    hidden: Boolean(isUserOne ? conversation.userOneHidden : conversation.userTwoHidden),
    order: Number(isUserOne ? conversation.userOneOrder : conversation.userTwoOrder),
  } as const;
}

function toClientMessage(message: any) {
  return {
    id: message.id,
    conversationId: message.conversationId,
    senderId: message.senderId,
    content: message.deletedAt ? MESSAGE_DELETED_TEXT : message.content,
    createdAt: message.createdAt,
    readAt: message.readAt,
    deletedAt: message.deletedAt,
    sender: message.sender ?? undefined,
  };
}

function compareConversations(
  left: { isPinned: boolean; sortOrder: number; lastMessageAt: Date },
  right: { isPinned: boolean; sortOrder: number; lastMessageAt: Date }
) {
  if (left.isPinned !== right.isPinned) {
    return left.isPinned ? -1 : 1;
  }

  if (left.sortOrder !== right.sortOrder) {
    return left.sortOrder - right.sortOrder;
  }

  return new Date(right.lastMessageAt).getTime() - new Date(left.lastMessageAt).getTime();
}

async function listVisibleConversations(userId: number) {
  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [
        { userOneId: userId, userOneHidden: false },
        { userTwoId: userId, userTwoHidden: false },
      ],
    },
    include: {
      userOne: { select: { id: true, name: true, avatarUrl: true } },
      userTwo: { select: { id: true, name: true, avatarUrl: true } },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          sender: { select: { id: true, name: true, avatarUrl: true } },
        },
      },
    },
  });

  const unreadCounts = await prisma.message.groupBy({
    by: ['conversationId'],
    where: {
      readAt: null,
      senderId: { not: userId },
      conversation: {
        OR: [
          { userOneId: userId, userOneHidden: false },
          { userTwoId: userId, userTwoHidden: false },
        ],
      },
    },
    _count: { _all: true },
  });

  const unreadMap = new Map(unreadCounts.map((item) => [item.conversationId, item._count._all]));

  const data = conversations
    .map((conversation) => {
      const participant = getParticipantFields(conversation, userId);
      const lastMessage = conversation.messages[0] ? toClientMessage(conversation.messages[0]) : null;

      return {
        id: conversation.id,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
        lastMessageAt: conversation.lastMessageAt,
        otherUser: participant.otherUser,
        lastMessage,
        unreadCount: unreadMap.get(conversation.id) ?? 0,
        isPinned: participant.pinned,
        sortOrder: participant.order,
      };
    })
    .sort(compareConversations);

  return data;
}

async function updateConversationOrder(userId: number, orderedIds: number[]) {
  const conversations = await prisma.conversation.findMany({
    where: { id: { in: orderedIds } },
    select: { id: true, userOneId: true },
  });

  const map = new Map(conversations.map((conversation) => [conversation.id, conversation]));

  await prisma.$transaction(
    orderedIds.map((conversationId, index) => {
      const conversation = map.get(conversationId);
      if (!conversation) {
        return prisma.$executeRaw`SELECT 1`;
      }

      return prisma.conversation.update({
        where: { id: conversationId },
        data: (conversation.userOneId === userId ? { userOneOrder: index } : { userTwoOrder: index }) as any,
      });
    })
  );
}

// GET /api/chats
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = await listVisibleConversations(req.user!.id);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch chats' });
  }
});

// GET /api/chats/unread-count
router.get('/unread-count', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    const count = await prisma.message.count({
      where: {
        readAt: null,
        senderId: { not: userId },
        conversation: {
          OR: [
            { userOneId: userId, userOneHidden: false },
            { userTwoId: userId, userTwoHidden: false },
          ],
        },
      },
    });

    res.json({ success: true, data: { unreadCount: count } });
  } catch (error) {
    console.error('Get unread chat count error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch unread chat count' });
  }
});

// POST /api/chats
router.post(
  '/',
  authenticate,
  validate([body('userId').isInt({ min: 1 }).withMessage('userId is required')]),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const currentUserId = req.user!.id;
      const otherUserId = Number(req.body.userId);

      if (currentUserId === otherUserId) {
        res.status(400).json({ success: false, error: 'Cannot create a chat with yourself' });
        return;
      }

      const otherUser = await prisma.user.findUnique({
        where: { id: otherUserId },
        select: { id: true, name: true, avatarUrl: true },
      });

      if (!otherUser) {
        res.status(404).json({ success: false, error: 'User not found' });
        return;
      }

      const { userOneId, userTwoId } = canonicalPair(currentUserId, otherUserId);
      const existing = await prisma.conversation.findUnique({
        where: { userOneId_userTwoId: { userOneId, userTwoId } },
      });

      const conversationId = existing
        ? (
            await prisma.conversation.update({
              where: { id: existing.id },
              data: (existing.userOneId === currentUserId ? { userOneHidden: false } : { userTwoHidden: false }) as any,
            })
          ).id
        : (await prisma.conversation.create({ data: { userOneId, userTwoId } })).id;

      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: {
          userOne: { select: { id: true, name: true, avatarUrl: true } },
          userTwo: { select: { id: true, name: true, avatarUrl: true } },
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            include: { sender: { select: { id: true, name: true, avatarUrl: true } } },
          },
        },
      });

      if (!conversation) {
        res.status(404).json({ success: false, error: 'Chat not found' });
        return;
      }

      const participant = getParticipantFields(conversation, currentUserId);

      res.status(201).json({
        success: true,
        data: {
          id: conversation.id,
          createdAt: conversation.createdAt,
          updatedAt: conversation.updatedAt,
          lastMessageAt: conversation.lastMessageAt,
          otherUser: participant.otherUser,
          lastMessage: conversation.messages[0] ? toClientMessage(conversation.messages[0]) : null,
          unreadCount: 0,
          isPinned: participant.pinned,
          sortOrder: participant.order,
        },
      });
    } catch (error) {
      console.error('Create chat error:', error);
      res.status(500).json({ success: false, error: 'Failed to create chat' });
    }
  }
);

// PATCH /api/chats/:id
router.patch(
  '/:id',
  authenticate,
  validate([
    body('action')
      .isIn(['pin', 'unpin', 'move_up', 'move_down', 'delete'])
      .withMessage('Invalid action'),
  ]),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const conversationId = Number(req.params.id);
      const userId = req.user!.id;
      const action = String(req.body.action);
      const { conversation, allowed } = await ensureConversationAccess(conversationId, userId);

      if (!conversation) {
        res.status(404).json({ success: false, error: 'Chat not found' });
        return;
      }

      if (!allowed) {
        res.status(403).json({ success: false, error: 'Access denied' });
        return;
      }

      const participant = getParticipantFields(conversation, userId);

      if (action === 'pin' || action === 'unpin') {
        await prisma.conversation.update({
          where: { id: conversationId },
          data: (action === 'pin' ? { [participant.pinnedField]: true } : { [participant.pinnedField]: false }) as any,
        });
      }

      if (action === 'delete') {
        await prisma.conversation.update({
          where: { id: conversationId },
          data: { [participant.hiddenField]: true } as any,
        });
      }

      if (action === 'move_up' || action === 'move_down') {
        const visibleConversations = await listVisibleConversations(userId);
        const index = visibleConversations.findIndex((item) => item.id === conversationId);
        const targetIndex = action === 'move_up' ? index - 1 : index + 1;

        if (index !== -1 && targetIndex >= 0 && targetIndex < visibleConversations.length) {
          const reordered = [...visibleConversations];
          const [movedConversation] = reordered.splice(index, 1);
          reordered.splice(targetIndex, 0, movedConversation);
          await updateConversationOrder(
            userId,
            reordered.map((item) => item.id)
          );
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Update chat error:', error);
      res.status(500).json({ success: false, error: 'Failed to update chat' });
    }
  }
);

// GET /api/chats/:id/messages
router.get('/:id/messages', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const conversationId = Number(req.params.id);
    const userId = req.user!.id;
    const { conversation, allowed } = await ensureConversationAccess(conversationId, userId);

    if (!conversation) {
      res.status(404).json({ success: false, error: 'Chat not found' });
      return;
    }

    if (!allowed) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    await prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: { select: { id: true, name: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    const participant = getParticipantFields(conversation, userId);

    res.json({
      success: true,
      data: {
        conversationId,
        otherUser: participant.otherUser,
        messages: messages.map((message) => toClientMessage(message)),
      },
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch messages' });
  }
});

// POST /api/chats/:id/messages
router.post(
  '/:id/messages',
  authenticate,
  validate([body('content').trim().isLength({ min: 1, max: 4000 }).withMessage('content is required')]),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const conversationId = Number(req.params.id);
      const userId = req.user!.id;
      const { conversation, allowed } = await ensureConversationAccess(conversationId, userId);

      if (!conversation) {
        res.status(404).json({ success: false, error: 'Chat not found' });
        return;
      }

      if (!allowed) {
        res.status(403).json({ success: false, error: 'Access denied' });
        return;
      }

      const content = String(req.body.content).trim();

      const updatedConversation = await prisma.conversation.update({
        where: { id: conversationId },
        data: {
          lastMessageAt: new Date(),
          messages: {
            create: {
              senderId: userId,
              content,
            },
          },
        },
        include: {
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            include: {
              sender: { select: { id: true, name: true, avatarUrl: true } },
            },
          },
        },
      });

      res.status(201).json({
        success: true,
        data: updatedConversation.messages[0] ? toClientMessage(updatedConversation.messages[0]) : null,
      });
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({ success: false, error: 'Failed to send message' });
    }
  }
);

// DELETE /api/chats/:conversationId/messages/:messageId
router.delete('/:conversationId/messages/:messageId', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const conversationId = Number(req.params.conversationId);
    const messageId = Number(req.params.messageId);
    const userId = req.user!.id;
    const { conversation, allowed } = await ensureConversationAccess(conversationId, userId);

    if (!conversation) {
      res.status(404).json({ success: false, error: 'Chat not found' });
      return;
    }

    if (!allowed) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        sender: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    if (!message || message.conversationId !== conversationId) {
      res.status(404).json({ success: false, error: 'Message not found' });
      return;
    }

    if (message.senderId !== userId) {
      res.status(403).json({ success: false, error: 'Only the author can delete a message' });
      return;
    }

    const updatedMessage = await prisma.message.update({
      where: { id: messageId },
      data: {
        deletedAt: new Date(),
      },
      include: {
        sender: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    res.json({ success: true, data: toClientMessage(updatedMessage) });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete message' });
  }
});

export default router;
