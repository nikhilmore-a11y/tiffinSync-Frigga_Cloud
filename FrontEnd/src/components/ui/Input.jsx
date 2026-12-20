import './Input.css';

export default function Input({ label, hint, error, id, ...props }) {
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <input id={id} aria-describedby={hint || error ? `${id}-message` : undefined} {...props} />
      {(hint || error) && <small id={`${id}-message`} className={error ? 'field-error' : ''}>{error || hint}</small>}
    </div>
  );
}
