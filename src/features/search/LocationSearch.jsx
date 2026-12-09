import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { requestFlyTo } from '../map/mapSlice.js';
import { searchLocations } from '../../services/geocodingService.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './LocationSearch.module.css';

export default function LocationSearch() {
  const dispatch = useDispatch();
  const wrapperRef = useRef(null);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const debouncedQuery = useDebounce(query, 350);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setErrorMsg(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMsg(null);

    searchLocations(trimmed, controller.signal)
      .then((items) => {
        setResults(items);
        setIsOpen(true);
      })
      .catch((err) => {
        if (err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        setErrorMsg(err.message || 'Location search unavailable.');
        setResults([]);
        setIsOpen(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLocation = (location) => {
    dispatch(
      requestFlyTo({
        center: [location.lng, location.lat],
        bbox: location.bbox,
        zoom: 12,
      })
    );
    setQuery(location.primaryName);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setErrorMsg(null);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className={styles.wrapper}>
      <div className={styles.inputBox}>
        <Search size={14} className={styles.searchIcon} />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            if (results.length > 0 || errorMsg) {
              setIsOpen(true);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsOpen(false);
            }
          }}
          placeholder="Search city, address, or place..."
          className={styles.input}
          aria-label="Search geographic location"
        />
        {isLoading && <Loader2 size={14} className={styles.spinner} />}
        {!isLoading && query && (
          <button
            type="button"
            onClick={handleClear}
            className={styles.clearBtn}
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {isOpen && (query.trim().length >= 2 || errorMsg) && (
        <div className={styles.dropdown} role="listbox" aria-label="Search results">
          {errorMsg ? (
            <div className={styles.statusMessage}>{errorMsg}</div>
          ) : isLoading && results.length === 0 ? (
            <div className={styles.statusMessage}>Searching locations...</div>
          ) : results.length === 0 ? (
            <div className={styles.statusMessage}>No matching locations found.</div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectLocation(item)}
                className={styles.resultItem}
                role="option"
              >
                <MapPin size={14} className={styles.pinIcon} />
                <div className={styles.resultText}>
                  <span className={styles.primaryName}>{item.primaryName}</span>
                  {item.secondaryName && (
                    <span className={styles.secondaryName}>
                      {item.secondaryName}
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
