import './Card.css';

export default function Card({ children, header, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {header && <div className="card-header">{header}</div>}
      {children}
    </section>
  );
}
