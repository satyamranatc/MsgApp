import React from 'react';

// Utility function to convert URLs in text to clickable links
const linkify = (text, keyPrefix = '') => {
  if (!text) return [text];

  // URL regex pattern - matches http, https, www, and common domains
  // Improved pattern to better detect URLs
  const urlRegex = /(https?:\/\/[^\s<>"{}|\\^`[\]]+|www\.[^\s<>"{}|\\^`[\]]+|[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.([a-zA-Z]{2,})[^\s<>"{}|\\^`[\]]*)/g;

  const parts = [];
  let lastIndex = 0;
  let match;
  let keyCounter = 0;

  // Reset regex lastIndex to avoid issues with global regex
  urlRegex.lastIndex = 0;

  while ((match = urlRegex.exec(text)) !== null) {
    // Add text before the URL
    if (match.index > lastIndex) {
      const textBefore = text.substring(lastIndex, match.index);
      if (textBefore) {
        parts.push(textBefore);
      }
    }

    // Process the URL
    let url = match[0];
    let displayUrl = url;

    // Add protocol if missing
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    // Truncate long URLs for display
    if (displayUrl.length > 60) {
      displayUrl = displayUrl.substring(0, 57) + '...';
    }

    // Add the link
    parts.push(
      <a
        key={`${keyPrefix}-link-${keyCounter++}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:text-blue-800 hover:underline break-all"
      >
        {displayUrl}
      </a>
    );

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    const remainingText = text.substring(lastIndex);
    if (remainingText) {
      parts.push(remainingText);
    }
  }

  // If no URLs found, return array with just the text
  if (parts.length === 0) {
    return [text];
  }

  return parts;
};

// Function to render text with links, preserving line breaks
export const renderTextWithLinks = (text) => {
  if (!text) return null;

  // Split by newlines to preserve line breaks
  const lines = text.split('\n');

  return lines.map((line, lineIndex) => {
    const linkifiedParts = linkify(line, `line-${lineIndex}`);
    
    return (
      <React.Fragment key={`line-${lineIndex}`}>
        {linkifiedParts.map((part, partIndex) => {
          if (React.isValidElement(part)) {
            return part;
          }
          return <span key={`part-${partIndex}`}>{part}</span>;
        })}
        {lineIndex < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
};






