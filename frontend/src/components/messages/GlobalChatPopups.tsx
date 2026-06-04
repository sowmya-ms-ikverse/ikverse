import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, MoreVertical, Check, CheckCheck, Flag, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessagesAPI, Token } from '@/lib/api';

interface ChatContact {
  id: string;
  name: string;
  role?: string;
  avatar?: string;
  online?: boolean;
  activityStatus?: 'ONLINE' | 'OFFLINE';
  lastActive?: string | null;
}

interface PopupMessage {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  status?: 'sending' | 'sent' | 'delivered' | 'read';
}

interface PopupChat {
  conversationId: string;
  contact: ChatContact;
  messages: PopupMessage[];
}

interface IncomingToast {
  id: string;
  conversationId: string;
  contact: ChatContact;
  message: PopupMessage;
  count: number;
}

interface SingleChatPopupProps {
  chat: PopupChat;
  onClose: () => void;
  onSend: (content: string) => Promise<void>;
  onTypingChange: (isTyping: boolean) => void;
  isPeerTyping: boolean;
  position: number;
  currentUserId: string;
}

function MessageStatusIndicator({ status }: { status: 'sending' | 'sent' | 'delivered' | 'read' }) {
  switch (status) {
    case 'sending':
      return <Loader2 className="w-3 h-3 animate-spin text-primary-foreground/70" />;
    case 'sent':
      return <Check className="w-3 h-3 text-primary-foreground/70" />;
    case 'delivered':
      return <CheckCheck className="w-3 h-3 text-primary-foreground/70" />;
    case 'read':
      return <CheckCheck className="w-3 h-3 text-green-400" />;
    default:
      return <Check className="w-3 h-3 text-primary-foreground/70" />;
  }
}

