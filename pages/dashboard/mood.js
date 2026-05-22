import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../../components/Navbar';
import Toast from '../../components/Toast';
import { useAuth } from '../../lib/useAuth';

const EMOTIONS = [
  { id: 'very_happy', label: 'Bahut Khush', emoji: '😄', color: '#34d399' },
  { id: 'happy', label: 'Khush', emoji: '😊', color: '#86efac' },
  { id: 'excited', label: 'Excited', emoji: '🤩', color: '#e879f9' },
  { id: 'calm', label: 'Shant', emoji: '😌', color: '#22d3ee' },
  { id: 'neutral', label: 'Normal', emoji: '😐', color: '#94a3b8' },
  { id: 'anxious', label: 'Anxious', emoji: '😰', color: '#fbbf24' },
  { id: 'stressed', label: 'Stressed', emoji: '😤', color: '#fb923c' },
  { id: 'angry', label: 'Gussa', emoji: '😠', color: '#f87171' },
  { id: 'sad', label: 'Udaas', emoji: '😢', color: '#60a5fa' },
  { id: 'very_sad', label: 'Bahut Udaas', emoji: '😭', color: '#818cf8' },
];

const ACTIVITIES = [
  '🏃 Exercise', '📚 Padhai', '🍕 Khana', '😴 Neend', '🎵 Music',
  '👨‍👩‍👧 Family', '👫 Dost', '🎮 Gaming', '🧘 Meditation', '💼 Kaam',
  '🌿 Nature', '📺 TV/Movies', '✍️ Writing', '🎨 Art', '🙏 Pooja'
];

