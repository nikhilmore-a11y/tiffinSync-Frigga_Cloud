import './Select.css';

export default function Select({ label, id, children, error, ...props }) {
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <select id={id} {...props}>{children}</select>
      {error && <small className="field-error">{error}</small>}
    </div>
  );
}
