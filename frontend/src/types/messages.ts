export type MessageType = 'transactional' | 'promotional' | 'chat';

export interface MessageReply {
  id: string;
  content: string;
  sender: 'user' | 'support';
  senderId?: string;
  timestamp: Date;
  status?: 'sending' | 'sent' | 'delivered' | 'read';
}

export interface Message {
  id: string;
  type: MessageType;
  subject: string;
  content: string;
  sender: string;
  senderId?: string;
  senderAvatar?: string;
  senderOnline?: boolean;
  senderActivityStatus?: 'ONLINE' | 'OFFLINE';
  senderLastActive?: string | null;
  timestamp: Date;
  isRead: boolean;
  replies?: MessageReply[];
  roleLabel?: string;
  isActive?: boolean;
}

export const MESSAGE_TYPE_LABELS: Record<MessageType, string> = {
  transactional: 'Orders',
  promotional: 'Promos',
  chat: 'Chat',
};
