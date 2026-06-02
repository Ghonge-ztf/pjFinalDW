import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  children,
  style,
  ...props
}) => {
  const baseStyle: React.CSSProperties = {
    borderRadius: '8px',
    fontWeight: 600,
    transition: 'all 0.2s',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: 'var(--primary)',
      color: '#FFFFFF',
    },
    secondary: {
      backgroundColor: 'var(--secondary)',
      color: '#333333',
    },
    outline: {
      backgroundColor: 'transparent',
      border: '2px solid var(--primary)',
      color: 'var(--primary)',
    },
  };

  const sizes: Record<string, React.CSSProperties> = {
    small: { padding: '8px 16px', fontSize: '12px' },
    medium: { padding: '10px 20px', fontSize: '14px' },
    large: { padding: '14px 28px', fontSize: '16px' },
  };

  return (
    <button
      style={{
        ...baseStyle,
        ...variants[variant],
        ...sizes[size],
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;