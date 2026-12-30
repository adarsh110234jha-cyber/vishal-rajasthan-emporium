import React from 'react';
import { useStore } from '../context/StoreContext';

export const CamelEmblem = ({ variant = 'red', size = 36, className = '', alt }) => {
  const { siteConfig } = useStore();
  const src =
    variant === 'cream'
      ? siteConfig?.branding?.logoCreamUrl || './images/camel-logo-cream.png'
      : variant === 'wine'
      ? './images/camel-logo-wine.png'
      : siteConfig?.branding?.logoRedUrl || './images/camel-logo-red.png';

  return (
    <img
      src={src}
      alt={alt || `${siteConfig?.store?.fullName || 'Vishal Rajasthan Emporium'} Emblem`}
      className={className}
      style={{ width: size, height: 'auto', objectFit: 'contain' }}
      loading="eager"
    />
  );
};

export const CamelSpinner = ({ label = 'Tailoring your view…' }) => {
  const { siteConfig } = useStore();
  return (
    <div className="camel-spinner-wrap" role="status" aria-live="polite">
      <div className="camel-spinner-ring">
        <img src={siteConfig?.branding?.logoRedUrl || './images/camel-logo-red.png'} alt="Loading" />
      </div>
      {label && <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>{label}</span>}
    </div>
  );
};

export default CamelEmblem;
