// Presentation helpers. The planner's own Store, editors and route handlers
// remain the only owners of planner records.
globalThis.PlannerUI = (() => {
  'use strict';
  const identity = 'planner.sidebar.identity';
  function classic() {
    try { return localStorage.getItem(identity) === 'classic'; }
    catch { return false; }
  }
  const brand = () => classic() ? 'S-Planner' : 'Bridgewater';
  function logo(original) {
    if (!classic()) return original(34);
    const img = new Image(34, 34);
    img.alt = '';
    img.src = 'icons/s-planner.svg';
    return img;
  }
  function element(name, cls, text) {
    const node = document.createElement(name);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function settings({general, appearance}, zh, refreshChrome) {
    const body = general.querySelector('.card__body');
    const heading = general.querySelector('.card__title span');
    if (heading) heading.textContent = zh ? '个人资料、语言与帮助' : 'Profile, language & help';
    // Move the original controls with their handlers. Avoid duplicate inputs,
    // sync writes or reliance on a translated label or a fixed row number.
    function group(title, ids) {
      const card = element('section','card');
      const header = element('div','card__head');
      header.append(element('h2','card__title',title));
      const target = element('div','card__body');
      for (const id of ids) {
        const row = body.querySelector('[data-testid="'+id+'"]')?.closest('.kv-row');
        if (row) target.append(row);
      }
      card.append(header, target);
      appearance.append(card);
      return target;
    }
    group(zh ? '亮度与颜色' : 'Brightness & color',
      ['settings-gui-mode-seg','settings-theme-seg','settings-accent-grid']);
    group(zh ? '布局与导航' : 'Layout & navigation',
      ['settings-nav-style','settings-density-seg']);
    group(zh ? '玻璃、背景与光效' : 'Glass, background & glow',
      ['glass-tier-seg','settings-starfield-seg','settings-ambient-glow-seg',
       'settings-glow-effects','settings-glow-intensity-seg','settings-glow-speed-seg','settings-glow-dir-seg']);
    const row = element('label','kv-row');
    const select = element('select','select');
    select.append(new Option('Bridgewater','original'), new Option('S-Planner','classic'));
    select.value = classic() ? 'classic' : 'original';
    select.onchange = () => {
      try { localStorage.setItem(identity,select.value); }
      catch { select.value = classic() ? 'classic' : 'original'; return; }
      refreshChrome();
    };
    row.append(element('span','',zh ? '侧边栏名称与图标（本机）' : 'Sidebar name & icon on this device'),select);
    body.querySelector('[data-testid=settings-display-name]')?.closest('.kv-row')?.after(row);
  }

  function commands(go, label) {
    const zh = Store.settings().lang?.startsWith('zh');
    const items = [
      ['General','通用','general','setup language tips 语言 引导 提示'],
      ['Brightness','亮度','appearance','appearance theme dark light glass color glow 外观 主题 明暗 玻璃 颜色'],
      ['Subjects & grading','科目与评分','grading','grades GPA 科目 评分'],
      ['Data','数据','data','import export 导入 导出'],
      ['About','关于','about','version 版本']
    ];
    return [
      [label,zh?'通用':'General',()=>go('settings','general'),'settings 设置'],
      ...items.map(([en,cn,key,terms])=>[zh?cn:en, label+' › '+(key==='appearance'?(zh?'外观':'Appearance'):(zh?cn:en)),
        ()=>go('settings',key),en+' '+cn+' '+terms])
    ];
  }

  function tip(item, zh) {
    const paths = {
      widget_customize: ['Home › Widgets › Customize','首页 › 小组件 › 自定义'],
      tasks_4state_or_correction: ['Tasks › Correction','任务 › 订正'],
      holiday_register: ['Settings › Subjects & Grading › Manage Holidays','设置 › 科目与评分 › 管理假期'],
      galaxy_fly_or_at: ['Notes › 3D Galaxy','笔记 › 3D 星系'],
      subject_color_customize: ['Timetable › Customize › Subject Colors','课表 › 自定义 › 科目颜色'],
      tool_sidebar_pin: ['Tools › Sidebar','工具 › 侧边栏']
    };
    const path = paths[item.featureId]?.[zh ? 1 : 0];
    return (zh ? item.zh : item.en) + (path ? '  ·  '+path : '');
  }
  function brightness(zh, theme) {
    const modes = {auto:'自动',light:'浅色',dark:'深色',midnight:'星夜',oled:'纯黑'};
    return zh ? '切换亮度与主题（当前为'+(modes[theme]||theme)+'）' :
      'Switch brightness and theme (currently '+theme+')';
  }
  function jump(root, day, zh) {
    root.querySelector('[data-testid=today-mode-today]')?.focus({preventScroll:true});
    root.scrollIntoView({block:'start'});
    UI.toast((zh?'今天 · ':'Today · ')+day);
  }
  function metadata(name, store) {
    const key = value => String(value||'').normalize('NFKC').trim().toLowerCase();
    const value = key(name);
    const subjects = store.activeSubjects();
    if (subjects.some(s => [s.name,s.nameZh,s.code].some(x => key(x)===value))) return false;
    return /(?:^|\s*[—–·-]\s*)(?:course hub|课程主页|课程)$|^(?:room|teacher|教室|教师|老师)\s*[:：]|^(?:mr|ms|mrs|dr|prof)\.\s+|^\d{1,2}:\d{2}(?:\s*[-–]\s*\d{1,2}:\d{2})?$/iu.test(value)
      || subjects.some(s => [s.teacher,s.room].some(x => x && key(x)===value));
  }
  const generated = note => note.generated === 'planner' && /^hub_/.test(note.id);
  async function excerpt(card,note,load,notes,el,clear,store) {
    const preview = card.querySelector('.note-card__excerpt');
    if (!preview) return;
    const text = String(note.body||'').slice(0,600);
    preview.textContent = '';
    try {
      await load();
      if (!preview.isConnected) return;
      const reader = notes()?.renderMarkdownDom;
      if (!reader) throw new Error('Reader unavailable');
      // A card already acts as a button. Its excerpt must not contain active
      // links, calculators or other nested controls.
      reader(text.replace(/@\[([^\]]+)\]/g,'$1'),preview,el,clear,{storeRef:store});
      for (const link of preview.querySelectorAll('a,button')) link.replaceWith(link.textContent);
    } catch {
      preview.textContent = text.slice(0,120);
    }
  }
  // Render the pipe tables emitted by the schedule generator, using the
  // reader's inline DOM builder. No note content is interpreted as HTML.
  function table(lines, start, parent, inline) {
    const cells = line => line.trim().replace(/^\||\|$/g,'').split('|').map(v=>v.trim());
    if (!lines[start].includes('|') || !lines[start+1]?.includes('|')) return start;
    const headers = cells(lines[start]);
    const rules = cells(lines[start+1]);
    if (headers.length<2 || rules.length!==headers.length || !rules.every(s=>/^:?-{3,}:?$/.test(s))) return start;
    const wrap = element('div','note-grid');
    const grid = document.createElement('table');
    function row(section,values,tag) {
      const tr = section.insertRow();
      for (const value of values) {
        const cell = document.createElement(tag);
        inline(cell,value);
        tr.append(cell);
      }
    }
    row(grid.createTHead(),headers,'th');
    const body = grid.createTBody();
    let cursor = start+2;
    while (lines[cursor]?.includes('|') && cells(lines[cursor]).length===headers.length) {
      row(body,cells(lines[cursor++]),'td');
    }
    wrap.append(grid);
    parent.append(wrap);
    return cursor;
  }
  return {classic,brand,logo,settings,commands,tip,brightness,jump,metadata,generated,excerpt,table};
})();
