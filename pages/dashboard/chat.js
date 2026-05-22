import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../../components/Navbar';
import Toast from '../../components/Toast';
import { useAuth } from '../../lib/useAuth';

const SUGGESTIONS = [
  "Aaj main bahut stressed feel kar raha/rahi hoon 😰",
  "Anxiety handle kaise karein? Help karo",
  "Mujhe neend nahi aa rahi kuch dinon se",
  "Main bahut anxious hoon exam ke baare mein",
  "Aaj ka din bohot bura tha",
  "Meditation tips do Hinglish mein",
  "Main overthinking bahut karta/karti hoon",
  "Mood better karne ke tips chahiye",
];

export default function ChatPage() {
  const { user, token, loading, logout, authFetch } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [chatId, setChatId] = useState(null);
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!loading && !token) router.push('/');
  }, [loading, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchChatHistory = useCallback(async () => {
    if (!token) return;
    try {
      const res = await authFetch('/api/chat');
      const data = await res.json();
      if (data.success) setChatHistory(data.chats);
    } catch (e) {}
  }, [token]);

  useEffect(() => { fetchChatHistory(); }, [fetchChatHistory]);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: `Namaste! Main MindEase hoon, tumhara AI mental health dost 🧠✨\n\nMain sirf mental health, mood, aur wellbeing ke baare mein baat karta hoon — Hinglish mein! 😊\n\nKaisi chal rahi hai life? Kuch share karna hai? Bata do, main sun raha hoon! 💙`,
        timestamp: new Date()
      }]);
    }
  }, []);

  const sendMessage = async (messageText) => {
    const msg = (messageText || input).trim();
    if (!msg || sending) return;
    setInput('');

    const userMsg = { role: 'user', content: msg, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await authFetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message: msg, chatId })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);
      setChatId(data.chatId);
      setMessages(prev => [...prev, {
        role: 'assistant', content: data.response, timestamp: new Date()
      }]);
      fetchChatHistory();
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Oops! Kuch gadbad ho gayi 😅 Error: ${e.message}. Thodi der baad try karo.`,
        timestamp: new Date()
      }]);
      setToast({ message: e.message, type: 'error' });
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const startNewChat = () => {
    setChatId(null);
    setMessages([{
      role: 'assistant',
      content: `Naya chat shuru! 🌟 Main phir se yahan hoon. Kya baat hai? 😊`,
      timestamp: new Date()
    }]);
    setSidebarOpen(false);
  };

  const loadChat = (chat) => {
    setChatId(chat._id);
    setMessages(chat.messages.map(m => ({ ...m, timestamp: new Date(m.timestamp) })));
    setSidebarOpen(false);
  };

  if (loading || !user) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }}></div></div>;

  return (
    <>
      <Head><title>AI Chat - MindEase</title></Head>
      <Navbar user={user} onLogout={logout} />

      <div style={{
        height: 'calc(100vh - 64px)', display: 'flex', overflow: 'hidden',
        maxWidth: 1200, margin: '0 auto', width: '100%'
      }}>
        {/* Sidebar */}
        <div style={{
          width: sidebarOpen ? 260 : 0,
          minWidth: sidebarOpen ? 260 : 0,
          background: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border)',
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          display: 'flex', flexDirection: 'column'
        }}>
          <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)' }}>
            <button className="btn-primary" onClick={startNewChat} style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
              + Naya Chat
            </button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 8px' }}>
            {chatHistory.map(chat => (
              <button key={chat._id} onClick={() => loadChat(chat)}
                style={{
                  width: '100%', textAlign: 'left', padding: '10px 12px',
                  borderRadius: 10, marginBottom: 6,
                  background: chat._id === chatId ? 'var(--accent-glow)' : 'transparent',
                  border: `1px solid ${chat._id === chatId ? 'rgba(99,120,255,0.3)' : 'transparent'}`,
                  cursor: 'pointer', transition: 'all 0.2s ease'
                }}
                onMouseOver={e => { if (chat._id !== chatId) e.currentTarget.style.background = 'var(--bg-card)'; }}
                onMouseOut={e => { if (chat._id !== chatId) e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  💬 {chat.title}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  {new Date(chat.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Chat */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Chat header */}
          <div style={{
            padding: '14px 20px', borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', gap: 12,
            background: 'rgba(8,11,18,0.8)', backdropFilter: 'blur(10px)'
          }}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: 20, cursor: 'pointer', padding: 4 }}>
              {sidebarOpen ? '✕' : '☰'}
            </button>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'var(--gradient-main)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
            }}>🧠</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>MindEase AI</div>
              <div style={{ fontSize: 12, color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }}></span>
                Online · Hinglish mein baat karta hoon
              </div>
            </div>
            <button className="btn-ghost" onClick={startNewChat}
              style={{ marginLeft: 'auto', fontSize: 12, padding: '6px 14px' }}>
              + Naya Chat
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display: 'flex', gap: 12,
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                animation: 'fadeInUp 0.3s ease'
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: msg.role === 'assistant' ? 'var(--gradient-main)' : 'var(--bg-card)',
                  border: msg.role === 'user' ? '1px solid var(--border)' : 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: msg.role === 'assistant' ? 18 : 14, fontWeight: 700, color: 'white'
                }}>
                  {msg.role === 'assistant' ? '🧠' : user.name?.[0]?.toUpperCase()}
                </div>
                <div style={{
                  maxWidth: '70%',
                  background: msg.role === 'user'
                    ? 'linear-gradient(135deg, #6378ff, #a78bfa)'
                    : 'var(--bg-card)',
                  border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                  borderRadius: msg.role === 'user' ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
                  padding: '14px 18px',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.3)'
                }}>
                  <p style={{
                    fontSize: 14, lineHeight: 1.7, color: 'var(--text-primary)',
                    whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0
                  }}>{msg.content}</p>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 6, textAlign: 'right' }}>
                    {msg.timestamp && new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}

            {sending && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🧠</div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '4px 18px 18px 18px', padding: '16px 20px' }}>
                  <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{
                        width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)',
                        animation: 'pulse 1.2s ease infinite', animationDelay: `${i * 0.2}s`
                      }} />
                    ))}
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 4 }}>Soch raha hoon...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions (only initially) */}
          {messages.length <= 1 && (
            <div style={{ padding: '0 16px 12px', display: 'flex', gap: 8, flexWrap: 'nowrap', overflowX: 'auto' }}>
              {SUGGESTIONS.slice(0, 4).map(s => (
                <button key={s} onClick={() => sendMessage(s)}
                  style={{
                    flexShrink: 0, padding: '8px 14px', borderRadius: 20,
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer',
                    whiteSpace: 'nowrap', transition: 'all 0.2s ease'
                  }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent-2)'; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{
            padding: '12px 16px', borderTop: '1px solid var(--border)',
            display: 'flex', gap: 10, alignItems: 'flex-end',
            background: 'rgba(8,11,18,0.8)', backdropFilter: 'blur(10px)'
          }}>
            <textarea
              ref={inputRef}
              className="input-field"
              rows={1}
              placeholder="Apni feeling share karo... (Hinglish mein)"
              value={input}
              onChange={e => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              style={{ resize: 'none', flex: 1, paddingTop: 12, paddingBottom: 12, maxHeight: 120 }}
            />
            <button onClick={() => sendMessage()} disabled={!input.trim() || sending}
              style={{
                width: 48, height: 48, borderRadius: 12,
                background: input.trim() && !sending ? 'var(--gradient-main)' : 'var(--bg-input)',
                border: '1px solid var(--border)',
                color: input.trim() && !sending ? 'white' : 'var(--text-muted)',
                fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s ease', flexShrink: 0
              }}>
              {sending ? <div className="spinner" style={{ width: 18, height: 18 }} /> : '↑'}
            </button>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <style>{`
        @keyframes pulse { 0%,100%{transform:scale(0.8);opacity:0.5} 50%{transform:scale(1.2);opacity:1} }
      `}</style>
    </>
  );
}
