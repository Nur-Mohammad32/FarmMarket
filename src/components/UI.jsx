import { X, CheckCircle2, Info, AlertTriangle, ChevronRight } from 'lucide-react';
import { useApp } from '../context';

export function Button({ children, variant = 'primary', size = '', icon: Icon, className = '', ...props }) {
  return (
    <button className={`btn btn-${variant} ${size ? `btn-${size}` : ''} ${className}`} {...props}>
      {Icon && <Icon size={size === 'sm' ? 15 : 17} strokeWidth={2} />}
      {children}
    </button>
  );
}

export function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  return <span className={`badge badge-${tone} ${className}`}>{dot && <span className="badge-dot" />}{children}</span>;
}

export function Card({ children, className = '', padded = true, ...props }) {
  return <section className={`card ${padded ? 'card-padded' : ''} ${className}`} {...props}>{children}</section>;
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, footer, size = '' }) {
  const { language = 'en' } = useApp() || {};
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`modal ${size ? `modal-${size}` : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <button className="icon-btn" onClick={onClose} aria-label={language === 'bn' ? 'ডায়ালগ বন্ধ করুন' : 'Close dialog'}><X size={20} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, hint, children, required }) {
  return <label className="field"><span className="field-label">{label}{required && <b> *</b>}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export function Input(props) { return <input className="input" {...props} />; }
export function Select(props) { return <select className="input" {...props} />; }
export function Textarea(props) { return <textarea className="input textarea" {...props} />; }

export function Notice({ children, tone = 'info', title, icon: CustomIcon }) {
  const Icon = CustomIcon || (tone === 'warning' ? AlertTriangle : tone === 'success' ? CheckCircle2 : Info);
  return <div className={`notice notice-${tone}`}><Icon size={18} /><div>{title && <strong>{title}</strong>}<p>{children}</p></div></div>;
}

export function Empty({ icon = '🌱', title, children, action }) {
  return <div className="empty"><span>{icon}</span><h3>{title}</h3><p>{children}</p>{action}</div>;
}

export function StatCard({ icon: Icon, label, value, note, tone = 'green', onClick }) {
  return (
    <button className={`stat-card ${onClick ? 'clickable' : ''}`} onClick={onClick} disabled={!onClick}>
      <div className={`stat-icon stat-${tone}`}>{Icon && <Icon size={20} />}</div>
      <div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div>
      {onClick && <ChevronRight className="stat-arrow" size={17} />}
    </button>
  );
}

export function SectionTitle({ title, subtitle, action }) {
  return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

export function Avatar({ children, size = 38 }) {
  return <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.34 }}>{children}</div>;
}

export function Progress({ value, max = 100, tone = 'green' }) {
  return <div className="progress"><span className={`progress-${tone}`} style={{ width: `${Math.min(100, Math.max(0, value / max * 100))}%` }} /></div>;
}

export function Skeleton({ language = 'en' }) {
  return <div className="loading-screen" lang={language}><div className="loading-logo">F</div><div className="spinner" /><h2>{language === 'bn' ? 'আপনার খামার ড্যাশবোর্ড প্রস্তুত হচ্ছে…' : 'Preparing your farm dashboard…'}</h2><p>{language === 'bn' ? 'দাম, অফার ও পরিকল্পনা একসঙ্গে দেখানো হচ্ছে।' : 'Bringing prices, offers and plans together.'}</p></div>;
}