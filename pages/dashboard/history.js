import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../../components/Navbar';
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

export default function History() {
  const { user, token, loading, logout, authFetch } = useAuth();
  const router = useRouter();
  const [moods, setMoods] = useState([]);
  const [stats, setStats] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 10;

  useEffect(() => {
    if (!loading && !token) router.push('/');
  }, [loading, token]);

  const fetchData = useCallback(async () => {
    if (!token) return;
    setDataLoading(true);
    try {
      const res = await authFetch(`/api/mood?limit=${LIMIT}&page=${page}`);
      const data = await res.json();
      if (data.success) {
        setMoods(data.moods);
        setStats(data.stats);
        setTotal(data.total);
      }
    } catch (e) { console.error(e); }
    finally { setDataLoading(false); }
  }, [token, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Build mini bar chart data
  const chartData = [...moods].reverse().slice(-14);

  const getScoreColor = (s) => {
    if (s >= 8) return '#34d399';
    if (s >= 6) return '#86efac';
    if (s >= 4) return '#fbbf24';
    return '#f87171';
  };

  if (loading || !user) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }}></div></div>;

  return (
    <>
      <Head><title>History - MindEase</title></Head>
      <Navbar user={user} onLogout={logout} />

      <div className="page-wrapper">
        <div className="animate-fadeInUp" style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 'clamp(22px, 4vw, 32px)', marginBottom: 8 }}>Mood History 📊</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            Tumhara poora mood journey ek jagah 🌟
          </p>
        </div>

        {/* Stats overview */}
        {stats && (
          <div className="grid-3" style={{ marginBottom: 28 }}>
            {[
              { icon: '📈', label: '7-Day Avg', value: stats.avgScore7Days || '—', color: getScoreColor(parseFloat(stats.avgScore7Days)) },
              { icon: '📝', label: 'Total Entries', value: stats.totalEntries, color: 'var(--accent-2)' },
              { icon: '🗓️', label: 'Is Hafte', value: stats.last7DaysCount, color: 'var(--teal)' },
            ].map((s, i) => (
              <div key={i} className="card animate-fadeInUp" style={{ animationDelay: `${i * 0.1}s`, opacity: 0, textAlign: 'center', padding: '24px 20px' }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>{s.icon}</div>
                <div style={{ fontSize: 36, fontWeight: 900, color: s.color, fontFamily: 'Syne, sans-serif', lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Mini Chart */}
        {chartData.length > 1 && (
          <div className="card animate-fadeInUp" style={{ marginBottom: 28, animationDelay: '0.3s', opacity: 0 }}>
            <h3 style={{ fontSize: 16, marginBottom: 20 }}>Mood Trend 📈</h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 100, padding: '0 4px' }}>
              {chartData.map((mood, i) => {
                const em = EMOTION_MAP[mood.emotion] || { color: '#94a3b8' };
                const height = (mood.score / 10) * 100;
                return (
                  <div key={i} title={`${mood.score}/10 - ${new Date(mood.createdAt).toLocaleDateString('en-IN')}`}
                    style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{ fontSize: 9, color: 'var(--text-muted)', textAlign: 'center' }}>{mood.score}</div>
                    <div style={{
                      width: '100%', height: `${height}%`, minHeight: 4,
                      background: em.color, borderRadius: '3px 3px 2px 2px',
                      opacity: 0.85, transition: 'all 0.3s ease',
                      boxShadow: `0 0 8px ${em.color}40`
                    }} />
                    <div style={{ fontSize: 8, color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.2 }}>
                      {new Date(mood.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mood list */}
        <div className="card animate-fadeInUp" style={{ animationDelay: '0.4s', opacity: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 17 }}>Sab Entries ({total})</h3>
            <button className="btn-primary" onClick={() => router.push('/dashboard/mood')}
              style={{ fontSize: 12, padding: '8px 16px' }}>
              + Naya Log
            </button>
          </div>

          {dataLoading ? (
            <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
              <div className="spinner" style={{ margin: '0 auto 12px' }}></div>
              Load ho raha hai...
            </div>
          ) : moods.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 48 }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🌱</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 8 }}>Abhi koi entry nahi hai</p>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>Apna pehla mood log karo aur journey shuru karo!</p>
              <button className="btn-primary" onClick={() => router.push('/dashboard/mood')}>
                Mood Log Karo
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {moods.map((mood, i) => {
                const em = EMOTION_MAP[mood.emotion] || { label: mood.emotion, emoji: '😐', color: '#94a3b8' };
                return (
                  <div key={mood._id} style={{
                    padding: '16px 20px', borderRadius: 14,
                    background: 'var(--bg-input)', border: '1px solid var(--border)',
                    transition: 'all 0.2s ease',
                    animation: `fadeInUp 0.3s ease ${i * 0.04}s both`
                  }}
                    onMouseOver={e => { e.currentTarget.style.borderColor = em.color + '60'; e.currentTarget.style.background = `${em.color}08`; }}
                    onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-input)'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                      <span style={{ fontSize: 36, lineHeight: 1, flexShrink: 0 }}>{em.emoji}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                          <span style={{ fontSize: 15, fontWeight: 700, color: em.color }}>{em.label}</span>
                          <span style={{
                            padding: '3px 10px', borderRadius: 20,
                            background: `${getScoreColor(mood.score)}15`,
                            border: `1px solid ${getScoreColor(mood.score)}40`,
                            fontSize: 12, fontWeight: 700, color: getScoreColor(mood.score)
                          }}>{mood.score}/10</span>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {new Date(mood.createdAt).toLocaleDateString('en-IN', {
                              weekday: 'short', day: 'numeric', month: 'long',
                              hour: '2-digit', minute: '2-digit'
                            })}
                          </span>
                        </div>

                        {mood.notes && (
                          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
                            "{mood.notes}"
                          </p>
                        )}

                        {mood.activities?.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                            {mood.activities.map(act => (
                              <span key={act} style={{
                                padding: '3px 10px', borderRadius: 20, fontSize: 11,
                                background: 'var(--bg-card)', border: '1px solid var(--border)',
                                color: 'var(--text-muted)'
                              }}>{act}</span>
                            ))}
                          </div>
                        )}

                        {mood.aiInsight && (
                          <div style={{
                            marginTop: 10, padding: '10px 14px',
                            background: 'rgba(99,120,255,0.06)',
                            border: '1px solid rgba(99,120,255,0.2)',
                            borderRadius: 10, fontSize: 13,
                            color: 'var(--text-secondary)', lineHeight: 1.6
                          }}>
                            🤖 {mood.aiInsight}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {total > LIMIT && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 28, alignItems: 'center' }}>
              <button className="btn-ghost" onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1} style={{ fontSize: 13, padding: '8px 18px' }}>
                ← Pehle
              </button>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Page {page} / {Math.ceil(total / LIMIT)}
              </span>
              <button className="btn-ghost" onClick={() => setPage(p => p + 1)}
                disabled={page >= Math.ceil(total / LIMIT)} style={{ fontSize: 13, padding: '8px 18px' }}>
                Aage →
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
