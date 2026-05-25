import { useEffect, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/ru';
import {
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Pin,
  PinOff,
  Search,
  Trash2,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';

dayjs.extend(relativeTime);
dayjs.locale('ru');

export default function ChatsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuthStore();
  const {
    conversations,
    activeConversationId,
    messagesByConversation,
    unreadCount,
    isLoadingMessages,
    isSending,
    fetchConversations,
    fetchUnreadCount,
    openConversationWithUser,
    setActiveConversation,
    fetchMessages,
    sendMessage,
    updateConversation,
    deleteMessage,
  } = useChatStore();
  const [draft, setDraft] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void fetchConversations();
    void fetchUnreadCount();
  }, [fetchConversations, fetchUnreadCount]);

  useEffect(() => {
    const userIdFromQuery = Number(searchParams.get('userId'));
    if (!userIdFromQuery) {
      return;
    }

    void openConversationWithUser(userIdFromQuery).then((conversationId) => {
      if (conversationId) {
        void fetchMessages(conversationId);
      }
      setSearchParams({}, { replace: true });
    });
  }, [searchParams, setSearchParams, openConversationWithUser, fetchMessages]);

  useEffect(() => {
    if (!activeConversationId && conversations.length > 0) {
      setActiveConversation(conversations[0].id);
    }
  }, [activeConversationId, conversations, setActiveConversation]);

  useEffect(() => {
    if (!activeConversationId) {
      return;
    }

    void fetchMessages(activeConversationId);
  }, [activeConversationId, fetchMessages]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void fetchConversations();
      void fetchUnreadCount();
      if (activeConversationId) {
        void fetchMessages(activeConversationId);
      }
    }, 5000);

    return () => window.clearInterval(interval);
  }, [activeConversationId, fetchConversations, fetchUnreadCount, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversationId, messagesByConversation]);

  const filteredConversations = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) {
      return conversations;
    }

    return conversations.filter((conversation) =>
      conversation.otherUser.name.toLowerCase().includes(normalizedSearch)
    );
  }, [conversations, searchTerm]);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  const activePayload = activeConversationId ? messagesByConversation[activeConversationId] : undefined;
  const activeMessages = activePayload?.messages ?? [];

  const handleSelectConversation = (conversationId: number) => {
    setActiveConversation(conversationId);
  };

  const handleSend = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeConversationId || !draft.trim()) {
      return;
    }

    await sendMessage(activeConversationId, draft);
    setDraft('');
    await fetchMessages(activeConversationId);
  };

  const handleConversationAction = async (
    event: React.MouseEvent<HTMLButtonElement>,
    conversationId: number,
    action: 'pin' | 'unpin' | 'move_up' | 'move_down' | 'delete'
  ) => {
    event.stopPropagation();
    await updateConversation(conversationId, action);
  };

  const handleDeleteMessage = async (messageId: number) => {
    if (!activeConversationId) {
      return;
    }

    await deleteMessage(activeConversationId, messageId);
  };

  return (
    <div className="page page--wide anim-fade">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Сообщения</div>
          <h1 className="page-title">Чаты</h1>
          <div className="page-subtitle">
            Личные диалоги между пользователями. Сообщения видны только вам и вашему собеседнику.
          </div>
        </div>
        <div className="badge badge--accent badge--dot">{unreadCount} непрочитанных</div>
      </div>

      <div className="chat-layout">
        <aside className="chat-sidebar">
          <div className="chat-sidebar__header">
            <div className="chat-sidebar__title-wrap">
              <h3 className="card__title">Диалоги</h3>
              <span className="card__meta">{filteredConversations.length}</span>
            </div>
            <label className="chat-search">
              <Search size={14} />
              <input
                className="chat-search__input"
                type="text"
                placeholder="Поиск по имени"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </label>
          </div>

          <div className="chat-conversation-list">
            {filteredConversations.length === 0 ? (
              <div className="empty">
                <div className="empty__title">
                  {searchTerm.trim() ? 'Ничего не найдено' : 'Диалогов пока нет'}
                </div>
                <div className="tc-muted fs-sm">
                  {searchTerm.trim()
                    ? 'Попробуйте изменить запрос поиска.'
                    : 'Откройте вкладку игроков и нажмите «Написать сообщение».'}
                </div>
              </div>
            ) : (
              filteredConversations.map((conversation, index) => (
                <div
                  key={conversation.id}
                  className={`chat-conversation ${conversation.id === activeConversationId ? 'chat-conversation--active' : ''}`}
                >
                  <button
                    type="button"
                    className="chat-conversation__main"
                    onClick={() => handleSelectConversation(conversation.id)}
                  >
                    <div className="avatar avatar--lg">
                      {conversation.otherUser.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="grow">
                      <div className="row jc-between gap-3 ai-start">
                        <div className="fw-6 row gap-2 ai-center">
                          <span>{conversation.otherUser.name}</span>
                          {conversation.isPinned ? <Pin size={12} className="chat-conversation__pin" /> : null}
                        </div>
                        <div className="tc-subtle fs-xs">{dayjs(conversation.lastMessageAt).fromNow()}</div>
                      </div>
                      <div className="chat-conversation__preview">
                        {conversation.lastMessage?.content || 'Диалог создан. Можно отправить первое сообщение.'}
                      </div>
                    </div>
                    {conversation.unreadCount > 0 ? <span className="nav-item__badge">{conversation.unreadCount}</span> : null}
                  </button>

                  <div className="chat-conversation__actions">
                    <button
                      type="button"
                      className="chat-action-btn"
                      title={conversation.isPinned ? 'Снять закрепление' : 'Закрепить чат'}
                      onClick={(event) =>
                        handleConversationAction(event, conversation.id, conversation.isPinned ? 'unpin' : 'pin')
                      }
                    >
                      {conversation.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                    </button>
                    <button
                      type="button"
                      className="chat-action-btn"
                      title="Переместить вверх"
                      disabled={index === 0}
                      onClick={(event) => handleConversationAction(event, conversation.id, 'move_up')}
                    >
                      <ChevronUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="chat-action-btn"
                      title="Переместить вниз"
                      disabled={index === filteredConversations.length - 1}
                      onClick={(event) => handleConversationAction(event, conversation.id, 'move_down')}
                    >
                      <ChevronDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="chat-action-btn chat-action-btn--danger"
                      title="Удалить чат из списка"
                      onClick={(event) => handleConversationAction(event, conversation.id, 'delete')}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        <section className="chat-panel">
          {!activeConversation ? (
            <div className="chat-empty">
              <MessageCircle size={32} />
              <div className="empty__title">Выберите диалог</div>
              <div className="tc-muted fs-sm">После выбора диалога здесь откроется переписка.</div>
            </div>
          ) : (
            <>
              <div className="chat-panel__header">
                <div className="row gap-3 ai-center">
                  <div className="avatar avatar--lg">{activeConversation.otherUser.name.slice(0, 2).toUpperCase()}</div>
                  <div>
                    <div className="fw-6 fs-lg">{activeConversation.otherUser.name}</div>
                    <div className="tc-muted fs-sm">Личный диалог</div>
                  </div>
                </div>
              </div>

              <div className="chat-messages">
                {isLoadingMessages && activeMessages.length === 0 ? (
                  <div className="chat-empty">
                    <div className="tc-muted fs-sm">Загрузка сообщений...</div>
                  </div>
                ) : activeMessages.length === 0 ? (
                  <div className="chat-empty">
                    <div className="empty__title">Сообщений пока нет</div>
                    <div className="tc-muted fs-sm">Отправьте первое сообщение этому игроку.</div>
                  </div>
                ) : (
                  activeMessages.map((message) => {
                    const isOwn = message.senderId === user?.id;
                    const isDeleted = Boolean(message.deletedAt);

                    return (
                      <div key={message.id} className={`chat-message ${isOwn ? 'chat-message--own' : ''}`}>
                        <div className={`chat-bubble ${isOwn ? 'chat-bubble--own' : ''} ${isDeleted ? 'chat-bubble--deleted' : ''}`}>
                          <div className={isDeleted ? 'chat-bubble__deleted-text' : undefined}>
                            {message.content}
                          </div>
                          <div className="chat-bubble__footer">
                            <div className="chat-bubble__meta">
                              {dayjs(message.createdAt).format('HH:mm')}
                              {isOwn ? ` • ${message.readAt ? 'прочитано' : 'отправлено'}` : ''}
                            </div>
                            {isOwn && !isDeleted ? (
                              <button
                                type="button"
                                className="chat-bubble__delete"
                                onClick={() => handleDeleteMessage(message.id)}
                              >
                                Удалить
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="chat-composer" onSubmit={handleSend}>
                <textarea
                  className="textarea"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Введите сообщение..."
                  rows={3}
                />
                <div className="row jc-end">
                  <button className="btn btn--primary" type="submit" disabled={isSending || !draft.trim()}>
                    {isSending ? 'Отправка...' : 'Отправить'}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
