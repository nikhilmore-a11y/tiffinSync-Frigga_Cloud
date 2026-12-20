import './Spinner.css';

export function Spinner() {
  return <span className="spinner" aria-label="Loading" />;
}

export function LoadingBlock({ label = 'Loading' }) {
  return <div className="loading-block"><Spinner /><span>{label}</span></div>;
}
