import { create } from 'zustand';
import apiClient from '../api/client';
import type { ChatConversation, ChatMessage } from '../types';

interface MessagePayload {
  conversationId: number;
  otherUser: ChatConversation['otherUser'];
  messages: ChatMessage[];
}

interface ChatState {
  conversations: ChatConversation[];
  activeConversationId: number | null;
  messagesByConversation: Record<number, MessagePayload>;
  unreadCount: number;
  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  isSending: boolean;
  fetchConversations: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  openConversationWithUser: (userId: number) => Promise<number | null>;
  setActiveConversation: (id: number | null) => void;
  fetchMessages: (conversationId: number) => Promise<void>;
  sendMessage: (conversationId: number, content: string) => Promise<void>;
  updateConversation: (
    conversationId: number,
    action: 'pin' | 'unpin' | 'move_up' | 'move_down' | 'delete'
  ) => Promise<void>;
  deleteMessage: (conversationId: number, messageId: number) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messagesByConversation: {},
  unreadCount: 0,
  isLoadingConversations: false,
  isLoadingMessages: false,
  isSending: false,

  fetchConversations: async () => {
    set({ isLoadingConversations: true });
    try {
      const res = await apiClient.get('/chats');
      const conversations: ChatConversation[] = Array.isArray(res.data.data) ? res.data.data : [];
      set({
        conversations,
        unreadCount: conversations.reduce((sum, item) => sum + item.unreadCount, 0),
        isLoadingConversations: false,
      });
    } catch {
      set({ isLoadingConversations: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const res = await apiClient.get('/chats/unread-count');
      set({ unreadCount: Number(res.data.data?.unreadCount ?? 0) });
    } catch {
      // ignore
    }
  },

  openConversationWithUser: async (userId) => {
    try {
      const res = await apiClient.post('/chats', { userId });
      const conversation = res.data.data as ChatConversation;
      const existing = get().conversations.filter((item) => item.id !== conversation.id);
      set({
        conversations: [conversation, ...existing],
        activeConversationId: conversation.id,
      });
      return conversation.id;
    } catch {
      return null;
    }
  },

  setActiveConversation: (id) => set({ activeConversationId: id }),

  fetchMessages: async (conversationId) => {
    set({ isLoadingMessages: true });
    try {
      const res = await apiClient.get(`/chats/${conversationId}/messages`);
      const payload = res.data.data as MessagePayload;
      const conversations = get().conversations.map((conversation) =>
        conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation
      );
      set({
        messagesByConversation: {
          ...get().messagesByConversation,
          [conversationId]: payload,
        },
        conversations,
        unreadCount: conversations.reduce((sum, item) => sum + item.unreadCount, 0),
        isLoadingMessages: false,
      });
    } catch {
      set({ isLoadingMessages: false });
    }
  },

  sendMessage: async (conversationId, content) => {
    const trimmed = content.trim();
    if (!trimmed) {
      return;
    }

    set({ isSending: true });
    try {
      const res = await apiClient.post(`/chats/${conversationId}/messages`, { content: trimmed });
      const message = res.data.data as ChatMessage | null;
      const payload = get().messagesByConversation[conversationId];

      if (message && payload) {
        const messages = [...payload.messages, message];
        set({
          messagesByConversation: {
            ...get().messagesByConversation,
            [conversationId]: { ...payload, messages },
          },
        });
      }

      await get().fetchConversations();
      set({ isSending: false });
    } catch {
      set({ isSending: false });
    }
  },

  updateConversation: async (conversationId, action) => {
    try {
      await apiClient.patch(`/chats/${conversationId}`, { action });

      const { activeConversationId } = get();
      if (action === 'delete' && activeConversationId === conversationId) {
        set({ activeConversationId: null });
      }

      await get().fetchConversations();
    } catch {
      // ignore
    }
  },

  deleteMessage: async (conversationId, messageId) => {
    try {
      const res = await apiClient.delete(`/chats/${conversationId}/messages/${messageId}`);
      const updatedMessage = res.data.data as ChatMessage | null;
      const payload = get().messagesByConversation[conversationId];

      if (updatedMessage && payload) {
        set({
          messagesByConversation: {
            ...get().messagesByConversation,
            [conversationId]: {
              ...payload,
              messages: payload.messages.map((message) =>
                message.id === messageId ? updatedMessage : message
              ),
            },
          },
        });
      }

      await get().fetchConversations();
    } catch {
      // ignore
    }
  },
}));
