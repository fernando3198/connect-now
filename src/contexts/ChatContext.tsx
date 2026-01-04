import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Chat, ChatRequest, Message } from '@/types';

interface ChatContextType {
  chats: Chat[];
  chatRequests: ChatRequest[];
  activeChat: Chat | null;
  sendChatRequest: (toUserId: string) => void;
  acceptChatRequest: (requestId: string) => void;
  declineChatRequest: (requestId: string) => void;
  sendMessage: (chatId: string, content: string, isQuickReply?: boolean) => void;
  endChat: (chatId: string) => void;
  setActiveChat: (chat: Chat | null) => void;
  getRequestsForUser: (userId: string) => ChatRequest[];
  getChatWithUser: (userId: string) => Chat | undefined;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [chatRequests, setChatRequests] = useState<ChatRequest[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);

  const sendChatRequest = (toUserId: string) => {
    const request: ChatRequest = {
      id: `req_${Date.now()}`,
      fromUserId: '1', // Current user
      toUserId,
      status: 'pending',
      createdAt: new Date(),
    };
    setChatRequests(prev => [...prev, request]);
  };

  const acceptChatRequest = (requestId: string) => {
    setChatRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'accepted' as const } : req
      )
    );

    const request = chatRequests.find(r => r.id === requestId);
    if (request) {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      
      const newChat: Chat = {
        id: `chat_${Date.now()}`,
        participants: [request.fromUserId, request.toUserId],
        createdAt: now,
        expiresAt,
        messages: [],
      };
      setChats(prev => [...prev, newChat]);
    }
  };

  const declineChatRequest = (requestId: string) => {
    setChatRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'declined' as const } : req
      )
    );
  };

  const sendMessage = (chatId: string, content: string, isQuickReply = false) => {
    const message: Message = {
      id: `msg_${Date.now()}`,
      senderId: '1',
      content,
      createdAt: new Date(),
      isQuickReply,
    };

    setChats(prev =>
      prev.map(chat =>
        chat.id === chatId
          ? { ...chat, messages: [...chat.messages, message] }
          : chat
      )
    );

    if (activeChat?.id === chatId) {
      setActiveChat(prev =>
        prev ? { ...prev, messages: [...prev.messages, message] } : null
      );
    }
  };

  const endChat = (chatId: string) => {
    setChats(prev => prev.filter(chat => chat.id !== chatId));
    if (activeChat?.id === chatId) {
      setActiveChat(null);
    }
  };

  const getRequestsForUser = (userId: string) => {
    return chatRequests.filter(
      req => req.toUserId === userId && req.status === 'pending'
    );
  };

  const getChatWithUser = (userId: string) => {
    return chats.find(
      chat =>
        chat.participants.includes(userId) &&
        new Date(chat.expiresAt) > new Date()
    );
  };

  return (
    <ChatContext.Provider
      value={{
        chats,
        chatRequests,
        activeChat,
        sendChatRequest,
        acceptChatRequest,
        declineChatRequest,
        sendMessage,
        endChat,
        setActiveChat,
        getRequestsForUser,
        getChatWithUser,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
