// Услуги – обычный текст без звёздочек
const SERVICES = [
    { id: 'python', name: 'Скрипт Python', letter: 'P', autom: false, fields: ['libs'],
      tmpl: 'Нужно написать скрипт на языке Python.\n\nЧто должен делать скрипт:\n- (опишите)\n\nОткуда брать данные:\n- (укажите источники)\n\nВ каком виде должен быть результат:\n- JSON, CSV и т.п.\n\nКакие библиотеки использовать:\n- pandas, requests…' },
    { id: 'automation', name: 'Автоматизация', letter: 'A', autom: true, fields: ['systems'],
      tmpl: 'Надо автоматизировать процесс.\n\nЧто именно автоматизируем:\n- (опишите процесс)\n\nКогда должен запускаться:\n- по расписанию / при событии\n\nС какими системами работает:\n- CRM, почта и т.д.' },
    { id: 'parsing', name: 'Парсинг данных', letter: 'D', autom: false, fields: ['url'],
      tmpl: 'Нужно собрать данные с веб-сайта.\n\nАдрес сайта:\n- (ссылка)\n\nКакие именно данные нужны:\n- (перечислите)\n\nВ каком виде сохранить:\n- CSV, JSON\n\nКак часто собирать:\n- один раз или регулярно' },
    { id: 'ml', name: 'ML-модель', letter: 'M', autom: false, fields: ['taskType','framework'],
      tmpl: 'Нужно обучить модель машинного обучения.\n\nТип задачи:\n- классификация / регрессия\n\nКакие данные:\n- (опишите)\n\nФреймворк:\n- PyTorch, TensorFlow…\n\nМетрики качества:\n- точность, полнота' }
  ];
  
  // ========== СОСТОЯНИЕ ==========
  let projects = [];
  let currentId = null;
  const STORAGE_KEY = 'cozy_tz';
  
  function createProject(name) {
    const s = SERVICES[0];
    return {
      id: 'p' + Date.now().toString(36),
      name: name || 'Новый проект',
      svc: 'python',
      pname: '',
      topic: '',
      desc: s.tmpl,
      reqs: [''],
      auto: false,
      libs: '',
      systems: '',
      url: '',
      taskType: '',
      framework: '',
      incDead: false,
      dead: '',
      incBud: false,
      bud: '',
      incRisk: false,
      risk: '',
      hist: []
    };
  }
  
  function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { projects = JSON.parse(raw); } catch { projects = []; }
    }
    if (!projects.length) {
      const p = createProject('Мой проект');
      projects.push(p);
      currentId = p.id;
      saveToStorage();
    } else {
      currentId = projects[0].id;
    }
  }
  
  function saveToStorage() { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); }
  function getCurrent() { return projects.find(p => p.id === currentId) || projects[0]; }
  
  // Экранирование
  function esc(s) {
    const d = document.createElement('div');
    d.textContent = s || '';
    return d.innerHTML;
  }
  
  // ========== РЕНДЕРЫ ==========
  function renderProjects() {
    document.getElementById('projectList').innerHTML = projects.map(p =>
      `<div class="project-item ${p.id === currentId ? 'active' : ''}" data-id="${p.id}">
        <span>${esc(p.name)}</span>
        <button class="project-delete" data-id="${p.id}">×</button>
      </div>`
    ).join('');
  }
  
  function renderServices() {
    const cur = getCurrent();
    document.getElementById('serviceCards').innerHTML = SERVICES.map(s =>
      `<div class="service-card ${s.id === cur.svc ? 'active' : ''}" data-id="${s.id}">
        <div class="service-letter">${s.letter}</div>
        <div class="service-name">${s.name}</div>
      </div>`
    ).join('');
  }
  
  function renderDynamic() {
    const cur = getCurrent(), svc = SERVICES.find(s => s.id === cur.svc), cont = document.getElementById('dynamicFieldsContainer');
    if (!svc) { cont.innerHTML = ''; return; }
    let h = '';
    if (svc.fields.includes('libs')) {
      h += `<div class="field"><label>Библиотеки Python</label><input id="libsField" value="${esc(cur.libs)}" placeholder="pandas, numpy…"></div>`;
    }
    if (svc.fields.includes('systems')) {
      h += `<div class="field"><label>Интегрируемые системы</label><input id="systemsField" value="${esc(cur.systems)}" placeholder="CRM, ERP…"></div>`;
    }
    if (svc.fields.includes('url')) {
      h += `<div class="field"><label>Ссылка на сайт</label><input id="urlField" value="${esc(cur.url)}" placeholder="https://…"></div>`;
    }
    if (svc.fields.includes('taskType')) {
      h += `<div class="field"><label>Тип задачи ML</label>
        <select id="taskTypeField">
          <option value="">—</option>
          <option value="Классификация" ${cur.taskType === 'Классификация' ? 'selected' : ''}>Классификация</option>
          <option value="Регрессия" ${cur.taskType === 'Регрессия' ? 'selected' : ''}>Регрессия</option>
        </select></div>`;
      h += `<div class="field"><label>Фреймворк</label><input id="frameworkField" value="${esc(cur.framework)}" placeholder="PyTorch, TensorFlow…"></div>`;
    }
    cont.innerHTML = h;
  }
  
  function renderReqs() {
    const cur = getCurrent();
    document.getElementById('requirementsList').innerHTML = cur.reqs.map((r, i) =>
      `<div class="req-row">
        <input value="${esc(r)}" placeholder="Пожелание ${i + 1}" data-idx="${i}">
        <button class="remove-btn" data-idx="${i}" ${cur.reqs.length <= 1 ? 'disabled' : ''}>×</button>
      </div>`
    ).join('');
  }
  
  function renderExtra() {
    const cur = getCurrent();
    let h = '';
    if (cur.incDead) h += `<div class="field"><label>Сроки выполнения</label><input id="deadField" value="${esc(cur.dead)}" placeholder="Например, 2 недели"></div>`;
    if (cur.incBud) h += `<div class="field"><label>Бюджет</label><input id="budField" value="${esc(cur.bud)}" placeholder="Примерно 50 000 руб."></div>`;
    if (cur.incRisk) h += `<div class="field"><label>Риски</label><textarea id="riskField" rows="2">${esc(cur.risk)}</textarea></div>`;
    document.getElementById('extraSectionsContainer').innerHTML = h;
  }
  
  function updatePreview() {
    const cur = getCurrent(), svc = SERVICES.find(s => s.id === cur.svc);
    let html = `<h2>${esc(cur.pname || 'Название проекта')}</h2>`;
    html += `<p><strong>Услуга:</strong> ${svc?.name || ''}<br><strong>Тематика:</strong> ${cur.topic || 'не указана'}</p>`;
    if (cur.desc) {
      html += `<p><strong>Описание:</strong></p><div style="white-space:pre-wrap;">${esc(cur.desc)}</div>`;
    }
    const ex = [];
    if (cur.libs) ex.push(`Библиотеки: ${cur.libs}`);
    if (cur.systems) ex.push(`Системы: ${cur.systems}`);
    if (cur.url) ex.push(`Сайт: ${cur.url}`);
    if (cur.taskType) ex.push(`Тип ML: ${cur.taskType}`);
    if (cur.framework) ex.push(`Фреймворк: ${cur.framework}`);
    if (ex.length) html += `<p>${ex.join(' | ')}</p>`;
    const reqs = cur.reqs.filter(r => r.trim());
    if (reqs.length) {
      html += `<p><strong>Требования:</strong></p><ul>${reqs.map(r => `<li>${esc(r)}</li>`).join('')}</ul>`;
    }
    if (cur.incDead && cur.dead) html += `<p><strong>Сроки:</strong> ${esc(cur.dead)}</p>`;
    if (cur.incBud && cur.bud) html += `<p><strong>Бюджет:</strong> ${esc(cur.bud)}</p>`;
    if (cur.incRisk && cur.risk) html += `<p><strong>Риски:</strong> ${esc(cur.risk)}</p>`;
    if (cur.auto && svc?.autom) {
      html += `<div style="border-left:4px solid var(--beige); padding-left:1rem; margin-top:1rem;">
        <strong>Чек-лист автоматизации:</strong>
        <ul>
          <li>Проверить текущий процесс</li>
          <li>Выбрать инструменты</li>
          <li>Настроить обработку ошибок</li>
          <li>Логирование</li>
          <li>Тестирование</li>
          <li>Безопасность</li>
        </ul>
      </div>`;
    }
    document.getElementById('livePreview').innerHTML = html;
    document.getElementById('validationWarning').classList.toggle('hidden', !(cur.desc.length > 0 && cur.desc.length < 30));
  }
  
  function renderHistory() {
    const cur = getCurrent(), cont = document.getElementById('historyList');
    if (!cur.hist.length) { cont.innerHTML = '<p style="opacity:0.6;">Пока пусто</p>'; return; }
    cont.innerHTML = cur.hist.map((h, i) =>
      `<div style="display:flex; justify-content:space-between; padding:0.3rem 0;">
        <span>${esc(h.project)}</span>
        <div>
          <span class="badge hist-pdf" data-idx="${i}" style="cursor:pointer; margin-left:4px;">PDF</span>
          <span class="badge hist-txt" data-idx="${i}" style="cursor:pointer; margin-left:4px;">TXT</span>
          <span class="badge hist-md" data-idx="${i}" style="cursor:pointer; margin-left:4px;">MD</span>
        </div>
      </div>`
    ).join('');
  }
  
  // ========== СИНХРОНИЗАЦИЯ ==========
  function syncForm() {
    const cur = getCurrent();
    cur.pname = document.getElementById('projectName').value;
    cur.topic = document.getElementById('topic').value;
    cur.desc = document.getElementById('description').value;
    cur.auto = document.getElementById('needAutomationChecklist').checked;
    cur.incDead = document.getElementById('includeDeadline').checked;
    cur.incBud = document.getElementById('includeBudget').checked;
    cur.incRisk = document.getElementById('includeRisks').checked;
    const g = id => { const el = document.getElementById(id); return el ? el.value : ''; };
    cur.libs = g('libsField');
    cur.systems = g('systemsField');
    cur.url = g('urlField');
    cur.taskType = g('taskTypeField');
    cur.framework = g('frameworkField');
    cur.dead = g('deadField');
    cur.bud = g('budField');
    cur.risk = g('riskField');
    cur.reqs = Array.from(document.querySelectorAll('#requirementsList input')).map(i => i.value);
    saveToStorage();
  }
  
  function populateForm() {
    const cur = getCurrent();
    document.getElementById('projectName').value = cur.pname;
    document.getElementById('topic').value = cur.topic;
    document.getElementById('description').value = cur.desc;
    document.getElementById('needAutomationChecklist').checked = cur.auto;
    document.getElementById('includeDeadline').checked = cur.incDead;
    document.getElementById('includeBudget').checked = cur.incBud;
    document.getElementById('includeRisks').checked = cur.incRisk;
  }
  
  function updateAutoVis() {
    const cur = getCurrent(), svc = SERVICES.find(s => s.id === cur.svc);
    document.getElementById('automationCheckboxWrapper').classList.toggle('hidden', !svc?.autom);
    if (!svc?.autom) document.getElementById('needAutomationChecklist').checked = false;
  }
  
  function fullRefresh() {
    populateForm();
    renderProjects();
    renderServices();
    renderDynamic();
    renderReqs();
    renderExtra();
    updateAutoVis();
    updatePreview();
    renderHistory();
  }
  
  // ========== ГЕНЕРАЦИЯ ДОКУМЕНТОВ ==========
  function buildPdfHtml() {
    const cur = getCurrent(), svc = SERVICES.find(s => s.id === cur.svc);
    let h = `<h1>${esc(cur.pname || 'Название проекта')}</h1>`;
    h += `<p><strong>Услуга:</strong> ${svc?.name || ''}<br><strong>Тематика:</strong> ${cur.topic || 'не указана'}</p>`;
    if (cur.desc) {
      h += `<h2>Описание</h2><div style="white-space:pre-wrap;">${esc(cur.desc)}</div>`;
    }
    const ex = [];
    if (cur.libs) ex.push(`Библиотеки: ${cur.libs}`);
    if (cur.systems) ex.push(`Системы: ${cur.systems}`);
    if (cur.url) ex.push(`Сайт: ${cur.url}`);
    if (cur.taskType) ex.push(`Тип ML: ${cur.taskType}`);
    if (cur.framework) ex.push(`Фреймворк: ${cur.framework}`);
    if (ex.length) h += `<p>${ex.join(' | ')}</p>`;
    const reqs = cur.reqs.filter(r => r.trim());
    if (reqs.length) {
      h += `<h2>Требования</h2><ul>${reqs.map(r => `<li>${esc(r)}</li>`).join('')}</ul>`;
    }
    if (cur.incDead && cur.dead) h += `<h2>Сроки</h2><p>${esc(cur.dead)}</p>`;
    if (cur.incBud && cur.bud) h += `<h2>Бюджет</h2><p>${esc(cur.bud)}</p>`;
    if (cur.incRisk && cur.risk) h += `<h2>Риски</h2><p>${esc(cur.risk)}</p>`;
    if (cur.auto && svc?.autom) {
      h += `<h2>Чек-лист автоматизации</h2><ul><li>Проверить текущий процесс</li><li>Выбрать инструменты</li><li>Настроить обработку ошибок</li><li>Логирование</li><li>Тестирование</li><li>Безопасность</li></ul>`;
    }
    return h;
  }
  
  function buildMarkdown() {
    const cur = getCurrent(), svc = SERVICES.find(s => s.id === cur.svc);
    let m = `# ${cur.pname || 'Название проекта'}\n\n`;
    m += `**Услуга:** ${svc?.name || ''}\n**Тематика:** ${cur.topic || 'не указана'}\n\n`;
    m += `## Описание\n\n${cur.desc}\n\n`;
    if (cur.libs) m += `**Библиотеки:** ${cur.libs}\n\n`;
    if (cur.systems) m += `**Системы:** ${cur.systems}\n\n`;
    if (cur.url) m += `**Сайт:** ${cur.url}\n\n`;
    if (cur.taskType) m += `**Тип ML:** ${cur.taskType}\n\n`;
    if (cur.framework) m += `**Фреймворк:** ${cur.framework}\n\n`;
    const reqs = cur.reqs.filter(r => r.trim());
    if (reqs.length) {
      m += `## Требования\n\n${reqs.map((r, i) => `${i + 1}. ${r}`).join('\n')}\n\n`;
    }
    if (cur.incDead && cur.dead) m += `## Сроки\n\n${cur.dead}\n\n`;
    if (cur.incBud && cur.bud) m += `## Бюджет\n\n${cur.bud}\n\n`;
    if (cur.incRisk && cur.risk) m += `## Риски\n\n${cur.risk}\n\n`;
    if (cur.auto && svc?.autom) {
      m += `## Чек-лист автоматизации\n- Проверить текущий процесс\n- Выбрать инструменты\n- Настроить обработку ошибок\n- Логирование\n- Тестирование\n- Безопасность\n`;
    }
    return m;
  }
  
  function buildPlainText() {
    const cur = getCurrent(), svc = SERVICES.find(s => s.id === cur.svc);
    let t = `ТЕХНИЧЕСКОЕ ЗАДАНИЕ\n\nПроект: ${cur.pname || 'Название проекта'}\n`;
    t += `Услуга: ${svc?.name || ''}\nТематика: ${cur.topic || 'не указана'}\n\n`;
    t += `ОПИСАНИЕ\n${cur.desc}\n\n`;
    if (cur.libs) t += `Библиотеки: ${cur.libs}\n`;
    if (cur.systems) t += `Системы: ${cur.systems}\n`;
    if (cur.url) t += `Сайт: ${cur.url}\n`;
    if (cur.taskType) t += `Тип ML: ${cur.taskType}\n`;
    if (cur.framework) t += `Фреймворк: ${cur.framework}\n`;
    const reqs = cur.reqs.filter(r => r.trim());
    if (reqs.length) { t += `\nТРЕБОВАНИЯ\n`; reqs.forEach((r, i) => t += `${i + 1}. ${r}\n`); }
    if (cur.incDead && cur.dead) t += `\nСРОКИ\n${cur.dead}\n`;
    if (cur.incBud && cur.bud) t += `\nБЮДЖЕТ\n${cur.bud}\n`;
    if (cur.incRisk && cur.risk) t += `\nРИСКИ\n${cur.risk}\n`;
    if (cur.auto && svc?.autom) {
      t += `\nЧЕК-ЛИСТ АВТОМАТИЗАЦИИ\n- Проверить текущий процесс\n- Выбрать инструменты\n- Настроить обработку ошибок\n- Логирование\n- Тестирование\n- Безопасность\n`;
    }
    return t;
  }
  
  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }
  
  async function generatePdf() {
    syncForm();
    const cur = getCurrent();
    if (cur.desc.length < 30 && cur.desc && !confirm('Описание короткое. Продолжить?')) return;
  
    // Временный контейнер в DOM
    const pdfContainer = document.createElement('div');
    pdfContainer.style.position = 'absolute';
    pdfContainer.style.left = '-9999px';
    pdfContainer.style.top = '0';
    pdfContainer.style.width = '800px';
    pdfContainer.style.background = 'white';
    pdfContainer.style.color = 'black';
    pdfContainer.style.fontFamily = 'Helvetica, Arial, sans-serif';
    pdfContainer.style.padding = '30px';
    pdfContainer.innerHTML = buildPdfHtml();
    document.body.appendChild(pdfContainer);
  
    await new Promise(r => setTimeout(r, 150));
  
    try {
      await html2pdf().set({
        margin: 10,
        filename: 'Техническое_задание.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      }).from(pdfContainer).save();
      addToHistory('pdf', buildPdfHtml(), buildMarkdown(), buildPlainText());
      toast('PDF сохранён');
    } catch (e) {
      console.error('PDF error:', e);
      toast('Ошибка при создании PDF');
    } finally {
      document.body.removeChild(pdfContainer);
    }
  }
  
  function downloadTxt() {
    syncForm();
    const txt = buildPlainText();
    downloadFile(txt, 'Техническое_задание.txt', 'text/plain');
    addToHistory('txt', buildPdfHtml(), buildMarkdown(), txt);
    toast('TXT скачан');
  }
  
  function downloadMd() {
    syncForm();
    const md = buildMarkdown();
    downloadFile(md, 'Техническое_задание.md', 'text/markdown');
    addToHistory('md', buildPdfHtml(), md, buildPlainText());
    toast('Markdown скачан');
  }
  
  function copyMd() {
    syncForm();
    navigator.clipboard.writeText(buildMarkdown()).then(() => toast('Скопировано в буфер'));
  }
  
  function addToHistory(type, pdfHtml, md, txt) {
    const cur = getCurrent();
    cur.hist.unshift({
      type,
      project: cur.pname || 'Без названия',
      date: new Date().toLocaleDateString('ru'),
      pdfHtml,
      md,
      txt
    });
    if (cur.hist.length > 5) cur.hist.length = 5;
    saveToStorage();
    renderHistory();
  }
  
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 2500);
  }
  
  // ========== ПРИВЯЗКА СОБЫТИЙ ==========
  function bindEvents() {
    document.getElementById('exportBtn').addEventListener('click', () => {
      syncForm();
      downloadFile(JSON.stringify(projects, null, 2), 'мои_проекты.json', 'application/json');
    });
    document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFileInput').click());
    document.getElementById('importFileInput').addEventListener('change', function(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imp = JSON.parse(ev.target.result);
          if (!Array.isArray(imp)) throw new Error();
          projects = imp;
          currentId = projects[0].id;
          saveToStorage();
          fullRefresh();
          toast('Проекты загружены');
        } catch { alert('Файл повреждён'); }
      };
      reader.readAsText(file);
    });
  
    document.getElementById('projectList').addEventListener('click', e => {
      const li = e.target.closest('.project-item');
      const del = e.target.closest('.project-delete');
      if (del) {
        const id = del.dataset.id;
        if (projects.length <= 1) return;
        projects = projects.filter(p => p.id !== id);
        if (currentId === id) currentId = projects[0].id;
        saveToStorage();
        fullRefresh();
      } else if (li && li.dataset.id !== currentId) {
        syncForm();
        currentId = li.dataset.id;
        fullRefresh();
      }
    });
  
    document.getElementById('newProjectBtn').addEventListener('click', () => {
      const name = prompt('Название проекта:');
      if (!name) return;
      syncForm();
      const p = createProject(name);
      projects.push(p);
      currentId = p.id;
      saveToStorage();
      fullRefresh();
    });
  
    document.getElementById('serviceCards').addEventListener('click', e => {
      const card = e.target.closest('.service-card');
      if (!card) return;
      const cur = getCurrent();
      if (cur.svc === card.dataset.id) return;
      cur.svc = card.dataset.id;
      const svc = SERVICES.find(s => s.id === cur.svc);
      if (svc && !svc.fields.includes('libs')) cur.libs = '';
      if (svc && !svc.fields.includes('systems')) cur.systems = '';
      if (svc && !svc.fields.includes('url')) cur.url = '';
      if (svc && !svc.fields.includes('taskType')) cur.taskType = '';
      if (svc && !svc.fields.includes('framework')) cur.framework = '';
      cur.auto = false;
      saveToStorage();
      fullRefresh();
    });
  
    ['projectName', 'topic', 'description'].forEach(id =>
      document.getElementById(id).addEventListener('input', () => { syncForm(); updatePreview(); })
    );
    document.getElementById('needAutomationChecklist').addEventListener('change', () => { syncForm(); updatePreview(); });
    ['includeDeadline', 'includeBudget', 'includeRisks'].forEach(id =>
      document.getElementById(id).addEventListener('change', () => { syncForm(); renderExtra(); updatePreview(); })
    );
    document.getElementById('extraSectionsContainer').addEventListener('input', e => {
      const cur = getCurrent();
      if (e.target.id === 'deadField') cur.dead = e.target.value;
      if (e.target.id === 'budField') cur.bud = e.target.value;
      if (e.target.id === 'riskField') cur.risk = e.target.value;
      saveToStorage();
      updatePreview();
    });
  
    document.getElementById('addRequirementBtn').addEventListener('click', () => {
      const cur = getCurrent();
      cur.reqs.push('');
      saveToStorage();
      renderReqs();
    });
    document.getElementById('requirementsList').addEventListener('click', e => {
      const btn = e.target.closest('.remove-btn');
      if (!btn || btn.disabled) return;
      const idx = parseInt(btn.dataset.idx);
      const cur = getCurrent();
      if (cur.reqs.length <= 1) return;
      cur.reqs.splice(idx, 1);
      saveToStorage();
      renderReqs();
      updatePreview();
    });
    document.getElementById('requirementsList').addEventListener('input', e => {
      if (e.target.tagName === 'INPUT') {
        const idx = parseInt(e.target.dataset.idx);
        const cur = getCurrent();
        cur.reqs[idx] = e.target.value;
        saveToStorage();
        updatePreview();
      }
    });
  
    document.getElementById('dynamicFieldsContainer').addEventListener('input', e => {
      const cur = getCurrent();
      const id = e.target.id;
      if (id === 'libsField') cur.libs = e.target.value;
      if (id === 'systemsField') cur.systems = e.target.value;
      if (id === 'urlField') cur.url = e.target.value;
      if (id === 'frameworkField') cur.framework = e.target.value;
      saveToStorage();
      updatePreview();
    });
    document.getElementById('dynamicFieldsContainer').addEventListener('change', e => {
      if (e.target.id === 'taskTypeField') {
        const cur = getCurrent();
        cur.taskType = e.target.value;
        saveToStorage();
        updatePreview();
      }
    });
  
    document.getElementById('generatePdfBtn').addEventListener('click', generatePdf);
    document.getElementById('generateTxtBtn').addEventListener('click', downloadTxt);
    document.getElementById('generateMdBtn').addEventListener('click', downloadMd);
    document.getElementById('copyMdBtn').addEventListener('click', copyMd);
  
    document.getElementById('historyList').addEventListener('click', e => {
      const badge = e.target.closest('.badge');
      if (!badge) return;
      const cur = getCurrent();
      const idx = parseInt(badge.dataset.idx);
      const entry = cur.hist[idx];
      if (!entry) return;
      if (badge.classList.contains('hist-pdf') && entry.pdfHtml) {
        const pdfContainer = document.createElement('div');
        pdfContainer.style.position = 'absolute';
        pdfContainer.style.left = '-9999px';
        pdfContainer.style.width = '800px';
        pdfContainer.style.background = 'white';
        pdfContainer.style.padding = '30px';
        pdfContainer.innerHTML = entry.pdfHtml;
        document.body.appendChild(pdfContainer);
        html2pdf().set({ filename: 'Техническое_задание.pdf' }).from(pdfContainer).save().then(() => {
          document.body.removeChild(pdfContainer);
        });
      } else if (badge.classList.contains('hist-txt') && entry.txt) {
        downloadFile(entry.txt, 'Техническое_задание.txt', 'text/plain');
      } else if (badge.classList.contains('hist-md') && entry.md) {
        downloadFile(entry.md, 'Техническое_задание.md', 'text/markdown');
      }
    });
  
    document.getElementById('clearHistoryBtn').addEventListener('click', () => {
      const cur = getCurrent();
      cur.hist = [];
      saveToStorage();
      renderHistory();
    });
  
    setInterval(syncForm, 5000);
    window.addEventListener('beforeunload', syncForm);
  }
  
  // ========== ЗАПУСК ==========
  document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    fullRefresh();
    bindEvents();
  });