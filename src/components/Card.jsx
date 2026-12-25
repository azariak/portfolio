import React from 'react';
import './Card.css';
import { analytics } from '../utils/analytics';

const Card = ({ title, description, link, image, bookWiki, authorWiki, onLearnMoreClick, isMobile, trackingCategory, hideLink, eyebrow, accent, tags }) => {
  // Track card clicks based on category
  const trackClick = (isPopup = false) => {
    if (trackingCategory === 'books') {
      isPopup ? analytics.bookPopupOpen(title) : analytics.bookClick(title);
    } else if (trackingCategory === 'projects') {
      isPopup ? analytics.projectPopupOpen(title) : analytics.projectClick(title);
    } else if (trackingCategory === 'software') {
      analytics.softwareClick(title);
    }
  };

  // Helper function to create a clickable link or button based on popup availability
  const createLinkElement = (url, text, className = 'card-link') => {
    if (onLearnMoreClick && !isMobile) {
      return (
        <button onClick={() => { trackClick(true); onLearnMoreClick(url); }} className={className}>
          {text}
        </button>
      );
    }
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={className} onClick={() => trackClick(false)}>
        {text}
      </a>
    );
  };

  const cardTitle = bookWiki ? createLinkElement(bookWiki, title) : title;
  const cardDescription = authorWiki ? createLinkElement(authorWiki, description) : description;

  // Project tiles are fully clickable and have no separate "Visit" link:
  // desktop opens the popup (or the project link when there is no popup),
  // mobile opens the project link directly.
  const isProjectTile = trackingCategory === 'projects' && link && !hideLink;

  const cardInner = (
    <div
      className={`card ${image && bookWiki ? 'book-card' : ''}`}
      style={accent ? { '--card-accent': accent } : undefined}
    >
      {image && <img src={image} alt={title} className="card-image" />}
      <div className="card-content">
        <h3 className="card-title">{cardTitle}</h3>
        <p className="card-description">{cardDescription}</p>
        {tags && tags.length > 0 && (
          <div className="card-tags">
            {tags.map((tag) => (
              <span key={tag} className="card-tag">{tag}</span>
            ))}
          </div>
        )}
        {eyebrow && <span className="card-eyebrow">{eyebrow}</span>}
        {!hideLink && !isProjectTile && link && createLinkElement(link, 'Visit →', 'card-link learn-more')}
      </div>
    </div>
  );

  if (isProjectTile && onLearnMoreClick && !isMobile) {
    const openTile = () => { trackClick(true); onLearnMoreClick(link); };
    return (
      <div
        className="card-tile"
        role="button"
        tabIndex={0}
        onClick={openTile}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openTile();
          }
        }}
      >
        {cardInner}
      </div>
    );
  }

  if (isProjectTile) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="card-mobile-link"
        onClick={() => trackClick(false)}
      >
        {cardInner}
      </a>
    );
  }

  return cardInner;
};

export default Card;
