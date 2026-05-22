import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Toast from '../components/Toast';

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    const token = localStorage.getItem('mindease_token');
    if (token) router.push('/dashboard');
  }, []);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || 'Kuch gadbad ho gayi', 'error');
        return;
      }

      localStorage.setItem('mindease_token', data.token);
      localStorage.setItem('mindease_user', JSON.stringify(data.user));
      showToast(data.message, 'success');
      setTimeout(() => router.push('/dashboard'), 800);

    } catch (err) {
      showToast('Server se connection nahi ho raha', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>MindEase - AI Mental Health Assistant</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Hero Section */}
        <div className="hero-layout">
          {/* Left: branding */}
          <div className="hero-left animate-fadeInUp">
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '6px 16px', borderRadius: 20,
              background: 'rgba(99,120,255,0.1)', border: '1px solid rgba(99,120,255,0.3)',
              marginBottom: 24, fontSize: 13, color: 'var(--accent-2)', fontWeight: 600
            }}>
              ✨ AI-Powered Mental Health Assistant
            </div>

            <h1 style={{ fontSize: 'clamp(32px, 5vw, 54px)', marginBottom: 20, lineHeight: 1.1 }}>
              Apni feelings ko{' '}
              <span style={{
                background: 'var(--gradient-main)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
              }}>
                samjho
              </span>
              <br />aur track karo
            </h1>

            <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 32, maxWidth: 460 }}>
              MindEase aapka ek caring AI dost hai jo Hinglish mein baat karta hai.
              Apna mood track karo, feelings share karo, aur mental wellbeing improve karo. 🌸
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {[
                { icon: '😊', text: 'Mood Tracking' },
                { icon: '💬', text: 'AI Chat (Hinglish)' },
                { icon: '📊', text: 'History & Insights' },
              ].map(f => (
                <div key={f.text} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 16px', borderRadius: 10,
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  fontSize: 14, color: 'var(--text-secondary)'
                }}>
                  {f.icon} {f.text}
                </div>
              ))}
            </div>
          </div>

          {/* Right: auth form */}
          <div className="card hero-form animate-fadeInUp" style={{ animationDelay: '0.15s', opacity: 0 }}>
            {/* Tab switcher */}
            <div style={{
              display: 'flex', background: 'var(--bg-input)',
              borderRadius: 10, padding: 4, marginBottom: 28
            }}>
              {['login', 'register'].map(m => (
                <button key={m} onClick={() => setMode(m)} style={{
                  flex: 1, padding: '10px',
                  borderRadius: 8, fontSize: 14, fontWeight: 600,
                  background: mode === m ? 'var(--gradient-main)' : 'transparent',
                  color: mode === m ? 'white' : 'var(--text-muted)',
                  border: 'none', transition: 'all 0.2s ease'
                }}>
                  {m === 'login' ? '🔑 Login' : '✨ Register'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {mode === 'register' && (
                <div>
                  <label style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6, display: 'block', fontWeight: 500 }}>
                    Aapka Naam
                  </label>
                  <input
                    className="input-field"
                    type="text"
                    placeholder="Jaise: Rahul Kumar"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
              )}

              <div>
                <label style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6, display: 'block', fontWeight: 500 }}>
                  Email Address
                </label>
                <input
                  className="input-field"
                  type="email"
                  placeholder="aapka@email.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6, display: 'block', fontWeight: 500 }}>
                  Password
                </label>
                <input
                  className="input-field"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={6}
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}
                style={{ width: '100%', justifyContent: 'center', marginTop: 8, padding: '14px' }}>
                {loading ? <><span className="spinner"></span> Wait karo...</> :
                  mode === 'login' ? '🚀 Login Karo' : '✨ Account Banao'}
              </button>

              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
                {mode === 'login' ? 'New hain? ' : 'Already account hai? '}
                <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-2)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                  {mode === 'login' ? 'Register karo' : 'Login karo'}
                </button>
              </p>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          textAlign: 'center', padding: '20px 16px',
          borderTop: '1px solid var(--border)',
          fontSize: 13, color: 'var(--text-muted)'
        }}>
          🧠 MindEase — Mental wellbeing ka saathi | Helpline: iCall 9152987821
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <style jsx>{`
        .hero-layout {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          gap: 60px;
          flex-wrap: wrap;
        }
        .hero-left {
          max-width: 500px;
          flex: 1 1 300px;
        }
        .hero-form {
          width: 100%;
          max-width: 420px;
          flex: 1 1 320px;
        }
        @media (max-width: 768px) {
          .hero-layout {
            padding: 32px 16px;
            gap: 32px;
          }
          .hero-left {
            flex: 1 1 100%;
            text-align: center;
          }
          .hero-left > div:first-child {
            margin: 0 auto 24px;
          }
          .hero-left > div:last-child {
            justify-content: center;
          }
          .hero-form {
            flex: 1 1 100%;
            max-width: 100%;
          }
        }
      `}</style>
    </>
  );
}
