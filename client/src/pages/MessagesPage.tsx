import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCheck, MessageSquare, Send } from 'lucide-react';
import { messagingApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { ConversationItem, MessageItem } from '../types/property';
import { formatINR } from '../utils/currency';

export function MessagesPage() {
  useSEO({
    title: 'Messages',
    description: 'Real-time conversations between buyers, owners, and RERA advisors on Nivaas.',
  });

  const { user } = useAuth();
  const { socket, isConnected, onlineUsers } = useSocket();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(
    searchParams.get('conversation')
  );
  const [activeConversation, setActiveConversation] =
    useState<ConversationItem | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [draft, setDraft] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);

  const loadConversations = useCallback(async () => {
    try {
      const list = await messagingApi.listConversations();
      setConversations(list);
      if (!activeId && list.length > 0) {
        setActiveId(list[0]._id);
      }
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not load conversations.'), 'error');
    } finally {
      setLoadingList(false);
    }
  }, [activeId, showToast]);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  const loadThread = useCallback(
    async (convId: string) => {
      setLoadingThread(true);
      try {
        const res = await messagingApi.getMessages(convId);
        setActiveConversation(res.conversation);
        setMessages(res.messages);
        setConversations((prev) =>
          prev.map((c) => (c._id === convId ? { ...c, unreadCount: 0 } : c))
        );
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Could not load messages.'), 'error');
      } finally {
        setLoadingThread(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!activeId) return;
    setSearchParams({ conversation: activeId }, { replace: true });
    void loadThread(activeId);
    socket?.emit('conversation:join', activeId);

    return () => {
      socket?.emit('conversation:leave', activeId);
    };
  }, [activeId, loadThread, setSearchParams, socket]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (payload: {
      conversationId: string;
      message: MessageItem;
    }) => {
      if (payload.conversationId === activeId) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === payload.message._id)) return prev;
          return [...prev, payload.message];
        });
      }
      setConversations((prev) =>
        prev.map((conv) =>
          conv._id === payload.conversationId
            ? {
                ...conv,
                lastMessageText: payload.message.body,
                lastMessageAt: payload.message.createdAt,
                unreadCount:
                  payload.conversationId === activeId
                    ? 0
                    : (conv.unreadCount ?? 0) +
                      (payload.message.sender !== user?.id ? 1 : 0),
              }
            : conv
        )
      );
    };

    const handleRead = (payload: {
      conversationId: string;
      readByUserId: string;
      readAt: string;
    }) => {
      if (payload.conversationId !== activeId) return;
      setMessages((prev) =>
        prev.map((msg) =>
          msg.readBy.includes(payload.readByUserId)
            ? msg
            : {
                ...msg,
                readBy: [...msg.readBy, payload.readByUserId],
                readAt: payload.readAt,
              }
        )
      );
    };

    socket.on('message:new', handleNewMessage);
    socket.on('message:read', handleRead);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('message:read', handleRead);
    };
  }, [socket, activeId, user?.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !activeId || sending) return;

    setSending(true);
    const clientMessageId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      const created = await messagingApi.sendMessage(
        activeId,
        trimmed,
        clientMessageId
      );
      setDraft('');
      setMessages((prev) =>
        prev.some((m) => m._id === created._id) ? prev : [...prev, created]
      );
      setConversations((prev) =>
        prev.map((c) =>
          c._id === activeId
            ? { ...c, lastMessageText: created.body, lastMessageAt: created.createdAt }
            : c
        )
      );
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not send message.'), 'error');
    } finally {
      setSending(false);
    }
  };

  const getPeer = (conv: ConversationItem) => {
    if (!user) return conv.seller;
    return conv.buyer._id === user.id ? conv.seller : conv.buyer;
  };

  const isPeerOnline = (conv: ConversationItem) => {
    const peer = getPeer(conv);
    return onlineUsers.has(peer._id) || Boolean(conv.peerOnline);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Direct Inbox
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Messages
          </h1>
        </div>
        <Badge tone={isConnected ? 'forest' : 'neutral'}>
          {isConnected ? 'Live Socket Connected' : 'Connecting...'}
        </Badge>
      </div>

      {loadingList ? (
        <Skeleton className="h-[520px] w-full rounded-2xl" />
      ) : conversations.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
          <MessageSquare className="mx-auto h-10 w-10 text-terracotta" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">
            No conversations yet
          </h2>
          <p className="mt-2 text-sm text-muted">
            Open any property detail page and click &ldquo;Message Seller / Advisor&rdquo; to start a direct conversation.
          </p>
          <Link to="/explore" className="mt-5 inline-block">
            <Button>Explore Properties</Button>
          </Link>
        </div>
      ) : (
        <div className="grid min-h-[540px] overflow-hidden rounded-2xl border border-sand bg-surface shadow-card lg:grid-cols-12">
          {/* Conversation List */}
          <aside className="border-b border-sand bg-canvas lg:col-span-4 lg:border-b-0 lg:border-r">
            <div className="border-b border-sand px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted">
              Conversations ({conversations.length})
            </div>
            <div className="max-h-[480px] divide-y divide-sand overflow-y-auto">
              {conversations.map((conv) => {
                const peer = getPeer(conv);
                const online = isPeerOnline(conv);
                const active = conv._id === activeId;
                return (
                  <button
                    key={conv._id}
                    type="button"
                    onClick={() => setActiveId(conv._id)}
                    className={`w-full p-4 text-left transition-colors ${
                      active ? 'bg-surface' : 'hover:bg-subtle/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            online ? 'bg-emerald-500' : 'bg-muted/40'
                          }`}
                          title={online ? 'Online' : 'Offline'}
                        />
                        <span className="font-semibold text-ink">{peer.name}</span>
                      </div>
                      {(conv.unreadCount ?? 0) > 0 && (
                        <Badge tone="terracotta">{conv.unreadCount}</Badge>
                      )}
                    </div>
                    <p className="mt-1 truncate text-xs font-medium text-forest">
                      {conv.property?.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {conv.lastMessageText || 'Start the conversation...'}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Chat Thread */}
          <section className="flex flex-col lg:col-span-8">
            {activeConversation ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-serif text-lg font-semibold text-ink">
                        {getPeer(activeConversation).name}
                      </p>
                      <span className="text-xs text-muted">
                        ({isPeerOnline(activeConversation) ? 'Online' : 'Offline'})
                      </span>
                    </div>
                    <Link
                      to={`/properties/${
                        activeConversation.property?.slug ||
                        activeConversation.property?._id
                      }`}
                      className="text-xs text-terracotta hover:underline"
                    >
                      {activeConversation.property?.title} &bull;{' '}
                      {formatINR(activeConversation.property?.price || 0)}
                    </Link>
                  </div>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-5 max-h-[380px]">
                  {loadingThread ? (
                    <Skeleton className="h-40 w-full rounded-xl" />
                  ) : messages.length === 0 ? (
                    <p className="py-12 text-center text-sm text-muted">
                      Send a message below to inquire about viewing times, RERA details, or pricing.
                    </p>
                  ) : (
                    messages.map((msg) => {
                      const isMine = msg.sender === user?.id;
                      const peerId = getPeer(activeConversation)._id;
                      const isRead = msg.readBy?.includes(peerId);
                      return (
                        <div
                          key={msg._id}
                          className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                              isMine
                                ? 'bg-forest text-white'
                                : 'border border-sand bg-canvas text-ink'
                            }`}
                          >
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.body}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                isMine ? 'text-white/75' : 'text-muted'
                              }`}
                            >
                              <span>
                                {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {isMine && (
                                <CheckCheck
                                  className={`h-3.5 w-3.5 ${
                                    isRead ? 'text-emerald-300' : 'text-white/60'
                                  }`}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2 border-t border-sand p-4"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message..."
                    maxLength={2000}
                    className="flex-1 rounded-xl border border-sand bg-canvas px-4 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none"
                  />
                  <Button type="submit" isLoading={sending} disabled={!draft.trim()}>
                    <Send className="h-4 w-4" />
                    Send
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-10 text-sm text-muted">
                Select a conversation to view messages.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
