'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { automationApi } from '@/services/api';
import { Plus, Trash2, X, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

interface Automation { id: string; name: string; trigger: string; action: any; is_active: boolean; }

const TRIGGERS = [
  { value: 'message_received', label: 'Khi nhận tin nhắn' },
  { value: 'contact_created', label: 'Khi tạo khách hàng mới' },
  { value: 'conversation_closed', label: 'Khi đóng hội thoại' },
];

export default function AutomationsPage() {
  const { currentOrg } = useAuthStore();
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', trigger: 'message_received', template: '' });
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (!currentOrg) return;
    automationApi.getAll(currentOrg.id).then((r) => setAutomations(r.data.data || []));
  };
  useEffect(() => { load(); }, [currentOrg]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrg) return;
    setLoading(true);
    try {
      await automationApi.create(currentOrg.id, {
        name: form.name,
        trigger: form.trigger,
        action: { type: 'send_message', template: form.template },
        is_active: true,
      });
      toast.success('Đã tạo automation');
      setShowModal(false);
      setForm({ name: '', trigger: 'message_received', template: '' });
      load();
    } catch { toast.error('Lỗi tạo automation'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!currentOrg || !confirm('Xóa automation này?')) return;
    await automationApi.remove(currentOrg.id, id);
    toast.success('Đã xóa');
    load();
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Automation</h1>
          <p className="text-gray-500 text-sm mt-1">Tự động hóa quy trình chăm sóc khách hàng</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
          <Plus className="w-4 h-4" /> Tạo automation
        </button>
      </div>

      <div className="space-y-3">
        {automations.map((a) => (
          <div key={a.id} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className="bg-yellow-100 rounded-lg p-2"><Zap className="w-5 h-5 text-yellow-600" /></div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{a.name}</h3>
              <p className="text-sm text-gray-500 mt-0.5">
                Khi: <span className="text-indigo-600">{TRIGGERS.find(t => t.value === a.trigger)?.label || a.trigger}</span>
                {' → '}{a.action?.template && <span className="text-gray-700">"{a.action.template.slice(0, 40)}..."</span>}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`flex items-center gap-1.5 text-xs ${a.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                <span className={`w-2 h-2 rounded-full ${a.is_active ? 'bg-green-400' : 'bg-gray-300'}`} />
                {a.is_active ? 'Active' : 'Off'}
              </span>
              <button onClick={() => handleDelete(a.id)} className="text-red-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {automations.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Zap className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Chưa có automation. Tạo workflow tự động đầu tiên.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Tạo automation</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Auto reply khi nhận tin"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trigger (Sự kiện)</label>
                <select value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                  {TRIGGERS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tin nhắn tự động gửi</label>
                <textarea rows={3} value={form.template} onChange={(e) => setForm({ ...form, template: e.target.value })}
                  placeholder="Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm nhất..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 rounded-lg py-2 text-sm hover:bg-gray-50 transition">Hủy</button>
                <button type="submit" disabled={loading}
                  className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm hover:bg-indigo-700 disabled:opacity-50 transition">
                  {loading ? 'Đang lưu...' : 'Tạo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
