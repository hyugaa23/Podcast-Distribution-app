'use client';

import React from 'react';

interface PodcastEngineLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  whitePodcast?: boolean;
}

/**
 * Authentic Podcast Engine brand identity:
 * - Official brand icon (D-arc with 3-tier blue soundwave pillars)
 * - Official wordmark (crisp white "Podcast" + vibrant blue "Engine")
 * - Strictly NO trademark symbol (™)
 */
export function PodcastEngineLogo({
  className = '',
  size = 'md',
  showIcon = true,
  whitePodcast = true,
}: PodcastEngineLogoProps) {
  const iconHeight = size === 'sm' ? 24 : size === 'lg' ? 38 : 28;
  const wordmarkHeight = size === 'sm' ? 18 : size === 'lg' ? 28 : 22;
  const gap = size === 'sm' ? 8 : size === 'lg' ? 12 : 10;

  return (
    <span
      className={`tb-brand-wordmark ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: `${gap}px`,
        textDecoration: 'none',
        lineHeight: 1,
        userSelect: 'none',
      }}
      aria-label="Podcast Engine"
    >
      {/* Official App Icon */}
      {showIcon && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="https://api.podcastdistribution.net/media/images/icon-podcast-engine.png"
          alt=""
          aria-hidden="true"
          style={{
            height: `${iconHeight}px`,
            width: 'auto',
            display: 'block',
            objectFit: 'contain',
            flexShrink: 0,
          }}
        />
      )}

      {/* Official Wordmark */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={
          whitePodcast
            ? 'https://api.podcastdistribution.net/media/images/wordmark-podcast-engine-white.png'
            : 'https://api.podcastdistribution.net/media/images/wordmark-podcast-engine.png'
        }
        alt="Podcast Engine"
        style={{
          height: `${wordmarkHeight}px`,
          width: 'auto',
          display: 'block',
          objectFit: 'contain',
          flexShrink: 0,
        }}
      />
    </span>
  );
}
