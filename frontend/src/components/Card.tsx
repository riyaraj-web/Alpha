import React from 'react';
import styles from './Card.module.css';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
  hoverable?: boolean;
  onClick?: () => void;
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
}

interface CardFooterProps {
  children: React.ReactNode;
}

export const Card = ({ children, className, noPadding, hoverable, onClick }: CardProps) => {
  return (
    <div
      className={cn(
        styles.card,
        noPadding && styles.noPadding,
        hoverable && styles.hoverable,
        className
      )}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ title, subtitle, action }: CardHeaderProps) => {
  return (
    <div className={styles.header}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 className={styles.title}>{title}</h3>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
    </div>
  );
};

export const CardBody = ({ children, className }: CardBodyProps) => {
  return <div className={cn(styles.body, className)}>{children}</div>;
};

export const CardFooter = ({ children }: CardFooterProps) => {
  return <div className={styles.footer}>{children}</div>;
};
