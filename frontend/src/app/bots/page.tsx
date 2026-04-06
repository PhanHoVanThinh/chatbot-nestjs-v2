'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { botApi } from '@/services/api';
import { Plus, Trash2, X, Bot } from 'lucide-react';
import toast from 'react-hot-toast';

interface BotConfig { id: string; name: string; prompt?: string; model: string; is_active: boolean; }

export default function BotsPage() {
  const { currentOrg } = useAuthStore();
  const [bots, setBots] = useState<BotConfig[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', prompt: '', model: 'gemini' });
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (!currentOrg) return;
    botApi.getAll(currentOrg.id).then((r) => setBots(r.data.data || []));
  };
  useEffect(() => { load(); }, [currentOrg]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrg) return;
    setLoading(true);
    try {
      await botApi.create(currentOrg.id, form);
      toast.success('Đã tạo bot');
      setShowModal(false);
      setForm({ name: '', prompt: '', model: 'gemini' });
      load();
    } catch { toast.error('Lỗi tạo bot'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!currentOrg || !confirm('Xóa bot này?')) return;
    await botApi.remove(currentOrg.id, id);
    toast.success('Đã xóa');
    load();
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bot Config</h1>
          <p className="text-gray-500 text-sm mt-1">Cấu hình chatbot AI của bạn</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
          <Plus className="w-4 h-4" /> Tạo bot mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bots.map((bot) => (
          <div key={bot.id} className="bg-white rounded-xl shadow-sm p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 rounded-lg p-2"><Bot className="w-5 h-5 text-green-600" /></div>
                <div>
                  <h3 className="font-semibold text-gray-900">{bot.name}</h3>
                  <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{bot.model}</span>
                </div>
              </div>
              <button onClick={() => handleDelete(bot.id)} className="text-red-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            {bot.prompt && <p className="text-sm text-gray-500 line-clamp-2">{bot.prompt}</p>}
            <div className="mt-3 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${bot.is_active ? 'bg-green-400' : 'bg-gray-300'}`} />
              <span className="text-xs text-gray-500">{bot.is_active ? 'Đang hoạt động' : 'Tắt'}</span>
            </div>
          </div>
        ))}
        {bots.length === 0 && (
          <div className="col-span-2 text-center py-16 text-gray-400">
            <Bot className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Chưa có bot nào. Tạo bot để bắt đầu.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Tạo bot mới</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên bot *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Bot tư vấn bán hàng"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">System Prompt</label>
                <textarea rows={4} value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })}
                  placeholder="Bạn là trợ lý tư vấn sản phẩm thân thiện..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Model AI</label>
                <select value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI GPT</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 rounded-lg py-2 text-sm hover:bg-gray-50 transition">Hủy</button>
                <button type="submit" disabled={loading}
                  className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm hover:bg-indigo-700 disabled:opacity-50 transition">
                  {loading ? 'Đang lưu...' : 'Tạo bot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
