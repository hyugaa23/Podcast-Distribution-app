'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CloseIcon } from './Icons';

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Navigation' | 'Showcase' | 'Action';
  href?: string;
  action?: () => void;
  badge?: string;
}

export function SearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const standardItems: SearchItem[] = [
    {
      id: 'trial',
      title: 'Start 14-Day Free Trial',
      subtitle: 'Instant onboarding with major platform syndication and custom domain setup',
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
      id: 'rss-checker',
      title: 'Free Podcast RSS Health Checker',
      subtitle: 'Audit any RSS 2.0 feed for Spotify, Apple Podcasts, YouTube & Amazon readiness',
      category: 'Action',
      href: '/rss-checker',
      badge: 'FREE TOOL',
    },
    {
      id: 'compare',
      title: 'Compare vs Transistor, Buzzsprout & Captivate',
      subtitle: 'Interactive multi-show ROI calculator and feature-by-feature comparison',
      category: 'Navigation',
      href: '/compare',
      badge: 'ROI',
    },
    {
      id: 'for-agencies',
      title: 'For Agencies & Podcast Networks',
      subtitle: 'White-label multi-domain podcast hosting, 10 themes & centralized client syndication',
      category: 'Navigation',
      href: '/for-agencies',
      badge: 'B2B',
    },
    {
      id: 'blog',
      title: 'Blog & Distribution Guides',
      subtitle: 'Articles, RSS blueprints, and podcast growth strategies',
      category: 'Navigation',
      href: '/blog',
    },
    {
      id: 'podcasts',
      title: 'Browse All Podcasts',
      subtitle: 'Explore all shows and episodes hosted on Podcast Engine',
      category: 'Showcase',
      href: '/podcasts',
    },
    {
      id: 'faq',
      title: 'Frequently Asked Questions',
      subtitle: 'Common questions on custom domains, RSS feeds, and distribution',
      category: 'Navigation',
      href: '#faq',
    },
  ];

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
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        setQuery('');
        setSelectedIndex(0);
        return;
      }

      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setQuery('');
        setSelectedIndex(0);
        setIsOpen(true);
        return;
      }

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

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  const trimmed = query.trim().toLowerCase();
  let results: SearchItem[] = [];

  if (!trimmed) {
    results = standardItems.slice(0, 5);
  } else {
    results = standardItems.filter(
      (item) =>
        item.title.toLowerCase().includes(trimmed) ||
        item.subtitle.toLowerCase().includes(trimmed) ||
        item.category.toLowerCase().includes(trimmed)
    );
    results.push({
      id: 'catalog-search',
      title: `Search podcasts & episodes for "${query.trim()}"`,
      subtitle: 'Search full directory catalog, shows, episodes, and tags',
      category: 'Action',
      badge: 'SEARCH',
      href: `/search?q=${encodeURIComponent(query.trim())}`,
    });
  }

  function handleInputKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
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
      } else if (item.href.startsWith('/')) {
        window.location.href = item.href;
      } else {
        const el = document.querySelector(item.href);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.location.href = `/${item.href}`;
        }
      }
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className="tb-search-overlay"
      onClick={() => setIsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Quick search navigation"
    >
      <div className="tb-search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="tb-search-modal-head">
          <svg
            width="18"
            height="18"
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
            placeholder="Search features, shows, pricing, FAQ..."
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
              <CloseIcon size={14} />
            </button>
          ) : (
            <kbd className="tb-search-modal-esc" onClick={() => setIsOpen(false)}>
              ESC
            </kbd>
          )}
        </div>

        <div className="tb-search-modal-results">
          {results.length > 0 ? (
            <ul className="tb-search-list" role="listbox">
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <li
                    key={item.id}
                    role="option"
                    aria-selected={isSelected}
                    className={`tb-search-item ${isSelected ? 'is-selected' : ''}`}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleSelectItem(item)}
                  >
                    <div className="tb-search-item-main">
                      <div className="tb-search-item-top">
                        <span className="tb-search-item-title">{item.title}</span>
                        {item.badge && (
                          <span className="tb-search-badge">{item.badge}</span>
                        )}
                      </div>
                      <p className="tb-search-item-sub">{item.subtitle}</p>
                    </div>
                    <span className="tb-search-item-arrow" aria-hidden="true">
                      Jump →
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="tb-search-empty">
              <p className="tb-search-empty-title">No matching results for &ldquo;{query}&rdquo;</p>
              <p className="tb-search-empty-sub">
                Try searching for <strong>pricing</strong>, <strong>features</strong>, or <strong>shows</strong>.
              </p>
            </div>
          )}
        </div>

        <div className="tb-search-modal-footer">
          <div className="tb-search-shortcuts">
            <span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span>
            <span><kbd>↵</kbd> to select</span>
            <span><kbd>esc</kbd> to close</span>
          </div>
        </div>
      </div>
    </div>
  );
}
