import React from 'react';
import { AppId } from '../types';

export type IconKey = AppId | 'globe' | 'folder' | 'star';

export const WindowsLogo: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="wl1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#60c5ff" />
        <stop offset="100%" stopColor="#0078d4" />
      </linearGradient>
      <linearGradient id="wl2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#3fa9f5" />
        <stop offset="100%" stopColor="#005a9e" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="9.3" height="9.3" rx="1.4" fill="url(#wl1)" />
    <rect x="12.7" y="2" width="9.3" height="9.3" rx="1.4" fill="url(#wl2)" />
    <rect x="2" y="12.7" width="9.3" height="9.3" rx="1.4" fill="url(#wl2)" />
    <rect x="12.7" y="12.7" width="9.3" height="9.3" rx="1.4" fill="#005a9e" />
  </svg>
);

export const AppIcon: React.FC<{ iconKey: IconKey; className?: string }> = ({
  iconKey,
  className = 'w-8 h-8',
}) => {
  switch (iconKey) {
    case 'files':
    case 'folder':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M5 12a4 4 0 0 1 4-4h10.5l4 4.5H39a4 4 0 0 1 4 4V22H5V12z" fill="#e69f00" />
          <rect x="5" y="16" width="38" height="24" rx="4" fill="#fcc63a" />
          <rect x="11" y="29" width="26" height="5" rx="2.5" fill="#1e64a8" />
          <path d="M5 20h38v16a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V20z" fill="#ffd65a" opacity="0.5" />
        </svg>
      );
    case 'camera':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="5" y="12" width="38" height="28" rx="6" fill="#2d3c4e" />
          <path d="M16 12l3-4h10l3 4H16z" fill="#475b72" />
          <circle cx="24" cy="26" r="10" fill="#16212c" />
          <circle cx="24" cy="26" r="7.5" fill="#1c7ed6" />
          <circle cx="24" cy="26" r="4.2" fill="#0b1f33" />
          <circle cx="21.5" cy="23.5" r="1.8" fill="#a5d8ff" />
          <circle cx="36" cy="18" r="2" fill="#69db7c" />
        </svg>
      );
    case 'dialer':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="6" width="36" height="36" rx="10" fill="#16a34a" />
          <path
            d="M17.2 15.6c.7-.7 1.9-.7 2.6 0l2.8 2.8c.7.7.7 1.9 0 2.6l-1.5 1.5a12.5 12.5 0 0 0 4.4 4.4l1.5-1.5c.7-.7 1.9-.7 2.6 0l2.8 2.8c.7.7.7 1.9 0 2.6l-1.8 1.8c-1.4 1.4-3.6 1.7-5.3.6a23.5 23.5 0 0 1-10.1-10.1c-1.1-1.7-.8-3.9.6-5.3l1.4-1.4z"
            fill="#ffffff"
          />
        </svg>
      );
    case 'controlPanel':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="6" width="36" height="36" rx="9" fill="#0284c7" />
          <rect x="12" y="15" width="24" height="3.5" rx="1.75" fill="#bae6fd" />
          <circle cx="19" cy="16.75" r="4.2" fill="#ffffff" />
          <rect x="12" y="23.25" width="24" height="3.5" rx="1.75" fill="#bae6fd" />
          <circle cx="30" cy="25" r="4.2" fill="#ffffff" />
          <rect x="12" y="31.5" width="24" height="3.5" rx="1.75" fill="#bae6fd" />
          <circle cx="22" cy="33.25" r="4.2" fill="#ffffff" />
        </svg>
      );
    case 'settings':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#475569" />
          <path
            d="M24 10l2.8 3.2 4.2-.8 1.4 4.1 4.1 1.4-.8 4.2L39 24l-3.2 2.8.8 4.2-4.1 1.4-1.4 4.1-4.2-.8L24 38l-2.8-3.2-4.2.8-1.4-4.1-4.1-1.4.8-4.2L9 24l3.2-2.8-.8-4.2 4.1-1.4 1.4-4.1 4.2.8L24 10z"
            fill="#cbd5e1"
          />
          <circle cx="24" cy="24" r="6.5" fill="#1e293b" />
          <circle cx="24" cy="24" r="3.5" fill="#38bdf8" />
        </svg>
      );
    case 'games':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="5" y="12" width="38" height="24" rx="11" fill="#4f46e5" />
          <path d="M16 19v10M11 24h10" stroke="#e0e7ff" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="21" r="2.2" fill="#f87171" />
          <circle cx="36" cy="25" r="2.2" fill="#facc15" />
          <circle cx="32" cy="29" r="2.2" fill="#4ade80" />
          <circle cx="28" cy="25" r="2.2" fill="#60a5fa" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="4" y="12" width="40" height="24" rx="5" fill="#334155" />
          <g fill="#e2e8f0">
            <rect x="8" y="17" width="4" height="4" rx="1" />
            <rect x="14" y="17" width="4" height="4" rx="1" />
            <rect x="20" y="17" width="4" height="4" rx="1" />
            <rect x="26" y="17" width="4" height="4" rx="1" />
            <rect x="32" y="17" width="8" height="4" rx="1" />
            <rect x="8" y="23" width="6" height="4" rx="1" />
            <rect x="16" y="23" width="4" height="4" rx="1" />
            <rect x="22" y="23" width="4" height="4" rx="1" />
            <rect x="28" y="23" width="4" height="4" rx="1" />
            <rect x="34" y="23" width="6" height="4" rx="1" />
            <rect x="14" y="29" width="20" height="4" rx="1" fill="#38bdf8" />
          </g>
        </svg>
      );
    case 'music':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="6" width="36" height="36" rx="10" fill="#e11d48" />
          <circle cx="24" cy="24" r="11" fill="#ffe4e6" />
          <polygon points="21,18 31,24 21,30" fill="#e11d48" />
        </svg>
      );
    case 'photos':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="8" width="36" height="32" rx="6" fill="#0ea5e9" />
          <circle cx="17" cy="18" r="4" fill="#fde047" />
          <path d="M6 33l10-10 8 8 6-6 12 11v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-5z" fill="#0369a1" />
          <path d="M6 34l10-10 9 9H6v1z" fill="#0284c7" />
        </svg>
      );
    case 'notes':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="9" y="6" width="30" height="36" rx="4" fill="#38bdf8" />
          <rect x="13" y="13" width="22" height="2.5" rx="1.2" fill="#e0f2fe" />
          <rect x="13" y="20" width="22" height="2.5" rx="1.2" fill="#e0f2fe" />
          <rect x="13" y="27" width="16" height="2.5" rx="1.2" fill="#e0f2fe" />
          <rect x="13" y="34" width="11" height="2.5" rx="1.2" fill="#bae6fd" />
          <rect x="9" y="6" width="30" height="5" rx="2" fill="#0284c7" />
        </svg>
      );
    case 'calculator':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="8" y="4" width="32" height="40" rx="6" fill="#1e293b" />
          <rect x="12" y="9" width="24" height="8" rx="2" fill="#cbd5e1" />
          <g fill="#475569">
            <rect x="12" y="21" width="6" height="5" rx="1.2" />
            <rect x="21" y="21" width="6" height="5" rx="1.2" />
            <rect x="12" y="28" width="6" height="5" rx="1.2" />
            <rect x="21" y="28" width="6" height="5" rx="1.2" />
            <rect x="12" y="35" width="15" height="5" rx="1.2" />
          </g>
          <rect x="30" y="21" width="6" height="19" rx="1.2" fill="#0284c7" />
        </svg>
      );
    case 'deviceService':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="6" width="36" height="36" rx="10" fill="#0f766e" />
          <path
            d="M24 11l11 4.4v8.2c0 6.8-4.7 12.1-11 13.9-6.3-1.8-11-7.1-11-13.9v-8.2L24 11z"
            fill="#14b8a6"
          />
          <path
            d="M15.5 24.5h4.2l2.1-4.8 3.6 9.6 2.3-4.8h4.8"
            fill="none"
            stroke="#f0fdfa"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#2563eb" />
          <ellipse cx="24" cy="24" rx="9" ry="18" fill="none" stroke="#bfdbfe" strokeWidth="2.5" />
          <path d="M6 24h36M9 15h30M9 33h30" stroke="#bfdbfe" strokeWidth="2.2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="6" width="36" height="36" rx="10" fill="#0d9488" />
          <polygon points="24,13 27.6,20.5 35.8,21.6 29.9,27.3 31.3,35.4 24,31.5 16.7,35.4 18.1,27.3 12.2,21.6 20.4,20.5" fill="#ffffff" />
        </svg>
      );
  }
};
