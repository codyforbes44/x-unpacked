import { Link } from 'react-router-dom';
import { Fragment, ReactNode } from 'react';

const HASHTAG_REGEX = /#(\w+)/g;

interface ParsedContent {
  parts: ReactNode[];
}

export const parseHashtags = (content: string): ParsedContent => {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  const regex = new RegExp(HASHTAG_REGEX.source, 'g');

  while ((match = regex.exec(content)) !== null) {
    // Add text before the hashtag
    if (match.index > lastIndex) {
      parts.push(content.slice(lastIndex, match.index));
    }

    // Add the hashtag as a link
    const tag = match[1];
    parts.push(
      <Link
        key={`hashtag-${match.index}`}
        to={`/hashtag/${encodeURIComponent(tag)}`}
        className="text-primary hover:underline"
        onClick={(e) => e.stopPropagation()}
      >
        #{tag}
      </Link>
    );

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < content.length) {
    parts.push(content.slice(lastIndex));
  }

  return { parts };
};

interface HashtagTextProps {
  content: string;
  className?: string;
}

const HashtagText = ({ content, className }: HashtagTextProps) => {
  const { parts } = parseHashtags(content);

  return (
    <span className={className}>
      {parts.map((part, index) => (
        <Fragment key={index}>{part}</Fragment>
      ))}
    </span>
  );
};

export default HashtagText;
