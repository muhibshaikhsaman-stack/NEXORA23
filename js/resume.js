/* =========================================================
   NEXORA — Live CV & Resume Builder (PDF Print Friendly)
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { KEYS, load, save, toast } = window.NEXORA;

  const fields = ['rName', 'rTitle', 'rEmail', 'rPhone', 'rAddress', 'rSummary', 'rEducation', 'rExperience', 'rSkills', 'rProjects', 'rLanguages'];
  const saved = load(KEYS.resume, {
    rName: 'Ayesha Ahmed',
    rTitle: 'Frontend Developer & UI/UX Designer',
    rEmail: 'ayesha@example.com',
    rPhone: '+92 300 1234567',
    rAddress: 'Karachi, Pakistan',
    rSummary: 'Creative developer specializing in responsive web interfaces, modern JavaScript applications, and sleek SaaS design systems.',
    rEducation: 'BS Software Engineering — University of Karachi (2022–2026)',
    rExperience: 'Junior Frontend Developer — Digital Labs (2025–Present)\nBuilt responsive landing pages and interactive dashboards.',
    rSkills: 'HTML5, CSS3, JavaScript, UI/UX Design, Chart.js, Git',
    rProjects: 'NEXORA Productivity Platform, TECH ZONE E-Commerce Store',
    rLanguages: 'English, Urdu'
  });

  const preview = document.getElementById('resumePreview');
  const templateSel = document.getElementById('rTemplate');

  function render() {
    const val = (id) => document.getElementById(id)?.value || '';
    if (!preview) return;
    preview.className = 'resume-preview ' + (templateSel?.value || '');
    preview.innerHTML = `
      <h2>${val('rName') || 'Your Name'}</h2>
      <p style="color:#475569;font-weight:600;margin-bottom:6px;">${val('rTitle') || 'Professional Title'}</p>
      <p style="font-size:0.84rem;color:#64748b;margin-bottom:14px;">
        ${val('rEmail')} &nbsp;|&nbsp; ${val('rPhone')} &nbsp;|&nbsp; ${val('rAddress')}
      </p>
      <h4>Professional Summary</h4>
      <p style="font-size:0.9rem;">${val('rSummary')}</p>
      <h4>Work Experience</h4>
      <p style="font-size:0.9rem;white-space:pre-line;">${val('rExperience')}</p>
      <h4>Education</h4>
      <p style="font-size:0.9rem;white-space:pre-line;">${val('rEducation')}</p>
      <h4>Skills</h4>
      <p style="font-size:0.9rem;">${val('rSkills')}</p>
      <h4>Projects</h4>
      <p style="font-size:0.9rem;white-space:pre-line;">${val('rProjects')}</p>
      <h4>Languages</h4>
      <p style="font-size:0.9rem;">${val('rLanguages')}</p>
    `;
  }

  fields.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = saved[id] || '';
    el.addEventListener('input', () => {
      saved[id] = el.value;
      save(KEYS.resume, saved);
      render();
    });
  });

  templateSel?.addEventListener('change', render);

  document.getElementById('printResumeBtn')?.addEventListener('click', () => {
    toast('Opening print dialog — choose "Save as PDF".');
    window.print();
  });

  render();
});
