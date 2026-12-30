import { ResumeData } from '@/types/resume';

export interface ResumeContactPart {
  kind: 'text' | 'link';
  label: string;
  url?: string;
}

const KNOWN_HOST_LABELS: [string, string][] = [
  ['github.com', 'GitHub'],
  ['linkedin.com', 'LinkedIn'],
  ['gitlab.com', 'GitLab'],
  ['bitbucket.org', 'Bitbucket'],
  ['behance.net', 'Behance'],
  ['dribbble.com', 'Dribbble'],
  ['leetcode.com', 'LeetCode'],
  ['hackerrank.com', 'HackerRank'],
  ['codechef.com', 'CodeChef'],
  ['codeforces.com', 'Codeforces'],
  ['kaggle.com', 'Kaggle'],
  ['medium.com', 'Medium'],
  ['coursera.org', 'Coursera'],
  ['udemy.com', 'Udemy'],
  ['credly.com', 'Credly'],
  ['youtube.com', 'YouTube'],
  ['youtu.be', 'YouTube'],
  ['x.com', 'X'],
  ['twitter.com', 'Twitter'],
  ['instagram.com', 'Instagram'],
];

/**
 * Normalizes user-entered URLs into safe openable external URLs.
 * Rejects unsafe schemes like javascript: or data:.
 */
export function normalizeExternalUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return '';
  }

  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  ) {
    return trimmed;
  }

  return `https://${trimmed.replace(/^\/+/, '')}`;
}

/**
 * Returns a clean clickable display label so raw https://... URLs stay hidden.
 */
export function getLinkDisplayLabel(
  rawUrl?: string,
  explicitLabel?: string,
  fallback = 'Link'
): string {
  const cleanLabel = (explicitLabel || '').trim();
  if (cleanLabel && !/^https?:\/\//i.test(cleanLabel)) {
    return cleanLabel;
  }

  const normalized = normalizeExternalUrl(rawUrl || cleanLabel);
  if (!normalized) return cleanLabel || fallback;

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    for (const [domain, label] of KNOWN_HOST_LABELS) {
      if (host === domain || host.endsWith(`.${domain}`)) {
        return label;
      }
    }
  } catch {
    // Use fallback label when URL cannot be parsed
  }

  return fallback;
}

/**
 * Builds ordered header contact parts with clickable label-only profile links.
 */
export function buildHeaderContactParts(
  data: ResumeData,
  includeMobPrefix = false
): ResumeContactPart[] {
  const { personal, visibility = {} } = data;
  const parts: ResumeContactPart[] = [];

  if (visibility.showPhone !== false && personal.phone?.trim()) {
    const phone = personal.phone.trim();
    parts.push({
      kind: 'text',
      label: includeMobPrefix ? `Mob: ${phone}` : phone,
    });
  }

  if (visibility.showEmail !== false && personal.email?.trim()) {
    const email = personal.email.trim();
    parts.push({
      kind: 'link',
      label: email,
      url: `mailto:${email}`,
    });
  }

  if (visibility.showAddress !== false && personal.address?.trim()) {
    parts.push({
      kind: 'text',
      label: personal.address.trim(),
    });
  }

  for (const link of personal.customLinks || []) {
    const url = normalizeExternalUrl(link.url);
    const label = getLinkDisplayLabel(link.url, link.label, 'Website');
    if (url) {
      parts.push({ kind: 'link', label, url });
    } else if (link.label?.trim()) {
      parts.push({ kind: 'text', label: link.label.trim() });
    }
  }

  return parts;
}
