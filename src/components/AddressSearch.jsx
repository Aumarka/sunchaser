import { useState, useRef, useEffect } from 'react';
import { searchAddress } from '../services/geocoding';
import styles from './AddressSearch.module.css';

export default function AddressSearch({ onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef(null);
  const wrapRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const doSearch = async (q) => {
    if (!q || q.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    setLoading(true);
    setOpen(true);

    try {
      const data = await searchAddress(q);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInput = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => doSearch(val.trim()), 350);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(timeoutRef.current);
      doSearch(query.trim());
    }
  };

  const handleSelect = (result) => {
    setQuery(result.name);
    setOpen(false);
    onSelect(result.lat, result.lng, result.name);
  };

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <input
        type="text"
        className={styles.input}
        value={query}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        placeholder="Search for a place — e.g. Bondi Beach, Paris, Mount Fuji…"
      />
      <button
        className={styles.btn}
        onClick={() => doSearch(query.trim())}
        title="Search"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>
      </button>

      {open && (
        <div className={styles.dropdown}>
          {loading && (
            <div className={styles.spinner}>Searching…</div>
          )}
          {!loading && results.length === 0 && query.length >= 2 && (
            <div className={styles.spinner}>No results found</div>
          )}
          {!loading && results.map((r, i) => (
            <div
              key={i}
              className={styles.item}
              onClick={() => handleSelect(r)}
            >
              <div className={styles.name}>{r.name}</div>
              <div className={styles.detail}>{r.detail}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
