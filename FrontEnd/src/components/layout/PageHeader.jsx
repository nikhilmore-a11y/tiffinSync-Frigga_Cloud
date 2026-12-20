import './PageHeader.css';

export default function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="page-header">
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      {actions}
    </header>
  );
}
