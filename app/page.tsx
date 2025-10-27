'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import axios from 'axios';

// 动态导入 ReactMarkdown 以减少初始 bundle 大小
const ReactMarkdown = dynamic(() => import('react-markdown'), {
  ssr: false,
});

interface Quote {
  id: number;
  content: string;
  author: string;
  createdAt: string;
  user: { id: number; username: string };
  tags?: { tag: { name: string } }[];
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function Home() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [form, setForm] = useState({ content: '', author: '', tags: '' });
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);

  useEffect(() => {
    loadQuotes();
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) setUser(JSON.parse(userStr));
  }, []);

  const loadQuotes = async () => {
    const { data } = await axios.get('/api/quotes');
    setQuotes(data.quotes);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    await axios.post('/api/quotes', form, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setShowModal(false);
    setForm({ content: '', author: '', tags: '' });
    loadQuotes();
  };

  const handleEdit = (quote: Quote) => {
    setEditingQuote(quote);
    const tagsStr = quote.tags?.map(t => t.tag.name).join(',') || '';
    setForm({ content: quote.content, author: quote.author || '', tags: tagsStr });
    setShowEditModal(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/quotes/${editingQuote?.id}`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowEditModal(false);
      setEditingQuote(null);
      setForm({ content: '', author: '', tags: '' });
      loadQuotes();
    } catch (error: any) {
      alert(error.response?.data?.error || '更新失败');
    }
  };

  const handleDelete = async (quoteId: number) => {
    if (!confirm('确定要删除这条金句吗？')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/quotes/${quoteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      loadQuotes();
    } catch (error: any) {
      alert(error.response?.data?.error || '删除失败');
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b py-6">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-400 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl font-bold">"</span>
              </div>
              <span className="text-2xl font-bold text-gray-800">洞见集</span>
            </div>
            
            <nav className="flex items-center gap-8">
              <a href="/" className="text-gray-700 font-medium">首页</a>
              <a href="/explore" className="text-gray-700 font-medium">探索</a>
            </nav>

            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-gray-700">{user.username}</span>
                <button
                  onClick={() => {
                    localStorage.clear();
                    setUser(null);
                    window.location.reload();
                  }}
                  className="btn-secondary text-sm"
                >
                  退出
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <a href="/login" className="btn-secondary text-sm">登录</a>
                <a href="/register" className="btn-primary text-sm">注册</a>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Title Section */}
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">精选金句</h2>
          <p className="text-lg text-gray-600">
            这些是社区中最受欢迎的金句，每一句都蕴含着深刻的人生智慧
          </p>
        </div>

        {/* Add Button */}
        {user && (
          <div className="flex justify-end mb-8">
            <button
              onClick={() => setShowModal(true)}
              className="btn-primary"
            >
              + 添加金句
            </button>
          </div>
        )}

        {/* Quotes Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">加载中...</p>
          </div>
        ) : quotes.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">还没有金句，快来添加第一个吧！</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {quotes.map((quote) => (
              <div key={quote.id} className="quote-card">
                <div className="markdown-content text-gray-800 text-lg mb-4 leading-relaxed">
                  <ReactMarkdown>{quote.content}</ReactMarkdown>
                </div>
                {quote.author && (
                  <cite className="text-gray-500 text-sm not-italic block mb-4">
                    — {quote.author}
                  </cite>
                )}
                <div className="flex flex-wrap gap-2 mb-4">
                  {quote.tags && quote.tags.length > 0 ? (
                    quote.tags.map((qt, idx) => (
                      <span key={idx} className="tag">#{qt.tag.name}</span>
                    ))
                  ) : (
                    <span className="text-gray-400 text-sm">暂无标签</span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-2">
                    <span>由 {quote.user.username} 创建</span>
                    <span className="text-gray-300">•</span>
                    <span>{formatDate(quote.createdAt)}</span>
                  </div>
                  {user && user.id === quote.user.id && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(quote)}
                        className="text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDelete(quote.id)}
                        className="text-red-600 hover:text-red-700 hover:underline"
                      >
                        删除
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">
              添加金句
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  金句内容
                </label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="输入金句内容..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  rows={5}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  作者（可选）
                </label>
                <input
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  placeholder="作者名称"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  标签（用逗号分隔）
                </label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="例如: 励志,人生,智慧"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">
                  提交
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editingQuote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">
              编辑金句
            </h2>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  金句内容
                </label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  rows={5}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  作者（可选）
                </label>
                <input
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  标签（用逗号分隔）
                </label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="例如: 励志,人生,智慧"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">
                  保存
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingQuote(null);
                    setForm({ content: '', author: '', tags: '' });
                  }} 
                  className="btn-secondary"
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