function SingleChatPopup({ chat, onClose, onSend, onTypingChange, isPeerTyping, position, currentUserId }: SingleChatPopupProps) {
  const [messageInput, setMessageInput] = useState('');
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const headerMenuRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat.messages]);

  useEffect(() => {
    if (!showHeaderMenu) return;
    const handleClick = (event: MouseEvent) => {
      if (!headerMenuRef.current) return;
      if (!headerMenuRef.current.contains(event.target as Node)) {
        setShowHeaderMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showHeaderMenu]);

  const getActivityLabel = (status?: string, online?: boolean) => {
    if ((status || '').toUpperCase() === 'ONLINE' || online) return 'Online';
    return 'Offline';
  };

  const emitTypingStop = () => {
    onTypingChange(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  };

  const scheduleTypingStop = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      onTypingChange(false);
    }, 1200);
  };

  const handleSend = async () => {
    if (!messageInput.trim() || isSending) return;
    const nextMessage = messageInput;
    setIsSending(true);
    setMessageInput('');
    try {
      await onSend(nextMessage);
      emitTypingStop();
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getRoleLabel = (role?: string) => {
    if (!role) return 'User';
    const raw = String(role).trim().toLowerCase();
    const numericMap: Record<string, string> = {
      '1': 'homeowner',
      '2': 'designer',
      '3': 'factory',
      '4': 'vastu_consultant',
      '5': 'project_manager',
      '6': 'site_supervisor',
      '7': 'accounts',
      '8': 'sales',
      '9': 'support',
      '10': 'admin',
    };
    const normalized = numericMap[raw] || raw;
    const labels: Record<string, string> = {
      designer: 'Designer',
      homeowner: 'Homeowner',
      factory: 'Factory',
      project_manager: 'Project Manager',
      site_supervisor: 'Site Supervisor',
      support: 'Support',
      accounts: 'Accounts',
      sales: 'Sales',
      admin: 'Admin',
      super_admin: 'Super Admin',
      vastu_consultant: 'Vastu Consultant',
    };
    return labels[normalized] || normalized;
  };

  const handleInputChange = (value: string) => {
    setMessageInput(value);
    if (!value.trim()) {
      emitTypingStop();
      return;
    }
    onTypingChange(true);
    scheduleTypingStop();
  };

  const rightPosition = 16 + position * (360 + 16);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="fixed bottom-4 z-50 w-[360px] h-[480px] bg-background border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden"
      style={{ right: `${rightPosition}px` }}
    >
      <div className="flex items-center justify-between p-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className="h-10 w-10">
              <AvatarImage src={chat.contact.avatar} alt={chat.contact.name} />
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                {getInitials(chat.contact.name)}
              </AvatarFallback>
            </Avatar>
            {chat.contact.online && (
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-foreground truncate">{chat.contact.name}</h4>
            <p className="text-xs text-muted-foreground capitalize">
              {getRoleLabel(chat.contact.role)} - {isPeerTyping ? 'Typing...' : getActivityLabel(chat.contact.activityStatus, chat.contact.online)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <div className="relative" ref={headerMenuRef}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => setShowHeaderMenu((prev) => !prev)}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
            {showHeaderMenu && (
              <div className="absolute right-0 top-9 z-10 min-w-[90px] rounded-md border border-border bg-background p-1 shadow-md">
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-sm px-1 py-1.5 text-sm text-foreground hover:bg-muted"
                  onClick={() => setShowHeaderMenu(false)}
                >
                  <Flag className="h-4 w-4 text-red-500" />
                  <span className="flex-1 text-right">Report</span>
                </button>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {chat.messages.length === 0 && (
            <div className="text-center text-muted-foreground text-sm py-8">
              No messages yet. Start the conversation!
            </div>
          )}
          {chat.messages.map((msg) => {
            const isSent = msg.senderId === currentUserId;
            return (
              <div key={msg.id} className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] px-3 py-2 rounded-2xl ${
                    isSent
                      ? 'bg-primary text-primary-foreground rounded-br-sm'
                      : 'bg-muted text-foreground rounded-bl-sm'
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <span className={`text-[10px] ${isSent ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                      {formatTime(msg.createdAt)}
                    </span>
                    {isSent && <MessageStatusIndicator status={msg.status || 'sent'} />}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <Input
            value={messageInput}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyPress={handleKeyPress}
            onBlur={emitTypingStop}
            placeholder="Type a message..."
            className="flex-1 h-9 text-sm"
          />
          <Button size="icon" className="h-8 w-8 flex-shrink-0" onClick={handleSend} disabled={!messageInput.trim() || isSending}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

interface IncomingToastProps {
  toast: IncomingToast;
  onClick: () => void;
  onClose: () => void;
  index: number;
  offsetRight: number;
}

function IncomingMessageToast({ toast, onClick, onClose, index, offsetRight }: IncomingToastProps) {
  const timestamp = useMemo(() => {
    const date = new Date(toast.message.createdAt);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }, [toast.message.createdAt]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.2 }}
      className="fixed z-50 w-[320px] rounded-t-lg rounded-b-none border border-black/30 bg-background p-3 text-left shadow-lg"
      style={{ right: `${offsetRight}px`, bottom: '0px' }}
      onClick={onClick}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 h-7 w-7 text-muted-foreground hover:text-foreground"
        onClick={(event) => {
          event.stopPropagation();
          onClose();
        }}
      >
        <X className="h-4 w-4" />
      </Button>
      <div className="flex items-center gap-3">
        <div className="relative flex-shrink-0">
          <Avatar className="h-10 w-10">
            <AvatarImage src={toast.contact.avatar} alt={toast.contact.name} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
              {getInitials(toast.contact.name)}
            </AvatarFallback>
          </Avatar>
          {toast.contact.online && (
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
          )}
        </div>
        <div className="min-w-0 flex-1 pr-10">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold text-foreground">{toast.contact.name}</span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-muted-foreground">{timestamp}</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold leading-none text-white">
                {toast.count}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function GlobalChatPopups() {
  const [activeChats, setActiveChats] = useState<PopupChat[]>([]);
  const [incomingToasts, setIncomingToasts] = useState<IncomingToast[]>([]);
  const [typingByConversationId, setTypingByConversationId] = useState<Record<string, boolean>>({});
  const activeToastIds = useMemo(() => new Set(activeChats.map((chat) => chat.conversationId)), [activeChats]);
  const visibleToasts = incomingToasts.filter((toast) => !activeToastIds.has(toast.conversationId)).slice(-2);
  const contactsByConversationRef = useRef<Map<string, ChatContact>>(new Map());
  const socketRef = useRef<any | null>(null);
  const sendingConversationIdsRef = useRef<Set<string>>(new Set());
  const appendUniquePopupMessage = (existing: PopupMessage[], incoming: PopupMessage) => {
    if (existing.some((msg) => msg.id === incoming.id)) {
      return existing;
    }
    return [...existing, incoming];
  };
  const replacePopupMessage = (existing: PopupMessage[], tempId: string, incoming: PopupMessage) => {
    const list = [...existing];
    const index = list.findIndex((msg) => msg.id === tempId);
    if (index >= 0) {
      list[index] = incoming;
      return list;
    }
    return appendUniquePopupMessage(existing, incoming);
  };
  const removePopupMessage = (existing: PopupMessage[], tempId: string) => existing.filter((msg) => msg.id !== tempId);
  const currentUserId = useMemo(() => {
    try {
      const stored = localStorage.getItem('ik_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        const storedId = parsed?.auth0_user_id ?? parsed?.user_id ?? parsed?.id ?? parsed?._id;
        if (storedId) return String(storedId);
      }

      const token = Token.get();
      if (!token) return '';
      const payloadPart = token.split('.')[1];
      if (!payloadPart) return '';
      const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const payload = JSON.parse(atob(padded));
      return payload?.sub ? String(payload.sub) : '';
    } catch {
      return '';
    }
  }, []);

  const mapApiMessage = (msg: any): PopupMessage => ({
    id: String(msg?.id ?? `m-${Date.now()}`),
    senderId: String(msg?.senderId ?? msg?.sender_id ?? ''),
    content: msg?.body ?? msg?.content ?? '',
    createdAt: msg?.sentAt ?? msg?.created_at ?? new Date().toISOString(),
    status: msg?.status ?? 'sent',
  });

  const fetchConversations = async () => {
    const token = Token.get();
    if (!token) return [];
    const res = await MessagesAPI.getConversations('chat', token);
    const list = res?.conversations || res?.data || [];
    return list.map((conv: any) => {
      const participant = conv?.participant || {};
      return {
        conversationId: String(conv?.id ?? ''),
        contact: {
          id: participant.userId ? String(participant.userId) : '',
          name: participant.name || conv?.subtitle || 'User',
          role: participant.contactRole ?? participant.roleName ?? participant.role,
          avatar: participant.avatar || undefined,
          online: !!participant.online || String(participant.activityStatus || '').toUpperCase() === 'ONLINE',
          activityStatus: (participant.activityStatus || 'OFFLINE') as 'ONLINE' | 'OFFLINE',
          lastActive: participant.lastActive ?? null,
        },
      };
    });
  };

  const resolveContactForConversation = async (conversationId: string, fallbackSenderId?: string) => {
    const cached = contactsByConversationRef.current.get(conversationId);
    if (cached) return cached;

    const conversations = await fetchConversations();
    conversations.forEach((item: any) => {
      if (item.conversationId) {
        contactsByConversationRef.current.set(item.conversationId, item.contact);
      }
    });
    const updated = contactsByConversationRef.current.get(conversationId);
    if (updated) return updated;

    if (fallbackSenderId) {
      return {
        id: fallbackSenderId,
        name: `User ${fallbackSenderId}`,
        online: false,
        activityStatus: 'OFFLINE',
        lastActive: null,
      };
    }
    return {
      id: '',
      name: 'User',
      online: false,
      activityStatus: 'OFFLINE',
      lastActive: null,
    };
  };

  const loadConversationMessages = async (conversationId: string) => {
    const token = Token.get();
    if (!token) return [];
    const res = await MessagesAPI.getMessages(conversationId, token);
    const msgs = (res?.messages || []).map(mapApiMessage);
    return msgs.filter((msg: PopupMessage, index: number, arr: PopupMessage[]) =>
      arr.findIndex((candidate) => candidate.id === msg.id) === index
    );
  };

  const openConversation = async (conversationId: string, senderId?: string) => {
    const contact = await resolveContactForConversation(conversationId, senderId);
    const messages = await loadConversationMessages(conversationId);

    setActiveChats((prev) => {
      const exists = prev.find((c) => c.conversationId === conversationId);
      if (exists) {
        return prev.map((c) => (c.conversationId === conversationId ? { ...c, contact, messages } : c));
      }
      return [...prev, { conversationId, contact, messages }];
    });

    const token = Token.get();
    if (token) {
      MessagesAPI.markRead(conversationId, token).catch(() => null);
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const openByUserId = async (userId: string | number) => {
      const token = Token.get();
      if (!token || !userId) return;
      try {
        const res = await MessagesAPI.startConversation(userId, token);
        const conversationId = String(res?.conversationId || res?.conversation?.id || res?.id || '');
        if (conversationId) {
          await openConversation(conversationId, String(userId));
        }
      } catch (err) {
        console.error('open chat failed', err);
      }
    };
    (window as any).__ikFrontendOpenChat = openByUserId;
    return () => {
      if ((window as any).__ikFrontendOpenChat === openByUserId) {
        delete (window as any).__ikFrontendOpenChat;
      }
    };
  }, []);

  const handleSend = async (conversationId: string, content: string) => {
    const token = Token.get();
    if (!token) return;
    if (sendingConversationIdsRef.current.has(conversationId)) return;

    const tempId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const optimisticMessage: PopupMessage = {
      id: tempId,
      senderId: currentUserId,
      content,
      createdAt: new Date().toISOString(),
      status: 'sending',
    };

    setActiveChats((prev) =>
      prev.map((c) =>
        c.conversationId === conversationId
          ? { ...c, messages: appendUniquePopupMessage(c.messages, optimisticMessage) }
          : c
      )
    );

    sendingConversationIdsRef.current.add(conversationId);
    try {
      const res = await MessagesAPI.sendMessage(conversationId, content, token);
      const msg = res?.message || res;
      const mapped = { ...mapApiMessage(msg), status: 'sent' as const };
      setActiveChats((prev) =>
        prev.map((c) =>
          c.conversationId === conversationId
            ? { ...c, messages: replacePopupMessage(c.messages, tempId, mapped) }
            : c
        )
      );
    } catch (err) {
      console.error('Failed to send message', err);
      setActiveChats((prev) =>
        prev.map((c) =>
          c.conversationId === conversationId
            ? { ...c, messages: removePopupMessage(c.messages, tempId) }
            : c
        )
      );
    } finally {
      sendingConversationIdsRef.current.delete(conversationId);
    }
  };

  const handleClose = (conversationId: string) => {
    setActiveChats((prev) => prev.filter((c) => c.conversationId !== conversationId));
  };

  useEffect(() => {
    const setupSocket = async () => {
      const token = Token.get();
      if (!token || !currentUserId) return;
      try {
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
        }
        const { io } = await import('https://cdn.socket.io/4.7.5/socket.io.esm.min.js');
        const socket = io(import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000', {
          auth: { token },
          query: { token },
          transports: ['websocket', 'polling'],
        });
        socketRef.current = socket;

        socket.on('message:new', async (payload: any) => {
          const conversationId = String(payload?.conversationId || '');
          const message = payload?.message;
          if (!conversationId || !message) return;
          const senderId = String(message?.senderId ?? message?.sender_id ?? '');
          if (senderId === currentUserId) return;

          const inMessages =
            typeof window !== 'undefined' && (window as any).__ikFrontendInMessages === true;

          const contact = await resolveContactForConversation(conversationId, senderId);
          const mapped = mapApiMessage(message);

          setActiveChats((prev) => {
            const existing = prev.find((c) => c.conversationId === conversationId);
            if (existing) {
              return prev.map((c) =>
                c.conversationId === conversationId
                  ? { ...c, contact, messages: appendUniquePopupMessage(c.messages, mapped) }
                  : c
              );
            }
            return prev;
          });

          if (!inMessages) {
            setIncomingToasts((prev) => {
              const existingIndex = prev.findIndex((t) => t.conversationId === conversationId);
              if (existingIndex >= 0) {
                const updated = [...prev];
                const existing = updated[existingIndex];
                updated[existingIndex] = {
                  ...existing,
                  contact,
                  message: mapped,
                  count: (existing?.count || 0) + 1,
                };
                return updated;
              }
              return [
                ...prev,
                {
                  id: `${conversationId}-${mapped.id}`,
                  conversationId,
                  contact,
                  message: mapped,
                  count: 1,
                },
              ];
            });
          }
        });

        socket.on('typing_state', (payload: any) => {
          const conversationId = String(payload?.conversationId || '');
          const senderUserId = String(payload?.senderUserId || '');
          if (!conversationId || !senderUserId || senderUserId === currentUserId) return;
          setTypingByConversationId((prev) => ({
            ...prev,
            [conversationId]: Boolean(payload?.isTyping),
          }));
        });
      } catch (err) {
        console.error('socket setup failed', err);
      }
    };

    setupSocket();
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [currentUserId]);

  useEffect(() => {
    if (incomingToasts.length === 0) return;
    setIncomingToasts((prev) =>
      prev.filter((toast) => !activeChats.some((chat) => chat.conversationId === toast.conversationId))
    );
  }, [activeChats, incomingToasts.length]);

  return (
    <AnimatePresence>
      {visibleToasts.map((toast, index) => (
        <IncomingMessageToast
          key={toast.id}
          toast={toast}
          index={index}
          offsetRight={activeChats.length * (360 + 16) + index * (320 + 16)}
          onClick={() => {
            openConversation(toast.conversationId, toast.contact.id).catch(() => null);
            setIncomingToasts((prev) => prev.filter((t) => t.conversationId !== toast.conversationId));
          }}
          onClose={() =>
            setIncomingToasts((prev) => prev.filter((t) => t.conversationId !== toast.conversationId))
          }
        />
      ))}
      {activeChats.map((chat, index) => (
        <SingleChatPopup
          key={chat.conversationId}
          chat={chat}
          onClose={() => handleClose(chat.conversationId)}
          onSend={(content) => handleSend(chat.conversationId, content)}
          onTypingChange={(isTyping) => {
            const socket = socketRef.current;
            if (!socket) return;
            socket.emit('typing_state', {
              conversationId: chat.conversationId,
              isTyping,
            });
          }}
          isPeerTyping={!!typingByConversationId[chat.conversationId]}
          position={index}
          currentUserId={currentUserId}
        />
      ))}
    </AnimatePresence>
  );
}
