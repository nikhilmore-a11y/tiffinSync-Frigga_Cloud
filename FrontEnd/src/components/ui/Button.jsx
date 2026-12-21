import './Button.css';

export default function Button({ children, variant = 'primary', size = 'md', loading = false, ...props }) {
  const { disabled, ...buttonProps } = props;
  return (
    <button className={`button button-${variant} button-${size}`} disabled={loading || disabled} {...buttonProps}>
      {loading ? 'Please wait' : children}
    </button>
  );
}
