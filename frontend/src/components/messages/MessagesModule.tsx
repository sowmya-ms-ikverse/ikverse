import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Send, MoreVertical, Search, MessageSquare, ArrowDown, Flag, Lock, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Message, MessageType, MESSAGE_TYPE_LABELS } from '@/types/messages';
import { DesignerProfileView } from '@/components/designers/DesignerProfileView';
import { HomeownerProfileView } from '@/components/homeowners/HomeownerProfileView';
import { format, formatDistanceToNow } from 'date-fns';
import { MessagesAPI, Token } from '@/lib/api';
import type { Socket } from 'socket.io-client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

export function MessagesModule() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | MessageType>('chat');
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);
  const [viewingDesignerId, setViewingDesignerId] = useState<string | null>(null);
  const [viewingHomeowner, setViewingHomeowner] = useState<{ id: string; name: string } | null>(null);
  const [isPeerTyping, setIsPeerTyping] = useState(false);
  const initRef = useRef(false);
  const socketRef = useRef<Socket | null>(null);
  const activeTabRef = useRef<'all' | MessageType>('all');
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLElement | null>(null);
  const selectedMessageIdRef = useRef<string | null>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const headerMenuRef = useRef<HTMLDivElement | null>(null);
  const sendingConversationIdsRef = useRef<Set<string>>(new Set());
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const appendUniqueReply = (existing: Message['replies'] | undefined, incoming: NonNullable<Message['replies']>[number]) => {
    const list = [...(existing || [])];
    if (list.some((item) => item.id === incoming.id)) {
      return list;
    }
    return [...list, incoming];
  };

  const replaceReply = (
    existing: Message['replies'] | undefined,
    tempId: string,
    incoming: NonNullable<Message['replies']>[number]
  ) => {
    const list = [...(existing || [])];
    const index = list.findIndex((item) => item.id === tempId);
    if (index >= 0) {
      list[index] = incoming;
      return list;
    }
    return appendUniqueReply(existing, incoming);
  };

  const removeReply = (existing: Message['replies'] | undefined, tempId: string) => {
    return (existing || []).filter((item) => item.id !== tempId);
  };

  const getCurrentConversationId = () => selectedMessage?.id ?? selectedMessageIdRef.current ?? '';

  const emitTypingState = (isTyping: boolean) => {
    const conversationId = getCurrentConversationId();
    if (!conversationId || !socketRef.current) return;
    socketRef.current.emit('typing_state', { conversationId, isTyping });
  };

  const scheduleTypingStop = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      emitTypingState(false);
    }, 1200);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    (window as any).__ikFrontendInMessages = true;
    return () => {
      (window as any).__ikFrontendInMessages = false;
    };
  }, []);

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

  const readCurrentUserId = () => {
    try {
      const stored = localStorage.getItem('ik_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        const storedId = parsed?.id ?? parsed?._id ?? parsed?.auth0_user_id ?? parsed?.user_id;
        if (storedId) return String(storedId);
      }

      const token = Token.get();
      if (!token) return undefined;
      const payloadPart = token.split('.')[1];
      if (!payloadPart) return undefined;
      const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
      const payload = JSON.parse(atob(padded));
      return payload?.sub ? String(payload.sub) : undefined;
    } catch {
      return undefined;
    }
  };

  const currentUserId = useMemo(() => {
    return readCurrentUserId();
  }, []);

  const tabToQuery: Record<typeof activeTab, string> = {
    all: 'all',
    chat: 'chat',
    transactional: 'orders',
    promotional: 'promos',
  };

  const mapApiType = (type?: string): MessageType => {
    switch ((type || '').toUpperCase()) {
      case 'ORDERS':
      case 'ORDER':
      case 'TRANSACTIONAL':
        return 'transactional';
      case 'PROMOS':
      case 'PROMO':
        return 'promotional';
      default:
        return 'chat';
    }
  };

  const mapConversationToMessage = (conv: any): Message => {
    const tsString = conv?.lastMessage?.sentAt || conv?.lastMessageAt || conv?.updatedAt || conv?.createdAt;
    const ts = tsString ? new Date(tsString) : new Date();
    const otherName = (() => {
      const p = conv?.participant;
      if (!p) return '';
      if (p.userId && p.userId === currentUserId) return 'You';
      return p.name || (p.userId ? `User ${p.userId}` : '');
    })();
    const preview = conv?.lastMessage?.body || conv?.preview || conv?.subject || conv?.title || '';
    const isRead = !(conv?.unreadCount && conv.unreadCount > 0);
    const mappedType = mapApiType(conv?.type);

    const providedSubtitle = conv?.subtitle;
    const subtitle =
      mappedType === 'chat'
        ? providedSubtitle && providedSubtitle !== 'Conversation'
          ? providedSubtitle
          : otherName || (conv?.participant?.userId ? `User ${conv.participant.userId}` : '')
        : 'System Generated';
    const displayContent =
      mappedType === 'chat'
        ? preview || subtitle || 'Conversation'
        : 'System Generated';

    const participantRole =
      conv?.participant?.contactRole ??
      conv?.participant?.roleName ??
      conv?.participant?.role;
    const roleLabel = (() => {
      if (mappedType !== 'chat') return MESSAGE_TYPE_LABELS[mappedType];
      if (!participantRole) return MESSAGE_TYPE_LABELS[mappedType];

      const raw = String(participantRole).trim().toLowerCase();
      const numericMap: Record<string, string> = {
        '1': 'Homeowner',
        '2': 'Designer',
        '3': 'Factory',
        '4': 'Vastu Consultant',
        '5': 'Project Manager',
        '6': 'Site Supervisor',
        '7': 'Accounts',
        '8': 'Sales',
        '9': 'Support',
        '10': 'Admin',
      };
      if (numericMap[raw]) return numericMap[raw];

      const nameMap: Record<string, string> = {
        homeowner: 'Homeowner',
        designer: 'Designer',
        factory: 'Factory',
        factory_owner: 'Factory',
        vastu_consultant: 'Vastu Consultant',
        project_manager: 'Project Manager',
        site_supervisor: 'Site Supervisor',
        accounts: 'Accounts',
        sales: 'Sales',
        support: 'Support',
        super_admin: 'Admin',
        admin: 'Admin',
      };
      if (nameMap[raw]) return nameMap[raw];

      return raw.charAt(0).toUpperCase() + raw.slice(1);
    })();

    return {
      id: String(conv?.id ?? ''),
      type: mappedType,
      subject: conv?.title || 'Conversation',
      content: displayContent,
      sender: mappedType === 'chat' ? (otherName || 'Conversation') : 'Conversation',
      senderId: conv?.participant?.userId ? String(conv.participant.userId) : undefined,
      senderAvatar: conv?.participant?.avatar,
      senderOnline: mappedType === 'chat' ? !!conv?.participant?.online : false,
      senderActivityStatus: mappedType === 'chat' ? conv?.participant?.activityStatus : undefined,
      senderLastActive: conv?.participant?.lastActive ?? null,
      timestamp: ts,
      isRead,
      roleLabel,
      replies: [],
      isActive: conv?.is_active !== false,
    };
  };

  const fetchConversations = async (tab: typeof activeTab) => {
    const token = Token.get();
    if (!token) return [];
    activeTabRef.current = tab;
    try {
      const res = await MessagesAPI.getConversations(tabToQuery[tab], token);
      const list = res?.conversations || res?.data || [];
      const mapped = list
        .map(mapConversationToMessage)
        .filter((m: Message) => m.type === 'chat')
        .sort((a: Message, b: Message) => b.timestamp.getTime() - a.timestamp.getTime());
      setMessages(mapped);
      if (selectedMessage && !mapped.find((m: Message) => m.id === selectedMessage.id)) {
        setSelectedMessage(null);
      }
      return mapped;
    } catch {
      setMessages([]);
      return [];
    }
  };

  useEffect(() => {
    fetchConversations(activeTab);
  }, [activeTab]);

  useEffect(() => {
    const setup = async () => {
      const token = Token.get();
      if (!token) return;
      try {
        const { io } = await import('https://cdn.socket.io/4.7.5/socket.io.esm.min.js');
        const socket: Socket = io(import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000', {
          auth: { token },
          query: { token },
          transports: ['websocket', 'polling'],
        });
        socketRef.current = socket;

        socket.on('message:new', (payload: any) => {
          const convId = String(payload?.conversationId || '');
          const msg = payload?.message;
          if (!convId || !msg) return;

          if (selectedMessageIdRef.current === convId) {
            const newReply = {
              id: String(msg.id ?? `r-${Date.now()}`),
              content: msg.body ?? '',
              sender: msg.senderId && currentUserId && msg.senderId === currentUserId ? 'user' : 'support',
              timestamp: msg.sentAt ? new Date(msg.sentAt) : new Date(),
            };
            setSelectedMessage((prev) =>
              prev
                ? {
                    ...prev,
                    replies: appendUniqueReply(prev.replies, newReply),
                    content: prev.content || msg.body || '',
                    timestamp: newReply.timestamp,
                  }
                : prev
            );
            if (shouldAutoScrollRef.current) {
              scrollToBottom('auto');
            }
            const tokenNow = Token.get();
            if (tokenNow) {
              MessagesAPI.markRead(convId, tokenNow).catch(() => null);
            }
          } else {
            fetchConversations(activeTabRef.current);
          }
        });

        socket.on('typing_state', (payload: any) => {
          const conversationId = String(payload?.conversationId || '');
          const senderUserId = String(payload?.senderUserId || '');
          if (!conversationId || senderUserId === currentUserId) return;
          if (conversationId !== (selectedMessageIdRef.current || '')) return;
          setIsPeerTyping(Boolean(payload?.isTyping));
        });

        socket.on('conversation:updated', (payload: any) => {
          fetchConversations(activeTabRef.current);
          const convId = payload?.conversation_uuid || payload?.conversationId || payload?.data?.conversation_uuid;
          if (convId && selectedMessageIdRef.current === String(convId)) {
            setSelectedMessage((prev) => prev ? { ...prev, isActive: false } : prev);
          }
        });
      } catch (err) {
        console.error('socket setup failed', err);
      }
    };

    setup();

    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [currentUserId]);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const designerId = params.get('designerId');
    const homeownerId = params.get('homeownerId');
    const userId = params.get('userId');
    const targetUserId = designerId || homeownerId || userId;

    if (tabParam === 'chat') {
      setActiveTab('chat');
    }

    const startChat = async () => {
      if (!targetUserId) return;
      const token = Token.get();
      if (!token) return;
      try {
        const res = await MessagesAPI.startConversation(targetUserId, token);
        const conversationId = String(res?.conversationId || res?.conversation?.id || res?.id || '');
        if (conversationId) {
          const updated = await fetchConversations('chat');
          const match = updated.find((m: Message) => m.id === conversationId) || null;
          await handleSelectMessage(conversationId, match);
        }
      } catch (err) {
        console.error('startConversation failed', err);
      }
    };

    startChat();
  }, []);

  const shouldAutoScrollRef = useRef(true);

  const scrollToBottom = (behavior: ScrollBehavior = 'auto') => {
    requestAnimationFrame(() => {
      const root = scrollAreaRef.current;
      const viewport = (root?.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null) || viewportRef.current;
      if (viewport) {
        viewportRef.current = viewport;
        viewport.scrollTo({ top: viewport.scrollHeight, behavior });
      }
    });
  };

  useEffect(() => {
    const root = scrollAreaRef.current;
    if (!root) return;
    const viewport = root.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null;
    viewportRef.current = viewport;
    if (!viewport) return;

    const handleScroll = () => {
      const nearBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 40;
      shouldAutoScrollRef.current = nearBottom;
      setShowScrollButton(!nearBottom);
    };
    viewport.addEventListener('scroll', handleScroll);
    handleScroll();
    scrollToBottom('auto');
    const timeout = setTimeout(() => scrollToBottom('auto'), 80);
    return () => {
      clearTimeout(timeout);
      viewport.removeEventListener('scroll', handleScroll);
    };
  }, [selectedMessage?.id]);

  useEffect(() => {
    if (!shouldAutoScrollRef.current) return;
    const timeout = setTimeout(() => scrollToBottom('auto'), 100);
    return () => clearTimeout(timeout);
  }, [selectedMessage?.id, selectedMessage?.replies?.length, selectedMessage?.content]);

  const handleSelectMessage = async (messageId: string, knownConversation?: Message | null) => {
    const token = Token.get();
    const conversation = (knownConversation ?? messages.find((m: Message) => m.id === messageId)) || null;
    selectedMessageIdRef.current = messageId;
    setIsPeerTyping(false);
    setSelectedMessage(conversation);
    if (!token || !conversation) return;

    try {
      const res = await MessagesAPI.getMessages(messageId, token);
      const msgs = res?.messages || [];
      const dedupedMsgs = msgs.filter((msg: any, index: number, arr: any[]) => {
        const id = String(msg?.id ?? '');
        if (!id) return true;
        return arr.findIndex((candidate: any) => String(candidate?.id ?? '') === id) === index;
      });
      const sortedMsgs = [...dedupedMsgs].sort((a: any, b: any) => {
        const aTs = new Date(a?.sentAt || a?.createdAt || a?.timestamp || 0).getTime();
        const bTs = new Date(b?.sentAt || b?.createdAt || b?.timestamp || 0).getTime();
        return aTs - bTs;
      });
      const hasMessages = sortedMsgs.length > 0;
      const primary = hasMessages ? sortedMsgs[0] : null;
      const latest = hasMessages ? sortedMsgs[sortedMsgs.length - 1] : null;
      const mappedMessages = hasMessages
        ? sortedMsgs.map((msg: any, idx: number) => ({
            id: String(msg?.id ?? `${messageId}-${idx}`),
            content: msg?.body ?? '',
            sender: msg?.senderId && currentUserId && String(msg.senderId) === String(currentUserId) ? 'user' : 'support',
            senderId: msg?.senderId ? String(msg.senderId) : undefined,
            timestamp: msg?.sentAt ? new Date(msg.sentAt) : new Date(),
          }))
        : [];
      const replies = conversation?.type === 'chat' ? mappedMessages : mappedMessages.slice(1);
      const previewContent = hasMessages
        ? (latest?.body ?? primary?.body ?? conversation?.content ?? '')
        : '';

      const updated: Message = {
        ...(conversation || { id: messageId, type: 'chat', subject: 'Conversation', sender: 'Conversation', content: '', timestamp: new Date(), isRead: true }),
        content:
          hasMessages
            ? (conversation.type === 'chat'
                ? previewContent
                : primary?.body ?? conversation?.content ?? 'System Generated')
            : '',
        timestamp: latest?.sentAt ? new Date(latest.sentAt) : conversation?.timestamp ?? new Date(),
        replies,
      };

      setSelectedMessage(updated);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? {
                ...m,
                isRead: true,
                content: hasMessages ? (m.type === 'chat' ? previewContent : 'System Generated') : m.content,
                timestamp: updated.timestamp,
              }
            : m
        )
      );
      await MessagesAPI.markRead(messageId, token);
    } catch {
      // ignore errors
    }
  };

  const canReply = useMemo(() => {
    if (selectedMessage?.type) {
      return selectedMessage.type === 'chat';
    }
    const fallbackId = selectedMessageIdRef.current;
    if (!fallbackId) return false;
    const fallback = messages.find((m) => m.id === fallbackId);
    return fallback?.type === 'chat';
  }, [selectedMessage?.type, messages]);

  const handleSendReply = async () => {
    const trimmed = replyText.trim();
    const conversationId = selectedMessage?.id ?? selectedMessageIdRef.current;
    if (!trimmed || !conversationId || !canReply) return;
    if (sendingConversationIdsRef.current.has(conversationId)) return;
    const token = Token.get();
    if (!token) return;

    const tempId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const optimisticReply = {
      id: tempId,
      content: trimmed,
      sender: 'user' as const,
      senderId: currentUserId,
      timestamp: new Date(),
      status: 'sending' as const,
    };

    emitTypingState(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    setReplyText('');
    setMessages((prev) =>
      prev.map((m) =>
        m.id === conversationId
          ? {
              ...m,
              replies: appendUniqueReply(m.replies, optimisticReply),
              content: m.content || trimmed,
              timestamp: optimisticReply.timestamp,
              isRead: true,
            }
          : m
      )
    );
    setSelectedMessage((prev) =>
      prev
        ? {
            ...prev,
            replies: appendUniqueReply(prev.replies, optimisticReply),
            content: prev.content || trimmed,
            timestamp: optimisticReply.timestamp,
          }
        : prev
    );

    sendingConversationIdsRef.current.add(conversationId);
    try {
      const res = await MessagesAPI.sendMessage(conversationId, trimmed, token);
      const msg = res?.message || res;
      const confirmedReply = {
        id: String(msg?.id ?? `r-${Date.now()}`),
        content: msg?.body ?? trimmed,
        sender: 'user' as const,
        senderId: currentUserId,
        timestamp: msg?.sentAt ? new Date(msg.sentAt) : new Date(),
        status: 'sent' as const,
      };

      setMessages((prev) =>
        prev.map((m) =>
          m.id === conversationId
            ? {
                ...m,
                replies: replaceReply(m.replies, tempId, confirmedReply),
                content: msg?.body ?? m.content,
                timestamp: confirmedReply.timestamp,
                isRead: true,
              }
            : m
        )
      );
      setSelectedMessage((prev) =>
        prev
          ? {
              ...prev,
              replies: replaceReply(prev.replies, tempId, confirmedReply),
              content: prev.content || msg?.body || '',
              timestamp: confirmedReply.timestamp,
            }
          : null
      );
      shouldAutoScrollRef.current = true;
      scrollToBottom('smooth');
      await fetchConversations(activeTabRef.current);
    } catch {
      setReplyText(trimmed);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === conversationId
            ? { ...m, replies: removeReply(m.replies, tempId) }
            : m
        )
      );
      setSelectedMessage((prev) =>
        prev
          ? { ...prev, replies: removeReply(prev.replies, tempId) }
          : null
      );
    } finally {
      sendingConversationIdsRef.current.delete(conversationId);
    }
  };

  const handleCloseConversation = async () => {
    const conversationId = selectedMessage?.id ?? selectedMessageIdRef.current;
    if (!conversationId) return;
    const token = Token.get();
    if (!token) return;

    try {
      setIsClosing(true);
      await MessagesAPI.closeConversation(conversationId, token);
      
      // Update local states
      setMessages((prev) =>
        prev.map((m) =>
          m.id === conversationId
            ? { ...m, isActive: false }
            : m
        )
      );
      setSelectedMessage((prev) => prev ? { ...prev, isActive: false } : null);
      setShowCloseDialog(false);
      
      toast({
        title: 'Success',
        description: 'Conversation has been closed successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to close conversation',
        variant: 'destructive',
      });
    } finally {
      setIsClosing(false);
    }
  };

  const filteredMessages = (activeTab === 'all'
    ? messages
    : messages.filter((m: Message) => m.type === activeTab)
  ).filter((m: Message) => m.sender.toLowerCase().includes(searchQuery.toLowerCase()));

  const unreadCount = messages.filter((m) => !m.isRead).length;

  const getActivityLabel = (status?: string, online?: boolean) => {
    if ((status || '').toUpperCase() === 'ONLINE' || online) return 'Online';
    return 'Offline';
  };

  const handleReplyChange = (value: string) => {
    setReplyText(value);
    if (!value.trim() || !canReply) {
      emitTypingState(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      return;
    }
    emitTypingState(true);
    scheduleTypingStop();
  };

  const threadMessages = useMemo(() => {
    if (!selectedMessage) return [];
    const replies = selectedMessage.replies || [];
    if (selectedMessage.type === 'chat') {
      return replies;
    }
    const hasPrimary =
      !!selectedMessage.content &&
      selectedMessage.content.trim().length > 0 &&
      !(selectedMessage.content === 'Conversation' && replies.length === 0);
    if (!hasPrimary) return replies;
    const primary = {
      id: `${selectedMessage.id}-primary`,
      content: selectedMessage.content,
      sender: 'support' as const,
      timestamp: selectedMessage.timestamp,
    };
    return [primary, ...replies];
  }, [selectedMessage]);

  if (viewingDesignerId) {
    return (
      <DesignerProfileView
        designerId={viewingDesignerId}
        onBack={() => setViewingDesignerId(null)}
      />
    );
  }
  if (viewingHomeowner) {
    return (
      <HomeownerProfileView
        homeowner={{ id: viewingHomeowner.id, name: viewingHomeowner.name }}
        onBack={() => setViewingHomeowner(null)}
      />
    );
  }

  return (
    <div className="p-6 lg:p-8 h-[calc(100vh-4rem)] flex flex-col min-h-0 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col min-h-0 flex-1"
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-6 flex-shrink-0">
          <div className="p-2 rounded-xl bg-primary/10">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Messages</h1>
            <p className="text-sm text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread messages` : 'All caught up!'}
            </p>
          </div>
        </div>

        <Card className="border-border/50 flex-1 min-h-0 overflow-hidden">
          <div className="flex h-full overflow-hidden">
            {/* Contacts List */}
            <div className="w-[22rem] min-w-[22rem] border-r border-border flex flex-col min-h-0">
              <div className="p-3 border-b border-border flex-shrink-0">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-9 text-sm"
                  />
                </div>
              </div>
              <ScrollArea className="flex-1">
                <div className="p-2">
                  {filteredMessages.map((message: Message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors mb-1",
                        "hover:bg-muted/50",
                        selectedMessage?.id === message.id && "bg-primary/10"
                      )}
                      onClick={() => handleSelectMessage(message.id)}
                    >
                      <div className="relative flex-shrink-0">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={message.senderAvatar || ''} />
                          <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                            {(message.sender || 'U').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        {message.type === 'chat' && message.senderOnline && (
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-background" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-sm text-foreground truncate">
                            {message.sender}
                          </span>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                              {formatDistanceToNow(message.timestamp, { addSuffix: false })}
                            </span>
                            {!message.isRead && (
                              <div className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-medium flex items-center justify-center">
                                1
                              </div>
                            )}
                          </div>
                        </div>
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0 h-4 mt-1 capitalize font-normal"
                        >
                          {message.type === 'chat' ? (message.roleLabel || MESSAGE_TYPE_LABELS[message.type]) : MESSAGE_TYPE_LABELS[message.type]}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {filteredMessages.length === 0 && (
                    <div className="p-6 text-center text-muted-foreground">
                      <Mail className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No contacts found</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
              {selectedMessage ? (
                <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                  {/* Chat Header */}
                  <div className="p-4 border-b border-border flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative flex-shrink-0">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={selectedMessage.senderAvatar || ''} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {(selectedMessage.sender || 'U').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        {selectedMessage.type === 'chat' && selectedMessage.senderOnline && (
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-background" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          className="font-semibold text-foreground truncate hover:text-primary hover:underline"
                          onClick={() => {
                            if (selectedMessage.roleLabel === 'Designer' && selectedMessage.senderId) {
                              setViewingDesignerId(selectedMessage.senderId);
                            }
                            if (selectedMessage.roleLabel === 'Homeowner' && selectedMessage.senderId) {
                              setViewingHomeowner({ id: selectedMessage.senderId, name: selectedMessage.sender });
                            }
                          }}
                        >
                          {selectedMessage.sender}
                        </button>
                        <p className="text-xs text-muted-foreground">
                          {selectedMessage.type === 'chat'
                            ? `${selectedMessage.roleLabel || MESSAGE_TYPE_LABELS[selectedMessage.type]} - ${
                                isPeerTyping ? 'Typing...' : getActivityLabel(selectedMessage.senderActivityStatus, selectedMessage.senderOnline)
                              }`
                            : MESSAGE_TYPE_LABELS[selectedMessage.type]}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <div className="relative" ref={headerMenuRef}>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-9 w-9"
                          onClick={() => setShowHeaderMenu((prev) => !prev)}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                        {showHeaderMenu && (
                          <div className="absolute right-0 top-9 z-10 min-w-[120px] rounded-md border border-border bg-background p-1 shadow-md">
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground hover:bg-muted"
                              onClick={() => setShowHeaderMenu(false)}
                            >
                              <Flag className="h-4 w-4 text-red-500" />
                              <span className="flex-1 text-left">Report</span>
                            </button>
                            
                            {user?.role === 'admin' && selectedMessage?.isActive !== false && (
                              <button
                                type="button"
                                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-red-600 hover:bg-red-50"
                                onClick={() => {
                                  setShowHeaderMenu(false);
                                  setShowCloseDialog(true);
                                }}
                              >
                                <Lock className="h-4 w-4" />
                                <span className="flex-1 text-left font-medium">Close Chat</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
                    <div className="space-y-4">
                      {threadMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={cn("flex", msg.sender === 'user' ? 'justify-end' : 'justify-start')}
                        >
                          <div
                            className={cn(
                              "max-w-[70%] rounded-2xl px-4 py-2",
                              msg.sender === 'user'
                                ? 'bg-primary text-primary-foreground rounded-br-md'
                                : 'bg-muted rounded-bl-md'
                            )}
                          >
                            <p className="text-sm">{msg.content}</p>
                            <div className={cn(
                              "flex items-center gap-1 mt-1",
                              msg.sender === 'user' ? "justify-end" : ""
                            )}>
                              <span className={cn(
                                "text-xs",
                                msg.sender === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                              )}>
                                {format(msg.timestamp, 'h:mm a')}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  {/* Message Input / Closed Banner */}
                  <div className="p-4 border-t border-border flex-shrink-0 bg-background/50 backdrop-blur-sm">
                    {selectedMessage?.isActive === false ? (
                      <div className="flex flex-col items-center justify-center p-5 bg-muted/40 border border-dashed rounded-xl text-center space-y-2">
                        <Lock className="w-6 h-6 text-muted-foreground opacity-60" />
                        <h4 className="text-sm font-semibold text-foreground">Conversation Closed</h4>
                        <p className="text-xs text-muted-foreground max-w-md">
                          {user?.role === 'admin' 
                            ? 'This support thread is closed. You can initiate a new active conversation with this user from the User Directory if required.'
                            : 'This conversation has been marked as closed by the Admin. If you need further assistance, please open a new support ticket.'
                          }
                        </p>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Type a message..."
                          value={replyText}
                          onChange={(e) => handleReplyChange(e.target.value)}
                          onBlur={() => emitTypingState(false)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSendReply();
                            }
                          }}
                          className="flex-1"
                          disabled={!canReply}
                        />
                        <Button onClick={handleSendReply} disabled={!canReply || !replyText.trim()}>
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {showScrollButton && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="absolute bottom-16 right-4 h-9 w-9 rounded-full shadow"
                      onClick={() => scrollToBottom('smooth')}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>Select a contact to start messaging</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Close Conversation Confirmation Dialog */}
      <Dialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Close Conversation</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to close this conversation thread with <strong>{selectedMessage?.sender}</strong>? 
            Once closed, the user will no longer be able to send new messages in this thread.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCloseDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleCloseConversation} disabled={isClosing}>
              {isClosing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Close Chat'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
