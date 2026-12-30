import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform, Alert } from 'react-native';
import { Certification, ResumeData } from '../types/resume';
import {
  ResumeContactPart,
  buildHeaderContactParts,
  getLinkDisplayLabel,
  normalizeExternalUrl,
} from './resumeLinks';

const { StorageAccessFramework } = FileSystem;

const DEFAULT_SECTION_ORDER = [
  'summary',
  'skills',
  'experience',
  'projects',
  'education',
  'certifications',
  'achievements',
];

function escapeHtml(text?: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeWithBreaks(text?: string): string {
  return escapeHtml(text).replace(/\r?\n/g, '<br/>');
}

/**
 * Mirrors FormattedText.tsx inline formatting:
 * **bold** / <b> / <strong>, *italic* / <i> / <em>,
 * __underline__ / <u>, ==highlight== / <mark>
 */
function formatInlineHtml(text?: string): string {
  if (!text) return '';
  const regex =
    /(==.*?==|<mark>.*?<\/mark>|\*\*.*?\*\*|<b>.*?<\/b>|<strong>.*?<\/strong>|\*[^*]+?\*|<i>.*?<\/i>|<em>.*?<\/em>|__.*?__|<u>.*?<\/u>)/gi;
  const parts = text.split(regex);

  return parts
    .map((part) => {
      if (!part) return '';
      const lower = part.toLowerCase();

      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return `<strong style="font-weight:700;color:#000000;">${escapeWithBreaks(part.slice(2, -2))}</strong>`;
      }
      if (lower.startsWith('<b>') && lower.endsWith('</b>')) {
        return `<strong style="font-weight:700;color:#000000;">${escapeWithBreaks(part.slice(3, -4))}</strong>`;
      }
      if (lower.startsWith('<strong>') && lower.endsWith('</strong>')) {
        return `<strong style="font-weight:700;color:#000000;">${escapeWithBreaks(part.slice(8, -9))}</strong>`;
      }

      if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
        return `<em>${escapeWithBreaks(part.slice(1, -1))}</em>`;
      }
      if (lower.startsWith('<i>') && lower.endsWith('</i>')) {
        return `<em>${escapeWithBreaks(part.slice(3, -4))}</em>`;
      }
      if (lower.startsWith('<em>') && lower.endsWith('</em>')) {
        return `<em>${escapeWithBreaks(part.slice(4, -5))}</em>`;
      }

      if (part.startsWith('__') && part.endsWith('__') && part.length >= 4) {
        return `<u>${escapeWithBreaks(part.slice(2, -2))}</u>`;
      }
      if (lower.startsWith('<u>') && lower.endsWith('</u>')) {
        return `<u>${escapeWithBreaks(part.slice(3, -4))}</u>`;
      }

      if (part.startsWith('==') && part.endsWith('==') && part.length >= 4) {
        return `<mark style="background:#fef08a;color:#000000;padding:0 2px;">${escapeWithBreaks(part.slice(2, -2))}</mark>`;
      }
      if (lower.startsWith('<mark>') && lower.endsWith('</mark>')) {
        return `<mark style="background:#fef08a;color:#000000;padding:0 2px;">${escapeWithBreaks(part.slice(6, -7))}</mark>`;
      }

      return escapeWithBreaks(part);
    })
    .join('');
}

function stripBulletPrefix(text: string): string {
  return text.replace(/^(?:[•·▸—-]\s*|\*(?!\*)\s*)/, '');
}

function getSectionOrder(sectionOrder?: string[]): string[] {
  return sectionOrder && sectionOrder.length > 0 ? sectionOrder : DEFAULT_SECTION_ORDER;
}

function renderHtmlLink(rawUrl: string, label: string, className = 'resume-link'): string {
  const safeUrl = rawUrl.trim();
  const cleanLabel = escapeHtml(label);
  if (!safeUrl) return cleanLabel;
  const isMailto = /^mailto:/i.test(safeUrl);
  const href = isMailto ? safeUrl : normalizeExternalUrl(safeUrl);
  if (!href) return cleanLabel;
  const attrs = isMailto ? '' : ' target="_blank" rel="noopener noreferrer"';
  return `<a class="${escapeHtml(className)}" href="${escapeHtml(href)}"${attrs}>${cleanLabel}</a>`;
}

function renderContactItemsHtml(parts: ResumeContactPart[]): string[] {
  return parts.map((part) =>
    part.kind === 'link' && part.url
      ? renderHtmlLink(part.url, part.label)
      : escapeHtml(part.label)
  );
}

function renderProjectLinkHtml(rawUrl?: string, className = 'link-sub'): string {
  const href = normalizeExternalUrl(rawUrl);
  if (!href) return '';
  const label = getLinkDisplayLabel(rawUrl, undefined, 'View Project');
  return `<div class="${escapeHtml(className)}">${renderHtmlLink(href, label)}</div>`;
}

function renderCertificationsHtml(
  certifications: Certification[],
  symbol = '•',
  bulletColor = '#000000',
  textColor = '#1f2937',
  fontSizePt = 9.5
): string {
  return certifications
    .map((c) => {
      const text = `**${c.name}**${c.issuer ? ` – ${c.issuer}` : ''}${c.date ? ` (${c.date})` : ''}`;
      const href = normalizeExternalUrl(c.link);
      const linkHtml = href
        ? ` &nbsp;${renderHtmlLink(href, getLinkDisplayLabel(c.link, undefined, 'Certificate'))}`
        : '';
      return `
      <div class="bullet-row" style="font-size:${fontSizePt}pt;color:${textColor};">
        <span class="bullet-sym" style="color:${bulletColor};">${escapeHtml(symbol)}</span>
        <span class="bullet-txt">${formatInlineHtml(stripBulletPrefix(text))}${linkHtml}</span>
      </div>`;
    })
    .join('');
}

function renderBulletListHtml(
  points: string[],
  symbol = '•',
  bulletColor = '#000000',
  textColor = '#1f2937',
  fontSizePt = 9.5
): string {
  return points
    .filter((pt) => pt && pt.trim().length > 0)
    .map(
      (pt) => `
      <div class="bullet-row" style="font-size:${fontSizePt}pt;color:${textColor};">
        <span class="bullet-sym" style="color:${bulletColor};">${escapeHtml(symbol)}</span>
        <span class="bullet-txt">${formatInlineHtml(stripBulletPrefix(pt))}</span>
      </div>`
    )
    .join('');
}

