'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { convApi, contactApi, msgApi } from '@/services/api';
import { joinConversation, sendSocketMessage, onMessage } from '@/services/socket.service';
import { Send, Plus, MessageSquare, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Message { id: string; content: string; sender_type: string; created_at: string; }
interface Conversation { id: string; status: string; contact: { name: string }; created_at: string; }
interface Contact { id: string; name: string; email?: string; }

export default function ChatPage() {
  const { currentOrg } = useAuthStore();
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showNewConv, setShowNewConv] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations
  useEffect(() => {
    if (!currentOrg) return;
    convApi.getAll(currentOrg.id).then((r) => setConvs(r.data.data || []));
    contactApi.getAll(currentOrg.id).then((r) => setContacts(r.data.data || []));
  }, [currentOrg]);

  // Join socket room & listen
  useEffect(() => {
    if (!activeConv) return;
    msgApi.getAll(activeConv.id).then((r) => setMessages(r.data.data || []));
    joinConversation(activeConv.id);
    const unsub = onMessage((msg: Message) => {
      setMessages((prev) => {
        if (prev.find((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    });
    return () => { unsub(); };
  }, [activeConv]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !activeConv || !currentOrg) return;
    setSending(true);
    const text = input.trim();
    setInput('');
    try {
      // Send via socket (triggers AI reply)
      sendSocketMessage(activeConv.id, text, currentOrg.id);
    } catch {
      toast.error('Gửi thất bại');
    } finally {
      setSending(false);
    }
  };

  const createConversation = async (contactId: string) => {
    if (!currentOrg) return;
    try {
      const { data } = await convApi.create(currentOrg.id, contactId);
      const newConv = data.data;
      setConvs((prev) => [newConv, ...prev]);
      setActiveConv(newConv);
      setShowNewConv(false);
      toast.success('Đã tạo hội thoại');
    } catch { toast.error('Lỗi tạo hội thoại'); }
  };

  const senderColor: Record<string, string> = {
    customer: 'bg-gray-100 text-gray-800',
    user: 'bg-indigo-600 text-white',
    bot: 'bg-green-100 text-green-800',
  };

  return (
    <div className="flex h-full">
      {/* Conversation list */}
      <div className="w-72 bg-white border-r border-gray-200 flex flex-col">
        <div className="flex items-center justify-between px-4 py-4 border-b">
          <h2 className="font-semibold text-gray-900">Hội thoại</h2>
          <button onClick={() => setShowNewConv(true)}
            className="bg-indigo-600 text-white rounded-lg p-1.5 hover:bg-indigo-700 transition">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {convs.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-sm">
              <MessageSquare className="w-8 h-8 mb-2 opacity-30" />
              Chưa có hội thoại
            </div>
          )}
          {convs.map((conv) => (
            <button key={conv.id} onClick={() => setActiveConv(conv)}
              className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition ${activeConv?.id === conv.id ? 'bg-indigo-50 border-l-4 border-l-indigo-500' : ''}`}>
              <p className="font-medium text-sm text-gray-900 truncate">{conv.contact?.name || 'Khách hàng'}</p>
              <p className="text-xs text-gray-400 mt-0.5">{conv.status === 'open' ? '🟢 Đang mở' : '⭕ Đã đóng'}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Chat window */}
      {activeConv ? (
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{activeConv.contact?.name || 'Khách hàng'}</h3>
              <p className="text-xs text-gray-400">Hội thoại #{activeConv.id.slice(0, 8)}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender_type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${senderColor[msg.sender_type] || 'bg-gray-100'}`}>
                  {msg.sender_type === 'bot' && <p className="text-xs font-medium text-green-600 mb-1">🤖 Bot AI</p>}
                  {msg.sender_type === 'customer' && <p className="text-xs font-medium text-gray-500 mb-1">👤 Khách</p>}
                  <p>{msg.content}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="bg-white border-t px-4 py-3 flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder="Nhập tin nhắn... (Enter để gửi)"
              className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              disabled={sending}
            />
            <button onClick={handleSend} disabled={sending || !input.trim()}
              className="bg-indigo-600 text-white rounded-xl px-4 py-2.5 hover:bg-indigo-700 disabled:opacity-50 transition">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400">
          <div className="text-center">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Chọn hội thoại để bắt đầu</p>
          </div>
        </div>
      )}

      {/* New Conversation Modal */}
      {showNewConv && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Tạo hội thoại mới</h3>
              <button onClick={() => setShowNewConv(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <p className="text-sm text-gray-500 mb-3">Chọn khách hàng:</p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {contacts.map((c) => (
                <button key={c.id} onClick={() => createConversation(c.id)}
                  className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-indigo-50 rounded-lg transition">
                  <p className="font-medium text-sm">{c.name}</p>
                  {c.email && <p className="text-xs text-gray-400">{c.email}</p>}
                </button>
              ))}
              {contacts.length === 0 && (
                <p className="text-center text-gray-400 py-4">Chưa có khách hàng. Thêm ở trang Contacts trước.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
