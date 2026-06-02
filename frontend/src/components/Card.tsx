import React from 'react';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  style?: React.CSSProperties;
}

const Card: React.FC<CardProps> = ({ title, children, action, style }) => {
  return (
    <div style={{ ...styles.card, ...style }}>
      {(title || action) && (
        <div style={styles.header}>
          {title && <h3 style={styles.title}>{title}</h3>}
          {action}
        </div>
      )}
      <div style={styles.content}>{children}</div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: 'var(--surface)',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    overflow: 'hidden',
  },
  header: {
    padding: '20px 24px',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: '18px',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  content: {
    padding: '24px',
  },
};

export default Card;