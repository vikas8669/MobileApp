import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform, Alert } from 'react-native';
import { ResumeData } from '../types/resume';

const { StorageAccessFramework } = FileSystem;

function escapeHtml(text?: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatBulletText(text: string): string {
  if (!text) return '';
  // Convert markdown **bold** to <strong>bold</strong>
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');
}

export const generateResumeHtml = (resume: ResumeData): string => {
  const templateId = resume.templateId || 'classic_ats';
  const { personal, education = [], experience = [], projects = [], certifications = [], skills = [], customSections = [] } = resume;

  // Base CSS for A4 print
  const baseCss = `
    @page { size: A4; margin: 12mm 15mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #111827; background: #fff; font-size: 10.5pt; line-height: 1.4; width: 100%; }
    h1, h2, h3, h4 { color: #000; }
    a { color: #2563eb; text-decoration: none; }
  `;

  if (templateId === 'classic_ats') {
    // CLASSIC ATS / LATEX SCHOLAR
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    .header-box { text-align: center; margin-bottom: 14px; border-bottom: 1.5px solid #000; padding-bottom: 10px; }
    .candidate-name { font-size: 20pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; }
    .contact-line { font-size: 9.5pt; color: #27272a; margin-top: 4px; }
    .sec-title { font-size: 11pt; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 2px; margin-top: 12px; margin-bottom: 6px; letter-spacing: 0.5px; }
    .item-header { display: flex; justify-content: space-between; font-weight: bold; font-size: 10pt; }
    .item-sub { display: flex; justify-content: space-between; font-style: italic; font-size: 9.5pt; color: #3f3f46; margin-bottom: 3px; }
    ul.points { margin-left: 18px; margin-top: 2px; margin-bottom: 6px; }
    ul.points li { font-size: 9.5pt; line-height: 1.35; margin-bottom: 2px; }
    .skills-line { font-size: 9.5pt; margin-bottom: 4px; }
  </style>
</head>
<body>
  <div class="header-box">
    <div class="candidate-name">${escapeHtml(personal.fullName || 'Candidate Name')}</div>
    <div class="contact-line">
      ${[personal.phone, personal.email, personal.address].filter(Boolean).map(escapeHtml).join(' | ')}
    </div>
  </div>

  ${personal.objective ? `
    <div class="sec-title">Professional Summary</div>
    <p style="font-size: 9.5pt; text-align: justify; margin-bottom: 8px;">${escapeHtml(personal.objective)}</p>
  ` : ''}

  ${skills.length > 0 ? `
    <div class="sec-title">Technical Skills</div>
    <div class="skills-line">
      <strong>Skills:</strong> ${skills.map(s => escapeHtml(s.name)).join(', ')}
    </div>
  ` : ''}

  ${experience.length > 0 ? `
    <div class="sec-title">Professional Experience</div>
    ${experience.map(exp => `
      <div style="margin-bottom: 8px;">
        <div class="item-header">
          <span>${escapeHtml(exp.company || 'Company')}</span>
          <span>${escapeHtml(exp.duration || '')}</span>
        </div>
        <div class="item-sub">
          <span>${escapeHtml(exp.role || '')}${exp.location ? ` – ${escapeHtml(exp.location)}` : ''}</span>
        </div>
        ${exp.points && exp.points.length > 0 ? `
          <ul class="points">
            ${exp.points.map(p => `<li>${formatBulletText(p)}</li>`).join('')}
          </ul>
        ` : exp.description ? `<p style="font-size: 9.5pt; margin-left: 6px;">${formatBulletText(exp.description)}</p>` : ''}
      </div>
    `).join('')}
  ` : ''}

  ${projects.length > 0 ? `
    <div class="sec-title">Projects</div>
    ${projects.map(proj => `
      <div style="margin-bottom: 6px;">
        <div class="item-header">
          <span>${escapeHtml(proj.title)} ${proj.techStack ? `<span style="font-weight: normal; font-size: 9pt; color: #4b5563;">| ${escapeHtml(proj.techStack)}</span>` : ''}</span>
          <span>${escapeHtml(proj.duration || '')}</span>
        </div>
        ${proj.points && proj.points.length > 0 ? `
          <ul class="points">
            ${proj.points.map(pt => `<li>${formatBulletText(pt)}</li>`).join('')}
          </ul>
        ` : ''}
      </div>
    `).join('')}
  ` : ''}

  ${education.length > 0 ? `
    <div class="sec-title">Education</div>
    ${education.map(edu => `
      <div style="margin-bottom: 5px;">
        <div class="item-header">
          <span>${escapeHtml(edu.qualification)}</span>
          <span>${escapeHtml(edu.year || '')}</span>
        </div>
        <div class="item-sub">
          <span>${escapeHtml(edu.board)}</span>
          ${edu.percentage ? `<span>${escapeHtml(edu.percentage)}</span>` : ''}
        </div>
      </div>
    `).join('')}
  ` : ''}

  ${certifications.length > 0 ? `
    <div class="sec-title">Certifications</div>
    <ul class="points">
      ${certifications.map(c => `
        <li><strong>${escapeHtml(c.name)}</strong>${c.issuer ? ` – ${escapeHtml(c.issuer)}` : ''}${c.date ? ` (${escapeHtml(c.date)})` : ''}</li>
      `).join('')}
    </ul>
  ` : ''}
</body>
</html>`;
  }

  if (templateId === 'executive') {
    // EXECUTIVE CORPORATE
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    .header-bar { background: #0f172a; color: #ffffff; padding: 18px 20px; border-radius: 4px; margin-bottom: 14px; }
    .candidate-name { font-size: 22pt; font-weight: 800; color: #ffffff; letter-spacing: 0.5px; }
    .header-sub { font-size: 11pt; color: #94a3b8; font-weight: 500; margin-top: 3px; }
    .contact-box { font-size: 9pt; color: #cbd5e1; margin-top: 8px; }
    .sec-header { font-size: 11pt; font-weight: bold; color: #0f172a; text-transform: uppercase; border-bottom: 2px solid #0f172a; padding-bottom: 3px; margin-top: 14px; margin-bottom: 8px; }
    .exp-title { font-size: 10.5pt; font-weight: bold; color: #1e293b; }
    .exp-meta { font-size: 9.5pt; color: #64748b; font-weight: 500; }
  </style>
</head>
<body>
  <div class="header-bar">
    <div class="candidate-name">${escapeHtml(personal.fullName || 'Candidate Name')}</div>
    ${resume.jobTitle ? `<div class="header-sub">${escapeHtml(resume.jobTitle)}</div>` : ''}
    <div class="contact-box">
      ${[personal.phone, personal.email, personal.address].filter(Boolean).map(escapeHtml).join(' &nbsp;•&nbsp; ')}
    </div>
  </div>

  ${personal.objective ? `
    <div class="sec-header">Executive Profile</div>
    <p style="font-size: 9.5pt; line-height: 1.45; text-align: justify; margin-bottom: 10px;">${escapeHtml(personal.objective)}</p>
  ` : ''}

  ${experience.length > 0 ? `
    <div class="sec-header">Professional Leadership & Experience</div>
    ${experience.map(exp => `
      <div style="margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between;">
          <span class="exp-title">${escapeHtml(exp.role || '')}</span>
          <span class="exp-meta">${escapeHtml(exp.duration || '')}</span>
        </div>
        <div class="exp-meta" style="margin-bottom: 4px;">${escapeHtml(exp.company || '')}${exp.location ? ` | ${escapeHtml(exp.location)}` : ''}</div>
        ${exp.points && exp.points.length > 0 ? `
          <ul style="margin-left: 18px; font-size: 9.5pt; line-height: 1.4;">
            ${exp.points.map(p => `<li>${formatBulletText(p)}</li>`).join('')}
          </ul>
        ` : exp.description ? `<p style="font-size: 9.5pt;">${formatBulletText(exp.description)}</p>` : ''}
      </div>
    `).join('')}
  ` : ''}

  ${skills.length > 0 ? `
    <div class="sec-header">Core Competencies</div>
    <div style="font-size: 9.5pt; line-height: 1.5; margin-bottom: 10px;">
      ${skills.map(s => `<span style="display: inline-block; background: #f1f5f9; padding: 2px 8px; border-radius: 3px; margin: 2px 4px 2px 0; font-weight: 500;">${escapeHtml(s.name)}</span>`).join('')}
    </div>
  ` : ''}

  ${education.length > 0 ? `
    <div class="sec-header">Education & Credentials</div>
    ${education.map(edu => `
      <div style="display: flex; justify-content: space-between; font-size: 9.5pt; margin-bottom: 4px;">
        <span><strong>${escapeHtml(edu.qualification)}</strong> – ${escapeHtml(edu.board)}</span>
        <span>${escapeHtml(edu.year || '')}</span>
      </div>
    `).join('')}
  ` : ''}
</body>
</html>`;
  }

  if (templateId === 'minimal') {
    // MINIMALIST CLEAN
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    body { font-family: -apple-system, system-ui, sans-serif; font-size: 10pt; color: #27272a; }
    .name-lead { font-size: 22pt; font-weight: 300; letter-spacing: -0.5px; color: #09090b; margin-bottom: 4px; }
    .contact-sub { font-size: 9pt; color: #71717a; margin-bottom: 16px; border-bottom: 1px solid #e4e4e7; padding-bottom: 10px; }
    .sec-block { margin-top: 14px; margin-bottom: 8px; }
    .sec-heading { font-size: 9.5pt; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #71717a; margin-bottom: 8px; }
  </style>
</head>
<body>
  <div class="name-lead">${escapeHtml(personal.fullName || 'Candidate Name')}</div>
  <div class="contact-sub">
    ${[personal.phone, personal.email, personal.address].filter(Boolean).map(escapeHtml).join(' &nbsp;/&nbsp; ')}
  </div>

  ${personal.objective ? `
    <div class="sec-block">
      <div class="sec-heading">About</div>
      <p style="font-size: 9.5pt; line-height: 1.5; text-align: justify;">${escapeHtml(personal.objective)}</p>
    </div>
  ` : ''}

  ${experience.length > 0 ? `
    <div class="sec-block">
      <div class="sec-heading">Experience</div>
      ${experience.map(exp => `
        <div style="margin-bottom: 10px;">
          <div style="display: flex; justify-content: space-between; font-weight: 600; font-size: 10pt; color: #18181b;">
            <span>${escapeHtml(exp.role || '')}</span>
            <span style="font-weight: 400; color: #71717a; font-size: 9pt;">${escapeHtml(exp.duration || '')}</span>
          </div>
          <div style="font-size: 9pt; color: #52525b; margin-bottom: 3px;">${escapeHtml(exp.company || '')}</div>
          ${exp.points && exp.points.length > 0 ? `
            <ul style="margin-left: 16px; font-size: 9.5pt; color: #3f3f46; line-height: 1.4;">
              ${exp.points.map(p => `<li>${formatBulletText(p)}</li>`).join('')}
            </ul>
          ` : exp.description ? `<p style="font-size: 9.5pt; color: #3f3f46;">${formatBulletText(exp.description)}</p>` : ''}
        </div>
      `).join('')}
    </div>
  ` : ''}

  ${skills.length > 0 ? `
    <div class="sec-block">
      <div class="sec-heading">Skills</div>
      <p style="font-size: 9.5pt; color: #3f3f46;">${skills.map(s => escapeHtml(s.name)).join(', ')}</p>
    </div>
  ` : ''}

  ${education.length > 0 ? `
    <div class="sec-block">
      <div class="sec-heading">Education</div>
      ${education.map(edu => `
        <div style="display: flex; justify-content: space-between; font-size: 9.5pt; margin-bottom: 4px;">
          <span><strong>${escapeHtml(edu.qualification)}</strong>, ${escapeHtml(edu.board)}</span>
          <span style="color: #71717a;">${escapeHtml(edu.year || '')}</span>
        </div>
      `).join('')}
    </div>
  ` : ''}
</body>
</html>`;
  }

  if (templateId === 'tech_compact') {
    // TECH MODERN / DEVELOPER
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    .top-box { border-left: 4px solid #4f46e5; padding-left: 12px; margin-bottom: 12px; }
    .dev-name { font-size: 20pt; font-weight: 800; color: #1e1b4b; }
    .dev-title { font-size: 11pt; color: #4f46e5; font-weight: 600; }
    .dev-meta { font-size: 9pt; color: #4b5563; margin-top: 4px; }
    .sec-tag { font-size: 10.5pt; font-weight: 700; color: #4f46e5; text-transform: uppercase; border-bottom: 1.5px solid #e0e7ff; padding-bottom: 2px; margin-top: 12px; margin-bottom: 6px; }
    .badge { display: inline-block; background: #eef2ff; color: #4338ca; padding: 2px 7px; border-radius: 4px; font-size: 8.5pt; font-weight: 600; margin: 2px 3px 2px 0; }
  </style>
</head>
<body>
  <div class="top-box">
    <div class="dev-name">${escapeHtml(personal.fullName || 'Candidate Name')}</div>
    <div class="dev-title">${escapeHtml(resume.jobTitle || 'Software Engineer')}</div>
    <div class="dev-meta">
      ${[personal.phone, personal.email, personal.address].filter(Boolean).map(escapeHtml).join(' | ')}
    </div>
  </div>

  ${personal.objective ? `
    <div class="sec-tag">Summary</div>
    <p style="font-size: 9.5pt; line-height: 1.4; margin-bottom: 8px;">${escapeHtml(personal.objective)}</p>
  ` : ''}

  ${skills.length > 0 ? `
    <div class="sec-tag">Technologies & Skills</div>
    <div style="margin-bottom: 8px;">
      ${skills.map(s => `<span class="badge">${escapeHtml(s.name)}</span>`).join('')}
    </div>
  ` : ''}

  ${projects.length > 0 ? `
    <div class="sec-tag">Technical Projects</div>
    ${projects.map(proj => `
      <div style="margin-bottom: 8px;">
        <div style="display: flex; justify-content: space-between; font-size: 10pt; font-weight: bold;">
          <span>${escapeHtml(proj.title)} ${proj.techStack ? `<span style="font-size: 8.5pt; color: #6366f1; font-weight: normal;">[${escapeHtml(proj.techStack)}]</span>` : ''}</span>
          <span style="font-size: 8.5pt; color: #6b7280;">${escapeHtml(proj.duration || '')}</span>
        </div>
        ${proj.points && proj.points.length > 0 ? `
          <ul style="margin-left: 16px; font-size: 9pt; line-height: 1.35; margin-top: 2px;">
            ${proj.points.map(pt => `<li>${formatBulletText(pt)}</li>`).join('')}
          </ul>
        ` : ''}
      </div>
    `).join('')}
  ` : ''}

  ${experience.length > 0 ? `
    <div class="sec-tag">Work Experience</div>
    ${experience.map(exp => `
      <div style="margin-bottom: 8px;">
        <div style="display: flex; justify-content: space-between; font-size: 9.5pt; font-weight: bold;">
          <span>${escapeHtml(exp.role || '')} &bull; ${escapeHtml(exp.company || '')}</span>
          <span style="font-size: 8.5pt; color: #6b7280; font-weight: normal;">${escapeHtml(exp.duration || '')}</span>
        </div>
        ${exp.points && exp.points.length > 0 ? `
          <ul style="margin-left: 16px; font-size: 9pt; line-height: 1.35; margin-top: 2px;">
            ${exp.points.map(p => `<li>${formatBulletText(p)}</li>`).join('')}
          </ul>
        ` : exp.description ? `<p style="font-size: 9pt;">${formatBulletText(exp.description)}</p>` : ''}
      </div>
    `).join('')}
  ` : ''}

  ${education.length > 0 ? `
    <div class="sec-tag">Education</div>
    ${education.map(edu => `
      <div style="display: flex; justify-content: space-between; font-size: 9.5pt; margin-bottom: 3px;">
        <span><strong>${escapeHtml(edu.qualification)}</strong> – ${escapeHtml(edu.board)}</span>
        <span>${escapeHtml(edu.year || '')}</span>
      </div>
    `).join('')}
  ` : ''}
</body>
</html>`;
  }

  // TRADITIONAL STANDARD (DEFAULT / FALLBACK)
  const educationRows = education.map((edu, idx) => `
    <tr>
      <td style="text-align: center; width: 45px; border: 1px solid #000; padding: 4px;">${idx + 1}</td>
      <td style="border: 1px solid #000; padding: 4px; font-weight: bold;">${escapeHtml(edu.qualification)}</td>
      <td style="border: 1px solid #000; padding: 4px;">${escapeHtml(edu.board)}</td>
      <td style="text-align: center; width: 65px; border: 1px solid #000; padding: 4px;">${escapeHtml(edu.year)}</td>
      <td style="text-align: center; width: 65px; border: 1px solid #000; padding: 4px;">${escapeHtml(edu.percentage)}</td>
    </tr>
  `).join('');

  const shouldShowBio =
    resume.visibility?.showFatherName !== false &&
    resume.visibility?.showPersonalSection !== false;

  const bioRows = (shouldShowBio
    ? [
        { label: "Father's Name", value: personal.fatherName },
        { label: "Date of Birth", value: personal.dob },
        { label: "Language Known", value: personal.languages },
        { label: "Gender", value: personal.gender },
        { label: "Nationality", value: personal.nationality },
        { label: "Marital Status", value: personal.maritalStatus },
      ]
    : []
  ).filter((b) => b.value);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${baseCss}
    .head-title { text-align: center; font-size: 20pt; font-weight: bold; letter-spacing: 2px; text-decoration: underline; margin-bottom: 14px; }
    .sec-banner { background: #d4d4d8; font-weight: bold; font-size: 11pt; padding: 3px 6px; margin-top: 12px; margin-bottom: 6px; text-transform: uppercase; border: 1px solid #71717a; }
    table.data-table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
  </style>
</head>
<body>
  <div class="head-title">${escapeHtml(resume.headerTitle || 'RESUME')}</div>
  
  <div style="font-size: 10pt; line-height: 1.4; margin-bottom: 12px;">
    <div style="font-size: 14pt; font-weight: bold;">${escapeHtml(personal.fullName || 'Candidate Name')}</div>
    ${personal.address ? `<div>${escapeHtml(personal.address)}</div>` : ''}
    ${personal.phone ? `<div>Mob No. : ${escapeHtml(personal.phone)}</div>` : ''}
    ${personal.email ? `<div>Email Id : ${escapeHtml(personal.email)}</div>` : ''}
  </div>

  ${personal.objective ? `
    <div class="sec-banner">CAREER OBJECTIVE</div>
    <p style="font-size: 9.5pt; text-align: justify; line-height: 1.4;">${escapeHtml(personal.objective)}</p>
  ` : ''}

  ${education.length > 0 ? `
    <div class="sec-banner">ACADEMIC QUALIFICATION</div>
    <table class="data-table">
      <thead>
        <tr style="background: #e4e4e7;">
          <th style="border: 1px solid #000; padding: 4px;">S.No.</th>
          <th style="border: 1px solid #000; padding: 4px;">Qualification</th>
          <th style="border: 1px solid #000; padding: 4px;">Board / University</th>
          <th style="border: 1px solid #000; padding: 4px;">Year</th>
          <th style="border: 1px solid #000; padding: 4px;">Per %</th>
        </tr>
      </thead>
      <tbody>
        ${educationRows}
      </tbody>
    </table>
  ` : ''}

  ${experience.length > 0 ? `
    <div class="sec-banner">EXPERIENCE</div>
    ${experience.map(exp => `
      <div style="margin-bottom: 6px; font-size: 9.5pt;">
        <strong>${escapeHtml(exp.role || '')}${exp.company ? ` – ${escapeHtml(exp.company)}` : ''}</strong>
        ${exp.duration ? `<div>Duration: ${escapeHtml(exp.duration)}</div>` : ''}
        ${exp.description ? `<div>${formatBulletText(exp.description)}</div>` : ''}
      </div>
    `).join('')}
  ` : ''}

  ${skills.length > 0 ? `
    <div class="sec-banner">SKILLS & COMPUTER KNOWLEDGE</div>
    <div style="font-size: 9.5pt; line-height: 1.4;">
      ${skills.map(s => `• ${escapeHtml(s.name)}`).join(' &nbsp;&nbsp;&nbsp; ')}
    </div>
  ` : ''}

  ${bioRows.length > 0 ? `
    <div class="sec-banner">PERSONAL INFORMATION</div>
    <table style="width: 100%; font-size: 9.5pt; line-height: 1.4;">
      ${bioRows.map(b => `
        <tr>
          <td style="width: 140px; font-weight: bold;">${escapeHtml(b.label)}</td>
          <td style="width: 15px;">:</td>
          <td>${escapeHtml(b.value)}</td>
        </tr>
      `).join('')}
    </table>
  ` : ''}

  ${personal.declaration ? `
    <div class="sec-banner">DECLARATION</div>
    <p style="font-size: 9pt; margin-bottom: 20px;">${escapeHtml(personal.declaration)}</p>
    <div style="display: flex; justify-content: space-between; font-size: 9.5pt; margin-top: 20px;">
      <div>
        Date: ${escapeHtml(personal.date || '')}<br>
        Place: ${escapeHtml(personal.place || '')}
      </div>
      <div style="text-align: right; font-weight: bold;">
        (${escapeHtml(personal.fullName || 'Candidate Name')})
      </div>
    </div>
  ` : ''}
</body>
</html>`;
};

export const generatePdfFile = async (resume: ResumeData): Promise<string> => {
  const html = generateResumeHtml(resume);
  const { uri } = await Print.printToFileAsync({
    html,
    width: 595,
    height: 842,
  });

  try {
    const rawName = (resume.personal.fullName || 'My_Resume')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_');
    const pdfFilename = `${rawName || 'My_Resume'}.pdf`;
    const targetUri = `${FileSystem.cacheDirectory}${pdfFilename}`;
    await FileSystem.copyAsync({
      from: uri,
      to: targetUri,
    });
    return targetUri;
  } catch (e) {
    console.warn('Could not copy file to cache with .pdf extension, returning original URI:', e);
    return uri;
  }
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
    } catch (fallbackErr: any) {
      Alert.alert('Download Error', err.message || 'Unable to download resume PDF.');
      return { success: false };
    }
  }
};

export const shareResumePdf = async (resume: ResumeData): Promise<void> => {
  return downloadResumePdf(resume).then(() => {});
};
