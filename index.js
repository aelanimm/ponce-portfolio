import headerGif from './assets/header.gif';
import profileImage from './assets/images/profile.jpg';
import machetePreview from './assets/images/machete.png';
import aralSpacePreview from './assets/images/aral space (1).png';
import pawWizPreview from './assets/images/pawwiz.png';
import certThirdPlace from './assets/images/PONCE_AYLA - 3rd Place.png';
import certHackathon from './assets/images/hackthekitty-hackathon.png';
import certHackathonPlace from './assets/images/7th Place.png';
import certAsean from './assets/images/Asean Data Science.png';
import certCloudComputing from './assets/images/Statement of Accomplishment - Cloud Computing.png';
import certPromptEngineering from './assets/images/Statement of Accomplishment - Prompt Engineering.png';
import './scripts/cursor-trail.js';
import './scripts/portfolio-cursor.js';
import { initRisingInk } from './scripts/rising-ink.js';
import './design/style/flow-transition.css';
import './design/section/resume-doodles.css';
import './design/style/portfolio-cursor.css';

const bootScreen = document.querySelector('#boot-screen');
const bootMessage = document.querySelector('#boot-message');
const bootPercent = document.querySelector('#boot-percent');
const bootSteps = [
  [750, 'LOADING PORTFOLIO ASSETS...', '28%'],
  [1500, 'MOUNTING CREATIVE WORKSPACE...', '61%'],
  [2250, 'PREPARING AYLA_OS DESKTOP...', '86%']
];
bootSteps.forEach(([delay, message, percent]) => setTimeout(() => {
  if (!bootScreen?.isConnected) return;
  bootMessage.textContent = message;
  bootPercent.textContent = percent;
}, delay));
setTimeout(() => {
  if (!bootScreen) return;
  bootMessage.textContent = 'SYSTEM READY';
  bootPercent.textContent = '100%';
  bootScreen.classList.add('is-done');
  setTimeout(() => {
    bootScreen.setAttribute('aria-hidden','true');
    toast('Welcome to my portfolio');
  }, 450);
}, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 3000);

const sections = [
  {id:'about', label:'About', icon:'⌂', count:'01'},
  {id:'experience', label:'Experience &amp; Education', icon:'◷', count:'03'},
  {id:'skills', label:'Stack & Skills', icon:'✳', count:'12'},
  {id:'projects', label:'Projects', icon:'▣', count:'04'},
  {id:'certifications', label:'Certifications', icon:'✦', count:'—'},
  {id:'contact', label:'Contact', icon:'✉', count:'04'}
];

const tabs = document.querySelector('.tabs');
const sidebar = document.querySelector('.sidebar');
const viewPanel = document.querySelector('.view');
const pageSlider = document.querySelector('#page-slider');
const coverScreen = document.querySelector('#cover-screen');
const desktop = document.querySelector('.desktop');
const taskbar = document.querySelector('.stack-taskbar');
const mobilePath = document.querySelector('#mobile-path');
const mobileMenuDialog = document.querySelector('#mobile-menu-dialog');
const mobileMenuNav = document.querySelector('#mobile-page-menu');
const mobileMenuButton = document.querySelector('#mobile-menu-toggle');
const mobileMenuScrim = document.querySelector('#mobile-menu-scrim');
const mobileNavBreakpoint = window.matchMedia('(max-width: 820px)');
let mobileMenuOpen = false;
let activeSection = null;
let transitionBusy = false;
let handlingRoutePop = false;
const portfolioBasePath = '/portfolio';
function sectionPath(id){return `${portfolioBasePath}/${id}`;}
function currentPortfolioSection(){const match=window.location.pathname.match(/^\/portfolio\/(about|experience|skills|projects|certifications|contact)\/?$/);return match?.[1]||null;}
function updatePortfolioPath(path,replace=false){if(window.location.pathname===path)return;history[replace?'replaceState':'pushState']({portfolio:true},'',path);}
const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
const hoverCardSelector = '.hero, .competency, .ready-card, .impact-card, .resume-item, .edu-card, .showcase-card, .skill-card, .role, .project, .cert, .cert-card, .contact-form-reference, .direct-card, .availability-card, .direct-row, .zine-three article, .zine-projects article, .profile, .memo';
function applyCardHover(root){root.querySelectorAll(hoverCardSelector).forEach(card=>card.classList.add('card-hover'));}
function applyButtonInvert(root){root.querySelectorAll('button:not(.tab):not(.folder):not(.mobile-menu-toggle):not(.cert-card), a.task-cta, a.open-link').forEach(button=>{button.classList.add('btn-invert');let color='white';if(button.matches('.task-cta,.send-message'))color='lime';else if(button.matches('.theme-button'))color='pink';else if(button.matches('.copy,.button:not(.secondary)'))color='yellow';button.classList.add(`btn-${color}`);});}
tabs.innerHTML = sections.map(s => `<button class="tab" data-section="${s.id}">${s.label}</button>`).join('');
mobileMenuNav.innerHTML = sections.map(s => `<a class="mobile-menu-link" href="#${s.id}" data-section="${s.id}" data-menu-link>${s.label}</a>`).join('');
sidebar.innerHTML = `<div class="profile" role="button" tabindex="0" aria-label="Click to open full resume" aria-haspopup="dialog"><div class="avatar-wrap"><img class="avatar" src="${profileImage}" alt="Ayla Isabel A. Ponce"><i class="beacon"></i></div><div><span class="hybrid">★ IT STUDENT</span><h2>Ayla Isabel A. Ponce</h2><p>4th year BS Information Technology student</p></div><div class="pills"><span class="pill">📍 San Jose del Monte, Bulacan</span><span class="pill">Open to internship</span></div><span class="profile-resume-hint">📄 &nbsp; View Full Resume <small>(Click)</small></span></div><div class="folders"><h3>WORKSPACE / DIRECTORY</h3><button class="folder folder-projects" data-section="projects"><span class="folder-label"><i class="folder-icon"></i>/Projects/Production</span><small>6</small></button><button class="folder folder-skills" data-section="skills"><span class="folder-label"><i class="folder-icon"></i>/Skills/Tech_Arsenal</span><small>16</small></button><button class="folder folder-experience" data-section="experience"><span class="folder-label"><i class="folder-icon"></i>/Career/Timeline.log</span><small>2021-now</small></button></div><div class="memo"><b>✎ DESK NOTE</b>“Build useful systems, make them clear, and keep learning.”</div>`;
sidebar.querySelectorAll('.folder-projects small, .folder-skills small').forEach(badge=>badge.remove());
const sidebarFolders = sidebar.querySelector('.folders');
const sidebarMemo = sidebar.querySelector('.memo');
function placeSidebarExtras(){
  const destination=mobileNavBreakpoint.matches?viewPanel:sidebar;
  destination.append(sidebarFolders,sidebarMemo);
  applyCardHover(destination);
}
placeSidebarExtras();
mobileNavBreakpoint.addEventListener('change',placeSidebarExtras);
applyButtonInvert(document);

