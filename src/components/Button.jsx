export default function Button({
  variant = 'primary',
  block = false,
  className = '',
  type = 'button',
  disabled = false,
  onClick,
  children,
  ...rest
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    block ? 'btn-block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}
