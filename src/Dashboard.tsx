import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Search,
  Plus,
  Copy,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  LogOut,
  FileText,
  Globe,
  Tag,
  Check,
  X,
  Save,
} from 'lucide-react';
import { VaultData, VaultEntry } from './CryptoService';

interface DashboardProps {
  vaultPath: string;
  vaultData: VaultData;
  onLock: () => void;
  onSave: (data: VaultData) => Promise<boolean>;
}

const Dashboard: React.FC<DashboardProps> = ({ vaultPath, vaultData, onLock, onSave }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [entries, setEntries] = useState<VaultEntry[]>(vaultData.entries);
  const [showModal, setShowModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<VaultEntry | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswordIds, setShowPasswordIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setEntries(vaultData.entries);
  }, [vaultData]);

  const getFileName = (path: string) => {
    const parts = path.split(/[/\\]/);
    return parts[parts.length - 1];
  };

  const categories = ['all', ...Array.from(new Set(entries.map(e => e.category).filter(Boolean)))];

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = !searchQuery ||
      entry.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || entry.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${field} 已复制到剪贴板`);
    } catch (err) {
      showToast('复制失败', 'error');
    }
  };

  const handleSaveEntry = async (entryData: Partial<VaultEntry>) => {
    try {
      setIsSaving(true);
      let updatedEntries;

      if (editingEntry) {
        updatedEntries = entries.map(e =>
          e.id === editingEntry.id
            ? { ...e, ...entryData, updatedAt: Date.now() }
            : e
        );
      } else {
        const newEntry: VaultEntry = {
          id: Date.now().toString(),
          name: entryData.name || '',
          username: entryData.username || '',
          password: entryData.password || '',
          url: entryData.url || '',
          notes: entryData.notes || '',
          category: entryData.category || '',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        updatedEntries = [...entries, newEntry];
      }

      const success = await onSave({ entries: updatedEntries });
      if (success) {
        setEntries(updatedEntries);
        setShowModal(false);
        setEditingEntry(null);
        showToast(editingEntry ? '条目已更新' : '条目已添加');
      } else {
        showToast('保存失败', 'error');
      }
    } catch (err) {
      showToast('保存失败', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!confirm('确定要删除这个条目吗？')) return;

    try {
      const updatedEntries = entries.filter(e => e.id !== entryId);
      const success = await onSave({ entries: updatedEntries });
      if (success) {
        setEntries(updatedEntries);
        showToast('条目已删除');
      } else {
        showToast('删除失败', 'error');
      }
    } catch (err) {
      showToast('删除失败', 'error');
    }
  };

  const togglePasswordVisibility = (id: string) => {
    const newSet = new Set(showPasswordIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setShowPasswordIds(newSet);
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">密码管理器 @linljerry</h1>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <FileText className="w-4 h-4" />
                  <span>{getFileName(vaultPath)}</span>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={onLock}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>锁定</span>
          </button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        <aside className="w-64 bg-slate-800/50 border-r border-slate-700 p-4">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="搜索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div className="mb-6">
            <button
              onClick={() => {
                setEditingEntry(null);
                setShowModal(true);
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-lg text-white font-semibold transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>添加条目</span>
            </button>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">分类</h3>
            <div className="space-y-1">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors ${
                    selectedCategory === category
                      ? 'bg-purple-500/20 text-purple-300'
                      : 'text-slate-300 hover:bg-slate-700/50'
                  }`}
                >
                  {category === 'all' ? <Tag className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                  <span>{category === 'all' ? '全部' : category}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">
                {selectedCategory === 'all' ? '所有条目' : selectedCategory}
              </h2>
              <p className="text-slate-400">{filteredEntries.length} 个条目</p>
            </div>

            <div className="space-y-4">
              <AnimatePresence>
                {filteredEntries.map((entry, index) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-slate-800/80 backdrop-blur-sm border border-slate-700 rounded-xl p-5 hover:border-purple-500/30 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-3">{entry.name}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs text-slate-400 mb-1 block">用户名</label>
                            <div className="flex items-center gap-2">
                              <span className="text-slate-300 flex-1 truncate">{entry.username}</span>
                              <button
                                onClick={() => copyToClipboard(entry.username, '用户名')}
                                className="p-1 text-slate-400 hover:text-white transition-colors"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div>
                            <label className="text-xs text-slate-400 mb-1 block">密码</label>
                            <div className="flex items-center gap-2">
                              <span className="text-slate-300 flex-1 font-mono">
                                {showPasswordIds.has(entry.id) ? entry.password : '••••••••'}
                              </span>
                              <button
                                onClick={() => togglePasswordVisibility(entry.id)}
                                className="p-1 text-slate-400 hover:text-white transition-colors"
                              >
                                {showPasswordIds.has(entry.id) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={() => copyToClipboard(entry.password, '密码')}
                                className="p-1 text-slate-400 hover:text-white transition-colors"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          {entry.url && (
                            <div className="md:col-span-2">
                              <label className="text-xs text-slate-400 mb-1 block">网址</label>
                              <div className="flex items-center gap-2">
                                <a
                                  href={entry.url.startsWith('http') ? entry.url : `https://${entry.url}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-400 hover:text-blue-300 flex-1 truncate"
                                >
                                  {entry.url}
                                </a>
                                <button
                                  onClick={() => copyToClipboard(entry.url, '网址')}
                                  className="p-1 text-slate-400 hover:text-white transition-colors"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}
                          {entry.category && (
                            <div>
                              <label className="text-xs text-slate-400 mb-1 block">分类</label>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300">
                                {entry.category}
                              </span>
                            </div>
                          )}
                          {entry.notes && (
                            <div className="md:col-span-2">
                              <label className="text-xs text-slate-400 mb-1 block">备注</label>
                              <p className="text-slate-400 text-sm">{entry.notes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => {
                            setEditingEntry(entry);
                            setShowModal(true);
                          }}
                          className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {filteredEntries.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-400 mb-2">没有找到条目</h3>
                  <p className="text-slate-500">添加您的第一个密码条目</p>
                </motion.div>
              )}
            </div>
          </div>
        </main>
      </div>

      <AnimatePresence>
        {showModal && (
          <EntryModal
            entry={editingEntry}
            onClose={() => {
              setShowModal(false);
              setEditingEntry(null);
            }}
            onSave={handleSaveEntry}
            isSaving={isSaving}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 right-6 px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 ${
              toast.type === 'success' ? 'bg-green-500/90' : 'bg-red-500/90'
            } text-white`}
          >
            {toast.type === 'success' ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface EntryModalProps {
  entry: VaultEntry | null;
  onClose: () => void;
  onSave: (data: Partial<VaultEntry>) => Promise<void>;
  isSaving: boolean;
}

const EntryModal: React.FC<EntryModalProps> = ({ entry, onClose, onSave, isSaving }) => {
  const [formData, setFormData] = useState({
    name: entry?.name || '',
    username: entry?.username || '',
    password: entry?.password || '',
    url: entry?.url || '',
    notes: entry?.notes || '',
    category: entry?.category || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-auto"
      >
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">
              {entry ? '编辑条目' : '添加条目'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">名称 *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="例如：GitHub"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">用户名</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="用户名或邮箱"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">密码</label>
            <input
              type="text"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
              placeholder="密码"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">网址</label>
            <input
              type="text"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="https://example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">分类</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="例如：社交、工作、金融"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">备注</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              placeholder="其他备注信息..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white font-semibold transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-lg text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                />
              ) : (
                <Save className="w-5 h-5" />
              )}
              <span>保存</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default Dashboard;