export default function MoodLog() {
  const { user, token, loading, logout, authFetch } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ score: 5, emotion: '', notes: '', activities: [] });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [submitted, setSubmitted] = useState(null);

  useEffect(() => {
    if (!loading && !token) router.push('/');
  }, [loading, token]);

  const showToast = (msg, type = 'success') => setToast({ message: msg, type });

  const toggleActivity = (activity) => {
    setForm(f => ({
      ...f,
      activities: f.activities.includes(activity)
        ? f.activities.filter(a => a !== activity)
        : [...f.activities, activity]
    }));
  };

  const handleSubmit = async () => {
    if (!form.emotion) { showToast('Pehle apna emotion select karo', 'error'); return; }
    setSubmitting(true);
    try {
      const res = await authFetch('/api/mood', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSubmitted(data.mood);
      showToast(data.message);
    } catch (e) {
      showToast(e.message || 'Mood save karne mein error', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getScoreColor = (s) => {
    if (s >= 8) return '#34d399';
    if (s >= 6) return '#86efac';
    if (s >= 4) return '#fbbf24';
    return '#f87171';
  };

  if (loading || !user) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }}></div></div>;

  return (
    <>
      <Head><title>Mood Log - MindEase</title></Head>
      <Navbar user={user} onLogout={logout} />

      <div className="page-wrapper" style={{ maxWidth: 700 }}>
        {submitted ? (
          /* Success state */
          <div className="card animate-fadeInUp" style={{ textAlign: 'center', padding: '48px 32px' }}>
            <div style={{ fontSize: 72, marginBottom: 16 }}>🎉</div>
            <h2 style={{ fontSize: 28, marginBottom: 12 }}>Mood Save Ho Gaya!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: 15 }}>
              Score: <strong style={{ color: getScoreColor(submitted.score) }}>{submitted.score}/10</strong> · {EMOTIONS.find(e => e.id === submitted.emotion)?.emoji} {EMOTIONS.find(e => e.id === submitted.emotion)?.label}
            </p>

            {submitted.aiInsight && (
              <div style={{
                background: 'rgba(99,120,255,0.08)', border: '1px solid rgba(99,120,255,0.25)',
                borderRadius: 12, padding: '20px', marginBottom: 28, textAlign: 'left'
              }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-2)', marginBottom: 10 }}>🤖 MindEase ka Insight</div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{submitted.aiInsight}</p>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn-primary" onClick={() => { setSubmitted(null); setForm({ score: 5, emotion: '', notes: '', activities: [] }); setStep(1); }}>
                + Aur Log Karo
              </button>
              <button className="btn-ghost" onClick={() => router.push('/dashboard')}>Dashboard</button>
              <button className="btn-ghost" onClick={() => router.push('/dashboard/chat')}>💬 AI se Baat Karo</button>
            </div>
          </div>
        ) : (
          <>
            {/* Progress */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <h1 style={{ fontSize: 26 }}>Aaj ka Mood Kya Hai? 🌟</h1>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Step {step}/3</span>
              </div>
              <div style={{ height: 4, background: 'var(--bg-input)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', background: 'var(--gradient-main)',
                  width: `${(step / 3) * 100}%`, transition: 'width 0.4s ease', borderRadius: 2
                }} />
              </div>
            </div>

            {/* Step 1: Score */}
            {step === 1 && (
              <div className="card animate-fadeInUp">
                <h3 style={{ marginBottom: 8 }}>1 se 10 mein rate karo 🎯</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 28 }}>
                  1 = Bahut bura, 10 = Ekdum mast!
                </p>

                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                  <div style={{
                    fontSize: 80, fontWeight: 900, fontFamily: 'Syne, sans-serif',
                    color: getScoreColor(form.score), lineHeight: 1, marginBottom: 8,
                    textShadow: `0 0 30px ${getScoreColor(form.score)}40`
                  }}>
                    {form.score}
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                    {form.score >= 8 ? '🌟 Ekdum mast!' : form.score >= 6 ? '😊 Theek hai' : form.score >= 4 ? '😐 Average' : '😔 Kuch theek nahi'}
                  </div>
                </div>

                <input
                  type="range" min="1" max="10" value={form.score}
                  onChange={e => setForm({ ...form, score: parseInt(e.target.value) })}
                  style={{
                    width: '100%', height: 8, borderRadius: 4,
                    accentColor: getScoreColor(form.score), cursor: 'pointer'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                  <span>1 - Bahut bura</span><span>10 - Ekdum mast</span>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                  {[1,2,3,4,5,6,7,8,9,10].map(n => (
                    <button key={n} onClick={() => setForm({ ...form, score: n })}
                      style={{
                        width: 42, height: 42, borderRadius: 10, fontSize: 14, fontWeight: 700,
                        background: form.score === n ? getScoreColor(n) : 'var(--bg-input)',
                        color: form.score === n ? 'white' : 'var(--text-muted)',
                        border: `1px solid ${form.score === n ? getScoreColor(n) : 'var(--border)'}`,
                        transition: 'all 0.15s ease'
                      }}>
                      {n}
                    </button>
                  ))}
                </div>

                <button className="btn-primary" onClick={() => setStep(2)} style={{ marginTop: 28, width: '100%', justifyContent: 'center' }}>
                  Aage Jao →
                </button>
              </div>
            )}

            {/* Step 2: Emotion */}
            {step === 2 && (
              <div className="card animate-fadeInUp">
                <h3 style={{ marginBottom: 8 }}>Abhi kaisa feel ho raha hai? 💭</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Jo sabse zyada match kare woh choose karo</p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12, marginBottom: 28 }}>
                  {EMOTIONS.map(em => (
                    <button key={em.id} onClick={() => setForm({ ...form, emotion: em.id })}
                      style={{
                        padding: '16px 12px', borderRadius: 14, textAlign: 'center',
                        background: form.emotion === em.id ? `${em.color}20` : 'var(--bg-input)',
                        border: `2px solid ${form.emotion === em.id ? em.color : 'var(--border)'}`,
                        cursor: 'pointer', transition: 'all 0.2s ease',
                        transform: form.emotion === em.id ? 'scale(1.05)' : 'scale(1)'
                      }}>
                      <div style={{ fontSize: 32, marginBottom: 8 }}>{em.emoji}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: form.emotion === em.id ? em.color : 'var(--text-secondary)' }}>
                        {em.label}
                      </div>
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn-ghost" onClick={() => setStep(1)} style={{ flex: 1, justifyContent: 'center', display: 'flex' }}>← Wapas</button>
                  <button className="btn-primary" onClick={() => { if (!form.emotion) showToast('Emotion choose karo pehle', 'error'); else setStep(3); }}
                    style={{ flex: 2, justifyContent: 'center', display: 'flex' }}>
                    Aage Jao →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Notes & Activities */}
            {step === 3 && (
              <div className="card animate-fadeInUp">
                <h3 style={{ marginBottom: 8 }}>Aur kuch share karna hai? 📝</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Optional hai, lekin help karta hai!</p>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>
                    Notes (optional)
                  </label>
                  <textarea
                    className="input-field"
                    rows={4}
                    placeholder="Aaj kya hua? Kuch bhi likh sakte ho... (optional)"
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                    style={{ resize: 'vertical' }}
                    maxLength={500}
                  />
                  <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {form.notes.length}/500
                  </div>
                </div>

                <div style={{ marginBottom: 28 }}>
                  <label style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, display: 'block' }}>
                    Kya kiya aaj? (multiple select kar sakte ho)
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {ACTIVITIES.map(act => (
                      <button key={act} onClick={() => toggleActivity(act)}
                        style={{
                          padding: '8px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500,
                          background: form.activities.includes(act) ? 'var(--accent-glow)' : 'var(--bg-input)',
                          border: `1px solid ${form.activities.includes(act) ? 'var(--accent)' : 'var(--border)'}`,
                          color: form.activities.includes(act) ? 'var(--accent-2)' : 'var(--text-secondary)',
                          cursor: 'pointer', transition: 'all 0.2s ease'
                        }}>
                        {act}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn-ghost" onClick={() => setStep(2)} style={{ flex: 1, justifyContent: 'center', display: 'flex' }}>← Wapas</button>
                  <button className="btn-primary" onClick={handleSubmit} disabled={submitting}
                    style={{ flex: 2, justifyContent: 'center', display: 'flex' }}>
                    {submitting ? <><span className="spinner"></span> Saving...</> : '✅ Save Karo'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}
