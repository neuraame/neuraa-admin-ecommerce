import React, { useRef, useState } from 'react';
import { API_BASE_URL } from '../config';
import type { Banner } from '../types';

interface BannerSlotProps {
  slot: 1 | 2 | 3;
  banner: Banner | null;
  onUpdate: () => void;
}

export default function BannerSlot({ slot, banner, onUpdate }: BannerSlotProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Local state for headings
  const [heading1, setHeading1] = useState(banner?.heading1 || '');
  const [heading2, setHeading2] = useState(banner?.heading2 || '');
  const [heading3, setHeading3] = useState(banner?.heading3 || '');

  // Update local state when banner prop changes
  React.useEffect(() => {
    if (banner) {
      setHeading1(banner.heading1 || '');
      setHeading2(banner.heading2 || '');
      setHeading3(banner.heading3 || '');
    }
  }, [banner]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }

    setError(null);
    setLoading(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const imageUrl = reader.result as string;
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/banners/${slot}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl, heading1, heading2, heading3 }),
        });
        if (!res.ok) throw new Error('Failed to upload');
        onUpdate();
      } catch {
        setError('Upload failed. Please try again.');
      } finally {
        setLoading(false);
        // Reset input so same file can be re-selected
        if (fileRef.current) fileRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = async () => {
    if (!banner) return;
    if (!window.confirm(`Remove banner from slot ${slot}?`)) return;

    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/banners/${slot}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to remove');
      onUpdate();
    } catch {
      setError('Remove failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveText = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/banners/${slot}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heading1, heading2, heading3 }),
      });
      if (!res.ok) throw new Error('Failed to save text');
      onUpdate();
    } catch {
      setError('Failed to save text. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`banner-slot ${loading ? 'banner-slot--loading' : ''}`}>
      <div className="banner-slot__header">
        <span className="banner-slot__label">Banner {slot}</span>
        {banner ? (
          <span className="banner-slot__status banner-slot__status--live">● Live</span>
        ) : (
          <span className="banner-slot__status banner-slot__status--empty">○ Empty</span>
        )}
      </div>

      <div className="banner-slot__preview">
        {banner && banner.imageUrl ? (
          <img src={banner.imageUrl} alt={`Banner slot ${slot}`} className="banner-slot__img" />
        ) : (
          <div className="banner-slot__placeholder">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <p>No image uploaded</p>
          </div>
        )}
        {loading && (
          <div className="banner-slot__overlay">
            <div className="spinner" />
          </div>
        )}
      </div>

      {banner && (
        <p className="banner-slot__meta">
          Updated: {new Date(banner.updatedAt).toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })}
        </p>
      )}

      {error && <p className="banner-slot__error">{error}</p>}

      <div className="banner-slot__form" style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Heading 1 (Tag)</label>
          <input 
            type="text" 
            value={heading1} 
            onChange={(e) => setHeading1(e.target.value)} 
            placeholder="e.g. Free eCommerce Store" 
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Heading 2 (Title)</label>
          <input 
            type="text" 
            value={heading2} 
            onChange={(e) => setHeading2(e.target.value)} 
            placeholder="e.g. Launch Your Online Store Completely Free" 
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Heading 3 (Body)</label>
          <textarea 
            value={heading3} 
            onChange={(e) => setHeading3(e.target.value)} 
            placeholder="e.g. Get a fully functional, beautifully designed eCommerce website at zero cost." 
            rows={3}
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', resize: 'vertical' }}
          />
        </div>
        <button 
          className="btn btn--primary" 
          onClick={handleSaveText} 
          disabled={loading} 
          style={{ marginTop: '0.5rem', alignSelf: 'flex-start' }}
        >
          Save Text
        </button>
      </div>

      <div className="banner-slot__actions" style={{ marginTop: '1rem' }}>
        <button
          className="btn btn--primary"
          onClick={() => fileRef.current?.click()}
          disabled={loading}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          {banner && banner.imageUrl ? 'Replace Image' : 'Upload Image'}
        </button>

        {banner && (
          <button
            className="btn btn--danger"
            onClick={handleRemove}
            disabled={loading}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
            </svg>
            Remove
          </button>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        aria-hidden="true"
      />
    </div>
  );
}
