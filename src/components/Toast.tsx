'use client';
import { useEffect } from 'react';

export default function Toast({ message, type }: { message: string; type: 'success' | 'error' }) {
  return (
    <div className={`toast ${type} show`}>
      <span className="toast-icon">{type === 'error' ? '⚠️' : '✅'}</span>
      <span>{message}</span>
    </div>
  );
}
