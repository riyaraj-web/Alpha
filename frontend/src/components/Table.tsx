'use client';

import React, { useState, useMemo } from 'react';
import styles from './Table.module.css';
import type { Transaction } from '@/types';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: Transaction) => React.ReactNode;
  width?: string;
}

interface TableProps {
  data: Transaction[];
  columns: Column[];
  onRowClick?: (row: Transaction) => void;
  isLoading?: boolean;
  emptyMessage?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: string) => void;
}

export const Table = ({
  data,
  columns,
  onRowClick,
  isLoading,
  emptyMessage = 'No transactions found',
  sortBy,
  sortOrder,
  onSort,
}: TableProps) => {
  const [focusedRowIndex, setFocusedRowIndex] = useState<number>(-1);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (index < data.length - 1) {
          setFocusedRowIndex(index + 1);
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (index > 0) {
          setFocusedRowIndex(index - 1);
        }
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (onRowClick) {
          onRowClick(data[index]);
        }
        break;
    }
  };

  // Auto-focus row when focusedRowIndex changes
  React.useEffect(() => {
    if (focusedRowIndex >= 0) {
      const row = document.querySelector(
        `[data-row-index="${focusedRowIndex}"]`
      ) as HTMLElement;
      row?.focus();
    }
  }, [focusedRowIndex]);

  if (isLoading) {
    return (
      <div className={styles.tableContainer}>
        <table className={styles.table} role="table">
          <thead>
            <tr role="row">
              {columns.map((column) => (
                <th key={column.key} role="columnheader">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} role="row">
                {columns.map((column) => (
                  <td key={column.key} role="cell">
                    <div className={styles.skeleton}></div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={styles.tableContainer}>
        <table className={styles.table} role="table">
          <thead>
            <tr role="row">
              {columns.map((column) => (
                <th
                  key={column.key}
                  role="columnheader"
                  style={{ width: column.width }}
                >
                  {column.sortable && onSort ? (
                    <button
                      className={styles.headerButton}
                      onClick={() => onSort(column.key)}
                    >
                      {column.label}
                      {sortBy === column.key && (
                        <span className={styles.sortIcon}>
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
        </table>
        <div className={styles.emptyState}>
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <circle cx="32" cy="32" r="32" fill="var(--color-neutral-100)" />
            <path
              d="M32 20v24M20 32h24"
              stroke="var(--color-neutral-400)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <p className={styles.emptyMessage}>{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.tableContainer}>
      <table className={styles.table} role="table">
        <thead>
          <tr role="row">
            {columns.map((column) => (
              <th
                key={column.key}
                role="columnheader"
                style={{ width: column.width }}
              >
                {column.sortable && onSort ? (
                  <button
                    className={styles.headerButton}
                    onClick={() => onSort(column.key)}
                    aria-label={`Sort by ${column.label}`}
                  >
                    {column.label}
                    {sortBy === column.key && (
                      <span
                        className={styles.sortIcon}
                        aria-label={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                      >
                        {sortOrder === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                ) : (
                  column.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr
              key={row.id}
              role="row"
              className={onRowClick ? styles.clickableRow : ''}
              onClick={() => onRowClick?.(row)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              tabIndex={onRowClick ? 0 : -1}
              data-row-index={index}
              aria-label={`Transaction ${row.merchant} ${formatCurrency(row.amount)}`}
            >
              {columns.map((column) => {
                const value = row[column.key as keyof Transaction];
                return (
                  <td key={column.key} role="cell">
                    {column.render ? column.render(value, row) : value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