function renderCustomSectionsHtml(
  resume: ResumeData,
  renderHeader: (title: string) => string,
  sectionClass: string,
  bodyStyle: string,
  uppercaseTitle = false
): string {
  return (resume.customSections || [])
    .filter((sec) => sec.title || sec.content)
    .map((sec) => {
      const title = sec.title || 'Additional Information';
      return `
        <div class="${sectionClass}">
          ${renderHeader(uppercaseTitle ? title.toUpperCase() : title)}
          <div style="${bodyStyle}">${formatInlineHtml(sec.content)}</div>
        </div>
      `;
    })
    .join('');
}

function buildClassicAtsHtml(resume: ResumeData, baseCss: string): string {
  const {
    personal,
    visibility = {},
    sectionOrder,
    education = [],
    experience = [],
    projects = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
  } = resume;

  const order = getSectionOrder(sectionOrder);
  const contactHtmlItems = renderContactItemsHtml(buildHeaderContactParts(resume, true));
  const renderHeader = (title: string) => `
    <div class="ats-sec-head">
      <div class="ats-sec-title">${escapeHtml(title)}</div>
      <div class="ats-sec-line"></div>
    </div>
  `;

  const renderSection = (key: string): string => {
    switch (key) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective
          ? `<div class="ats-sec">
              ${renderHeader('Professional Summary')}
              <div class="ats-body" style="text-align:justify;">${formatInlineHtml(personal.objective)}</div>
            </div>`
          : '';

      case 'skills':
        if (visibility.showSkills === false || (skillGroups.length === 0 && skills.length === 0)) {
          return '';
        }
        return `<div class="ats-sec">
          ${renderHeader('Technical Skills')}
          ${
            skillGroups.length > 0
              ? skillGroups
                  .map(
                    (sg) =>
                      `<div class="ats-skill-row"><strong style="color:#000000;">${escapeHtml(sg.category)}:</strong> <span>${escapeHtml(sg.skills)}</span></div>`
                  )
                  .join('')
              : `<div class="ats-skill-row"><strong style="color:#000000;">Skills:</strong> <span>${skills.map((s) => escapeHtml(s.name)).join(', ')}</span></div>`
          }
        </div>`;

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0
          ? `<div class="ats-sec">
              ${renderHeader('Professional Experience')}
              ${experience
                .map(
                  (exp) => `<div class="avoid-break" style="margin-bottom:7px;">
                    <div class="row-between">
                      <span class="ats-bold-title">${escapeHtml(exp.company || 'Company')}</span>
                      <span class="ats-duration">${escapeHtml(exp.duration || '')}</span>
                    </div>
                    ${
                      exp.role || exp.location
                        ? `<div class="ats-role">${escapeHtml(exp.role || '')}${exp.location ? ` – ${escapeHtml(exp.location)}` : ''}</div>`
                        : ''
                    }
                    ${
                      exp.points && exp.points.length > 0
                        ? renderBulletListHtml(exp.points, '•', '#000000', '#1f2937', 9.5)
                        : exp.description
                        ? `<div class="ats-body">${formatInlineHtml(exp.description)}</div>`
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0
          ? `<div class="ats-sec">
              ${renderHeader('Projects')}
              ${projects
                .map(
                  (proj) => `<div class="avoid-break" style="margin-bottom:7px;">
                    <div class="row-between">
                      <span class="ats-bold-title">${escapeHtml(proj.title)}${
                        proj.techStack
                          ? ` <span class="ats-proj-tech">| ${escapeHtml(proj.techStack)}</span>`
                          : ''
                      }</span>
                      ${proj.duration ? `<span class="ats-duration">${escapeHtml(proj.duration)}</span>` : ''}
                    </div>
                    ${renderProjectLinkHtml(proj.link)}
                    ${
                      proj.points && proj.points.length > 0
                        ? renderBulletListHtml(proj.points, '•', '#000000', '#1f2937', 9.5)
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'education':
        return visibility.showEducation !== false && education.length > 0
          ? `<div class="ats-sec">
              ${renderHeader('Education')}
              ${education
                .map(
                  (edu) => `<div class="avoid-break" style="margin-bottom:5px;">
                    <div class="row-between">
                      <span class="ats-bold-title">${escapeHtml(edu.qualification)}</span>
                      <span class="ats-duration">${escapeHtml(edu.year || '')}</span>
                    </div>
                    <div class="row-between">
                      <span class="ats-board">${escapeHtml(edu.board)}</span>
                      ${edu.percentage ? `<span class="ats-grade">Score / CGPA: ${escapeHtml(edu.percentage)}</span>` : ''}
                    </div>
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0
          ? `<div class="ats-sec">
              ${renderHeader('Certifications')}
              ${renderCertificationsHtml(certifications, '•', '#000000', '#111827', 9.5)}
            </div>`
          : '';

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0
          ? `<div class="ats-sec">
              ${renderHeader('Achievements & Honors')}
              ${renderBulletListHtml(
                achievements.map((a) => a.text),
                '•',
                '#000000',
                '#111827',
                9.5
              )}
            </div>`
          : '';

      default:
        return '';
    }
  };

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    .ats-header { text-align: center; margin-bottom: 12px; }
    .ats-name { font-size: 19pt; font-weight: 800; color: #000000; letter-spacing: 0.5px; text-transform: uppercase; }
    .ats-job-title { font-size: 10.5pt; color: #374151; font-weight: 600; margin-top: 2px; text-transform: uppercase; }
    .ats-contact { font-size: 9pt; color: #27272a; margin-top: 4px; }
    .ats-sec { margin-bottom: 10px; }
    .ats-sec-head { margin-top: 6px; margin-bottom: 6px; break-after: avoid; page-break-after: avoid; }
    .ats-sec-title { font-size: 10pt; font-weight: 800; text-transform: uppercase; color: #000000; letter-spacing: 0.5px; }
    .ats-sec-line { height: 1px; background: #000000; margin-top: 2px; }
    .ats-body { font-size: 9.5pt; color: #111827; line-height: 1.45; }
    .ats-skill-row { font-size: 9.5pt; color: #1f2937; line-height: 1.45; margin-top: 2px; }
    .ats-bold-title { font-size: 10pt; font-weight: 700; color: #000000; }
    .ats-duration { font-size: 9pt; font-style: italic; color: #374151; white-space: nowrap; }
    .ats-role { font-size: 9.5pt; font-style: italic; color: #374151; margin-bottom: 2px; }
    .ats-proj-tech { font-weight: 400; font-style: italic; color: #4b5563; font-size: 9.5pt; }
    .ats-board { font-size: 9pt; font-style: italic; color: #374151; }
    .ats-grade { font-size: 9pt; color: #374151; font-weight: 600; white-space: nowrap; }
  </style>
</head>
<body>
  <div class="ats-header">
    <div class="ats-name">${escapeHtml(personal.fullName || 'Candidate Name')}</div>
    ${resume.jobTitle ? `<div class="ats-job-title">${escapeHtml(resume.jobTitle)}</div>` : ''}
    ${contactHtmlItems.length > 0 ? `<div class="ats-contact">${contactHtmlItems.join(' &nbsp;|&nbsp; ')}</div>` : ''}
  </div>
  ${order.map(renderSection).join('')}
  ${renderCustomSectionsHtml(resume, renderHeader, 'ats-sec', 'font-size:9.5pt;color:#111827;line-height:1.45;text-align:justify;')}
</body>
</html>`;
}

function buildTraditionalHtml(resume: ResumeData, baseCss: string): string {
  const {
    personal,
    visibility = {},
    sectionOrder,
    education = [],
    experience = [],
    projects = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
  } = resume;

  const order = getSectionOrder(sectionOrder);
  const renderHeader = (title: string) => `
    <div class="trad-sec-head">
      <div class="trad-sec-title">${escapeHtml(title)}</div>
      <div class="trad-sec-line"></div>
    </div>
  `;

  const bioRows =
    visibility.showPersonalSection !== false
      ? [
          visibility.showFatherName !== false
            ? { label: "Father's Name", value: personal.fatherName }
            : { label: '', value: '' },
          { label: 'Date of Birth', value: personal.dob },
          { label: 'Gender', value: personal.gender },
          { label: 'Nationality', value: personal.nationality },
          { label: 'Marital Status', value: personal.maritalStatus },
          { label: 'Languages Known', value: personal.languages },
        ].filter((b) => b.label && b.value)
      : [];

  const renderSection = (key: string): string => {
    switch (key) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective
          ? `<div class="trad-sec">
              ${renderHeader('CAREER OBJECTIVE')}
              <div class="trad-body">${formatInlineHtml(personal.objective)}</div>
            </div>`
          : '';

      case 'education':
        return visibility.showEducation !== false && education.length > 0
          ? `<div class="trad-sec">
              ${renderHeader('ACADEMIC QUALIFICATION')}
              <table class="trad-table">
                <thead>
                  <tr>
                    <th style="width:36px;text-align:center;">#</th>
                    <th>Qualification</th>
                    <th>Board / University</th>
                    <th style="width:52px;text-align:center;">Year</th>
                    <th style="width:68px;text-align:center;">% / CGPA</th>
                  </tr>
                </thead>
                <tbody>
                  ${education
                    .map(
                      (item, idx) => `<tr class="avoid-break">
                        <td style="text-align:center;">${idx + 1}</td>
                        <td style="font-weight:600;">${escapeHtml(item.qualification)}</td>
                        <td>${escapeHtml(item.board)}</td>
                        <td style="text-align:center;">${escapeHtml(item.year)}</td>
                        <td style="text-align:center;">${escapeHtml(item.percentage)}</td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>`
          : '';

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0
          ? `<div class="trad-sec">
              ${renderHeader('WORK EXPERIENCE')}
              ${experience
                .map(
                  (exp) => `<div class="avoid-break" style="margin-bottom:7px;">
                    <div class="row-between">
                      <span class="trad-item-title">${escapeHtml(exp.company || exp.role)}</span>
                      ${exp.duration ? `<span class="trad-duration">${escapeHtml(exp.duration)}</span>` : ''}
                    </div>
                    ${
                      exp.role && exp.company
                        ? `<div class="trad-role">${escapeHtml(exp.role)}${exp.location ? ` – ${escapeHtml(exp.location)}` : ''}</div>`
                        : ''
                    }
                    ${
                      exp.points && exp.points.length > 0
                        ? renderBulletListHtml(exp.points, '•', '#000000', '#111827', 9.5)
                        : exp.description
                        ? `<div class="trad-body">${formatInlineHtml(exp.description)}</div>`
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0
          ? `<div class="trad-sec">
              ${renderHeader('PROJECTS')}
              ${projects
                .map(
                  (proj) => `<div class="avoid-break" style="margin-bottom:7px;">
                    <div class="row-between">
                      <span class="trad-item-title">${escapeHtml(proj.title)}${proj.techStack ? ` (${escapeHtml(proj.techStack)})` : ''}</span>
                      ${proj.duration ? `<span class="trad-duration">${escapeHtml(proj.duration)}</span>` : ''}
                    </div>
                    ${renderProjectLinkHtml(proj.link)}
                    ${
                      proj.points && proj.points.length > 0
                        ? renderBulletListHtml(proj.points, '•', '#000000', '#111827', 9.5)
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'skills':
        if (visibility.showSkills === false || (skillGroups.length === 0 && skills.length === 0)) {
          return '';
        }
        return `<div class="trad-sec">
          ${renderHeader('SKILLS & PROFICIENCIES')}
          ${
            skillGroups.length > 0
              ? skillGroups
                  .map(
                    (sg) =>
                      `<div class="trad-body"><strong>${escapeHtml(sg.category)}:</strong> ${escapeHtml(sg.skills)}</div>`
                  )
                  .join('')
              : `<div class="trad-body">• ${skills.map((s) => escapeHtml(s.name)).join(' &nbsp;&nbsp;• ')}</div>`
          }
        </div>`;

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0
          ? `<div class="trad-sec">
              ${renderHeader('CERTIFICATIONS')}
              ${renderCertificationsHtml(certifications, '•', '#000000', '#111827', 9.5)}
            </div>`
          : '';

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0
          ? `<div class="trad-sec">
              ${renderHeader('ACHIEVEMENTS & HONORS')}
              ${renderBulletListHtml(
                achievements.map((a) => a.text),
                '•',
                '#000000',
                '#111827',
                9.5
              )}
            </div>`
          : '';

      default:
        return '';
    }
  };

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    .trad-header { margin-bottom: 8px; }
    .trad-name { font-size: 17.5pt; font-weight: 800; color: #000000; }
    .trad-job { font-size: 10pt; font-weight: 700; color: #4b5563; text-transform: uppercase; margin-top: 2px; }
    .trad-info { font-size: 9.5pt; color: #111827; margin-top: 2px; }
    .trad-divider { height: 1.5px; background: #1f2937; margin: 8px 0 10px 0; }
    .trad-sec { margin-bottom: 10px; }
    .trad-sec-head { margin-bottom: 6px; break-after: avoid; page-break-after: avoid; }
    .trad-sec-title { font-size: 10pt; font-weight: 800; color: #1e3a8a; letter-spacing: 0.5px; }
    .trad-sec-line { height: 1px; background: #93c5fd; margin-top: 2px; }
    .trad-body { font-size: 9.5pt; color: #111827; line-height: 1.45; }
    .trad-item-title { font-size: 10pt; font-weight: 700; color: #000000; }
    .trad-duration { font-size: 9pt; font-style: italic; color: #4b5563; white-space: nowrap; }
    .trad-role { font-size: 9.5pt; font-style: italic; color: #374151; margin-bottom: 2px; }
    table.trad-table { width: 100%; border-collapse: collapse; margin-top: 4px; border: 1px solid #cbd5e1; border-radius: 4px; }
    table.trad-table th { background: #f1f5f9; font-size: 8.5pt; font-weight: 700; color: #0f172a; text-align: left; padding: 5px 6px; border-bottom: 1px solid #e2e8f0; }
    table.trad-table td { font-size: 8.5pt; color: #1e293b; padding: 5px 6px; border-bottom: 1px solid #e2e8f0; }
    table.bio-table { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 9.5pt; }
    table.bio-table td { padding: 2px 0; vertical-align: top; }
    .bio-lbl { width: 135px; font-weight: 600; color: #334155; }
    .bio-col { width: 14px; color: #334155; }
    .bio-val { color: #0f172a; }
    .decl-text { font-size: 9pt; font-style: italic; color: #475569; line-height: 1.4; }
    .trad-footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 14px; font-size: 9pt; color: #334155; }
    .trad-sign-name { font-size: 9.5pt; font-weight: 700; color: #000000; text-align: center; }
    .trad-sign-lbl { font-size: 8pt; font-style: italic; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <div class="trad-header">
    <div class="trad-name">${escapeHtml(personal.fullName || 'Your Name')}</div>
    ${resume.jobTitle ? `<div class="trad-job">${escapeHtml(resume.jobTitle)}</div>` : ''}
    ${visibility.showAddress !== false && personal.address ? `<div class="trad-info">${escapeHtml(personal.address)}</div>` : ''}
    ${visibility.showPhone !== false && personal.phone ? `<div class="trad-info">Mob No. : ${escapeHtml(personal.phone)}</div>` : ''}
    ${
      visibility.showEmail !== false && personal.email
        ? `<div class="trad-info">Email Id : ${renderHtmlLink(`mailto:${personal.email.trim()}`, personal.email.trim())}</div>`
        : ''
    }
    ${
      (personal.customLinks || []).filter((l) => l.url || l.label).length > 0
        ? `<div class="trad-info">${(personal.customLinks || [])
            .filter((l) => l.url || l.label)
            .map((l) => {
              const href = normalizeExternalUrl(l.url);
              const label = getLinkDisplayLabel(l.url, l.label, 'Link');
              return href ? renderHtmlLink(href, label) : escapeHtml(label);
            })
            .join(' &nbsp;|&nbsp; ')}</div>`
        : ''
    }
  </div>
  <div class="trad-divider"></div>

  ${order.map(renderSection).join('')}
  ${renderCustomSectionsHtml(resume, renderHeader, 'trad-sec', 'font-size:9.5pt;color:#111827;line-height:1.45;', true)}

  ${
    bioRows.length > 0
      ? `<div class="trad-sec avoid-break">
          ${renderHeader('PERSONAL DETAILS')}
          <table class="bio-table">
            ${bioRows
              .map(
                (r) => `<tr>
                  <td class="bio-lbl">${escapeHtml(r.label)}</td>
                  <td class="bio-col">:</td>
                  <td class="bio-val">${escapeHtml(r.value)}</td>
                </tr>`
              )
              .join('')}
          </table>
        </div>`
      : ''
  }

  <div class="trad-sec avoid-break" style="margin-top:12px;">
    <div class="decl-text">${escapeHtml(
      personal.declaration ||
        'I hereby declare that the above information given by me is true to best of my Knowledge.'
    )}</div>
    <div class="trad-footer">
      <div>
        <div>Date: ${escapeHtml(personal.date || '')}</div>
        <div>Place: ${escapeHtml(personal.place || '')}</div>
      </div>
      <div>
        <div class="trad-sign-name">${escapeHtml(personal.fullName || 'Candidate Signature')}</div>
        <div class="trad-sign-lbl">(Signature)</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildExecutiveHtml(resume: ResumeData, baseCss: string): string {
  const {
    personal,
    visibility = {},
    sectionOrder,
    experience = [],
    projects = [],
    education = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
  } = resume;

  const order = getSectionOrder(sectionOrder);
  const contactHtmlItems = renderContactItemsHtml(buildHeaderContactParts(resume, false));
  const renderHeader = (title: string) => `
    <div class="exec-sec-head">
      <div class="exec-sec-title">${escapeHtml(title)}</div>
    </div>
  `;

  const renderSection = (key: string): string => {
    switch (key) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective
          ? `<div class="exec-sec">
              ${renderHeader('EXECUTIVE PROFILE')}
              <div class="exec-body">${formatInlineHtml(personal.objective)}</div>
            </div>`
          : '';

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0
          ? `<div class="exec-sec">
              ${renderHeader('LEADERSHIP EXPERIENCE')}
              ${experience
                .map(
                  (exp) => `<div class="avoid-break" style="margin-bottom:8px;">
                    <div class="row-between">
                      <span class="exec-item-title">${escapeHtml(exp.role || exp.company)}</span>
                      <span class="exec-duration">${escapeHtml(exp.duration || '')}</span>
                    </div>
                    ${
                      exp.company
                        ? `<div class="exec-company">${escapeHtml(exp.company)}${exp.location ? ` • ${escapeHtml(exp.location)}` : ''}</div>`
                        : ''
                    }
                    ${
                      exp.points && exp.points.length > 0
                        ? renderBulletListHtml(exp.points, '•', '#0f172a', '#111827', 9.5)
                        : exp.description
                        ? `<div class="exec-body">${formatInlineHtml(exp.description)}</div>`
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'skills':
        if (visibility.showSkills === false || (skillGroups.length === 0 && skills.length === 0)) {
          return '';
        }
        return `<div class="exec-sec">
          ${renderHeader('CORE COMPETENCIES')}
          ${
            skillGroups.length > 0
              ? `<div style="margin-bottom:${skills.length > 0 ? '6px' : '0'};">
                  ${skillGroups
                    .map(
                      (sg) =>
                        `<div style="font-size:9.5pt;color:#1f2937;margin-top:2px;"><strong style="color:#0f172a;">${escapeHtml(sg.category)}:</strong> ${escapeHtml(sg.skills)}</div>`
                    )
                    .join('')}
                </div>`
              : ''
          }
          ${
            skills.length > 0
              ? `<div class="exec-chips">${skills
                  .map((s) => `<span class="exec-chip">${escapeHtml(s.name)}</span>`)
                  .join('')}</div>`
              : ''
          }
        </div>`;

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0
          ? `<div class="exec-sec">
              ${renderHeader('STRATEGIC INITIATIVES & PROJECTS')}
              ${projects
                .map(
                  (proj) => `<div class="avoid-break" style="margin-bottom:7px;">
                    <div class="row-between">
                      <span class="exec-item-title">${escapeHtml(proj.title)}${
                        proj.techStack
                          ? ` <span style="font-weight:400;font-style:italic;color:#4b5563;">| ${escapeHtml(proj.techStack)}</span>`
                          : ''
                      }</span>
                      ${proj.duration ? `<span class="exec-duration">${escapeHtml(proj.duration)}</span>` : ''}
                    </div>
                    ${renderProjectLinkHtml(proj.link)}
                    ${
                      proj.points && proj.points.length > 0
                        ? renderBulletListHtml(proj.points, '•', '#0f172a', '#111827', 9.5)
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'education':
        return visibility.showEducation !== false && education.length > 0
          ? `<div class="exec-sec">
              ${renderHeader('EDUCATION')}
              ${education
                .map(
                  (edu) => `<div class="avoid-break" style="margin-bottom:5px;">
                    <div class="row-between">
                      <span class="exec-deg">${escapeHtml(edu.qualification)}</span>
                      <span class="exec-duration">${escapeHtml(edu.year || '')}</span>
                    </div>
                    <div class="row-between">
                      <span class="exec-board">${escapeHtml(edu.board)}</span>
                      ${edu.percentage ? `<span class="exec-grade">${escapeHtml(edu.percentage)}</span>` : ''}
                    </div>
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0
          ? `<div class="exec-sec">
              ${renderHeader('CREDENTIALS & CERTIFICATIONS')}
              ${renderCertificationsHtml(certifications, '•', '#0f172a', '#111827', 9.5)}
            </div>`
          : '';

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0
          ? `<div class="exec-sec">
              ${renderHeader('KEY ACHIEVEMENTS')}
              ${renderBulletListHtml(
                achievements.map((a) => a.text),
                '•',
                '#0f172a',
                '#111827',
                9.5
              )}
            </div>`
          : '';

      default:
        return '';
    }
  };

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    .exec-header { border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
    .exec-name { font-size: 19pt; font-weight: 800; color: #0f172a; }
    .exec-job { font-size: 10.5pt; font-weight: 700; color: #475569; margin-top: 2px; }
    .exec-contact { font-size: 9pt; color: #334155; margin-top: 4px; display: flex; flex-wrap: wrap; gap: 8px; }
    .exec-sec { margin-bottom: 10px; }
    .exec-sec-head { background: #f8fafc; border-left: 3px solid #0f172a; padding: 3px 7px; margin-bottom: 6px; break-after: avoid; page-break-after: avoid; }
    .exec-sec-title { font-size: 9.5pt; font-weight: 800; color: #0f172a; letter-spacing: 0.5px; }
    .exec-body { font-size: 9.5pt; color: #111827; line-height: 1.45; text-align: justify; }
    .exec-item-title { font-size: 10pt; font-weight: 700; color: #0f172a; }
    .exec-duration { font-size: 9pt; font-style: italic; color: #374151; white-space: nowrap; }
    .exec-company { font-size: 9.5pt; font-weight: 600; color: #374151; margin-bottom: 2px; }
    .exec-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .exec-chip { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 12px; padding: 2px 8px; font-size: 8.5pt; font-weight: 600; color: #1e293b; }
    .exec-deg { font-size: 10pt; font-weight: 700; color: #000000; }
    .exec-board { font-size: 9pt; font-style: italic; color: #374151; }
    .exec-grade { font-size: 9pt; font-weight: 600; color: #374151; white-space: nowrap; }
  </style>
</head>
<body>
  <div class="exec-header">
    <div class="exec-name">${escapeHtml(personal.fullName || 'Executive Candidate')}</div>
    ${resume.jobTitle ? `<div class="exec-job">${escapeHtml(resume.jobTitle)}</div>` : ''}
    ${
      contactHtmlItems.length > 0
        ? `<div class="exec-contact">${contactHtmlItems
            .map((infoHtml, idx) => `<span>${idx > 0 ? `• &nbsp;${infoHtml}` : infoHtml}</span>`)
            .join('')}</div>`
        : ''
    }
  </div>
  ${order.map(renderSection).join('')}
  ${renderCustomSectionsHtml(resume, renderHeader, 'exec-sec', 'font-size:9.5pt;color:#111827;line-height:1.45;text-align:justify;', true)}
</body>
</html>`;
}

function buildMinimalHtml(resume: ResumeData, baseCss: string): string {
  const {
    personal,
    visibility = {},
    sectionOrder,
    education = [],
    experience = [],
    projects = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
  } = resume;

  const order = getSectionOrder(sectionOrder);
  const contactHtmlItems = renderContactItemsHtml(buildHeaderContactParts(resume, false));
  const renderHeader = (title: string) => `<div class="min-sec-title">${escapeHtml(title)}</div>`;

  const renderSection = (key: string): string => {
    switch (key) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective
          ? `<div class="min-sec">
              ${renderHeader('OVERVIEW')}
              <div class="min-body">${formatInlineHtml(personal.objective)}</div>
            </div>`
          : '';

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0
          ? `<div class="min-sec">
              ${renderHeader('EXPERIENCE')}
              ${experience
                .map(
                  (exp) => `<div class="avoid-break" style="margin-bottom:8px;">
                    <div class="row-between">
                      <span class="min-role">${escapeHtml(exp.role || '')}${
                        exp.company ? `<span class="min-comp"> — ${escapeHtml(exp.company)}</span>` : ''
                      }</span>
                      ${exp.duration ? `<span class="min-dur">${escapeHtml(exp.duration)}</span>` : ''}
                    </div>
                    ${exp.location ? `<div class="min-sub">${escapeHtml(exp.location)}</div>` : ''}
                    ${
                      exp.points && exp.points.length > 0
                        ? renderBulletListHtml(exp.points, '—', '#71717a', '#3f3f46', 9)
                        : exp.description
                        ? `<div class="min-body">${formatInlineHtml(exp.description)}</div>`
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0
          ? `<div class="min-sec">
              ${renderHeader('PROJECTS')}
              ${projects
                .map(
                  (proj) => `<div class="avoid-break" style="margin-bottom:8px;">
                    <div class="row-between">
                      <span class="min-role">${escapeHtml(proj.title)}${
                        proj.techStack ? `<span class="min-comp"> · ${escapeHtml(proj.techStack)}</span>` : ''
                      }</span>
                      ${proj.duration ? `<span class="min-dur">${escapeHtml(proj.duration)}</span>` : ''}
                    </div>
                    ${renderProjectLinkHtml(proj.link, 'min-sub')}
                    ${
                      proj.points && proj.points.length > 0
                        ? renderBulletListHtml(proj.points, '—', '#71717a', '#3f3f46', 9)
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'skills':
        if (visibility.showSkills === false || (skillGroups.length === 0 && skills.length === 0)) {
          return '';
        }
        return `<div class="min-sec">
          ${renderHeader('CORE SKILLS')}
          ${
            skillGroups.length > 0
              ? skillGroups
                  .map(
                    (sg) =>
                      `<div class="min-body" style="margin-top:2px;"><strong style="color:#18181b;">${escapeHtml(sg.category)}:</strong> ${escapeHtml(sg.skills)}</div>`
                  )
                  .join('')
              : `<div class="min-body">${skills.map((s) => escapeHtml(s.name)).join(', ')}</div>`
          }
        </div>`;

      case 'education':
        return visibility.showEducation !== false && education.length > 0
          ? `<div class="min-sec">
              ${renderHeader('EDUCATION')}
              ${education
                .map(
                  (edu) => `<div class="avoid-break" style="margin-bottom:6px;">
                    <div class="row-between">
                      <span class="min-role">${escapeHtml(edu.qualification)}</span>
                      <span class="min-dur">${escapeHtml(edu.year || '')}</span>
                    </div>
                    <div class="min-sub">${escapeHtml(edu.board)}${edu.percentage ? ` &nbsp;•&nbsp; ${escapeHtml(edu.percentage)}` : ''}</div>
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0
          ? `<div class="min-sec">
              ${renderHeader('CERTIFICATIONS')}
              ${renderCertificationsHtml(certifications, '—', '#71717a', '#3f3f46', 9)}
            </div>`
          : '';

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0
          ? `<div class="min-sec">
              ${renderHeader('ACHIEVEMENTS')}
              ${renderBulletListHtml(
                achievements.map((a) => a.text),
                '—',
                '#71717a',
                '#3f3f46',
                9
              )}
            </div>`
          : '';

      default:
        return '';
    }
  };

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    .min-header { margin-bottom: 12px; }
    .min-name { font-size: 20pt; font-weight: 300; color: #09090b; letter-spacing: -0.4px; }
    .min-role-top { font-size: 10pt; font-weight: 500; color: #52525b; margin-top: 2px; }
    .min-contact { font-size: 8.5pt; color: #71717a; margin-top: 5px; }
    .min-divider { height: 1px; background: #e4e4e7; margin-top: 10px; }
    .min-sec { margin-bottom: 12px; }
    .min-sec-title { font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px; color: #71717a; margin-bottom: 5px; break-after: avoid; page-break-after: avoid; }
    .min-body { font-size: 9pt; color: #3f3f46; line-height: 1.5; }
    .min-role { font-size: 9.5pt; font-weight: 600; color: #111827; }
    .min-comp { font-weight: 400; color: #6b7280; }
    .min-dur { font-size: 8.5pt; color: #9ca3af; white-space: nowrap; }
    .min-sub { font-size: 8.5pt; color: #6b7280; margin-top: 1px; margin-bottom: 2px; }
  </style>
</head>
<body>
  <div class="min-header">
    <div class="min-name">${escapeHtml(personal.fullName || 'Candidate Name')}</div>
    ${resume.jobTitle ? `<div class="min-role-top">${escapeHtml(resume.jobTitle)}</div>` : ''}
    ${contactHtmlItems.length > 0 ? `<div class="min-contact">${contactHtmlItems.join(' &nbsp;&nbsp;•&nbsp;&nbsp; ')}</div>` : ''}
    <div class="min-divider"></div>
  </div>
  ${order.map(renderSection).join('')}
  ${renderCustomSectionsHtml(resume, renderHeader, 'min-sec', 'font-size:9pt;color:#3f3f46;line-height:1.5;', true)}
</body>
</html>`;
}

function buildTechCompactHtml(resume: ResumeData, baseCss: string): string {
  const {
    personal,
    visibility = {},
    sectionOrder,
    education = [],
    experience = [],
    projects = [],
    certifications = [],
    achievements = [],
    skills = [],
    skillGroups = [],
  } = resume;

  const order = getSectionOrder(sectionOrder);
  const contactHtmlItems = renderContactItemsHtml(buildHeaderContactParts(resume, false));
  const renderHeader = (title: string) => `
    <div class="tech-sec-head">
      <div class="tech-sec-title">${escapeHtml(title)}</div>
    </div>
  `;

  const renderSection = (key: string): string => {
    switch (key) {
      case 'summary':
        return visibility.showObjective !== false && personal.objective
          ? `<div class="tech-sec">
              ${renderHeader('SUMMARY')}
              <div class="tech-body">${formatInlineHtml(personal.objective)}</div>
            </div>`
          : '';

      case 'skills':
        if (visibility.showSkills === false || (skillGroups.length === 0 && skills.length === 0)) {
          return '';
        }
        return `<div class="tech-sec">
          ${renderHeader('SKILLS & TECH STACK')}
          ${
            skillGroups.length > 0
              ? `<div style="margin-bottom:${skills.length > 0 ? '6px' : '0'};">
                  ${skillGroups
                    .map(
                      (sg) =>
                        `<div style="font-size:9pt;color:#1f2937;margin-top:2px;"><strong style="color:#1e1b4b;">${escapeHtml(sg.category)}:</strong> ${escapeHtml(sg.skills)}</div>`
                    )
                    .join('')}
                </div>`
              : ''
          }
          ${
            skills.length > 0
              ? `<div class="tech-chips">${skills
                  .map((s) => `<span class="tech-chip">${escapeHtml(s.name)}</span>`)
                  .join('')}</div>`
              : ''
          }
        </div>`;

      case 'experience':
        return visibility.showExperience !== false && experience.length > 0
          ? `<div class="tech-sec">
              ${renderHeader('ENGINEERING EXPERIENCE')}
              ${experience
                .map(
                  (exp) => `<div class="avoid-break" style="margin-bottom:7px;">
                    <div class="row-between">
                      <span class="tech-item-title">${escapeHtml(exp.role || '')}${exp.company ? ` @ ${escapeHtml(exp.company)}` : ''}</span>
                      ${exp.duration ? `<span class="tech-dur">${escapeHtml(exp.duration)}</span>` : ''}
                    </div>
                    ${exp.location ? `<div class="tech-meta">${escapeHtml(exp.location)}</div>` : ''}
                    ${
                      exp.points && exp.points.length > 0
                        ? renderBulletListHtml(exp.points, '▸', '#4f46e5', '#1f2937', 9)
                        : exp.description
                        ? `<div class="tech-body">${formatInlineHtml(exp.description)}</div>`
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'projects':
        return visibility.showProjects !== false && projects.length > 0
          ? `<div class="tech-sec">
              ${renderHeader('TECHNICAL PROJECTS')}
              ${projects
                .map(
                  (proj) => `<div class="avoid-break" style="margin-bottom:7px;">
                    <div class="row-between">
                      <span class="tech-item-title" style="color:#111827;">${escapeHtml(proj.title)}</span>
                      ${proj.duration ? `<span class="tech-dur">${escapeHtml(proj.duration)}</span>` : ''}
                    </div>
                    ${proj.techStack ? `<div class="tech-stack">[${escapeHtml(proj.techStack)}]</div>` : ''}
                    ${renderProjectLinkHtml(proj.link)}
                    ${
                      proj.points && proj.points.length > 0
                        ? renderBulletListHtml(proj.points, '▸', '#4f46e5', '#1f2937', 9)
                        : ''
                    }
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'education':
        return visibility.showEducation !== false && education.length > 0
          ? `<div class="tech-sec">
              ${renderHeader('EDUCATION')}
              ${education
                .map(
                  (edu) => `<div class="avoid-break" style="margin-bottom:5px;">
                    <div class="row-between">
                      <span class="tech-edu-deg">${escapeHtml(edu.qualification)}</span>
                      <span class="tech-dur">${escapeHtml(edu.year || '')}</span>
                    </div>
                    <div class="tech-meta">${escapeHtml(edu.board)}${edu.percentage ? ` &nbsp;•&nbsp; ${escapeHtml(edu.percentage)}` : ''}</div>
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      case 'certifications':
        return visibility.showCertifications !== false && certifications.length > 0
          ? `<div class="tech-sec">
              ${renderHeader('CERTIFICATIONS')}
              ${renderCertificationsHtml(certifications, '▸', '#4f46e5', '#1f2937', 9)}
            </div>`
          : '';

      case 'achievements':
        return visibility.showAchievements !== false && achievements.length > 0
          ? `<div class="tech-sec">
              ${renderHeader('ACHIEVEMENTS')}
              ${renderBulletListHtml(
                achievements.map((a) => a.text),
                '▸',
                '#4f46e5',
                '#1f2937',
                9
              )}
            </div>`
          : '';

      default:
        return '';
    }
  };

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    .tech-header { border-left: 4px solid #4f46e5; padding-left: 12px; margin-bottom: 14px; }
    .tech-name { font-size: 18pt; font-weight: 800; color: #1e1b4b; text-transform: uppercase; letter-spacing: 0.4px; }
    .tech-role { font-size: 9.5pt; font-weight: 700; color: #4f46e5; text-transform: uppercase; margin-top: 2px; }
    .tech-contact { font-size: 8.5pt; color: #4b5563; margin-top: 4px; }
    .tech-sec { margin-bottom: 11px; }
    .tech-sec-head { border-bottom: 1.5px solid #e0e7ff; padding-bottom: 2px; margin-bottom: 6px; break-after: avoid; page-break-after: avoid; }
    .tech-sec-title { font-size: 9.5pt; font-weight: 800; color: #4f46e5; text-transform: uppercase; letter-spacing: 0.5px; }
    .tech-body { font-size: 9pt; color: #1f2937; line-height: 1.45; }
    .tech-chips { display: flex; flex-wrap: wrap; gap: 5px; }
    .tech-chip { background: #eef2ff; border-radius: 5px; padding: 3px 8px; font-size: 8.5pt; font-weight: 700; color: #4338ca; }
    .tech-item-title { font-size: 9.5pt; font-weight: 700; color: #1e1b4b; }
    .tech-dur { font-size: 8.5pt; font-weight: 700; color: #4f46e5; white-space: nowrap; }
    .tech-stack { font-size: 8.5pt; font-weight: 600; color: #4f46e5; margin-top: 1px; margin-bottom: 2px; }
    .tech-edu-deg { font-size: 9.5pt; font-weight: 700; color: #111827; }
    .tech-meta { font-size: 8.5pt; color: #4b5563; margin-top: 1px; }
  </style>
</head>
<body>
  <div class="tech-header">
    <div class="tech-name">${escapeHtml(personal.fullName || 'Candidate Name')}</div>
    ${resume.jobTitle ? `<div class="tech-role">${escapeHtml(resume.jobTitle)}</div>` : ''}
    ${contactHtmlItems.length > 0 ? `<div class="tech-contact">${contactHtmlItems.join(' &nbsp;|&nbsp; ')}</div>` : ''}
  </div>
  ${order.map(renderSection).join('')}
  ${renderCustomSectionsHtml(resume, renderHeader, 'tech-sec', 'font-size:9pt;color:#1f2937;line-height:1.45;', true)}
</body>
</html>`;
}

export const generateResumeHtml = (resume: ResumeData): string => {
  const templateId = resume.templateId || 'classic_ats';

  const baseCss = `
    @page { size: A4; margin: 12mm 14mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #111827; background: #ffffff; font-size: 9.5pt; line-height: 1.4; width: 100%; }
    a, a.resume-link { color: #2563eb; text-decoration: underline; text-underline-offset: 2px; }
    .row-between { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
    .bullet-row { display: flex; align-items: flex-start; margin-top: 2px; line-height: 1.45; }
    .bullet-sym { margin-right: 6px; flex-shrink: 0; }
    .bullet-txt { flex: 1; }
    .link-sub { font-size: 8.5pt; color: #2563eb; margin-bottom: 2px; }
    .avoid-break { break-inside: avoid; page-break-inside: avoid; }
  `;

  switch (templateId) {
    case 'traditional':
      return buildTraditionalHtml(resume, baseCss);
    case 'executive':
      return buildExecutiveHtml(resume, baseCss);
    case 'minimal':
      return buildMinimalHtml(resume, baseCss);
    case 'tech_compact':
      return buildTechCompactHtml(resume, baseCss);
    case 'classic_ats':
    default:
      return buildClassicAtsHtml(resume, baseCss);
  }
};

export const generatePdfFile = async (resume: ResumeData): Promise<string> => {
  if (Platform.OS === 'web') {
    return 'web-print-ready';
  }
  const html = generateResumeHtml(resume);
  const { uri } = await Print.printToFileAsync({
    html,
    width: 595,
    height: 842,
  });

  // printToFileAsync already writes a PDF in the app cache. Android exposes
  // this URI to Sharing/SAF directly, but its Print subdirectory is not always
  // readable by a subsequent FileSystem.copyAsync call in Expo Go.
  return uri;
};

export const printResume = async (resume: ResumeData): Promise<void> => {
  const html = generateResumeHtml(resume);
  await Print.printAsync({ html });
};

/**
 * High-Level System Download Engine
 * Asks the user for the download location on Android via StorageAccessFramework (native folder picker)
 * Falls back to native Sharing (with "Save to Files" / Drive / Device) on iOS & Android
 */
export const downloadResumePdf = async (
  resume: ResumeData,
  existingPdfUri?: string
): Promise<{ success: boolean; uri?: string; savedToDirectory?: boolean }> => {
  try {
    if (Platform.OS === 'web') {
      await Print.printAsync({ html: generateResumeHtml(resume) });
      return { success: true };
    }

    const rawName = (resume.personal.fullName || 'My_Resume')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_');
    const pdfFilename = `${rawName || 'My_Resume'}.pdf`;

    const pdfUri = existingPdfUri || (await generatePdfFile(resume));

    // 1. Android Native Storage Picker: Ask user which folder they want to save to
    if (Platform.OS === 'android' && StorageAccessFramework) {
      try {
        const permissions = await StorageAccessFramework.requestDirectoryPermissionsAsync();
        if (permissions.granted) {
          const base64Data = await FileSystem.readAsStringAsync(pdfUri, {
            encoding: FileSystem.EncodingType.Base64,
          });

          const createdFileUri = await StorageAccessFramework.createFileAsync(
            permissions.directoryUri,
            pdfFilename,
            'application/pdf'
          );

          await FileSystem.writeAsStringAsync(createdFileUri, base64Data, {
            encoding: FileSystem.EncodingType.Base64,
          });

          Alert.alert(
            'Resume Downloaded! 🎉',
            `Your resume has been saved as "${pdfFilename}" to your chosen folder.`,
            [
              {
                text: 'View / Share',
                onPress: async () => {
                  if (await Sharing.isAvailableAsync()) {
                    await Sharing.shareAsync(pdfUri, {
                      mimeType: 'application/pdf',
                      dialogTitle: 'Share your resume PDF',
                      UTI: 'com.adobe.pdf',
                    });
                  }
                },
              },
              { text: 'Done', style: 'default' },
            ]
          );

          return { success: true, uri: createdFileUri, savedToDirectory: true };
        }
      } catch (safErr) {
        console.warn('StorageAccessFramework notice, falling back to system sharing:', safErr);
      }
    }

    // 2. iOS or Android Fallback: Native system share sheet (includes "Save to Files" / Google Drive / Device)
    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(pdfUri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Save or Share Resume PDF',
        UTI: 'com.adobe.pdf',
      });
      return { success: true, uri: pdfUri };
    } else {
      // 3. Ultimate Fallback: System Print Dialog (built-in Save as PDF)
      await Print.printAsync({ html: generateResumeHtml(resume) });
      return { success: true, uri: pdfUri };
    }
  } catch (err: any) {
    console.error('downloadResumePdf error:', err);
    try {
      await Print.printAsync({ html: generateResumeHtml(resume) });
      return { success: true };
    } catch {
      Alert.alert('Download Error', err.message || 'Unable to download resume PDF.');
      return { success: false };
    }
  }
};

export const shareResumePdf = async (resume: ResumeData): Promise<void> => {
  return downloadResumePdf(resume).then(() => {});
};
