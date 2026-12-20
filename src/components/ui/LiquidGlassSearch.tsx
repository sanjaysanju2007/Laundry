import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, Sparkles, X } from 'lucide-react';

export interface SearchSuggestionItem {
  id: string;
  label: string;
  sublabel?: string;
  value: string;
  kind?: 'service' | 'shop';
}

interface LiquidGlassSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onSubmit?: () => void;
  suggestions?: SearchSuggestionItem[];
  onSelectSuggestion?: (item: SearchSuggestionItem) => void;
  className?: string;
  ariaLabel?: string;
}

const DEFAULT_SUGGESTIONS: SearchSuggestionItem[] = [
  { id: 'sug-wf', label: 'Wash & Fold', sublabel: 'Everyday clothes', value: 'Wash', kind: 'service' },
  { id: 'sug-dc', label: 'Dry Cleaning', sublabel: 'Suits, silks & linen', value: 'dry', kind: 'service' },
  { id: 'sug-ir', label: 'Steam Ironing', sublabel: 'Crisp same-day press', value: 'iron', kind: 'service' },
  { id: 'sug-sh', label: 'Shoe Cleaning', sublabel: 'Sneakers & suede', value: 'sneaker', kind: 'service' },
];

export const LiquidGlassSearch: React.FC<LiquidGlassSearchProps> = ({
  value,
  onChange,
  placeholder = 'Search laundry shops or services',
  autoFocus = false,
  onSubmit,
  suggestions = DEFAULT_SUGGESTIONS,
  onSelectSuggestion,
  className = '',
  ariaLabel = 'Search laundry shops or services',
}) => {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const visibleSuggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return suggestions.slice(0, 4);
    return suggestions
      .filter(
        (s) =>
          s.label.toLowerCase().includes(q) ||
          (s.sublabel?.toLowerCase().includes(q) ?? false) ||
          s.value.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [value, suggestions]);

  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className="rns-lg-search-wrap">
      <motion.div
        className={`rns-lg-search ${focused ? 'is-focused' : ''} ${className}`.trim()}
        animate={{ scale: focused ? 1.01 : 1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.span
          className="rns-lg-search-icon"
          aria-hidden="true"
          animate={{ scale: focused ? 1.12 : 1, rotate: focused ? -6 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        >
          <Search size={18} strokeWidth={2.2} />
        </motion.span>

        <input
          ref={inputRef}
          type="search"
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            // Allow click on suggestion before closing
            setTimeout(() => setFocused(false), 140);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onSubmit) {
              setFocused(false);
              onSubmit();
            } else if (e.key === 'Escape') {
              setFocused(false);
              inputRef.current?.blur();
            }
          }}
          placeholder={placeholder}
          aria-label={ariaLabel}
          className="rns-lg-search-input"
        />

        <AnimatePresence>
          {value.length > 0 && (
            <motion.button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="rns-lg-search-clear"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <X size={14} strokeWidth={2.5} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Reflective rim shimmer while focused */}
        {focused && <span className="rns-lg-search-rim" aria-hidden="true" />}
      </motion.div>

      {/* Smooth Emerging Glass Suggestions Panel */}
      <AnimatePresence>
        {focused && visibleSuggestions.length > 0 && (
          <motion.div
            className="rns-lg-suggestions"
            role="listbox"
            aria-label="Search suggestions"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {visibleSuggestions.map((item) => (
              <button
                key={item.id}
                type="button"
                role="option"
                className="rns-lg-suggestion-row"
                onMouseDown={(e) => {
                  e.preventDefault();
                  if (onSelectSuggestion) {
                    onSelectSuggestion(item);
                  } else {
                    onChange(item.value);
                  }
                  setFocused(false);
                }}
              >
                <span className="rns-lg-suggestion-icon" aria-hidden="true">
                  <Sparkles size={13} strokeWidth={2.2} />
                </span>
                <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <span className="rns-lg-suggestion-label">{item.label}</span>
                  {item.sublabel && (
                    <span className="rns-lg-suggestion-sub">{item.sublabel}</span>
                  )}
                </span>
                <ArrowUpRight size={14} color="#5F7584" />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export { LiquidGlassSearch as LiquidSearchBar };
