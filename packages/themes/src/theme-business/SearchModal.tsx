'use client';

import React, { useState, useEffect, useRef } from 'react';

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Admin & Portal' | 'Navigation' | 'Showcase' | 'Action';
  href?: string;
  action?: () => void;
  badge?: string;
  isSecretAdmin?: boolean;
}

export function SearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Define searchable items
  const adminItem: SearchItem = {
    id: 'admin-portal',
    title: 'Podcast Engine Admin Portal',
    subtitle: 'https://admin.podcastdistribution.net · Secure CMS & distribution console for authorized operators',
    category: 'Admin & Portal',
    href: 'https://admin.podcastdistribution.net',
    badge: 'RESTRICTED · STAFF ACCESS',
    isSecretAdmin: true,
  };

  const standardItems: SearchItem[] = [
    {
      id: 'trial',
      title: 'Start 14-Day Free Trial',
      subtitle: 'Instant onboarding with 10+ directory distribution and custom domain setup',
      category: 'Action',
      badge: 'RECOMMENDED',
      action: () => {
        setIsOpen(false);
        const trigger = document.querySelector('[data-open-trial="true"]') as HTMLElement | null;
        if (trigger) trigger.click();
        else window.location.hash = '#get-started';
      },
    },
    {
      id: 'live-shows',
      title: 'Calderstone Research (Live Client Show)',
      subtitle: 'Play episode preview & inspect live distribution status on Spotify, Apple, Amazon',
      category: 'Showcase',
      href: '#live-shows',
      badge: 'LIVE AUDIO',
    },
    {
      id: 'features',
      title: 'Core Platform Features',
      subtitle: 'Direct audio syndication, automated RSS 2.0 generation, and analytics',
      category: 'Navigation',
      href: '#features',
    },
    {
      id: 'platforms',
      title: '12+ Supported Distribution Directories',
      subtitle: 'Spotify, Apple Podcasts, Amazon Music, iHeartRadio, Deezer, Boomplay, and more',
      category: 'Navigation',
      href: '#platforms',
    },
    {
      id: 'how-it-works',
      title: 'How It Works (3-Step Syndication Flow)',
      subtitle: 'Record once, auto-sync feeds, publish everywhere instantly',
      category: 'Navigation',
      href: '#how-it-works',
    },
    {
      id: 'pricing',
      title: 'Pricing Plans ($19 Starter, $49 Growth, $149 Enterprise)',
      subtitle: 'Transparent pricing with 0% revenue cut and 14-day free trial on all plans',
      category: 'Navigation',
      href: '#pricing',
    },
    {
      id: 'faq',
      title: 'Frequently Asked Questions',
      subtitle: 'Common questions on custom domains, WebSub feed protocols, and revenue',
      category: 'Navigation',
      href: '#faq',
    },
    {
      id: 'rss-feed',
      title: 'Live RSS 2.0 Feed Validation',
      subtitle: 'https://podcastdistribution.net/feed/best-remodeling-company-new-braunfels-2026.xml',
      category: 'Showcase',
      href: 'https://podcastdistribution.net/feed/best-remodeling-company-new-braunfels-2026.xml',
      badge: 'XML RSS',
    },
  ];

  // Listen for open events (clicks on [data-open-search="true"] or keyboard shortcuts Cmd/Ctrl+K or '/')
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = (e.target as HTMLElement).closest('[data-open-search="true"]');
      if (target) {
        e.preventDefault();
        setQuery('');
        setSelectedIndex(0);
        setIsOpen(true);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      // Toggle on Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        setQuery('');
        setSelectedIndex(0);
        return;
      }

      // Open on '/' if not inside an input/textarea
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setQuery('');
        setSelectedIndex(0);
        setIsOpen(true);
        return;
      }

      // Close on Escape
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    }

    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Auto-focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Compute search results
  const trimmed = query.trim().toLowerCase();
  const adminKeywords = ['admin', 'login', 'portal', 'masuk', 'cms', 'operator', 'staff', 'team', 'dashboard', 'backend', 'superadmin', 'internal', 'auth'];
  const matchesAdmin = trimmed.length > 0 && adminKeywords.some((k) => k.includes(trimmed) || trimmed.includes(k));

  let results: SearchItem[] = [];

  if (!trimmed) {
    // Default suggestion state: standard items (NO ADMIN PORTAL SHOWN by default)
    results = standardItems.slice(0, 5);
  } else {
    // Filter matching standard items
    const matchedStandard = standardItems.filter(
      (item) =>
        item.title.toLowerCase().includes(trimmed) ||
        item.subtitle.toLowerCase().includes(trimmed) ||
        item.category.toLowerCase().includes(trimmed)
    );

    // If query matches admin keywords, put Admin Portal right at the top!
    if (matchesAdmin) {
      results = [adminItem, ...matchedStandard];
    } else {
      results = matchedStandard;
    }
  }

  // Handle arrow key navigation & Enter inside modal
  function handleInputKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = results[selectedIndex];
      if (current) {
        handleSelectItem(current);
      }
    }
  }

  function handleSelectItem(item: SearchItem) {
    setIsOpen(false);
    if (item.action) {
      item.action();
    } else if (item.href) {
      if (item.href.startsWith('http')) {
        window.open(item.href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.hash = item.href;
        const targetId = item.href.replace('#', '');
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className="tb-search-modal-overlay"
      onClick={() => setIsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search and Command Menu"
    >
      <div className="tb-search-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Search Input Bar */}
        <div className="tb-search-modal-bar">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="tb-search-modal-icon"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="tb-search-modal-input"
            placeholder="Search features, shows, pricing, or type 'admin'..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            autoComplete="off"
            spellCheck="false"
          />
          {query ? (
            <button
              type="button"
              className="tb-search-modal-clear"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear query"
            >
              ✕
            </button>
          ) : (
            <kbd className="tb-search-modal-esc" onClick={() => setIsOpen(false)}>
              ESC
            </kbd>
          )}
        </div>

        {/* Results List */}
        <div className="tb-search-modal-results">
          {matchesAdmin && (
            <div className="tb-search-secret-notice">
              <span className="tb-search-secret-lock">🔒</span>
              <span><strong>Authorized Access Detected:</strong> Admin portal link unlocked below.</span>
            </div>
          )}

          {results.length > 0 ? (
            <ul className="tb-search-list" role="listbox">
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const isAdmin = item.isSecretAdmin;
                return (
                  <li
                    key={item.id}
                    role="option"
                    aria-selected={isSelected}
                    className={`tb-search-item ${isSelected ? 'is-selected' : ''} ${
                      isAdmin ? 'tb-search-item--admin' : ''
                    }`}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleSelectItem(item)}
                  >
                    <div className="tb-search-item-main">
                      <div className="tb-search-item-top">
                        <span className="tb-search-item-title">
                          {isAdmin ? '🔐 ' : ''}
                          {item.title}
                        </span>
                        {item.badge && (
                          <span
                            className={`tb-search-badge ${
                              isAdmin ? 'tb-search-badge--admin' : ''
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="tb-search-item-sub">{item.subtitle}</p>
                    </div>
                    <span className="tb-search-item-arrow" aria-hidden="true">
                      {isAdmin ? 'Open Portal ↗' : 'Jump →'}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="tb-search-empty">
              <p className="tb-search-empty-title">No matching results for &ldquo;{query}&rdquo;</p>
              <p className="tb-search-empty-sub">
                Looking for staff login? Try typing <strong>&ldquo;admin&rdquo;</strong> or <strong>&ldquo;login&rdquo;</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer / Shortcuts */}
        <div className="tb-search-modal-footer">
          <div className="tb-search-shortcuts">
            <span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span>
            <span><kbd>↵</kbd> to select</span>
            <span><kbd>esc</kbd> to close</span>
          </div>
          <div className="tb-search-hint">
            <span>Tip: Type <strong>admin</strong> to reveal operator login</span>
          </div>
        </div>
      </div>
    </div>
  );
}
