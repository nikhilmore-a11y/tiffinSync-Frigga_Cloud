import './AuthLayout.css';

export default function AuthLayout({ children, title }) {
  return (
    <main className="auth-layout">
      <section className="auth-product">
        <strong>TiffinSync</strong>
        <p>Meal planning for college messes and tiffin services.</p>
      </section>
      <section className="auth-form-panel">
        <div className="auth-form-wrap"><h1>{title}</h1>{children}</div>
      </section>
    </main>
  );
}
