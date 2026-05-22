import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../../components/Navbar';
import Toast from '../../components/Toast';
import { useAuth } from '../../lib/useAuth';

const EMOTION_MAP = {
  very_happy: { label: 'Bahut Khush', emoji: '😄', color: '#34d399' },
  happy: { label: 'Khush', emoji: '😊', color: '#86efac' },
  neutral: { label: 'Normal', emoji: '😐', color: '#94a3b8' },
  sad: { label: 'Udaas', emoji: '😢', color: '#60a5fa' },
  very_sad: { label: 'Bahut Udaas', emoji: '😭', color: '#818cf8' },
  anxious: { label: 'Anxious', emoji: '😰', color: '#fbbf24' },
  angry: { label: 'Gussa', emoji: '😠', color: '#f87171' },
  stressed: { label: 'Stressed', emoji: '😤', color: '#fb923c' },
  calm: { label: 'Shant', emoji: '😌', color: '#22d3ee' },
  excited: { label: 'Excited', emoji: '🤩', color: '#e879f9' },
};

export default function Dashboard() {
  const { user, token, loading, logout, authFetch } = useAuth();
  const router = useRouter();
  const [moodData, setMoodData] = useState(null);
  const [recentMoods, setRecentMoods] = useState([]);
  const [toast, setToast] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !token) router.push('/');
  }, [loading, token]);

  const fetchMoodData = useCallback(async () => {
    if (!token) return;
    try {
      const res = await authFetch('/api/mood?limit=7');
      const data = await res.json();
      if (data.success) {
        setMoodData(data.stats);
        setRecentMoods(data.moods);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDataLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchMoodData(); }, [fetchMoodData]);

  const showToast = (msg, type = 'success') => setToast({ message: msg, type });

  if (loading || !user) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }}></div>
    </div>;
  }

  const avgScore = moodData?.avgScore7Days || 0;
  const getMoodLabel = (score) => {
    if (score >= 8) return { label: 'Bohot acha', color: '#34d399' };
    if (score >= 6) return { label: 'Theek hai', color: '#86efac' };
    if (score >= 4) return { label: 'Average', color: '#fbbf24' };
    return { label: 'Thoda low', color: '#f87171' };
  };
  const avgLabel = getMoodLabel(parseFloat(avgScore));

  return (
    <>
      <Head><title>Dashboard - MindEase</title></Head>
      <Navbar user={user} onLogout={logout} />

      <div className="page-wrapper">
        {/* Welcome header */}
        <div className="animate-fadeInUp" style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', marginBottom: 8 }}>
                Namaste, {user.name}! 🙏
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
                {new Date().toLocaleDateString('hi-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <button className="btn-primary" onClick={() => router.push('/dashboard/mood')}>
              + Mood Log Karo
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid-4" style={{ marginBottom: 28 }}>
          {[
            {
              icon: '📊', title: '7-Day Average',
              value: avgScore || '—',
              sub: avgScore ? avgLabel.label : 'Abhi tak koi entry nahi',
              color: avgLabel.color
            },
            {
              icon: '📝', title: 'Total Entries',
              value: moodData?.totalEntries || 0,
              sub: 'Mood logs',
              color: 'var(--accent-2)'
            },
            {
              icon: '🗓️', title: 'Is Hafte',
              value: moodData?.last7DaysCount || 0,
              sub: 'entries is week',
              color: 'var(--teal)'
            },
            {
              icon: '🔥', title: 'Streak',
              value: recentMoods.length > 0 ? `${Math.min(recentMoods.length, 7)}d` : '0d',
              sub: 'Active streak',
              color: 'var(--orange)'
            }
          ].map((stat, i) => (
            <div key={i} className="card animate-fadeInUp" style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{stat.icon}</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: stat.color, fontFamily: 'Syne, sans-serif', lineHeight: 1 }}>
                {dataLoading ? '—' : stat.value}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6 }}>{stat.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid-2">
          {/* Recent Moods */}
          <div className="card animate-fadeInUp" style={{ animationDelay: '0.3s', opacity: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 17 }}>Recent Mood Logs</h3>
              <button className="btn-ghost" onClick={() => router.push('/dashboard/history')}
                style={{ fontSize: 12, padding: '6px 12px' }}>Sab dekho →</button>
            </div>

            {dataLoading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                <div className="spinner" style={{ margin: '0 auto 12px' }}></div>
                Loading...
              </div>
            ) : recentMoods.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📝</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Abhi koi mood log nahi hai</p>
                <button className="btn-primary" onClick={() => router.push('/dashboard/mood')}
                  style={{ marginTop: 16, fontSize: 13, padding: '10px 20px' }}>
                  Pehla Mood Log Karo
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {recentMoods.slice(0, 5).map((mood, i) => {
                  const em = EMOTION_MAP[mood.emotion] || { label: mood.emotion, emoji: '😐', color: '#94a3b8' };
                  return (
                    <div key={mood._id} style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: '14px 16px',
                      background: 'var(--bg-input)', borderRadius: 12,
                      border: '1px solid var(--border)',
                      transition: 'all 0.2s ease',
                    }}>
                      <span style={{ fontSize: 28 }}>{em.emoji}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: em.color }}>{em.label}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {new Date(mood.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </div>
                        {mood.notes && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{mood.notes}</div>}
                      </div>
                      <div style={{
                        minWidth: 44, height: 44, borderRadius: '50%',
                        background: `${em.color}20`,
                        border: `2px solid ${em.color}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 16, fontWeight: 800, color: em.color,
                        fontFamily: 'Syne, sans-serif'
                      }}>
                        {mood.score}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Actions + Mood Bar Chart */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card animate-fadeInUp" style={{ animationDelay: '0.4s', opacity: 0 }}>
              <h3 style={{ fontSize: 17, marginBottom: 16 }}>Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { icon: '😊', label: 'Mood Log Karo', sub: 'Apna aaj ka mood record karo', path: '/dashboard/mood', color: '#34d399' },
                  { icon: '💬', label: 'AI se Baat Karo', sub: 'MindEase se Hinglish mein chat', path: '/dashboard/chat', color: '#6378ff' },
                  { icon: '📊', label: 'History Dekho', sub: 'Apni mood journey track karo', path: '/dashboard/history', color: '#22d3ee' },
                ].map(action => (
                  <button key={action.path} onClick={() => router.push(action.path)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: '14px 16px', borderRadius: 12, textAlign: 'left',
                      background: 'var(--bg-input)', border: '1px solid var(--border)',
                      cursor: 'pointer', transition: 'all 0.2s ease', width: '100%',
                    }}
                    onMouseOver={e => e.currentTarget.style.borderColor = action.color}
                    onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <span style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: `${action.color}15`, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: 22, flexShrink: 0
                    }}>{action.icon}</span>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{action.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{action.sub}</div>
                    </div>
                    <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: 18 }}>→</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Last AI Insight */}
            {recentMoods[0]?.aiInsight && (
              <div className="card animate-fadeInUp" style={{
                animationDelay: '0.5s', opacity: 0,
                background: 'linear-gradient(135deg, rgba(99,120,255,0.1) 0%, rgba(167,139,250,0.05) 100%)',
                border: '1px solid rgba(99,120,255,0.3)'
              }}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'center' }}>
                  <span style={{ fontSize: 20 }}>🤖</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-2)' }}>MindEase AI Insight</span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {recentMoods[0].aiInsight}
                </p>
              </div>
            )}

            {/* Helpline */}
            <div className="card animate-fadeInUp" style={{
              animationDelay: '0.5s', opacity: 0,
              background: 'rgba(248,113,113,0.05)',
              border: '1px solid rgba(248,113,113,0.2)'
            }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--red)', marginBottom: 8 }}>
                🆘 Zaroorat ho toh help lein
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                <div>📞 iCall: <strong style={{ color: 'var(--text-primary)' }}>9152987821</strong></div>
                <div>📞 Vandrevala: <strong style={{ color: 'var(--text-primary)' }}>1860-2662-345</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}