const resumeModal = document.querySelector('#resume-modal');
const projectDialog = document.querySelector('#project-detail-dialog');
const certificateDialog = document.querySelector('#certificate-detail-dialog');
let restoreCustomCursor = false;
applyCardHover(sidebar);
applyCardHover(tabs);
applyCardHover(resumeModal);
const resumeDoodles=document.createElement('div');
resumeDoodles.className='zine-doodles';
resumeDoodles.setAttribute('aria-hidden','true');
resumeDoodles.innerHTML='<span class="zine-doodle-float doodle-star doodle-ink">✧</span><span class="zine-doodle-float doodle-star doodle-pink">★</span><span class="zine-doodle-float doodle-note doodle-pink">𝄞</span><span class="zine-doodle-float doodle-note doodle-ink">♫</span><span class="zine-doodle-float doodle-note doodle-pink">♪</span><pre class="zine-doodle-float doodle-cat doodle-ink"> /&#92;_/&#92;&#10;( o.o )&#10; &gt; ^ &lt;</pre><span class="zine-doodle-float doodle-star doodle-pink">✦</span><span class="zine-doodle-float doodle-heart">♡</span><pre class="zine-doodle-float doodle-cat doodle-pink"> /&#92;_/&#92;&#10;( o.o )&#10; &gt; ^ &lt;</pre><span class="zine-doodle-float doodle-star doodle-ink">✧</span>';
resumeModal.querySelector('.zine-inner')?.prepend(resumeDoodles);
const profileCard = sidebar.querySelector('.profile');
const profileDetails = profileCard.children[1];
profileDetails.classList.add('profile-details');
const compactProfileSubtitle = document.createElement('p');
compactProfileSubtitle.className='profile-compact-subtitle';
compactProfileSubtitle.textContent='IT student · San Jose del Monte';
profileDetails.append(compactProfileSubtitle);
const profilePills = profileCard.querySelectorAll('.pills .pill');
profilePills[0]?.classList.add('profile-location');
profilePills[1]?.classList.add('profile-internship');
const resumeClose = resumeModal.querySelector('.resume-close');
const projectDialogClose = projectDialog.querySelector('.project-detail-close');
const certificateDialogClose = certificateDialog.querySelector('.certificate-detail-close');
async function closeDetailDialog(dialog){
  if(!dialog.open||dialog.dataset.closing)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){dialog.close();return;}
  dialog.dataset.closing='true';
  dialog.classList.add('is-closing');
  await pause(220);
  if(dialog.open)dialog.close();
}
function openProjectDialog(card){
  projectDialog.querySelector('#project-detail-title').textContent=card.querySelector('h3').textContent;
  projectDialog.querySelector('#project-detail-description').textContent=card.querySelector('.project-body p').textContent;
  projectDialog.querySelector('#project-detail-link').href=card.dataset.url;
  for(const [selector,values] of [['[data-detail-languages]',card.dataset.languages],['[data-detail-tools]',card.dataset.tools]]){
    const list=projectDialog.querySelector(selector);
    list.replaceChildren(...values.split('|').map(value=>{const chip=document.createElement('span');chip.className='tag';chip.textContent=value;return chip;}));
  }
  restoreCustomCursor=document.documentElement.classList.contains('custom-cursor-active');
  document.documentElement.classList.remove('custom-cursor-active');
  document.documentElement.classList.add('detail-dialog-open');
  projectDialog.showModal();
  projectDialogClose.focus();
}
projectDialogClose.addEventListener('click',()=>closeDetailDialog(projectDialog));
projectDialog.addEventListener('close',()=>{projectDialog.classList.remove('is-closing');delete projectDialog.dataset.closing;document.documentElement.classList.remove('detail-dialog-open');if(restoreCustomCursor)document.documentElement.classList.add('custom-cursor-active');restoreCustomCursor=false;});
projectDialog.addEventListener('cancel',event=>{event.preventDefault();closeDetailDialog(projectDialog);});
projectDialog.addEventListener('click',event=>{if(event.target===projectDialog)closeDetailDialog(projectDialog);});
function openCertificateDialog(card){
  certificateDialog.querySelector('#certificate-detail-title').textContent=card.dataset.title;
  certificateDialog.querySelector('#certificate-detail-description').textContent=card.dataset.description;
  const image=certificateDialog.querySelector('#certificate-detail-image');
  image.src=card.dataset.image;
  image.alt=`Full certificate: ${card.dataset.title}`;
  restoreCustomCursor=document.documentElement.classList.contains('custom-cursor-active');
  document.documentElement.classList.remove('custom-cursor-active');
  document.documentElement.classList.add('detail-dialog-open');
  certificateDialog.showModal();
  certificateDialogClose.focus();
}
certificateDialogClose.addEventListener('click',()=>closeDetailDialog(certificateDialog));
certificateDialog.addEventListener('close',()=>{certificateDialog.classList.remove('is-closing');delete certificateDialog.dataset.closing;document.documentElement.classList.remove('detail-dialog-open');if(restoreCustomCursor)document.documentElement.classList.add('custom-cursor-active');restoreCustomCursor=false;});
certificateDialog.addEventListener('cancel',event=>{event.preventDefault();closeDetailDialog(certificateDialog);});
certificateDialog.addEventListener('click',event=>{if(event.target===certificateDialog)closeDetailDialog(certificateDialog);});
function openResume(){resumeModal.hidden=false;document.body.classList.add('resume-open');resumeClose.focus();}
function closeResume(){if(resumeModal.hidden)return;resumeModal.hidden=true;document.body.classList.remove('resume-open');profileCard.focus();}
profileCard.addEventListener('click',openResume);
profileCard.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openResume();}});
resumeClose.addEventListener('click',closeResume);
resumeModal.addEventListener('click',event=>{if(event.target===resumeModal)closeResume();});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeResume();});

