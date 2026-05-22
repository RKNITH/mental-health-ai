import { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast toast-${type}`}>
      <span>{type === 'success' ? '✅' : '❌'}</span>
      <span>{message}</span>
      <button onClick={onClose} style={{
        marginLeft: 'auto', background: 'none', border: 'none',
        color: 'inherit', cursor: 'pointer', fontSize: 16, opacity: 0.7
      }}>×</button>
    </div>
  );
}
