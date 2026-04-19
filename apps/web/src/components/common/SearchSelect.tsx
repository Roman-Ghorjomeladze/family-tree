import { useState, useEffect, useRef, useCallback } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import styles from './SearchSelect.module.css';

export interface SearchSelectOption {
  value: string;
  label: string;
}

export interface SearchSelectResult {
  items: SearchSelectOption[];
  meta: {
    page: number;
    totalPages: number;
    total: number;
  };
}

interface SearchSelectProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: (query: string, page: number) => Promise<SearchSelectResult>;
  placeholder?: string;
  noResultsText?: string;
  loadMoreText?: string;
}

export function SearchSelect({
  value,
  onChange,
  onSearch,
  placeholder = 'Search...',
  noResultsText = 'No results found',
  loadMoreText = 'Load more',
}: SearchSelectProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<SearchSelectOption[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState('');

  const debouncedQuery = useDebounce(query, 300);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search on debounced query change
  useEffect(() => {
    if (!isOpen) return;
    setPage(1);
    setIsLoading(true);
    onSearch(debouncedQuery, 1)
      .then((result) => {
        setOptions(result.items);
        setTotalPages(result.meta.totalPages);
      })
      .finally(() => setIsLoading(false));
  }, [debouncedQuery, isOpen, onSearch]);

  const handleLoadMore = useCallback(() => {
    const nextPage = page + 1;
    setIsLoading(true);
    onSearch(debouncedQuery, nextPage)
      .then((result) => {
        setOptions((prev) => [...prev, ...result.items]);
        setPage(nextPage);
        setTotalPages(result.meta.totalPages);
      })
      .finally(() => setIsLoading(false));
  }, [page, debouncedQuery, onSearch]);

  const handleSelect = useCallback(
    (option: SearchSelectOption) => {
      onChange(option.value);
      setSelectedLabel(option.label);
      setIsOpen(false);
      setQuery('');
    },
    [onChange],
  );

  const handleClear = useCallback(() => {
    onChange('');
    setSelectedLabel('');
    setQuery('');
  }, [onChange]);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  if (value && selectedLabel) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.selectedLabel} onClick={handleOpen}>
          <span>{selectedLabel}</span>
          <button
            className={styles.clearBtn}
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
          >
            &times;
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <input
        ref={inputRef}
        className={styles.searchInput}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
      />

      {isOpen && (
        <div className={styles.dropdown}>
          {isLoading && options.length === 0 ? (
            <div className={styles.loading}>...</div>
          ) : options.length === 0 ? (
            <div className={styles.noResults}>{noResultsText}</div>
          ) : (
            <>
              {options.map((option) => (
                <div
                  key={option.value}
                  className={styles.option}
                  onClick={() => handleSelect(option)}
                >
                  {option.label}
                </div>
              ))}
              {page < totalPages && (
                <button
                  className={styles.loadMoreBtn}
                  onClick={handleLoadMore}
                  disabled={isLoading}
                >
                  {isLoading ? '...' : loadMoreText}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
