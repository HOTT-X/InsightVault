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
  const [allQuotes, setAllQuotes] = useState<Quote[]>([]); // 存储所有金句
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [form, setForm] = useState({ content: '', author: '', tags: '' });
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [searchQuery, setSearchQuery] = useState(''); // 搜索关键词
  const [searchType, setSearchType] = useState<'all' | 'content' | 'author' | 'tags' | 'user'>('all'); // 搜索分类

  useEffect(() => {
    loadQuotes();
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) setUser(JSON.parse(userStr));
  }, []);

  // 搜索过滤逻辑（根据分类过滤）
  useEffect(() => {
    if (!searchQuery.trim()) {
      setQuotes(allQuotes);
    } else {
      const filtered = allQuotes.filter(quote => {
        const query = searchQuery.toLowerCase();
        const content = quote.content.toLowerCase();
        const author = (quote.author || '').toLowerCase();
        const tags = quote.tags?.map(qt => qt.tag.name.toLowerCase()).join(' ') || '';
        const user = quote.user.username.toLowerCase();

        if (searchType === 'content') return content.includes(query);
        if (searchType === 'author') return author.includes(query);
        if (searchType === 'tags') return tags.includes(query);
        if (searchType === 'user') return user.includes(query);
        // all
        return (
          content.includes(query) ||
          author.includes(query) ||
          tags.includes(query) ||
          user.includes(query)
        );
      });
      setQuotes(filtered);
    }
  }, [searchQuery, searchType, allQuotes]);

  const loadQuotes = async () => {
    const { data } = await axios.get('/api/quotes');
    setAllQuotes(data.quotes);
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
        {/* Search and Add Section */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Bar with Type Selector */}
            <div className="flex-1 flex items-center gap-3 bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
              {/* Search Type Selector */}
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value as any)}
                className="px-4 py-3 border-r border-gray-300 bg-gray-50 text-gray-700 font-medium text-sm focus:outline-none cursor-pointer hover:bg-gray-100 transition-colors"
              >
                <option value="all">🔍 全部</option>
                <option value="content">📝 内容</option>
                <option value="author">✍️ 作者</option>
                <option value="tags">🏷️ 标签</option>
                <option value="user">👤 用户</option>
              </select>
              
              {/* Search Input */}
              <input
                type="text"
                placeholder={
                  searchType === 'content' ? '输入关键词搜索金句内容...' :
                  searchType === 'author' ? '输入作者名称...' :
                  searchType === 'tags' ? '输入标签名称...' :
                  searchType === 'user' ? '输入用户名...' :
                  '输入关键词搜索...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-3 border-0 focus:outline-none text-gray-700 placeholder-gray-400"
              />
              
              {/* Clear Button */}
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-3 text-gray-400 hover:text-gray-600 transition-colors"
                  title="清空搜索"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            
            {/* Add Button */}
            {user && (
              <button
                onClick={() => setShowModal(true)}
                className="btn-primary whitespace-nowrap px-6"
              >
                <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                添加金句
              </button>
            )}
          </div>
          
          {/* Search Result Info */}
          {!loading && searchQuery && (
            <div className="mt-3 text-sm text-gray-600">
              <span className="inline-flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                找到 <span className="font-semibold text-blue-600">{quotes.length}</span> 条结果
                <span className="text-gray-400"> · 分类: {
                  searchType === 'all' ? '全部' :
                  searchType === 'content' ? '内容' :
                  searchType === 'author' ? '作者' :
                  searchType === 'tags' ? '标签' : '用户'
                }</span>
              </span>
            </div>
          )}
        </div>

        {/* Quotes Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">加载中...</p>
          </div>
        ) : quotes.length === 0 ? (
          <div className="text-center py-20">
            {searchQuery ? (
              <div>
                <p className="text-gray-500 text-lg mb-2">没有找到相关金句</p>
                <p className="text-gray-400 text-sm">尝试使用其他关键词搜索</p>
              </div>
            ) : (
              <p className="text-gray-500 text-lg">还没有金句，快来添加第一个吧！</p>
            )}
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
                    quote.tags.flatMap((qt, idx) => {
                      // 按逗号分割标签名称
                      const tagNames = qt.tag.name.split(/[，,]/).map(name => name.trim()).filter(Boolean);
                      return tagNames.map((name, nameIdx) => (
                        <span key={`${idx}-${nameIdx}`} className="tag">#{name}</span>
                      ));
                    })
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
            <h2 className="text-2xl font-bold mb-6 text-gray-900">添加金句</h2>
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
            <h2 className="text-2xl font-bold mb-6 text-gray-900">编辑金句</h2>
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
