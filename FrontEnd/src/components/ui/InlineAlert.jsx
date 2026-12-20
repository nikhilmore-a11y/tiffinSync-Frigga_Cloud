import './InlineAlert.css';

export default function InlineAlert({ tone = 'info', children }) {
  return <div className={`inline-alert inline-alert-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>{children}</div>;
}
