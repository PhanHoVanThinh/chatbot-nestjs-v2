'use client';
import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { productApi } from '@/services/api';
import { Plus, Trash2, X, Cpu, Upload, Download, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface Product { id: string; name: string; description?: string; price?: number; metadata?: any; }

interface ImportResult {
  total: number;
  success: number;
  failed: number;
  errors: string[];
}

export default function ProductsPage() {
  const { currentOrg } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [indexing, setIndexing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', description: '', price: '' });
  const [loading, setLoading] = useState(false);

  // Import state
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    if (!currentOrg) return;
    productApi.getAll(currentOrg.id).then((r) => setProducts(r.data.data || []));
  };

  useEffect(() => { load(); }, [currentOrg]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrg) return;
    setLoading(true);
    try {
      await productApi.create(currentOrg.id, { ...form, price: form.price ? Number(form.price) : undefined });
      toast.success('Đã thêm sản phẩm');
      setShowModal(false);
      setForm({ name: '', description: '', price: '' });
      load();
    } catch { toast.error('Lỗi tạo sản phẩm'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!currentOrg || !confirm('Xóa sản phẩm này?')) return;
    await productApi.remove(currentOrg.id, id);
    toast.success('Đã xóa');
    load();
  };

  const handleIndex = async (p: Product) => {
    if (!currentOrg) return;
    setIndexing(p.id);
    try {
      await productApi.indexAI(currentOrg.id, { product_id: p.id, name: p.name, description: p.description || '' });
      toast.success(`Đã index "${p.name}" cho AI`);
    } catch { toast.error('Lỗi index AI (cần GEMINI_API_KEY)'); }
    finally { setIndexing(null); }
  };

  // ─── Import handlers ───────────────────────────────────────
  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) validateAndSetFile(file);
  };

  const validateAndSetFile = (file: File) => {
    const allowed = ['text/csv', 'text/plain', 'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!allowed.includes(file.type) && !['csv', 'xlsx', 'xls'].includes(ext || '')) {
      toast.error('Chỉ hỗ trợ file CSV hoặc Excel (.csv, .xlsx, .xls)');
      return;
    }
    setImportFile(file);
    setImportResult(null);
  };

  const handleImport = async () => {
    if (!importFile || !currentOrg) return;
    setImporting(true);
    setImportResult(null);
    try {
      const res = await productApi.importFile(currentOrg.id, importFile);
      const result: ImportResult = res.data.data;
      setImportResult(result);
      if (result.success > 0) {
        toast.success(`Import thành công ${result.success}/${result.total} sản phẩm`);
        load();
      }
      if (result.failed > 0) {
        toast.error(`${result.failed} dòng bị lỗi`);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Import thất bại');
    } finally {
      setImporting(false);
    }
  };

  const handleCloseImport = () => {
    setShowImportModal(false);
    setImportFile(null);
    setImportResult(null);
  };

  const downloadTemplate = () => {
    const csv = 'name,description,price,metadata\n' +
      'Áo thun basic,"Áo thun cotton 100%",150000,\n' +
      'Quần jean,"Quần jean slim fit",350000,\n' +
      'Giày sneaker,"Giày thể thao đế êm",550000,';
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_san_pham.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sản phẩm</h1>
          <p className="text-gray-500 text-sm mt-1">{products.length} sản phẩm • Nguồn dữ liệu cho AI</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowImportModal(true)}
            className="flex items-center gap-2 border border-indigo-300 text-indigo-600 px-4 py-2.5 rounded-lg hover:bg-indigo-50 transition text-sm font-medium">
            <Upload className="w-4 h-4" /> Import file
          </button>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
            <Plus className="w-4 h-4" /> Thêm sản phẩm
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => (
          <div key={p.id} className="bg-white rounded-xl shadow-sm p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{p.name}</h3>
                {p.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{p.description}</p>}
              </div>
              <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-red-600 ml-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            {p.price && (
              <p className="text-indigo-600 font-semibold">{Number(p.price).toLocaleString('vi-VN')} đ</p>
            )}
            <button onClick={() => handleIndex(p)} disabled={indexing === p.id}
              className="flex items-center gap-2 text-sm border border-indigo-300 text-indigo-600 rounded-lg px-3 py-1.5 hover:bg-indigo-50 disabled:opacity-50 transition">
              <Cpu className="w-3.5 h-3.5" />
              {indexing === p.id ? 'Đang index...' : 'Index AI'}
            </button>
          </div>
        ))}
        {products.length === 0 && (
          <div className="col-span-3 text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🛍️</p>
            <p>Chưa có sản phẩm. Thêm sản phẩm để AI tư vấn khách hàng.</p>
          </div>
        )}
      </div>

      {/* ─── Add Product Modal ─── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Thêm sản phẩm</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên sản phẩm *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Áo thun basic" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Mô tả chi tiết sản phẩm..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Giá (đ)</label>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="150000" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 rounded-lg py-2 text-sm hover:bg-gray-50 transition">Hủy</button>
                <button type="submit" disabled={loading}
                  className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm hover:bg-indigo-700 disabled:opacity-50 transition">
                  {loading ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Import File Modal ─── */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
                <h3 className="font-semibold text-gray-900">Import sản phẩm từ file</h3>
              </div>
              <button onClick={handleCloseImport}><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            {/* Template download */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-800">Tải file mẫu</p>
                <p className="text-xs text-blue-600">Columns: name, description, price, metadata</p>
              </div>
              <button onClick={downloadTemplate}
                className="flex items-center gap-1.5 text-blue-700 bg-white border border-blue-300 rounded-lg px-3 py-1.5 text-xs hover:bg-blue-50 transition">
                <Download className="w-3.5 h-3.5" /> Tải mẫu CSV
              </button>
            </div>

            {/* Drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
                dragOver ? 'border-indigo-400 bg-indigo-50' :
                importFile ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-indigo-300 hover:bg-gray-50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => { if (e.target.files?.[0]) validateAndSetFile(e.target.files[0]); }}
              />
              {importFile ? (
                <div className="flex flex-col items-center gap-2">
                  <FileSpreadsheet className="w-10 h-10 text-green-500" />
                  <p className="text-sm font-medium text-green-700">{importFile.name}</p>
                  <p className="text-xs text-gray-500">{(importFile.size / 1024).toFixed(1)} KB • Click để đổi file</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="w-10 h-10 text-gray-300" />
                  <p className="text-sm text-gray-600 font-medium">Kéo thả file hoặc click để chọn</p>
                  <p className="text-xs text-gray-400">Hỗ trợ: .csv, .xlsx, .xls • Tối đa 500 dòng</p>
                </div>
              )}
            </div>

            {/* Import result */}
            {importResult && (
              <div className="mt-4 rounded-xl border overflow-hidden">
                <div className={`px-4 py-3 flex items-center gap-3 ${importResult.failed === 0 ? 'bg-green-50' : 'bg-yellow-50'}`}>
                  {importResult.failed === 0
                    ? <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    : <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                  }
                  <div className="text-sm">
                    <span className="font-medium text-gray-900">Tổng: {importResult.total} dòng</span>
                    <span className="mx-2">•</span>
                    <span className="text-green-600 font-medium">✓ {importResult.success} thành công</span>
                    {importResult.failed > 0 && (
                      <><span className="mx-2">•</span>
                      <span className="text-red-500 font-medium">✗ {importResult.failed} lỗi</span></>
                    )}
                  </div>
                </div>
                {importResult.errors.length > 0 && (
                  <div className="bg-red-50 px-4 py-3 max-h-32 overflow-y-auto">
                    {importResult.errors.map((err, i) => (
                      <p key={i} className="text-xs text-red-600">{err}</p>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-3 mt-4">
              <button onClick={handleCloseImport}
                className="flex-1 border border-gray-300 rounded-lg py-2 text-sm hover:bg-gray-50 transition">
                {importResult ? 'Đóng' : 'Hủy'}
              </button>
              <button
                onClick={handleImport}
                disabled={!importFile || importing}
                className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm hover:bg-indigo-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
              >
                {importing ? (
                  <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Đang import...</>
                ) : (
                  <><Upload className="w-4 h-4" /> Import ngay</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