const views = {
about: `<div class="section about-home"><div class="hero"><div><span class="welcome-chip">★ &nbsp; INFORMATION TECHNOLOGY · STUDENT</span><h1>Building useful systems with a <em>creative perspective.</em></h1><p class="hero-copy">I’m Ayla Isabel A. Ponce, a 4th year BS Information Technology student seeking a DevOps internship or entry-level role. I plan system process flows in Figma, test features, and create visual content in Canva and Adobe Illustrator. I use TypeScript for web, mobile, and API logic; JavaScript for portfolio interactions and build scripts; HTML/CSS for web interfaces; SQL for database schemas and queries; and Java for JavaFX desktop POS logic. My cloud experience comes from AWS academic labs.</p><div class="hero-links"><button class="button" data-open="projects">Explore my projects &nbsp; →</button></div></div><div class="mascot-frame"><div class="mascot-screen"><img class="hero-mascot" src="${headerGif}" alt="Ayla's animated pink-haired mascot"></div></div></div><div class="competency-heading"><b>›_ CORE COMPETENCIES</b><span>01 // VALUE PROPOSITION</span></div><div class="competencies"><article class="competency"><i>✿</i><h3>QUALITY ASSURANCE</h3><p>Test features, catch issues early, and help ensure reliable releases.</p></article><article class="competency"><i>ϟ</i><h3>DEVOPS & CLOUD</h3><p>Familiar with GitHub Actions and AWS, with a growing interest in deployment workflows.</p></article><article class="competency"><i>◇</i><h3>UI & VISUAL CONTENT</h3><p>Plan process flows in Figma and create visual content with Canva and Adobe Illustrator.</p></article></div><div class="about-bottom"><div class="ready-card"><span class="ready-icon">✳</span><div><b>SEEKING — DEVOPS / ENTRY-LEVEL</b><p>Available for an internship or entry-level opportunity.</p></div><button class="button" data-open="contact">GET IN TOUCH</button></div><div class="impact-card"><b>✦ &nbsp; TOOLKIT</b><div class="focus-items"><span>Code<br><small>TypeScript · JavaScript · SQL · Java</small></span><span>Web<br><small>HTML · CSS</small></span><span>Cloud<br><small>AWS · CI</small></span></div></div></div><div class="home-foot"><span>STI COLLEGE FAIRVIEW · BS INFORMATION TECHNOLOGY</span><b>STATUS // OPEN</b></div></div>`,
skills: `<div class="section skills-view"><header class="skills-heading"><h2><i></i>Languages, Tools &amp; Frameworks</h2><p>Languages and tools I use in web development, app development, and coursework.</p></header><div class="skills-showcase"><article class="showcase-card"><div class="showcase-title"><i class="skill-icon purple">‹/›</i><div><h3>Programming Languages</h3><small>LANGUAGES // USAGE</small></div></div><div class="skill-mappings"><div class="skill-mapping"><b>TypeScript</b></div><div class="skill-mapping"><b>JavaScript</b></div><div class="skill-mapping"><b>HTML / CSS</b></div><div class="skill-mapping"><b>SQL</b></div><div class="skill-mapping"><b>Java</b></div></div></article><article class="showcase-card"><div class="showcase-title"><i class="skill-icon green">☷</i><div><h3>Web &amp; App Frameworks</h3><small>FRONTEND // BACKEND</small></div></div><div class="skill-mappings"><div class="skill-mapping"><b>React &amp; Next.js</b></div><div class="skill-mapping"><b>React Native / Expo</b></div><div class="skill-mapping"><b>Tailwind CSS</b></div><div class="skill-mapping"><b>Vite</b></div><div class="skill-mapping"><b>GSAP</b></div><div class="skill-mapping"><b>Node.js &amp; Express</b></div></div></article><article class="showcase-card"><div class="showcase-title"><i class="skill-icon coral">⌘</i><div><h3>Data &amp; Delivery</h3><small>DATABASES // DEPLOYMENT</small></div></div><div class="skill-mappings"><div class="skill-mapping"><b>PostgreSQL</b></div><div class="skill-mapping"><b>Supabase</b></div><div class="skill-mapping"><b>Docker</b></div><div class="skill-mapping"><b>Git &amp; GitHub</b></div><div class="skill-mapping"><b>Vercel</b></div><div class="skill-mapping"><b>AWS</b></div></div></article><article class="showcase-card"><div class="showcase-title"><i class="skill-icon yellow">✎</i><div><h3>Design &amp; Work Practices</h3><small>UI SYSTEMS // COLLABORATION</small></div></div><div class="skill-mappings"><div class="skill-mapping"><b>Figma</b></div><div class="skill-mapping"><b>Quality assurance</b></div></div></article></div></div>`,
experience: `<div class="section resume-view"><header class="resume-heading"><h2><i></i>Student Leadership &amp; Education</h2><p>My BYTES roles and what I’m learning as an IT student.</p></header><div class="resume-timeline"><article class="resume-item"><div class="resume-meta"><span class="resume-date">2025 — Present</span><span>BYTES</span></div><div class="resume-detail"><h3>Multimedia Committee</h3><p>Created and posted social media content, pubmats, and other creative content for the BYTES organization.</p></div></article><article class="resume-item"><div class="resume-meta"><span class="resume-date plain">2024 — 2025</span><span>BYTES</span></div><div class="resume-detail"><h3>Vice President</h3><p>Helped plan booths and club events with officers and members.</p></div></article><article class="resume-item"><div class="resume-meta"><span class="resume-date green">2022 — 2026</span><span>Expected graduation: July 2027</span></div><div class="resume-detail"><h3>Bachelor of Science in Information Technology</h3><h4>STI College Fairview</h4><p>Coursework in Web Systems, Mobile Systems, Information Assurance, and Capstone Project, with hands-on practice building and testing software. Active member of BYTES, the IT student organization.</p></div></article></div></div>`,
projects: `<div class="section"><span class="eyebrow">PORTFOLIO / SELECTED PROJECTS</span><h2>Projects</h2><div class="project-grid">${project(machetePreview,'Machete Barbershop: Reservation & Operations System','Developed an intuitive booking interface for non-technical users, contributing to a centralized operations platform replacing manual logbooks, spreadsheets, and social media messaging. Supports queue management, cashier process, and real-time financial logging.','2025–2026 · Capstone Project','SQL','React & Next.js|PostgreSQL|Supabase|Docker|Git & GitHub|Vercel|Figma','https://www.machetebarbershop.online/')}${project(pawWizPreview,'PawWiz: AI-Powered Cat Health Assistant','Placed 7th out of 125 participants. Designed UI assets and developed core modules, including pregnancy tracking and customized diet planning for neutered and pregnant cats.','2026 · Hackathon Project','TypeScript|SQL','React & Next.js|Tailwind CSS|Vite|Node.js & Express|PostgreSQL|Git & GitHub|Vercel','https://pawwiz.vercel.app/')}${project(aralSpacePreview,'Aral Space: Quiz Creator & Spaced-Repetition Platform','Built a landing page to onboard users to a spaced-repetition study tool, with an interactive flashcard system and custom text highlighting to reinforce keyword retention.','2026 · Personal Project','TypeScript|SQL','React & Next.js|React Native / Expo|Tailwind CSS|Node.js & Express|PostgreSQL|Supabase|Git & GitHub|Vercel|Figma','https://www.aralspace.app/')}</div></div>`,
certifications: `<div class="section"><span class="eyebrow">CREDENTIALS / CERTIFICATES & EVENTS</span><h2>Certifications</h2><div class="cert-grid"><button class="cert-card" type="button" data-certificate data-title="3rd Place — People’s Choice Award" data-description="Third place in the People’s Choice Award for the capstone project." data-image="${certThirdPlace}"><img src="${certThirdPlace}" alt="" class="cert-thumbnail"><span class="cert-card-content"><strong>3rd Place — People’s Choice Award</strong><span>Third place in the People’s Choice Award for the capstone project.</span><small>CAPSTONE PROJECT</small></span></button><button class="cert-card" type="button" data-certificate data-title="7th Place — #hackthekitty" data-description="Placed 7th out of 125 teams in the #hackthekitty hackathon." data-image="${certHackathonPlace}"><img src="${certHackathonPlace}" alt="" class="cert-thumbnail"><span class="cert-card-content"><strong>7th Place — #hackthekitty</strong><span>Placed 7th out of 125 teams in the hackathon.</span><small>2026 · HACKATHON</small></span></button><button class="cert-card" type="button" data-certificate data-title="#hackthekitty Hackathon" data-description="Certificate of Participation for World Cat Domination Day." data-image="${certHackathon}"><img src="${certHackathon}" alt="" class="cert-thumbnail"><span class="cert-card-content"><strong>#hackthekitty Hackathon</strong><span>Certificate of Participation for World Cat Domination Day.</span><small>2026 · CODING.KITTY</small></span></button><button class="cert-card" type="button" data-certificate data-title="ASEAN Data Science Explorers 2025: SAP Analytics Cloud" data-description="Participated in the ASEAN Data Science Explorers 2025 enablement session by presenting my work creating a data graph in SAP Analytics Cloud." data-image="${certAsean}"><img src="${certAsean}" alt="" class="cert-thumbnail"><span class="cert-card-content"><strong>ASEAN Data Science Explorers 2025: SAP Analytics Cloud</strong><span>Participated in the ASEAN Data Science Explorers 2025 enablement session by presenting my work creating a data graph in SAP Analytics Cloud.</span><small>2025 · ASEAN &amp; SAP</small></span></button><button class="cert-card" type="button" data-certificate data-title="Cloud Computing" data-description="DataCamp Statement of Accomplishment in Cloud Computing." data-image="${certCloudComputing}"><img src="${certCloudComputing}" alt="" class="cert-thumbnail"><span class="cert-card-content"><strong>Cloud Computing</strong><span>DataCamp Statement of Accomplishment in Cloud Computing.</span><small>DATACAMP</small></span></button><button class="cert-card" type="button" data-certificate data-title="Prompt Engineering" data-description="DataCamp Statement of Accomplishment in Prompt Engineering." data-image="${certPromptEngineering}"><img src="${certPromptEngineering}" alt="" class="cert-thumbnail"><span class="cert-card-content"><strong>Prompt Engineering</strong><span>DataCamp Statement of Accomplishment in Prompt Engineering.</span><small>DATACAMP</small></span></button></div></div>`,
contact: `<div class="section contact-view business-card-view"><header class="contact-heading"><h2><i></i>Contact Card</h2><p>Flip the card to find me around the web.</p></header><div class="business-card-stage"><article class="business-card"><div class="business-card-inner" data-business-card><section class="business-card-face business-card-front" aria-hidden="false"><div class="business-card-top"><b>AYLA.DEV</b><span>CONTACT CARD / 2026</span></div><div class="business-card-front-main"><p>INFORMATION TECHNOLOGY</p><h3>Ayla Isabel A.<br>Ponce</h3><span class="business-card-role">IT STUDENT <i>✳</i> BUILDER <i>✳</i> CREATIVE</span></div><div class="business-card-bottom"><span>SAN JOSE DEL MONTE CITY, BULACAN</span><b>AP ↗</b></div><span class="business-card-stamp" aria-hidden="true">A.</span></section><section class="business-card-face business-card-back" aria-hidden="true" inert><div class="business-card-top"><b>LET’S CONNECT</b><span>DIRECT LINKS / 03</span></div><p class="business-card-note">Open to DevOps internships and entry-level opportunities.</p><div class="business-card-links"><a href="mailto:aylaponce29@gmail.com"><span>01 / EMAIL</span><strong>aylaponce29@gmail.com ↗</strong></a><a href="https://www.linkedin.com/in/ayla-ponce-70b348375/" target="_blank" rel="noopener noreferrer"><span>02 / LINKEDIN</span><strong>linkedin.com/in/ayla-ponce-70b348375 ↗</strong></a><a href="https://github.com/aelanimm" target="_blank" rel="noopener noreferrer"><span>03 / GITHUB</span><strong>github.com/aelanimm ↗</strong></a></div><div class="business-card-bottom"><span>CLICK A LINK TO GET IN TOUCH</span><b>✦</b></div></section></div></article><button class="business-card-flip button" type="button" data-business-card-toggle aria-pressed="false" aria-label="Flip card to show contact links">FLIP FOR CONTACTS &nbsp; ↻</button></div></div>`
};
function meter(name,level){return `<div class="skill-row"><span>${name}</span><span class="mono">${level}%</span></div><div class="meter"><i style="width:${level}%"></i></div>`}
function project(preview,title,description,stack,languages,tools,url){return `<a class="project card-hover" href="#projects" data-project-details data-languages="${languages}" data-tools="${tools}" data-url="${url}" aria-label="View project details for ${title}"><div class="project-art"><img src="${preview}" alt="${title} landing page preview" loading="lazy"></div><div class="project-body"><h3>${title}</h3><p>${description}</p><div class="tags"><span class="tag">${stack}</span></div></div></a>`}
function setActiveSection(id){document.querySelectorAll('[data-section]').forEach(el=>el.classList.toggle('active',el.dataset.section===id));profileCard.classList.toggle('profile--compact',id!=='about');if(mobilePath)mobilePath.textContent=`~/${id}`;mobileMenuNav.querySelectorAll('[data-menu-link]').forEach(link=>{if(link.dataset.section===id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});}
function preparePage(page,id){page.className='section-page';page.dataset.view=id;page.innerHTML=views[id];applyCardHover(page);applyButtonInvert(page);page.querySelectorAll('[data-open]').forEach(el=>el.addEventListener('click',event=>{if(el.tagName==='A')event.preventDefault();showSection(el.dataset.open)}));page.querySelectorAll('[data-project-details]').forEach(card=>card.addEventListener('click',event=>{event.preventDefault();openProjectDialog(card)}));page.querySelectorAll('[data-certificate]').forEach(card=>card.addEventListener('click',()=>openCertificateDialog(card)));page.querySelectorAll('[data-copy]').forEach(el=>el.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(el.dataset.copy);toast(el.dataset.copy.includes('909')?'Phone number copied':'Email copied to clipboard')}catch{toast(el.dataset.copy)}}));const flipButton=page.querySelector('[data-business-card-toggle]');const businessCard=page.querySelector('[data-business-card]');flipButton?.addEventListener('click',()=>{const flipped=businessCard.classList.toggle('is-flipped');flipButton.setAttribute('aria-pressed',String(flipped));flipButton.setAttribute('aria-label',flipped?'Flip card back to introduction':'Flip card to show contact links');flipButton.innerHTML=flipped?'BACK TO FRONT &nbsp; ↺':'FLIP FOR CONTACTS &nbsp; ↻';businessCard.querySelector('.business-card-front').setAttribute('aria-hidden',String(flipped));businessCard.querySelector('.business-card-front').inert=flipped;businessCard.querySelector('.business-card-back').setAttribute('aria-hidden',String(!flipped));businessCard.querySelector('.business-card-back').inert=!flipped;});if(id==='about'){const heading=page.querySelector('.about-home .hero h1');if(heading)initRisingInk(heading)}}
pageSlider.addEventListener('click',event=>{
  const contactPage=event.target.closest('[data-view="contact"]');
  if(!contactPage||event.target.closest('a,button')||window.getSelection()?.toString())return;
  contactPage.querySelector('[data-business-card-toggle]')?.click();
});
function applyDesktopPageFit(page){
  if(!page)return;
  if(page.dataset.view==='contact'){page.style.zoom='';return;}
  if(!window.matchMedia('(min-width: 1024px)').matches){page.style.zoom='';return;}
  const viewport=page.closest('.content-viewport');
  if(!viewport)return;
  page.style.zoom='1';
  const availableWidth=viewport.clientWidth;
  const availableHeight=viewport.clientHeight;
  const pageWidth=page.scrollWidth;
  const pageHeight=page.scrollHeight;
  if(!availableWidth||!availableHeight||!pageWidth||!pageHeight)return;
  const scale=Math.min(1,availableWidth/pageWidth,availableHeight/pageHeight);
  page.style.zoom=String(scale);
}
function fitDesktopPage(page=pageSlider.querySelector('.section-page')){requestAnimationFrame(()=>{if(page?.isConnected)applyDesktopPageFit(page);});}
window.addEventListener('resize',()=>fitDesktopPage());
if(viewPanel&&'ResizeObserver'in window)new ResizeObserver(()=>fitDesktopPage()).observe(viewPanel);
if(document.fonts?.ready)document.fonts.ready.then(()=>fitDesktopPage());
function renderSection(id){const page=document.createElement('div');preparePage(page,id);pageSlider.replaceChildren(page);viewPanel.scrollTop=0;setActiveSection(id);activeSection=id;fitDesktopPage(page);}
document.querySelectorAll('.task-cta[data-open]').forEach(el=>el.addEventListener('click',event=>{event.preventDefault();showSection(el.dataset.open)}));
async function showSection(id,animate=true){if(!views[id]||transitionBusy)return;if(!handlingRoutePop)updatePortfolioPath(sectionPath(id));if(id===activeSection)return;if(!animate||!activeSection||window.matchMedia('(prefers-reduced-motion: reduce)').matches){renderSection(id);return}transitionBusy=true;pageSlider.classList.add('is-transitioning');const oldPage=pageSlider.querySelector('.section-page');const newPage=document.createElement('div');preparePage(newPage,id);const forward=sections.findIndex(section=>section.id===id)>sections.findIndex(section=>section.id===activeSection);newPage.style.visibility='hidden';pageSlider.append(newPage);viewPanel.scrollTop=0;setActiveSection(id);activeSection=id;applyDesktopPageFit(newPage);newPage.style.visibility='';oldPage.classList.add(forward?'flow-exit-left':'flow-exit-right');newPage.classList.add(forward?'flow-enter-right':'flow-enter-left');await pause(480);oldPage.remove();newPage.classList.remove('flow-enter-right','flow-enter-left');pageSlider.classList.remove('is-transitioning');transitionBusy=false;}
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function enterOS(section='about'){
  const isAlreadyOpen=document.body.classList.contains('os-open');
  if(!handlingRoutePop)updatePortfolioPath(sectionPath(section));
  document.body.classList.add('os-open');
  coverScreen.setAttribute('aria-hidden','true');
  if(!isAlreadyOpen)playTaskbarMotion('taskbar-drop');
  showSection(section,false);
}
let systemLoadBusy=false;
function openSystemWithLoader(section='about'){
  if(systemLoadBusy||document.body.classList.contains('os-open'))return;
  systemLoadBusy=true;
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress=bootScreen.querySelector('.boot-progress span');
  bootMessage.textContent='LOADING AYLA_OS...';
  bootPercent.textContent='00%';
  bootScreen.setAttribute('aria-hidden','false');
  bootScreen.classList.add('quick-boot');
  bootScreen.classList.remove('is-done');
  progress.style.animation='none';
  void progress.offsetWidth;
  progress.style.animation='';
  setTimeout(()=>{
    bootMessage.textContent='SYSTEM READY';
    bootPercent.textContent='100%';
    enterOS(section);
    bootScreen.classList.add('is-done');
    const finish=()=>{
      bootScreen.setAttribute('aria-hidden','true');
      bootScreen.classList.remove('quick-boot');
      systemLoadBusy=false;
    };
    if(reduceMotion)finish();
    else setTimeout(finish,450);
  },reduceMotion?0:1100);
}
function playTaskbarMotion(animationClass){
  taskbar.classList.remove('taskbar-drop','taskbar-rise');
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  void taskbar.offsetWidth;
  taskbar.classList.add(animationClass);
  taskbar.addEventListener('animationend',()=>taskbar.classList.remove(animationClass),{once:true});
}
document.querySelectorAll('.shortcut-control').forEach(control=>{
  control.addEventListener('click',()=>{
    const tile=control.querySelector('.shortcut-tile');
    tile.classList.remove('shortcut-popping');
    void tile.offsetWidth;
    tile.classList.add('shortcut-popping');
    tile.addEventListener('animationend',()=>tile.classList.remove('shortcut-popping'),{once:true});
  });
});
function returnToCover(){
  if(!document.body.classList.contains('os-open')||document.body.classList.contains('os-shutting-down'))return;
  if(!handlingRoutePop)updatePortfolioPath(portfolioBasePath);
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('os-shutting-down');
  playTaskbarMotion('taskbar-rise');
  const finishShutdown=()=>{
    document.body.classList.remove('os-open','os-shutting-down');
    coverScreen.setAttribute('aria-hidden','false');
  };
  if(reduceMotion)finishShutdown();
  else setTimeout(finishShutdown,450);
}
document.querySelector('#cover-window').addEventListener('click',event=>{if(!event.target.closest('[data-shutdown]'))enterOS('about')});
document.querySelector('#enter-os').addEventListener('click',event=>{
  event.stopPropagation();
  openSystemWithLoader('about');
});
document.querySelector('[data-resume]').addEventListener('click',()=>{enterOS('about');openResume()});
document.querySelector('.cover-close').addEventListener('click',event=>{
  event.stopPropagation();
  const card=document.querySelector('#cover-window');
  card.classList.remove('window-rattle');
  void card.offsetWidth;
  card.classList.add('window-rattle');
  card.addEventListener('animationend',()=>card.classList.remove('window-rattle'),{once:true});
});
document.querySelectorAll('.shortcut-control[data-open]').forEach(shortcut=>shortcut.addEventListener('click',()=>enterOS(shortcut.dataset.open)));
document.querySelector('.home-control').addEventListener('click',returnToCover);
document.querySelector('.os-close').addEventListener('click',returnToCover);
document.addEventListener('click',e=>{const shutdown=e.target.closest('[data-shutdown]');if(shutdown){if(document.body.classList.contains('landing-shutdown'))return;const crossPageTransition=CSS.supports('view-transition-name: root');if(!crossPageTransition)document.body.classList.add('landing-shutdown');const delay=crossPageTransition||window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:420;setTimeout(()=>window.location.assign('/'),delay);return}const button=e.target.closest('[data-section]');if(button)showSection(button.dataset.section)});
function setMobileMenuOpen(open,returnFocus=false){
  if(open&&(!mobileNavBreakpoint.matches||!document.body.classList.contains('os-open')))return;
  mobileMenuOpen=open;
  document.body.classList.toggle('mobile-menu-open',open);
  mobileMenuButton.setAttribute('aria-expanded',String(open));
  mobileMenuButton.textContent=open?'CLOSE':'MENU';
  mobileMenuDialog.classList.toggle('is-open',open);
  mobileMenuScrim.classList.toggle('is-open',open);
  mobileMenuScrim.setAttribute('aria-hidden',String(!open));
  mobileMenuNav.classList.toggle('is-open',open);
  mobileMenuNav.setAttribute('aria-hidden',String(!open));
  mobileMenuNav.inert=!open;
  document.querySelectorAll('.stack-taskbar,.stack-os,.desktop-shortcuts').forEach(el=>{el.inert=open});
  if(open){
    mobileMenuDialog.setAttribute('role','dialog');
    mobileMenuDialog.setAttribute('aria-modal','true');
    mobileMenuDialog.setAttribute('aria-label','Page menu');
    (mobileMenuNav.querySelector('[aria-current="page"]')||mobileMenuNav.querySelector('a'))?.focus();
  }else{
    mobileMenuDialog.removeAttribute('role');
    mobileMenuDialog.removeAttribute('aria-modal');
    mobileMenuDialog.removeAttribute('aria-label');
    if(returnFocus)mobileMenuButton.focus();
  }
}
mobileMenuButton.addEventListener('click',()=>setMobileMenuOpen(!mobileMenuOpen));
mobileMenuScrim.addEventListener('click',()=>setMobileMenuOpen(false,true));
mobileMenuNav.addEventListener('click',event=>{
  const link=event.target.closest('[data-menu-link]');
  if(!link)return;
  event.preventDefault();
  event.stopPropagation();
  const id=link.dataset.section;
  setMobileMenuOpen(false,true);
  showSection(id);
});
document.addEventListener('keydown',event=>{
  if(!mobileMenuOpen)return;
  if(event.key==='Escape'){event.preventDefault();setMobileMenuOpen(false,true);return;}
  if(event.key!=='Tab')return;
  const focusables=[...mobileMenuNav.querySelectorAll('a[href]:not([tabindex="-1"])'),mobileMenuButton];
  const first=focusables[0],last=focusables[focusables.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});
mobileNavBreakpoint.addEventListener('change',event=>{
  if(!event.matches&&mobileMenuOpen){setMobileMenuOpen(false);document.querySelector('.tab.active')?.focus();}
});
function clock(){document.querySelector('#clock').textContent=new Intl.DateTimeFormat('en-PH',{timeZone:'Asia/Manila',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date())}
clock();setInterval(clock,1000);

function syncPortfolioRoute(){
  const section=currentPortfolioSection();
  const isPortfolioPath=window.location.pathname===portfolioBasePath||window.location.pathname===`${portfolioBasePath}/`;
  handlingRoutePop=true;
  if(section){
    document.body.classList.remove('os-shutting-down');
    document.body.classList.add('os-open');
    coverScreen.setAttribute('aria-hidden','true');
    showSection(section,false);
  }else if(isPortfolioPath){
    document.body.classList.remove('os-open','os-shutting-down');
    coverScreen.setAttribute('aria-hidden','false');
  }
  handlingRoutePop=false;
}
window.addEventListener('popstate',syncPortfolioRoute);
if(currentPortfolioSection())syncPortfolioRoute();

