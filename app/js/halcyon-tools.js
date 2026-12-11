/* === js/shsid-gpa.js === */
/* S-Planner — SHSID GPA estimate and interface.
 *
 * Course availability is checked against local reference catalogs and public
 * SHSID department pages where possible. Numeric bands, credits and offsets
 * remain community reference rules, not an official transcript formula.
 * Results may be inaccurate and must be verified with SHSID records.
 */
(function (global) {
  'use strict';

  var G = {};
  var VERSION = 1;

  function text(v) {
    var lang = global.I18N && global.I18N.getLang ? global.I18N.getLang() : 'en';
    if (v && typeof v === 'object') return skinMeta(v[lang] || v.en || '', lang);
    return String(v || '');
  }
  /* GNOME skin: programme labels use commas, not middle dots. */
  function skinMeta(s, lang) {
    if (!(global.I18N && global.I18N.skin && global.I18N.skin())) return s;
    return String(s).replace(/ · /g, lang === 'zh' ? '，' : ', ');
  }
  function loc(en, zh) { return { en: en, zh: zh }; }

  var LEVEL_NAMES = {
    'S': loc('S', '标准'),
    'S+': loc('S+', '标准加'),
    'H': loc('H', '荣誉'),
    'H+': loc('H+', '荣誉加'),
    'AP': loc('AP', 'AP'),
    'AL': loc('A-Level', 'A-Level'),
    'IB': loc('IB', 'IB'),
    'I2': loc('I–II', 'I–II'),
    'I34': loc('III–IV', 'III–IV'),
    'C5': loc('V–VIII', 'V–VIII'),
    'IX': loc('IX', 'IX')
  };

  var PERCENT_BANDS = [
    { id: 'f', min: 0, max: 59.999999, badge: 'F', letter: 'F', base: 0.0, unweighted: 0 },
    { id: 'c', min: 60, max: 67.999999, badge: 'C', letter: 'C/C-', base: 2.6, unweighted: 2 },
    { id: 'cplus', min: 68, max: 72.999999, badge: 'C+', letter: 'C+', base: 3.0, unweighted: 2 },
    { id: 'bminus', min: 73, max: 77.999999, badge: 'B-', letter: 'B-', base: 3.3, unweighted: 3 },
    { id: 'b', min: 78, max: 82.999999, badge: 'B', letter: 'B', base: 3.6, unweighted: 3 },
    { id: 'bplus', min: 83, max: 87.999999, badge: 'B+', letter: 'B+', base: 3.9, unweighted: 3 },
    { id: 'aminus', min: 88, max: 92.999999, badge: 'A-', letter: 'A-', base: 4.2, unweighted: 4 },
    { id: 'a', min: 93, max: 100.000001, badge: 'A+', letter: 'A/A+', base: 4.5, unweighted: 4 }
  ];

  var IB_BANDS = {
    1: { badge: 'F', letter: 'F', base: 0.0, unweighted: 0 },
    2: { badge: 'F', letter: 'F', base: 0.0, unweighted: 0 },
    3: { badge: 'F', letter: 'F', base: 0.0, unweighted: 0 },
    4: { badge: 'C', letter: 'C/C-', base: 2.6, unweighted: 2 },
    5: { badge: 'B-', letter: 'B-', base: 3.3, unweighted: 3 },
    6: { badge: 'B+', letter: 'B+', base: 3.9, unweighted: 3 },
    7: { badge: 'A+', letter: 'A/A+', base: 4.5, unweighted: 4 }
  };

  var IB_OTHER_BANDS = {
    F: { badge: 'F', letter: 'F', base: 0.0, unweighted: 0, matrix: 0 },
    D: { badge: 'D', letter: 'D', base: 0.0, unweighted: 1, matrix: 1 },
    C: { badge: 'C', letter: 'C', base: 2.5, unweighted: 2, matrix: 2 },
    B: { badge: 'B', letter: 'B', base: 4.0, unweighted: 3, matrix: 3 },
    A: { badge: 'A', letter: 'A', base: 4.5, unweighted: 4, matrix: 4 }
  };

  var TOK_EE_MATRIX = [
    [0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 2.5, 4.0],
    [0.0, 0.0, 2.5, 2.5, 4.0],
    [0.0, 2.5, 2.5, 4.0, 4.5],
    [0.0, 4.0, 4.0, 4.5, 4.5]
  ];

  function lev(id, credit, offset) {
    return { id: id, label: LEVEL_NAMES[id], credit: credit, offset: offset };
  }

  function makeLevels(kind, credit, opts) {
    opts = opts || {};
    switch (kind) {
      case 'english':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.4), lev('H', credit, -0.2), lev('H+', credit, -0.1)]
          .concat(opts.ap ? [lev('AP', opts.apCredit || credit, 0)] : []);
      case 'schoolPlus':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2)];
      case 'schoolPlusNoH':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35)];
      case 'schoolHPlus':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2), lev('H+', credit, -0.1)];
      case 'math9':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2), lev('H+', credit, -0.1)];
      case 'math10':
        return [lev('S', credit, -0.5), lev('H', credit, -0.2)]
          .concat(opts.ap ? [lev('AP', opts.apCredit || credit, 0)] : []);
      case 'chem9':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2)];
      case 'phys9':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2)];
      case 'schoolNoPlus':
        return [lev('S', credit, -0.5), lev('H', credit, -0.2)];
      case 'schoolAP':
        return [lev('S', credit, -0.5), lev('H', credit, -0.2)]
          .concat(opts.ap ? [lev('AP', opts.apCredit || credit, 0)] : []);
      case 'chineseMiddle':
        return [lev('I2', credit, -0.4), lev('I34', credit, -0.3), lev('S', credit, -0.2), lev('IX', credit, -0.1)];
      case 'chineseHigh':
        return [lev('I2', credit, -0.5), lev('I34', credit, -0.4), lev('C5', credit, -0.3), lev('IX', credit, -0.2)]
          .concat(opts.ap ? [lev('AP', opts.apCredit || credit, -0.3)] : []);
      case 'mathAdvanced':
        return [lev('S', credit, -0.5), lev('H', credit, -0.2), lev('AL', credit, 0), lev('AP', credit, 0)];
      case 'moduleScience':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2), lev('AL', credit, 0), lev('AP', credit, 0)];
      case 'moduleHumanities':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2), lev('AP', credit, 0)];
      case 'moduleCombined':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2),
          lev('AL', opts.alCredit || credit, 0), lev('AP', opts.apCredit || credit, 0)];
      case 'moduleM3':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2)];
      case 'moduleM4':
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2),
          lev('AL', opts.alCredit || credit, 0), lev('AP', opts.apCredit || credit, 0)];
      case 'art':
        return [lev('S', credit, -0.5), lev('H', credit, -0.2)]
          .concat(opts.ap ? [lev('AP', opts.apCredit || credit, 0)] : []);
      case 'ib':
        return [lev('IB', credit, 0)];
      case 'ibOther':
        return [lev('IB', credit, 0)];
      default:
        return [lev('S', credit, -0.5), lev('S+', credit, -0.35), lev('H', credit, -0.2)];
    }
  }

  function slot(id, label, credit, scoreKind, choices, levelKind, opts, group) {
    opts = opts || {};
    return {
      id: id,
      label: label,
      credit: credit,
      kind: scoreKind || 'percent',
      choices: choices || null,
      levels: makeLevels(levelKind || 'schoolPlus', credit, opts),
      group: group || null,
      optional: !!opts.optional
    };
  }

  var SCIENCE_CHOICES = [loc('Biology', '生物'), loc('Chemistry', '化学'), loc('Physics', '物理')];
  var G9_ELECTIVES = [loc('Biology', '生物'), loc('Geography', '地理'), loc('Computer Science', '计算机科学')];
  var G10_SCIENCES = [loc('Biology', '生物'), loc('Chemistry', '化学'), loc('Physics', '物理')];
  var G10_ELECTIVES = [
    loc('Economics', '经济'), loc('Geography', '地理'), loc('Computer Science', '计算机科学'),
    loc('Music', '音乐'), loc('Visual Arts', '视觉艺术'), loc('Drama', '戏剧')
  ];
  var HUMANITY_CHOICES = [
    loc('US Overview', '美国概况'), loc('Human Geography', '人文地理'), loc('Chinese History', '中国历史'),
    loc('Western Civilization', '西方文明'), loc('Psychology', '心理学'), loc('Computer Science', '计算机科学'),
    loc('Art', '艺术'), loc('US History', '美国历史'), loc('World History', '世界历史'),
    loc('Economics', '经济'), loc('Art History', '艺术史')
  ];
  var M4_CHOICES = [
    loc('Environmental Engineering', '环境工程'), loc('Philosophy', '哲学'), loc('Creative Writing', '创意写作'),
    loc('Business Management', '商业管理'), loc('Computer Skills', '计算机技能'), loc('Introduction to Law', '法学入门'),
    loc('Psychology', '心理学'), loc('French', '法语'), loc('Spanish', '西班牙语'), loc('Japanese', '日语'),
    loc('Music Theory', '乐理')
  ];
  var M5_CHOICES = [
    loc('Opera Singing', '歌剧演唱'), loc('Acappella', '阿卡贝拉'), loc('Applied Acting', '应用表演'),
    loc('Arts 1', '艺术 1'), loc('French', '法语'), loc('Spanish', '西班牙语'), loc('Japanese', '日语'),
    loc('Economics', '经济'), loc('Environmental Science', '环境科学')
  ];
  var IB_ELECTIVES = [
    loc('Biology', '生物'), loc('Chemistry', '化学'), loc('Economics', '经济'),
    loc('Environmental Systems', '环境系统'), loc('History', '历史'), loc('Computer Science', '计算机科学'),
    loc('Music', '音乐'), loc('Physics', '物理'), loc('Psychology', '心理学'), loc('Visual Arts', '视觉艺术')
  ];
  var M45_CHOICES = M4_CHOICES.concat(M5_CHOICES);

  function buildSchedules() {
    var list = [];

    list.push({
      id: 'g7-school', grade: 7, track: 'school',
      label: loc('Grade 7 · School', '7 年级 · 校内课程'),
      slots: [
        slot('eng', loc('English', '英语'), 6, 'percent', null, 'english'),
        slot('math', loc('Mathematics', '数学'), 6, 'percent', null, 'schoolPlus'),
        slot('hist', loc('History', '历史'), 5, 'percent', null, 'schoolPlus'),
        slot('chi', loc('Chinese', '中文'), 5, 'percent', null, 'chineseMiddle'),
        slot('sci', loc('Science', '科学'), 3, 'percent', null, 'schoolPlusNoH'),
        slot('art', loc('Art', '艺术'), 1, 'percent', null, 'art')
      ]
    });

    list.push({
      id: 'g8-school', grade: 8, track: 'school',
      label: loc('Grade 8 · School', '8 年级 · 校内课程'),
      slots: [
        slot('eng', loc('English', '英语'), 6, 'percent', null, 'english'),
        slot('math', loc('Mathematics', '数学'), 6, 'percent', null, 'schoolHPlus'),
        slot('geo', loc('Geography', '地理'), 5, 'percent', null, 'schoolHPlus'),
        slot('chi', loc('Chinese', '中文'), 5, 'percent', null, 'chineseMiddle'),
        slot('bio', loc('Biological Science', '生物科学'), 3, 'percent', null, 'schoolNoPlus'),
        slot('phy', loc('Physical Science', '物理科学'), 2.5, 'percent', null, 'schoolNoPlus'),
        slot('art', loc('Art', '艺术'), 1, 'percent', null, 'art')
      ]
    });

    list.push({
      id: 'g9-school', grade: 9, track: 'school',
      label: loc('Grade 9 · School', '9 年级 · 校内课程'),
      slots: [
        slot('eng', loc('English', '英语'), 6.5, 'percent', null, 'english'),
        slot('math', loc('Geometry', '几何'), 6, 'percent', null, 'math9'),
        slot('hist', loc('History', '历史'), 4, 'percent', null, 'schoolHPlus'),
        slot('chem', loc('Chemistry', '化学'), 3, 'percent', null, 'chem9'),
        slot('chi', loc('Chinese', '中文'), 3, 'percent', null, 'chineseHigh'),
        slot('elec', loc('Elective', '选修'), 3, 'percent', G9_ELECTIVES, 'schoolNoPlus'),
        slot('phy', loc('Physics', '物理'), 3, 'percent', null, 'phys9'),
        slot('art', loc('Art', '艺术'), 1, 'percent', null, 'art')
      ]
    });

    list.push({
      id: 'g10-school', grade: 10, track: 'school',
      label: loc('Grade 10 · School + AP options', '10 年级 · 校内课程 + AP'),
      slots: [
        slot('eng', loc('English', '英语'), 6, 'percent', null, 'english', { ap: true }),
        slot('chi', loc('Chinese', '中文'), 3, 'percent', null, 'chineseHigh', { ap: true }),
        slot('math', loc('Pre-Calculus', '微积分预备'), 5.5, 'percent', null, 'math10', { ap: true }),
        slot('hist', loc('History', '历史'), 4, 'percent', null, 'schoolAP', { ap: true, apCredit: 5 }),
        slot('sci1', loc('Science 1', '科学 1'), 4, 'percent', G10_SCIENCES, 'schoolNoPlus'),
        slot('sci2', loc('Science 2', '科学 2'), 4, 'percent', G10_SCIENCES, 'schoolNoPlus'),
        slot('elec', loc('Elective', '选修'), 4, 'percent', G10_ELECTIVES, 'schoolAP', { ap: true }),
        slot('art', loc('Art', '艺术'), 1, 'percent', null, 'art')
      ]
    });

    function apSlots(twoScience, combined, splitElectives, grade) {
      var math = slot('math', loc('Mathematics', '数学'), 6, 'percent', null, 'mathAdvanced');
      var eng = slot('eng', loc('English', '英语'), 6, 'percent', null, 'english', { ap: true });
      var chi = slot('chi', loc('Chinese', '中文'), 3, 'percent', null, 'chineseHigh', { ap: true });
      var hum = slot('hum', loc('Humanities module', '人文模块'), 4.5, 'percent', HUMANITY_CHOICES, 'moduleHumanities');
      var artOpt = slot('art', loc('Art', '艺术'), 1, 'percent', null, 'art', { ap: true, optional: true });
      if (twoScience) {
        return [math, eng,
          slot('sci1', loc('Science module 1', '科学模块 1'), 6, 'percent', SCIENCE_CHOICES, 'moduleScience'),
          slot('sci2', loc('Science module 2', '科学模块 2'), 6, 'percent', SCIENCE_CHOICES, 'moduleScience'),
          hum, chi, artOpt];
      }
      if (combined) {
        return [math, eng,
          slot('sci', loc('Science module', '科学模块'), 6, 'percent', SCIENCE_CHOICES, 'moduleScience'),
          hum,
          slot('m34', loc('Elective module', '选修模块'), 3, 'percent', M45_CHOICES, 'moduleCombined', { alCredit: 6, apCredit: 4.5 }),
          chi, artOpt];
      }
      return [math, eng,
        slot('sci', loc('Science module', '科学模块'), 6, 'percent', SCIENCE_CHOICES, 'moduleScience'),
        hum,
        slot('m3', loc('Elective module 1', '选修模块 1'), 3, 'percent', M4_CHOICES, 'moduleM3', null, { kind: 'max', id: 'm34' }),
        slot('m4', loc('Elective module 2', '选修模块 2'), 3, 'percent', M5_CHOICES, 'moduleM4', { alCredit: 6, apCredit: 4.5 }, { kind: 'max', id: 'm34' }),
        chi, artOpt];
    }

    [11, 12].forEach(function (grade) {
      list.push({
        id: 'g' + grade + '-ap-2sci', grade: grade, track: 'ap-a-level',
        label: loc('Grade ' + grade + ' · AP/A-Level · 2 sciences', grade + ' 年级 · AP/A-Level · 2 门科学'),
        slots: apSlots(true, false, false, grade)
      });
      list.push({
        id: 'g' + grade + '-ap-combined', grade: grade, track: 'ap-a-level',
        label: loc('Grade ' + grade + ' · AP/A-Level · science + combined elective', grade + ' 年级 · AP/A-Level · 科学 + 合并选修'),
        slots: apSlots(false, true, false, grade)
      });
      list.push({
        id: 'g' + grade + '-ap-split', grade: grade, track: 'ap-a-level',
        label: loc('Grade ' + grade + ' · AP/A-Level · science + 2 electives', grade + ' 年级 · AP/A-Level · 科学 + 2 门选修'),
        slots: apSlots(false, false, true, grade)
      });
    });

    function ibSlots(withEE) {
      var out = [
        slot('math', loc('Mathematics', '数学'), 1, 'ib', null, 'ib'),
        slot('eng', loc('English', '英语'), 1, 'ib', null, 'ib'),
        slot('chi', loc('Chinese', '中文'), 1, 'ib', null, 'ib'),
        slot('e1', loc('IB elective 1', 'IB 选修 1'), 1, 'ib', IB_ELECTIVES, 'ib'),
        slot('e2', loc('IB elective 2', 'IB 选修 2'), 1, 'ib', IB_ELECTIVES, 'ib'),
        slot('e3', loc('IB elective 3', 'IB 选修 3'), 1, 'ib', IB_ELECTIVES, 'ib')
      ];
      if (withEE) {
        out.push(slot('tok', loc('Theory of Knowledge', '知识论'), 0.5, 'ibOther', null, 'ibOther', null, { kind: 'matrix', id: 'tokee', index: 0 }));
        out.push(slot('ee', loc('Extended Essay', '拓展论文'), 0.5, 'ibOther', null, 'ibOther', null, { kind: 'matrix', id: 'tokee', index: 1 }));
      } else {
        out.push(slot('tok', loc('Theory of Knowledge', '知识论'), 0.5, 'ibOther', null, 'ibOther'));
      }
      return out;
    }

    list.push({
      id: 'g11-ib', grade: 11, track: 'ib',
      label: loc('Grade 11 · IB · without EE', '11 年级 · IB · 不含 EE'),
      slots: ibSlots(false)
    });
    list.push({
      id: 'g11-ib-ee', grade: 11, track: 'ib',
      label: loc('Grade 11 · IB · with EE', '11 年级 · IB · 含 EE'),
      slots: ibSlots(true)
    });
    list.push({
      id: 'g12-ib', grade: 12, track: 'ib',
      label: loc('Grade 12 · IB', '12 年级 · IB'),
      slots: ibSlots(true)
    });

    return list;
  }

  var SCHEDULES = buildSchedules();
  var GRADES = [7, 8, 9, 10, 11, 12];

  function schedulesForGrade(grade) {
    return SCHEDULES.filter(function (s) { return s.grade === Number(grade); });
  }
  function scheduleById(id) {
    for (var i = 0; i < SCHEDULES.length; i++) if (SCHEDULES[i].id === id) return SCHEDULES[i];
    return null;
  }
  function levelOf(slotDef, levelId) {
    for (var i = 0; i < slotDef.levels.length; i++) {
      if (slotDef.levels[i].id === levelId) return slotDef.levels[i];
    }
    return slotDef.levels[0];
  }

  function percentScore(value) {
    if (value === '' || value === null || value === undefined) return null;
    if (typeof value === 'string') {
      value = value.trim();
      if (!value) return null;
    }
    /* A letter grade typed straight into a percent slot ("A-", "b+") maps to
       the band that letter's midpoint falls into — same stand-in the rest of
       the planner uses. */
    var lv = String(value).trim().toUpperCase();
    if (global.CALC && global.CALC.isLetter && global.CALC.isLetter(lv)) {
      var mid = global.CALC.MID[lv];
      if (mid !== undefined) return percentScore(String(mid));
    }
    var n = Number(value);
    if (isNaN(n) || n < 0 || n > 100) return null;
    /* Highest band whose lower bound is reached. Testing `max` too left gaps
       (59.9999995 fell between 59.999999 and 60 and the course vanished);
       `max` is only used for the scale labels. No rounding: 92.9 is an A-. */
    for (var i = PERCENT_BANDS.length - 1; i >= 0; i--) {
      if (n >= PERCENT_BANDS[i].min) return PERCENT_BANDS[i];
    }
    return null;
  }

  function scoreInfo(slotDef, value) {
    if (value === '' || value === null || value === undefined) return null;
    if (slotDef.kind === 'ib') {
      var n = Number(value);
      if (!Number.isInteger(n) || n < 1 || n > 7) return null;
      return IB_BANDS[n];
    }
    if (slotDef.kind === 'ibOther') {
      var key = String(value).trim().toUpperCase();
      return IB_OTHER_BANDS[key] || null;
    }
    return percentScore(value);
  }

  function topScoreValue(slotDef) {
    if (slotDef.kind === 'ib') return 7;
    if (slotDef.kind === 'ibOther') return 'A';
    return 100;
  }

  function validInput(slotDef, raw) {
    raw = raw && typeof raw === 'object' ? raw : {};
    var input = { course: -1, level: slotDef.levels[0].id, score: '', credit: '' };
    if (slotDef.choices) {
      var c = Number(raw.course);
      input.course = (!isNaN(c) && c >= 0 && c < slotDef.choices.length) ? c : -1;
    }
    var found = false;
    for (var i = 0; i < slotDef.levels.length; i++) {
      if (slotDef.levels[i].id === raw.level) { input.level = raw.level; found = true; break; }
    }
    if (!found) input.level = slotDef.levels[0].id;
    if (raw.score !== undefined && raw.score !== null) input.score = String(raw.score);
    if (scoreInfo(slotDef, input.score) === null) input.score = '';
    if (raw.credit !== '' && raw.credit !== undefined && raw.credit !== null) {
      var cr = Number(raw.credit);
      if (isFinite(cr) && cr > 0 && cr <= 20) input.credit = Math.round(cr * 100) / 100;
    }
    return input;
  }

  function defaultState() {
    return {
      version: VERSION,
      grade: 10,
      scheduleId: 'g10-school',
      activeSemester: 's1',
      /* 'simple': every course counts once. 'credit': courses count by credit,
         like the weighted GPA. Schools differ, so the student picks. */
      unweightedMode: 'simple',
      semesters: { s1: {}, s2: {} }
    };
  }

  function sanitizeState(candidate) {
    var state = defaultState();
    candidate = candidate && typeof candidate === 'object' ? candidate : {};
    if (GRADES.indexOf(Number(candidate.grade)) >= 0) state.grade = Number(candidate.grade);
    var byGrade = schedulesForGrade(state.grade);
    var wanted = scheduleById(candidate.scheduleId);
    state.scheduleId = (wanted && wanted.grade === state.grade) ? wanted.id : byGrade[0].id;
    state.activeSemester = candidate.activeSemester === 's2' ? 's2' : 's1';
    state.unweightedMode = candidate.unweightedMode === 'credit' ? 'credit' : 'simple';
    var schedule = scheduleById(state.scheduleId);
    ['s1', 's2'].forEach(function (semKey) {
      state.semesters[semKey] = {};
      var rawSem = candidate.semesters && candidate.semesters[semKey];
      schedule.slots.forEach(function (slotDef) {
        state.semesters[semKey][slotDef.id] = validInput(slotDef, rawSem && rawSem[slotDef.id]);
      });
    });
    return state;
  }

  function effectiveCredit(slotDef, level, input) {
    var cr = input && input.credit !== '' && input.credit !== undefined && input.credit !== null ? Number(input.credit) : NaN;
    if (isFinite(cr) && cr > 0 && cr <= 20) return cr;
    return level.credit || slotDef.credit;
  }

  function evaluateSlot(slotDef, input) {
    input = input || { level: slotDef.levels[0].id, score: '', credit: '' };
    var level = levelOf(slotDef, input.level);
    var score = scoreInfo(slotDef, input.score);
    var credit = effectiveCredit(slotDef, level, input);
    if (slotDef.choices && Number(input.course) < 0) {
      return { slot: slotDef, input: input, level: level, score: null, selected: false, value: null, credit: credit, weightedValue: 0, unweighted: null };
    }
    if (!score) {
      return { slot: slotDef, input: input, level: level, score: null, selected: false, value: null, credit: credit, weightedValue: 0, unweighted: null };
    }
    var value = Math.max(0, score.base + (level.offset || 0));
    return {
      slot: slotDef,
      input: input,
      level: level,
      score: score,
      selected: true,
      value: value,
      credit: credit,
      weightedValue: value * credit,
      unweighted: score.unweighted
    };
  }

  function computeSemester(schedule, inputs, unweightedMode) {
    inputs = inputs || {};
    var normal = [], maxGroups = {}, matrixGroups = {};
    schedule.slots.forEach(function (slotDef) {
      var input = inputs[slotDef.id] || { level: slotDef.levels[0].id, score: '' };
      var result = evaluateSlot(slotDef, input);
      if (slotDef.group && slotDef.group.kind === 'max') {
        var key = slotDef.group.id;
        if (!maxGroups[key]) maxGroups[key] = [];
        maxGroups[key].push(result);
      } else if (slotDef.group && slotDef.group.kind === 'matrix') {
        var mkey = slotDef.group.id;
        if (!matrixGroups[mkey]) matrixGroups[mkey] = [];
        matrixGroups[mkey].push(result);
      } else {
        normal.push(result);
      }
    });

    Object.keys(maxGroups).forEach(function (key) {
      var candidates = maxGroups[key];
      var winner = null;
      candidates.forEach(function (r) {
        if (r.selected && (!winner || r.weightedValue > winner.weightedValue)) winner = r;
      });
      candidates.forEach(function (r) {
        r.groupWinner = r === winner;
        r.groupExcluded = r.selected && r !== winner;
        normal.push(r);
      });
    });

    Object.keys(matrixGroups).forEach(function (key) {
      var pair = matrixGroups[key].sort(function (a, b) {
        return (a.slot.group.index || 0) - (b.slot.group.index || 0);
      });
      var first = pair[0], second = pair[1];
      if (first && second && first.selected && second.selected) {
        var value = TOK_EE_MATRIX[first.score.matrix][second.score.matrix];
        first.matrixValue = value; second.matrixValue = value;
        first.value = value; second.value = value;
        first.weightedValue = value * first.credit;
        second.weightedValue = value * second.credit;
      } else {
        pair.forEach(function (r) { if (r.selected) r.matrixValue = r.value; });
      }
      pair.forEach(function (r) { normal.push(r); });
    });

    var weightedPoints = 0, credits = 0, selectedCourses = 0;
    var unweightedPoints = 0, unweightedCount = 0, unweightedCreditPoints = 0, unweightedCredits = 0;
    normal.forEach(function (r) {
      if (r.selected && !r.groupExcluded) {
        weightedPoints += r.weightedValue;
        credits += r.credit;
        selectedCourses++;
      }
      if (r.selected && !r.groupExcluded && r.unweighted !== null && r.unweighted !== undefined) {
        unweightedPoints += r.unweighted;
        unweightedCount++;
        unweightedCreditPoints += r.unweighted * r.credit;
        unweightedCredits += r.credit;
      }
    });

    return {
      rows: normal,
      weightedPoints: weightedPoints,
      credits: credits,
      selectedCourses: selectedCourses,
      gpa: credits > 0 ? weightedPoints / credits : null,
      unweightedPoints: unweightedPoints,
      unweightedCount: unweightedCount,
      unweightedCreditPoints: unweightedCreditPoints,
      unweightedCredits: unweightedCredits,
      unweightedSimple: unweightedCount > 0 ? unweightedPoints / unweightedCount : null,
      unweightedByCredit: unweightedCredits > 0 ? unweightedCreditPoints / unweightedCredits : null,
      unweighted: unweightedMode === 'credit'
        ? (unweightedCredits > 0 ? unweightedCreditPoints / unweightedCredits : null)
        : (unweightedCount > 0 ? unweightedPoints / unweightedCount : null)
    };
  }

  function avgOf(values) {
    var v = values.filter(function (x) { return x !== null && x !== undefined; });
    return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null;
  }

  /* "Unweighted · 3.500 (by course) · 3.600 by credit": the chosen mode first,
     the other in brackets so the two can be compared at a glance. */
  function unweightedLine(r) {
    var fmt = function (v) { return v === null || v === undefined ? '—' : v.toFixed(3); };
    var T = function (k) { return global.I18N.t(k); };
    var credit = r.unweightedMode === 'credit';
    var main = credit ? r.unweightedByCreditGPA : r.unweightedSimpleGPA;
    var other = credit ? r.unweightedSimpleGPA : r.unweightedByCreditGPA;
    var sep = global.I18N.colon ? global.I18N.colon(' · ') : ' · ';
    return T('gpa_unweighted') + sep + fmt(main) + ' (' + T(credit ? 'gpa_unweighted_simple' : 'gpa_unweighted_credit') + ' ' + fmt(other) + ')';
  }

  function computeState(state) {
    state = sanitizeState(state);
    var schedule = scheduleById(state.scheduleId);
    var s1 = computeSemester(schedule, state.semesters.s1, state.unweightedMode);
    var s2 = computeSemester(schedule, state.semesters.s2, state.unweightedMode);
    var totalCredits = s1.credits + s2.credits;
    var weightedGPA = totalCredits > 0 ? (s1.weightedPoints + s2.weightedPoints) / totalCredits : null;
    var totalUwCreds = (s1.unweightedCredits || 0) + (s2.unweightedCredits || 0);
    var unweightedByCreditGPA = totalUwCreds > 0 ? ((s1.unweightedCreditPoints || 0) + (s2.unweightedCreditPoints || 0)) / totalUwCreds : null;
    var totalUwCount = (s1.unweightedCount || 0) + (s2.unweightedCount || 0);
    var unweightedSimpleGPA = totalUwCount > 0 ? ((s1.unweightedPoints || 0) + (s2.unweightedPoints || 0)) / totalUwCount : null;
    var activeSemCount = (s1.gpa !== null ? 1 : 0) + (s2.gpa !== null ? 1 : 0);
    return {
      schedule: schedule,
      state: state,
      semesters: { s1: s1, s2: s2 },
      weightedGPA: weightedGPA,
      unweightedGPA: state.unweightedMode === 'credit' ? unweightedByCreditGPA : unweightedSimpleGPA,
      unweightedSimpleGPA: unweightedSimpleGPA,
      unweightedByCreditGPA: unweightedByCreditGPA,
      unweightedMode: state.unweightedMode,
      semesterCount: activeSemCount,
      maxGPA: maximumGpa(schedule)
    };
  }

  var maxCache = {};
  function slotMaximum(slotDef) {
    var top = scoreInfo(slotDef, topScoreValue(slotDef));
    var best = { weightedValue: -Infinity, credit: slotDef.credit, value: 0 };
    slotDef.levels.forEach(function (level) {
      var value = Math.max(0, top.base + (level.offset || 0));
      var credit = level.credit || slotDef.credit;
      var weightedValue = value * credit;
      if (weightedValue > best.weightedValue) best = { weightedValue: weightedValue, credit: credit, value: value };
    });
    return best;
  }

  function maximumGpa(schedule) {
    if (maxCache[schedule.id]) return maxCache[schedule.id];
    var normalPoints = 0, normalCredits = 0;
    var maxGroups = {}, matrixSeen = {};
    schedule.slots.forEach(function (slotDef) {
      if (slotDef.optional) return;
      var one = slotMaximum(slotDef);
      if (slotDef.group && slotDef.group.kind === 'max') {
        var key = slotDef.group.id;
        if (!maxGroups[key] || one.weightedValue > maxGroups[key].weightedValue) maxGroups[key] = one;
      } else if (slotDef.group && slotDef.group.kind === 'matrix') {
        var mkey = slotDef.group.id;
        if (!matrixSeen[mkey]) {
          matrixSeen[mkey] = { weightedValue: 4.5 * slotDef.credit, credit: slotDef.credit, value: 4.5 };
        } else {
          matrixSeen[mkey].credit += slotDef.credit;
          matrixSeen[mkey].weightedValue += 4.5 * slotDef.credit;
        }
      } else {
        normalPoints += one.weightedValue;
        normalCredits += one.credit;
      }
    });
    Object.keys(maxGroups).forEach(function (key) {
      normalPoints += maxGroups[key].weightedValue;
      normalCredits += maxGroups[key].credit;
    });
    Object.keys(matrixSeen).forEach(function (key) {
      normalPoints += matrixSeen[key].weightedValue;
      normalCredits += matrixSeen[key].credit;
    });
    var best = normalCredits > 0
      ? { gpa: normalPoints / normalCredits, credits: normalCredits, points: normalPoints }
      : { gpa: null, credits: 0, points: 0 };
    maxCache[schedule.id] = best;
    return best;
  }

  function uniqueLevels(schedule) {
    var out = [], seen = {};
    schedule.slots.forEach(function (slotDef) {
      slotDef.levels.forEach(function (level) {
        var key = level.id + ':' + level.offset;
        if (!seen[key]) {
          seen[key] = true;
          out.push(level);
        }
      });
    });
    return out.sort(function (a, b) { return (a.offset - b.offset) || String(a.id).localeCompare(String(b.id)); });
  }

  /* ------------------------------------------------------------------ */
  /* Interface                                                           */
  /* ------------------------------------------------------------------ */

  function renderTool(ctx, h) {
    var T = h.T;
    var frag = document.createDocumentFragment();
    var state = sanitizeState(global.Store.settings().gpaModel);
    var result = computeState(state);
    var schedule = result.schedule;

    function save(nextState, refresh) {
      state = sanitizeState(nextState);
      global.Store.setSettings({ gpaModel: state });
      if (refresh) global.App.refresh();
    }
    /* Scores live under each schedule's own slot ids, so a grade or schedule
       with other courses drops them. Count what would go and ask first. */
    function lostCount(nextState) {
      var after = sanitizeState(nextState), n = 0;
      ['s1', 's2'].forEach(function (semKey) {
        var was = state.semesters[semKey] || {}, now = after.semesters[semKey] || {};
        Object.keys(was).forEach(function (id) {
          if (was[id] && was[id].score !== '' && (!now[id] || now[id].score !== was[id].score)) n++;
        });
      });
      return n;
    }
    function switchTo(nextState, label, sel, oldValue) {
      var n = lostCount(nextState);
      if (!n) { save(nextState, true); return; }
      global.UI.confirm({ message: T('gpa_grade_switch_confirm', { grade: label, n: n }), danger: true }).then(function (ok) {
        if (ok) save(nextState, true);
        else sel.value = oldValue;
      });
    }

    var c = h.card(T('gpacalc'), 'chart');
    var head = c.querySelector('.card__head');

    var controls = h.el('div', 'gpa-controls');
    var gradeLabel = h.el('label', 'gpa-control');
    gradeLabel.appendChild(h.el('span', 'gpa-control__label', T('gpa_grade')));
    var gradeSel = document.createElement('select');
    gradeSel.className = 'input';
    GRADES.forEach(function (grade) {
      var o = new Option(T('gpa_grade_n').replace('{n}', grade), String(grade));
      if (grade === state.grade) o.selected = true;
      gradeSel.appendChild(o);
    });
    gradeSel.addEventListener('change', function () {
      var next = Object.assign({}, state, { grade: Number(gradeSel.value) });
      var first = schedulesForGrade(next.grade)[0];
      next.scheduleId = first.id;
      switchTo(next, T('gpa_grade_n').replace('{n}', next.grade), gradeSel, String(state.grade));
    });
    gradeLabel.appendChild(gradeSel);
    controls.appendChild(gradeLabel);

    var scheduleLabel = h.el('label', 'gpa-control gpa-control--wide');
    scheduleLabel.appendChild(h.el('span', 'gpa-control__label', T('gpa_schedule')));
    var scheduleSel = document.createElement('select');
    scheduleSel.className = 'input';
    schedulesForGrade(state.grade).forEach(function (s) {
      var o = new Option(text(s.label), s.id);
      if (s.id === state.scheduleId) o.selected = true;
      scheduleSel.appendChild(o);
    });
    scheduleSel.addEventListener('change', function () {
      var picked = scheduleById(scheduleSel.value);
      switchTo(Object.assign({}, state, { scheduleId: scheduleSel.value }), picked ? text(picked.label) : scheduleSel.value, scheduleSel, state.scheduleId);
    });
    scheduleLabel.appendChild(scheduleSel);
    controls.appendChild(scheduleLabel);

    var sem = h.el('div', 'segmented gpa-semesters');
    [['s1', T('gpa_semester_1')], ['s2', T('gpa_semester_2')]].forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = item[1];
      b.className = state.activeSemester === item[0] ? 'is-active' : '';
      b.addEventListener('click', function () {
        save(Object.assign({}, state, { activeSemester: item[0] }), true);
      });
      sem.appendChild(b);
    });
    controls.appendChild(sem);

    var uwLabel = h.el('label', 'gpa-control');
    uwLabel.appendChild(h.el('span', 'gpa-control__label', T('gpa_unweighted_mode')));
    var uwSel = document.createElement('select');
    uwSel.className = 'input';
    [['simple', T('gpa_unweighted_simple')], ['credit', T('gpa_unweighted_credit')]].forEach(function (item) {
      var o = new Option(item[1], item[0]);
      if (state.unweightedMode === item[0]) o.selected = true;
      uwSel.appendChild(o);
    });
    uwSel.addEventListener('change', function () {
      save(Object.assign({}, state, { unweightedMode: uwSel.value }), true);
    });
    uwLabel.appendChild(uwSel);
    controls.appendChild(uwLabel);
    c.appendChild(controls);

    var b = h.el('div', 'card__body shsid-gpa');
    if (global.Views && global.Views.gpaDisclaimer) b.appendChild(global.Views.gpaDisclaimer());
    var hero = h.el('div', 'gpahero gpahero--shsid');
    var heroMain = h.el('div', 'gpahero__main');
    var big = h.el('div', 'gpahero__big', result.weightedGPA === null ? '—' : result.weightedGPA.toFixed(3));
    heroMain.appendChild(big);
    heroMain.appendChild(h.el('div', 'gpahero__cap', T('gpa_shsid_weighted')));
    var heroMeta = h.el('div', 'gpahero__meta');
    heroMeta.appendChild(h.el('span', '', unweightedLine(result)));
    heroMeta.appendChild(h.el('span', '', T('gpa_semesters_count', { n: result.semesterCount })));
    heroMeta.appendChild(h.el('span', '', T('gpa_schedule_max').replace('{v}', result.maxGPA.gpa === null ? '—' : result.maxGPA.gpa.toFixed(3))));
    heroMain.appendChild(heroMeta);
    hero.appendChild(heroMain);
    var meter = h.el('div', 'gpa-meter');
    var fill = h.el('span', '');
    meter.appendChild(fill);
    if (result.maxGPA.gpa !== null && result.weightedGPA !== null) {
      fill.style.width = Math.max(0, Math.min(100, (result.weightedGPA / result.maxGPA.gpa) * 100)) + '%';
    } else {
      meter.hidden = true;
    }
    hero.appendChild(meter);
    b.appendChild(hero);

    var table = h.el('div', 'shsid-table');
    var header = h.el('div', 'shsid-row shsid-row--head');
    [T('gpa_course_slot'), T('gpa_class_level'), T('gpa_score'), T('gpa_credits'), T('gpa_points')].forEach(function (label) {
      header.appendChild(h.el('div', 'shsid-cell', label));
    });
    table.appendChild(header);

    var semResult = result.semesters[state.activeSemester];
    var rowsById = {};
    semResult.rows.forEach(function (r) { rowsById[r.slot.id] = r; });

    schedule.slots.forEach(function (slotDef) {
      function currentInput() {
        if (!state.semesters[state.activeSemester] || typeof state.semesters[state.activeSemester] !== 'object') {
          state.semesters[state.activeSemester] = {};
        }
        if (!state.semesters[state.activeSemester][slotDef.id]) {
          state.semesters[state.activeSemester][slotDef.id] = { course: -1, level: slotDef.levels[0].id, score: '', credit: '' };
        }
        return state.semesters[state.activeSemester][slotDef.id];
      }
      var input = currentInput();
      var rowResult = rowsById[slotDef.id];
      var row = h.el('div', 'shsid-row');
      if (rowResult && rowResult.groupExcluded) row.classList.add('is-muted');

      var courseCell = h.el('div', 'shsid-cell shsid-cell--course');
      if (slotDef.choices) {
        var courseSel = document.createElement('select');
        courseSel.className = 'input';
        var blank = new Option(T('gpa_choose_course'), '-1');
        courseSel.appendChild(blank);
        slotDef.choices.forEach(function (choice, idx) {
          var o = new Option(text(choice), String(idx));
          if (input.course === idx) o.selected = true;
          courseSel.appendChild(o);
        });
        courseSel.addEventListener('change', function () {
          currentInput().course = Number(courseSel.value);
          save(state, false);
          repaint();
        });
        courseCell.appendChild(courseSel);
      } else {
        courseCell.appendChild(h.el('span', 'shsid-course-name', text(slotDef.label)));
      }
      if (slotDef.group && slotDef.group.kind === 'max') courseCell.appendChild(h.el('span', 'chip chip--outline', T('gpa_counts_best')));
      if (slotDef.group && slotDef.group.kind === 'matrix') courseCell.appendChild(h.el('span', 'chip chip--outline', T('gpa_combined_group')));
      row.appendChild(courseCell);

      var levelSel = document.createElement('select');
      levelSel.className = 'input';
      slotDef.levels.forEach(function (level) {
        var o = new Option(text(level.label), level.id);
        if (input.level === level.id) o.selected = true;
        levelSel.appendChild(o);
      });
      levelSel.addEventListener('change', function () {
        currentInput().level = levelSel.value;
        save(state, false);
        repaint();
      });
      var levelCell = h.el('div', 'shsid-cell');
      levelCell.appendChild(levelSel);
      row.appendChild(levelCell);

      var scoreCell = h.el('div', 'shsid-cell');
      var scoreInput;
      if (slotDef.kind === 'ibOther') {
        scoreInput = document.createElement('select');
        scoreInput.className = 'input';
        scoreInput.appendChild(new Option('—', ''));
        ['A', 'B', 'C', 'D', 'F'].forEach(function (letter) {
          var o = new Option(letter, letter);
          if (String(input.score).toUpperCase() === letter) o.selected = true;
          scoreInput.appendChild(o);
        });
      } else {
        scoreInput = document.createElement('input');
        scoreInput.type = 'text';
        scoreInput.inputMode = 'decimal';
        scoreInput.className = 'input input--num';
        scoreInput.placeholder = slotDef.kind === 'ib' ? '1–7' : '0–100 / A+';
        scoreInput.value = input.score;
      }
      function updateScoreInput(commit) {
        var rawVal = String(scoreInput.value || '').trim();
        var bad = rawVal !== '' && scoreInfo(slotDef, rawVal) === null;
        scoreInput.classList.toggle('is-invalid', bad);
        scoreInput.setAttribute('aria-invalid', bad ? 'true' : 'false');
        currentInput().score = bad && !commit ? '' : rawVal;
        save(state, false);
        repaint();
      }
      scoreInput.addEventListener('input', function () { updateScoreInput(false); });
      scoreInput.addEventListener('change', function () { updateScoreInput(true); });
      scoreCell.appendChild(scoreInput);
      row.appendChild(scoreCell);

      var creditCell = h.el('div', 'shsid-cell shsid-cell--num');
      var creditIn = document.createElement('input');
      creditIn.type = 'number';
      creditIn.className = 'input input--num shsid-credit-in';
      creditIn.step = '0.5';
      creditIn.min = '0.5';
      creditIn.max = '20';
      creditIn.setAttribute('aria-label', text(slotDef.label) + ' ' + T('gpa_credits'));
      creditIn.placeholder = String(levelOf(slotDef, input.level).credit || slotDef.credit);
      creditIn.value = input.credit !== '' && input.credit !== undefined ? String(input.credit) : '';
      function updateCredit() {
        var rawC = creditIn.value.trim();
        var nC = Number(rawC);
        var badC = rawC !== '' && (!isFinite(nC) || nC <= 0 || nC > 20);
        creditIn.classList.toggle('is-invalid', badC);
        currentInput().credit = (!badC && rawC !== '') ? nC : '';
        save(state, false);
        repaint();
      }
      creditIn.addEventListener('input', updateCredit);
      creditIn.addEventListener('change', updateCredit);
      creditCell.appendChild(creditIn);
      row.appendChild(creditCell);

      var pts = h.el('div', 'shsid-cell shsid-cell--points');
      if (rowResult && rowResult.selected && !rowResult.groupExcluded) {
        pts.appendChild(h.el('span', 'shsid-letter', rowResult.score.badge));
        pts.appendChild(h.el('b', '', rowResult.value.toFixed(2)));
      } else if (rowResult && rowResult.selected && rowResult.groupExcluded) {
        pts.appendChild(h.el('span', 'shsid-letter shsid-letter--muted', rowResult.score.badge));
        pts.appendChild(h.el('b', 'shsid-muted-text', rowResult.value.toFixed(2)));
      } else {
        pts.appendChild(h.el('span', 'shsid-muted-text', '—'));
      }
      row.appendChild(pts);
      table.appendChild(row);
    });
    b.appendChild(table);

    var semSummary = h.el('div', 'gpa-sem-summary');
    semSummary.appendChild(h.el('span', '', T('gpa_current_semester').replace('{v}', semResult.gpa === null ? '—' : semResult.gpa.toFixed(3))));
    semSummary.appendChild(h.el('span', '', T('gpa_current_unweighted').replace('{v}', semResult.unweighted === null ? '—' : semResult.unweighted.toFixed(3))));
    semSummary.appendChild(h.el('span', '', T('gpa_credits_total') + ' ' + semResult.credits));
    b.appendChild(semSummary);

    var clear = h.el('button', 'btn btn--sm');
    clear.type = 'button';
    clear.textContent = T('gpa_clear_semester');
    clear.addEventListener('click', function () {
      state.semesters[state.activeSemester] = {};
      save(state, true);
    });
    b.appendChild(clear);

    c.appendChild(b);
    frag.appendChild(c);

    var scale = h.card(T('gpa_scale_title'), 'grid');
    var sb = h.el('div', 'card__body shsid-scale');
    var scoreGrid = h.el('div', 'shsid-scale__grid');
    PERCENT_BANDS.slice().reverse().forEach(function (band) {
      var item = h.el('div', 'shsid-scale__item');
      item.appendChild(h.el('b', '', band.badge));
      item.appendChild(h.el('span', '', band.min <= 0 ? '<60' : (band.min >= 93 ? '93+' : Math.round(band.min) + '–' + Math.floor(band.max))));
      item.appendChild(h.el('span', 'shsid-muted-text', band.base.toFixed(1)));
      scoreGrid.appendChild(item);
    });
    sb.appendChild(scoreGrid);
    sb.appendChild(h.el('div', 'section-title', T('gpa_level_offsets')));
    var levelWrap = h.el('div', 'gpa-levels');
    uniqueLevels(schedule).forEach(function (level) {
      var chip = h.el('span', 'chip');
      chip.appendChild(h.el('b', '', text(level.label)));
      chip.appendChild(h.el('span', '', ' ' + T('gpa_a_band_points').replace('{v}', Math.max(0, 4.5 + level.offset).toFixed(1))));
      levelWrap.appendChild(chip);
    });
    sb.appendChild(levelWrap);
    var note = h.el('p', 'note', T('gpa_catalog_note'));
    sb.appendChild(note);
    scale.appendChild(sb);
    frag.appendChild(scale);

    function repaint() {
      var live = computeState(state);
      big.textContent = live.weightedGPA === null ? '—' : live.weightedGPA.toFixed(3);
      if (live.maxGPA.gpa !== null && live.weightedGPA !== null) {
        meter.hidden = false;
        fill.style.width = Math.max(0, Math.min(100, (live.weightedGPA / live.maxGPA.gpa) * 100)) + '%';
      } else {
        meter.hidden = true;
      }
      heroMeta.textContent = '';
      heroMeta.appendChild(h.el('span', '', unweightedLine(live)));
      heroMeta.appendChild(h.el('span', '', T('gpa_semesters_count', { n: live.semesterCount })));
      heroMeta.appendChild(h.el('span', '', T('gpa_schedule_max').replace('{v}', live.maxGPA.gpa === null ? '—' : live.maxGPA.gpa.toFixed(3))));
      var current = live.semesters[state.activeSemester];
      semSummary.textContent = '';
      semSummary.appendChild(h.el('span', '', T('gpa_current_semester').replace('{v}', current.gpa === null ? '—' : current.gpa.toFixed(3))));
      semSummary.appendChild(h.el('span', '', T('gpa_current_unweighted').replace('{v}', current.unweighted === null ? '—' : current.unweighted.toFixed(3))));
      semSummary.appendChild(h.el('span', '', T('gpa_credits_total') + ' ' + current.credits));
      schedule.slots.forEach(function (slotDef, idx) {
        var r = current.rows.filter(function (row) { return row.slot.id === slotDef.id; })[0];
        var pointsCell = table.children[idx + 1].lastChild;
        pointsCell.textContent = '';
        if (r && r.selected && !r.groupExcluded) {
          pointsCell.appendChild(h.el('span', 'shsid-letter', r.score.badge));
          pointsCell.appendChild(h.el('b', '', r.value.toFixed(2)));
        } else if (r && r.selected && r.groupExcluded) {
          pointsCell.appendChild(h.el('span', 'shsid-letter shsid-letter--muted', r.score.badge));
          pointsCell.appendChild(h.el('b', 'shsid-muted-text', r.value.toFixed(2)));
        } else {
          pointsCell.appendChild(h.el('span', 'shsid-muted-text', '—'));
        }
        var creditCell = table.children[idx + 1].children[3];
        var inp = state.semesters[state.activeSemester][slotDef.id];
        var selectedLevel = levelOf(slotDef, inp.level);
        var crIn = creditCell.querySelector('input');
        if (crIn) crIn.placeholder = String(selectedLevel.credit || slotDef.credit);
        else creditCell.textContent = String((r && r.selected && !r.groupExcluded) ? r.credit : (selectedLevel.credit || slotDef.credit));
        table.children[idx + 1].classList.toggle('is-muted', !!(r && r.groupExcluded));
      });
    }

    return frag;
  }

  G.VERSION = VERSION;
  G.GRADES = GRADES;
  G.SCHEDULES = SCHEDULES;
  G.PERCENT_BANDS = PERCENT_BANDS;
  G.IB_BANDS = IB_BANDS;
  G.IB_OTHER_BANDS = IB_OTHER_BANDS;
  G.TOK_EE_MATRIX = TOK_EE_MATRIX;
  G.schedulesForGrade = schedulesForGrade;
  G.scheduleById = scheduleById;
  G.levelOf = levelOf;
  G.scoreInfo = scoreInfo;
  G.sanitizeState = sanitizeState;
  G.computeSemester = computeSemester;
  G.computeState = computeState;
  G.maximumGpa = maximumGpa;
  G.renderTool = renderTool;

  global.SHSIDGPA = G;
})(window);


/* === js/scicalc.js === */
/* S-Planner — scientific math engine (fx-999 class)
 *
 * A real tokenizer + recursive-descent parser + evaluator, not eval().
 * Supports: full operator precedence, implicit multiplication, postfix ! / % / ² / ³ / ⁻¹,
 * functions, constants, variables (A–F, M, Ans, x), numeric Σ and ∫, base-N conversion,
 * continued-fraction S⇔D, surd detection, and exact quadratic/cubic/simultaneous solvers.
 */
(function (global) {
  'use strict';

  var SC = {};

  SC.angleMode = 'DEG';   // DEG | RAD | GRA

  /* ------------------------------------------------------------------ */
  /* Numbers & helpers                                                   */
  /* ------------------------------------------------------------------ */
  function toRad(x) {
    if (SC.angleMode === 'RAD') return x;
    if (SC.angleMode === 'GRA') return x * Math.PI / 200;
    return x * Math.PI / 180;
  }
  function fromRad(x) {
    if (SC.angleMode === 'RAD') return x;
    if (SC.angleMode === 'GRA') return x * 200 / Math.PI;
    return x * 180 / Math.PI;
  }

  SC.toRad = toRad;
  SC.fromRad = fromRad;

  var EPS = 1e-12;

  function isZero(x) { return Math.abs(x) < 1e-12; }

  /* Lanczos gamma — lets us define factorial for non-integers too. */
  var G = [676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7];

  function gamma(z) {
    if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    z -= 1;
    var x = 0.99999999999980993;
    for (var i = 0; i < G.length; i++) x += G[i] / (z + i + 1);
    var t = z + G.length - 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }

  function factorial(n) {
    if (n < 0 && Math.abs(n - Math.round(n)) < 1e-9) throw new Error('Math ERROR');
    if (Math.abs(n - Math.round(n)) < 1e-9) {
      n = Math.round(n);
      if (n > 170) return Infinity;
      var r = 1;
      for (var i = 2; i <= n; i++) r *= i;
      return r;
    }
    return gamma(n + 1);
  }

  function nCr(n, r) {
    if (r < 0 || n < 0) throw new Error('Math ERROR');
    if (Math.abs(n - Math.round(n)) < 1e-9 && Math.abs(r - Math.round(r)) < 1e-9) {
      n = Math.round(n); r = Math.round(r);
      if (r > n) return 0;
      r = Math.min(r, n - r);
      var res = 1;
      /* Stop once the product overflows: nCr(1e12, 5e11) used to keep looping
         on the main thread long after the answer was already Infinity. */
      for (var i = 1; i <= r; i++) {
        res = res * (n - r + i) / i;
        if (!isFinite(res)) throw new Error('Math ERROR');
      }
      return Math.round(res);
    }
    return gamma(n + 1) / (gamma(r + 1) * gamma(n - r + 1));
  }

  function nPr(n, r) {
    if (r < 0 || r > n) throw new Error('Math ERROR');
    return nCr(n, r) * factorial(r);
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    while (b) { var t = b; b = a % b; a = t; }
    return a;
  }

  function lcm(a, b) {
    if (!a || !b) return 0;
    return Math.abs(Math.round(a) * Math.round(b)) / gcd(a, b);
  }

  SC.gcd = gcd; SC.lcm = lcm; SC.factorial = factorial; SC.nCr = nCr; SC.nPr = nPr; SC.gamma = gamma;

  /* ------------------------------------------------------------------ */
  /* Exact-ish forms                                                     */
  /* ------------------------------------------------------------------ */
  /* Continued-fraction best rational approximation.
     Keeps the last convergent that still fits inside maxDen, so a long decimal
     such as 0.3333333333 correctly comes back as 1/3 instead of null. */
  SC.toFraction = function (x, maxDen) {
    maxDen = maxDen || 100000;
    if (!isFinite(x)) return null;
    var sign = x < 0 ? -1 : 1;
    var ax = Math.abs(x);

    var h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = ax;
    var bestN = null, bestD = 0;
    for (var guard = 0; guard < 64; guard++) {
      var a = Math.floor(b);
      var h2 = a * h1 + h0;
      var k2 = a * k1 + k0;
      if (k2 > maxDen) break;                 // finer than we are allowed to go
      bestN = h2; bestD = k2;
      if (k2 > 0 && Math.abs(ax - h2 / k2) <= 1e-13) break;   // exact hit
      var rem = b - a;
      if (rem <= 0) break;
      h0 = h1; h1 = h2; k0 = k1; k1 = k2;
      b = 1 / rem;
    }
    if (bestN === null || bestD <= 0) return null;
    /* Only claim a fraction if it really does represent the value. A 1e-9
       tolerance let a convergent through for almost any irrational
       (pi -> 312689/99532), so require agreement to ~12 significant digits. */
    var err = Math.abs(ax - bestN / bestD);
    if (err > 1e-12 * Math.max(1, ax)) return null;
    return { n: sign * bestN, d: bestD };
  };

  /* Detect a√b and π multiples. */
  SC.surdForm = function (x) {
    if (!isFinite(x) || x === 0) return null;
    var pi = SC.toFraction(x / Math.PI, 1000);
    if (pi && Math.abs(pi.n / pi.d * Math.PI - x) < 1e-9 && pi.d <= 12 && Math.abs(pi.n) <= 12) {
      return { kind: 'pi', n: pi.n, d: pi.d };
    }
    var f = SC.toFraction(x * x, 100000);
    if (f && f.n > 0 && f.d === 1) {
      var n = f.n;
      var outside = 1, inside = n;
      for (var i = 2; i * i <= inside; i++) {
        while (inside % (i * i) === 0) { inside /= i * i; outside *= i; }
      }
      if (inside > 1 && outside <= 1000 && inside <= 10000) {
        return { kind: 'sqrt', a: outside, b: inside, neg: x < 0 };
      }
    }
    return null;
  };

  SC.surdString = function (s) {
    if (!s) return null;
    if (s.kind === 'pi') {
      var coef = s.n === 1 ? '' : s.n === -1 ? '-' : s.n;
      if (s.d === 1) return coef + '\u03C0';
      return coef + '\u03C0/' + s.d;
    }
    if (s.kind === 'sqrt') {
      var a = s.a === 1 ? '' : s.a;
      return (s.neg ? '-' : '') + a + '\u221A' + s.b;
    }
    return null;
  };

  SC.fractionString = function (f) {
    if (!f) return null;
    if (f.d === 1) return String(f.n);
    return f.n + '/' + f.d;
  };

  /* ------------------------------------------------------------------ */
  /* Tokenizer                                                           */
  /* ------------------------------------------------------------------ */
  var FUNCS = {
    sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1,
    sinh: 1, cosh: 1, tanh: 1, asinh: 1, acosh: 1, atanh: 1,
    log: 1, ln: 1, log2: 1, lg: 1,
    sqrt: 1, cbrt: 1, abs: 1, sign: 1, int: 1, intg: 1, rnd: 1, round: 1, floor: 1, ceil: 1,
    exp: 1, pow: 1, ncr: 1, npr: 1, gcd: 1, lcm: 1, mod: 1, max: 1, min: 1, ranint: 1,
    sum: 1, prod: 1, integ: 1, dms: 1, deg: 1, rad: 1, arg: 1, conj: 1, re: 1, im: 1,
    not: 1, neg: 1, rec: 1, fact: 1
  };

  var CONSTS = { pi: Math.PI, '\u03C0': Math.PI, e: Math.E, ans: 0 };

  var SYN = { '\u00D7': '*', '\u22C5': '*', '\u00F7': '/', '\u2212': '-', '\u2013': '-', '\u2014': '-' };

  /* Split a run of letters into known names (functions, constants, Ans) and
   * single-letter variables, longest match first, so Ans2, AnsM, Msin(30),
   * xsin(x) and sinx read as implicit products, as on a Casio. */
  function nameToken(lw, word) {
    if (FUNCS[lw]) return { t: 'func', v: lw };
    if (CONSTS[lw] !== undefined) return { t: 'const', v: lw };
    return { t: 'var', v: word };
  }

  function splitWord(word, out) {
    var lw = word.toLowerCase();
    var p = 0;
    while (p < word.length) {
      var take = 1;
      for (var len = word.length - p; len > 1; len--) {
        var part = lw.substr(p, len);
        if (FUNCS[part] || CONSTS[part] !== undefined) { take = len; break; }
      }
      out.push(nameToken(lw.substr(p, take), word.substr(p, take)));
      p += take;
    }
  }

  function tokenize(src) {
    var s = String(src);
    var out = [];
    var i = 0;
    while (i < s.length) {
      var c = s[i];
      if (c === ' ' || c === '\t' || c === ',' && false) { i++; continue; }
      if (c === ' ' || c === '\t') { i++; continue; }

      if (SYN[c]) { out.push({ t: 'op', v: SYN[c] }); i++; continue; }

      if (/[0-9.]/.test(c)) {
        var j = i, seenDot = false;
        while (j < s.length && /[0-9.]/.test(s[j])) {
          if (s[j] === '.') { if (seenDot) throw new Error('Syntax ERROR'); seenDot = true; }
          j++;
        }
        if (j - i === 1 && c === '.') throw new Error('Syntax ERROR');
        // exponent notation 1.2E3 / 1E-13: capital E only (Casio display style).
        // Lower-case e is always Euler's number: 2e3 (keys 2, SHIFT e, 3) = 2*e*3.
        if (s[j] === 'E' && (/[0-9]/.test(s[j + 1] || '') ||
            ((s[j + 1] === '+' || s[j + 1] === '-') && /[0-9]/.test(s[j + 2] || '')))) {
          j++;
          if (s[j] === '+' || s[j] === '-') j++;
          while (j < s.length && /[0-9]/.test(s[j])) j++;
        }
        out.push({ t: 'num', v: parseFloat(s.slice(i, j)) });
        i = j; continue;
      }

      if (/[A-Za-z_]/.test(c)) {
        var k = i;
        while (k < s.length && /[A-Za-z_]/.test(s[k])) k++;
        // log2( is the only name that contains a digit
        if (s.slice(i, k).toLowerCase() === 'log' && s[k] === '2' && s[k + 1] === '(') k++;
        splitWord(s.slice(i, k), out);
        i = k; continue;
      }

      if (c === '\u221A') { out.push({ t: 'func', v: 'sqrt' }); i++; continue; }
      if (c === '\u221B') { out.push({ t: 'func', v: 'cbrt' }); i++; continue; }
      if (c === '\u03C0') { out.push({ t: 'const', v: 'pi' }); i++; continue; }
      if (c === '\u03A3') { out.push({ t: 'func', v: 'sum' }); i++; continue; }
      if (c === '\u03A0') { out.push({ t: 'func', v: 'prod' }); i++; continue; }
      if (c === '\u222B') { out.push({ t: 'func', v: 'integ' }); i++; continue; }

      if (c === '(' || c === ')' || c === ',') { out.push({ t: c }); i++; continue; }
      if (c === '+' || c === '-' || c === '*' || c === '/' || c === '^') { out.push({ t: 'op', v: c }); i++; continue; }
      if (c === '!') { out.push({ t: 'post', v: '!' }); i++; continue; }
      if (c === '%') { out.push({ t: 'post', v: '%' }); i++; continue; }
      if (c === '\u00B2') { out.push({ t: 'post', v: 'sq' }); i++; continue; }
      if (c === '\u00B3') { out.push({ t: 'post', v: 'cube' }); i++; continue; }
      if (c === '\u207B' && s[i + 1] === '\u00B9') { out.push({ t: 'post', v: 'inv' }); i += 2; continue; }

      throw new Error('Syntax ERROR');
    }
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Parser -> AST                                                       */
  /* ------------------------------------------------------------------ */
  function Parser(tokens) { this.tk = tokens; this.p = 0; }
  Parser.prototype.peek = function () { return this.tk[this.p]; };
  Parser.prototype.next = function () { return this.tk[this.p++]; };
  Parser.prototype.expect = function (t) {
    var x = this.next();
    if (!x || x.t !== t) throw new Error('Syntax ERROR');
    return x;
  };

  function startsPrimary(tk) {
    if (!tk) return false;
    return tk.t === 'num' || tk.t === 'const' || tk.t === 'var' || tk.t === 'func' || tk.t === '(';
  }

  Parser.prototype.parse = function () {
    var e = this.expr();
    if (this.p < this.tk.length) throw new Error('Syntax ERROR');
    return e;
  };

  Parser.prototype.expr = function () {
    var left = this.term();
    for (;;) {
      var tk = this.peek();
      if (tk && tk.t === 'op' && (tk.v === '+' || tk.v === '-')) {
        this.next();
        left = { k: 'bin', op: tk.v, l: left, r: this.term() };
      } else break;
    }
    return left;
  };

  Parser.prototype.term = function () {
    var left = this.implicitTerm();
    for (;;) {
      var tk = this.peek();
      if (tk && tk.t === 'op' && (tk.v === '*' || tk.v === '/')) {
        this.next();
        left = { k: 'bin', op: tk.v, l: left, r: this.implicitTerm() };
      } else break;
    }
    return left;
  };

  /* Implicit multiplication (2π, 3(4+5), 2sin(30)) binds tighter than × and ÷,
   * as on the Casio fx-991: 1/2π = 1/(2π), 6/2(1+2) = 1. */
  Parser.prototype.implicitTerm = function () {
    var left = this.unary();
    while (startsPrimary(this.peek())) {
      left = { k: 'bin', op: '*', l: left, r: this.unary(), implicit: true };
    }
    return left;
  };

  Parser.prototype.unary = function () {
    var tk = this.peek();
    if (tk && tk.t === 'op' && (tk.v === '-' || tk.v === '+')) {
      this.next();
      var operand = this.unary();
      return tk.v === '-' ? { k: 'neg', a: operand } : operand;
    }
    return this.power();
  };

  Parser.prototype.power = function () {
    var base = this.postfix();
    var tk = this.peek();
    if (tk && tk.t === 'op' && tk.v === '^') {
      this.next();
      return { k: 'bin', op: '^', l: base, r: this.unary() }; // right assoc
    }
    return base;
  };

  Parser.prototype.postfix = function () {
    var node = this.primary();
    for (;;) {
      var tk = this.peek();
      if (tk && tk.t === 'post') {
        this.next();
        node = { k: 'post', op: tk.v, a: node };
      } else break;
    }
    return node;
  };

  Parser.prototype.args = function () {
    this.expect('(');
    var list = [];
    if (this.peek() && this.peek().t === ')') { this.next(); return list; }
    for (;;) {
      list.push(this.expr());
      var tk = this.peek();
      if (tk && tk.t === ',') { this.next(); continue; }
      break;
    }
    this.expect(')');
    return list;
  };

  Parser.prototype.primary = function () {
    var tk = this.next();
    if (!tk) throw new Error('Syntax ERROR');
    if (tk.t === 'num') return { k: 'num', v: tk.v };
    if (tk.t === 'const') return { k: 'const', v: tk.v };
    if (tk.t === 'var') return { k: 'var', v: tk.v };
    if (tk.t === '(') {
      var e = this.expr();
      this.expect(')');
      return e;
    }
    if (tk.t === 'func') {
      if (!(this.peek() && this.peek().t === '(')) {
        // √4, sinx, ln2: a function name without "(" applies to the next operand
        return { k: 'call', name: tk.v, args: [this.unary()] };
      }
      var a = this.args();
      return { k: 'call', name: tk.v, args: a };
    }
    throw new Error('Syntax ERROR');
  };

  /* ------------------------------------------------------------------ */
  /* Evaluator                                                           */
  /* ------------------------------------------------------------------ */
  /* A sum/difference that cancels to within rounding noise of its operands
   * (0.1*3-0.3 = 5.55e-17) is 0, as on a decimal calculator. */
  function cancel(v, l, r) {
    return Math.abs(v) < 1e-14 * Math.max(Math.abs(l), Math.abs(r)) ? 0 : v;
  }

  /* Exact values at multiples of a quarter turn: sin(180°) = 0, not 1.2e-16.
   * Returns the number of quarter turns (0..3) or -1 if x is not on one. */
  function quarterTurn(x) {
    var q = SC.angleMode === 'RAD' ? x / (Math.PI / 2) : SC.angleMode === 'GRA' ? x / 100 : x / 90;
    var n = Math.round(q);
    if (n === 0 || Math.abs(q - n) > 1e-14 * Math.max(1, Math.abs(q))) return -1;
    return ((n % 4) + 4) % 4;
  }

  function evalNode(node, vars) {
    switch (node.k) {
      case 'num': return node.v;
      case 'const':
        if (node.v === 'ans') return vars.Ans || 0;
        return CONSTS[node.v];
      case 'var': {
        var name = node.v;
        if (vars && vars[name] !== undefined) return vars[name];
        var lower = name.toLowerCase();
        if (vars && vars[lower] !== undefined) return vars[lower];
        if (CONSTS[lower] !== undefined) return CONSTS[lower];
        if (name === 'M') return vars.M || 0;
        if (name === 'Ans') return vars.Ans || 0;
        throw new Error('Variable ' + name + ' is undefined');
      }
      case 'neg': return -evalNode(node.a, vars);
      case 'bin': {
        var l = evalNode(node.l, vars), r = evalNode(node.r, vars);
        switch (node.op) {
          case '+': return cancel(l + r, l, r);
          case '-': return cancel(l - r, l, r);
          case '*': return l * r;
          case '/':
            if (r === 0) throw new Error('Math ERROR');
            return l / r;
          case '^': return Math.pow(l, r);
        }
        throw new Error('Syntax ERROR');
      }
      case 'post': {
        var a = evalNode(node.a, vars);
        switch (node.op) {
          case '!': return factorial(a);
          case '%': return a / 100;
          case 'sq': return a * a;
          case 'cube': return a * a * a;
          case 'inv': if (a === 0) throw new Error('Math ERROR'); return 1 / a;
        }
        throw new Error('Syntax ERROR');
      }
      case 'call': return callFunc(node.name, node.args, vars);
    }
    throw new Error('Syntax ERROR');
  }

  function callFunc(name, argNodes, vars) {
    function need(n) {
      if (argNodes.length < n) throw new Error('Syntax ERROR');
    }

    /* Σ / Π / ∫ bind a free variable, so their bodies must NOT be evaluated
     * eagerly — the loop supplies `x` on each pass. */
    if (name === 'sum' || name === 'prod') {
      if (argNodes.length < 3) throw new Error('Syntax ERROR');
      var body = argNodes[0];
      var start = evalNode(argNodes[1], vars);
      var end = evalNode(argNodes[2], vars);
      if (!isFinite(start) || !isFinite(end)) throw new Error('Math ERROR');
      if (end - start > 200000) throw new Error('Range ERROR');
      var acc = name === 'sum' ? 0 : 1;
      var scope = Object.assign({}, vars);
      for (var i = Math.round(start); i <= Math.round(end); i++) {
        scope.x = i; scope.X = i;
        var v = evalNode(body, scope);
        acc = name === 'sum' ? acc + v : acc * v;
      }
      return acc;
    }

    if (name === 'integ') {
      if (argNodes.length < 3) throw new Error('Syntax ERROR');
      var f = argNodes[0];
      var lo = evalNode(argNodes[1], vars);
      var hi = evalNode(argNodes[2], vars);
      var scope2 = Object.assign({}, vars);
      function fx(t) { scope2.x = t; scope2.X = t; return evalNode(f, scope2); }
      return integrate(fx, lo, hi);
    }

    var a = argNodes.map(function (n) { return evalNode(n, vars); });

    switch (name) {
      case 'sin': need(1); var qs = quarterTurn(a[0]); if (qs >= 0) return [0, 1, 0, -1][qs]; return Math.sin(toRad(a[0]));
      case 'cos': need(1); var qc = quarterTurn(a[0]); if (qc >= 0) return [1, 0, -1, 0][qc]; return Math.cos(toRad(a[0]));
      case 'tan': {
        need(1);
        var qt = quarterTurn(a[0]);
        if (qt === 1 || qt === 3) throw new Error('Math ERROR');
        if (qt >= 0) return 0;
        var t = Math.tan(toRad(a[0]));
        if (Math.abs(t) > 1e15) throw new Error('Math ERROR');
        return t;
      }
      case 'asin': need(1); if (a[0] < -1 || a[0] > 1) throw new Error('Math ERROR'); return fromRad(Math.asin(a[0]));
      case 'acos': need(1); if (a[0] < -1 || a[0] > 1) throw new Error('Math ERROR'); return fromRad(Math.acos(a[0]));
      case 'atan': need(1); return fromRad(Math.atan(a[0]));
      case 'sinh': need(1); return Math.sinh(a[0]);
      case 'cosh': need(1); return Math.cosh(a[0]);
      case 'tanh': need(1); return Math.tanh(a[0]);
      case 'asinh': need(1); return Math.asinh(a[0]);
      case 'acosh': need(1); return Math.acosh(a[0]);
      case 'atanh': need(1); return Math.atanh(a[0]);
      case 'log': case 'lg':
        need(1);
        if (a.length >= 2) {
          // Casio convention: log(a, b) = log base a of b
          if (a[0] <= 0 || a[0] === 1 || a[1] <= 0) throw new Error('Math ERROR');
          return Math.log(a[1]) / Math.log(a[0]);
        }
        if (a[0] <= 0) throw new Error('Math ERROR');
        return Math.log10(a[0]);
      case 'ln': need(1); if (a[0] <= 0) throw new Error('Math ERROR'); return Math.log(a[0]);
      case 'log2': need(1); return Math.log2(a[0]);
      case 'sqrt': need(1); if (a[0] < 0) throw new Error('Math ERROR'); return Math.sqrt(a[0]);
      case 'cbrt': need(1); return Math.cbrt(a[0]);
      case 'abs': need(1); return Math.abs(a[0]);
      case 'sign': need(1); return Math.sign(a[0]);
      case 'int': case 'intg': need(1); return Math.trunc(a[0]);
      case 'rnd': need(1); return Math.round(a[0] * 1e9) / 1e9;
      case 'round': need(1); return a.length >= 2 ? Math.round(a[0] * Math.pow(10, a[1])) / Math.pow(10, a[1]) : Math.round(a[0]);
      case 'floor': need(1); return Math.floor(a[0]);
      case 'ceil': need(1); return Math.ceil(a[0]);
      case 'exp': need(1); return Math.exp(a[0]);
      case 'pow': need(2); return Math.pow(a[0], a[1]);
      case 'rec': need(1); return 1 / a[0];
      case 'fact': need(1); return factorial(a[0]);
      case 'ncr': need(2); return nCr(a[0], a[1]);
      case 'npr': need(2); return nPr(a[0], a[1]);
      case 'gcd': need(2); return gcd(a[0], a[1]);
      case 'lcm': need(2); return lcm(a[0], a[1]);
      case 'mod': need(2); return a[0] % a[1];
      case 'max': return Math.max.apply(null, a);
      case 'min': return Math.min.apply(null, a);
      case 'ranint': {
        need(2);
        var rLo = Math.min(a[0], a[1]), rHi = Math.max(a[0], a[1]);
        var ia = Math.ceil(rLo), ib = Math.floor(rHi);
        if (!isFinite(ia) || !isFinite(ib) || ib < ia) throw new Error('Math ERROR');
        return Math.floor(ia + Math.random() * (ib - ia + 1));
      }
      case 'dms': {
        // dms(degrees, minutes, seconds) -> decimal degrees (Casio °'" entry)
        need(1);
        var dd = a[0], mm = a[1] || 0, ss = a[2] || 0;
        var neg = dd < 0 || (dd === 0 && (mm < 0 || ss < 0));
        var dec = Math.abs(dd) + Math.abs(mm) / 60 + Math.abs(ss) / 3600;
        return neg ? -dec : dec;
      }
      case 'deg': need(1); return a[0] * 180 / Math.PI;
      case 'rad': need(1); return a[0] * Math.PI / 180;
      case 'neg': need(1); return -a[0];
      case 'not': need(1); return ~Math.trunc(a[0]);
      case 'arg': {
        need(1);
        // arg(re, im): angle of re + im·i
        return fromRad(Math.atan2(a.length > 1 ? a[1] : 0, a[0]));
      }
      case 'conj': case 're': return a[0];
      case 'im': return 0;
    }
    throw new Error('Syntax ERROR');
  }

  function simpson(f, a, b) {
    var n = 200;
    if (b === a) return 0;
    var h = (b - a) / n;
    var s = f(a) + f(b);
    for (var i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    var r1 = s * h / 3;
    // second pass with finer grid, average for stability
    n = 400; h = (b - a) / n; s = f(a) + f(b);
    for (var j = 1; j < n; j++) s += f(a + j * h) * (j % 2 ? 4 : 2);
    var r2 = s * h / 3;
    return (Math.abs(r2 - r1) < 1e-8 * Math.max(1, Math.abs(r2))) ? r2 : (4 * r2 - r1) / 3;
  }

  SC.simpson = simpson;

  /* Adaptive Gauss–Kronrod (7/15-point) quadrature. The nodes are interior,
   * so the endpoints are never evaluated and ∫(1/√x, 0, 1) works; panels
   * whose Gauss and Kronrod estimates disagree are halved, which localises
   * kinks, jumps and endpoint singularities. An integral that does not
   * settle (∫(1/x, 0, 1) diverges) is reported as Math ERROR. */
  var GK_X = [0.991455371120812639, 0.949107912342758525, 0.864864423359769073, 0.741531185599394440,
    0.586087235467691130, 0.405845151377397167, 0.207784955007898468, 0];
  var GK_WK = [0.022935322010529225, 0.063092092629978553, 0.104790010322250184, 0.140653259715525919,
    0.169004726639267903, 0.190350578064785410, 0.204432940075298892, 0.209482141084727828];
  var GK_WG = [0.129484966168869693, 0.279705391489276668, 0.381830050505118945, 0.417959183673469388];

  function gk15(f, a, b) {
    var c = (a + b) / 2, r = (b - a) / 2;
    var fc = f(c), k = fc * GK_WK[7], g = fc * GK_WG[3], abs = Math.abs(fc) * GK_WK[7];
    for (var i = 0; i < 7; i++) {
      var dx = r * GK_X[i], f1 = f(c - dx), f2 = f(c + dx);
      k += (f1 + f2) * GK_WK[i];
      abs += (Math.abs(f1) + Math.abs(f2)) * GK_WK[i];
      if (i % 2 === 1) g += (f1 + f2) * GK_WG[(i - 1) / 2];
    }
    return { v: k * r, err: Math.abs((k - g) * r), abs: abs * Math.abs(r) };
  }

  function integrate(f, a, b) {
    if (a === b) return 0;
    if (b < a) return -integrate(f, b, a);
    var whole = gk15(f, a, b);
    var scale = Math.max(Math.abs(whole.v), whole.abs);
    var total = 0, panels = 0, unsettled = 0;
    function panel(lo, hi, q, depth) {
      panels++;
      if (q.err <= 1e-12 * scale || depth >= 100 || panels > 4000) {
        total += q.v;
        if (q.err > 1e-8 * scale) unsettled += q.err;
        return;
      }
      var mid = (lo + hi) / 2;
      if (!(mid > lo && mid < hi)) { total += q.v; unsettled += q.err > 1e-8 * scale ? q.err : 0; return; }
      panel(lo, mid, gk15(f, lo, mid), depth + 1);
      panel(mid, hi, gk15(f, mid, hi), depth + 1);
    }
    panel(a, b, whole, 0);
    if (!isFinite(total) || unsettled > 1e-8 * Math.max(scale, Math.abs(total))) throw new Error('Math ERROR');
    // below the accuracy of the rule (e.g. ∫ sin over whole periods): 0
    return Math.abs(total) < 1e-11 * scale ? 0 : total;
  }
  SC.integrate = integrate;

  /* ------------------------------------------------------------------ */
  /* Public evaluate                                                     */
  /* ------------------------------------------------------------------ */
  SC.compile = function (src) {
    var tokens = tokenize(src);
    var ast = new Parser(tokens).parse();
    return ast;
  };

  SC.evaluate = function (src, vars) {
    var ast = typeof src === 'string' ? SC.compile(src) : src;
    var v = evalNode(ast, vars || {});
    if (typeof v === 'number' && !isFinite(v)) throw new Error('Math ERROR');
    return v;
  };

  SC.tryEvaluate = function (src, vars) {
    try { return { ok: true, value: SC.evaluate(src, vars) }; }
    catch (e) { return { ok: false, error: e.message || 'Error' }; }
  };

  /* ------------------------------------------------------------------ */
  /* Formatting                                                          */
  /* ------------------------------------------------------------------ */
  SC.format = function (x, opts) {
    opts = opts || {};
    if (x === null || x === undefined || isNaN(x)) return 'Math ERROR';
    if (!isFinite(x)) return x > 0 ? '\u221E' : '-\u221E';
    if (x === 0) x = 0;
    var a = Math.abs(x);
    function sci(v) {
      var s = v.toExponential(9).replace(/\.?0+e/, 'e');
      return s.replace('e+', '\u00D710^').replace('e-', '\u00D710^-');
    }
    if (a !== 0 && (a >= 1e10 || a < 1e-9)) return sci(x);
    if (opts.dp !== undefined && opts.dp !== null && opts.dp !== '') {
      var dp = Math.max(0, Math.min(9, Number(opts.dp)));
      if (a !== 0 && a < Math.pow(10, -Math.min(6, dp)) * 0.5) return sci(x);
      var fx = x.toFixed(dp);
      return fx === ('-' + (0).toFixed(dp)) ? (0).toFixed(dp) : fx;
    }
    var r = Math.round(x * 1e9) / 1e9;
    if (r === 0) r = 0;
    var str = String(r);
    if (str.indexOf('e') >= 0) str = sci(x);
    return str;
  };

  /* ------------------------------------------------------------------ */
  /* Equation solvers                                                    */
  /* ------------------------------------------------------------------ */
  function nz(v) { return v === 0 ? 0 : v; }

  SC.solveQuadratic = function (a, b, c) {
    if (isZero(a)) {
      if (isZero(b)) return { type: 'none', roots: [], disc: null };
      return { type: 'linear', roots: [nz(-c / b)], disc: null };
    }
    var d = b * b - 4 * a * c;
    // double root when d is within rounding noise of b² and 4ac (relative, not absolute)
    var dTol = 2e-15 * Math.max(b * b, Math.abs(4 * a * c));
    if (d > dTol) {
      var s = Math.sqrt(d);
      // numerically stable form: no cancellation between -b and √d
      var qq = -(b + (b < 0 ? -s : s)) / 2;
      var r1 = nz(qq / a), r2 = nz(c / qq);
      return { type: 'two', roots: [Math.max(r1, r2), Math.min(r1, r2)], disc: d, vertex: { x: nz(-b / (2 * a)), y: nz(c - b * b / (4 * a)) } };
    }
    if (Math.abs(d) <= dTol) return { type: 'double', roots: [nz(-b / (2 * a))], disc: 0, vertex: { x: nz(-b / (2 * a)), y: 0 } };
    var re = nz(-b / (2 * a)), im = Math.abs(Math.sqrt(-d) / (2 * a));
    return { type: 'complex', roots: [], complex: [{ re: re, im: im }, { re: re, im: -im }], disc: d };
  };

  SC.solveCubic = function (a, b, c, d) {
    if (isZero(a)) {
      var q = SC.solveQuadratic(b, c, d);
      return { roots: q.roots, complex: q.complex || [], type: q.type };
    }
    b /= a; c /= a; d /= a;
    var p = c - b * b / 3;
    var q2 = 2 * b * b * b / 27 - b * c / 3 + d;
    var disc = q2 * q2 / 4 + p * p * p / 27;
    var roots = [], complex = [];
    /* Tolerances are relative to the size of the coefficients / of the terms
     * that cancel, so a double root is not reported as a complex pair and a
     * triple root is one root (distinct roots only, as on a Casio). */
    var S = Math.max(Math.abs(b), Math.sqrt(Math.abs(c)), Math.cbrt(Math.abs(d)));
    var discTol = 1e-12 * Math.max(q2 * q2 / 4, Math.abs(p * p * p) / 27);
    function polish(x) {
      for (var it = 0; it < 3; it++) {
        var fx = ((x + b) * x + c) * x + d, dfx = (3 * x + 2 * b) * x + c;
        if (!dfx) break;
        var nx = x - fx / dfx;
        if (!isFinite(nx) || Math.abs(nx - x) > 1e-6 * Math.max(1, S)) break;
        x = nx;
      }
      return x;
    }
    if (Math.abs(p) <= 1e-12 * S * S && Math.abs(q2) <= 1e-12 * S * S * S) {
      roots = [-b / 3];
    } else if (disc > discTol) {
      var s = Math.sqrt(disc);
      var u = Math.cbrt(-q2 / 2 + s), v = Math.cbrt(-q2 / 2 - s);
      roots = [polish(u + v - b / 3)];
      var re = -(u + v) / 2 - b / 3;
      var im = Math.abs(u - v) * Math.sqrt(3) / 2;
      if (im > 1e-12 * Math.max(1, S)) complex = [{ re: re, im: im }, { re: re, im: -im }];
      else roots.push(re);
    } else if (Math.abs(disc) <= discTol) {
      var u2 = Math.cbrt(-q2 / 2);
      roots = [2 * u2 - b / 3, -u2 - b / 3];
    } else {
      var r = Math.sqrt(-p * p * p / 27);
      var phi = Math.acos(Math.max(-1, Math.min(1, -q2 / (2 * r))));
      var m = 2 * Math.sqrt(-p / 3);
      roots = [polish(m * Math.cos(phi / 3) - b / 3),
        polish(m * Math.cos((phi + 2 * Math.PI) / 3) - b / 3),
        polish(m * Math.cos((phi + 4 * Math.PI) / 3) - b / 3)];
    }
    return {
      roots: roots.map(nz).sort(function (x, y) { return y - x; }),
      complex: complex.map(function (c2) { return { re: nz(c2.re), im: c2.im }; }),
      type: complex.length ? 'mixed' : 'real'
    };
  };

  /* Gaussian elimination with partial pivoting. */
  SC.solveLinear = function (A, B) {
    var n = B.length;
    var M = A.map(function (row, i) { return row.slice().concat([B[i]]); });
    for (var col = 0; col < n; col++) {
      var piv = col;
      for (var r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      if (isZero(M[piv][col])) return { singular: true, solution: null };
      var tmp = M[col]; M[col] = M[piv]; M[piv] = tmp;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === col) continue;
        var f = M[r2][col] / M[col][col];
        for (var k = col; k <= n; k++) M[r2][k] -= f * M[col][k];
      }
    }
    var sol = [];
    for (var i = 0; i < n; i++) sol.push(M[i][n] / M[i][i]);
    return { singular: false, solution: sol };
  };

  SC.quadraticRootsString = function (res) {
    if (res.type === 'complex' || (res.complex && res.complex.length && !res.roots.length)) {
      var c0 = res.complex[0];
      var imAbs = Math.abs(c0.im).toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
      return [c0.re.toFixed(6).replace(/0+$/, '').replace(/\.$/, '') + ' + ' + imAbs + 'i',
        c0.re.toFixed(6).replace(/0+$/, '').replace(/\.$/, '') + ' \u2212 ' + imAbs + 'i'];
    }
    return res.roots.map(function (r) { return SC.format(r, { dp: 6 }); });
  };

  /* ------------------------------------------------------------------ */
  /* Base conversion                                                     */
  /* ------------------------------------------------------------------ */
  SC.BASES = { DEC: 10, HEX: 16, BIN: 2, OCT: 8 };
  SC.toBase = function (value, base) {
    var v = Math.trunc(Math.abs(value));
    var s = v.toString(base).toUpperCase();
    return (value < 0 ? '-' : '') + s;
  };
  SC.parseBase = function (str, base) {
    var neg = /^-/.test(str);
    var clean = String(str).replace(/^-/, '').replace(/\s/g, '').toUpperCase();
    // every character must be a digit of this base (parseInt stops silently at the first bad one)
    var digits = '0123456789ABCDEF'.slice(0, base);
    if (!clean.length) throw new Error('Syntax ERROR');
    for (var i = 0; i < clean.length; i++) if (digits.indexOf(clean[i]) < 0) throw new Error('Syntax ERROR');
    var v = parseInt(clean, base);
    if (isNaN(v)) throw new Error('Syntax ERROR');
    return neg ? -v : v;
  };

  /* ------------------------------------------------------------------ */
  /* Complex arithmetic                                                  */
  /* ------------------------------------------------------------------ */
  SC.cx = {
    add: function (a, b) { return { re: a.re + b.re, im: a.im + b.im }; },
    sub: function (a, b) { return { re: a.re - b.re, im: a.im - b.im }; },
    mul: function (a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; },
    div: function (a, b) {
      var d = b.re * b.re + b.im * b.im;
      if (isZero(d)) throw new Error('Math ERROR');
      return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
    },
    abs: function (a) { return Math.hypot(a.re, a.im); },
    arg: function (a) { return Math.atan2(a.im, a.re); },
    fmt: function (a) {
      function r6(v) { return Math.round(v * 1e6) / 1e6; }
      function s6(v) { return SC.format(r6(v)).replace('-', '\u2212'); }
      if (r6(a.im) === 0) return s6(a.re);
      var im = s6(Math.abs(a.im));
      if (r6(a.re) === 0) return (a.im < 0 ? '\u2212' : '') + im + 'i';
      return s6(a.re) + (a.im < 0 ? ' \u2212 ' : ' + ') + im + 'i';
    }
  };

  /* ------------------------------------------------------------------ */
  /* Statistics (fx-999 style 1-var / 2-var)                             */
  /* ------------------------------------------------------------------ */
  SC.stat = function (xs, ys) {
    var n = xs.length;
    if (!n) return null;
    var sx = 0, sy = 0;
    xs.forEach(function (v) { sx += v; });
    var mx = sx / n;
    if (ys && ys.length === n) {
      ys.forEach(function (v) { sy += v; });
      var my = sy / n;
      var sxy = 0, sxx = 0, syy = 0;
      for (var i = 0; i < n; i++) {
        sxy += (xs[i] - mx) * (ys[i] - my);
        sxx += (xs[i] - mx) * (xs[i] - mx);
        syy += (ys[i] - my) * (ys[i] - my);
      }
      var denom = Math.sqrt(sxx * syy);
      var r = denom > 0 ? sxy / denom : null;
      var b = sxx > 0 ? sxy / sxx : null;
      var a = b !== null ? my - b * mx : null;
      return { n: n, meanX: mx, meanY: my, sdX: Math.sqrt(sxx / n), sdY: Math.sqrt(syy / n), r: r, a: a, b: b };
    }
    var s2 = 0, s3 = 0, s4 = 0;
    for (var j = 0; j < n; j++) {
      var d = xs[j] - mx;
      s2 += d * d; s3 += d * d * d; s4 += d * d * d * d;
    }
    var sd = Math.sqrt(s2 / n);
    return {
      n: n, sum: sx, sumSq: xs.reduce(function (a, v) { return a + v * v; }, 0),
      mean: mx, sd: sd, sampleSd: n > 1 ? Math.sqrt(s2 / (n - 1)) : 0,
      min: Math.min.apply(null, xs), max: Math.max.apply(null, xs),
      median: median(xs), q1: quartile(xs, 0.25), q3: quartile(xs, 0.75),
      skew: sd ? (s3 / n) / Math.pow(sd, 3) : 0
    };
  };

  function median(a) {
    var s = a.slice().sort(function (x, y) { return x - y; });
    var m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  /* Casio fx-991 / school method: Q1 and Q3 are the medians of the lower and
   * upper halves; for odd n the median itself belongs to neither half. */
  function quartile(a, p) {
    var s = a.slice().sort(function (x, y) { return x - y; });
    if (s.length < 2) return s[0];
    var half = Math.floor(s.length / 2);
    return median(p < 0.5 ? s.slice(0, half) : s.slice(s.length - half));
  }

  global.SCICALC = SC;
  if (typeof module !== 'undefined' && module.exports) module.exports = SC;
})(typeof window !== 'undefined' ? window : globalThis);


/* === js/tools.js === */
/* S-Planner — Tools hub: registry, app-grid with drag-to-rearrange,
   and the Planning + Focus tool groups. */
(function (global) {
  'use strict';

  var Tools = {};
  var T = function (k, v) { return global.I18N.t(k, v); };
  /* G(original, skin): copy built inline, worded for the GNOME skin. */
  var G = function (a, b) { return global.I18N.g(a, b); };
  var SEP = function (a) { return global.I18N.sep(a); };
  var COLON = function (a) { return global.I18N.colon(a); };
  var U = global.U;

  /* Whole minutes from 1 to 120 with each field's own default. A synced or
     typed -5 used to run a "0-5:00" timer that logged a -5 minute session. */
  var POMO_DEFAULT = { pomodoroFocus: 25, pomodoroBreak: 5, pomodoroLong: 15 };
  function wholeMinutes(v, dflt, max) {
    var n = Math.round(Number(v));
    return isFinite(n) && n >= 1 ? Math.min(n, max || 120) : dflt;
  }
  function pomoMin(s, key) { return wholeMinutes(s && s[key], POMO_DEFAULT[key]); }
  Tools.wholeMinutes = wholeMinutes;
  /* A task's estimate, or the default estimate, as a positive number. */
  function estOf(h, s) { return wholeMinutes(h && h.estMinutes, wholeMinutes(s && s.defaultEstimate, 30, 600), 600); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  Tools.el = el;

  /* Tools removed from the product. Their data is still readable (and their
     render code still runnable by deep link) so an old bookmark keeps working,
     but they never appear in the hub, in search or in the edit grid. */
  /* 'ai' was retired in V2: the study helper never actually worked, and a tool
   that cannot do its job is worse than no tool. 'notes' is retired in V8.1:
   Folio is the single notes interface; old records stay in Store and old links
   are routed there by app.js rather than opening a second editor. */
  Tools.RETIRED = ['ai', 'summarize', 'notes', 'quizgen'];

  Tools.label = function (o) {
    if (!o) return '';
    if (typeof o === 'string') return o;
    /* o.gn: the GNOME skin's wording, where the original does not fit it. */
    if (o.gn && global.I18N.skin()) return o.gn[global.I18N.getLang()] || o.gn.en || '';
    return o[global.I18N.getLang()] || o.en || '';
  };

  /* ------------------------------------------------------------------ */
  /* Drag-to-rearrange                                                   */
  /* ------------------------------------------------------------------ */
  function makeSortable(container, itemSelector, onCommit) {
    var drag = null, ghost = null, startX = 0, startY = 0, holdTimer = null;
    var moved = false, originIndex = 0;

    function items() {
      return Array.prototype.slice.call(container.querySelectorAll(itemSelector));
    }

    function begin(item, x, y) {
      drag = item;
      moved = false;
      originIndex = items().indexOf(item);
      var rect = item.getBoundingClientRect();
      startX = x; startY = y;
      ghost = item.cloneNode(true);
      ghost.classList.add('is-ghost');
      ghost.style.position = 'fixed';
      ghost.style.left = rect.left + 'px';
      ghost.style.top = rect.top + 'px';
      ghost.style.width = rect.width + 'px';
      ghost.style.height = rect.height + 'px';
      ghost.style.pointerEvents = 'none';
      ghost.style.zIndex = '500';
      ghost.style.opacity = '.9';
      document.body.appendChild(ghost);
      item.classList.add('is-dragging');
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
    }

    function move(x, y) {
      if (!drag) return;
      var dx = x - startX, dy = y - startY;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      moved = true;
      ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.04)';

      var list = items().filter(function (i) { return i !== drag; });
      var target = null;
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) { target = list[i]; break; }
      }
      if (!target) return;
      var tr = target.getBoundingClientRect();
      var before = (x - tr.left) / tr.width < 0.5;
      var pos = items().indexOf(target);
      var cur = items().indexOf(drag);
      var insertAt = before ? pos : pos + 1;
      if (insertAt > cur) insertAt--;
      if (insertAt !== cur) {
        var ref = items()[insertAt];
        if (ref) container.insertBefore(drag, insertAt < cur ? ref : ref.nextSibling);
      }
    }

    function end() {
      if (!drag) return;
      var item = drag;
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
      ghost = null;
      item.classList.remove('is-dragging');
      item.style.transform = '';
      drag = null;
      if (moved) {
        var ids = items().map(function (i) { return i.getAttribute('data-tool'); });
        onCommit(ids);
      } else {
        item.classList.add('was-tapped');
        setTimeout(function () { item.classList.remove('was-tapped'); }, 160);
      }
      moved = false;
    }

    container.addEventListener('pointerdown', function (e) {
      var item = e.target.closest(itemSelector);
      if (!item) return;
      if (e.target.closest('.toolcard__menu') || e.target.closest('button.toolcard__menu')) return;
      if (e.button !== undefined && e.button !== 0) return;
      if (e.pointerType === 'mouse') {
        begin(item, e.clientX, e.clientY);
        e.preventDefault();
      } else {
        startX = e.clientX;
        startY = e.clientY;
        var sx = startX, sy = startY;
        holdTimer = setTimeout(function () {
          holdTimer = null;
          begin(item, sx, sy);
          move(sx, sy + 1);
        }, 340);
      }
    }, { passive: false });

    container.addEventListener('pointermove', function (e) {
      if (holdTimer) {
        if (Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 10) {
          clearTimeout(holdTimer); holdTimer = null;
        }
        return;
      }
      if (!drag) return;
      move(e.clientX, e.clientY);
      if (moved) e.preventDefault();
    }, { passive: false });

    container.addEventListener('pointerup', function (e) {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (drag) {
        if (moved) e.preventDefault();
        end();
      }
    });
    container.addEventListener('pointercancel', function () {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      end();
    });
  }
  Tools.makeSortable = makeSortable;

  /* ------------------------------------------------------------------ */
  /* Registry                                                            */
  /* ------------------------------------------------------------------ */
  Tools.registry = [];
  Tools.groups = [
    { id: 'plan', label: { en: 'Planning', zh: '规划' }, icon: 'calendar' },
    { id: 'focus', label: { en: 'Focus', zh: '专注' }, icon: 'timer' },
    { id: 'records', label: { en: 'Records', zh: '记录' }, icon: 'book' },
    { id: 'learn', label: { en: 'Learning', zh: '学习' }, icon: 'cards' },
    { id: 'math', label: { en: 'Maths', zh: '数学' }, icon: 'calc' },
    { id: 'utility', label: { en: 'Utilities', zh: '小工具' }, icon: 'grid' }
  ];

  Tools.register = function (def) {
    if (Tools.registry.some(function (t) { return t.id === def.id; })) return;
    Tools.registry.push(def);
  };

  Tools.byId = function (id) {
    for (var i = 0; i < Tools.registry.length; i++) if (Tools.registry[i].id === id) return Tools.registry[i];
    return null;
  };

  /* ------------------------------------------------------------------ */
  /* Hub                                                                 */
  /* ------------------------------------------------------------------ */
  Tools.hub = function (ctx) {
    var frag = document.createDocumentFragment();
    var wrap = el('div', 'stack');

    var head = el('div', 'hstack');
    var search = el('div', 'searchbox');
    search.appendChild(global.UI.icon('search', 15));
    var si = document.createElement('input');
    si.placeholder = T('search');
    search.appendChild(si);
    head.appendChild(search);
    head.appendChild(el('div', 'spacer'));

    var editing = false;
    var editBtn = el('button', 'btn btn--sm');
    editBtn.type = 'button';
    editBtn.appendChild(global.UI.icon('grid', 15));
    editBtn.appendChild(document.createTextNode(global.I18N.getLang() === 'zh' ? '调整位置' : 'Rearrange'));
    head.appendChild(editBtn);

    var hint = el('p', '', global.I18N.getLang() === 'zh'
      ? '按住卡片拖动即可调整顺序（电脑上直接拖动）。顺序会自动同步到你的所有设备。'
      : 'Press and hold a card to drag it — or just drag with a mouse. Your order syncs to every device.');
    hint.style.fontSize = '12.5px';
    hint.style.color = 'var(--text-faint)';
    wrap.appendChild(head);
    wrap.appendChild(hint);

    var isZhHub = function () { return global.I18N && global.I18N.getLang && global.I18N.getLang() === 'zh'; };
    ctx.toolGroup = ctx.toolGroup || 'all';

    var groupBar = el('div', 'toolgroups');
    groupBar.setAttribute('role', 'tablist');
    groupBar.setAttribute('aria-label', isZhHub() ? '工具分类' : 'Tool categories');
    var groupOpts = [{ id: 'all', label: { en: 'All tools', zh: '全部' }, icon: 'grid' }].concat(Tools.groups || []);
    groupOpts.forEach(function (g) {
      var gb = el('button', 'toolgroups__pill' + (ctx.toolGroup === g.id ? ' is-active' : ''));
      gb.type = 'button';
      gb.setAttribute('role', 'tab');
      gb.setAttribute('aria-selected', ctx.toolGroup === g.id ? 'true' : 'false');
      gb.setAttribute('data-toolgroup', g.id);
      if (g.icon) gb.appendChild(global.UI.icon(g.icon, 14));
      gb.appendChild(document.createTextNode(Tools.label(g.label)));
      gb.addEventListener('click', function () {
        ctx.toolGroup = g.id;
        Array.prototype.forEach.call(groupBar.children, function (btn) {
          var on = btn === gb;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderGrid(si.value);
      });
      groupBar.appendChild(gb);
    });
    wrap.appendChild(groupBar);

    var pinnedWrap = el('div', 'toolsec');
    pinnedWrap.style.display = 'none';
    var pinnedHead = el('div', 'toolsec__head');
    pinnedHead.appendChild(el('span', 'toolsec__title', isZhHub() ? '★ 已置顶工具' : '★ Pinned tools'));
    var pinnedCount = el('span', 'toolsec__count');
    pinnedHead.appendChild(pinnedCount);
    pinnedWrap.appendChild(pinnedHead);
    var pinGrid = el('div', 'toolgrid');
    pinnedWrap.appendChild(pinGrid);
    wrap.appendChild(pinnedWrap);

    var grid = el('div', 'toolgrid');
    grid.style.marginTop = '4px';
    wrap.appendChild(grid);

    function renderGrid(filter) {
      pinGrid.innerHTML = '';
      grid.innerHTML = '';
      var q = (filter || '').toLowerCase();
      var grp = ctx.toolGroup || 'all';
      var live = Tools.registry.filter(function (t) { return Tools.RETIRED.indexOf(t.id) < 0; });
      var ordered = global.Store.orderedTools(live);
      var visible = ordered.filter(function (o) {
        if (o.hidden && !editing) return false;
        if (grp !== 'all' && o.tool.group !== grp) return false;
        if (!q) return true;
        var name = Tools.label(o.tool.title) + ' ' + Tools.label(o.tool.desc);
        return name.toLowerCase().indexOf(q) >= 0;
      });

      var pinned = (!q && !editing && grp === 'all') ? visible.filter(function (o) { return !!o.fav; }) : [];
      if (pinned.length) {
        pinnedWrap.style.display = '';
        pinnedCount.textContent = String(pinned.length);
        pinned.forEach(function (o) {
          pinGrid.appendChild(toolCard(o, editing));
        });
      } else {
        pinnedWrap.style.display = 'none';
      }

      var unpinned = (!q && !editing && pinned.length) ? visible.filter(function (o) { return !o.fav; }) : visible;
      unpinned.forEach(function (o) {
        grid.appendChild(toolCard(o, editing));
      });
      if (!visible.length) grid.appendChild(global.UI.empty(T('empty')));
    }

    function toolCard(o, editingMode) {
      var t = o.tool;
      var c = el('button', 'toolcard');
      c.type = 'button';
      c.setAttribute('data-tool', t.id);
      if (editingMode) c.style.cursor = 'grab';

      var ic = el('div', 'toolcard__icon');
      ic.appendChild(global.UI.icon(t.icon, 19));
      if (t.accent) {
        ic.style.background = t.accent + '22';
        ic.style.color = t.accent;
      }
      c.appendChild(ic);

      var nm = el('div', 'toolcard__name');
      nm.textContent = Tools.label(t.title);
      if (o.fav && editingMode) {
        var st = el('span');
        st.style.color = '#e5a13a';
        st.style.marginLeft = '5px';
        st.innerHTML = '\u2605';
        nm.appendChild(st);
      }
      c.appendChild(nm);
      c.appendChild(el('div', 'toolcard__desc', Tools.label(t.desc)));

      if (!editingMode) {
        var pinBtn = el('span', 'toolcard__pin' + (o.fav ? ' is-pinned' : ''), o.fav ? '★' : '☆');
        pinBtn.setAttribute('role', 'button');
        pinBtn.tabIndex = 0;
        pinBtn.title = o.fav
          ? (isZhHub() ? '取消置顶' : 'Unpin tool')
          : (isZhHub() ? '置顶工具' : 'Pin tool');
        pinBtn.setAttribute('aria-label', pinBtn.title);
        pinBtn.setAttribute('aria-pressed', o.fav ? 'true' : 'false');
        var doPin = function (e) {
          e.preventDefault();
          e.stopPropagation();
          global.Store.setToolFlag(t.id, 'fav', !o.fav);
          renderGrid(si.value);
        };
        pinBtn.addEventListener('click', doPin);
        pinBtn.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') doPin(e);
        });
        c.appendChild(pinBtn);
      }

      if (editingMode) {
        var menu = el('div', 'toolcard__menu');
        menu.style.position = 'absolute';
        menu.style.top = '6px';
        menu.style.right = '6px';
        menu.style.display = 'flex';
        menu.style.gap = '3px';
        c.style.position = 'relative';

        var favBtn = el('span', 'chip chip--btn');
        favBtn.style.padding = '2px 6px';
        favBtn.textContent = o.fav ? '\u2605' : '\u2606';
        favBtn.title = global.I18N.getLang() === 'zh' ? '置顶' : 'Pin';
        favBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          global.Store.setToolFlag(t.id, 'fav', !o.fav);
          renderGrid(si.value);
        });
        menu.appendChild(favBtn);

        var hideBtn = el('span', 'chip chip--btn');
        hideBtn.style.padding = '2px 6px';
        hideBtn.textContent = o.hidden ? '\u21BB' : '\u2715';
        hideBtn.title = o.hidden
          ? (global.I18N.getLang() === 'zh' ? '取消隐藏' : 'Unhide')
          : (global.I18N.getLang() === 'zh' ? '隐藏' : 'Hide');
        hideBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          global.Store.setToolFlag(t.id, 'hidden', !o.hidden);
          renderGrid(si.value);
        });
        menu.appendChild(hideBtn);
        c.appendChild(menu);
      }

      c.addEventListener('click', function (e) {
        if (editingMode) return;
        e.preventDefault();
        global.App.go('tool', t.id);
      });
      return c;
    }

    editBtn.addEventListener('click', function () {
      editing = !editing;
      editBtn.classList.toggle('btn--primary', editing);
      editBtn.lastChild.textContent = editing
        ? (global.I18N.getLang() === 'zh' ? '完成' : 'Done')
        : (global.I18N.getLang() === 'zh' ? '调整位置' : 'Rearrange');
      renderGrid(si.value);
    });

    si.addEventListener('input', U.debounce(function () { renderGrid(si.value); }, 200));
    renderGrid('');

    makeSortable(grid, '.toolcard', function (ids) {
      global.Store.setToolOrder(ids);
      global.UI.toast(T('toast_saved'), 'ok');
      renderGrid(si.value);
    });

    frag.appendChild(wrap);
    return frag;
  };

  /* ================================================================== */
  /* PLANNING                                                            */
  /* ================================================================== */

  /* ---- Master timetable ---- */
  /* The grid, the cell editor and the period editor all live in views.js now,
     so the page and the tool are the same object and cannot drift apart. */
  Tools.register({
    id: 'timetable', group: 'plan', icon: 'grid', accent: '#2447f0',
    title: { en: 'Master timetable', zh: '总课程表' },
    desc: { en: 'Your weekly lessons', zh: '每周课程' },
    render: function (ctx) { return global.Views.timetable(ctx); }
  });

  /* ---- Day planner ---- */
  Tools.register({
    id: 'dayplan', group: 'plan', icon: 'clock', accent: '#16a34a',
    title: { en: 'Evening planner', zh: '晚间计划' },
    desc: { en: 'Plan your evening around homework', zh: '按作业安排晚间时间' },
    render: function (ctx) {
      var frag = document.createDocumentFragment();
      var s = global.Store.settings();
      var c = global.Views.card(T('planner'), 'clock');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';
      var hint = el('p', '', T('planner_hint'));
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      b.appendChild(hint);

      var row = el('div', 'hstack');
      var startField = global.UI.field({ label: T('cal_start'), name: 'start', type: 'time', value: ctx.planStart || '17:30' });
      var lenField = global.UI.field({ label: T('hw_est') + ' (' + T('min') + ')', name: 'len', type: 'number', value: ctx.planLen !== undefined ? ctx.planLen : 90, min: 15, step: 15 });
      var breakField = global.UI.field({ label: T('pomodoro_break'), name: 'brk', type: 'number', value: ctx.planBreak !== undefined ? ctx.planBreak : 10, min: 0, max: 60, step: 5 });
      row.appendChild(startField);
      row.appendChild(lenField);
      row.appendChild(breakField);
      b.appendChild(row);

      var out = el('div', 'kv');
      b.appendChild(out);

      function build() {
        var zh = global.I18N.getLang() === 'zh';
        ctx.planStart = startField._input.value || '17:30';
        var rawLen = Number(lenField._input.value);
        ctx.planLen = isFinite(rawLen) && rawLen >= 15 ? Math.min(480, Math.round(rawLen)) : 90;
        var rawBrk = breakField._input.value;
        ctx.planBreak = rawBrk === '' ? 10 : Math.max(0, Math.min(60, Math.round(Number(rawBrk) || 0)));
        var totalMin = ctx.planLen;
        var today = U.today();

        var items = global.Store.unifiedTasks({ includeDone: false }).filter(function (t) {
          if (t.kind === 'todo') return t.dueDate && t.dueDate <= today;
          return true;
        }).map(function (t) {
          var due = t.dueDate || '9999-12-31';
          var urg = due < today ? 0 : due === today ? 1 : 2;
          return {
            kind: t.kind === 'homework' ? 'hw' : 'todo',
            item: t.raw,
            title: t.title,
            subjectId: t.subjectId,
            due: due,
            urg: urg,
            pri: global.Forms.PRIORITIES.indexOf(t.hwPriority),
            dur: t.kind === 'homework' ? estOf(t.raw, s) : t.estMinutes
          };
        });
        var pool = items.sort(function (a, x) {
          if (a.urg !== x.urg) return a.urg - x.urg;
          if (a.pri !== x.pri) return a.pri - x.pri;
          return a.due < x.due ? -1 : a.due > x.due ? 1 : 0;
        });

        out.innerHTML = '';
        if (!pool.length) { out.appendChild(global.UI.empty(T('planner_empty'))); return; }

        var cursor = U.timeToMinutes(ctx.planStart);
        var end = cursor + totalMin;
        var idx = 0;
        var used = 0;
        for (var pi = 0; pi < pool.length; pi++) {
          var rem = end - cursor;
          if (rem < 10) break;
          var entry = pool[pi];
          var dur = entry.dur;
          var partial = false;
          if (dur > rem) {
            /* Time-box the top task instead of skipping everything when an assignment exceeds remaining time. */
            if (idx === 0 || rem >= 15) {
              dur = rem;
              partial = true;
            } else {
              continue;
            }
          }
          var r = el('div', 'kv__row');
          var time = el('span', 'kv__k');
          time.textContent = U.minutesToTime(cursor) + '–' + U.minutesToTime(cursor + dur);
          time.style.fontFamily = 'var(--mono)';
          time.style.minWidth = '108px';
          r.appendChild(time);
          var dot = el('span', 'task__dot');
          dot.style.background = entry.subjectId ? global.Store.subjectColor(entry.subjectId) : 'var(--accent)';
          r.appendChild(dot);
          var nm = el('span');
          nm.style.flex = '1 1 auto';
          nm.style.minWidth = '0';
          nm.style.fontWeight = '600';
          nm.textContent = entry.title;
          r.appendChild(nm);
          if (entry.kind === 'todo') r.appendChild(el('span', 'chip chip--outline', T('todo_title')));
          if (entry.urg === 0) r.appendChild(el('span', 'chip chip--danger', T('hw_overdue')));
          r.appendChild(el('span', 'chip chip--outline', partial ? (U.fmtMinutes(dur) + ' / ' + U.fmtMinutes(entry.dur)) : U.fmtMinutes(dur)));
          var focusBtn = el('button', 'btn btn--xs btn--focus', '\u25B6 ' + (zh ? '专注' : 'Focus'));
          focusBtn.type = 'button';
          focusBtn.title = zh ? '开始任务专注计时' : 'Start Focus timer for this task';
          (function (en, focusDur) {
            focusBtn.addEventListener('click', function (ev) {
              ev.stopPropagation();
              if (global.App && global.App.startFocusTask) {
                global.App.startFocusTask({
                  id: en.item.id,
                  kind: en.kind === 'todo' ? 'todo' : 'homework',
                  title: en.title,
                  subjectId: en.subjectId || '',
                  estMinutes: focusDur
                });
              }
            });
          })(entry, dur);
          r.appendChild(focusBtn);
          r.style.cursor = 'pointer';
          (function (en) {
            r.addEventListener('click', function () {
              if (en.kind === 'todo') global.Forms.todo(en.item);
              else global.Forms.homework(en.item);
            });
          })(entry);
          out.appendChild(r);
          cursor += dur;
          used += dur;
          idx++;
          if (ctx.planBreak > 0 && pi < pool.length - 1 && (end - cursor) >= ctx.planBreak + 10) {
            var br = el('div', 'kv__row');
            var bt = el('span', 'kv__k');
            bt.textContent = U.minutesToTime(cursor) + '–' + U.minutesToTime(cursor + ctx.planBreak);
            bt.style.fontFamily = 'var(--mono)';
            bt.style.minWidth = '108px';
            br.appendChild(bt);
            br.appendChild(el('span', '', '\u2615 ' + T('pomodoro_break')));
            br.style.opacity = '.65';
            out.appendChild(br);
            cursor += ctx.planBreak;
          }
        }
        if (!idx) out.appendChild(global.UI.empty(T('planner_empty')));
        else {
          var sum = el('div', 'banner');
          sum.style.marginTop = '8px';
          sum.textContent = T('focus_total') + ': ' + U.fmtMinutes(used) + SEP(' · ') + U.countOf(idx, T('unit_task_one'), T('unit_task_other')) + (ctx.planBreak === 0 ? SEP(' · ') + (zh ? '无休息' : 'No breaks') : '');
          out.appendChild(sum);
        }
      }

      [startField, lenField, breakField].forEach(function (f) {
        f._input.addEventListener('input', build);
        f._input.addEventListener('change', build);
      });
      build();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Workload forecast ---- */
  Tools.register({
    id: 'workload', group: 'plan', icon: 'chart', accent: '#8b5cf6',
    title: { en: 'Workload forecast', zh: '作业量预测' },
    desc: { en: 'Estimated load for the next 14 days', zh: '未来 14 天的作业量' },
    render: function (ctx) {
      var frag = document.createDocumentFragment();
      var zh = global.I18N.getLang() === 'zh';
      var lang = global.Store.settings().lang;
      var s = global.Store.settings();
      var today = U.today();
      ctx.wfCap = ctx.wfCap || 90;
      ctx.wfMode = ctx.wfMode === 'spread' ? 'spread' : 'due';

      var c = global.Views.card(T('workload'), 'chart');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '12px';

      /* Controls toolbar: daily capacity pills + due vs spread pacing */
      var toolbar = el('div', 'wf-toolbar');
      var capWrap = el('div', 'wf-ctrl');
      capWrap.appendChild(el('span', 'wf-ctrl__label', zh ? '每日上限' : 'Daily cap'));
      var capGrp = el('div', 'btn-group');
      [60, 90, 120, 180].forEach(function (mins) {
        var btn = el('button', ctx.wfCap === mins ? 'is-active' : '', mins >= 60 && mins % 60 === 0 ? (mins / 60) + 'h' : mins + 'm');
        btn.type = 'button';
        btn.addEventListener('click', function () { ctx.wfCap = mins; renderForecast(); });
        capGrp.appendChild(btn);
      });
      capWrap.appendChild(capGrp);
      toolbar.appendChild(capWrap);

      var modeGrp = el('div', 'btn-group');
      [['due', zh ? '按截止日' : 'Due date'], ['spread', zh ? '均匀分摊' : 'Spread pacing']].forEach(function (m) {
        var btn = el('button', ctx.wfMode === m[0] ? 'is-active' : '', m[1]);
        btn.type = 'button';
        btn.addEventListener('click', function () { ctx.wfMode = m[0]; renderForecast(); });
        modeGrp.appendChild(btn);
      });
      toolbar.appendChild(modeGrp);
      b.appendChild(toolbar);

      var bodySlot = el('div', 'wf-content');
      b.appendChild(bodySlot);

      function buildData() {
        var days = [];
        var byKey = {};
        for (var i = 0; i < 14; i++) {
          var k = U.addDays(today, i);
          var d = { key: k, idx: i, mins: 0, count: 0, hasExam: false, entries: [] };
          days.push(d);
          byKey[k] = d;
        }
        var overdue = [];
        global.Store.unifiedTasks({ includeDone: false }).forEach(function (t) {
          var isHw = t.kind === 'homework';
          var dur = isHw ? estOf(t.raw, s) : Math.min(t.estMinutes || 20, 20);
          var isExam = isHw && (t.raw.category === 'test' || t.raw.category === 'exam');
          if (!t.dueDate) return;
          if (t.dueDate < today) {
            overdue.push({ kind: isHw ? 'hw' : 'todo', item: t.raw, title: t.title, subjectId: t.subjectId, mins: dur, isExam: isExam, dueDate: t.dueDate });
            return;
          }
          var target = byKey[t.dueDate];
          if (!target) return;
          if (isHw && ctx.wfMode === 'spread' && target.idx > 0) {
            var span = target.idx + 1;
            var per = Math.floor(dur / span);
            var rem = dur - per * span;
            for (var j = 0; j < span; j++) {
              var slice = per + (j < rem ? 1 : 0);
              if (slice <= 0) continue;
              days[j].mins += slice;
              days[j].count++;
              if (isExam && j === target.idx) days[j].hasExam = true;
              days[j].entries.push({ kind: 'hw', item: t.raw, title: t.title, subjectId: t.subjectId, mins: slice, totalMins: dur, isExam: isExam && j === target.idx });
            }
          } else {
            target.mins += dur;
            target.count++;
            if (isExam) target.hasExam = true;
            target.entries.push({ kind: isHw ? 'hw' : 'todo', item: t.raw, title: t.title, subjectId: t.subjectId, mins: dur, totalMins: dur, isExam: isExam });
          }
        });
        return { days: days, overdue: overdue };
      }

      function renderForecast() {
        Array.prototype.forEach.call(capGrp.children, function (btn, idx) {
          btn.classList.toggle('is-active', [60, 90, 120, 180][idx] === ctx.wfCap);
        });
        Array.prototype.forEach.call(modeGrp.children, function (btn, idx) {
          btn.classList.toggle('is-active', ['due', 'spread'][idx] === ctx.wfMode);
        });
        bodySlot.innerHTML = '';

        var data = buildData();
        var days = data.days;
        var overdue = data.overdue;

        if (overdue.length) {
          var overMins = overdue.reduce(function (a, x) { return a + x.mins; }, 0);
          var ob = el('div', 'banner banner--danger');
          ob.style.marginBottom = '10px';
          ob.style.cursor = 'pointer';
          ob.textContent = (zh ? '已逾期：' : 'Overdue carry-over: ') + U.countOf(overdue.length, T('unit_task_one'), T('unit_task_other')) + SEP(' · ') + U.fmtMinutes(overMins);
          ob.addEventListener('click', function () {
            global.App.state.hwFilter.status = 'open';
            global.App.go('homework');
          });
          bodySlot.appendChild(ob);
        }

        var busiest = days.slice().sort(function (a, x) { return x.mins - a.mins; })[0];
        if (!ctx.wfDay || !days.some(function (d) { return d.key === ctx.wfDay; })) {
          ctx.wfDay = (busiest && busiest.mins > 0) ? busiest.key : today;
        }

        var cap = ctx.wfCap;
        var max = Math.max.apply(null, days.map(function (d) { return d.mins; }).concat([cap, 60]));

        var scroll = el('div', 'wf-scroll');
        var chart = el('div', 'wf-chart');
        var capLine = el('div', 'wf-capline');
        capLine.style.bottom = Math.min(96, Math.round((cap / max) * 100)) + '%';
        capLine.title = (zh ? '每日上限 ' : 'Daily cap ') + U.fmtMinutes(cap);
        chart.appendChild(capLine);

        var inspector = el('div', 'wf-inspector');
        function renderInspector(day) {
          inspector.innerHTML = '';
          var hd = el('div', 'wf-inspector__head');
          var titleWrap = el('div');
          var dt = el('div', 'wf-inspector__title', U.formatDateLong(day.key, lang) + (day.key === today ? SEP(' · ') + T('today') : ''));
          var sub = el('div', 'wf-inspector__sub',
            day.entries.length
              ? U.countOf(day.entries.length, T('unit_task_one'), T('unit_task_other')) + SEP(' · ') + U.fmtMinutes(day.mins) + ' / ' + U.fmtMinutes(cap)
              : (zh ? '这一天暂无待办压力' : 'Nothing due this day'));
          titleWrap.appendChild(dt);
          titleWrap.appendChild(sub);
          hd.appendChild(titleWrap);
          var calBtn = el('button', 'btn btn--sm btn--ghost', T('nav_calendar'));
          calBtn.type = 'button';
          calBtn.addEventListener('click', function () {
            global.App.state.selectedDay = day.key;
            global.App.go('calendar');
          });
          hd.appendChild(calBtn);
          inspector.appendChild(hd);

          if (day.entries.length) {
            var list = el('div', 'kv');
            day.entries.forEach(function (en) {
              var r = el('div', 'kv__row');
              r.style.cursor = 'pointer';
              var dot = el('span', 'task__dot');
              dot.style.background = en.subjectId ? global.Store.subjectColor(en.subjectId) : 'var(--accent)';
              r.appendChild(dot);
              var nm = el('span', '', en.title);
              nm.style.flex = '1 1 auto';
              nm.style.minWidth = '0';
              nm.style.fontWeight = '600';
              r.appendChild(nm);
              if (en.isExam) r.appendChild(el('span', 'chip chip--danger', T('cat_test_short')));
              else if (en.kind === 'todo') r.appendChild(el('span', 'chip chip--outline', T('todo_title')));
              r.appendChild(el('span', 'kv__v', U.fmtMinutes(en.mins)));
              r.addEventListener('click', function () {
                if (en.kind === 'todo') global.Forms.todo(en.item);
                else global.Forms.homework(en.item);
              });
              list.appendChild(r);
            });
            inspector.appendChild(list);
          }
        }

        days.forEach(function (d) {
          var col = el('button', 'wf-col' + (d.key === ctx.wfDay ? ' is-selected' : '') + (d.key === today ? ' is-today' : ''));
          col.type = 'button';
          var barWrap = el('div', 'wf-col__barwrap');
          var bar = el('div', 'wf-col__bar');
          var pct = d.mins > 0 ? Math.max(5, (d.mins / max) * 100) : 2;
          bar.style.height = pct + '%';
          bar.style.background = d.mins > cap ? 'var(--danger)' : d.mins >= cap * 0.85 ? 'var(--warn)' : d.mins > 0 ? 'var(--accent)' : 'var(--track)';
          barWrap.appendChild(bar);
          col.appendChild(barWrap);
          var dow = U.weekdayShort(d.key, lang).slice(0, 3);
          var dom = U.fromKey(d.key).getDate();
          col.appendChild(el('div', 'wf-col__day', dow + ' ' + dom + (d.hasExam ? ' ★' : '')));
          col.appendChild(el('div', 'wf-col__val', d.mins ? U.fmtMinutes(d.mins) : '—'));
          col.addEventListener('click', function () {
            ctx.wfDay = d.key;
            Array.prototype.forEach.call(chart.querySelectorAll('.wf-col'), function (x) { x.classList.remove('is-selected'); });
            col.classList.add('is-selected');
            renderInspector(d);
          });
          chart.appendChild(col);
        });

        scroll.appendChild(chart);
        bodySlot.appendChild(scroll);

        var total = days.reduce(function (a, d) { return a + d.mins; }, 0);
        var kv = el('div', 'kv');
        function row(k, v) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', k));
          r.appendChild(el('span', 'kv__v', v));
          kv.appendChild(r);
        }
        row(T('focus_total'), U.fmtMinutes(total));
        if (busiest && busiest.mins) {
          row(zh ? '最忙一天' : 'Busiest day', U.formatDateLong(busiest.key, lang) + SEP(' · ') + U.fmtMinutes(busiest.mins));
        }
        row(T('average'), U.fmtMinutes(Math.round(total / 14)) + ' / ' + T('day'));
        bodySlot.appendChild(kv);

        var activeDay = days.filter(function (d) { return d.key === ctx.wfDay; })[0] || days[0];
        renderInspector(activeDay);
        bodySlot.appendChild(inspector);
      }

      renderForecast();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Priority matrix ---- */
  Tools.register({
    id: 'matrix', group: 'plan', icon: 'target', accent: '#dc2626',
    title: { en: 'Priority matrix', zh: '优先级矩阵' },
    desc: { en: 'Sort tasks urgent vs important', zh: '按紧急与重要排序任务' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('matrix'), 'target');
      var note = el('div', 'card__note');
      note.appendChild(global.UI.icon('warn', 15));
      note.appendChild(el('span', '', T('matrix_hint')));
      c.appendChild(note);
      var b = el('div', 'card__body');
      var grid = el('div', 'matrix');

      var QUADS = [
        { id: 'q1', tag: 'Q1', priority: 'ui', title: T('matrix_q1'), sub: T('pr_ui'), cls: 'q1' },
        { id: 'q2', tag: 'Q2', priority: 'i', title: T('matrix_q2'), sub: T('pr_i'), cls: 'q2' },
        { id: 'q3', tag: 'Q3', priority: 'u', title: T('matrix_q3'), sub: T('pr_u'), cls: 'q3' },
        { id: 'q4', tag: 'Q4', priority: 'normal', title: T('matrix_q4'), sub: T('pr_normal'), cls: 'q4' }
      ];

      QUADS.forEach(function (q) {
        var quad = el('div', 'quad quad--' + q.cls);
        var h = el('div', 'quad__head');
        h.appendChild(document.createTextNode(q.title));
        h.appendChild(el('small', '', q.sub));
        quad.appendChild(h);
        var tasks = global.Store.unifiedTasks({ includeDone: false }).filter(function (t) {
          if (q.id === 'q4') return t.hwPriority === 'normal' || t.hwPriority === 'low';
          return t.hwPriority === q.priority;
        });
        tasks.forEach(function (t) {
          var m = el('div', 'minitask minitask__row');
          m.draggable = true;
          var label = el('span', 'minitask__title', t.title);
          m.appendChild(label);
          var moves = el('span', 'minitask__moves');
          QUADS.forEach(function (dest) {
            var mv = el('button', 'minitask__mv' + (dest.id === q.id ? ' is-current' : ''), dest.tag);
            mv.type = 'button';
            mv.title = dest.title;
            mv.disabled = dest.id === q.id;
            mv.addEventListener('click', function (ev) {
              ev.stopPropagation();
              var col = t.kind === 'todo' ? 'todos' : 'homework';
              var np = global.Forms.normalizePriority ? global.Forms.normalizePriority(dest.priority, t.kind) : dest.priority;
              global.Store.patch(col, t.id, { priority: np });
              global.App.refresh();
            });
            moves.appendChild(mv);
          });
          m.appendChild(moves);
          m.addEventListener('dragstart', function (e) {
            e.dataTransfer.setData('text/plain', t.kind + ':' + t.id);
            e.dataTransfer.effectAllowed = 'move';
          });
          m.addEventListener('click', function () {
            if (t.kind === 'todo') global.Forms.todo(t.raw);
            else global.Forms.homework(t.raw);
          });
          quad.appendChild(m);
        });
        quad.addEventListener('dragover', function (e) { e.preventDefault(); quad.classList.add('is-over'); });
        quad.addEventListener('dragleave', function () { quad.classList.remove('is-over'); });
        quad.addEventListener('drop', function (e) {
          e.preventDefault();
          quad.classList.remove('is-over');
          var rawId = e.dataTransfer.getData('text/plain');
          if (!rawId) return;
          var parts = rawId.indexOf(':') > 0 ? rawId.split(':') : ['homework', rawId];
          var kind = parts[0] === 'todo' ? 'todo' : 'homework';
          var col = kind === 'todo' ? 'todos' : 'homework';
          var np = global.Forms.normalizePriority ? global.Forms.normalizePriority(q.priority, kind) : q.priority;
          global.Store.patch(col, parts[1], { priority: np });
          global.App.refresh();
        });
        grid.appendChild(quad);
      });

      b.appendChild(grid);
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Countdown ---- */
  Tools.register({
    id: 'countdown', group: 'plan', icon: 'flag', accent: '#e8590c',
    title: { en: 'Countdown', zh: '倒计时' },
    desc: { en: 'Days until exams and deadlines', zh: '距离考试还有几天' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('countdown'), 'flag');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.appendChild(global.UI.icon('plus', 14));
      add.appendChild(document.createTextNode(T('countdown_new')));
      add.addEventListener('click', function () { addDialog(); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var todayKey = U.today();
      var list = global.Store.all('countdowns').slice().sort(function (a, x) {
        var va = U.isValidDateKey(a.date), vx = U.isValidDateKey(x.date);
        var na = va ? U.diffDays(todayKey, a.date) : NaN, nx = vx ? U.diffDays(todayKey, x.date) : NaN;
        /* A record without a usable date (older versions saved one) goes last. */
        var pa = isNaN(na) ? 2 : na < 0 ? 1 : 0, px = isNaN(nx) ? 2 : nx < 0 ? 1 : 0;
        if (pa !== px) return pa - px;
        if (pa === 1) return (x.date || '') < (a.date || '') ? -1 : 1;
        return (a.date || '') < (x.date || '') ? -1 : 1;
      });
      if (!list.length) {
        b.appendChild(global.UI.empty(T('countdown_empty'), T('countdown_new'), addDialog));
      } else {
        var g = el('div', 'grid3');
        list.forEach(function (cd) {
          var validD = U.isValidDateKey(cd.date);
          var n = validD ? U.diffDays(todayKey, cd.date) : NaN;
          var noDate = !validD || isNaN(n);
          var isDone = n < 0;
          var t = el('div', 'tile' + (noDate ? '' : isDone ? ' tile--done' : n <= 3 ? ' tile--danger' : n <= 7 ? ' tile--warn' : ''));
          t.style.cursor = 'pointer';
          t.appendChild(el('div', 'tile__label', cd.title));
          var v = el('div', 'tile__value');
          if (noDate) {
            v.textContent = '—';
          } else if (isDone) {
            v.classList.add('tile__value--done');
            v.textContent = T('countdown_done');
          } else if (n === 0) {
            v.textContent = T('today');
          } else {
            v.appendChild(document.createTextNode(String(n)));
            v.appendChild(el('small', '', T('countdown_days')));
          }
          t.appendChild(v);
          var metaText = noDate ? G(T('date') + ' — ' + T('required'), T('gn_date_required')) : U.formatDateLong(cd.date, global.Store.settings().lang);
          if (isDone) metaText += SEP(' · ') + String(Math.abs(n)) + T('countdown_ago');
          t.appendChild(el('div', 'tile__meta', metaText));
          t.addEventListener('click', function () { addDialog(cd); });
          g.appendChild(t);
        });
        b.appendChild(g);
      }
      c.appendChild(b);
      frag.appendChild(c);

      function addDialog(existing) {
        var form = el('div', 'formgrid');
        var fT = global.UI.field({ label: T('title'), name: 'title', value: existing ? existing.title : '', autofocus: true, wide: true });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: existing ? existing.date : U.addDays(U.today(), 30) });
        form.appendChild(fT); form.appendChild(fD);
        var acts = [{ label: T('cancel') }];
        if (existing) acts.push({ label: T('delete'), kind: 'ghost', onClick: function () { global.Store.remove('countdowns', existing.id); global.App.refresh(); return true; } });
        acts.push({
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            if (!v.title) return false;
            if (!U.isValidDateKey(v.date)) {
              global.UI.toast(G(T('date') + ' — ' + T('required'), T('gn_date_required')), 'error');
              return false;
            }
            if (existing) global.Store.patch('countdowns', existing.id, { title: v.title, date: v.date });
            else global.Store.add('countdowns', { title: v.title, date: v.date });
            global.App.refresh();
            return true;
          }
        });
        global.UI.dialog({ title: T('countdown_new'), body: form, size: 'sm', actions: acts });
      }
      return frag;
    }
  });

  /* ---- Revision planner ---- */
  Tools.register({
    id: 'revision', group: 'plan', icon: 'check', accent: '#0f9d8f',
    title: { en: 'Revision planner', zh: '复习计划' },
    desc: { en: 'Checklist per upcoming test or exam', zh: '为每次考试列复习清单' },
    render: function () {
      var frag = document.createDocumentFragment();
      var upcoming = global.Store.all('homework').filter(function (h) {
        return (h.category === 'test' || h.category === 'exam') && h.status !== 'done';
      }).sort(function (a, b) { return (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : 1; });

      var c = global.Views.card(T('revision'), 'check');
      var hd = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm');
      add.type = 'button';
      add.textContent = G('+ ' + T('cat_test_short'), T('gn_add_test'));
      add.addEventListener('click', function () { global.Forms.homework(null, { category: 'test' }); });
      hd.appendChild(add);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      if (!upcoming.length) {
        b.appendChild(global.UI.empty(T('empty'), T('homework_new'), function () {
          global.Forms.homework(null, { category: 'test' });
        }));
      }

      upcoming.forEach(function (item) {
        var box = el('div');
        box.style.border = '1px solid var(--border)';
        box.style.borderRadius = 'var(--radius-sm)';
        box.style.overflow = 'hidden';
        var head = el('div');
        head.style.display = 'flex';
        head.style.flexWrap = 'wrap';
        head.style.alignItems = 'center';
        head.style.gap = '10px';
        head.style.padding = '10px 12px';
        head.style.background = 'var(--surface-2)';
        var dot = el('span', 'task__dot');
        dot.style.background = global.Store.subjectColor(item.subjectId);
        head.appendChild(dot);
        var nm = el('div');
        nm.style.flex = '1 1 160px';
        nm.style.minWidth = '0';
        nm.style.fontWeight = '650';
        nm.textContent = item.title;
        head.appendChild(nm);
        head.appendChild(el('span', 'chip chip--outline', global.Forms.catLabel(item.category)));
        if (item.dueDate && U.isValidDateKey(item.dueDate)) {
          var n = U.diffDays(U.today(), item.dueDate);
          head.appendChild(el('span', 'chip ' + (n <= 3 ? 'chip--danger' : 'chip--accent'), n < 0 ? T('hw_overdue') : T('due_in', { n: n })));
        }
        box.appendChild(head);

        var body = el('div');
        body.style.padding = '10px 12px';
        var subs = item.subtasks || [];
        if (!subs.length) {
          var e2 = el('p', '', T('hw_add_subtask'));
          e2.style.fontSize = '12.5px';
          e2.style.color = 'var(--text-faint)';
          body.appendChild(e2);
        }
        subs.forEach(function (st, i) {
          var r = el('div');
          r.style.display = 'flex';
          r.style.alignItems = 'center';
          r.style.gap = '9px';
          r.style.padding = '5px 0';
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.checked = !!st.done;
          cb.addEventListener('change', function () {
            var arr = subs.map(function (x, j) { return j === i ? { id: x.id, text: x.text, done: cb.checked } : x; });
            global.Store.patch('homework', item.id, { subtasks: arr });
            global.App.refresh();
          });
          r.appendChild(cb);
          var tx = el('span', '', st.text);
          tx.style.fontSize = '13.5px';
          if (st.done) tx.style.textDecoration = 'line-through';
          r.appendChild(tx);
          body.appendChild(r);
        });
        var addIn = document.createElement('input');
        addIn.className = 'input';
        addIn.placeholder = T('hw_add_subtask');
        addIn.style.marginTop = '8px';
        addIn.addEventListener('keydown', function (e) {
          if (e.isComposing || e.keyCode === 229) return;
          if (e.key === 'Enter' && addIn.value.trim()) {
            e.preventDefault();
            var arr = subs.concat([{ id: U.uid('st'), text: addIn.value.trim(), done: false }]);
            global.Store.patch('homework', item.id, { subtasks: arr });
            global.App.refresh();
          }
        });
        body.appendChild(addIn);
        box.appendChild(body);
        b.appendChild(box);
      });

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Free periods ---- */
  Tools.register({
    id: 'freetime', group: 'plan', icon: 'clock', accent: '#2b8a3e',
    title: { en: 'Free periods', zh: '空闲节次' },
    desc: { en: 'Where your timetable has gaps', zh: '找出课表里的空档' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('free_periods'), 'clock');
      var b = el('div', 'card__body');
      var s = global.Store.settings();
      var periods = global.Store.all('periods').slice().sort(function (a, x) { return a.index - x.index; });
      var dayCount = s.showWeekends ? 7 : 5;
      var kv = el('div', 'kv');

      var weekStart = U.weekStartKey(U.today(), s.showWeekends ? s.weekStartMonday : true);
      for (var d = 0; d < dayCount; d++) {
        var key = U.addDays(weekStart, d);
        var lessons = global.Store.lessonsFor(key).filter(function (l) { return l.subjectId; });
        var busy = {};
        lessons.forEach(function (l) { if (l.period && l.period.id) busy[l.period.id] = l; });
        var free = periods.filter(function (p) { return !busy[p.id]; });
        var r = el('div', 'kv__row');
        r.style.alignItems = 'flex-start';
        var k = el('span', 'kv__k');
        k.textContent = U.formatDate(key, s.lang, { weekday: 'long' });
        k.style.minWidth = '120px';
        r.appendChild(k);
        var chips = el('div', 'chips');
        chips.style.marginLeft = 'auto';
        chips.style.justifyContent = 'flex-end';
        if (!free.length) chips.appendChild(el('span', 'chip chip--outline', T('none')));
        free.forEach(function (p) {
          chips.appendChild(global.UI.chip(T('period') + ' ' + p.index + (p.start ? SEP(' · ') + p.start : ''), { kind: 'ok' }));
        });
        r.appendChild(chips);
        kv.appendChild(r);
      }
      b.appendChild(kv);

      var today = U.today();
      var now = U.nowTime();
      var freeNow = periods.filter(function (p) {
        return p.start && p.end && p.start <= now && now < p.end &&
          !global.Store.lessonsFor(today).some(function (l) { return l.period && l.period.id === p.id && l.subjectId; });
      });
      var curPeriod = global.Store.currentPeriod();
      var banner = el('div', 'banner' + (freeNow.length ? ' banner--ok' : ''));
      banner.style.marginTop = '12px';
      banner.textContent = freeNow.length
        ? G(T('cal_free') + ' — ' + T('period') + ' ' + freeNow[0].index + ' (' + freeNow[0].start + '–' + freeNow[0].end + ')',
            T('cal_free') + ': ' + T('period') + ' ' + freeNow[0].index + ', ' + freeNow[0].start + '–' + freeNow[0].end)
        : (curPeriod ? T('cal_lesson') + ' — ' + global.Store.subjectName(curPeriod.subjectId) : T('cal_free'));
      b.appendChild(banner);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* FOCUS                                                               */
  /* ================================================================== */
  Tools.register({
    id: 'pomodoro', group: 'focus', icon: 'timer', accent: '#3b82f6',
    title: { en: 'Focus timer', zh: '专注计时' },
    desc: { en: 'Pomodoro with study logging', zh: '番茄钟并记录学习时长' },
    render: function () {
      var s = global.Store.settings();
      var st = ctxStore();
      function ctxStore() {
        if (!global.__pomo) {
          global.__pomo = {
            phase: 'focus', remain: pomoMin(s, 'pomodoroFocus') * 60, running: false, rounds: 0, timer: null,
            subjectId: '', startAt: 0
          };
        }
        return global.__pomo;
      }

      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('pomodoro'), 'timer');
      var h = c.querySelector('.card__head');
      var subjSel = document.createElement('select');
      subjSel.className = 'input';
      subjSel.style.maxWidth = '180px';
      subjSel.appendChild(new Option(T('subject') + ': —', ''));
      global.Store.activeSubjects().forEach(function (x) {
        var o = new Option(global.Store.subjectName(x.id), x.id);
        if (st.subjectId === x.id) o.selected = true;
        subjSel.appendChild(o);
      });
      subjSel.addEventListener('change', function () { st.subjectId = subjSel.value; });
      h.appendChild(subjSel);

      var b = el('div', 'card__body');
      var pomo = el('div', 'pomo');
      var phase = el('div', 'pomo__phase');
      var time = el('div', 'pomo__time');
      var dots = el('div', 'pomo__dots');
      pomo.appendChild(phase);
      pomo.appendChild(time);
      pomo.appendChild(dots);

      var ctrls = el('div', 'hstack');
      var startBtn = el('button', 'btn btn--primary');
      startBtn.type = 'button';
      var resetBtn = el('button', 'btn', T('pomodoro_reset'));
      resetBtn.type = 'button';
      ctrls.appendChild(startBtn);
      ctrls.appendChild(resetBtn);
      pomo.appendChild(ctrls);

      var stat = el('div', 'grid3');
      stat.style.width = '100%';
      stat.style.marginTop = '10px';
      pomo.appendChild(stat);
      b.appendChild(pomo);

      function liveSettings() { return global.Store.settings(); }
      function duration() {
        var ls = liveSettings();
        if (st.phase === 'focus') return pomoMin(ls, 'pomodoroFocus') * 60;
        if (st.phase === 'long') return pomoMin(ls, 'pomodoroLong') * 60;
        return pomoMin(ls, 'pomodoroBreak') * 60;
      }
      if (!st.running && !st.endAt && !st.focusStart) {
        st.remain = duration();
      }

      function render() {
        if (!document.contains(time)) return;
        phase.textContent = st.phase === 'focus' ? T('pomodoro_focus') : st.phase === 'long' ? T('pomodoro_long') : T('pomodoro_break');
        phase.className = 'pomo__phase ' + (st.phase === 'focus' ? 'pomo__phase--focus' : 'pomo__phase--break');
        var m = Math.floor(st.remain / 60), sec = st.remain % 60;
        time.textContent = U.pad(m) + ':' + U.pad(sec);
        startBtn.textContent = st.running ? T('pomodoro_pause') : T('pomodoro_start');
        startBtn.classList.toggle('btn--primary', !st.running);
        dots.innerHTML = '';
        for (var i = 0; i < 4; i++) {
          var d = el('i', i < (st.rounds % 4) ? 'is-in' : '');
          dots.appendChild(d);
        }
        var stats = global.Store.stats();
        stat.innerHTML = '';
        function tile(l, v) {
          var t = el('div', 'tile');
          t.appendChild(el('div', 'tile__label', l));
          t.appendChild(el('div', 'tile__value', v));
          return t;
        }
        stat.appendChild(tile(T('pomodoro_sessions'), String(stats.sessionsToday)));
        stat.appendChild(tile(T('pomodoro_minutes'), String(stats.minutesToday)));
        stat.appendChild(tile(T('focus_total'), U.fmtMinutes(stats.minutesTotal)));
      }

      /* Remaining time comes from the stored end timestamp, not from counting
         interval callbacks: browsers throttle or suspend timers in background
         tabs and on a locked phone, so a tick count runs slow. */
      function syncRemain() {
        if (st.running && st.endAt) st.remain = Math.max(0, Math.ceil((st.endAt - Date.now()) / 1000));
      }

      function tick() {
        syncRemain();
        if (st.remain <= 0) {
          complete();
          return;
        }
        render();
      }
      /* The running interval calls whichever view is current, so coming back
         to this page after navigating away shows the live time. */
      st.onTick = tick;
      if (!st.visBound && typeof document !== 'undefined' && document.addEventListener) {
        st.visBound = true;
        document.addEventListener('visibilitychange', function () {
          if (st.running && st.onTick) st.onTick();
        });
      }

      function complete() {
        clearInterval(st.timer);
        st.timer = null;
        st.running = false;
        st.endAt = 0;
        var ls = liveSettings();
        if (st.phase === 'focus') {
          var mins = pomoMin(ls, 'pomodoroFocus');
          global.Store.add('studySessions', {
            date: st.focusDate || U.today(), subjectId: st.subjectId, minutes: mins,
            start: st.focusStart || U.nowTime(), note: 'pomodoro'
          });
          st.focusStart = '';
          st.focusDate = '';
          st.rounds++;
          st.phase = (st.rounds % 4 === 0) ? 'long' : 'break';
          if (navigator.vibrate) { try { navigator.vibrate([120, 60, 120]); } catch (e) {} }
          global.UI.toast(T('pomodoro_focus') + ' \u2713 ' + mins + ' ' + T('min'), 'ok');
        } else {
          st.phase = 'focus';
          global.UI.toast(T('pomodoro_break') + ' \u2713', 'ok');
        }
        st.remain = duration();
        render();
        if (ls.pomodoroAuto) start();
      }

      function start() {
        if (st.running) return;
        if (st.phase === 'focus' && !st.focusStart) {
          st.focusStart = U.nowTime();   // when the focus session began
          st.focusDate = U.today();
        }
        st.running = true;
        st.endAt = Date.now() + st.remain * 1000;
        st.timer = setInterval(function () { if (st.onTick) st.onTick(); }, 1000);
        render();
      }
      function pause() {
        syncRemain();
        st.running = false;
        st.endAt = 0;
        clearInterval(st.timer);
        st.timer = null;
        render();
      }

      startBtn.addEventListener('click', function () { st.running ? pause() : start(); });
      resetBtn.addEventListener('click', function () {
        pause();
        st.phase = 'focus';
        st.remain = duration();
        st.focusStart = '';
        st.focusDate = '';
        render();
      });

      syncRemain();
      render();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Stopwatch ---- */
  Tools.register({
    id: 'stopwatch', group: 'focus', icon: 'timer', accent: '#5c940d',
    title: { en: 'Stopwatch', zh: '秒表' },
    desc: { en: 'Timed laps and splits', zh: '计时与分段记录' },
    render: function () {
      var st = global.__sw || (global.__sw = { t: 0, running: false, timer: null, laps: [], base: 0 });
      if (st.timer) { clearInterval(st.timer); st.timer = null; }
      if (st.running && st.base) {
        st.t = Date.now() - st.base;
      }
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('stopwatch'), 'timer');
      var b = el('div', 'card__body');
      var pomo = el('div', 'pomo');
      var time = el('div', 'pomo__time');
      pomo.appendChild(time);
      var ctrls = el('div', 'hstack');
      var startBtn = el('button', 'btn btn--primary');
      var lapBtn = el('button', 'btn');
      var resetBtn = el('button', 'btn', T('pomodoro_reset'));
      ctrls.appendChild(startBtn); ctrls.appendChild(lapBtn); ctrls.appendChild(resetBtn);
      pomo.appendChild(ctrls);
      b.appendChild(pomo);
      var lapList = el('div', 'kv');
      b.appendChild(lapList);

      function fmt(ms) {
        var t = Math.floor(ms / 10);
        var cs = t % 100, sec = Math.floor(t / 100) % 60, min = Math.floor(t / 6000);
        return U.pad(min) + ':' + U.pad(sec) + '.' + U.pad(cs);
      }
      function render() {
        if (!document.contains(time)) {
          if (st.timer) { clearInterval(st.timer); st.timer = null; }
          return;
        }
        time.textContent = fmt(st.t);
        startBtn.textContent = st.running ? T('pomodoro_pause') : T('pomodoro_start');
        startBtn.classList.toggle('btn--primary', !st.running);
        lapBtn.textContent = st.running ? 'Lap' : T('pomodoro_reset');
        lapList.innerHTML = '';
        st.laps.forEach(function (l, i) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', '#' + (st.laps.length - i)));
          r.appendChild(el('span', 'kv__v', fmt(l)));
          lapList.appendChild(r);
        });
      }
      function startLoop() {
        if (st.timer) clearInterval(st.timer);
        st.timer = setInterval(function () { st.t = Date.now() - st.base; render(); }, 47);
      }
      startBtn.addEventListener('click', function () {
        if (st.running) {
          if (st.base) st.t = Date.now() - st.base;
          clearInterval(st.timer); st.timer = null; st.running = false; st.base = 0;
        } else {
          st.running = true;
          st.base = Date.now() - st.t;
          startLoop();
        }
        render();
      });
      lapBtn.addEventListener('click', function () {
        if (st.running) { st.laps.unshift(st.t); render(); }
        else { st.t = 0; st.laps = []; render(); }
      });
      resetBtn.addEventListener('click', function () {
        clearInterval(st.timer); st.timer = null;
        st.running = false; st.t = 0; st.laps = []; st.base = 0;
        render();
      });
      setTimeout(function () {
        render();
        if (st.running && st.base && document.contains(time)) startLoop();
      }, 0);
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Study log ---- */
  Tools.register({
    id: 'studylog', group: 'focus', icon: 'chart', accent: '#0b7285',
    title: { en: 'Study log', zh: '学习记录' },
    desc: { en: 'Every focus session, by subject', zh: '按科目统计的学习时长' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('study_log'), 'chart');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = G('+ ' + T('add'), T('gn_add'));
      add.addEventListener('click', function () { addSession(); });
      h.appendChild(add);
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      var sessions = global.Store.all('studySessions');
      var bySubject = {};
      var total = 0;
      sessions.forEach(function (x) {
        bySubject[x.subjectId || '__none__'] = (bySubject[x.subjectId || '__none__'] || 0) + (x.minutes || 0);
        total += x.minutes || 0;
      });

      var tiles = el('div', 'grid3');
      function tile(l, v, m) {
        var t = el('div', 'tile');
        t.appendChild(el('div', 'tile__label', l));
        t.appendChild(el('div', 'tile__value', v));
        if (m) t.appendChild(el('div', 'tile__meta', m));
        return t;
      }
      tiles.appendChild(tile(T('focus_total'), U.fmtMinutes(total),
        U.countOf(sessions.length, T('unit_session_one'), T('unit_session_other'))));
      tiles.appendChild(tile(T('pomodoro_minutes'), String(global.Store.stats().minutesToday), T('today')));
      tiles.appendChild(tile(T('average'), sessions.length ? U.fmtMinutes(total / Math.max(1, U.uniq(sessions.map(function (x) { return x.date; })).length)) : '—', T('day')));
      b.appendChild(tiles);

      if (!sessions.length) b.appendChild(global.UI.empty(T('study_log_empty')));
      else {
        b.appendChild(el('div', 'section-title', T('grades_by_subject')));
        var rows = Object.keys(bySubject).sort(function (a, x) { return bySubject[x] - bySubject[a]; });
        var kv = el('div', 'kv');
        rows.forEach(function (sid) {
          var r = el('div', 'kv__row');
          var dot = el('span', 'task__dot');
          dot.style.background = sid === '__none__' ? 'var(--text-faint)' : global.Store.subjectColor(sid);
          r.appendChild(dot);
          r.appendChild(el('span', '', sid === '__none__' ? T('unassigned') : global.Store.subjectName(sid)));
          var maxMin = bySubject[rows[0]] || 0;
          var bar = global.UI.bar(maxMin > 0 ? (bySubject[sid] / maxMin * 100) : 0);
          bar.style.maxWidth = '160px';
          bar.style.marginLeft = 'auto';
          r.appendChild(bar);
          r.appendChild(el('span', 'kv__v', U.fmtMinutes(bySubject[sid])));
          kv.appendChild(r);
        });
        b.appendChild(kv);
      }

      var recent = sessions.slice().sort(function (a, x) { return (x.date || '') < (a.date || '') ? -1 : 1; }).slice(0, 15);
      if (recent.length) {
        b.appendChild(el('div', 'section-title', T('fin_recent')));
        var rk = el('div', 'kv');
        recent.forEach(function (x) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', U.formatDateShort(x.date, global.Store.settings().lang)));
          r.appendChild(el('span', '', x.subjectId ? global.Store.subjectName(x.subjectId) : T('unassigned')));
          r.appendChild(el('span', 'kv__v', U.fmtMinutes(x.minutes)));
          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.appendChild(global.UI.icon('trash', 14));
          del.addEventListener('click', function () { global.Store.remove('studySessions', x.id); global.App.refresh(); });
          r.appendChild(del);
          rk.appendChild(r);
        });
        b.appendChild(rk);
      }

      function addSession() {
        var form = el('div', 'formgrid');
        var subjects = global.Store.activeSubjects();
        var fS = global.UI.field({
          label: T('subject'), name: 'subjectId', type: 'select',
          options: [{ value: '', label: G('— ' + T('unassigned') + ' —', T('gn_none')) }].concat(
            subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
        });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: U.today() });
        var fM = global.UI.field({ label: T('hw_est') + ' (' + T('min') + ')', name: 'minutes', type: 'number', value: 45, min: 1 });
        var fN = global.UI.field({ label: T('note'), name: 'note', wide: true });
        form.appendChild(fS); form.appendChild(global.UI.row([fD, fM])); form.appendChild(fN);
        global.UI.dialog({
          title: T('study_log'), body: form, size: 'sm',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              global.Store.add('studySessions', {
                subjectId: v.subjectId, date: v.date || U.today(),
                minutes: wholeMinutes(v.minutes, 30, 1440), note: v.note, start: U.nowTime()
              });
              global.App.refresh();
              return true;
            }
          }]
        });
      }

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Habits ---- */
  Tools.register({
    id: 'habit', group: 'focus', icon: 'star', accent: '#9c36b5',
    title: { en: 'Habit tracker', zh: '习惯打卡' },
    desc: { en: 'Daily habits and streaks', zh: '每日打卡与连续天数' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('habit') , 'star');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = G('+ ' + T('add'), T('gn_add'));
      add.addEventListener('click', function () {
        var form = el('div', 'formgrid');
        var f = global.UI.field({ label: T('name'), name: 'name', autofocus: true, wide: true });
        form.appendChild(f);
        global.UI.dialog({
          title: T('habit'), body: form, size: 'sm',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              var name = String(v.name || '').trim();
              if (!name) return false;
              global.Store.add('habits', { name: name, days: {}, color: U.colorFor(name) });
              global.App.refresh();
              return true;
            }
          }]
        });
      });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var habits = global.Store.all('habits');
      if (!habits.length) {
        b.appendChild(global.UI.empty(T('empty'), T('add'), function () { add.click(); }));
      }
      var today = U.today();
      habits.forEach(function (hb) {
        var days = hb.days || {};
        var box = el('div');
        box.style.marginBottom = '16px';
        var top = el('div', 'hstack');
        var nm = el('div');
        nm.style.fontWeight = '650';
        nm.style.flex = '1 1 auto';
        nm.textContent = hb.name;
        top.appendChild(nm);
        var streak = 0;
        for (var i = 0; i < 400; i++) {
          if (days[U.addDays(today, -i)]) streak++;
          else if (i > 0) break;
        }
        top.appendChild(el('span', 'chip chip--accent', T('streak_days', { n: streak })));
        var del = el('button', 'iconbtn');
        del.type = 'button';
        del.appendChild(global.UI.icon('trash', 14));
        del.addEventListener('click', function () {
          global.UI.confirm({ message: T('delete') + '?', danger: true }).then(function (ok) {
            if (!ok) return;
            global.Store.remove('habits', hb.id);
            global.App.refresh();
          });
        });
        top.appendChild(del);
        box.appendChild(top);

        var strip = el('div');
        strip.style.display = 'flex';
        strip.style.gap = '5px';
        strip.style.marginTop = '9px';
        strip.style.flexWrap = 'wrap';
        for (var j = 27; j >= 0; j--) {
          var key = U.addDays(today, -j);
          var on = !!days[key];
          var cell = el('button', 'habit-cell' + (on ? ' is-on' : ''));
          cell.type = 'button';
          cell.style.width = '24px';
          cell.style.height = '24px';
          cell.style.borderRadius = '7px';
          cell.style.cursor = 'pointer';
          cell.style.display = 'grid';
          cell.style.placeItems = 'center';
          cell.style.fontSize = '9px';
          cell.style.fontWeight = '700';
          cell.style.background = on ? (hb.color || 'var(--accent)') : 'var(--surface-3)';
          cell.style.color = on ? '#fff' : 'var(--text-faint)';
          cell.textContent = String(U.fromKey(key).getDate());
          cell.title = U.formatDateLong(key, global.Store.settings().lang);
          (function (k) {
            cell.addEventListener('click', function () {
              var d2 = Object.assign({}, days);
              if (d2[k]) delete d2[k]; else d2[k] = true;
              global.Store.patch('habits', hb.id, { days: d2 });
              global.App.refresh();
            });
          })(key);
          strip.appendChild(cell);
        }
        box.appendChild(strip);
        b.appendChild(box);
      });
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Sleep / bedtime ---- */
  Tools.register({
    id: 'sleep', group: 'focus', icon: 'moon', accent: '#4c6ef5',
    title: { en: 'Bedtime calculator', zh: '睡眠计算' },
    desc: { en: 'When to sleep for a full cycle count', zh: '按睡眠周期推算就寝时间' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = global.Views.card(T('sleep'), 'moon');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var mode = 'wake';
      var seg = el('div', 'segmented');
      [['wake', global.I18N.getLang() === 'zh' ? '我要几点起床' : 'I need to wake at'],
        ['sleep', global.I18N.getLang() === 'zh' ? '我准备几点睡' : 'I will go to bed at']].forEach(function (m, i) {
        var btn = el('button', null, m[1]);
        btn.type = 'button';
        if (i === 0) btn.classList.add('is-active');
        btn.addEventListener('click', function () {
          mode = m[0];
          Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('is-active'); });
          btn.classList.add('is-active');
          run();
        });
        seg.appendChild(btn);
      });
      b.appendChild(seg);

      var row = el('div', 'hstack');
      var timeIn = document.createElement('input');
      timeIn.type = 'time';
      timeIn.className = 'input';
      timeIn.style.maxWidth = '150px';
      timeIn.value = '06:45';
      timeIn.addEventListener('change', run);
      row.appendChild(timeIn);
      b.appendChild(row);

      var out = el('div', 'kv');
      b.appendChild(out);

      function run() {
        var base = U.timeToMinutes(timeIn.value || '06:45');
        out.innerHTML = '';
        var cycle = 90, fall = 14;
        var label = el('div', 'section-title', global.I18N.getLang() === 'zh'
          ? (mode === 'wake' ? '建议就寝时间' : '建议起床时间')
          : (mode === 'wake' ? 'Best times to fall asleep' : 'Best times to wake up'));
        out.appendChild(label);
        for (var n = 6; n >= 4; n--) {
          var total = n * cycle + fall;
          var t = mode === 'wake' ? base - total : base + total;
          t = ((t % 1440) + 1440) % 1440;
          var r = el('div', 'kv__row');
          var v = el('span', 'kv__v');
          v.style.fontSize = '17px';
          v.style.fontFamily = 'var(--font-display)';
          v.style.marginLeft = '0';
          v.textContent = U.minutesToTime(t);
          r.appendChild(v);
          r.appendChild(el('span', '', U.countOf(n, T('unit_cycle_one'), T('unit_cycle_other')) + SEP(' · ') + (n * 1.5) + ' h'));
          out.appendChild(r);
        }
        var note = el('p', '', global.I18N.getLang() === 'zh'
          ? '按每周期 90 分钟、入睡约 14 分钟计算，在周期结束时醒来会更清醒。'
          : 'Based on 90-minute cycles plus ~14 minutes to fall asleep — waking at a cycle end feels lighter.');
        note.style.fontSize = '12.5px';
        note.style.color = 'var(--text-faint)';
        note.style.marginTop = '8px';
        out.appendChild(note);
      }
      run();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  global.Tools = Tools;
})(window);


/* === js/tools-math.js === */
/* S-Planner — Maths tools (fx-999 class) */
(function (global) {
  'use strict';
  /* SEP(a): a separator built in JS; a comma in the GNOME skin. */
  var SEP = function (a) { return global.I18N.sep(a); };

  var Tools = global.Tools;
  var SC = global.SCICALC;
  var U = global.U;
  var T = function (k, v) { return global.I18N.t(k, v); };
  var ZH = function () { return global.I18N.getLang() === 'zh'; };
  var el = Tools.el;

  function card(title, icon) { return global.Views.card(title, icon); }

  function numInput(opts) {
    var f = global.UI.field(opts);
    return f;
  }

  /* ================================================================== */
  /* Scientific calculator                                               */
  /* ================================================================== */
  var CALC_STATE = {
    expr: '',
    result: '',
    error: '',
    shift: false,
    alpha: false,
    ans: 0,
    M: 0,
    history: [],
    dp: null,
    fraction: false,
    mode: 'normal'
  };

  var KEYPAD = [
    [
      { id: 'shift', label: 'SHIFT', cls: 'ckey--shift', action: 'shift' },
      { id: 'alpha', label: 'ALPHA', cls: 'ckey--alpha', action: 'alpha' },
      { id: 'mode', label: 'MODE', cls: 'ckey--mode', action: 'mode' },
      { id: 'ac', label: 'AC', cls: 'ckey--ac', action: 'ac' },
      { id: 'del', label: 'DEL', cls: 'ckey--del', action: 'del' },
      { id: 'sd', label: 'S\u21D4D', cls: 'ckey--fn', action: 'sd' }
    ],
    [
      { label: 'x\u00B2', shift: 'x\u00B3', alpha: 'x', ins: '\u00B2', shiftIns: '\u00B3', alphaIns: 'x' },
      { label: 'x\u02B8', shift: '\u02B8\u221Ax', ins: '^', shiftIns: '^(1/' },
      { label: '\u221A', shift: '\u221B', ins: '\u221A', shiftIns: '\u221B' },
      { label: 'log', shift: '10\u02E3', ins: 'log(', shiftIns: '10^(' },
      { label: 'ln', shift: 'e\u02E3', ins: 'ln(', shiftIns: 'exp(' },
      { label: '1/x', ins: '^(-1)' }
    ],
    [
      { label: 'sin', shift: 'sin\u207B\u00B9', ins: 'sin(', shiftIns: 'asin(' },
      { label: 'cos', shift: 'cos\u207B\u00B9', ins: 'cos(', shiftIns: 'acos(' },
      { label: 'tan', shift: 'tan\u207B\u00B9', ins: 'tan(', shiftIns: 'atan(' },
      { label: 'sinh', shift: 'sinh\u207B\u00B9', ins: 'sinh(', shiftIns: 'asinh(' },
      { label: 'cosh', ins: 'cosh(' },
      { label: 'tanh', ins: 'tanh(' }
    ],
    [
      { label: '\u03C0', shift: 'e', ins: '\u03C0', shiftIns: 'e' },
      { label: '\u222B', shift: '\u03A3', ins: '\u222B(', shiftIns: '\u03A3(' },
      { label: 'abs', ins: 'abs(' },
      { label: 'nCr', shift: 'nPr', ins: 'nCr(', shiftIns: 'nPr(' },
      { label: '!', ins: '!' },
      { label: '%', ins: '%' }
    ],
    [
      { label: '(', ins: '(' },
      { label: ')', ins: ')' },
      { label: ',', ins: ',' },
      { label: 'M+', action: 'mplus' },
      { label: 'STO', action: 'sto' },
      { label: 'RCL', action: 'rcl' }
    ],
    [
      { label: '7', cls: 'ckey--num', ins: '7' },
      { label: '8', cls: 'ckey--num', ins: '8' },
      { label: '9', cls: 'ckey--num', ins: '9' },
      { label: '\u00F7', cls: 'ckey--op', ins: '/' },
      { label: 'Ans', ins: 'Ans' },
      { label: 'M', ins: 'M' }
    ],
    [
      { label: '4', cls: 'ckey--num', ins: '4' },
      { label: '5', cls: 'ckey--num', ins: '5' },
      { label: '6', cls: 'ckey--num', ins: '6' },
      { label: '\u00D7', cls: 'ckey--op', ins: '*' },
      { label: 'gcd', ins: 'gcd(' },
      { label: 'lcm', ins: 'lcm(' }
    ],
    [
      { label: '1', cls: 'ckey--num', ins: '1' },
      { label: '2', cls: 'ckey--num', ins: '2' },
      { label: '3', cls: 'ckey--num', ins: '3' },
      { label: '\u2212', cls: 'ckey--op', ins: '-' },
      { label: 'mod', ins: 'mod(' },
      { label: 'round', ins: 'round(' }
    ],
    [
      { label: '0', cls: 'ckey--num', ins: '0' },
      { label: '.', cls: 'ckey--num', ins: '.' },
      { label: '\u00D710\u02E3', ins: '\u00D710^' },
      { label: '+', cls: 'ckey--op', ins: '+' },
      { label: '(-)', ins: '-' },
      { label: '=', cls: 'ckey--eq', action: 'eq' }
    ]
  ];

  Tools.register({
    id: 'calc', group: 'math', icon: 'calc', accent: '#3b82f6',
    title: { en: 'Scientific calculator', zh: '科学计算器' },
    desc: { en: 'fx-999 class: Σ, ∫, fractions, memory', zh: 'fx-999 级：求和、积分、分数、存储器' },
    render: function () {
      var st = CALC_STATE;
      st.mode = 'normal';
      var frag = document.createDocumentFragment();
      var wrap = el('div', 'calcwrap');

      /* ---- the calculator ---- */
      var calc = el('div', 'calc');
      var screen = el('div', 'calc__screen');
      /* A non-focusable display left keyboard events targeted at <body>, so
         global number shortcuts could navigate away mid-calculation. */
      screen.tabIndex = 0;
      screen.setAttribute('role', 'textbox');
      screen.setAttribute('aria-label', ZH() ? '计算器表达式输入' : 'Calculator expression input');
      screen.addEventListener('pointerdown', function () { screen.focus(); });
      var status = el('div', 'calc__status');
      var exprLine = el('div', 'calc__expr');
      var resultLine = el('div', 'calc__result');
      var subLine = el('div', 'calc__sub');
      screen.appendChild(status);
      screen.appendChild(exprLine);
      screen.appendChild(resultLine);
      screen.appendChild(subLine);
      calc.appendChild(screen);

      var keys = el('div', 'calc__keys');
      calc.appendChild(keys);
      wrap.appendChild(calc);

      /* ---- side panel ---- */
      var side = el('div', 'stack');
      var modeCard = card(T('calc_modes'), 'calc');
      var mb = el('div', 'card__body');
      var modeGrid = el('div', 'calctools');
      var MODES = [
        ['normal', T('calc_sci'), 'calc'],
        ['solver', T('calc_quad'), 'target'],
        ['ftable', T('calc_table'), 'chart'],
        ['basen', T('calc_base'), 'grid'],
        ['complex', T('calc_complex'), 'calc'],
        ['stats', T('stats'), 'chart'],
        ['units', T('units'), 'grid'],
        ['percent', T('calc_percent'), 'chart']
      ];
      MODES.forEach(function (m) {
        var b = el('button', 'calctool' + (st.mode === m[0] ? ' is-active' : ''));
        b.type = 'button';
        b.appendChild(el('div', 'calctool__name', m[1]));
        b.addEventListener('click', function () {
          st.mode = m[0];
          if (m[0] === 'normal') { global.App.refresh(); return; }
          var target = m[0] === 'solver' ? 'solver' : m[0] === 'ftable' ? 'ftable' : m[0] === 'basen' ? 'basen'
            : m[0] === 'complex' ? 'complex' : m[0] === 'stats' ? 'stats' : m[0] === 'units' ? 'units' : 'percent';
          global.App.go('tool', target);
        });
        modeGrid.appendChild(b);
      });
      mb.appendChild(modeGrid);
      modeCard.appendChild(mb);
      side.appendChild(modeCard);

      var histCard = card(T('calc_history'), 'clock');
      var hh = histCard.querySelector('.card__head');
      var clr = el('button', 'btn btn--sm btn--ghost', T('clear'));
      clr.type = 'button';
      clr.addEventListener('click', function () { st.history = []; render(); });
      hh.appendChild(clr);
      var hb = el('div', 'card__body card__body--flush calchist');
      histCard.appendChild(hb);
      side.appendChild(histCard);
      wrap.appendChild(side);

      /* ---- rendering ---- */
      function renderStatus() {
        status.innerHTML = '';
        function tag(txt, on) {
          var s = el('span', on ? 'on' : '', txt);
          status.appendChild(s);
        }
        if (st.shift) tag('SHIFT', true);
        if (st.alpha) tag('ALPHA', true);
        tag(SC.angleMode);
        if (st.dp !== null) tag('FIX ' + st.dp);
        tag('M:' + SC.format(st.M));
      }

      function renderKeys() {
        keys.innerHTML = '';
        KEYPAD.forEach(function (row) {
          row.forEach(function (k) {
            var b = el('button', 'ckey ' + (k.cls || 'ckey--fn'));
            b.type = 'button';
            var primary = (st.shift && k.shift) ? k.shift : (st.alpha && k.alpha) ? k.alpha : k.label;
            b.appendChild(document.createTextNode(primary));
            if (k.shift && !st.shift && !st.alpha) {
              var sm = el('small', '', k.shift);
              b.appendChild(sm);
            } else if (k.alpha && !st.shift && !st.alpha) {
              var am = el('small', '', k.alpha);
              b.appendChild(am);
            }
            if ((st.shift && k.shift) || (st.alpha && k.alpha)) b.classList.add('is-armed');
            b.addEventListener('click', function () { press(k); });
            keys.appendChild(b);
          });
        });
      }

      function render() {
        renderStatus();
        renderKeys();
        exprLine.textContent = st.expr || '';
        exprLine.scrollTop = exprLine.scrollHeight;
        if (st.error) {
          resultLine.textContent = st.error;
          resultLine.classList.add('is-error');
          subLine.textContent = '';
        } else {
          resultLine.classList.remove('is-error');
          resultLine.textContent = st.result === '' ? '0' : st.result;
          subLine.textContent = st.sub || '';
        }
        hb.innerHTML = '';
        if (!st.history.length) {
          var e = el('div');
          e.style.padding = '14px';
          e.style.color = 'var(--text-faint)';
          e.style.fontSize = '13px';
          e.textContent = T('empty');
          hb.appendChild(e);
        }
        st.history.slice(0, 40).forEach(function (h) {
          var it = el('div', 'calchist__item');
          it.appendChild(el('div', 'calchist__expr', h.expr));
          it.appendChild(el('div', 'calchist__val', h.value));
          it.addEventListener('click', function () {
            st.expr = h.expr;
            st.error = '';
            st.result = h.value;
            render();
          });
          hb.appendChild(it);
        });
      }

      /* ---- live preview ---- */
      function preview() {
        st.error = '';
        if (!st.expr.trim()) { st.result = ''; st.sub = ''; return; }
        var r = SC.tryEvaluate(st.expr, { Ans: st.ans, M: st.M });
        if (r.ok) {
          st.result = SC.format(r.value, { dp: st.dp });
          var parts = [];
          if (!st.fraction) {
            var fr = SC.toFraction(r.value);
            if (fr && fr.d !== 1 && Math.abs(fr.n / fr.d - r.value) < 1e-9) parts.push(fr.n + '/' + fr.d);
            var sf = SC.surdForm(r.value);
            var ss = sf ? SC.surdString(sf) : null;
            if (ss && ss !== String(r.value)) parts.push(ss);
          }
          st.sub = parts.join(SEP('  ·  '));
        } else {
          st.result = '';
          st.sub = '';
        }
      }

      function press(k) {
        var shifted = st.shift;
        if (k.action === 'shift') { st.shift = !st.shift; st.alpha = false; render(); return; }
        if (k.action === 'alpha') { st.alpha = !st.alpha; st.shift = false; render(); return; }
        if (k.action === 'mode') { cycleMode(); render(); return; }
        if (k.action === 'ac') { st.expr = ''; st.result = ''; st.error = ''; st.sub = ''; render(); return; }
        if (k.action === 'del') { st.expr = st.expr.slice(0, -1); preview(); render(); return; }
        if (k.action === 'sd') { toggleSD(); return; }
        if (k.action === 'eq') { evaluate(); return; }
        if (k.action === 'mplus') {
          var cur = SC.tryEvaluate(st.expr || '0', { Ans: st.ans, M: st.M });
          if (cur.ok) { st.M += cur.value; global.UI.toast('M = ' + SC.format(st.M), 'ok'); }
          st.shift = false;
          render();
          return;
        }
        if (k.action === 'sto') {
          var v = SC.tryEvaluate(st.expr || 'Ans', { Ans: st.ans, M: st.M });
          if (v.ok) { st.M = v.value; global.UI.toast('M \u2190 ' + SC.format(v.value), 'ok'); }
          st.shift = false;
          render();
          return;
        }
        if (k.action === 'rcl') { st.expr += 'M'; preview(); render(); return; }

        var alphaOn = st.alpha;
        var ins = shifted && k.shiftIns ? k.shiftIns : (alphaOn && k.alphaIns ? k.alphaIns : k.ins);
        if (ins) st.expr += ins;
        st.shift = false;
        st.alpha = false;
        preview();
        render();
      }

      function cycleMode() {
        var order = ['DEG', 'RAD', 'GRA'];
        SC.angleMode = order[(order.indexOf(SC.angleMode) + 1) % 3];
        preview();
      }

      function toggleSD() {
        if (!st.expr.trim()) {
          st.dp = st.dp === null ? 3 : st.dp === 3 ? 5 : st.dp === 5 ? 9 : null;
          render();
          return;
        }
        var r = SC.tryEvaluate(st.expr, { Ans: st.ans, M: st.M });
        if (!r.ok) return;
        /* The decimal shown after S\u21D4D is rounded to 9 places; keep the exact
           value so pressing S\u21D4D again still finds the fraction / \u03C0 / \u221A form. */
        var val = (st.sdExpr && st.expr === st.sdExpr) ? st.sdValue : r.value;
        function toDecimal() {
          st.expr = SC.format(val);
          st.sdExpr = st.expr;
          st.sdValue = val;
          st.fraction = false;
        }
        /* Whether the exact form is on screen is read from the expression itself,
           not from a flag that AC and typing leave stale. */
        var fr = SC.toFraction(val);
        if (fr && fr.d !== 1) {
          var fs = fr.n + '/' + fr.d;
          if (st.expr.replace(/\s/g, '') !== fs) {
            st.expr = fs;
            st.fraction = true;
          } else {
            toDecimal();
          }
        } else {
          var sf = SC.surdForm(val);
          var ss = sf ? SC.surdString(sf) : null;
          if (ss && st.expr.replace(/\s/g, '') === ss) {
            toDecimal();   // showing the \u03C0 / \u221A form: back to the decimal
          } else if (ss) {
            st.expr = ss;
            st.fraction = true;
          } else {
            st.fraction = false;
            global.UI.toast(T('calc_deg_conv') + ' \u2014 ' + SC.format(val), 'ok');
          }
        }
        preview();
        render();
      }

      function evaluate() {
        if (!st.expr.trim()) return;
        var r = SC.tryEvaluate(st.expr, { Ans: st.ans, M: st.M });
        if (!r.ok) {
          st.error = r.error === 'Math ERROR' ? T('calc_error') : T('calc_syntax');
          st.result = '';
          render();
          return;
        }
        st.error = '';
        var shown = SC.format(r.value, { dp: st.dp });
        st.history.unshift({ expr: st.expr, value: shown, raw: r.value });
        st.history = st.history.slice(0, 60);
        st.ans = r.value;
        st.result = shown;
        st.expr = '';
        st.sub = '';
        render();
      }

      /* keyboard support on desktop */
      if (global.__calcKeyHandler) {
        document.removeEventListener('keydown', global.__calcKeyHandler);
        global.__calcKeyHandler = null;
      }
      function onKey(e) {
        if (!document.body.contains(calc)) {
          document.removeEventListener('keydown', onKey);
          if (global.__calcKeyHandler === onKey) global.__calcKeyHandler = null;
          return;
        }
        if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
        if (e.key === 'Enter') { e.preventDefault(); evaluate(); return; }
        if (e.key === 'Backspace') { e.preventDefault(); st.expr = st.expr.slice(0, -1); preview(); render(); return; }
        if (e.key === 'Escape') { st.expr = ''; preview(); render(); return; }
        if (/^[0-9+\-*/().,%^!xX]$/.test(e.key)) {
          e.preventDefault();
          st.expr += e.key === '×' ? '*' : e.key === '÷' ? '/' : e.key;
          preview();
          render();
        }
      }
      global.__calcKeyHandler = onKey;
      document.addEventListener('keydown', onKey);

      preview();
      render();
      frag.appendChild(wrap);
      return frag;
    }
  });

  /* ================================================================== */
  /* Equation solver                                                     */
  /* ================================================================== */
  Tools.register({
    id: 'solver', group: 'math', icon: 'target', accent: '#8b5cf6',
    title: { en: 'Equation solver', zh: '方程求解' },
    desc: { en: 'Quadratic, cubic and simultaneous', zh: '二次、三次与联立方程' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__solver || (global.__solver = { kind: 'quad', a: 1, b: -5, c: 6, d: 0, size: 2, A: [[2, 1], [1, -1]], B: [5, 1] });

      var c = card(T('solver'), 'target');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      var seg = el('div', 'segmented');
      [['quad', T('calc_quad')], ['cubic', global.I18N.getLang() === 'zh' ? '三次方程' : 'Cubic'], ['simul', T('calc_simul')]].forEach(function (m) {
        var btn = el('button', null, m[1]);
        btn.type = 'button';
        if (st.kind === m[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () { st.kind = m[0]; global.App.refresh(); });
        seg.appendChild(btn);
      });
      b.appendChild(seg);

      var out = el('div', 'kv');
      var inputs = el('div', 'formgrid');

      function numField(label, key, value) {
        var f = global.UI.field({ label: label, type: 'number', step: 'any', value: value });
        f._input.addEventListener('input', function () {
          st[key] = Number(f._input.value);
          solve();
        });
        return f;
      }

      if (st.kind === 'quad' || st.kind === 'cubic') {
        /* NB: must not be called `row` — the helper function row(k,v) below is
           hoisted into this same scope and would be clobbered. */
        var coeffRow = el('div', 'frow frow--3');
        coeffRow.appendChild(numField('a', 'a', st.a));
        coeffRow.appendChild(numField('b', 'b', st.b));
        coeffRow.appendChild(numField('c', 'c', st.c));
        inputs.appendChild(coeffRow);
        if (st.kind === 'cubic') inputs.appendChild(global.UI.row([numField('d', 'd', st.d)]));
      } else {
        var sizeSeg = el('div', 'segmented');
        sizeSeg.style.maxWidth = '200px';
        [2, 3].forEach(function (n) {
          var btn = el('button', null, n + ' \u00D7 ' + n);
          btn.type = 'button';
          if (st.size === n) btn.classList.add('is-active');
          btn.addEventListener('click', function () { st.size = n; ensureMatrix(); global.App.refresh(); });
          sizeSeg.appendChild(btn);
        });
        inputs.appendChild(sizeSeg);
        ensureMatrix();
        for (var i = 0; i < st.size; i++) {
          var r = el('div', 'hstack simul-row');
          for (var j = 0; j < st.size; j++) {
            (function (ii, jj) {
              var term = el('span', 'simul-term');
              var inp = document.createElement('input');
              inp.type = 'number';
              inp.className = 'input';
              inp.step = 'any';
              inp.value = st.A[ii][jj];
              inp.addEventListener('input', function () {
                var nv = Number(inp.value);
                st.A[ii][jj] = inp.value === '' || !isFinite(nv) ? 0 : nv;
                solve();
              });
              term.appendChild(inp);
              var xl = el('span', 'simul-var', 'x' + (jj + 1) + (jj < st.size - 1 ? ' +' : ''));
              term.appendChild(xl);
              r.appendChild(term);
            })(i, j);
          }
          var rhs = el('span', 'simul-term simul-rhs');
          var eq = el('span', 'simul-var', '=');
          rhs.appendChild(eq);
          (function (ii) {
            var inp = document.createElement('input');
            inp.type = 'number';
            inp.className = 'input';
            inp.step = 'any';
            inp.value = st.B[ii];
            inp.addEventListener('input', function () {
              var nv = Number(inp.value);
              st.B[ii] = inp.value === '' || !isFinite(nv) ? 0 : nv;
              solve();
            });
            rhs.appendChild(inp);
          })(i);
          r.appendChild(rhs);
          inputs.appendChild(r);
        }
      }

      function ensureMatrix() {
        if (!st.A || st.A.length !== st.size) {
          st.A = [];
          st.B = [];
          for (var i = 0; i < st.size; i++) {
            st.A.push([]);
            for (var j = 0; j < st.size; j++) st.A[i].push(i === j ? 1 : 0);
            st.B.push(0);
          }
        }
      }

      function row(k, v) {
        var r = el('div', 'solverrow');
        r.appendChild(el('span', '', k));
        r.appendChild(el('b', '', v));
        out.appendChild(r);
      }

      function solve() {
        out.innerHTML = '';
        if (st.kind === 'quad') {
          var res = SC.solveQuadratic(st.a, st.b, st.c);
          if (res.disc !== null) row(T('calc_disc'), SC.format(res.disc, { dp: 4 }));
          if (res.type === 'none') row(T('calc_roots'), '\u2014');
          else if (res.type === 'complex') {
            var strs = SC.quadraticRootsString(res);
            row(T('calc_x1'), strs[0]);
            row(T('calc_x2'), strs[1]);
          } else if (res.type === 'linear') {
            row('x', SC.format(res.roots[0], { dp: 6 }));
          } else if (res.type === 'double') {
            row(T('calc_x1'), SC.format(res.roots[0], { dp: 6 }) + (ZH() ? ' (重根)' : ' (double)'));
          } else {
            row(T('calc_x1'), SC.format(res.roots[0], { dp: 6 }));
            row(T('calc_x2'), SC.format(res.roots[1], { dp: 6 }));
          }
          if (res.vertex) {
            row(T('calc_vertex'), '(' + SC.format(res.vertex.x, { dp: 4 }) + ', ' + SC.format(res.vertex.y, { dp: 4 }) + ')');
          }
        } else if (st.kind === 'cubic') {
          var r2 = SC.solveCubic(st.a, st.b, st.c, st.d);
          r2.roots.forEach(function (x, i) { row('x' + (i + 1), SC.format(x, { dp: 6 })); });
          (r2.complex || []).forEach(function (cx, i) {
            row(T('calc_complex') + ' ' + (i + 1), SC.cx.fmt(cx));
          });
          if (!r2.roots.length && !(r2.complex || []).length) row(T('calc_roots'), '\u2014');
        } else {
          ensureMatrix();
          var lin = SC.solveLinear(st.A, st.B);
          if (lin.singular) row(T('calc_roots'), ZH() ? '无唯一解（系数矩阵奇异）' : 'No unique solution (singular matrix)');
          else lin.solution.forEach(function (x, i) {
            row('x' + (i + 1), SC.format(x, { dp: 6 }));
          });
        }
      }

      b.appendChild(inputs);
      b.appendChild(out);
      solve();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Function table                                                      */
  /* ================================================================== */
  Tools.register({
    id: 'ftable', group: 'math', icon: 'chart', accent: '#0f9d8f',
    title: { en: 'Function table', zh: '函数数表' },
    desc: { en: 'Generate f(x) across a range', zh: '生成 f(x) 在区间上的取值' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__ftable || (global.__ftable = { expr: 'x\u00B2', start: -3, end: 3, step: 1 });

      var c = card(T('calc_table'), 'chart');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';
      var hint = el('p', '', T('calc_table_hint'));
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      b.appendChild(hint);

      var form = el('div', 'formgrid');
      var fExpr = global.UI.field({ label: 'f(x) =', value: st.expr, wide: true });
      var fStart = global.UI.field({ label: T('calc_start'), type: 'number', step: 'any', value: st.start });
      var fEnd = global.UI.field({ label: T('calc_end'), type: 'number', step: 'any', value: st.end });
      var fStep = global.UI.field({ label: T('calc_step'), type: 'number', step: 'any', value: st.step });
      form.appendChild(fExpr);
      form.appendChild(global.UI.row([fStart, fEnd, fStep], 'frow--3'));

      var out = el('div', 'ttwrap');
      form.appendChild(out);
      b.appendChild(form);

      function run() {
        st.expr = fExpr._input.value;
        var s0 = fStart._input.value.trim(), s1 = fEnd._input.value.trim(), s2 = fStep._input.value.trim();
        st.start = s0 === '' ? 0 : Number(s0);
        st.end = s1 === '' ? 0 : Number(s1);
        st.step = s2 === '' ? 1 : Number(s2);
        out.innerHTML = '';
        if (!isFinite(st.start) || !isFinite(st.end) || !isFinite(st.step) || st.step === 0) {
          out.appendChild(global.UI.empty(T('empty')));
          return;
        }
        var table = el('table', 'tt');
        table.style.minWidth = '0';
        var thead = el('thead');
        var hr = el('tr');
        hr.appendChild(el('th', '', 'x'));
        hr.appendChild(el('th', '', 'f(x)'));
        thead.appendChild(hr);
        table.appendChild(thead);
        var tbody = el('tbody');
        var count = 0;
        var span = (st.end - st.start) / st.step;
        var n = span >= -1e-9 ? Math.floor(span + 1e-9) + 1 : 0;
        if (n > 200) n = 200;
        for (var i = 0; i < n; i++) {
          var x = st.start + i * st.step;
          if (Math.abs(x) < 1e-12 * Math.max(1, Math.abs(st.step))) x = 0;
          var r = SC.tryEvaluate(st.expr, { x: x, X: x });
          var tr = el('tr');
          var td1 = el('td');
          td1.style.padding = '6px 12px';
          td1.style.fontFamily = 'var(--mono)';
          td1.textContent = SC.format(x);
          var td2 = el('td');
          td2.style.padding = '6px 12px';
          td2.style.fontFamily = 'var(--mono)';
          td2.style.fontWeight = '600';
          td2.textContent = r.ok ? SC.format(r.value) : '\u2014';
          if (!r.ok) td2.style.color = 'var(--text-faint)';
          tr.appendChild(td1); tr.appendChild(td2);
          tbody.appendChild(tr);
          count++;
        }
        table.appendChild(tbody);
        out.appendChild(table);
        if (!count) out.appendChild(global.UI.empty(T('empty')));
      }

      [fExpr, fStart, fEnd, fStep].forEach(function (f) {
        f._input.addEventListener('input', global.U.debounce(run, 220));
      });
      run();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Base-N                                                              */
  /* ================================================================== */
  Tools.register({
    id: 'basen', group: 'math', icon: 'grid', accent: '#e8590c',
    title: { en: 'Base converter', zh: '进制转换' },
    desc: { en: 'Decimal, hex, binary, octal', zh: '十进制、十六进制、二进制、八进制' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('calc_base'), 'grid');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '12px';

      var value = 255;
      var rows = [['DEC', 10], ['HEX', 16], ['BIN', 2], ['OCT', 8]];
      var inputs = {};

      rows.forEach(function (r) {
        var f = global.UI.field({ label: r[0], value: SC.toBase(value, r[1]) });
        f._input.style.fontFamily = 'var(--mono)';
        f._input.addEventListener('input', function () {
          var raw = String(f._input.value || '').trim();
          if (!raw) {
            rows.forEach(function (r2) { if (r2[1] !== r[1]) inputs[r2[1]].value = ''; });
            bitRow.textContent = '—';
            return;
          }
          try {
            var v = SC.parseBase(raw, r[1]);
            value = v;
            rows.forEach(function (r2) {
              if (r2[1] !== r[1]) inputs[r2[1]].value = SC.toBase(v, r2[1]);
            });
            bitRow.textContent = bits(v);
          } catch (e) {
            bitRow.textContent = T('calc_syntax');
          }
        });
        inputs[r[1]] = f._input;
        b.appendChild(f);
      });

      var bitRow = el('div', 'banner');
      bitRow.style.fontFamily = 'var(--mono)';
      bitRow.style.letterSpacing = '.06em';
      bitRow.style.wordBreak = 'break-all';
      b.appendChild(bitRow);

      function bits(v) {
        var n = Math.trunc(Math.abs(v));
        var s = n.toString(2);
        while (s.length % 4) s = '0' + s;
        var out = '';
        for (var i = 0; i < s.length; i += 4) {
          if (i) out += ' ';
          out += s.slice(i, i + 4);
        }
        return (v < 0 ? '-' : '') + out;
      }
      bitRow.textContent = bits(value);

      var ops = el('div', 'hstack');
      [['AND', function (a, b2) { return a & b2; }], ['OR', function (a, b2) { return a | b2; }],
       ['XOR', function (a, b2) { return a ^ b2; }], ['<<', function (a, b2) { return a << b2; }],
       ['>>', function (a, b2) { return a >> b2; }]].forEach(function (op) {
        ops.appendChild(global.UI.chip(op[0], {
          kind: 'outline',
          onClick: function () {
            global.UI.dialog({
              title: op[0],
              size: 'sm',
              body: (function () {
                var fBase = global.UI.field({
                  label: ZH() ? '输入进制' : 'Base', type: 'select', value: '10',
                  options: [{ value: '10', label: 'DEC' }, { value: '16', label: 'HEX' }, { value: '2', label: 'BIN' }, { value: '8', label: 'OCT' }]
                });
                var f1 = global.UI.field({ label: 'a', value: String(value) });
                var f2 = global.UI.field({ label: 'b', value: '1' });
                var d = el('div', 'formgrid');
                d.appendChild(fBase);
                d.appendChild(global.UI.row([f1, f2]));
                return d;
              })(),
              actions: [{ label: T('cancel') }, {
                label: T('ok'), primary: true, onClick: function (body) {
                  var base = Number(body.querySelector('select').value) || 10;
                  var inps = body.querySelectorAll('input');
                  try {
                    var a = Math.trunc(SC.parseBase(inps[0].value, base));
                    var b2 = Math.trunc(SC.parseBase(inps[1].value, base));
                    value = op[1](a, b2);
                    rows.forEach(function (r) { inputs[r[1]].value = SC.toBase(value, r[1]); });
                    bitRow.textContent = bits(value);
                    return true;
                  } catch (e) {
                    global.UI.toast(T('calc_syntax'), 'error');
                    return false;
                  }
                }
              }]
            });
          }
        }));
      });
      b.appendChild(ops);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Complex numbers                                                     */
  /* ================================================================== */
  Tools.register({
    id: 'complex', group: 'math', icon: 'calc', accent: '#9c36b5',
    title: { en: 'Complex numbers', zh: '复数运算' },
    desc: { en: 'Add, multiply, modulus and argument', zh: '加减乘除、模与辐角' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__cx || (global.__cx = { a: { re: 3, im: 4 }, b: { re: 1, im: -2 }, op: 'mul' });

      var c = card(T('calc_complex'), 'calc');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      function pair(label, key) {
        var f1 = global.UI.field({ label: label + ' real', type: 'number', step: 'any', value: st[key].re });
        var f2 = global.UI.field({ label: label + ' imaginary', type: 'number', step: 'any', value: st[key].im });
        f1._input.addEventListener('input', function () { st[key].re = Number(f1._input.value); run(); });
        f2._input.addEventListener('input', function () { st[key].im = Number(f2._input.value); run(); });
        return global.UI.row([f1, f2]);
      }
      b.appendChild(pair('z\u2081', 'a'));

      var seg = el('div', 'segmented');
      seg.style.maxWidth = '340px';
      [['add', '+'], ['sub', '\u2212'], ['mul', '\u00D7'], ['div', '\u00F7']].forEach(function (o) {
        var btn = el('button', null, o[1]);
        btn.type = 'button';
        if (st.op === o[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () {
          st.op = o[0];
          Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('is-active'); });
          btn.classList.add('is-active');
          run();
        });
        seg.appendChild(btn);
      });
      b.appendChild(seg);
      b.appendChild(pair('z\u2082', 'b'));

      var out = el('div', 'kv');
      b.appendChild(out);

      function row(k, v) {
        var r = el('div', 'solverrow');
        r.appendChild(el('span', '', k));
        r.appendChild(el('b', '', v));
        out.appendChild(r);
      }

      function run() {
        out.innerHTML = '';
        var A = st.a, B = st.b;
        var res;
        if (st.op === 'add') res = SC.cx.add(A, B);
        else if (st.op === 'sub') res = SC.cx.sub(A, B);
        else if (st.op === 'mul') res = SC.cx.mul(A, B);
        else {
          try { res = SC.cx.div(A, B); }
          catch (e) { row(T('calc_error'), '\u2014'); return; }
        }
        var unitSuffix = SC.angleMode === 'RAD' ? ' rad' : SC.angleMode === 'GRA' ? ' grad' : '\u00B0';
        row('z\u2081 ' + ({ add: '+', sub: '\u2212', mul: '\u00D7', div: '\u00F7' }[st.op]) + ' z\u2082', SC.cx.fmt(res));
        row('|z\u2081|', SC.format(SC.cx.abs(A), { dp: 6 }));
        row('arg(z\u2081)', SC.format(SC.fromRad(SC.cx.arg(A)), { dp: 4 }) + unitSuffix);
        row('|z\u2082|', SC.format(SC.cx.abs(B), { dp: 6 }));
        row('arg(z\u2082)', SC.format(SC.fromRad(SC.cx.arg(B)), { dp: 4 }) + unitSuffix);
        row('conj(z\u2081)', SC.cx.fmt({ re: A.re, im: -A.im }));
      }
      run();

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Statistics                                                          */
  /* ================================================================== */
  Tools.register({
    id: 'stats', group: 'math', icon: 'chart', accent: '#0b7285',
    title: { en: 'Statistics', zh: '统计计算' },
    desc: { en: 'Mean, SD, quartiles and regression', zh: '均值、标准差、四分位与回归' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__stats || (global.__stats = { x: '2,4,4,4,5,5,7,9', y: '', twoVar: false });

      var c = card(T('stats'), 'chart');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var fX = global.UI.field({ label: 'x \u2014 comma separated', value: st.x, wide: true });
      b.appendChild(fX);

      var two = el('label', 'switchrow');
      var tx = el('div', 'switchrow__text');
      tx.appendChild(el('div', 'switchrow__title', '2-variable (regression)'));
      two.appendChild(tx);
      var sw = el('button', 'switch' + (st.twoVar ? ' is-on' : ''));
      sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', '2-variable regression');
      sw.setAttribute('aria-checked', st.twoVar ? 'true' : 'false');
      two.appendChild(sw);
      b.appendChild(two);

      var fY = global.UI.field({ label: 'y \u2014 comma separated', value: st.y, wide: true });
      fY.style.display = st.twoVar ? '' : 'none';
      b.appendChild(fY);

      sw.addEventListener('click', function () {
        st.twoVar = !st.twoVar;
        sw.classList.toggle('is-on', st.twoVar);
        sw.setAttribute('aria-checked', st.twoVar ? 'true' : 'false');
        fY.style.display = st.twoVar ? '' : 'none';
        run();
      });

      var out = el('div', 'kv');
      b.appendChild(out);

      function parse(s) {
        return String(s).split(/[,\s;]+/).filter(function (t) { return t.trim() !== ''; })
          .map(Number).filter(function (v) { return !isNaN(v) && isFinite(v); });
      }

      function row(k, v) {
        var r = el('div', 'solverrow');
        r.appendChild(el('span', '', k));
        r.appendChild(el('b', '', v));
        out.appendChild(r);
      }

      function run() {
        st.x = fX._input.value;
        st.y = fY._input.value;
        out.innerHTML = '';
        var xs = parse(st.x), ys = parse(st.y);
        if (st.twoVar && ys.length !== xs.length) {
          var warn = el('div', 'banner banner--warn');
          warn.textContent = ZH()
            ? '2 变量回归需要 x（' + xs.length + ' 个）和 y（' + ys.length + ' 个）数量相同。'
            : '2-variable regression needs the same number of x (' + xs.length + ') and y (' + ys.length + ') values.';
          out.appendChild(warn);
        }
        var r = SC.stat(xs, st.twoVar && ys.length === xs.length ? ys : null);
        if (!r) { out.appendChild(global.UI.empty(T('empty'))); return; }
        row('n', r.n);
        if (r.meanY !== undefined) {
          row('x\u0304', SC.format(r.meanX, { dp: 6 }));
          row('y\u0304', SC.format(r.meanY, { dp: 6 }));
          row('\u03C3x', SC.format(r.sdX, { dp: 6 }));
          row('\u03C3y', SC.format(r.sdY, { dp: 6 }));
          row('r', r.r === null ? '\u2014' : SC.format(r.r, { dp: 6 }));
          row('y = ax + b', r.b === null ? '\u2014' : ('a=' + SC.format(r.b, { dp: 6 }) + ', b=' + SC.format(r.a, { dp: 6 })));
        } else {
          row('\u03A3x', SC.format(r.sum, { dp: 6 }));
          row('\u03A3x\u00B2', SC.format(r.sumSq, { dp: 6 }));
          row('x\u0304', SC.format(r.mean, { dp: 6 }));
          row('\u03C3x', SC.format(r.sd, { dp: 6 }));
          row('sx', SC.format(r.sampleSd, { dp: 6 }));
          row('min', SC.format(r.min));
          row('Q\u2081', SC.format(r.q1, { dp: 4 }));
          row('median', SC.format(r.median, { dp: 4 }));
          row('Q\u2083', SC.format(r.q3, { dp: 4 }));
          row('max', SC.format(r.max));
          row('range', SC.format(r.max - r.min));
        }
      }

      [fX, fY].forEach(function (f) {
        f._input.addEventListener('input', global.U.debounce(run, 250));
      });
      run();

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Unit converter                                                      */
  /* ================================================================== */
  var UNITS = {
    length: { name: { en: 'Length', zh: '长度' }, base: 'm', units: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254, nmi: 1852 } },
    mass: { name: { en: 'Mass', zh: '质量' }, base: 'kg', units: { kg: 1, g: 0.001, mg: 0.000001, t: 1000, lb: 0.45359237, oz: 0.028349523125, st: 6.35029318 } },
    area: { name: { en: 'Area', zh: '面积' }, base: 'm\u00B2', units: { 'm\u00B2': 1, 'km\u00B2': 1e6, 'cm\u00B2': 1e-4, ha: 10000, acre: 4046.8564224, 'ft\u00B2': 0.09290304 } },
    volume: { name: { en: 'Volume', zh: '体积' }, base: 'L', units: { L: 1, mL: 0.001, 'm\u00B3': 1000, 'cm\u00B3': 0.001, gal: 3.785411784, qt: 0.946352946, pt: 0.473176473, cup: 0.2365882365, 'fl oz': 0.0295735295625 } },
    speed: { name: { en: 'Speed', zh: '速度' }, base: 'm/s', units: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, knot: 1852 / 3600, 'ft/s': 0.3048 } },
    time: { name: { en: 'Time', zh: '时间' }, base: 's', units: { s: 1, min: 60, h: 3600, day: 86400, week: 604800 } },
    energy: { name: { en: 'Energy', zh: '能量' }, base: 'J', units: { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, Wh: 3600, kWh: 3.6e6, eV: 1.602176634e-19 } },
    pressure: { name: { en: 'Pressure', zh: '压强' }, base: 'Pa', units: { Pa: 1, kPa: 1000, bar: 100000, atm: 101325, psi: 6894.757293168, mmHg: 133.322387415 } },
    data: { name: { en: 'Data', zh: '数据' }, base: 'B', units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776, bit: 0.125 } },
    angle: { name: { en: 'Angle', zh: '角度' }, base: 'deg', units: { deg: 1, rad: 57.29577951308232, grad: 0.9, turn: 360 } }
  };

  function convertTemp(v, from, to) {
    var c;
    if (from === 'C') c = v;
    else if (from === 'F') c = (v - 32) * 5 / 9;
    else c = v - 273.15;
    if (to === 'C') return c;
    if (to === 'F') return c * 9 / 5 + 32;
    return c + 273.15;
  }

  Tools.register({
    id: 'units', group: 'math', icon: 'grid', accent: '#2b8a3e',
    title: { en: 'Unit converter', zh: '单位换算' },
    desc: { en: 'Length, mass, energy, data and more', zh: '长度、质量、能量、数据等' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__units || (global.__units = { cat: 'length', from: 'm', to: 'km', value: 1 });

      var c = card(T('units'), 'grid');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var catSel = document.createElement('select');
      catSel.className = 'input';
      Object.keys(UNITS).forEach(function (k) {
        var o = new Option(Tools.label(UNITS[k].name), k);
        if (st.cat === k) o.selected = true;
        catSel.appendChild(o);
      });
      var tempOpt = new Option(global.I18N.getLang() === 'zh' ? '温度' : 'Temperature', 'temp');
      if (st.cat === 'temp') tempOpt.selected = true;
      catSel.appendChild(tempOpt);
      catSel.addEventListener('change', function () {
        st.cat = catSel.value;
        var keys = st.cat === 'temp' ? ['C', 'F', 'K'] : Object.keys(UNITS[st.cat].units);
        st.from = keys[0];
        st.to = keys[1] || keys[0];
        global.App.refresh();
      });
      b.appendChild(catSel);

      var keys = st.cat === 'temp' ? ['C', 'F', 'K'] : Object.keys(UNITS[st.cat].units);
      var row = el('div', 'frow frow--3');
      var vField = global.UI.field({ label: 'Value', type: 'number', step: 'any', value: st.value });
      var fSel = global.UI.field({ label: 'From', type: 'select', value: st.from, options: keys.map(function (k) { return { value: k, label: k }; }) });
      var tSel = global.UI.field({ label: 'To', type: 'select', value: st.to, options: keys.map(function (k) { return { value: k, label: k }; }) });
      row.appendChild(vField); row.appendChild(fSel); row.appendChild(tSel);
      b.appendChild(row);

      var out = el('div', 'tile tile--accent');
      var ov = el('div', 'tile__value');
      out.appendChild(el('div', 'tile__label', T('calc_result')));
      out.appendChild(ov);
      b.appendChild(out);

      var all = el('div', 'kv');
      b.appendChild(all);

      function run() {
        st.value = Number(vField._input.value) || 0;
        st.from = fSel._input.value;
        st.to = tSel._input.value;
        var res;
        if (st.cat === 'temp') res = convertTemp(st.value, st.from, st.to);
        else res = st.value * UNITS[st.cat].units[st.from] / UNITS[st.cat].units[st.to];
        ov.innerHTML = '';
        ov.appendChild(document.createTextNode(SC.format(res, { dp: 6 })));
        ov.appendChild(el('small', '', st.to));

        all.innerHTML = '';
        keys.forEach(function (k) {
          var v = st.cat === 'temp' ? convertTemp(st.value, st.from, k)
            : st.value * UNITS[st.cat].units[st.from] / UNITS[st.cat].units[k];
          var r = el('div', 'solverrow');
          r.appendChild(el('span', '', k));
          r.appendChild(el('b', '', SC.format(v, { dp: 6 })));
          all.appendChild(r);
        });
      }
      [vField._input, fSel._input, tSel._input].forEach(function (i) {
        i.addEventListener('input', run);
        i.addEventListener('change', run);
      });
      run();

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* Percent & ratio                                                     */
  /* ================================================================== */
  Tools.register({
    id: 'percent', group: 'math', icon: 'chart', accent: '#d98324',
    title: { en: 'Percent & ratio', zh: '百分比与比例' },
    desc: { en: 'Percentage change, ratio and proportion', zh: '百分比变化、比例与配比' },
    render: function () {
      var frag = document.createDocumentFragment();
      var wrap = el('div', 'stack');

      /* percent change */
      var c1 = card(T('calc_percent'), 'chart');
      var b1 = el('div', 'card__body');
      b1.style.display = 'flex';
      b1.style.flexDirection = 'column';
      b1.style.gap = '12px';
      var r1 = el('div', 'frow frow--3');
      var fA = global.UI.field({ label: 'From', type: 'number', step: 'any', value: 80 });
      var fB = global.UI.field({ label: 'To', type: 'number', step: 'any', value: 92 });
      var fP = global.UI.field({ label: 'Percent (%)', type: 'number', step: 'any', value: 15 });
      r1.appendChild(fA); r1.appendChild(fB); r1.appendChild(fP);
      b1.appendChild(r1);
      var o1 = el('div', 'kv');
      b1.appendChild(o1);

      function runPct() {
        o1.innerHTML = '';
        var a = Number(fA._input.value), b2 = Number(fB._input.value), p = Number(fP._input.value);
        function row(k, v) {
          var r = el('div', 'solverrow');
          r.appendChild(el('span', '', k));
          r.appendChild(el('b', '', v));
          o1.appendChild(r);
        }
        row('Change', a ? SC.format((b2 - a) / Math.abs(a) * 100, { dp: 4 }) + '%' : '\u2014');
        row('b is % of a', a ? SC.format(b2 / a * 100, { dp: 4 }) + '%' : '\u2014');
        row('a + p%', SC.format(a * (1 + p / 100), { dp: 6 }));
        row('a \u2212 p%', SC.format(a * (1 - p / 100), { dp: 6 }));
        row('a is p% of', p ? SC.format(a / (p / 100), { dp: 6 }) : '\u2014');
      }
      [fA, fB, fP].forEach(function (f) { f._input.addEventListener('input', runPct); });
      runPct();
      c1.appendChild(b1);
      wrap.appendChild(c1);

      /* ratio / proportion */
      var c2 = card(global.I18N.getLang() === 'zh' ? '比例求解' : 'Proportion solver', 'grid');
      var b2 = el('div', 'card__body');
      b2.style.display = 'flex';
      b2.style.flexDirection = 'column';
      b2.style.gap = '12px';
      var hint = el('p', '', global.I18N.getLang() === 'zh' ? 'a : b = c : x — 求未知量' : 'a : b = c : x — solve for the unknown');
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      b2.appendChild(hint);
      var r2 = el('div', 'frow frow--3');
      var f1 = global.UI.field({ label: 'a', type: 'number', step: 'any', value: 3 });
      var f2 = global.UI.field({ label: 'b', type: 'number', step: 'any', value: 4 });
      var f3 = global.UI.field({ label: 'c', type: 'number', step: 'any', value: 9 });
      r2.appendChild(f1); r2.appendChild(f2); r2.appendChild(f3);
      b2.appendChild(r2);
      var o2 = el('div', 'tile tile--accent');
      var ov2 = el('div', 'tile__value');
      o2.appendChild(el('div', 'tile__label', 'x'));
      o2.appendChild(ov2);
      b2.appendChild(o2);

      function runRatio() {
        var a = Number(f1._input.value), b3 = Number(f2._input.value), c = Number(f3._input.value);
        if (!a) { ov2.textContent = '\u2014'; return; }
        var x = c * b3 / a;
        ov2.innerHTML = '';
        ov2.appendChild(document.createTextNode(SC.format(x, { dp: 6 })));
        var fr = SC.toFraction(x);
        if (fr && fr.d !== 1) ov2.appendChild(el('small', '', fr.n + '/' + fr.d));
      }
      [f1, f2, f3].forEach(function (f) { f._input.addEventListener('input', runRatio); });
      runRatio();
      c2.appendChild(b2);
      wrap.appendChild(c2);

      frag.appendChild(wrap);
      return frag;
    }
  });

  global.__mathToolsLoaded = true;
})(window);


/* === js/tools-learn.js === */
/* S-Planner — Records, Learning, AI and Utility tools */
(function (global) {
  'use strict';
  /* SEP(a): a separator built in JS; a comma in the GNOME skin. */
  var SEP = function (a) { return global.I18N.sep(a); };

  var Tools = global.Tools;
  var U = global.U;
  var SC = global.SCICALC;
  var T = function (k, v) { return global.I18N.t(k, v); };
  var ZH = function () { return global.I18N.getLang() === 'zh'; };
  var el = Tools.el;
  function card(t, i) { return global.Views.card(t, i); }

  /* ================================================================== */
  /* RECORDS                                                             */
  /* ================================================================== */

  Tools.register({
    id: 'subjects', group: 'records', icon: 'book', accent: '#3b82f6',
    title: { en: 'Subjects', zh: '科目管理' },
    desc: { en: 'Add subjects, teachers and colours', zh: '添加科目、老师与颜色' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('subjects'), 'book');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.appendChild(global.UI.icon('plus', 14));
      add.appendChild(document.createTextNode(T('subject_new')));
      add.addEventListener('click', function () { global.Forms.subject(null); });
      /* V8.1.34 — the one-tap reset also lives on the card header, on every
         platform. It used to exist only as a small link at the very bottom
         of a long list, which nobody found. */
      var wipeTop = el('button', 'btn btn--sm btn--ghost');
      wipeTop.type = 'button';
      wipeTop.title = T('subjects_wipe');
      wipeTop.style.color = 'var(--danger)';
      wipeTop.setAttribute('aria-label', T('subjects_wipe'));
      wipeTop.appendChild(global.UI.icon('trash', 15));
      wipeTop.appendChild(document.createTextNode(ZH() ? '清空' : 'Clear all'));
      wipeTop.addEventListener('click', function () {
        global.UI.confirm({
          title: T('subjects_wipe'),
          message: T('subjects_wipe_body'),
          confirmText: T('subjects_wipe'),
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          global.Store.snapshot('pre-subjects-wipe');
          global.Store.all('subjects').forEach(function (sx) { global.Store.remove('subjects', sx.id); });
          global.Store.all('timetable').forEach(function (l) { global.Store.remove('timetable', l.id); });
          global.App.refresh();
          global.UI.toast(T('subjects_wiped'), 'ok');
        });
      });
      h.appendChild(wipeTop);
      var selection = {};
      var selectAll = el('button', 'btn btn--sm btn--soft', ZH() ? '全选' : 'Select all');
      selectAll.type = 'button';
      var batch = el('button', 'btn btn--sm btn--soft', ZH() ? '完全删除所选' : 'Delete selected for all');
      batch.type = 'button'; batch.disabled = true;
      function updateSelection() {
        var ids = Object.keys(selection).filter(function (id) { return selection[id] && global.Store.get('subjects', id); });
        batch.disabled = !ids.length;
        batch.textContent = (ZH() ? '完全删除 ' : 'Delete for all ') + ids.length;
        selectAll.textContent = ids.length === subs.length && ids.length ? (ZH() ? '清除选择' : 'Clear selection') : (ZH() ? '全选' : 'Select all');
      }
      selectAll.addEventListener('click', function () {
        var clear = Object.keys(selection).filter(function (id) { return selection[id]; }).length === subs.length;
        subs.forEach(function (s) { selection[s.id] = !clear; });
        c.querySelectorAll('[data-subject-batch]').forEach(function (box) { box.checked = !clear; });
        updateSelection();
      });
      batch.addEventListener('click', function () {
        var ids = Object.keys(selection).filter(function (id) { return selection[id]; });
        if (!ids.length) return;
        global.UI.confirm({
          title: ZH() ? '完全删除所选科目？' : 'Delete selected subjects everywhere?',
          message: ZH() ? '将永久删除 ' + ids.length + ' 个共享科目，并同步到全部功能与设备。关联内容按安全规则解除关联；操作前自动创建快照。此操作不提供仅 Notes 选项。' : 'Permanently delete ' + ids.length + ' shared subjects across every function and device. Linked content is safely detached, with a snapshot first. No Notes-only option is available.',
          confirmText: ZH() ? '确认完全删除' : 'Confirm Delete for all', danger: true
        }).then(function (confirmed) {
          if (!confirmed) return;
          global.Store.snapshot('pre-subject-batch-delete');
          ids.forEach(function (id) { global.Store.remove('subjects', id); });
          global.App.refresh(); global.UI.toast(ZH() ? '所选共享科目已完全删除。' : 'Selected shared subjects deleted everywhere.', 'ok');
        });
      });
      h.appendChild(selectAll); h.appendChild(batch); h.appendChild(add);

      var b = el('div', 'card__body card__body--flush');
      var subs = global.Store.all('subjects');
      if (!subs.length) {
        b.appendChild(global.UI.empty(T('subject_empty'), T('subject_new'), function () { global.Forms.subject(null); }));
      }
      subs.sort(function (a, x) { return (a.name || '') < (x.name || '') ? -1 : 1; });
      var duplicatePairs = [], pairKeys = {};
      subs.filter(function (s) { return !s.archived; }).forEach(function (s) {
        global.Store.findSubjectDuplicates(s, s.id).forEach(function (other) {
          var ids = [String(s.id), String(other.id)].sort();
          var key = ids.join('|');
          if (!pairKeys[key]) { pairKeys[key] = true; duplicatePairs.push({ first: s, second: other, ids: ids }); }
        });
      });
      if (duplicatePairs.length) {
        var duplicateBox = el('div', 'card__body');
        duplicateBox.style.borderTop = '1px solid var(--border)';
        duplicateBox.appendChild(el('p', 'field__hint', ZH()
          ? '发现同名且课程代码相同的科目。合并会将作业、课表、笔记、出勤、词汇卡等记录迁移到保留科目；每次合并前都会先创建快照。'
          : 'Subjects with the same name and course code were found. Merging moves linked records to the kept subject; a safety snapshot is taken first.'));
        duplicatePairs.forEach(function (pair) {
          var row = el('div', 'subjrow');
          row.appendChild(el('div', 'subjrow__name', global.Store.subjectName(pair.first.id) + SEP(' · ') + (pair.first.code || (ZH() ? '无代码' : 'no code'))));
          var count = global.Store.subjectReferenceCount(pair.first.id) + global.Store.subjectReferenceCount(pair.second.id);
          row.appendChild(el('span', 'chip chip--outline', U.countOf(count, ZH() ? '条关联记录' : 'linked record', ZH() ? '条关联记录' : 'linked records')));
          var merge = el('button', 'btn btn--sm btn--soft', ZH() ? '合并重复项' : 'Merge duplicate');
          merge.type = 'button';
          merge.addEventListener('click', function () {
            var keepId = pair.ids[0], removeId = pair.ids[1];
            var keep = global.Store.get('subjects', keepId), remove = global.Store.get('subjects', removeId);
            if (!keep || !remove) { global.App.refresh(); return; }
            global.UI.confirm({
              title: ZH() ? '合并重复科目？' : 'Merge duplicate subjects?',
              message: ZH()
                ? '保留「' + global.Store.subjectName(keepId) + '」，将「' + global.Store.subjectName(removeId) + '」及其 ' + global.Store.subjectReferenceCount(removeId) + ' 条关联记录迁移过去。此操作会同步到配对设备，但可通过合并前快照恢复。'
                : 'Keep "' + global.Store.subjectName(keepId) + '" and move ' + global.Store.subjectReferenceCount(removeId) + ' linked records from "' + global.Store.subjectName(removeId) + '". The merge syncs to paired devices; a pre-merge snapshot is available for recovery.',
              confirmText: ZH() ? '合并科目' : 'Merge subjects'
            }).then(function (confirmed) {
              if (!confirmed) return;
              global.Store.snapshot('pre-subject-merge');
              var result = global.Store.mergeSubjects(removeId, keepId);
              if (!result || !result.ok) {
                global.UI.toast(ZH() ? '科目已变化，请刷新后重试。' : 'The subjects changed. Refresh and try again.', 'error');
                return;
              }
              global.App.refresh();
              global.UI.toast(ZH() ? '科目及关联记录已合并。' : 'Subjects and linked records merged.', 'ok');
            });
          });
          row.appendChild(merge);
          duplicateBox.appendChild(row);
        });
        c.appendChild(duplicateBox);
      }
      subs.forEach(function (s) {
        var r = el('div', 'subjrow');
        var pick = el('input'); pick.type = 'checkbox'; pick.setAttribute('data-subject-batch', s.id);
        pick.setAttribute('aria-label', (ZH() ? '选择 ' : 'Select ') + global.Store.subjectName(s.id));
        pick.addEventListener('change', function () { selection[s.id] = pick.checked; updateSelection(); });
        r.appendChild(pick);
        var dot = el('div', 'subjrow__dot');
        dot.style.background = s.color || U.colorFor(s.name);
        r.appendChild(dot);
        var m = el('div');
        m.style.flex = '1 1 auto';
        m.style.minWidth = '0';
        var nm = el('div', 'subjrow__name', global.Store.subjectName(s.id));
        if (s.archived) {
          var ar = el('span', 'chip', T('subject_archived'));
          ar.style.marginLeft = '8px';
          nm.appendChild(ar);
        }
        m.appendChild(nm);
        var meta = el('div', 'subjrow__meta');
        meta.textContent = [s.code, s.teacher, s.room, s.credits ? T('unit_cr', { n: s.credits }) : ''].filter(Boolean).join(SEP(' · ')) || '—';
        m.appendChild(meta);
        r.appendChild(m);

        var count = global.Store.all('homework').filter(function (hw) { return hw.subjectId === s.id; }).length;
        var badge = el('span', 'chip chip--outline',
          U.countOf(count, T('unit_task_one'), T('unit_task_other')));
        r.appendChild(badge);

        var actions = el('div', 'subjrow__actions');
        var arch = el('button', 'iconbtn');
        arch.type = 'button';
        arch.title = T('subject_archive');
        arch.appendChild(global.UI.icon(s.archived ? 'check' : 'flag', 15));
        arch.addEventListener('click', function (e) {
          e.stopPropagation();
          global.Store.patch('subjects', s.id, { archived: !s.archived });
          global.App.refresh();
        });
        actions.appendChild(arch);

        /* V8.1.26 — per-subject Notes visibility, right on the row. Hiding a
           subject here only removes its notes presence; the subject, its
           lessons and its homework are untouched. */
        var ps = global.Store.get('folio_subject', 'ps_' + s.id);
        var notesHidden = !!(ps && ps.notesHidden);
        var eye = el('button', 'iconbtn' + (notesHidden ? ' is-muted' : ''));
        eye.type = 'button';
        eye.title = T('subject_notes_toggle');
        eye.setAttribute('aria-pressed', notesHidden ? 'true' : 'false');
        eye.appendChild(global.UI.icon('eye', 15));
        eye.addEventListener('click', function (e) {
          e.stopPropagation();
          if (global.FolioHost && global.FolioHost.setSubjectNotesHidden) {
            var cur = global.Store.get('folio_subject', 'ps_' + s.id);
            global.FolioHost.setSubjectNotesHidden(s.id, !(cur && cur.notesHidden));
            global.App.refresh();
          }
        });
        actions.appendChild(eye);

        var ed = el('button', 'iconbtn');
        ed.type = 'button';
        ed.title = T('edit'); ed.setAttribute('aria-label', T('edit') + ': ' + global.Store.subjectName(s.id));
        ed.appendChild(global.UI.icon('edit', 15));
        ed.addEventListener('click', function () { global.Forms.subject(s); });
        actions.appendChild(ed);
        r.appendChild(actions);
        b.appendChild(r);
      });
      c.appendChild(b);

      /* V8.1.21 — one-tap reset. Wipes every subject and every timetable
         lesson, and detaches homework from subjects (the homework itself
         survives, subject-less, so nothing the user wrote is ever lost).
         Two-step confirm keeps it from firing by accident. */
      if (subs.length) {
        var dz = el('div', 'card__body');
        dz.style.paddingTop = '0';
        var wipe = el('button', 'btn btn--soft btn--sm', T('subjects_wipe'));
        wipe.type = 'button';
        wipe.style.color = 'var(--danger, #e23b3b)';
        wipe.addEventListener('click', function () {
          global.UI.confirm({
            title: T('subjects_wipe'),
            message: T('subjects_wipe_body'),
            confirmText: T('subjects_wipe'),
            danger: true
          }).then(function (ok) {
            if (!ok) return;
            global.Store.snapshot('pre-subjects-wipe');
            var keep = {};
            global.Store.all('homework').forEach(function (hw) { keep[hw.id] = hw.subjectId; });
            global.Store.all('subjects').forEach(function (sx) { global.Store.remove('subjects', sx.id); });
            global.Store.all('timetable').forEach(function (l) { global.Store.remove('timetable', l.id); });
            global.App.refresh();
            global.UI.toast(T('subjects_wiped'), 'ok');
          });
        });
        dz.appendChild(wipe);
        c.appendChild(dz);
      }
      frag.appendChild(c);

      /* A glance view above the list. Where the user attached a picture it is
         shown here — this is the surface with room for it — and the focal
         point they chose decides what stays in frame. */
      if (subs.length) {
        var gc = card(T('subj_cards'), 'star');
        var gb = el('div', 'card__body card__body--flush');
        var grid = el('div', 'subjgrid');
        subs.forEach(function (s2) {
          var tile = el('button', 'subjcard' + (s2.art ? '' : ' subjcard--plain'));
          tile.type = 'button';
          tile.title = global.Store.subjectName(s2.id);
          if (typeof s2.art === 'string' && s2.art) {
            var im = document.createElement('img');
            im.className = 'subjcard__img';
            im.alt = '';
            im.src = s2.art;
            var fp = s2.artFocus && typeof s2.artFocus.x === 'number' ? s2.artFocus : { x: 50, y: 34 };
            im.style.objectPosition = fp.x + '% ' + fp.y + '%';
            tile.appendChild(im);
            tile.appendChild(el('div', 'subjcard__scrim'));
          } else {
            var col = global.U.normHex(s2.color) || U.colorFor(s2.name);
            var rgb = global.U.hexToRgb(col) || { r: 36, g: 71, b: 240 };
            tile.style.background = 'linear-gradient(150deg, rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',.2) 0%, var(--surface) 78%)';
          }
          var body = el('div', 'subjcard__body');
          body.appendChild(el('div', 'subjcard__name', global.Store.subjectName(s2.id)));
          var meta = [s2.code, s2.room].filter(Boolean).join(SEP(' \u00b7 '));
          body.appendChild(el('span', 'subjcard__meta', meta));
          tile.appendChild(body);
          tile.addEventListener('click', function () { global.Forms.subject(s2); });
          grid.appendChild(tile);
        });
        gb.appendChild(grid);
        gc.appendChild(gb);
        frag.insertBefore(gc, c);
      }

      /* RAW GPA SCORE weights */
      var wc = card(T('raw_gpa_title'), 'chart');
      var wb = el('div', 'card__body');
      var s2 = global.Store.settings();
      var wrow = el('div', 'frow frow--3');
      [
        ['test', T('cat_test_full')],
        ['homework', T('cat_homework_full')],
        ['project', T('cat_project_full')],
        ['daily', T('raw_gpa_daily')],
        ['mid', T('term_mid')],
        ['final', T('term_final')]
      ].forEach(function (p) {
        var f = global.UI.field({
          label: p[1] + ' %', type: 'number',
          value: (s2.weights || {})[p[0]] || 0, min: 0, max: 100
        });
        f._input.addEventListener('change', function () {
          var w = Object.assign({}, global.Store.settings().weights || {});
          /* Held to 0-100: min/max on the field do not stop typing. */
          var wv = Number(f._input.value);
          w[p[0]] = isFinite(wv) ? Math.min(100, Math.max(0, wv)) : 0;
          f._input.value = w[p[0]];
          global.Store.setSettings({ weights: w });
          global.App.refresh();
        });
        wrow.appendChild(f);
      });
      wb.appendChild(wrow);

      var dr = el('div', 'frow frow--1');
      dr.style.marginTop = '10px';
      /* This is the daily *score*, not its weight — the six fields above
         already carry the weight. Both were labelled "Daily work %", so the
         card offered two identical-looking numbers that changed different
         things. */
      var df = global.UI.field({
        label: T('raw_gpa_daily_score') + ' %', type: 'number',
        value: s2.dailyScore === undefined ? 100 : s2.dailyScore, min: 0, max: 100
      });
      df._input.addEventListener('change', function () {
        var raw = String(df._input.value).trim(), v = Number(raw);
        /* Blank means the default 100 (Number('') is 0); a typed value is a
           percentage, so 1000 can no longer lift the term mark past 100. */
        v = raw === '' || !isFinite(v) ? 100 : Math.min(100, Math.max(0, v));
        df._input.value = v;
        global.Store.setSettings({ dailyScore: v });
        global.App.refresh();
      });
      dr.appendChild(df);
      wb.appendChild(dr);

      var note = el('p', '', ZH()
        ? '这五项构成学期总评（RAW GPA SCORE）。默认 15 / 10 / 0 / 5 / 30 / 40，合计 100；日常表现分默认 100%。'
        : 'These six weights build the term mark (RAW GPA SCORE). Defaults are 15 / 10 / 0 / 5 / 30 / 40, totalling 100; daily performance starts at 100%.');
      note.style.fontSize = '12.5px';
      note.style.color = 'var(--text-faint)';
      note.style.marginTop = '8px';
      wb.appendChild(note);
      wb.appendChild(global.Views.gpaDisclaimer());
      wc.appendChild(wb);
      frag.appendChild(wc);
      return frag;
    }
  });

  Tools.register({
    id: 'attendance', group: 'records', icon: 'check', accent: '#0f9d8f',
    title: { en: 'Attendance', zh: '出勤记录' },
    desc: { en: 'Present, late, absent by subject', zh: '按科目记录出勤情况' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('attendance'), 'check');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      var today = U.today();
      var lessons = global.Store.lessonsFor(today).filter(function (l) { return l.subjectId; });
      var todayCard = el('div');
      var tl = el('div', 'section-title', T('today'));
      todayCard.appendChild(tl);
      var list = el('div', 'kv');
      if (!lessons.length) {
        var e = el('p', '', ZH() ? '今天没有课程安排。' : 'No lessons scheduled today.');
        e.style.color = 'var(--text-faint)';
        e.style.fontSize = '13px';
        list.appendChild(e);
      }
      var subjCounts = {};
      lessons.forEach(function (l) { subjCounts[l.subjectId] = (subjCounts[l.subjectId] || 0) + 1; });
      lessons.forEach(function (l) {
        var r = el('div', 'kv__row');
        var pid = (l.period && l.period.id) || '';
        var periodTag = subjCounts[l.subjectId] > 1 && l.period ? (' · P' + l.period.index) : '';
        r.appendChild(el('span', 'kv__k', global.Store.subjectName(l.subjectId) + periodTag));
        var seg = el('div', 'btn-group');
        seg.style.marginLeft = 'auto';
        var existing = global.Store.all('attendance').filter(function (a) {
          if (a.date !== today || a.subjectId !== l.subjectId) return false;
          return pid ? (a.periodId ? a.periodId === pid : subjCounts[l.subjectId] === 1) : true;
        })[0];
        [['present', 'attendance_present'], ['late', 'attendance_late'], ['absent', 'attendance_absent'], ['excused', 'attendance_excused']].forEach(function (o) {
          var btn = el('button', null, T(o[1]));
          btn.type = 'button';
          if (existing && existing.status === o[0]) btn.classList.add('is-active');
          btn.addEventListener('click', function () {
            if (existing) global.Store.patch('attendance', existing.id, { status: o[0], periodId: pid || existing.periodId || '' });
            else global.Store.add('attendance', { date: today, subjectId: l.subjectId, periodId: pid, status: o[0] });
            global.App.refresh();
          });
          seg.appendChild(btn);
        });
        r.appendChild(seg);
        list.appendChild(r);
      });
      todayCard.appendChild(list);
      b.appendChild(todayCard);

      var all = global.Store.all('attendance');
      if (all.length) {
        var bySubj = {};
        all.forEach(function (a) {
          var k = a.subjectId || '__none__';
          bySubj[k] = bySubj[k] || { present: 0, late: 0, absent: 0, excused: 0, total: 0 };
          bySubj[k][a.status] = (bySubj[k][a.status] || 0) + 1;
          bySubj[k].total++;
        });
        b.appendChild(el('div', 'section-title', T('grades_by_subject')));
        var kv = el('div', 'kv');
        Object.keys(bySubj).forEach(function (k) {
          var v = bySubj[k];
          var rate = (v.present + v.late) / v.total * 100;
          var r = el('div', 'kv__row');
          var dot = el('span', 'task__dot');
          dot.style.background = k === '__none__' ? 'var(--text-faint)' : global.Store.subjectColor(k);
          r.appendChild(dot);
          r.appendChild(el('span', '', k === '__none__' ? T('unassigned') : global.Store.subjectName(k)));
          var bar = global.UI.bar(rate);
          bar.style.maxWidth = '150px';
          bar.style.marginLeft = 'auto';
          r.appendChild(bar);
          r.appendChild(el('span', 'kv__v', U.round(rate, 1) + '%'));
          kv.appendChild(r);
        });
        b.appendChild(kv);
      }
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'reading', group: 'records', icon: 'book', accent: '#e8590c',
    title: { en: 'Reading log', zh: '阅读记录' },
    desc: { en: 'Track books, pages and time', zh: '记录书目、页数与时长' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('reading'), 'book');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('add');
      add.addEventListener('click', function () { addEntry(); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var list = global.Store.all('reading').slice().sort(function (a, x) { return (x.date || '') < (a.date || '') ? -1 : 1; });
      var totalPages = 0, totalMin = 0;
      list.forEach(function (r) { totalPages += Number(r.pages) || 0; totalMin += Number(r.minutes) || 0; });

      var tiles = el('div', 'grid3');
      [['tile', T('reading'), list.length + ''],
       ['tile', ZH() ? '总页数' : 'Pages read', String(totalPages)],
       ['tile', T('focus_total'), U.fmtMinutes(totalMin)]].forEach(function (p) {
        var t = el('div', 'tile');
        t.appendChild(el('div', 'tile__label', p[1]));
        t.appendChild(el('div', 'tile__value', p[2]));
        tiles.appendChild(t);
      });
      b.appendChild(tiles);

      if (!list.length) {
        b.appendChild(global.UI.empty(T('empty'), T('add'), addEntry));
      } else {
        var kv = el('div', 'kv');
        list.forEach(function (r) {
          var row = el('div', 'kv__row');
          row.appendChild(el('span', 'kv__k', U.formatDateShort(r.date, global.Store.settings().lang)));
          var mid = el('span');
          mid.style.flex = '1 1 auto';
          mid.textContent = r.title + (r.author ? ' — ' + r.author : '');
          row.appendChild(mid);
          if (r.pages) row.appendChild(el('span', 'chip chip--outline', T('unit_pp', { n: r.pages })));
          if (r.minutes) row.appendChild(el('span', 'chip chip--outline', U.fmtMinutes(r.minutes)));
          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.appendChild(global.UI.icon('trash', 14));
          del.addEventListener('click', function () { global.Store.remove('reading', r.id); global.App.refresh(); });
          row.appendChild(del);
          kv.appendChild(row);
        });
        b.appendChild(kv);
      }
      c.appendChild(b);
      frag.appendChild(c);

      function addEntry() {
        var form = el('div', 'formgrid');
        var fT = global.UI.field({ label: T('title'), name: 'title', autofocus: true, wide: true });
        var fA = global.UI.field({ label: ZH() ? '作者' : 'Author', name: 'author' });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: U.today() });
        var fP = global.UI.field({ label: ZH() ? '页数' : 'Pages', name: 'pages', type: 'number', value: 20, min: 0 });
        var fM = global.UI.field({ label: ZH() ? '时长 (分钟)' : 'Minutes', name: 'minutes', type: 'number', value: 30, min: 0 });
        var fN = global.UI.field({ label: T('note'), name: 'note', wide: true });
        form.appendChild(fT);
        form.appendChild(global.UI.row([fA, fD]));
        form.appendChild(global.UI.row([fP, fM]));
        form.appendChild(fN);
        global.UI.dialog({
          title: T('reading'), body: form, size: 'sm',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              var title = String(v.title || '').trim();
              if (!title) return false;
              global.Store.add('reading', {
                title: title, author: String(v.author || '').trim(), date: v.date || U.today(),
                /* Whole, non-negative numbers: -20 pages lowered the totals. */
                pages: Math.max(0, Math.round(Number(v.pages)) || 0), minutes: Math.max(0, Math.round(Number(v.minutes)) || 0), note: String(v.note || '').trim()
              });
              global.App.refresh();
              return true;
            }
          }]
        });
      }
      return frag;
    }
  });

  Tools.register({
    id: 'budget', group: 'records', icon: 'star', accent: '#5c940d',
    title: { en: 'Pocket money', zh: '零花钱记账' },
    desc: { en: 'Track allowance and spending', zh: '记录零花钱收入与支出' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('budget'), 'star');
      var h = c.querySelector('.card__head');
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('add');
      add.addEventListener('click', function () { addEntry(); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var list = global.Store.all('budget').slice().sort(function (a, x) { return (x.date || '') < (a.date || '') ? -1 : 1; });
      var income = 0, spend = 0;
      list.forEach(function (r) { if (r.amount > 0) income += r.amount; else spend += -r.amount; });

      var CAT_NAMES = {
        food: ZH() ? '餐饮' : 'Food',
        transport: ZH() ? '交通' : 'Transport',
        books: ZH() ? '学习用品' : 'Books',
        clothes: ZH() ? '服饰' : 'Clothes',
        fun: ZH() ? '娱乐' : 'Fun',
        other: ZH() ? '其他' : 'Other'
      };
      var bal = income - spend;
      var tiles = el('div', 'grid3');
      [['tile tile--ok', ZH() ? '收入' : 'Income', '\u00A5' + U.round(income, 2)],
       ['tile tile--danger', ZH() ? '支出' : 'Spent', '\u00A5' + U.round(spend, 2)],
       ['tile tile--accent', ZH() ? '结余' : 'Balance', (bal < 0 ? '\u2212' : '') + '\u00A5' + U.round(Math.abs(bal), 2)]].forEach(function (p) {
        var t = el('div', p[0]);
        t.appendChild(el('div', 'tile__label', p[1]));
        t.appendChild(el('div', 'tile__value', p[2]));
        tiles.appendChild(t);
      });
      b.appendChild(tiles);

      var cat = {};
      list.forEach(function (r) { if (r.amount < 0) cat[r.category || 'other'] = (cat[r.category || 'other'] || 0) + (-r.amount); });
      if (Object.keys(cat).length) {
        b.appendChild(el('div', 'section-title', ZH() ? '支出分类' : 'Spending by category'));
        var kv = el('div', 'kv');
        var catKeys = Object.keys(cat).sort(function (a, x) { return cat[x] - cat[a]; });
        var maxCat = cat[catKeys[0]] || 1;
        catKeys.forEach(function (k) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', '', CAT_NAMES[k] || k));
          var bar = global.UI.bar(cat[k] / maxCat * 100);   // scaled to the largest category
          bar.style.maxWidth = '160px';
          bar.style.marginLeft = 'auto';
          r.appendChild(bar);
          r.appendChild(el('span', 'kv__v', '\u00A5' + U.round(cat[k], 2)));
          kv.appendChild(r);
        });
        b.appendChild(kv);
      }

      if (!list.length) b.appendChild(global.UI.empty(T('empty'), T('add'), addEntry));
      else {
        b.appendChild(el('div', 'section-title', T('fin_recent')));
        var rk = el('div', 'kv');
        list.slice(0, 25).forEach(function (r) {
          var row = el('div', 'kv__row');
          row.appendChild(el('span', 'kv__k', U.formatDateShort(r.date, global.Store.settings().lang)));
          var nm = el('span', '', r.note || CAT_NAMES[r.category] || r.category || '—');
          nm.style.flex = '1 1 auto';
          nm.style.minWidth = '0';
          row.appendChild(nm);
          var v = el('span', 'kv__v');
          v.textContent = (r.amount > 0 ? '+' : '\u2212') + '\u00A5' + U.round(Math.abs(r.amount), 2);
          v.style.color = r.amount > 0 ? 'var(--ok)' : 'var(--danger)';
          row.appendChild(v);
          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.appendChild(global.UI.icon('trash', 14));
          del.addEventListener('click', function () { global.Store.remove('budget', r.id); global.App.refresh(); });
          row.appendChild(del);
          rk.appendChild(row);
        });
        b.appendChild(rk);
      }
      c.appendChild(b);
      frag.appendChild(c);

      function addEntry() {
        var form = el('div', 'formgrid');
        var fType = global.UI.field({
          label: ZH() ? '类型' : 'Type', name: 'type', type: 'select',
          options: [{ value: 'in', label: ZH() ? '收入' : 'Money in' }, { value: 'out', label: ZH() ? '支出' : 'Money out' }]
        });
        var fAmt = global.UI.field({ label: ZH() ? '金额' : 'Amount', name: 'amount', type: 'number', step: '0.01', min: 0, value: 10 });
        var fCat = global.UI.field({
          label: ZH() ? '分类' : 'Category', name: 'category', type: 'select',
          options: ['food', 'transport', 'books', 'clothes', 'fun', 'other'].map(function (k) { return { value: k, label: CAT_NAMES[k] || k }; })
        });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: U.today() });
        var fN = global.UI.field({ label: T('note'), name: 'note', wide: true });
        form.appendChild(global.UI.row([fType, fAmt]));
        form.appendChild(global.UI.row([fCat, fD]));
        form.appendChild(fN);
        global.UI.dialog({
          title: T('budget'), body: form, size: 'sm',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              var amt = Math.abs(Number(v.amount) || 0);
              if (!amt) return false;
              global.Store.add('budget', {
                amount: v.type === 'in' ? amt : -amt,
                category: v.category, date: v.date || U.today(), note: v.note
              });
              global.App.refresh();
              return true;
            }
          }]
        });
      }
      return frag;
    }
  });

  Tools.register({
    id: 'report', group: 'records', icon: 'chart', accent: '#8b5cf6',
    title: { en: 'Report card', zh: '成绩单' },
    desc: { en: 'One-page summary of your term', zh: '一页式学期成绩汇总' },
    render: function () {
      var frag = document.createDocumentFragment();
      var s = global.Store.settings();
      var done = global.Store.all('homework').filter(function (h) { return h.status === 'done'; });
      /* Same defaults as the Grades page (views.js), so the columns agree with it. */
      var examMethod = s.examMethod || 'points';
      var res = global.CALC.compute(done, { cutoff: s.cutoff, method: s.method, examMethod: examMethod });
      if (global.Views && global.Views.letterValueNotice) {
        var lvNote = global.Views.letterValueNotice(done);
        if (lvNote) frag.appendChild(lvNote);
      }

      var c = card(T('report'), 'chart');
      var note = el('div', 'card__note');
      note.appendChild(global.UI.icon('warn', 15));
      var noteText = (global.Views && global.Views.cutoffNote)
        ? global.Views.cutoffNote(false)
        : T('fin_note_title', { date: U.formatDateLong(s.cutoff || global.CALC.CUTOFF_DEFAULT, s.lang) });
      note.appendChild(el('span', '', noteText));
      c.appendChild(note);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '16px';

      var head = el('div', 'hstack');
      var hd = el('div');
      hd.appendChild(el('div', '', global.Store.settings().lang === 'zh' ? 'S-Planner' + SEP(' · ') + '成绩单' : 'S-Planner' + global.I18N.colon(' — ') + 'Report card'));
      hd.firstChild.style.fontSize = '17px';
      hd.firstChild.style.fontWeight = '700';
      hd.appendChild(el('div', 'subjrow__meta', U.formatDateLong(U.today(), s.lang)));
      head.appendChild(hd);
      head.appendChild(el('div', 'spacer'));
      var printBtn = el('button', 'btn btn--sm');
      printBtn.type = 'button';
      printBtn.textContent = T('print');
      printBtn.addEventListener('click', function () { window.print(); });
      head.appendChild(printBtn);
      b.appendChild(head);
      b.appendChild(global.Views.gpaDisclaimer());

      var table = el('table', 'tt');
      table.style.minWidth = '0';
      var thead = el('thead');
      var hr = el('tr');
      [T('subject'), T('grades_hw_avg'), T('grades_test_avg'), T('grades_exam_avg'), T('grades_number_avg'), T('fin_letter')].forEach(function (x) {
        hr.appendChild(el('th', '', x));
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = el('tbody');

      var subs = global.Store.all('subjects').filter(function (x) { return res.bySubject[x.id]; });
      subs.forEach(function (subj) {
        var g = res.bySubject[subj.id];
        /* categoryOf, as compute() does: "Homework " and unknown categories count as homework. */
        function ofCat(cat) {
          return done.filter(function (h) { return h.subjectId === subj.id && global.CALC.categoryOf(h) === cat; });
        }
        var copts = { cutoff: s.cutoff, method: s.method, examMethod: examMethod };
        var hw = global.CALC.compute(ofCat('homework'), copts);
        var ts = global.CALC.compute(ofCat('test'), copts);
        var ex = global.CALC.compute(ofCat('exam'), copts);
        var tr = el('tr');
        var td0 = el('td');
        td0.style.padding = '9px 12px';
        td0.style.fontWeight = '650';
        td0.textContent = global.Store.subjectName(subj.id);
        tr.appendChild(td0);
        [hw.total.numberAverage, ts.total.numberAverage].forEach(function (v) {
          var td = el('td');
          td.style.padding = '9px 12px';
          td.style.fontFamily = 'var(--mono)';
          td.textContent = v === null ? '—' : U.round(v, 2);
          tr.appendChild(td);
        });
        var tde = el('td');
        tde.style.padding = '9px 12px';
        tde.style.fontFamily = 'var(--mono)';
        tde.textContent = ex.examLetterAverage || '—';
        tr.appendChild(tde);
        var tdn = el('td');
        tdn.style.padding = '9px 12px';
        tdn.style.fontFamily = 'var(--mono)';
        tdn.textContent = g.numberAverage === null ? '—' : U.round(g.numberAverage, 2);
        tr.appendChild(tdn);
        var tdl = el('td');
        tdl.style.padding = '9px 12px';
        tdl.appendChild(global.UI.letterBadge(g.letterAverage));
        tr.appendChild(tdl);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      /* Six columns do not fit a 390px phone. Scroll the table itself so the
         card never pushes the page sideways and no column is silently cut. */
      var tableWrap = el('div', 'tablewrap');
      tableWrap.appendChild(table);
      b.appendChild(tableWrap);

      var overall = el('div', 'banner');
      overall.style.justifyContent = 'space-between';
      overall.style.flexWrap = 'wrap';
      overall.style.fontSize = '14px';
      overall.appendChild(el('span', '', T('grades_total')));
      var right = el('span');
      right.style.display = 'flex';
      right.style.alignItems = 'center';
      right.style.gap = '10px';
      right.appendChild(el('b', '', res.total.numberAverage === null ? '—' : U.round(res.total.numberAverage, 2) + ' / 100'));
      if (res.total.letterAverage) right.appendChild(global.UI.letterBadge(res.total.letterAverage, { large: true }));
      if (res.total.gpa !== null) right.appendChild(el('span', '', 'GPA ' + U.round(res.total.gpa, 2)));
      overall.appendChild(right);
      b.appendChild(overall);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- GPA calculator (SHSID grade, subject and level catalogue) ---- */
  Tools.register({
    id: 'gpacalc', group: 'records', icon: 'chart', accent: '#8b5cf6',
    title: { en: 'GPA Calculator', zh: 'GPA 计算器' },
    desc: {
      en: 'SHSID weighted GPA for Grades 7–12, with real course levels',
      zh: '上中国际 7–12 年级加权 GPA，按真实班型计算'
    },
    render: function (ctx) {
      return global.SHSIDGPA.renderTool(ctx, { card: card, el: el, T: T, U: U });
    }
  });

  /* ================================================================== */
  /* UTILITY — Update centre                                             */
  /* ================================================================== */
  /* The app is a thin client around a published site, so a new version is
     delivered by publishing, not by reinstalling. That only helps if the
     user can SEE which build they are on and force the swap. This tool is
     that missing surface: it names the running build, asks the server what
     it is serving, lists what changed, and installs it in one tap.

     It is deliberately explicit that installing never touches records —
     that fear is the main reason someone would refuse to press the button. */
  Tools.register({
    id: 'update', group: 'utility', icon: 'download', accent: '#3b82f6',
    title: { en: 'Update', zh: '更新' },
    desc: { en: 'Check for a new version and install it', zh: '检查新版本并安装' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('update'), 'download');
      var head = c.querySelector('.card__head');
      var state = { busy: false, res: null };

      var relBtn = el('button', 'btn btn--sm btn--soft');
      relBtn.type = 'button';
      relBtn.appendChild(global.UI.icon('flag', 14));
      relBtn.appendChild(document.createTextNode(T('changelog')));
      relBtn.addEventListener('click', function () { global.App.go('changelog'); });
      head.appendChild(relBtn);

      var checkBtn = el('button', 'btn btn--sm');
      checkBtn.type = 'button';
      checkBtn.appendChild(global.UI.icon('refresh', 14));
      checkBtn.appendChild(document.createTextNode(T('upd_check')));
      head.appendChild(checkBtn);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = 'var(--s4)';

      /* ---- the headline: which build is this, right now? ---- */
      var hero = el('div', 'rawresult');
      var big = el('div', 'rawresult__num');
      var bigText = document.createTextNode(String(global.APP_BUILD || '\u2014'));
      big.appendChild(bigText);
      hero.appendChild(big);
      var status = el('div', 'upd__row');
      hero.appendChild(status);
      var meta = el('div', 'rawresult__meta');
      var origin = el('div');
      origin.style.fontSize = '11.5px';
      origin.style.color = 'var(--text-faint)';
      origin.style.wordBreak = 'break-all';
      origin.textContent = String(global.location.origin || '');
      meta.appendChild(origin);
      hero.appendChild(meta);
      b.appendChild(hero);

      var verLine = el('div', 'upd__ver');
      verLine.textContent = T('v_test') + ' ' + (global.APP_VERSION || '') + SEP('  \u00b7  ') + T('upd_current');
      b.appendChild(verLine);

      /* ---- actions ---- */
      var actions = el('div', 'hstack');
      var installBtn = el('button', 'btn btn--primary');
      installBtn.type = 'button';
      installBtn.appendChild(global.UI.icon('download', 15));
      installBtn.appendChild(document.createTextNode(T('upd_install')));
      installBtn.disabled = true;

      var forceBtn = el('button', 'btn');
      forceBtn.type = 'button';
      forceBtn.appendChild(global.UI.icon('refresh', 15));
      forceBtn.appendChild(document.createTextNode(T('upd_force')));
      forceBtn.addEventListener('click', function () {
        global.UI.toast(T('upd_reloading'), 'ok');
        global.Update.install();
      });

      actions.appendChild(installBtn);
      actions.appendChild(forceBtn);
      b.appendChild(actions);

      /* ---- changelog ---- */
      var notesTitle = el('div', 'section-title', T('upd_whats_new'));
      var notesBox = el('div');
      b.appendChild(notesTitle);
      b.appendChild(notesBox);

      /* ---- the promise ---- */
      var safe = el('div', 'banner banner--ok');
      safe.style.alignItems = 'flex-start';
      safe.appendChild(global.UI.icon('shield', 16));
      var safeText = el('span');
      safeText.textContent = T('upd_data_safe');
      safe.appendChild(safeText);
      b.appendChild(safe);

      var hint = el('p');
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      hint.style.margin = '0';
      hint.textContent = T('upd_hint');
      b.appendChild(hint);

      c.appendChild(b);
      frag.appendChild(c);

      /* ---- rendering ---- */
      function chip(text, kind) {
        var s = el('span', 'chip chip--' + (kind || 'accent'));
        s.textContent = text;
        return s;
      }

      function paint() {
        status.textContent = '';
        notesBox.textContent = '';
        if (state.busy) {
          status.appendChild(chip(T('upd_checking')));
          return;
        }
        var r = state.res;
        if (!r) {
          status.appendChild(chip(T('upd_unknown'), 'warn'));
          notesBox.appendChild(el('p', 'dlg__text', T('upd_press_check')));
          return;
        }
        if (!r.ok) {
          status.appendChild(chip(r.reason === 'offline' ? T('upd_offline') : T('upd_cannot_check'), 'warn'));
          notesBox.appendChild(el('p', 'dlg__text', T('upd_press_check')));
          return;
        }
        if (!r.behind) {
          status.appendChild(chip(T('upd_uptodate'), 'ok'));
          notesBox.appendChild(el('p', 'dlg__text', T('upd_uptodate_body')));
          var curRel = (global.RELEASES && global.RELEASES[0]) || null;
          var curLang = global.Store && global.Store.settings ? global.Store.settings().lang : 'en';
          var curNotes = curRel && curRel.notes ? (curRel.notes[curLang] || curRel.notes.en || []) : [];
          if (curNotes.length) {
            var curUl = el('ul', 'upd__log');
            curNotes.forEach(function (item) { curUl.appendChild(el('li', '', String(item))); });
            notesBox.appendChild(curUl);
          }
          return;
        }
        status.appendChild(chip(T('upd_available') + ' \u2192 ' + r.latest, 'warn'));
        installBtn.disabled = false;
        if (r.notes && r.notes.length) {
          var ul = el('ul', 'upd__log');
          r.notes.forEach(function (n) { ul.appendChild(el('li', '', String(n))); });
          notesBox.appendChild(ul);
        } else {
          notesBox.appendChild(el('p', 'dlg__text', T('upd_no_notes')));
        }
        if (r.published) {
          var p = el('p');
          p.style.fontSize = '12px';
          p.style.color = 'var(--text-faint)';
          p.style.marginTop = '6px';
          p.textContent = T('upd_published') + ': ' + r.published;
          notesBox.appendChild(p);
        }
      }

      function runCheck() {
        state.busy = true;
        checkBtn.disabled = true;
        paint();
        global.Update.check().then(function (r) {
          state.busy = false;
          state.res = r;
          checkBtn.disabled = false;
          paint();
          if (r.ok && !r.behind) global.UI.toast(T('upd_uptodate') + ' \u2014 ' + r.current, 'ok');
          else if (!r.ok) global.UI.toast(T('upd_cannot_check'), 'warn');
        });
      }

      checkBtn.addEventListener('click', runCheck);

      installBtn.addEventListener('click', function () {
        global.UI.toast(T('upd_reloading'), 'ok');
        global.Update.install();
      });

      paint();
      /* Ask straight away: opening the tool *is* the request to check. */
      runCheck();

      return frag;
    }
  });

  Tools.register({
    id: 'printhub', group: 'records', icon: 'print', accent: '#5c6a80',
    title: { en: 'Print & export', zh: '打印与导出' },
    desc: { en: 'Timetable, homework, calendar files', zh: '课程表、作业、日历文件' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('print'), 'print');
      var b = el('div', 'card__body');
      var grid = el('div', 'grid2');

      function action(icon, title, desc, fn) {
        var t = el('button', 'toolcard');
        t.type = 'button';
        var ic = el('div', 'toolcard__icon');
        ic.appendChild(global.UI.icon(icon, 18));
        t.appendChild(ic);
        t.appendChild(el('div', 'toolcard__name', title));
        t.appendChild(el('div', 'toolcard__desc', desc));
        t.addEventListener('click', fn);
        return t;
      }

      grid.appendChild(action('print', T('print_timetable'), T('timetable_full'), function () {
        printTimetable();
      }));
      grid.appendChild(action('print', T('print'), T('homework'), function () {
        printHomework();
      }));
      grid.appendChild(action('download', T('data_export_ics'), T('cal_events'), function () {
        exportIcs();
      }));
      grid.appendChild(action('download', T('fin_export_csv'), T('fin_title'), function () {
        exportCsv();
      }));
      grid.appendChild(action('download', T('data_download'), ZH() ? '完整备份文件' : 'Full backup file', function () {
        global.Data.download();
      }));
      grid.appendChild(action('print', T('report'), T('grades'), function () {
        global.App.go('tool', 'report');
      }));

      b.appendChild(grid);
      c.appendChild(b);
      frag.appendChild(c);

      function printTimetable() {
        var s = global.Store.settings();
        var periods = global.Store.all('periods').slice().sort(function (a, x) { return a.index - x.index; });
        var days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].slice(0, s.showWeekends ? 7 : 5);
        var esc = U.escapeHtml;
        var html = '<html><head><title>' + esc(T('print_timetable')) + '</title><style>' +
          'body{font-family:system-ui,sans-serif;padding:24px;color:#111}' +
          'h1{font-size:20px;margin:0 0 14px}table{border-collapse:collapse;width:100%}' +
          'th,td{border:1px solid #bbb;padding:7px 9px;font-size:12px;vertical-align:top}' +
          'th{background:#f1f4f9;text-align:left}.p{font-weight:700;white-space:nowrap}' +
          'small{color:#666;display:block;font-size:10px}</style></head><body>';
        html += '<h1>' + esc(T('print_timetable')) + ' — ' + esc(U.formatDateLong(U.today(), s.lang)) + '</h1><table><tr><th></th>';
        days.forEach(function (d) { html += '<th>' + esc(T('day_' + d)) + '</th>'; });
        html += '</tr>';
        periods.forEach(function (p) {
          html += '<tr><td class="p">' + esc(T('period')) + ' ' + esc(p.index) + '<small>' + esc(p.start || '') + '–' + esc(p.end || '') + '</small></td>';
          for (var d = 0; d < days.length; d++) {
            var cells = global.Store.all('timetable').filter(function (x) { return x.day === d && x.periodId === p.id; });
            var cellHtml = cells.filter(function (x) { return x && x.subjectId; }).map(function (e) {
              var wk = (e.week === 'A' || e.week === 'B') ? (' (' + (ZH() ? '第' + e.week + '周' : 'Wk ' + e.week) + ')') : '';
              return U.escapeHtml(global.Store.subjectName(e.subjectId) + wk) + (e.room ? '<small>' + U.escapeHtml(e.room) + '</small>' : '');
            }).join('<hr style="border:0;border-top:1px dashed #ccc;margin:3px 0">');
            html += '<td>' + cellHtml + '</td>';
          }
          html += '</tr>';
        });
        html += '</table></body></html>';
        openPrint(html);
      }

      function printHomework() {
        var list = global.Store.all('homework').filter(function (h) { return h.status !== 'done'; });
        list.sort(function (a, b) { return (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : 1; });
        var esc = U.escapeHtml;
        var html = '<html><head><title>' + esc(T('homework')) + '</title><style>' +
          'body{font-family:system-ui,sans-serif;padding:24px;color:#111}h1{font-size:20px}' +
          'table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:6px 9px;font-size:12px}' +
          'th{background:#f1f4f9;text-align:left}</style></head><body>';
        html += '<h1>' + esc(T('homework')) + ' — ' + esc(U.formatDateLong(U.today(), global.Store.settings().lang)) + '</h1><table>';
        html += '<tr><th>' + esc(T('title')) + '</th><th>' + esc(T('subject')) + '</th><th>' + esc(T('hw_category')) + '</th><th>' + esc(T('hw_due')) + '</th><th>' + esc(T('hw_priority')) + '</th></tr>';
        list.forEach(function (h) {
          html += '<tr><td>' + esc(h.title) + '</td><td>' + esc(global.Store.subjectName(h.subjectId) || '') +
            '</td><td>' + esc(global.Forms.catLabel(h.category)) + '</td><td>' + esc(h.dueDate || '') +
            '</td><td>' + esc(global.Forms.priorityLabel(h.priority)) + '</td></tr>';
        });
        html += '</table></body></html>';
        openPrint(html);
      }

      function openPrint(html) {
        var w = window.open('', '_blank');
        if (!w) {
          U.download('sams-planner-print.html', html, 'text/html');
          global.UI.toast(T('toast_saved'), 'ok');
          return;
        }
        w.document.write(html);
        w.document.close();
        setTimeout(function () { try { w.print(); } catch (e) {} }, 400);
      }

      function exportIcs() {
        var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sams Planner//EN', 'CALSCALE:GREGORIAN'];
        function dt(key, time) {
          return key.replace(/-/g, '') + (time ? 'T' + time.replace(':', '') + '00' : '');
        }
        global.Store.all('events').forEach(function (e) {
          lines.push('BEGIN:VEVENT');
          lines.push('UID:' + e.id + '@sams-planner');
          lines.push('SUMMARY:' + String(e.title || '').replace(/[\n,;]/g, ' '));
          if (e.startTime) {
            lines.push('DTSTART:' + dt(e.date, e.startTime));
            lines.push('DTEND:' + dt(e.endDate || e.date, e.endTime || e.startTime));
          } else {
            lines.push('DTSTART;VALUE=DATE:' + dt(e.date));
            lines.push('DTEND;VALUE=DATE:' + dt(U.addDays(e.endDate || e.date, 1)));
          }
          if (e.location) lines.push('LOCATION:' + String(e.location).replace(/[\n,;]/g, ' '));
          if (e.note) lines.push('DESCRIPTION:' + String(e.note).replace(/[\n]/g, '\\n'));
          lines.push('END:VEVENT');
        });
        global.Store.all('homework').forEach(function (h) {
          if (!h.dueDate) return;
          lines.push('BEGIN:VEVENT');
          lines.push('UID:' + h.id + '@sams-planner');
          lines.push('SUMMARY:' + String(h.title || '').replace(/[\n,;]/g, ' ') + ' (' + global.Forms.catLabel(h.category) + ')');
          lines.push('DTSTART;VALUE=DATE:' + dt(h.dueDate));
          lines.push('DTEND;VALUE=DATE:' + dt(U.addDays(h.dueDate, 1)));
          lines.push('END:VEVENT');
        });
        lines.push('END:VCALENDAR');
        U.download('sams-planner-' + U.today() + '.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
        global.UI.toast(T('toast_saved'), 'ok');
      }

      function exportCsv() {
        var rows = [['Title', 'Subject', 'Category', 'Priority', 'Assigned', 'Due', 'Finished', 'Status', 'Score', 'Max', 'Percent', 'Letter', 'Tags', 'Labels', 'Estimate(min)']];
        global.Store.all('homework').forEach(function (h) {
          var pct = global.CALC.percentOf(h.score);
          rows.push([
            h.title, global.Store.subjectName(h.subjectId) || '', h.category, h.priority || '',
            h.assignedDate || '', h.dueDate || '', h.completedAt || '', h.status,
            h.score && h.score.value !== undefined ? h.score.value : (h.score && h.score.letter) || '',
            h.score && h.score.max !== undefined ? h.score.max : '',
            pct === null ? '' : U.round(pct, 2),
            global.CALC.letterOfScore(h.score, h.category) || '',
            (h.tags || []).join(' '), (h.labels || []).join(' '), h.estMinutes || ''
          ]);
        });
        var csv = rows.map(function (r) {
          return r.map(function (c) {
            var s = String(c === undefined || c === null ? '' : c);
            return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
          }).join(',');
        }).join('\r\n');
        U.download('sams-planner-homework-' + U.today() + '.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
        global.UI.toast(T('toast_saved'), 'ok');
      }

      return frag;
    }
  });

  /* ================================================================== */
  /* LEARNING                                                            */
  /* ================================================================== */

  Tools.register({
    id: 'notes', group: 'learn', icon: 'note', accent: '#0b7285',
    title: { en: 'Class notes', zh: '课堂笔记' },
    desc: { en: 'Searchable notes by subject', zh: '按科目记录并可搜索的笔记' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('notes'), 'note');
      var h = c.querySelector('.card__head');

      var q = document.createElement('input');
      q.className = 'input';
      q.placeholder = T('search');
      q.style.maxWidth = '190px';
      h.appendChild(q);

      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('notes_new');
      add.addEventListener('click', function () { openEditor(null); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var listWrap = el('div', 'grid2');
      b.appendChild(listWrap);

      function renderList() {
        listWrap.innerHTML = '';
        var filter = q.value.toLowerCase();
        var notes = global.Store.all('notes').filter(function (n) {
          if (!filter) return true;
          return (n.title + ' ' + n.body).toLowerCase().indexOf(filter) >= 0;
        }).sort(function (a, x) { return (x.updatedAt || '') < (a.updatedAt || '') ? -1 : 1; });

        if (!notes.length) {
          listWrap.appendChild(global.UI.empty(T('notes_empty'), T('notes_new'), function () { openEditor(null); }));
          return;
        }
        notes.forEach(function (n) {
          var t = el('div', 'card');
          t.style.cursor = 'pointer';
          var th = el('div', 'card__head');
          var tt = el('div', 'card__title');
          var dot = el('span', 'task__dot');
          dot.style.background = n.subjectId ? global.Store.subjectColor(n.subjectId) : 'var(--text-faint)';
          tt.appendChild(dot);
          tt.appendChild(document.createTextNode(n.title || '—'));
          th.appendChild(tt);
          t.appendChild(th);
          var tb = el('div', 'card__body');
          var p = el('p', '', (n.body || '').slice(0, 220) + ((n.body || '').length > 220 ? '…' : ''));
          p.style.fontSize = '13px';
          p.style.color = 'var(--text-dim)';
          p.style.whiteSpace = 'pre-wrap';
          tb.appendChild(p);
          var meta = el('div', 'subjrow__meta');
          meta.style.marginTop = '8px';
          meta.textContent = (n.subjectId ? global.Store.subjectName(n.subjectId) : T('unassigned')) + SEP(' · ') +
            U.formatDateShort(n.date || U.today(), global.Store.settings().lang);
          tb.appendChild(meta);
          t.appendChild(tb);
          t.addEventListener('click', function () { openEditor(n); });
          listWrap.appendChild(t);
        });
      }

      function openEditor(note) {
        var isNew = !note;
        var form = el('div', 'formgrid');
        var subjects = global.Store.activeSubjects();
        var fT = global.UI.field({ label: T('title'), name: 'title', value: note ? note.title : '', autofocus: true, wide: true });
        var fS = global.UI.field({
          label: T('subject'), name: 'subjectId', type: 'select', value: note ? note.subjectId : '',
          options: [{ value: '', label: '— ' + T('unassigned') + ' —' }].concat(
            subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
        });
        var fD = global.UI.field({ label: T('date'), name: 'date', type: 'date', value: note ? note.date : U.today() });
        var fB = global.UI.field({ label: T('note'), name: 'body', type: 'textarea', rows: 12, value: note ? note.body : '', wide: true });
        form.appendChild(fT);
        form.appendChild(global.UI.row([fS, fD]));
        form.appendChild(fB);

        var acts = [{ label: T('cancel') }];
        if (note) {
          acts.push({
            label: T('delete'), kind: 'ghost', onClick: function () {
              global.Store.remove('notes', note.id);
              global.App.refresh();
              return true;
            }
          });
        }
        acts.push({
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            if (!v.title && !v.body) return false;
            var payload = {
              title: v.title || (v.body || '').slice(0, 40),
              subjectId: v.subjectId, date: v.date || U.today(),
              body: v.body || '', updatedAt: new Date().toISOString()
            };
            if (isNew) global.Store.add('notes', payload);
            else { Object.keys(payload).forEach(function (k) { note[k] = payload[k]; }); global.Store.put('notes', note); }
            renderList();
            global.UI.toast(T('toast_saved'), 'ok');
            return true;
          }
        });
        global.UI.dialog({ title: isNew ? T('notes_new') : T('edit'), body: form, size: 'lg', actions: acts });
      }

      q.addEventListener('input', U.debounce(renderList, 220));
      renderList();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'flashcards', group: 'learn', icon: 'cards', accent: '#8b5cf6',
    title: { en: 'Flashcards', zh: '记忆卡' },
    desc: { en: 'Spaced-repetition revision cards', zh: '间隔重复复习卡片' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__flash || (global.__flash = { queue: null, idx: 0, flipped: false, subjectId: '' });

      var c = card(T('flashcards'), 'cards');
      var h = c.querySelector('.card__head');

      var subjSel = document.createElement('select');
      subjSel.className = 'input';
      subjSel.style.maxWidth = '170px';
      subjSel.appendChild(new Option(T('all'), ''));
      global.Store.activeSubjects().forEach(function (x) {
        var o = new Option(global.Store.subjectName(x.id), x.id);
        if (st.subjectId === x.id) o.selected = true;
        subjSel.appendChild(o);
      });
      subjSel.addEventListener('change', function () { st.subjectId = subjSel.value; st.queue = null; st.idx = 0; global.App.refresh(); });
      h.appendChild(subjSel);

      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('flash_new');
      add.addEventListener('click', function () { openEditor(null); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '14px';

      var all = global.Store.all('flashcards').filter(function (x) {
        return !st.subjectId || x.subjectId === st.subjectId;
      });
      var due = all.filter(function (x) { return !x.due || x.due <= U.today(); });

      /* A new day starts a new queue; cards added or falling due since the
         queue was built join at the end. Graded cards leave the queue in
         grade(), so the session ends at "All caught up". */
      if (st.day !== U.today()) { st.queue = null; st.idx = 0; st.day = U.today(); }
      if (!st.queue) st.queue = due.map(function (x) { return x.id; });
      st.queue = st.queue.filter(function (id) {
        var cardObj = global.Store.get('flashcards', id);
        return cardObj && (!st.subjectId || cardObj.subjectId === st.subjectId);
      });
      due.forEach(function (x) { if (st.queue.indexOf(x.id) < 0) st.queue.push(x.id); });

      var tiles = el('div', 'grid3');
      [['tile', T('flashcards'), String(all.length)],
       ['tile', T('flash_due'), String(due.length)],
       ['tile tile--ok', T('flash_stats'), String(all.filter(function (x) { return (x.box || 0) >= 4; }).length)]].forEach(function (p) {
        var t = el('div', p[0]);
        t.appendChild(el('div', 'tile__label', p[1]));
        t.appendChild(el('div', 'tile__value', p[2]));
        tiles.appendChild(t);
      });
      b.appendChild(tiles);

      if (!all.length) {
        if (global.I18N.skin()) b.appendChild(global.UI.empty(T('gn_no_cards'), T('flash_new'), function () { openEditor(null); }, T('flash_empty')));
        else b.appendChild(global.UI.empty(T('flash_empty'), T('flash_new'), function () { openEditor(null); }));
      } else if (!st.queue.length) {
        b.appendChild(global.UI.empty(global.I18N.skin() ? T('gn_no_cards_due') : (ZH() ? '今天的卡片都复习完了 🎉' : 'All caught up for today 🎉'), T('pomodoro_reset'), function () {
          st.queue = all.map(function (x) { return x.id; });
          st.idx = 0;
          global.App.refresh();
        }));
      } else {
        if (st.idx >= st.queue.length) st.idx = 0;
        var current = global.Store.get('flashcards', st.queue[st.idx]);
        var cardWrap = el('div', 'flash' + (st.flipped ? ' is-flipped' : ''));
        var inner = el('div', 'flash__inner');
        var front = el('div', 'flash__face');
        front.textContent = current.front;
        var back = el('div', 'flash__face flash__face--back');
        back.textContent = current.back;
        inner.appendChild(front);
        inner.appendChild(back);
        cardWrap.appendChild(inner);
        cardWrap.addEventListener('click', function () {
          st.flipped = !st.flipped;
          cardWrap.classList.toggle('is-flipped', st.flipped);
          gradeRow.style.display = st.flipped ? 'flex' : 'none';
        });
        b.appendChild(cardWrap);

        var progress = el('div');
        progress.style.display = 'flex';
        progress.style.flexWrap = 'wrap';
        progress.style.alignItems = 'center';
        progress.style.gap = '10px';
        progress.appendChild(el('span', 'subjrow__meta', (st.idx + 1) + ' / ' + st.queue.length));
        var bar = global.UI.bar((st.idx) / st.queue.length * 100);
        progress.appendChild(bar);
        if (current.subjectId) progress.appendChild(el('span', 'chip chip--outline', global.Store.subjectName(current.subjectId)));
        progress.appendChild(el('span', 'chip', T('flash_box', { n: (current.box || 0) + 1 })));
        b.appendChild(progress);

        var gradeRow = el('div', 'hstack');
        gradeRow.style.display = st.flipped ? 'flex' : 'none';
        gradeRow.style.justifyContent = 'center';
        [['again', 'flash_again', 0], ['hard', 'flash_hard', 1], ['good', 'flash_good', 2], ['easy', 'flash_easy', 3]].forEach(function (g) {
          var btn = el('button', 'btn' + (g[2] >= 2 ? ' btn--primary' : ''));
          btn.type = 'button';
          btn.textContent = T(g[1]);
          btn.addEventListener('click', function () { grade(current, g[2]); });
          gradeRow.appendChild(btn);
        });
        b.appendChild(gradeRow);

        var editRow = el('div', 'hstack');
        editRow.style.justifyContent = 'center';
        var eb = el('button', 'btn btn--sm btn--ghost', T('edit'));
        eb.type = 'button';
        eb.addEventListener('click', function () { openEditor(current); });
        editRow.appendChild(eb);
        var db = el('button', 'btn btn--sm btn--ghost', T('delete'));
        db.type = 'button';
        db.addEventListener('click', function () {
          global.Store.remove('flashcards', current.id);
          st.queue.splice(st.idx, 1);
          st.flipped = false;
          global.App.refresh();
        });
        editRow.appendChild(db);
        b.appendChild(editRow);

        function grade(cd, level) {
          /* Number(): a synced "3" + 1 used to make "31". */
          var box = Number(cd.box) || 0;
          var intervals = [0, 1, 3, 7, 16, 35];
          if (level === 0) box = 0;
          else if (level === 1) box = Math.max(0, box);
          else if (level === 2) box = box + 1;
          else box = box + 2;
          box = U.clamp(box, 0, intervals.length - 1);
          global.Store.patch('flashcards', cd.id, {
            box: box,
            due: U.addDays(U.today(), intervals[box]),
            lastReviewed: U.today(),
            reviews: (cd.reviews || 0) + 1
          });
          /* Done with this card for the session, unless it is due again today
             ("Again"), in which case it comes back at the end of the queue. */
          var at = st.queue.indexOf(cd.id);
          if (at >= 0) st.queue.splice(at, 1);
          if (intervals[box] === 0) st.queue.push(cd.id);
          st.idx = at >= 0 ? at : st.idx;
          st.flipped = false;
          global.App.refresh();
        }
      }

      function openEditor(cd) {
        var isNew = !cd;
        var form = el('div', 'formgrid');
        var subjects = global.Store.activeSubjects();
        var fS = global.UI.field({
          label: T('subject'), name: 'subjectId', type: 'select', value: cd ? cd.subjectId : '',
          options: [{ value: '', label: '— ' + T('unassigned') + ' —' }].concat(
            subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
        });
        var fF = global.UI.field({ label: T('flash_front'), name: 'front', type: 'textarea', rows: 3, value: cd ? cd.front : '', autofocus: true, wide: true });
        var fB = global.UI.field({ label: T('flash_back'), name: 'back', type: 'textarea', rows: 3, value: cd ? cd.back : '', wide: true });
        form.appendChild(fS);
        form.appendChild(fF);
        form.appendChild(fB);
        var bulk = el('p', '', ZH() ? '小提示：正面和背面都可以一次输入多张卡，用 --- 分隔。' : 'Tip: paste several cards at once — separate them with ---.');
        bulk.style.fontSize = '12.5px';
        bulk.style.color = 'var(--text-faint)';
        form.appendChild(bulk);

        global.UI.dialog({
          title: isNew ? T('flash_new') : T('edit'),
          body: form, size: 'md',
          actions: [{ label: T('cancel') }, {
            label: T('save'), primary: true, onClick: function () {
              var v = global.UI.readFields(form);
              var frontTxt = String(v.front || '').trim();
              var backTxt = String(v.back || '').trim();
              if (!frontTxt || !backTxt) {
                global.UI.toast(ZH() ? '请同时填写正面和背面内容' : 'Enter both front and back text', 'warn');
                return false;
              }
              var fronts = frontTxt.split(/\n?---\n?/).map(function (s) { return s.trim(); }).filter(Boolean);
              var backs = backTxt.split(/\n?---\n?/).map(function (s) { return s.trim(); }).filter(Boolean);
              if (isNew && (fronts.length > 1 || backs.length > 1)) {
                /* Unequal lists made cards with a blank side, and a missing
                   --- shifts every later pair; ask for matching lists. */
                if (fronts.length !== backs.length) {
                  global.UI.toast(T('flash_bulk_mismatch', { a: fronts.length, b: backs.length }), 'error');
                  return false;
                }
                var n = Math.max(fronts.length, backs.length);
                for (var i = 0; i < n; i++) {
                  global.Store.add('flashcards', {
                    subjectId: v.subjectId, front: fronts[i] || '', back: backs[i] || '',
                    box: 0, due: U.today(), reviews: 0
                  });
                }
              } else if (isNew) {
                global.Store.add('flashcards', { subjectId: v.subjectId, front: frontTxt, back: backTxt, box: 0, due: U.today(), reviews: 0 });
              } else {
                global.Store.patch('flashcards', cd.id, { subjectId: v.subjectId, front: frontTxt, back: backTxt });
              }
              st.queue = null;
              global.App.refresh();
              return true;
            }
          }]
        });
      }

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'vocab', group: 'learn', icon: 'cards', accent: '#d6336c',
    title: { en: 'Vocabulary builder', zh: '词汇本' },
    desc: { en: 'Word, meaning and example', zh: '单词、释义与例句' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('vocab'), 'cards');
      var h = c.querySelector('.card__head');
      var q = document.createElement('input');
      q.className = 'input';
      q.placeholder = T('search');
      q.style.maxWidth = '170px';
      h.appendChild(q);
      var add = el('button', 'btn btn--sm btn--primary');
      add.type = 'button';
      add.textContent = '+ ' + T('add');
      add.addEventListener('click', function () { openEditor(null); });
      h.appendChild(add);

      var b = el('div', 'card__body');
      var table = el('div', 'kv');
      b.appendChild(table);

      function renderList() {
        table.innerHTML = '';
        var filter = q.value.toLowerCase();
        var words = global.Store.all('vocab').filter(function (w) {
          if (!filter) return true;
          return (w.word + ' ' + w.meaning).toLowerCase().indexOf(filter) >= 0;
        }).sort(function (a, x) { return (a.word || '') < (x.word || '') ? -1 : 1; });
        if (!words.length) {
          table.appendChild(global.UI.empty(T('empty'), T('add'), function () { openEditor(null); }));
          return;
        }
        words.forEach(function (w) {
          var r = el('div', 'kv__row');
          r.style.cursor = 'pointer';
          var wd = el('span');
          wd.style.fontWeight = '700';
          wd.style.minWidth = '110px';
          wd.textContent = w.word;
          r.appendChild(wd);
          var mm = el('span');
          mm.style.flex = '1 1 120px';
          mm.style.minWidth = '0';
          mm.style.color = 'var(--text-dim)';
          mm.textContent = w.meaning;
          r.appendChild(mm);
          if (w.subjectId) {
            var dot = el('span', 'task__dot');
            dot.style.background = global.Store.subjectColor(w.subjectId);
            r.appendChild(dot);
          }
          var sp = el('button', 'iconbtn');
          sp.type = 'button';
          sp.title = 'Speak';
          sp.appendChild(global.UI.icon('bell', 14));
          sp.addEventListener('click', function (e) {
            e.stopPropagation();
            if (global.speechSynthesis && typeof global.SpeechSynthesisUtterance !== 'undefined') {
              var u2 = new global.SpeechSynthesisUtterance(w.word);
              u2.lang = 'en-GB';
              global.speechSynthesis.speak(u2);
            }
          });
          r.appendChild(sp);
          r.addEventListener('click', function () { openEditor(w); });
          table.appendChild(r);
        });
      }

      function openEditor(w) {
        var isNew = !w;
        var form = el('div', 'formgrid');
        var subjects = global.Store.activeSubjects();
        var fW = global.UI.field({ label: ZH() ? '单词' : 'Word', name: 'word', value: w ? w.word : '', autofocus: true });
        var fM = global.UI.field({ label: ZH() ? '释义' : 'Meaning', name: 'meaning', value: w ? w.meaning : '' });
        var fS = global.UI.field({
          label: T('subject'), name: 'subjectId', type: 'select', value: w ? w.subjectId : '',
          options: [{ value: '', label: '— ' + T('unassigned') + ' —' }].concat(
            subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
        });
        var fE = global.UI.field({ label: ZH() ? '例句' : 'Example', name: 'example', type: 'textarea', value: w ? w.example : '', wide: true });
        form.appendChild(global.UI.row([fW, fM]));
        form.appendChild(fS);
        form.appendChild(fE);

        var acts = [{ label: T('cancel') }];
        if (w) acts.push({ label: T('delete'), kind: 'ghost', onClick: function () { global.Store.remove('vocab', w.id); renderList(); return true; } });
        acts.push({
          label: T('save'), primary: true, onClick: function () {
            var v = global.UI.readFields(form);
            var wTxt = String(v.word || '').trim();
            if (!wTxt) return false;
            var payload = { word: wTxt, meaning: String(v.meaning || '').trim(), example: String(v.example || '').trim(), subjectId: v.subjectId };
            if (isNew) { payload.added = U.today(); global.Store.add('vocab', payload); }
            else global.Store.patch('vocab', w.id, payload);
            renderList();
            return true;
          }
        });
        global.UI.dialog({ title: isNew ? T('add') : T('edit'), body: form, size: 'md', actions: acts });
      }

      q.addEventListener('input', U.debounce(renderList, 200));
      renderList();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ---- Formula sheet ---- */
  var FORMULAS = [
    { g: { en: 'Algebra', zh: '代数' }, items: [
      ['(a+b)\u00B2', 'a\u00B2 + 2ab + b\u00B2'],
      ['(a\u2212b)\u00B2', 'a\u00B2 \u2212 2ab + b\u00B2'],
      ['a\u00B2 \u2212 b\u00B2', '(a+b)(a\u2212b)'],
      ['Quadratic', 'x = (\u2212b \u00B1 \u221A(b\u00B2\u22124ac)) / 2a'],
      ['Discriminant', '\u0394 = b\u00B2 \u2212 4ac'],
      ['Log product', 'log(ab) = log a + log b'],
      ['Log power', 'log(a\u207F) = n log a'],
      ['AP nth term', 'a\u2099 = a + (n\u22121)d'],
      ['AP sum', 'S\u2099 = n/2 (2a + (n\u22121)d)'],
      ['GP nth term', 'a\u2099 = ar\u207F\u207B\u00B9'],
      ['GP sum', 'S\u2099 = a(1\u2212r\u207F)/(1\u2212r)']
    ] },
    { g: { en: 'Geometry', zh: '几何' }, items: [
      ['Circle area', '\u03C0r\u00B2'],
      ['Circumference', '2\u03C0r'],
      ['Arc length', 'r\u03B8'],
      ['Sector area', '\u00BDr\u00B2\u03B8'],
      ['Sphere volume', '4/3 \u03C0r\u00B3'],
      ['Sphere surface', '4\u03C0r\u00B2'],
      ['Cylinder volume', '\u03C0r\u00B2h'],
      ['Cone volume', '\u2153\u03C0r\u00B2h'],
      ['Triangle area', '\u00BDab sin C'],
      ['Sine rule', 'a/sin A = b/sin B'],
      ['Cosine rule', 'a\u00B2 = b\u00B2 + c\u00B2 \u2212 2bc cos A']
    ] },
    { g: { en: 'Physics', zh: '物理' }, items: [
      ['Speed', 'v = d / t'],
      ['Acceleration', 'a = \u0394v / \u0394t'],
      ['Newton II', 'F = ma'],
      ['Weight', 'W = mg'],
      ['Kinetic energy', 'E\u2096 = \u00BDmv\u00B2'],
      ['GPE', 'E\u209A = mgh'],
      ['Work', 'W = Fd cos\u03B8'],
      ['Power', 'P = W / t'],
      ['Density', '\u03C1 = m / V'],
      ['Pressure', 'P = F / A'],
      ['Ohm', 'V = IR'],
      ['Electrical power', 'P = VI = I\u00B2R'],
      ['Wave speed', 'v = f\u03BB'],
      ['Moment', 'M = Fd'],
      ['Efficiency', '\u03B7 = useful / total \u00D7 100%']
    ] },
    { g: { en: 'Chemistry', zh: '化学' }, items: [
      ['Moles', 'n = m / M'],
      ['Concentration', 'c = n / V'],
      ['Ideal gas', 'pV = nRT'],
      ['Gas at STP', '1 mol = 22.4 L'],
      ['% yield', 'actual / theoretical \u00D7 100'],
      ['Avogadro', '6.022 \u00D7 10\u00B2\u00B3 mol\u207B\u00B9']
    ] },
    { g: { en: 'Statistics', zh: '统计' }, items: [
      ['Mean', '\u03A3x / n'],
      ['Variance', '\u03A3(x\u2212x\u0304)\u00B2 / n'],
      ['Standard deviation', '\u221A variance'],
      ['z-score', '(x \u2212 \u03BC) / \u03C3'],
      ['Probability', 'favourable / total']
    ] }
  ];

  Tools.register({
    id: 'formulas', group: 'learn', icon: 'note', accent: '#2b8a3e',
    title: { en: 'Formula sheet', zh: '公式速查' },
    desc: { en: 'Algebra, geometry, physics, chemistry', zh: '代数、几何、物理、化学公式' },
    render: function () {
      var frag = document.createDocumentFragment();
      var wrap = el('div', 'stack');
      FORMULAS.forEach(function (sec) {
        var c = card(Tools.label(sec.g), 'note');
        var b = el('div', 'card__body');
        var kv = el('div', 'kv');
        sec.items.forEach(function (it) {
          var r = el('div', 'kv__row');
          var k = el('span', 'kv__k');
          k.style.minWidth = '130px';
          k.style.fontWeight = '600';
          k.textContent = it[0];
          r.appendChild(k);
          var v = el('span', 'kv__v');
          v.style.fontFamily = 'var(--mono)';
          v.style.fontSize = '13.5px';
          v.textContent = it[1];
          r.appendChild(v);
          kv.appendChild(r);
        });
        b.appendChild(kv);
        c.appendChild(b);
        wrap.appendChild(c);
      });
      frag.appendChild(wrap);
      return frag;
    }
  });

  /* ---- Periodic table ---- */
  var ELEMENTS_RAW = '1,H,Hydrogen,1.008,nonmetal;2,He,Helium,4.0026,noble;3,Li,Lithium,6.94,alkali;4,Be,Beryllium,9.0122,alkaline;5,B,Boron,10.81,metalloid;6,C,Carbon,12.011,nonmetal;7,N,Nitrogen,14.007,nonmetal;8,O,Oxygen,15.999,nonmetal;9,F,Fluorine,18.998,halogen;10,Ne,Neon,20.180,noble;11,Na,Sodium,22.990,alkali;12,Mg,Magnesium,24.305,alkaline;13,Al,Aluminium,26.982,post;14,Si,Silicon,28.085,metalloid;15,P,Phosphorus,30.974,nonmetal;16,S,Sulfur,32.06,nonmetal;17,Cl,Chlorine,35.45,halogen;18,Ar,Argon,39.948,noble;19,K,Potassium,39.098,alkali;20,Ca,Calcium,40.078,alkaline;21,Sc,Scandium,44.956,transition;22,Ti,Titanium,47.867,transition;23,V,Vanadium,50.942,transition;24,Cr,Chromium,51.996,transition;25,Mn,Manganese,54.938,transition;26,Fe,Iron,55.845,transition;27,Co,Cobalt,58.933,transition;28,Ni,Nickel,58.693,transition;29,Cu,Copper,63.546,transition;30,Zn,Zinc,65.38,transition;31,Ga,Gallium,69.723,post;32,Ge,Germanium,72.630,metalloid;33,As,Arsenic,74.922,metalloid;34,Se,Selenium,78.971,nonmetal;35,Br,Bromine,79.904,halogen;36,Kr,Krypton,83.798,noble;37,Rb,Rubidium,85.468,alkali;38,Sr,Strontium,87.62,alkaline;39,Y,Yttrium,88.906,transition;40,Zr,Zirconium,91.224,transition;41,Nb,Niobium,92.906,transition;42,Mo,Molybdenum,95.95,transition;43,Tc,Technetium,98,transition;44,Ru,Ruthenium,101.07,transition;45,Rh,Rhodium,102.91,transition;46,Pd,Palladium,106.42,transition;47,Ag,Silver,107.87,transition;48,Cd,Cadmium,112.41,transition;49,In,Indium,114.82,post;50,Sn,Tin,118.71,post;51,Sb,Antimony,121.76,metalloid;52,Te,Tellurium,127.60,metalloid;53,I,Iodine,126.90,halogen;54,Xe,Xenon,131.29,noble;55,Cs,Caesium,132.91,alkali;56,Ba,Barium,137.33,alkaline;57,La,Lanthanum,138.91,lanthanide;58,Ce,Cerium,140.12,lanthanide;59,Pr,Praseodymium,140.91,lanthanide;60,Nd,Neodymium,144.24,lanthanide;61,Pm,Promethium,145,lanthanide;62,Sm,Samarium,150.36,lanthanide;63,Eu,Europium,151.96,lanthanide;64,Gd,Gadolinium,157.25,lanthanide;65,Tb,Terbium,158.93,lanthanide;66,Dy,Dysprosium,162.50,lanthanide;67,Ho,Holmium,164.93,lanthanide;68,Er,Erbium,167.26,lanthanide;69,Tm,Thulium,168.93,lanthanide;70,Yb,Ytterbium,173.05,lanthanide;71,Lu,Lutetium,174.97,lanthanide;72,Hf,Hafnium,178.49,transition;73,Ta,Tantalum,180.95,transition;74,W,Tungsten,183.84,transition;75,Re,Rhenium,186.21,transition;76,Os,Osmium,190.23,transition;77,Ir,Iridium,192.22,transition;78,Pt,Platinum,195.08,transition;79,Au,Gold,196.97,transition;80,Hg,Mercury,200.59,transition;81,Tl,Thallium,204.38,post;82,Pb,Lead,207.2,post;83,Bi,Bismuth,208.98,post;84,Po,Polonium,209,post;85,At,Astatine,210,halogen;86,Rn,Radon,222,noble;87,Fr,Francium,223,alkali;88,Ra,Radium,226,alkaline;89,Ac,Actinium,227,actinide;90,Th,Thorium,232.04,actinide;91,Pa,Protactinium,231.04,actinide;92,U,Uranium,238.03,actinide;93,Np,Neptunium,237,actinide;94,Pu,Plutonium,244,actinide;95,Am,Americium,243,actinide;96,Cm,Curium,247,actinide;97,Bk,Berkelium,247,actinide;98,Cf,Californium,251,actinide;99,Es,Einsteinium,252,actinide;100,Fm,Fermium,257,actinide;101,Md,Mendelevium,258,actinide;102,No,Nobelium,259,actinide;103,Lr,Lawrencium,266,actinide;104,Rf,Rutherfordium,267,transition;105,Db,Dubnium,268,transition;106,Sg,Seaborgium,269,transition;107,Bh,Bohrium,270,transition;108,Hs,Hassium,269,transition;109,Mt,Meitnerium,278,transition;110,Ds,Darmstadtium,281,transition;111,Rg,Roentgenium,282,transition;112,Cn,Copernicium,285,transition;113,Nh,Nihonium,286,post;114,Fl,Flerovium,289,post;115,Mc,Moscovium,290,post;116,Lv,Livermorium,293,post;117,Ts,Tennessine,294,halogen;118,Og,Oganesson,294,noble';

  var ELEMENTS = ELEMENTS_RAW.split(';').map(function (s) {
    var p = s.split(',');
    return { z: +p[0], sym: p[1], name: p[2], mass: +p[3], cat: p[4] };
  });

  var CAT_COLORS = {
    alkali: '#e8590c', alkaline: '#d98324', transition: '#3b82f6', post: '#0f9d8f',
    metalloid: '#5c940d', nonmetal: '#2b8a3e', halogen: '#9c36b5', noble: '#8b5cf6',
    lanthanide: '#d6336c', actinide: '#0b7285'
  };

  Tools.register({
    id: 'elements', group: 'learn', icon: 'grid', accent: '#0b7285',
    title: { en: 'Periodic table', zh: '元素周期表' },
    desc: { en: 'All 118 elements, searchable', zh: '全部 118 种元素速查' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('elements'), 'grid');
      var h = c.querySelector('.card__head');
      var q = document.createElement('input');
      q.className = 'input';
      q.placeholder = T('search');
      q.style.maxWidth = '200px';
      h.appendChild(q);
      var b = el('div', 'card__body periodic');
      q.setAttribute('aria-label', T('elements'));
      var help = el('div', 'periodic__help', ZH() ? '横向滑动查看完整周期表' + SEP(' · ') + '点击元素查看详情' : 'Scroll horizontally to explore' + SEP(' · ') + 'select an element for details');
      b.appendChild(help);
      var scroller = el('div', 'periodic__scroll');
      scroller.tabIndex = 0;
      scroller.setAttribute('role', 'region');
      scroller.setAttribute('aria-label', T('elements'));
      var grid = el('div', 'periodic__grid');
      scroller.appendChild(grid);
      b.appendChild(scroller);
      var count = el('div', 'periodic__count');
      count.setAttribute('aria-live', 'polite');
      b.appendChild(count);

      function position(e) {
        if (e.z === 1) return { group: 1, period: 1 };
        if (e.z === 2) return { group: 18, period: 1 };
        if (e.z <= 10) return { group: e.z <= 4 ? e.z - 2 : e.z + 8, period: 2 };
        if (e.z <= 18) return { group: e.z <= 12 ? e.z - 10 : e.z, period: 3 };
        if (e.z <= 36) return { group: e.z - 18, period: 4 };
        if (e.z <= 54) return { group: e.z - 36, period: 5 };
        if (e.z <= 56) return { group: e.z - 54, period: 6 };
        if (e.z <= 71) return { group: e.z - 54, period: 9 };
        if (e.z <= 86) return { group: e.z - 68, period: 6 };
        if (e.z <= 88) return { group: e.z - 86, period: 7 };
        if (e.z <= 103) return { group: e.z - 86, period: 10 };
        return { group: e.z - 100, period: 7 };
      }
      for (var g = 1; g <= 18; g++) {
        var gh = el('div', 'periodic__group', String(g));
        gh.style.gridColumn = String(g + 1); gh.style.gridRow = '1';
        grid.appendChild(gh);
      }
      for (var p = 1; p <= 7; p++) {
        var ph = el('div', 'periodic__period', String(p));
        ph.style.gridColumn = '1'; ph.style.gridRow = String(p + 1);
        grid.appendChild(ph);
      }
      [[6, '57–71'], [7, '89–103']].forEach(function (s) {
        var marker = el('div', 'periodic__marker');
        marker.style.gridColumn = '4'; marker.style.gridRow = String(s[0] + 1);
        marker.appendChild(el('span', '', s[1]));
        marker.appendChild(el('small', '', s[0] === 6 ? 'La–Lu' : 'Ac–Lr'));
        grid.appendChild(marker);
      });
      [[9, '57–71'], [10, '89–103']].forEach(function (s) {
        var label = el('div', 'periodic__period periodic__period--series', s[1]);
        label.style.gridColumn = '1'; label.style.gridRow = String(s[0] + 1);
        grid.appendChild(label);
      });
      ELEMENTS.forEach(function (e) {
        var pos = position(e);
        var cell = el('button', 'periodic__element');
        cell.type = 'button';
        cell.dataset.z = String(e.z);
        cell.dataset.category = e.cat;
        cell.style.gridColumn = String(pos.group + 1);
        cell.style.gridRow = String(pos.period + 1);
        cell.style.setProperty('--element-color', CAT_COLORS[e.cat] || 'var(--accent)');
        cell.setAttribute('aria-label', e.z + ' ' + e.name + ' ' + e.sym);
        cell.appendChild(el('span', 'periodic__number', String(e.z)));
        cell.appendChild(el('strong', 'periodic__symbol', e.sym));
        cell.appendChild(el('span', 'periodic__name', e.name));
        cell.appendChild(el('span', 'periodic__mass', String(e.mass)));
        cell.addEventListener('click', function () { show(e); });
        grid.appendChild(cell);
      });
      function renderList() {
        var filter = q.value.trim().toLowerCase();
        var matches = 0;
        grid.querySelectorAll('.periodic__element').forEach(function (cell) {
          var e = ELEMENTS[Number(cell.dataset.z) - 1];
          var match = !filter || (e.name + ' ' + e.sym + ' ' + e.z).toLowerCase().indexOf(filter) >= 0;
          cell.classList.toggle('is-dimmed', !match);
          cell.classList.toggle('is-match', !!filter && match);
          cell.setAttribute('aria-pressed', filter && match ? 'true' : 'false');
          if (match) matches++;
        });
        count.textContent = ZH() ? matches + ' / 118 种元素' : matches + ' / 118 elements';
      }

      function show(e) {
        var body = el('div', 'kv');
        [['Atomic number', e.z], ['Symbol', e.sym], ['Name', e.name], ['Atomic mass', e.mass + ' u'],
         ['Category', e.cat], ['Protons / electrons', e.z], ['Neutrons (rounded)', Math.round(e.mass) - e.z]].forEach(function (p) {
          var r = el('div', 'kv__row');
          r.appendChild(el('span', 'kv__k', p[0]));
          r.appendChild(el('span', 'kv__v', String(p[1])));
          body.appendChild(r);
        });
        global.UI.dialog({
          title: e.z + SEP(' · ') + e.name + ' (' + e.sym + ')',
          body: body, size: 'sm',
          actions: [{ label: T('close') }]
        });
      }

      q.addEventListener('input', U.debounce(renderList, 180));
      renderList();
      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'cite', group: 'learn', icon: 'note', accent: '#5c6a80',
    title: { en: 'Citation maker', zh: '引用生成器' },
    desc: { en: 'MLA, APA and Harvard references', zh: 'MLA、APA、Harvard 引用格式' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__cite || (global.__cite = { style: 'mla', type: 'book', author: '', title: '', container: '', year: '', publisher: '', url: '', accessed: U.today(), pages: '' });

      var c = card(T('cite'), 'note');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var seg = el('div', 'segmented');
      seg.style.maxWidth = '300px';
      [['mla', 'MLA'], ['apa', 'APA'], ['harvard', 'Harvard']].forEach(function (o) {
        var btn = el('button', null, o[1]);
        btn.type = 'button';
        if (st.style === o[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () { st.style = o[0]; global.App.refresh(); });
        seg.appendChild(btn);
      });
      b.appendChild(seg);

      var typeSeg = el('div', 'segmented');
      typeSeg.style.maxWidth = '400px';
      [['book', ZH() ? '书籍' : 'Book'], ['web', ZH() ? '网页' : 'Website'], ['journal', ZH() ? '期刊' : 'Journal']].forEach(function (o) {
        var btn = el('button', null, o[1]);
        btn.type = 'button';
        if (st.type === o[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () { st.type = o[0]; global.App.refresh(); });
        typeSeg.appendChild(btn);
      });
      b.appendChild(typeSeg);

      var form = el('div', 'formgrid');
      function f(label, key, ph) {
        var x = global.UI.field({ label: label, value: st[key], placeholder: ph });
        x._input.addEventListener('input', function () { st[key] = x._input.value; render(); });
        return x;
      }
      form.appendChild(f(ZH() ? '作者' : 'Author', 'author', 'Smith, John'));
      form.appendChild(f(ZH() ? '标题' : 'Title', 'title', ''));
      if (st.type === 'book') {
        form.appendChild(global.UI.row([f(ZH() ? '出版社' : 'Publisher', 'publisher'), f(ZH() ? '年份' : 'Year', 'year')]));
      } else if (st.type === 'journal') {
        form.appendChild(global.UI.row([f(ZH() ? '期刊名' : 'Journal', 'container'), f(ZH() ? '页码' : 'Pages', 'pages')]));
        form.appendChild(f(ZH() ? '年份' : 'Year', 'year'));
      } else {
        form.appendChild(global.UI.row([f(ZH() ? '网站' : 'Website', 'container'), f(ZH() ? '年份' : 'Year', 'year')]));
        form.appendChild(f('URL', 'url'));
        form.appendChild(f(ZH() ? '访问日期' : 'Accessed', 'accessed', 'YYYY-MM-DD'));
      }
      b.appendChild(form);

      var out = el('div', 'banner');
      out.style.display = 'block';
      out.style.fontFamily = 'var(--mono)';
      out.style.fontSize = '13px';
      out.style.whiteSpace = 'pre-wrap';
      b.appendChild(out);

      var copyBtn = el('button', 'btn btn--sm');
      copyBtn.type = 'button';
      copyBtn.textContent = T('copy');
      copyBtn.addEventListener('click', function () {
        var txt = out.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(
            function () { global.UI.toast(T('toast_copied'), 'ok'); },
            function () { global.UI.toast(txt, 'ok'); }
          );
        } else global.UI.toast(txt, 'ok');
      });
      b.appendChild(copyBtn);

      function render() {
        var a = String(st.author || '').trim();
        var t = String(st.title || '').trim();
        var cont = String(st.container || '').trim();
        var pub = String(st.publisher || '').trim();
        var yr = String(st.year || '').trim();
        var pg = String(st.pages || '').trim();
        var url = String(st.url || '').trim();
        var acc = String(st.accessed || '').trim();
        var parts = [];
        if (st.style === 'mla') {
          if (a) parts.push(a + '.');
          if (st.type === 'book') {
            if (t) parts.push(t + '.');
            var tail = [pub, yr].filter(Boolean).join(', ');
            if (tail) parts.push(tail + '.');
          } else if (st.type === 'journal') {
            if (t) parts.push('"' + t + '."');
            var jtail = [cont, yr, pg ? 'pp. ' + pg : ''].filter(Boolean).join(', ');
            if (jtail) parts.push(jtail + '.');
          } else {
            if (t) parts.push('"' + t + '."');
            var wtail = [cont, yr, url].filter(Boolean).join(', ');
            if (wtail) parts.push(wtail + '.');
            if (acc) parts.push('Accessed ' + acc + '.');
          }
        } else if (st.style === 'apa') {
          if (a) parts.push(a);
          parts.push('(' + (yr || 'n.d.') + ').');
          if (t) parts.push(t + '.');
          if (st.type === 'book') {
            if (pub) parts.push(pub + '.');
          } else if (st.type === 'journal') {
            var apaJ = [cont, pg].filter(Boolean).join(', ');
            if (apaJ) parts.push(apaJ + '.');
          } else {
            if (cont) parts.push(cont + '.');
            if (url) parts.push('Retrieved from ' + url);
          }
        } else {
          if (a) parts.push(a);
          parts.push('(' + (yr || 'n.d.') + ')');
          if (st.type === 'book') {
            if (t) parts.push(t + '.');
            if (pub) parts.push(pub + '.');
          } else if (st.type === 'journal') {
            var hJ = [t ? '\u2018' + t + '\u2019' : '', cont, pg].filter(Boolean).join(', ');
            if (hJ) parts.push(hJ + '.');
          } else {
            if (t) parts.push(t + '.');
            if (url) parts.push('Available at: ' + url);
            if (acc) parts.push('(Accessed: ' + acc + ').');
          }
        }
        out.textContent = parts.join(' ').replace(/\s+/g, ' ').trim() || '—';
      }
      render();

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'wordcount', group: 'learn', icon: 'note', accent: '#3b82f6',
    title: { en: 'Essay tool', zh: '写作助手' },
    desc: { en: 'Word count and reading time', zh: '字数统计与阅读时长' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__wc || (global.__wc = { text: '' });
      var c = card(T('wordcount'), 'note');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var ta = document.createElement('textarea');
      ta.className = 'input';
      ta.rows = 12;
      ta.placeholder = ZH() ? '在这里粘贴或输入你的文章…' : 'Paste or type your essay here…';
      ta.value = st.text;
      b.appendChild(ta);

      var out = el('div', 'grid4');
      b.appendChild(out);

      function run() {
        st.text = ta.value;
        var text = st.text;
        var cjkRe = /[\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff\uac00-\ud7af]/g;
        var cjk = (text.match(cjkRe) || []).length;
        var latinPart = text.replace(cjkRe, ' ').trim();
        var latinWords = latinPart ? latinPart.split(/\s+/).filter(function (w) { return /[A-Za-z0-9]/.test(w); }).length : 0;
        var words = latinWords + cjk;
        var chars = text.length;
        var charsNoSpace = text.replace(/\s/g, '').length;
        var sentences = (text.match(/[.!?。！？]+/g) || []).length || (words ? 1 : 0);
        var paragraphs = text.split(/\n+/).filter(function (s) { return s.trim(); }).length;
        var readMin = (latinWords + cjk / 2) / 200;
        var speakMin = (latinWords + cjk / 2) / 130;

        out.innerHTML = '';
        function tile(l, v, m) {
          var t = el('div', 'tile');
          t.appendChild(el('div', 'tile__label', l));
          t.appendChild(el('div', 'tile__value', v));
          if (m) t.appendChild(el('div', 'tile__meta', m));
          return t;
        }
        out.appendChild(tile(ZH() ? '词数' : 'Words', String(words)));
        out.appendChild(tile(ZH() ? '字符' : 'Characters', String(chars), charsNoSpace + ' ' + (ZH() ? '不含空格' : 'no spaces')));
        out.appendChild(tile(ZH() ? '句数' : 'Sentences', String(sentences), paragraphs + ' ' + (ZH() ? '段' : 'paragraphs')));
        out.appendChild(tile(ZH() ? '阅读时长' : 'Reading time', U.round(readMin, 1) + ' min', (ZH() ? '朗读 ' : 'aloud ') + U.round(speakMin, 1) + ' min'));
      }
      ta.addEventListener('input', U.debounce(run, 220));
      run();

      var actions = el('div', 'hstack');
      if (global.AI && global.AI.available && global.AI.available()) {
        var aiBtn = el('button', 'btn btn--sm btn--soft');
        aiBtn.type = 'button';
        aiBtn.textContent = T('ai') + ' — ' + (ZH() ? '检查语法' : 'check grammar');
        aiBtn.addEventListener('click', function () {
          if (!st.text.trim()) { global.UI.toast(T('empty'), 'error'); return; }
          global.App.go('tool', 'ai');
          setTimeout(function () {
            var box = document.getElementById('ai-input');
            if (box) { box.value = (ZH() ? '检查这段英文的语法：\n\n' : 'Check the grammar in this piece of writing:\n\n') + st.text.slice(0, 3000); box.focus(); }
          }, 260);
        });
        actions.appendChild(aiBtn);
      }
      var cp = el('button', 'btn btn--sm');
      cp.type = 'button';
      cp.textContent = T('copy');
      cp.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(st.text).then(
            function () { global.UI.toast(T('toast_copied'), 'ok'); },
            function () { global.UI.toast(T('toast_failed'), 'error'); }
          );
        }
      });
      actions.appendChild(cp);
      b.appendChild(actions);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'quizgen', group: 'learn', icon: 'sparkle', accent: '#8b5cf6',
    title: { en: 'Practice question maker', zh: '练习题生成' },
    desc: { en: 'AI-written questions with answers', zh: 'AI 出题并附答案' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('quizgen'), 'sparkle');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      if (!(global.AI && global.AI.available())) {
        b.appendChild(aiUnavailable());
      }

      var form = el('div', 'formgrid');
      var fTopic = global.UI.field({ label: ZH() ? '主题' : 'Topic', value: '', placeholder: ZH() ? '例如：一元二次方程' : 'e.g. quadratic equations', wide: true });
      var fCount = global.UI.field({ label: ZH() ? '题数' : 'Questions', type: 'number', value: 5, min: 1, max: 20 });
      var fLevel = global.UI.field({
        label: ZH() ? '难度' : 'Level', type: 'select',
        options: [
          { value: '', label: ZH() ? '默认' : 'Default' },
          { value: 'foundation', label: ZH() ? '基础' : 'Foundation' },
          { value: 'intermediate', label: ZH() ? '进阶' : 'Intermediate' },
          { value: 'exam', label: ZH() ? '考试难度' : 'Exam level' }
        ]
      });
      form.appendChild(fTopic);
      form.appendChild(global.UI.row([fCount, fLevel]));
      b.appendChild(form);

      var out = el('div');
      out.style.whiteSpace = 'pre-wrap';
      out.style.fontSize = '14px';
      out.style.lineHeight = '1.6';
      b.appendChild(out);

      var go = el('button', 'btn btn--primary');
      go.type = 'button';
      go.textContent = T('calc_generate');
      go.disabled = !(global.AI && global.AI.available());
      go.addEventListener('click', function () {
        var topic = fTopic._input.value.trim();
        if (!topic) { global.UI.toast(ZH() ? '请输入主题' : 'Enter a topic', 'error'); return; }
        out.textContent = '';
        go.disabled = true;
        go.textContent = T('ai_thinking');
        global.AI.quiz(topic, Number(fCount._input.value) || 5, fLevel._input.value)
          .then(function (text) { out.textContent = text; })
          .catch(function (e) { out.textContent = (e && e.message) || 'Error'; })
          .then(function () { go.disabled = false; go.textContent = T('calc_generate'); });
      });
      b.appendChild(go);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* AI                                                                  */
  /* ================================================================== */
  function aiUnavailable() {
    var d = el('div', 'banner banner--warn');
    d.appendChild(global.UI.icon('warn', 16));
    d.appendChild(el('span', '', T('ai_signin')));
    return d;
  }

  Tools.register({
    id: 'ai', group: 'ai', icon: 'sparkle', accent: '#8b5cf6',
    title: { en: 'AI study helper', zh: 'AI 学习助手' },
    desc: { en: 'Explain, summarise, plan and quiz', zh: '讲解、总结、计划与出题' },
    render: function () {
      var st = global.__ai || (global.__ai = { messages: [], conversationId: null, busy: false });
      var frag = document.createDocumentFragment();
      var c = card(T('ai'), 'sparkle');
      var h = c.querySelector('.card__head');
      var clear = el('button', 'btn btn--sm btn--ghost', T('ai_clear'));
      clear.type = 'button';
      clear.addEventListener('click', function () {
        st.messages = [];
        st.conversationId = null;
        global.App.refresh();
      });
      h.appendChild(clear);

      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      if (!(global.AI && global.AI.available())) b.appendChild(aiUnavailable());

      var hint = el('p', '', T('ai_hint'));
      hint.style.fontSize = '12.5px';
      hint.style.color = 'var(--text-faint)';
      b.appendChild(hint);

      var log = el('div');
      log.style.display = 'flex';
      log.style.flexDirection = 'column';
      log.style.gap = '10px';
      log.style.maxHeight = '440px';
      log.style.overflowY = 'auto';
      log.style.padding = '4px 2px';
      b.appendChild(log);

      function bubble(role, text) {
        var d = el('div');
        d.style.padding = '10px 13px';
        d.style.borderRadius = '13px';
        d.style.fontSize = '14px';
        d.style.lineHeight = '1.6';
        d.style.whiteSpace = 'pre-wrap';
        d.style.maxWidth = '92%';
        if (role === 'user') {
          d.style.background = 'var(--accent)';
          d.style.color = '#fff';
          d.style.alignSelf = 'flex-end';
          d.style.borderBottomRightRadius = '5px';
        } else {
          d.style.background = 'var(--surface-2)';
          d.style.border = '1px solid var(--border)';
          d.style.alignSelf = 'flex-start';
          d.style.borderBottomLeftRadius = '5px';
        }
        d.textContent = text;
        log.appendChild(d);
        log.scrollTop = log.scrollHeight;
        return d;
      }

      if (!st.messages.length) {
        var sug = el('div', 'chips');
        ['ai_suggest_1', 'ai_suggest_2', 'ai_suggest_3', 'ai_suggest_4'].forEach(function (k) {
          sug.appendChild(global.UI.chip(T(k), { kind: 'outline', onClick: function () { send(T(k)); } }));
        });
        log.appendChild(sug);
      } else {
        st.messages.forEach(function (m) { bubble(m.role, m.content); });
      }

      var row = el('div', 'hstack');
      var ta = document.createElement('textarea');
      ta.id = 'ai-input';
      ta.className = 'input';
      ta.rows = 2;
      ta.placeholder = T('ai_placeholder');
      ta.style.flex = '1 1 260px';
      ta.addEventListener('keydown', function (e) {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(ta.value); }
      });
      row.appendChild(ta);

      var go = el('button', 'btn btn--primary');
      go.type = 'button';
      go.textContent = T('ai_ask');
      go.disabled = !(global.AI && global.AI.available());
      go.addEventListener('click', function () { send(ta.value); });
      row.appendChild(go);
      b.appendChild(row);

      var ctxRow = el('div', 'hstack');
      ctxRow.appendChild(global.UI.chip(T('ai_context'), {
        kind: 'outline',
        onClick: function () {
          var ctx = global.AI.workloadContext();
          ta.value = (ZH() ? '这是我目前的作业情况：\n' : 'Here is my current workload:\n') + ctx + (ZH() ? '\n\n请帮我制定今晚的复习计划。' : '\n\nPlease build me a plan for tonight.');
          ta.focus();
        }
      }));
      b.appendChild(ctxRow);

      function send(text) {
        text = String(text || '').trim();
        if (!text || st.busy || !(global.AI && global.AI.available())) return;
        if (!st.conversationId) st.conversationId = global.AI.newConversationId();
        ta.value = '';
        st.messages.push({ role: 'user', content: text });
        bubble('user', text);
        var target = bubble('assistant', '');
        st.busy = true;
        go.disabled = true;
        go.textContent = T('ai_thinking');

        /* Bounded context so the model always sees the recent thread. */
        var context = st.messages.slice(-12);
        global.AI.chat(context, {
          conversationId: st.conversationId,
          onDelta: function (chunk) {
            target.textContent += chunk;
            log.scrollTop = log.scrollHeight;
          }
        }).then(function (full) {
          st.messages.push({ role: 'assistant', content: full });
          st.messages = st.messages.slice(-24);
        }).catch(function (e) {
          target.textContent = (ZH() ? '出错了：' : 'Error: ') + ((e && (e.error && e.error.message || e.message)) || 'unknown');
          target.style.color = 'var(--danger)';
        }).then(function () {
          st.busy = false;
          go.disabled = !(global.AI && global.AI.available());
          go.textContent = T('ai_ask');
          log.scrollTop = log.scrollHeight;
        });
      }

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'summarize', group: 'ai', icon: 'sparkle', accent: '#0f9d8f',
    title: { en: 'Note summariser', zh: '笔记总结' },
    desc: { en: 'Turn notes into a revision sheet', zh: '把笔记变成复习提纲' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__summ || (global.__summ = { text: '' });
      var c = card(T('summarize'), 'sparkle');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      if (!(global.AI && global.AI.available())) b.appendChild(aiUnavailable());

      var sel = document.createElement('select');
      sel.className = 'input';
      sel.appendChild(new Option(ZH() ? '从我的笔记中选择…' : 'Pick one of my notes…', ''));
      global.Store.all('notes').forEach(function (n) {
        sel.appendChild(new Option(n.title, n.id));
      });
      sel.addEventListener('change', function () {
        var n = global.Store.get('notes', sel.value);
        if (n) { ta.value = n.body || ''; }
      });
      b.appendChild(sel);

      var ta = document.createElement('textarea');
      ta.className = 'input';
      ta.rows = 9;
      ta.placeholder = ZH() ? '粘贴要总结的笔记…' : 'Paste the notes to summarise…';
      ta.value = st.text;
      ta.addEventListener('input', function () { st.text = ta.value; });
      b.appendChild(ta);

      var go = el('button', 'btn btn--primary');
      go.type = 'button';
      go.textContent = T('ai_ask');
      go.disabled = !(global.AI && global.AI.available());
      var out = el('div');
      out.style.whiteSpace = 'pre-wrap';
      out.style.fontSize = '14px';
      out.style.lineHeight = '1.6';
      b.appendChild(go);
      b.appendChild(out);

      go.addEventListener('click', function () {
        var text = ta.value.trim();
        if (!text) { global.UI.toast(T('empty'), 'error'); return; }
        out.textContent = '';
        go.disabled = true;
        go.textContent = T('ai_thinking');
        global.AI.summarize(text)
          .then(function (r) { out.textContent = r; })
          .catch(function (e) { out.textContent = (e && e.message) || 'Error'; })
          .then(function () { go.disabled = !(global.AI && global.AI.available()); go.textContent = T('ai_ask'); });
      });

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  /* ================================================================== */
  /* UTILITIES                                                           */
  /* ================================================================== */
  Tools.register({
    id: 'picker', group: 'utility', icon: 'star', accent: '#e8590c',
    title: { en: 'Random picker', zh: '随机抽取' },
    desc: { en: 'Pick names or make groups', zh: '随机点名与分组' },
    render: function () {
      var frag = document.createDocumentFragment();
      var st = global.__picker || (global.__picker = { names: '', count: 1, groups: 2 });
      var c = card(T('picker'), 'star');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var ta = document.createElement('textarea');
      ta.className = 'input';
      ta.rows = 6;
      ta.placeholder = ZH() ? '每行一个名字' : 'One name per line';
      ta.value = st.names;
      ta.addEventListener('input', function () { st.names = ta.value; });
      b.appendChild(ta);

      var out = el('div', 'tile tile--accent');
      var ov = el('div', 'tile__value');
      out.appendChild(el('div', 'tile__label', T('calc_result')));
      out.appendChild(ov);
      b.appendChild(out);

      var row = el('div', 'hstack');
      var go = el('button', 'btn btn--primary', ZH() ? '抽取' : 'Pick');
      go.type = 'button';
      var grp = el('button', 'btn', ZH() ? '随机分组' : 'Make groups');
      grp.type = 'button';
      row.appendChild(go);
      row.appendChild(grp);
      b.appendChild(row);

      function names() {
        return st.names.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      }

      go.addEventListener('click', function () {
        var n = names();
        if (!n.length) { global.UI.toast(T('empty'), 'error'); return; }
        ov.style.flexDirection = '';
        ov.style.alignItems = '';
        ov.style.gap = '';
        ov.textContent = n[Math.floor(Math.random() * n.length)];
        if (navigator.vibrate) { try { navigator.vibrate(20); } catch (e) {} }
      });

      grp.addEventListener('click', function () {
        var n = names();
        if (n.length < 2) { global.UI.toast(T('empty'), 'error'); return; }
        var shuffled = n.slice();
        for (var i = shuffled.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
        }
        var k = U.clamp(Math.round(st.groups) || 2, 2, shuffled.length);
        var buckets = [];
        for (var g = 0; g < k; g++) buckets.push([]);
        shuffled.forEach(function (nm, idx) { buckets[idx % k].push(nm); });
        ov.innerHTML = '';
        ov.style.flexDirection = 'column';
        ov.style.alignItems = 'flex-start';
        ov.style.gap = '6px';
        buckets.forEach(function (bk, i) {
          var line = el('div');
          line.style.fontSize = '14px';
          line.style.fontWeight = '600';
          line.textContent = (ZH() ? '第 ' : 'Group ') + (i + 1) + ': ' + bk.join(', ');
          ov.appendChild(line);
        });
      });

      var gField = global.UI.field({ label: ZH() ? '分组数' : 'Groups', type: 'number', value: st.groups, min: 2, max: 12 });
      gField._input.addEventListener('input', function () { st.groups = Number(gField._input.value) || 2; });
      b.appendChild(gField);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'dice', group: 'utility', icon: 'grid', accent: '#5c940d',
    title: { en: 'Dice & random', zh: '骰子与随机数' },
    desc: { en: 'Dice rolls, coins and number ranges', zh: '掷骰、抛硬币与随机数' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('dice'), 'grid');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '13px';

      var out = el('div', 'tile tile--accent');
      var ov = el('div', 'tile__value');
      ov.style.fontSize = '40px';
      ov.textContent = '\u2014';
      out.appendChild(el('div', 'tile__label', T('calc_result')));
      out.appendChild(ov);
      b.appendChild(out);

      var grid = el('div', 'calctools');
      [['\uD83C\uDFB2 d6', 1, 6], ['\uD83C\uDFB2 d20', 1, 20], ['\uD83C\uDFB2 2d6', 2, 6], ['\uD83E\uDE99 ' + T('dice_coin'), 0, 1, 'coin']].forEach(function (d) {
        var btn = el('button', 'calctool');
        btn.type = 'button';
        btn.appendChild(el('div', 'calctool__name', d[0]));
        btn.addEventListener('click', function () {
          if (d[3] === 'coin') {
            ov.textContent = Math.random() < 0.5 ? T('dice_heads') : T('dice_tails');
            return;
          }
          var total = 0, rolls = [];
          for (var i = 0; i < d[1]; i++) {
            var r = Math.floor(Math.random() * d[2]) + 1;
            rolls.push(r);
            total += r;
          }
          ov.textContent = String(total) + (rolls.length > 1 ? '  (' + rolls.join(' + ') + ')' : '');
        });
        grid.appendChild(btn);
      });
      b.appendChild(grid);

      var row = el('div', 'hstack');
      var minF = global.UI.field({ label: T('dice_min'), type: 'number', value: 1 });
      var maxF = global.UI.field({ label: T('dice_max'), type: 'number', value: 100 });
      row.appendChild(minF);
      row.appendChild(maxF);
      var goBtn = el('button', 'btn btn--primary', ZH() ? '生成' : 'Generate');
      goBtn.type = 'button';
      goBtn.style.alignSelf = 'flex-end';
      goBtn.addEventListener('click', function () {
        /* Only an empty or non-numeric field falls back to the default: 0 is a valid bound. */
        function bound(input, dflt) {
          var raw = String(input.value).trim(), n = Number(raw);
          return raw === '' || !isFinite(n) ? dflt : n;
        }
        var lo = bound(minF._input, 1), hi = bound(maxF._input, 100);
        if (hi < lo) { var t = lo; lo = hi; hi = t; }
        var a = Math.ceil(lo), b2 = Math.floor(hi);
        /* 1.5 to 1.7 holds no whole number; it used to answer 1 or 2. */
        if (b2 < a) { ov.textContent = '\u2014'; return; }
        ov.textContent = String(Math.floor(Math.random() * (b2 - a + 1)) + a);
      });
      row.appendChild(goBtn);
      b.appendChild(row);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  Tools.register({
    id: 'scratch', group: 'utility', icon: 'note', accent: '#8c99ad',
    title: { en: 'Scratchpad', zh: '随手记' },
    desc: { en: 'A quick note', zh: '便签' },
    render: function () {
      var frag = document.createDocumentFragment();
      var c = card(T('scratch'), 'note');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '10px';

      var ta = document.createElement('textarea');
      ta.className = 'input';
      ta.rows = 14;
      ta.placeholder = ZH() ? '随手记点什么…（自动保存并同步）' : 'Jot something down… (saved and synced automatically)';
      ta.value = global.Store.settings().scratch || '';
      ta.addEventListener('input', U.debounce(function () {
        global.Store.setSettings({ scratch: ta.value });
      }, 400));
      ta.addEventListener('blur', function () {
        global.Store.setSettings({ scratch: ta.value });
      });
      b.appendChild(ta);

      var meta = el('div', 'subjrow__meta');
      meta.textContent = (ZH() ? '自动保存' : 'Autosaved') + SEP(' · ') + T('sync_hint');
      b.appendChild(meta);

      c.appendChild(b);
      frag.appendChild(c);
      return frag;
    }
  });

  global.__learnToolsLoaded = true;
})(window);


/* === js/tools-extra.js === */
/* S-Planner — three tools added in V2.0.
 *
 *   graph     a function grapher that uses the calculator's own parser, so a
 *             plotted curve and a calculator answer can never disagree
 *   mistakes  a mistake log — the highest-yield revision object a student has
 *   essay     an essay outliner with a per-paragraph word budget
 */
(function (global) {
  'use strict';

  var Tools = global.Tools;
  var T = function (k, v) { return global.I18N.t(k, v); };
  var U = global.U;
  function ZH() { return global.I18N.getLang() === 'zh'; }
  function L(en, zh) { return ZH() ? zh : en; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  /* ================================================================== */
  /* 1. Function grapher                                                 */
  /* ================================================================== */
  Tools.register({
    id: 'graph', group: 'math', icon: 'chart', accent: '#2447f0',
    title: { en: 'Function grapher', zh: '函数绘图' },
    desc: { en: 'Plot any function', zh: '画出任意函数的图像' },
    render: function () {
      var frag = document.createDocumentFragment();

      var c = global.Views.card(L('Plot', '绘图'), 'chart');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '12px';

      var row = el('div', 'hstack');
      var fExpr = global.UI.field({
        label: L('y =', 'y ='),
        name: 'expr', value: 'sin(x)'
      });
      fExpr.style.flex = '1 1 180px';
      fExpr.style.minWidth = '0';
      row.appendChild(fExpr);

      var fMin = global.UI.field({ label: L('from', '从'), name: 'xmin', type: 'number', value: -10 });
      var fMax = global.UI.field({ label: L('to', '到'), name: 'xmax', type: 'number', value: 10 });
      fMin.style.maxWidth = '96px';
      fMax.style.maxWidth = '96px';
      row.appendChild(fMin);
      row.appendChild(fMax);
      b.appendChild(row);

      var presets = el('div', 'hstack');
      [['sin(x)', 'sin'], ['x^2', 'x²'], ['1/x', '1/x'], ['e^x', 'eˣ'], ['ln(x)', 'ln'], ['abs(x)', '|x|'], ['sqrt(x)', '√x']].forEach(function (p) {
        var chip = el('button', 'chip chip--btn', p[1]);
        chip.type = 'button';
        chip.addEventListener('click', function () {
          fExpr._input.value = p[0];
          draw();
        });
        presets.appendChild(chip);
      });
      b.appendChild(presets);

      var canvas = document.createElement('canvas');
      canvas.className = 'gcanvas';
      canvas.style.width = '100%';
      canvas.style.height = '320px';
      canvas.style.display = 'block';
      canvas.style.borderRadius = '12px';
      b.appendChild(canvas);

      var status = el('div', 'banner');
      b.appendChild(status);

      var zoomRow = el('div', 'hstack');
      [['\u2212', 1.6], ['+', 1 / 1.6]].forEach(function (z) {
        var btn = el('button', 'btn btn--sm', z[0]);
        btn.type = 'button';
        btn.addEventListener('click', function () {
          var a = numOr(fMin._input.value, -10);
          var m = numOr(fMax._input.value, 10);
          var mid = (a + m) / 2, half = (m - a) / 2 * z[1];
          fMin._input.value = U.round(mid - half, 2);
          fMax._input.value = U.round(mid + half, 2);
          draw();
        });
        zoomRow.appendChild(btn);
      });
      var reset = el('button', 'btn btn--sm btn--soft', L('Reset', '重置'));
      reset.type = 'button';
      reset.addEventListener('click', function () {
        fMin._input.value = -10; fMax._input.value = 10; draw();
      });
      zoomRow.appendChild(reset);
      zoomRow.appendChild(el('div', 'spacer'));
      var read = el('span', 'chip chip--outline', '');
      zoomRow.appendChild(read);
      b.appendChild(zoomRow);

      c.appendChild(b);
      frag.appendChild(c);

      function css(name, fallback) {
        try {
          var v = getComputedStyle(document.documentElement).getPropertyValue(name);
          return (v || '').trim() || fallback;
        } catch (e) { return fallback; }
      }

      /* 0 is a valid bound; only an empty or non-numeric field uses the default. */
      function numOr(v, dflt) {
        var raw = String(v === undefined || v === null ? '' : v).trim(), n = Number(raw);
        return raw === '' || !isFinite(n) ? dflt : n;
      }

      /* Plot in radians whatever the calculator's DEG/RAD/GRA setting is:
         x is a real-number axis, and sin(x) on [-10, 10] in degrees is a
         nearly straight line. */
      function evalRad(ast, scope) {
        var SC = global.SCICALC, mode = SC.angleMode;
        SC.angleMode = 'RAD';
        try { return SC.evaluate(ast, scope); }
        finally { SC.angleMode = mode; }
      }

      function draw() {
        var src = String(fExpr._input.value || '').trim();
        var xmin = numOr(fMin._input.value, -10);
        var xmax = numOr(fMax._input.value, 10);
        if (xmax <= xmin) { xmax = xmin + 1; fMax._input.value = xmax; }

        var ast = null, err = '';
        try { ast = global.SCICALC.compile(src); }
        catch (e) { err = e.message || String(e); }

        var dpr = global.devicePixelRatio || 1;
        var w = canvas.clientWidth || 640;
        var h = 320;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        var ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        var ink = css('--text', '#14161a');
        var faint = css('--border', 'rgba(20,22,26,.10)');
        var accent = css('--accent', '#2447f0');

        var N = 640, pts = [], ymin = Infinity, ymax = -Infinity;
        if (ast) {
          for (var i = 0; i < N; i++) {
            var x = xmin + (xmax - xmin) * i / (N - 1);
            var y = null;
            try {
              var v = evalRad(ast, { x: x });
              if (typeof v === 'number' && isFinite(v)) y = v;
            } catch (e) { y = null; }
            pts.push({ x: x, y: y });
            if (y !== null) { if (y < ymin) ymin = y; if (y > ymax) ymax = y; }
          }
        }

        if (!isFinite(ymin) || !isFinite(ymax)) { ymin = -1; ymax = 1; }
        if (ymax - ymin < 1e-9) { ymin -= 1; ymax += 1; }
        var pad = (ymax - ymin) * 0.12;
        ymin -= pad; ymax += pad;
        /* Keep an absurd spike from flattening the whole curve. */
        var cap = 1e6;
        if (ymin < -cap) ymin = -cap;
        if (ymax > cap) ymax = cap;

        function sx(x) { return (x - xmin) / (xmax - xmin) * w; }
        function sy(y) { return h - (y - ymin) / (ymax - ymin) * h; }

        ctx.lineWidth = 1;
        ctx.strokeStyle = faint;
        for (var g = 0; g <= 8; g++) {
          var gx = Math.round(w * g / 8) + 0.5;
          ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
          var gy = Math.round(h * g / 8) + 0.5;
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
        }

        ctx.strokeStyle = ink;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.4;
        if (xmin <= 0 && xmax >= 0) {
          ctx.beginPath(); ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), h); ctx.stroke();
        }
        if (ymin <= 0 && ymax >= 0) {
          ctx.beginPath(); ctx.moveTo(0, sy(0)); ctx.lineTo(w, sy(0)); ctx.stroke();
        }
        ctx.globalAlpha = 1;

        if (ast) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2.2;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          var started = false, prevY = null;
          var jump = (ymax - ymin) * 4;
          var signJump = (ymax - ymin) * 0.45;
          for (var p = 0; p < pts.length; p++) {
            var pt = pts[p];
            var poleBreak = prevY !== null && pt.y !== null && ((prevY * pt.y < 0 && Math.abs(pt.y - prevY) > signJump) || Math.abs(pt.y - prevY) > jump);
            if (pt.y === null || poleBreak) {
              started = false;
            }
            if (pt.y !== null) {
              var X = sx(pt.x), Y = sy(pt.y);
              if (!started) { ctx.moveTo(X, Y); started = true; }
              else ctx.lineTo(X, Y);
            }
            prevY = pt.y;
          }
          ctx.stroke();
        }

        if (err) {
          status.className = 'banner banner--warn';
          status.textContent = L('Cannot plot: ', '无法绘制：') + err;
          read.textContent = '';
        } else {
          status.className = 'banner banner--ok';
          status.textContent = L('y = ', 'y = ') + src + global.I18N.sep('   ·   ') + 'x \u2208 [' + U.round(xmin, 2) + ', ' + U.round(xmax, 2) + ']';
          var probe = null;
          try { probe = evalRad(ast, { x: 1 }); } catch (e) { probe = null; }
          read.textContent = (probe === null || !isFinite(probe)) ? '' : 'y(1) = ' + U.round(probe, 4);
        }
      }

      fExpr._input.addEventListener('input', draw);
      fMin._input.addEventListener('change', draw);
      fMax._input.addEventListener('change', draw);
      if (global.__graphResizeHandler) global.removeEventListener('resize', global.__graphResizeHandler);
      global.__graphResizeHandler = U.debounce(function () {
        if (!document.contains(canvas)) {
          global.removeEventListener('resize', global.__graphResizeHandler);
          global.__graphResizeHandler = null;
          return;
        }
        draw();
      }, 120);
      global.addEventListener('resize', global.__graphResizeHandler);
      setTimeout(draw, 0);
      return frag;
    }
  });

  /* ================================================================== */
  /* 2. Mistake log                                                      */
  /* ================================================================== */
  Tools.register({
    id: 'mistakes', group: 'learn', icon: 'flag', accent: '#c2410c',
    title: { en: 'Mistake log', zh: '错题本' },
    desc: { en: 'Every mistake and its fix', zh: '错题与订正' },
    render: function (ctx) {
      var frag = document.createDocumentFragment();
      var filter = ctx.mistakeFilter || 'open';

      var c = global.Views.card(L('Add a mistake', '记录一道错题'), 'flag');
      var b = el('div', 'card__body');
      var form = el('div', 'formgrid');

      var subjects = global.Store.activeSubjects();
      var fSub = global.UI.field({
        label: T('subject'), name: 'subjectId', type: 'select',
        options: [{ value: '', label: L('No subject', '未分类') }].concat(
          subjects.map(function (x) { return { value: x.id, label: global.Store.subjectName(x.id) }; }))
      });
      var fTopic = global.UI.field({ label: L('Topic', '考点'), name: 'topic', placeholder: L('e.g. completing the square', '例如：配方法') });
      var fWrong = global.UI.field({ label: L('What went wrong', '错在哪'), name: 'wrong', type: 'textarea', rows: 2 });
      var fFix = global.UI.field({ label: L('The fix', '正确的做法'), name: 'fix', type: 'textarea', rows: 2 });

      form.appendChild(global.UI.row([fSub, fTopic]));
      form.appendChild(fWrong);
      form.appendChild(fFix);
      b.appendChild(form);

      var actions = el('div', 'hstack');
      actions.style.marginTop = '12px';
      var save = el('button', 'btn btn--primary', L('Save mistake', '保存'));
      save.type = 'button';
      save.addEventListener('click', function () {
        var v = global.UI.readFields(form);
        if (!String(v.topic || '').trim() && !String(v.wrong || '').trim()) {
          global.UI.toast(L('Give it a topic first', '先写一个考点'), 'warn');
          return;
        }
        global.Store.add('mistakes', {
          subjectId: v.subjectId || '', topic: String(v.topic || '').trim(),
          wrong: String(v.wrong || '').trim(), fix: String(v.fix || '').trim(),
          date: U.today(), reviewed: false
        });
        /* A formgrid is a div, not a <form> — there is no reset() to call. */
        [fSub, fTopic, fWrong, fFix].forEach(function (f) {
          if (!f || !f._input) return;
          f._input.value = f._input.tagName === 'SELECT' ? '' : '';
        });
        global.App.refresh();
      });
      actions.appendChild(save);
      b.appendChild(actions);
      c.appendChild(b);
      frag.appendChild(c);

      /* ---- list ---- */
      var all = global.Store.all('mistakes').slice().sort(function (x, y) {
        return String(y.date).localeCompare(String(x.date));
      });
      var open = all.filter(function (m) { return !m.reviewed; });

      var stat = el('div', 'bento');
      [[L('Logged', '已记录'), all.length], [L('Still shaky', '还没掌握'), open.length], [L('Fixed', '已掌握'), all.length - open.length]].forEach(function (s) {
        var t = el('div', 'tile bento__w4');
        t.appendChild(el('div', 'tile__label', s[0]));
        t.appendChild(el('div', 'tile__value', String(s[1])));
        stat.appendChild(t);
      });
      frag.appendChild(stat);

      var lc = global.Views.card(L('Your mistakes', '错题列表'), 'book');
      var lh = lc.querySelector('.card__head');
      var seg = el('div', 'btn-group');
      [['open', L('Still shaky', '未掌握')], ['all', L('All', '全部')]].forEach(function (o) {
        var btn = el('button', null, o[1]);
        btn.type = 'button';
        if (filter === o[0]) btn.classList.add('is-active');
        btn.addEventListener('click', function () { ctx.mistakeFilter = o[0]; global.App.refresh(); });
        seg.appendChild(btn);
      });
      lh.appendChild(seg);

      var lb = el('div', 'card__body card__body--flush');
      var list = (filter === 'open' ? open : all);
      if (!list.length) {
        lb.appendChild(global.UI.empty(L('Nothing logged yet. Every mistake you write down is one you stop repeating.', '还没有记录。写下一道错题，就少错一次。')));
      } else {
        list.forEach(function (m) {
          var row = el('div', 'mkrow');
          var dot = el('span', 'mkrow__dot');
          dot.style.background = m.subjectId ? global.Store.subjectColor(m.subjectId) : 'var(--text-faint)';
          row.appendChild(dot);

          var main = el('div', 'mkrow__main');
          main.appendChild(el('div', 'mkrow__topic', m.topic || L('Untitled', '未命名')));
          var meta = el('div', 'mkrow__meta');
          if (m.subjectId) meta.appendChild(el('span', 'chip chip--outline', global.Store.subjectName(m.subjectId)));
          meta.appendChild(el('span', '', U.formatDateShort(m.date, global.Store.settings().lang)));
          main.appendChild(meta);
          if (m.wrong) main.appendChild(el('div', 'mkrow__wrong', m.wrong));
          if (m.fix) main.appendChild(el('div', 'mkrow__fix', m.fix));
          row.appendChild(main);

          var toggle = el('button', 'btn btn--sm' + (m.reviewed ? ' btn--soft' : ''), m.reviewed ? L('Fixed', '已掌握') : L('Mark fixed', '标记掌握'));
          toggle.type = 'button';
          toggle.addEventListener('click', function () {
            global.Store.patch('mistakes', m.id, { reviewed: !m.reviewed });
            global.App.refresh();
          });
          row.appendChild(toggle);

          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.setAttribute('aria-label', T('delete'));
          del.appendChild(global.UI.icon('trash', 15));
          del.addEventListener('click', function () {
            global.UI.confirm({ message: T('delete') + '?', danger: true }).then(function (okv) {
              if (!okv) return;
              global.Store.remove('mistakes', m.id);
              global.App.refresh();
            });
          });
          row.appendChild(del);
          lb.appendChild(row);
        });
      }
      lc.appendChild(lb);
      frag.appendChild(lc);
      return frag;
    }
  });

  /* ================================================================== */
  /* 3. Essay outliner                                                   */
  /* ================================================================== */
  Tools.register({
    id: 'essay', group: 'learn', icon: 'note', accent: '#0f766e',
    title: { en: 'Essay outliner', zh: '作文提纲' },
    desc: { en: 'Thesis, evidence and a word budget per paragraph', zh: '论点、论据，以及每段该写多少字' },
    render: function () {
      var frag = document.createDocumentFragment();

      var c = global.Views.card(L('New outline', '新建提纲'), 'note');
      var b = el('div', 'card__body');
      b.style.display = 'flex';
      b.style.flexDirection = 'column';
      b.style.gap = '12px';

      var form = el('div', 'formgrid');
      var fTitle = global.UI.field({ label: L('Title', '题目'), name: 'title', placeholder: L('e.g. Was the Cold War inevitable?', '例如：冷战是否不可避免？') });
      var fThesis = global.UI.field({ label: L('Thesis', '中心论点'), name: 'thesis', placeholder: L('One sentence you can defend', '一句话，你能站得住的观点'), wide: true });
      var fWords = global.UI.field({ label: L('Word target', '目标字数'), name: 'words', type: 'number', value: 800, min: 100, step: 50 });
      var fParas = global.UI.field({ label: L('Paragraphs', '段落数'), name: 'paras', type: 'number', value: 4, min: 2, max: 8, step: 1 });
      form.appendChild(fTitle);
      form.appendChild(fThesis);
      form.appendChild(global.UI.row([fWords, fParas]));
      b.appendChild(form);

      var budget = el('div', 'banner');
      b.appendChild(budget);

      var blocks = el('div', 'essayblocks');
      b.appendChild(blocks);

      var saveRow = el('div', 'hstack');
      var save = el('button', 'btn btn--primary', L('Save outline', '保存提纲'));
      save.type = 'button';
      saveRow.appendChild(save);
      saveRow.appendChild(el('div', 'spacer'));
      b.appendChild(saveRow);

      c.appendChild(b);
      frag.appendChild(c);

      var rows = [];

      function budgetFor(i, n, total) {
        /* For 2 paragraphs split 50/50; for 3+ reserve ~15% each for intro/conclusion. */
        if (n <= 1) return total;
        if (n === 2) return i === 0 ? Math.round(total * 0.5) : total - Math.round(total * 0.5);
        var body = Math.max(0, n - 2);
        var intro = Math.round(total * 0.15);
        var conclusion = Math.round(total * 0.15);
        var each = body ? Math.round((total - intro - conclusion) / body) : 0;
        if (i === 0) return intro;
        if (i === n - 1) return conclusion;
        return each;
      }

      function updateBudgets() {
        var total = Math.max(100, Number(fWords._input.value) || 800);
        var n = rows.length;
        rows.forEach(function (r, i) {
          if (r.budgetEl) r.budgetEl.textContent = '\u2248 ' + budgetFor(i, n, total) + ' ' + L('words', '字');
        });
      }

      function rebuild() {
        var prev = rows.map(function (r) {
          return { claim: r.claim.value, ev: r.ev.value, link: r.link.value };
        });
        var total = Math.max(100, Number(fWords._input.value) || 800);
        var n = Math.max(2, Math.min(8, Math.round(Number(fParas._input.value)) || 4));
        blocks.innerHTML = '';
        rows = [];
        for (var i = 0; i < n; i++) {
          var block = el('div', 'eblock');
          var head = el('div', 'eblock__head');
          var kind = i === 0 ? L('Introduction', '开头') : (i === n - 1 ? L('Conclusion', '结尾') : L('Body', '主体') + ' ' + i);
          head.appendChild(el('span', 'eblock__no', String(i + 1)));
          head.appendChild(el('span', 'eblock__kind', kind));
          var budgetEl = el('span', 'eblock__budget', '\u2248 ' + budgetFor(i, n, total) + ' ' + L('words', '字'));
          head.appendChild(budgetEl);
          block.appendChild(head);

          var savedRow = prev[i] || {};
          var claim = el('textarea', 'input eblock__claim');
          claim.rows = 2;
          claim.placeholder = L('Claim — what this paragraph proves', '分论点——这一段要证明什么');
          claim.value = savedRow.claim || '';
          block.appendChild(claim);

          var ev = el('textarea', 'input eblock__ev');
          ev.rows = 2;
          ev.placeholder = L('Evidence — quote, figure, event', '论据——引文、数据、事件');
          ev.value = savedRow.ev || '';
          block.appendChild(ev);

          var link = el('textarea', 'input eblock__link');
          link.rows = 1;
          link.placeholder = L('Link back to the thesis', '回扣中心论点');
          link.value = savedRow.link || '';
          block.appendChild(link);

          blocks.appendChild(block);
          rows.push({ claim: claim, ev: ev, link: link, budgetEl: budgetEl });
        }
        budget.className = 'banner banner--ok';
        budget.textContent = L('Every paragraph has a budget. Write to the number, not to the page.',
          '每一段都有字数预算。按数字写，不要凭感觉写。');
      }

      fWords._input.addEventListener('input', updateBudgets);
      fParas._input.addEventListener('change', rebuild);
      rebuild();

      save.addEventListener('click', function () {
        var v = global.UI.readFields(form);
        if (!String(v.title || '').trim()) {
          global.UI.toast(L('Give the essay a title', '先写一个题目'), 'warn');
          return;
        }
        var paras = rows.map(function (r, i) {
          return { claim: r.claim.value, evidence: r.ev.value, link: r.link.value, budget: budgetFor(i, rows.length, Number(v.words) || 800) };
        });
        global.Store.add('essays', {
          title: String(v.title || '').trim(),
          thesis: String(v.thesis || '').trim(),
          words: Number(v.words) || 800,
          paragraphs: paras,
          date: U.today()
        });
        global.App.refresh();
      });

      /* ---- saved outlines ---- */
      var saved = global.Store.all('essays').slice().sort(function (x, y) { return String(y.date).localeCompare(String(x.date)); });
      if (saved.length) {
        var sc = global.Views.card(L('Saved outlines', '已保存的提纲'), 'book');
        var sb = el('div', 'card__body card__body--flush');
        saved.forEach(function (e2) {
          var row = el('div', 'mkrow');
          var main = el('div', 'mkrow__main');
          main.appendChild(el('div', 'mkrow__topic', e2.title));
          var meta = el('div', 'mkrow__meta');
          meta.appendChild(el('span', 'chip chip--outline', String(e2.words) + ' ' + L('words', '字')));
          meta.appendChild(el('span', '', String((e2.paragraphs || []).length) + ' ' + L('paragraphs', '段')));
          meta.appendChild(el('span', '', U.formatDateShort(e2.date, global.Store.settings().lang)));
          main.appendChild(meta);
          if (e2.thesis) main.appendChild(el('div', 'mkrow__wrong', e2.thesis));
          row.appendChild(main);

          var del = el('button', 'iconbtn');
          del.type = 'button';
          del.setAttribute('aria-label', T('delete'));
          del.appendChild(global.UI.icon('trash', 15));
          del.addEventListener('click', function () {
            global.UI.confirm({ message: T('delete') + '?', danger: true }).then(function (okv) {
              if (!okv) return;
              global.Store.remove('essays', e2.id);
              global.App.refresh();
            });
          });
          row.appendChild(del);
          sb.appendChild(row);
        });
        sc.appendChild(sb);
        frag.appendChild(sc);
      }

      return frag;
    }
  });

})(window);




/* === js/transfer.js === */
/* S-Planner — File transfer station (文件中转站).
 *
 * The point of this tool is the thing cloud drives get wrong for a student:
 * you want the essay off the laptop and onto the phone, once, now, without a
 * quota, a queue, or a download that starts at 40 KB/s.
 *
 * It is not a second sync engine. The bytes go to the same relay that already
 * carries the records, filed under the same pairing code, so:
 *
 *   - only devices with this code can list or fetch a file (the room is the
 *     code, and the code is never in a public URL),
 *   - there is no upload queue and no artificial rate limit — the transfer is
 *     as fast as the link between the two devices,
 *   - the file is a courier, not an archive. It sits there until the other
 *     device takes it, then the sender clears it. That is what keeps a free
 *     relay fast for five hundred people.
 */
(function (global) {
  'use strict';
  /* SEP(a): a separator built in JS; a comma in the GNOME skin. */
  var SEP = function (a) { return global.I18N.sep(a); };

  var Tools = global.Tools;
  var T = function (k, v) { return global.I18N.t(k, v); };

  function ZH() { return global.I18N.getLang() === 'zh'; }
  function L(en, zh) { return ZH() ? zh : en; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ------------------------------------------------------------------ */
  /* Transport                                                           */
  /* ------------------------------------------------------------------ */
  /* The app is normally served BY its relay, so the page's own origin is the
     relay. A cached copy or a moved address breaks that, which is why there
     is one fallback — the same known-relay list the sync engine uses. */
  var altBase = null;

  function base() {
    /* Files go to the same relay as the records: after a failover sync may
       be on the backup host, and the page itself may be served elsewhere. */
    var relay = (global.SYNC && typeof global.SYNC.relayBase === 'function') ? global.SYNC.relayBase() : '';
    if (relay) return relay;
    if (location.protocol === 'file:') {
      return (global.SYNC && global.SYNC.KNOWN_RELAYS && global.SYNC.KNOWN_RELAYS[0]) || '';
    }
    return location.origin;
  }

  function api(path, opts) {
    var b = altBase || base();
    return fetch(b + path, opts).catch(function (err) {
      var alt = (global.SYNC && global.SYNC.KNOWN_RELAYS && global.SYNC.KNOWN_RELAYS[0]) || '';
      if (alt && alt !== b) {
        altBase = alt;
        return fetch(alt + path, opts);
      }
      throw err;
    });
  }

  function code() {
    var c = (global.SYNC && global.SYNC.pairCode) ? global.SYNC.pairCode() : '';
    return String(c || '').trim();
  }

  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    var units = ['KB', 'MB', 'GB'];
    var i = -1;
    do { n = n / 1024; i++; } while (n >= 1024 && i < units.length - 1);
    return (n < 10 ? n.toFixed(1) : String(Math.round(n))) + ' ' + units[i];
  }

  function when(ts) {
    var mins = Math.round((Date.now() - (ts || 0)) / 60000);
    if (mins < 1) return L('just now', '刚刚');
    if (mins < 60) return L(mins + ' min ago', mins + ' 分钟前');
    var h = Math.round(mins / 60);
    if (h < 24) return L(h + ' h ago', h + ' 小时前');
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function extOf(name) {
    var m = String(name || '').match(/\.([A-Za-z0-9]{1,5})$/);
    return m ? m[1].toUpperCase() : 'FILE';
  }

  var TINTS = {
    PDF: '#e03131', DOC: '#2447f0', DOCX: '#2447f0', PPT: '#e8590c', PPTX: '#e8590c',
    XLS: '#0f9d58', XLSX: '#0f9d58', CSV: '#0f9d58', ZIP: '#7048e8', RAR: '#7048e8',
    PNG: '#0c8599', JPG: '#0c8599', JPEG: '#0c8599', GIF: '#0c8599', WEBP: '#0c8599',
    MP4: '#c2255c', MOV: '#c2255c', MP3: '#c2255c', WAV: '#c2255c'
  };

  function tintFor(name) {
    return TINTS[extOf(name)] || '#6b7280';
  }

  function friendlyError(err) {
    var m = String((err && err.message) || err || '');
    if (m === 'file too large') return L('That file is over the 200 MB limit.', '这个文件超过了 200 MB 上限。');
    if (m === 'storage full') return L('This code is out of space. Delete something first.', '这个代码的空间满了，先删掉一些文件。');
    if (m === 'too many files') return L('This code already holds 120 files. Delete a few first.', '这个代码已有 120 个文件，先删掉几个。');
    if (m === 'code too short') return L('Your pairing code is too short to use the station.', '配对代码太短，无法使用中转站。');
    if (m === 'network' || m === 'Failed to fetch' || m === 'Load failed') {
      return L('The relay is not reachable right now.', '暂时连不上中转服务器。');
    }
    return L('Upload failed.', '上传失败。') + (m ? ' (' + m + ')' : '');
  }

  /* ------------------------------------------------------------------ */
  /* Actions                                                             */
  /* ------------------------------------------------------------------ */
  function uploadOne(file, onProgress) {
    return new Promise(function (resolve, reject) {
      var b = altBase || base();
      var u = b + '/api/files/upload?code=' + encodeURIComponent(code()) +
        '&name=' + encodeURIComponent(file.name) +
        '&type=' + encodeURIComponent(file.type || 'application/octet-stream');
      if (global.SYNC && global.SYNC.withRelayQuery) u = global.SYNC.withRelayQuery(u);
      var xhr = new XMLHttpRequest();
      xhr.open('POST', u, true);
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');
      xhr.upload.onprogress = function (e) {
        if (e.lengthComputable) onProgress(e.loaded / e.total);
      };
      xhr.onload = function () {
        var r = {};
        try { r = JSON.parse(xhr.responseText); } catch (e) {}
        if (xhr.status === 200 && r.ok) resolve(r);
        else reject(new Error(r.error || ('HTTP ' + xhr.status)));
      };
      xhr.onerror = function () { reject(new Error('network')); };
      xhr.send(file);
    });
  }

  function saveBlob(file) {
    var b = altBase || base();
    var u = b + '/api/files/get?code=' + encodeURIComponent(code()) + '&id=' + encodeURIComponent(file.id);
    if (global.SYNC && global.SYNC.withRelayQuery) u = global.SYNC.withRelayQuery(u);

    /* A WebView ignores a link to an attachment — the user taps Download and
       nothing at all happens. The phone shell exposes a real downloader, so
       use it when it is there. */
    if (global.AndroidBridge && global.AndroidBridge.downloadUrl) {
      try {
        var out = global.AndroidBridge.downloadUrl(u, file.name, file.type);
        var res = {};
        try { res = JSON.parse(out); } catch (e) {}
        if (res && res.ok) {
          global.UI.toast(L('Saved to Downloads', '已保存到下载文件夹'), 'ok');
          return;
        }
      } catch (e) { /* fall through to the browser route */ }
    }

    /* Cross-origin relay responses do not consistently honour <a download>.
       Fetching the authorised response as a Blob prevents a text file from
       replacing the planner and preserves the original filename. */
    fetch(u).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.blob();
    }).then(function (blob) {
      var objectUrl = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = objectUrl;
      a.download = file.name;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 30000);
    }).catch(function (err) {
      global.UI.toast(L('Download failed. Please try again.', '下载失败，请重试。') + ' ' + friendlyError(err), 'warn');
    });
  }

  /* ------------------------------------------------------------------ */
  /* The tool                                                            */
  /* ------------------------------------------------------------------ */
  Tools.register({
    id: 'transfer',
    group: 'utility',
    icon: 'cloud',
    accent: '#0f9d76',
    title: { en: 'File transfer station', zh: '文件中转站' },
    desc: {
      en: 'Send a file to your other device',
      zh: '把文件传到另一台设备'
    },
    render: function () {
      var frag = document.createDocumentFragment();
      var wrap = el('div', 'stack');
      frag.appendChild(wrap);

      var files = [];
      var used = 0;
      var quota = 0;
      var maxFile = 200 * 1024 * 1024;

      /* ---------------- send ---------------- */
      var sendCard = global.Views.card(T('xfer_send'), 'upload');
      var sendBody = el('div', 'card__body');
      sendCard.appendChild(sendBody);

      var dz = el('div', 'dropzone');
      var input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.style.display = 'none';
      dz.appendChild(input);

      var dzIcon = el('div', 'dropzone__icon');
      dzIcon.appendChild(global.UI.icon('upload', 22));
      dz.appendChild(dzIcon);
      dz.appendChild(el('div', 'dropzone__title', T('xfer_drop')));
      dz.appendChild(el('div', 'dropzone__hint', T('xfer_drop_hint')));

      var pick = el('button', 'btn btn--primary btn--sm', T('xfer_choose'));
      pick.type = 'button';
      dz.appendChild(pick);

      sendBody.appendChild(dz);

      var queue = el('div', 'upqueue');
      sendBody.appendChild(queue);

      pick.addEventListener('click', function (e) {
        e.stopPropagation();
        input.click();
      });
      dz.addEventListener('click', function () { input.click(); });
      input.addEventListener('change', function () {
        enqueue(input.files);
        input.value = '';
      });
      ['dragenter', 'dragover'].forEach(function (ev) {
        dz.addEventListener(ev, function (e) {
          e.preventDefault();
          dz.classList.add('is-over');
        });
      });
      ['dragleave', 'dragend'].forEach(function (ev) {
        dz.addEventListener(ev, function () { dz.classList.remove('is-over'); });
      });
      dz.addEventListener('drop', function (e) {
        e.preventDefault();
        dz.classList.remove('is-over');
        if (e.dataTransfer && e.dataTransfer.files) enqueue(e.dataTransfer.files);
      });

      /* ---------------- list ---------------- */
      var refreshBtn = el('button', 'btn btn--sm');
      refreshBtn.type = 'button';
      refreshBtn.appendChild(global.UI.icon('refresh', 14));
      refreshBtn.appendChild(el('span', 'btn__label', ' ' + T('xfer_refresh')));
      refreshBtn.addEventListener('click', function () { load(true); });
      var listCard = global.Views.card(T('xfer_on_code'), 'cloud', [refreshBtn]);

      var listBody = el('div', 'card__body');
      listCard.appendChild(listBody);

      var meterWrap = el('div', 'meter');
      var meterBar = el('div', 'meter__bar');
      var meterFill = el('i');
      meterBar.appendChild(meterFill);
      var meterText = el('div', 'meter__text');
      meterWrap.appendChild(meterBar);
      meterWrap.appendChild(meterText);
      listCard.appendChild(meterWrap);

      var note = el('div', 'note');
      note.appendChild(global.UI.icon('shield', 14));
      note.appendChild(el('span', '', T('xfer_note')));

      wrap.appendChild(sendCard);
      wrap.appendChild(listCard);
      wrap.appendChild(note);

      /* ---------------- behaviour ---------------- */
      function enqueue(fileList) {
        var items = Array.prototype.slice.call(fileList || []);
        if (!items.length) return;
        items.forEach(function (f) {
          if (f.size > maxFile) {
            global.UI.toast(friendlyError(new Error('file too large')), 'warn');
            return;
          }
          var row = el('div', 'uprow');
          var top = el('div', 'uprow__top');
          var nm = el('span', 'uprow__name', f.name);
          var pc = el('span', 'uprow__pc', '0%');
          top.appendChild(nm);
          top.appendChild(pc);
          var bar = el('div', 'upbar');
          var fill = el('i');
          bar.appendChild(fill);
          row.appendChild(top);
          row.appendChild(bar);
          queue.appendChild(row);

          uploadOne(f, function (p) {
            var v = Math.max(1, Math.round(p * 100));
            pc.textContent = v + '%';
            fill.style.width = v + '%';
          }).then(function () {
            fill.style.width = '100%';
            pc.textContent = '100%';
            row.classList.add('is-done');
            global.UI.toast(L('Uploaded', '已上传') + ' — ' + f.name, 'ok');
            setTimeout(function () { row.remove(); }, 900);
            load();
          }).catch(function (err) {
            row.classList.add('is-fail');
            pc.textContent = L('failed', '失败');
            global.UI.toast(friendlyError(err), 'warn');
          });
        });
      }

      function paintMeter() {
        var pct = quota ? Math.min(100, (used / quota) * 100) : 0;
        meterFill.style.width = Math.max(pct, used ? 1.5 : 0) + '%';
        meterText.textContent = fmtBytes(used) + ' / ' + fmtBytes(quota || 0);
      }

      function rowFor(f) {
        var r = el('div', 'filerow');
        var ex = el('div', 'filerow__ext', extOf(f.name));
        ex.style.background = tintFor(f.name) + '1a';
        ex.style.color = tintFor(f.name);
        r.appendChild(ex);

        var meta = el('div', 'filerow__meta');
        var nm = el('div', 'filerow__name', f.name);
        nm.title = f.name;
        meta.appendChild(nm);
        meta.appendChild(el('div', 'filerow__sub', fmtBytes(f.size) + SEP(' · ') + when(f.at)));
        r.appendChild(meta);

        var dl = el('button', 'btn btn--sm btn--primary');
        dl.type = 'button';
        dl.appendChild(global.UI.icon('download', 14));
        dl.appendChild(el('span', 'btn__label', ' ' + T('xfer_download')));
        dl.addEventListener('click', function () { saveBlob(f); });
        r.appendChild(dl);

        var del = el('button', 'iconbtn iconbtn--danger');
        del.type = 'button';
        del.title = T('xfer_delete');
        del.setAttribute('aria-label', T('xfer_delete'));
        del.appendChild(global.UI.icon('trash', 15));
        del.addEventListener('click', function () {
          del.disabled = true;
          api('/api/files/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: code(), id: f.id })
          }).then(function (r) { return r.json(); }).then(function (r) {
            if (r && r.ok) {
              global.UI.toast(L('Deleted', '已删除'), 'ok');
              load();
            } else {
              del.disabled = false;
              global.UI.toast(L('Could not delete', '删除失败'), 'warn');
            }
          }).catch(function () {
            del.disabled = false;
            global.UI.toast(friendlyError(new Error('network')), 'warn');
          });
        });
        r.appendChild(del);
        return r;
      }

      function paintList() {
        listBody.innerHTML = '';
        if (!files.length) {
          listBody.appendChild(global.UI.empty(T('xfer_empty')));
          return;
        }
        files.forEach(function (f) { listBody.appendChild(rowFor(f)); });
      }

      function paintNoCode() {
        listBody.innerHTML = '';
        listBody.appendChild(global.UI.empty(T('xfer_no_code'), T('settings'), function () {
          global.App.go('settings');
        }));
        meterWrap.style.display = 'none';
        dz.style.display = 'none';
      }

      function paintOffline() {
        listBody.innerHTML = '';
        listBody.appendChild(global.UI.empty(T('xfer_offline')));
        meterText.textContent = '';
        meterFill.style.width = '0%';
      }

      function load(showSpinner) {
        if (!code()) { paintNoCode(); return; }
        if (showSpinner) listBody.classList.add('is-loading');
        api('/api/files/list?code=' + encodeURIComponent(code()))
          .then(function (r) { return r.json(); })
          .then(function (r) {
            listBody.classList.remove('is-loading');
            if (!r || !r.ok) throw new Error((r && r.error) || 'bad response');
            files = r.files || [];
            used = r.used || 0;
            quota = r.quotaBytes || 0;
            maxFile = r.maxFile || maxFile;
            paintMeter();
            paintList();
          })
          .catch(function () {
            listBody.classList.remove('is-loading');
            paintOffline();
          });
      }

      load();
      return frag;
    }
  });
})(window);


/* === js/timetable-parse.js === */
/* S-Planner — timetable-parse.js
 * Recovered from js/halcyon-bundle.js (build 2026-12-06.111): the original
 * readable source was not in the repository. Local names are the minifier's.
 */
(function(e) {
  "use strict";
  var t = [ [ /^(mon|monday)\.?$/i, 0 ], [ /^(tue|tues|tuesday)\.?$/i, 1 ], [ /^(wed|weds|wednesday)\.?$/i, 2 ], [ /^(thu|thur|thurs|thursday)\.?$/i, 3 ], [ /^(fri|friday)\.?$/i, 4 ], [ /^(sat|saturday)\.?$/i, 5 ], [ /^(sun|sunday)\.?$/i, 6 ], [ /^(一|周一|星期一|周1|星期1)$/, 0 ], [ /^(二|周二|星期二|周2|星期2)$/, 1 ], [ /^(三|周三|星期三|周3|星期3)$/, 2 ], [ /^(四|周四|星期四|周4|星期4)$/, 3 ], [ /^(五|周五|星期五|周5|星期5)$/, 4 ], [ /^(六|周六|星期六|周6|星期6)$/, 5 ], [ /^(日|天|周日|周天|星期日|星期天)$/, 6 ] ], n = /^(\d{1,2})[:：.](\d{2})\s*[-–—~至]?\s*(\d{1,2})?[:：.]?(\d{2})?/, a = /(?:楼|栋|馆|室|教室|实验室|Room|ROOM|room|Lab|LAB|lab|Hall|HALL|hall|Gym|Class)s*[A-Za-z]?\d{0,4}|\b[A-Za-z]\d{2,4}\b/;
  function r(e) {
    var t = i(e);
    return /(?:^|\s)(单|单周|odd)(?:\s|$)/i.test(t) ? "A" : /(?:^|\s)(双|双周|even)(?:\s|$)/i.test(t) ? "B" : "";
  }
  function i(e) {
    return String(null == e ? "" : e).replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/([\u4e00-\u9fa5])\s+(?=[\u4e00-\u9fa5])/g, "$1").replace(/\s*([（(])\s*/g, " $1").replace(/\s*([）)])\s*/g, "$1 ").replace(/\s*([，,、])\s*/g, "$1 ").trim();
  }
  function o(e) {
    for (var n = i(e).replace(/\s/g, ""), a = 0; a < t.length; a++) if (t[a][0].test(n)) return t[a][1];
    return -1;
  }
  function d(e) {
    var t = i(e).match(n);
    if (!t) return null;
    var a = Number(t[1]), r = Number(t[2]);
    if (a > 23 || r > 59) return null;
    var o = ("0" + t[1]).slice(-2) + ":" + t[2], d = "";
    if (null != t[3] && "" !== t[3]) {
      var l = Number(t[3]), s = Number(t[4] || "00");
      l <= 23 && s <= 59 && (d = ("0" + t[3]).slice(-2) + ":" + (t[4] || "00"));
    }
    return {
      start: o,
      end: d
    };
  }
  var l = /(?:^|\s)(mr|mrs|ms|miss|dr|prof|sir|madam|teacher)\.?\s+/i, s = /(?:老师|教师|先生|女士)$/;
  function c(e) {
    var t = i(e);
    return !(!t || t.length > 40 || !/^[\u4e00-\u9fa5]{2,5}$/.test(t) && !s.test(t) && !l.test(" " + t) && !/^[A-Z][A-Z.'\-]*(?:\s+[A-Z][A-Z.'\-]*){0,3}$/.test(t) && !/^[A-Z][a-z]+(?:[ ,]+[A-Z][a-z.]+){0,3}$/.test(t));
  }
  var u = {
    pages: 0,
    used: 0,
    cols: 0,
    rows: 0,
    lessons: 0,
    guessed: !1
  };
  e.TimetableParse = {
    diag: function() {
      return u;
    },
    parsePages: function(t) {
      var l = [];
      u = {
        pages: t.length,
        used: 0,
        cols: 0,
        rows: 0,
        lessons: 0,
        guessed: !1
      }, t.forEach(function(t) {
        var s = t.items.map(function(e) {
          return {
            s: i(e.s),
            x: e.x,
            y: e.y,
            w: e.w || 0,
            h: e.h || 0,
            confidence: e.confidence
          };
        }).filter(function(e) {
          return e.s;
        });
        if (s.length) {
          var u = 1 / 0, p = -1 / 0, h = 1 / 0, m = -1 / 0;
          s.forEach(function(e) {
            e.x < u && (u = e.x), e.x + (e.w || 0) > p && (p = e.x + (e.w || 0)), e.y < h && (h = e.y), 
            e.y > m && (m = e.y);
          });
          var f = Math.max(p - u, 1), v = Math.max(m - h, 1), _ = function(e) {
            return u + f * e;
          }, g = function(e) {
            return h + v * e;
          }, b = s.filter(function(e) {
            return e.y < g(.3) && o(e.s) >= 0 && e.s.length <= 24;
          }), y = [];
          if (b.forEach(function(e) {
            var t = o(e.s);
            t >= 0 && t < 5 && (y.filter(function(e) {
              return e.day === t;
            })[0] || y.push({
              day: t,
              x: e.x + e.w / 2
            }));
          }), y.sort(function(e, t) {
            return e.day - t.day;
          }), y.length < 3) {
            var C = s.filter(function(e) {
              return e.y >= h - 1 && e.y < g(1);
            });
            if (!C.length) return;
            u = Math.min.apply(null, C.map(function(e) {
              return e.x;
            })), p = Math.max.apply(null, C.map(function(e) {
              return e.x + (e.w || 0);
            }));
            var w = Math.max(p - u, 1);
            y = [];
            for (var k = 0; k < 5; k++) y.push({
              day: k,
              x: u + w * ((k + .5) / 5),
              guess: !0
            });
          }
          var x = s.filter(function(e) {
            return e.x < _(.16) && /^[1-9]\d?$/.test(e.s) && e.y >= h - 1 && e.y < g(.99);
          }).map(function(e) {
            return {
              n: Number(e.s),
              y: e.y
            };
          }).sort(function(e, t) {
            return e.y - t.y;
          });
          if (!x.length) {
            var E = s.filter(function(e) {
              return e.y >= h - 1;
            }).map(function(e) {
              return e.y;
            }).sort(function(e, t) {
              return e - t;
            }), S = [];
            E.forEach(function(e) {
              (!S.length || e - S[S.length - 1] > 18) && S.push(e);
            }), x = S.slice(0, 12).map(function(e, t) {
              return {
                n: t + 1,
                y: e,
                estimated: !0
              };
            });
          }
          var I = s.filter(function(e) {
            return e.x < _(.18) && n.test(e.s) && e.y >= h - 1;
          }).map(function(e) {
            var t = d(e.s);
            return t ? {
              y: e.y,
              start: t.start,
              end: t.end,
              raw: e.s,
              height: e.h || 0
            } : null;
          }).filter(Boolean).sort(function(e, t) {
            return e.y - t.y;
          }), A = [];
          I.forEach(function(e) {
            var t = A[A.length - 1], n = Math.max(17, 2.5 * e.height, t ? 2.5 * t.height : 0);
            t && !t.end && e.y - t.y < n ? t.end = e.start : A.push({
              y: e.y,
              start: e.start,
              end: e.end,
              height: e.height
            });
          });
          var N = A.length >= 2 ? A : x.map(function(e) {
            return {
              y: e.y,
              start: "",
              end: ""
            };
          }), L = (t.hLines || []).filter(function(e) {
            return isFinite(e);
          }).sort(function(e, t) {
            return e - t;
          }).filter(function(e, t, n) {
            return !t || Math.abs(e - n[t - 1]) > 1;
          }), j = null;
          if (L.length >= N.length + 1) {
            var M = N.map(function(e, t) {
              for (var n = 0; n < L.length - 1; n++) if (e.y >= L[n] - 1 && e.y < L[n + 1] + 1) return P(e, t, L[n], L[n + 1]);
              return null;
            });
            M.every(Boolean) && M.every(function(e, t) {
              return !t || e.top >= M[t - 1].top;
            }) && (j = M);
          }
          var T = !!j;
          j || (j = N.map(function(e, t) {
            var n = N[t - 1] ? N[t - 1].y : e.y - 24, a = N[t + 1] ? N[t + 1].y : m, r = N.length > 1 ? N[1].y - N[0].y : 40;
            return P(e, t, 0 === t ? Math.max(h, e.y - r / 2) : (n + e.y) / 2, t === N.length - 1 ? m + 1 : (e.y + a) / 2);
          })), e.__TT_DEBUG && console.log("DBG " + (T ? "vector-grid" : "text-layout") + " anchors", N.map(function(e) {
            return Math.round(e.y) + ":" + e.start + "-" + e.end;
          }).join(", "), "| bands", j.map(function(e) {
            return e.index + "@" + Math.round(e.top) + "-" + Math.round(e.bottom);
          }).join(", "));
          var D = [], U = (t.vLines || []).slice().sort(function(e, t) {
            return e - t;
          });
          t.ocr && U.length >= 6 && 5 === y.length ? (U = U.slice(U.length - 6), y.forEach(function(e, t) {
            D.push({
              day: e.day,
              left: U[t],
              right: U[t + 1]
            });
          })) : y.forEach(function(e, t) {
            var n = y.length > 1 ? (y[1].x - y[0].x) / 2 : .12 * f, a = 0 === t ? Math.max(u, e.x - n) : (y[t - 1].x + e.x) / 2, r = t === y.length - 1 ? Math.min(p, e.x + n) : (e.x + y[t + 1].x) / 2;
            D.push({
              day: e.day,
              left: a,
              right: r
            });
          }), D.forEach(function(e) {
            j.forEach(function(t) {
              var n = s.filter(function(n) {
                return n.x >= e.left && n.x < e.right && n.y >= t.top && n.y < t.bottom;
              });
              if (n.length) {
                var d = function(e) {
                  var t = [];
                  return e.slice().sort(function(e, t) {
                    return e.y - t.y || e.x - t.x;
                  }).forEach(function(e) {
                    for (var n = null, a = 0; a < t.length; a++) if (Math.abs(t[a].y - e.y) < 5.5) {
                      n = t[a];
                      break;
                    }
                    n || (n = {
                      y: e.y,
                      items: []
                    }, t.push(n)), n.items.push(e);
                  }), t.forEach(function(e) {
                    e.items.sort(function(e, t) {
                      return e.x - t.x;
                    }), e.text = i(e.items.map(function(e) {
                      return e.s;
                    }).join(" "));
                  }), t.sort(function(e, t) {
                    return e.y - t.y;
                  }), t;
                }(n);
                (function(e) {
                  var t = e.map(function(e) {
                    return e.text;
                  }).filter(function(e) {
                    return e && !/^[\d\s.()\-]+$/.test(e);
                  }).filter(function(e) {
                    return o(e) < 0;
                  });
                  if (!t.length) return [];
                  var n = [], i = [];
                  t.forEach(function(e) {
                    i.push(e), a.test(e) && (n.push(i), i = []);
                  }), i.length && n.push(i);
                  var d = [];
                  return n.forEach(function(e) {
                    var t = "all", n = "", i = [];
                    if (e.forEach(function(e) {
                      var o = r(e);
                      (!o || (t = o, e = e.replace(/(?:^|\s)(单|双|单周|双周|odd|even)(?:\s|$)/gi, " ").trim())) && (!a.test(e) || n ? i.push(e) : n = e.replace(/\s+/g, " "));
                    }), i.length || n) {
                      for (var o = "", l = "", s = i.length - 1; s >= 0; s--) if (c(i[s])) {
                        o = i[s], s > 0 && /^[A-Za-z][A-Za-z .]+$/.test(i[s]) && /^[A-Za-z][A-Za-z .]+$/.test(i[s - 1]) && i[s - 1].split(" ").length >= 2 && (l = i[s - 1], 
                        o = l + " " + i[s], s--);
                        break;
                      }
                      var u = i.filter(function(e) {
                        return e !== o && e !== l;
                      });
                      if (o && o.indexOf(" ") > 0) {
                        var p = o.split(" ");
                        u = u.filter(function(e) {
                          return p.indexOf(e) < 0;
                        });
                      }
                      var h = u.filter(function(e) {
                        return /[\u4e00-\u9fa5]/.test(e) && !/[A-Za-z]/.test(e);
                      }), m = u.filter(function(e) {
                        return /[A-Za-z]/.test(e);
                      }), f = h[0] || u.filter(function(e) {
                        return /[\u4e00-\u9fa5]/.test(e);
                      })[0] || m[0] || "", v = m.join(" ");
                      v === f && (v = "");
                      var _ = o && o.match(/^(.*?)\s+((?:mr|mrs|ms|miss|dr|prof)\.?\s+[A-Za-z.'\- ]+)$/i);
                      if (_ && (o = _[2].trim(), _[1].trim() && (f ? u = u.concat([ _[1].trim() ]) : f = _[1].trim())), 
                      !o && f) {
                        var g = f.match(/^(.*?)\s+((?:mr|mrs|ms|miss|dr|prof)\.?\s+[A-Za-z.'\- ]+)$/i);
                        g && (f = g[1].trim(), o = g[2].trim(), v === f && (v = ""));
                      }
                      if (f || o || n) {
                        var b = [ f, o ].filter(Boolean), y = u.filter(function(e) {
                          return b.indexOf(e) < 0 && m.indexOf(e) < 0;
                        });
                        d.push({
                          subject: f,
                          subjectEn: v,
                          teacher: o,
                          room: n,
                          week: t,
                          note: y.join(" · "),
                          source: e.join(" | ")
                        });
                      }
                    }
                  }), d;
                })(d).forEach(function(n) {
                  n.day = e.day, n.periodIndex = t.index, n.start = t.start, n.end = t.end, n.parseMethod = T ? "vector-grid" : "text-layout", 
                  l.push(n);
                });
              }
            });
          });
        }
        function P(e, t, n, a) {
          var r = null;
          return x.length && !0 === x[0].estimated || x.forEach(function(t) {
            (!r || Math.abs(t.y - e.y) < Math.abs(r.y - e.y)) && (r = t);
          }), {
            index: r ? r.n : t + 1,
            top: n,
            bottom: a,
            start: e.start || "",
            end: e.end || ""
          };
        }
      });
      var s = [];
      return l.forEach(function(e) {
        for (var t = null, n = 0; n < s.length; n++) {
          var a = s[n];
          if (a.day === e.day && a.periodIndex === e.periodIndex) {
            var r = a.week || "all", i = e.week || "all";
            if ((r === i || "all" === r || "all" === i) && (!a.teacher || !a.room) != (!e.teacher || !e.room)) {
              t = a;
              break;
            }
          }
        }
        if (t) {
          var o = t.teacher && t.room ? t : e, d = o === e ? t : e;
          !o.subject && d.subject && (o.subject = d.subject), !o.subjectEn && d.subjectEn && (o.subjectEn = d.subjectEn), 
          !o.teacher && d.teacher && (o.teacher = d.teacher), !o.room && d.room && (o.room = d.room), 
          !o.note && d.note && (o.note = d.note), o.week && "all" !== o.week || (o.week = d.week || o.week), 
          o === e && (s[s.indexOf(t)] = e);
        } else s.push(e);
      }), s.sort(function(e, t) {
        return e.day !== t.day ? e.day - t.day : e.periodIndex !== t.periodIndex ? e.periodIndex - t.periodIndex : (/[一-龥]/.test(e.subject || "") ? 0 : 1) - (/[一-龥]/.test(t.subject || "") ? 0 : 1);
      }), s;
    },
    parseLines: function(e) {
      var t = [];
      return String(e || "").split(/\r?\n/).forEach(function(e) {
        var n = function(e) {
          var t = String(null == e ? "" : e);
          if (!t.trim()) return null;
          var n = null;
          if (t.indexOf("\t") >= 0 ? n = t.split("\t").map(function(e) {
            return e.trim();
          }) : (t.indexOf("|") >= 0 || t.indexOf(";") >= 0) && (n = t.split(/\s*[|;]\s*/).map(function(e) {
            return e.trim();
          })), n && n.length >= 4) {
            var d = o(n[0]), l = Number(n[1]);
            if (d >= 0 && l) return {
              day: d,
              periodIndex: l,
              subject: n[2] || "",
              teacher: n[3] || "",
              room: n[4] || "",
              note: n.slice(5).filter(Boolean).join(" · "),
              week: r(n.slice(2).join(" ")) || "all"
            };
          }
          if (n && 3 === n.length) {
            var s = n[0].match(/^(\S+)\s+(\d{1,2})\s+(.*)$/);
            if (s) {
              var u = o(s[1]);
              if (u >= 0) return {
                day: u,
                periodIndex: Number(s[2]),
                subject: s[3].trim(),
                teacher: n[1],
                room: n[2],
                note: "",
                week: r(n[0]) || "all"
              };
            }
          }
          var p = i(t).match(/^([^\s]+)\s+(\d{1,2})\s+(.*)$/);
          if (!p) return null;
          var h = o(p[1]);
          if (h < 0) return null;
          var m = Number(p[2]);
          if (!m) return null;
          for (var f = p[3].replace(/[|;]/g, " ").replace(/\s+/g, " ").trim(), v = "", _ = "", g = "", b = f.split(/\s+/).filter(Boolean), y = b.length - 1; y >= 0; y--) {
            var C = b.slice(y).join(" ");
            if (a.test(C)) {
              g = C, b = b.slice(0, y);
              break;
            }
          }
          for (var w = -1, k = 0; k < b.length; k++) if (/^(mr|mrs|ms|miss|dr|prof|sir)\.?$/i.test(b[k])) {
            w = k;
            break;
          }
          if (w > 0) _ = b.slice(w).join(" "), b = b.slice(0, w); else for (var x = b.length - 1; x >= 0; x--) {
            var E = b.slice(x).join(" ");
            if (c(E)) {
              _ = E, b = b.slice(0, x);
              break;
            }
          }
          return (v = b.join(" ")) || _ || g ? {
            day: h,
            periodIndex: m,
            subject: v.trim(),
            teacher: _.trim(),
            room: g.trim(),
            note: "",
            week: r(f) || "all"
          } : null;
        }(e);
        n && t.push(n);
      }), t;
    },
    timeRange: d,
    dayOf: o,
    clean: i
  };
})("undefined" != typeof window ? window : global);


/* === js/timetable-ocr.js === */
/* S-Planner — on-device OCR for photographed and scanned timetables.
 * The worker, WebAssembly engine and Chinese/English models are bundled with
 * the app. No image or recognised text is sent to an OCR service.
 * OCR always produces review candidates, never writes directly to the Store. */
(function (global) {
  'use strict';
  var enginePromise = null;

  function loadEngine(progress) {
    if (enginePromise) return enginePromise;
    enginePromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'js/vendor/tesseract/tesseract.min.js';
      s.onload = function () { resolve(global.Tesseract); };
      s.onerror = function () { reject(new Error('The offline recognition engine could not load.')); };
      document.head.appendChild(s);
    }).then(function (Tesseract) {
      var base = new URL('js/vendor/tesseract/', document.baseURI).href;
      return Tesseract.createWorker('eng+chi_sim', 1, {
        workerPath: base + 'worker.min.js',
        /* A directory, not a file: tesseract.js then picks the SIMD or the
           baseline LSTM core for this device (older iOS has no WASM SIMD). */
        corePath: base.replace(/\/$/, ''),
        langPath: base + 'lang',
        workerBlobURL: false,
        cacheMethod: 'none',
        gzip: true,
        logger: function (m) { if (progress) progress(m); }
      });
    }).catch(function (e) { enginePromise = null; throw e; });
    return enginePromise;
  }

  function canvasOf(width, height) {
    var c = document.createElement('canvas'); c.width = width; c.height = height; return c;
  }

  function imageFromFile(file) {
    if (global.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(file); });
    }
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), image = new Image();
      image.onload = function () { URL.revokeObjectURL(url); resolve(image); };
      image.onerror = function () { URL.revokeObjectURL(url); reject(new Error('This image could not be opened.')); };
      image.src = url;
    });
  }

  /* WebAssembly fast path (js/core-wasm.js). Returns null when the module is
     not loaded, so every caller falls back to the JavaScript loops below. */
  function fast(op, img, a, b) {
    var core = global.SPCore;
    if (!core || !core.ready) return null;
    try {
      if (op === 'prepare') return core.prepare(img) != null;
      if (op === 'deskew') return core.deskew(img);
      var pairs = op === 'hrules' ? core.hrules(img) : core.vrules(img, a, b);
      var out = [];
      for (var k = 0; k < pairs.length; k += 2) out.push({ pos: (pairs[k] + pairs[k + 1]) / 2, start: pairs[k], end: pairs[k + 1] });
      return out;
    } catch (e) {
      core.ready = false;
      return op === 'prepare' ? false : null;
    }
  }

  /* Pixel loops of prepare(), on raw RGBA. build-tools/rust/sp-core/src/lib.rs
     is a bit-identical port; keep the two in step. */
  function preparePixels(d, w, h) {
    var n = w * h;
    var gray = new Float32Array(n), mean = 0, darkBg = 0, i, p;
    for (i = 0, p = 0; p < n; p++, i += 4) {
      var g = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114;
      gray[p] = g; mean += g;
      if (g < 110) darkBg++;
    }
    mean /= Math.max(1, n);
    /* Auto-invert dark-mode timetable screenshots (dark UI surface with light text) */
    if (mean < 115 && darkBg / Math.max(1, n) > 0.58) {
      for (p = 0; p < n; p++) gray[p] = 255 - gray[p];
    }
    /* O(N) 2D integral image for local background estimation (eliminates shadows & colored cell tints) */
    var iw = w + 1, integ = new Float64Array(iw * (h + 1));
    for (var y = 0; y < h; y++) {
      var rowSum = 0, rowOff = (y + 1) * iw, prevOff = y * iw, gOff = y * w;
      for (var x = 0; x < w; x++) {
        rowSum += gray[gOff + x];
        integ[rowOff + x + 1] = integ[prevOff + x + 1] + rowSum;
      }
    }
    var rad = Math.max(18, Math.min(44, Math.round(Math.min(w, h) * 0.026)));
    var norm = new Float32Array(n);
    for (var yy = 0; yy < h; yy++) {
      var y0 = Math.max(0, yy - rad), y1 = Math.min(h, yy + rad + 1);
      var off0 = y0 * iw, off1 = y1 * iw, dy = y1 - y0, gRow = yy * w;
      for (var xx = 0; xx < w; xx++) {
        var x0 = Math.max(0, xx - rad), x1 = Math.min(w, xx + rad + 1);
        var localMean = (integ[off1 + x1] - integ[off0 + x1] - integ[off1 + x0] + integ[off0 + x0]) / ((x1 - x0) * dy);
        /* Gentle white-paper lift + stroke contrast boost preserving anti-aliased Chinese strokes */
        var val = (gray[gRow + xx] / Math.max(28, localMean)) * 246;
        val = val >= 232 ? 255 : Math.max(0, Math.min(255, (val - 188) * 1.48 + 205));
        norm[gRow + xx] = val;
      }
    }
    /* Gentle 3x3 unsharp mask to sharpen slightly soft phone photos without creating noise specks */
    for (var sy = 0; sy < h; sy++) {
      var row = sy * w, up = Math.max(0, sy - 1) * w, dn = Math.min(h - 1, sy + 1) * w;
      for (var sx = 0; sx < w; sx++) {
        var idx = row + sx, v0 = norm[idx];
        var v = v0;
        if (v0 < 248 && sx > 0 && sx < w - 1) {
          var blur = (norm[up + sx] + norm[dn + sx] + norm[idx - 1] + norm[idx + 1] + v0 * 4) * 0.125;
          v = Math.max(0, Math.min(255, v0 + (v0 - blur) * 0.55));
        }
        var o = idx * 4;
        d[o] = d[o + 1] = d[o + 2] = v;
      }
    }
  }

  function deskewAngle(src, sw, sh) {
    var darkPts = [];
    for (var y = Math.floor(sh * .06); y < sh * .94; y += 2) {
      for (var x = Math.floor(sw * .06); x < sw * .94; x += 2) {
        if (src[(y * sw + x) * 4] < 165) darkPts.push(x - sw * .5, y - sh * .5);
      }
    }
    if (darkPts.length < 160) return 0;
    var bins = new Int32Array(sh + 8);
    function scoreAngle(deg) {
      bins.fill(0);
      var r = deg * Math.PI / 180, s = Math.sin(r), co = Math.cos(r), half = sh * .5;
      for (var i = 0; i < darkPts.length; i += 2) {
        var ry = Math.round(darkPts[i] * s + darkPts[i + 1] * co + half);
        if (ry >= 0 && ry < sh) bins[ry]++;
      }
      var sum2 = 0;
      for (var j = 0; j < sh; j++) { var v = bins[j]; sum2 += v * v; }
      return sum2;
    }
    var zeroScore = scoreAngle(0), bestDeg = 0, bestScore = zeroScore;
    for (var d = -4.5; d <= 4.501; d += 0.75) {
      var sc = scoreAngle(d);
      if (sc > bestScore) { bestScore = sc; bestDeg = d; }
    }
    for (var f = bestDeg - 0.5; f <= bestDeg + 0.501; f += 0.25) {
      var sf = scoreAngle(f);
      if (sf > bestScore) { bestScore = sf; bestDeg = f; }
    }
    return (Math.abs(bestDeg) >= 0.45 && bestScore > zeroScore * 1.06) ? bestDeg : 0;
  }


  /* V9.0 Horizon OCR Pipeline:
     1. Smart upscaling + auto dark-mode inversion (dark screenshots -> crisp black-on-white).
     2. O(N) 2D integral-image local illumination normalization (erases phone shadows,
        glare gradients, and pastel colored timetable cells cleanly!).
     3. Gentle 3x3 unsharp-mask glyph sharpening for crisp CJK/Latin strokes.
     4. Fine auto-deskew (-4.5deg..+4.5deg) to straighten tilted camera photos before grid detection. */
  function estimateDeskewAngle(c) {
    var sw = Math.min(360, c.width), scale = sw / Math.max(1, c.width);
    var sh = Math.max(32, Math.round(c.height * scale));
    var tmp = canvasOf(sw, sh), tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.fillStyle = '#fff'; tctx.fillRect(0, 0, sw, sh);
    tctx.drawImage(c, 0, 0, sw, sh);
    var img = tctx.getImageData(0, 0, sw, sh);
    var deg = fast('deskew', img);
    return deg == null ? deskewAngle(img.data, sw, sh) : deg;
  }

  function deskew(source) {
    var deg = estimateDeskewAngle(source);
    if (!deg) return source;
    var c = canvasOf(source.width, source.height), ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate(deg * Math.PI / 180);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, -source.width / 2, -source.height / 2);
    c.__deskewDeg = deg;
    return c;
  }

  function prepare(source) {
    var sw = source.width || source.naturalWidth, sh = source.height || source.naturalHeight;
    if (!sw || !sh) throw new Error('The image is empty.');
    var scale = Math.min(2400 / Math.max(sw, sh), Math.sqrt(5000000 / (sw * sh)), 2200 / Math.min(sw, sh));
    scale = Math.max(0.25, Math.min(scale, 2.5));
    var w = Math.round(sw * scale), h = Math.round(sh * scale);
    var c = canvasOf(w, h);
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(source, 0, 0, w, h);
    var image = ctx.getImageData(0, 0, w, h);
    if (!fast('prepare', image)) preparePixels(image.data, w, h);
    ctx.putImageData(image, 0, 0);
    if (source.close) source.close();
    return deskew(c);
  }

  function rotate(source, degrees) {
    if (!degrees) return source;
    var sideways = degrees % 180 !== 0;
    var c = canvasOf(sideways ? source.height : source.width, sideways ? source.width : source.height);
    var ctx = c.getContext('2d'); ctx.translate(c.width / 2, c.height / 2); ctx.rotate(degrees * Math.PI / 180);
    ctx.drawImage(source, -source.width / 2, -source.height / 2); return c;
  }

  /* Detect actual printed horizontal rules with exact thickness spans so rule erasure
     never clips neighbouring Chinese glyph strokes. */
  function horizontalRules(c) {
    var ctx = c.getContext('2d'), w = c.width, h = c.height;
    var img = ctx.getImageData(0, 0, w, h), data = img.data, spans = fast('hrules', img), active = null;
    if (!spans) { spans = [];
    for (var y = 0; y < h; y++) {
      var dark = 0;
      for (var x = Math.floor(w * .08); x < w * .95; x += 2) {
        if (data[(y * w + x) * 4] < 185) dark++;
      }
      var isRule = dark / Math.ceil(w * .87 / 2) > .60;
      if (isRule && active == null) active = y;
      if (!isRule && active != null) { spans.push({ pos: (active + y - 1) / 2, start: active, end: y - 1 }); active = null; }
    }
    if (active != null) spans.push({ pos: (active + h - 1) / 2, start: active, end: h - 1 });
    }
    var filtered = spans.filter(function (s, i, all) { return !i || s.pos - all[i - 1].pos > 3; });
    var found = filtered.map(function (s) { return s.pos; });
    found.spans = filtered;
    return found;
  }

  function verticalRules(c, hLines) {
    var ctx = c.getContext('2d'), w = c.width, h = c.height;
    var img = ctx.getImageData(0, 0, w, h), data = img.data, spans = null, active = null;
    /* With fewer than two horizontal rules there is no table band to scan:
       a single rule would make the band one row tall, lying on the rule itself. */
    var banded = hLines && hLines.length >= 2 && hLines[hLines.length - 1] - hLines[0] >= 20;
    var top = banded ? Math.max(0, Math.floor(hLines[0])) : Math.floor(h * .08);
    var bottom = banded ? Math.min(h, Math.ceil(hLines[hLines.length - 1])) : Math.floor(h * .95);
    spans = fast('vrules', img, top, bottom);
    if (!spans) { spans = [];
    for (var x = 0; x < w; x++) {
      var dark = 0, total = 0;
      for (var y = top; y < bottom; y += 2) { total++; if (data[(y * w + x) * 4] < 192) dark++; }
      var isRule = total && dark / total > .46;
      if (isRule && active == null) active = x;
      if (!isRule && active != null) { spans.push({ pos: (active + x - 1) / 2, start: active, end: x - 1 }); active = null; }
    }
    if (active != null) spans.push({ pos: (active + w - 1) / 2, start: active, end: w - 1 });
    }
    var filtered = spans.filter(function (s, i, all) { return !i || s.pos - all[i - 1].pos > 3; });
    var found = filtered.map(function (s) { return s.pos; });
    found.spans = filtered;
    return found;
  }

  function withoutPrintedRules(c, hLines, vLines) {
    var clean = canvasOf(c.width, c.height), ctx = clean.getContext('2d');
    ctx.drawImage(c, 0, 0); ctx.fillStyle = '#fff';
    /* Erase only exact measured rule thickness (+1px margin) instead of 7px chunks,
       so Chinese strokes near grid lines stay intact! */
    var hSpans = hLines && hLines.spans ? hLines.spans : (hLines || []).map(function (y) { return { start: Math.floor(y) - 1, end: Math.ceil(y) + 1 }; });
    var vSpans = vLines && vLines.spans ? vLines.spans : (vLines || []).map(function (x) { return { start: Math.floor(x) - 1, end: Math.ceil(x) + 1 }; });
    hSpans.forEach(function (sp) {
      var top = Math.max(0, sp.start - 1), thick = Math.min(7, Math.max(2, sp.end - sp.start + 3));
      ctx.fillRect(0, top, clean.width, thick);
    });
    vSpans.forEach(function (sp) {
      var left = Math.max(0, sp.start - 1), thick = Math.min(7, Math.max(2, sp.end - sp.start + 3));
      ctx.fillRect(left, 0, thick, clean.height);
    });
    return clean;
  }

  function repairOcrToken(s) {
    var t = String(s || '').replace(/[|｜]/g, ' ').trim();
    /* Repair OCR digit confusions inside time tokens like O8:30, 8;15, 1O.05-10.50 */
    if (/^[0-9OoIl]{1,2}[:：;.,][0-9OoIl]{2}(?:\s*[-–—~至]\s*[0-9OoIl]{1,2}[:：;.,][0-9OoIl]{2})?$/.test(t)) {
      t = t.replace(/[Oo]/g, '0').replace(/[Il]/g, '1').replace(/[：;]/g, ':');
    }
    return t;
  }

  function itemsFromTsv(tsv, width, height, vLines) {
    var lines = String(tsv || '').split(/\r?\n/), words = [];
    lines.slice(1).forEach(function (line) {
      var p = line.split('\t'); if (p.length < 12 || p[0] !== '5') return;
      var text = repairOcrToken(p.slice(11).join('\t').trim()), confidence = Number(p[10]);
      if (!text || !isFinite(confidence) || confidence < 0) return;
      var left = Number(p[6]), top = Number(p[7]), w = Number(p[8]), h = Number(p[9]);
      words.push({ s: text, x: left, y: top + h * .78, w: w, h: h, confidence: confidence, line: p.slice(1, 5).join('/') });
    });
    var groups = {};
    words.forEach(function (word) { (groups[word.line] || (groups[word.line] = [])).push(word); });
    var items = [], rules = vLines || [];
    Object.keys(groups).forEach(function (key) {
      var sorted = groups[key].sort(function (a, b) { return a.x - b.x; }), segments = [], current = [], previous = null;
      sorted.forEach(function (word) {
        var crossedRule = previous && rules.some(function (x) { return x > previous.x + previous.w - 2 && x < word.x + 2; });
        var farApart = previous && word.x - previous.x - previous.w > Math.max(word.h * 1.5, 34);
        if (previous && (crossedRule || farApart)) { segments.push(current); current = []; }
        current.push(word); previous = word;
      });
      if (current.length) segments.push(current);
      segments.forEach(function (segment) {
        if (!segment.length) return;
        var left = Math.min.apply(null, segment.map(function (i) { return i.x; }));
        var right = Math.max.apply(null, segment.map(function (i) { return i.x + i.w; }));
        var confidence = segment.reduce(function (n, i) { return n + i.confidence; }, 0) / segment.length;
        items.push({
          s: segment.map(function (i) { return i.s; }).join(' ').replace(/\s+/g, ' ').trim(),
          x: left, y: segment.reduce(function (n, i) { return n + i.y; }, 0) / segment.length,
          w: right - left, h: Math.max.apply(null, segment.map(function (i) { return i.h; })),
          confidence: confidence, line: key
        });
      });
    });
    items.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    return { width: width, height: height, items: items.filter(function (i) { return i.s; }), ocr: true };
  }

  function recoverAlternatingWeeks(rows) {
    /* The school's blue circular 单/双 stamps are frequently read as 图/围/固/国/早/甲
       and 园/四/又/欢. Only apply these OCR-specific substitutions inside a genuine
       two-course cell, and leave every recovered week explicitly reviewable. */
    function marker(row) {
      var source = row.source || '';
      if (/(?:^|\s)(?:园|四|又|欢)(?:\s*[)\]])?(?=\s|$)/.test(source)) return 'B';
      if (/(?:^|\s)(?:围|图|固|国|早|甲)(?:\s*[)\]])?(?=\s|$)/.test(source)) return 'A';
      return '';
    }
    function cleanMarker(value) {
      return String(value || '').replace(/(?:\s|^)(?:园|四|又|欢|围|图|固|国|早|甲)(?:\s*[)\]])?\s*$/, '').trim();
    }
    rows.forEach(function (row, index) {
      if (index >= rows.length) return;
      var pair = rows.filter(function (r) { return r.day === row.day && r.periodIndex === row.periodIndex; });
      if (pair.length !== 2 || pair.some(function (r) { return (r.week || 'all') !== 'all'; })) return;
      var first = marker(pair[0]), second = marker(pair[1]);
      if (!first && !second) return;
      if (!first) first = second === 'A' ? 'B' : 'A';
      if (!second) second = first === 'A' ? 'B' : 'A';
      if (first === second) return;
      pair[0].week = first; pair[1].week = second;
      pair.forEach(function (r) {
        r.subject = cleanMarker(r.subject); r.subjectEn = cleanMarker(r.subjectEn);
        r.note = (r.note ? r.note + ' · ' : '') + 'A/B week recovered from the paired cell; compare with the original.';
      });
    });
  }

  function confidenceFor(rows, page) {
    recoverAlternatingWeeks(rows);
    var low = [];
    page.items.forEach(function (i) { if (i.confidence < 72) low.push(i.s); });
    rows.forEach(function (r) {
      r.parseMethod = 'ocr-layout'; r.confidence = page.confidence;
      r.reviewRequired = true; r.confirmed = false;
      var relevant = low.filter(function (text) { return (r.source || '').indexOf(text) >= 0; });
      if (relevant.length) r.note = (r.note ? r.note + ' · ' : '') + 'Low-confidence text: ' + relevant.slice(0, 6).join(' ');
    });
    return rows;
  }

  async function runPass(worker, readingCanvas, canvas, hLines, vLines, psm) {
    await worker.setParameters({ tessedit_pageseg_mode: String(psm), preserve_interword_spaces: '1' });
    var out = await worker.recognize(readingCanvas, { rotateAuto: false, rotateRadians: 0 }, {
      text: true, tsv: true, blocks: false, hocr: false, box: false, unlv: false,
      osd: false, pdf: false, imageColor: false, imageGrey: false, imageBinary: false,
      debug: false, layoutBlocks: false
    });
    var page = itemsFromTsv(out.data.tsv, canvas.width, canvas.height, vLines);
    page.hLines = hLines; page.vLines = vLines; page.confidence = out.data.confidence || 0;
    page.text = out.data.text || ''; page.preview = canvas; page.readingPreview = readingCanvas;
    page.psm = psm;
    page.rows = confidenceFor(global.TimetableParse.parsePages([page]), page);
    return page;
  }

  function passQuality(page) {
    var days = {};
    page.items.forEach(function (i) { var d = global.TimetableParse.dayOf(i.s); if (d >= 0) days[d] = true; });
    return page.rows.length * 24 + page.confidence + Object.keys(days).length * 70;
  }

  async function recogniseCanvas(canvas, progress, probe) {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    try {
      var worker = await loadEngine(progress);
      var hLines = horizontalRules(canvas), vLines = verticalRules(canvas, hLines);
      var readingCanvas = withoutPrintedRules(canvas, hLines, vLines);
      var page = await runPass(worker, readingCanvas, canvas, hLines, vLines, 11);
      /* Adaptive PSM 6 fallback when dense/shaded timetables yield low confidence or sparse cells */
      var expectedMin = hLines.length >= 4 && vLines.length >= 4 ? Math.max(4, Math.floor((hLines.length - 1) * 1.5)) : 4;
      if (!probe && (page.confidence < 66 || page.rows.length < expectedMin)) {
        if (progress) progress({ status: 'refining dense table layout', progress: 0.78 });
        var alt = await runPass(worker, readingCanvas, canvas, hLines, vLines, 6);
        if (passQuality(alt) > passQuality(page)) page = alt;
      }
      return page;
    } finally {
      releaseLater();
    }
  }

  function orientationQuality(page) {
    var days = {}, times = 0;
    page.items.forEach(function (i) {
      var day = global.TimetableParse.dayOf(i.s);
      if (day >= 0) days[day] = true;
      if (/^\d{1,2}[:.]\d{2}/.test(i.s)) times++;
    });
    var dayCount = Object.keys(days).length;
    /* The weekday header, time column and printed rules are structural anchors.
       A sideways page can produce more nonsense "cells" than an upright one;
       row count therefore must never decide which way up the document is. */
    page.dayCount = dayCount; page.timeCount = times;
    page.orientationScore = dayCount * 150 + times * 100 + Math.min(page.hLines.length, 50) * 8 + page.confidence + Math.min(page.rows.length, 50);
    page.orientationReliable = dayCount >= 3 && times >= 2 && page.hLines.length >= 3;
    return page.orientationScore;
  }

  /* Which way do the text lines run? Printed text makes the row profile of
     dark pixels alternate sharply (line, gap, line), while the column profile
     stays smooth; on a sideways page it is the other way round. Comparing the
     two profiles' contrast costs one pass over a ~360 px thumbnail and orders
     the rotations so the right one is usually tried first. It only orders the
     search: every orientation is still reachable. */
  function profileContrast(c) {
    var sw = Math.min(360, c.width), sh = Math.max(16, Math.round(c.height * sw / Math.max(1, c.width)));
    var t = canvasOf(sw, sh), ctx = t.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, sw, sh); ctx.drawImage(c, 0, 0, sw, sh);
    var d = ctx.getImageData(0, 0, sw, sh).data, rows = new Float64Array(sh), cols = new Float64Array(sw);
    for (var y = 0; y < sh; y++) for (var x = 0; x < sw; x++) {
      if (d[(y * sw + x) * 4] < 150) { rows[y]++; cols[x]++; }
    }
    function contrast(p) {
      var n = p.length, mean = 0, diff = 0, k;
      for (k = 0; k < n; k++) mean += p[k];
      mean /= Math.max(1, n);
      if (!mean) return 0;
      for (k = 1; k < n; k++) diff += Math.abs(p[k] - p[k - 1]);
      return diff / (n * mean);
    }
    return { rows: contrast(rows), cols: contrast(cols) };
  }

  function scaled(c, k) {
    var o = canvasOf(Math.round(c.width * k), Math.round(c.height * k)), ctx = o.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, 0, 0, o.width, o.height);
    return o;
  }

  /* The worker holds the eng+chi_sim models and its WASM heap (tens of MB).
     Free it a minute after the last recognition. */
  var idleTimer = null;
  function releaseLater() {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { idleTimer = null; global.TimetableOCR.close(); }, 60000);
  }

  async function recognize(file, progress) {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    try { return await recognizeOnce(file, progress); } finally { releaseLater(); }
  }

  async function recognizeOnce(file, progress) {
    if (progress) progress({ status: 'enhancing image contrast & alignment', progress: 0.12 });
    if (global.SPCore) await global.SPCore.load();
    var source = await imageFromFile(file), base = prepare(source);
    var pc = profileContrast(base);
    var sideways = pc.cols > pc.rows * 1.15;
    var order = sideways ? [90, 270, 0, 180] : [0, 180, 90, 270];
    /* The first guess runs at full resolution. If it is not a convincing
       timetable, the remaining orientations are only PROBED at half size
       (about a quarter of the work each), and just the winning probe is read
       again at full size. Worst case: 2 full reads + 3 probes, instead of
       4 full reads with a PSM 6 retry each (8). */
    var best = await recogniseCanvas(order[0] ? rotate(base, order[0]) : base, progress);
    best.angle = order[0];
    orientationQuality(best);
    if (!best.orientationReliable) {
      var probeScale = Math.min(base.width, base.height) >= 1400 ? 0.5 : 1;
      var top = null;
      for (var i = 1; i < order.length; i++) {
        if (progress) progress({ status: 'checking orientation', progress: .25 + .15 * i });
        var view = rotate(base, order[i]);
        var probe = await recogniseCanvas(probeScale < 1 ? scaled(view, probeScale) : view, progress, true);
        probe.angle = order[i]; probe.view = view;
        orientationQuality(probe);
        if (!top || probe.orientationScore > top.orientationScore) top = probe;
        if (probe.orientationReliable) break;
      }
      /* Compare like with like: the full-size first read is scored against the
         probe re-read at full size, never against the probe itself. */
      if (top && top.orientationScore > best.orientationScore * (probeScale < 1 ? 0.75 : 1)) {
        var full = probeScale < 1 ? await recogniseCanvas(top.view, progress) : top;
        full.angle = top.angle;
        orientationQuality(full);
        if (full.orientationScore > best.orientationScore) best = full;
      }
    }
    if (!best.rows.length) {
      var e = new Error('No reliable timetable cells were found. Try a sharper, upright photo, or use the editable grid.'); e.noGrid = true; throw e;
    }
    return best;
  }

  global.TimetableOCR = {
    /* Pure pixel kernels, exported for build-tools/test-wasm.mjs. */
    kernels: { preparePixels: preparePixels, deskewAngle: deskewAngle },
    recognize: recognize,
    recogniseCanvas: recogniseCanvas,
    prepare: prepare,
    deskew: deskew,
    itemsFromTsv: itemsFromTsv,
    horizontalRules: horizontalRules,
    verticalRules: verticalRules,
    withoutPrintedRules: withoutPrintedRules,
    repairOcrToken: repairOcrToken,
    close: function () {
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
      var p = enginePromise;
      enginePromise = null;
      return p ? p.then(function (w) { return w.terminate(); }, function () {}) : Promise.resolve();
    },
    profileContrast: profileContrast
  };
})(window);


/* === js/timetable-import.js === */
/* S-Planner — timetable-import.js
 * Recovered from js/halcyon-bundle.js (build 2026-12-06.111): the original
 * readable source was not in the repository. Local names are the minifier's.
 */
(function(e) {
  "use strict";
  var t = [ "Monday", "Tuesday", "Wednesday", "Thursday", "Friday" ], n = [ "周一", "周二", "周三", "周四", "周五" ], a = null;
  function r(e, t, n) {
    var a = document.createElement(e);
    return t && (a.className = t), null != n && (a.textContent = n), a;
  }
  function i(t, n) {
    return "zh" === e.I18N.getLang() ? n : t;
  }
  /* Known engine and file errors in the reader's language; anything else
     keeps its own text so the problem stays visible. */
  function ttErr(t) {
    var n = String(t && t.message || t || ""), a = e.I18N.t;
    if ("PDF engine could not load" === n) return a("tt_err_pdf_engine");
    if (/offline recognition engine could not load/i.test(n)) return a("tt_err_ocr_engine");
    if (/image could not be opened/i.test(n)) return a("tt_err_image");
    if (t && /^(InvalidPDFException|MissingPDFException|UnexpectedResponseException|FormatError)$/.test(t.name) || /invalid pdf|pdf structure|password/i.test(n)) return a("tt_err_pdf");
    return n;
  }
  function o(e) {
    var t = String(e || "").trim();
    try {
      t.normalize && (t = t.normalize("NFKC"));
    } catch (e) {}
    return t.replace(/\s+/g, " ").toLowerCase();
  }
  async function d(e, t, n) {
    var a = await e.getOperatorList(), r = n.OPS, i = [], o = [];
    function d(e, t, n) {
      return [ e[0] * t + e[2] * n + e[4], e[1] * t + e[3] * n + e[5] ];
    }
    function l(e, n) {
      var a = n[0] - e[0], r = n[1] - e[1];
      Math.abs(a) >= 50 && Math.abs(r) < 4 && i.push(t.height - (e[1] + n[1]) / 2), Math.abs(r) >= 40 && Math.abs(a) < 4 && o.push((e[0] + n[0]) / 2);
    }
    var s = [ 1, 0, 0, 1, 0, 0 ], c = [];
    function u(e) {
      return e.sort(function(e, t) {
        return e - t;
      }).filter(function(e, t, n) {
        return isFinite(e) && (!t || Math.abs(e - n[t - 1]) > 1);
      });
    }
    return a.fnArray.forEach(function(e, t) {
      var n = a.argsArray[t];
      if (e !== r.save) if (e !== r.restore) {
        if (e === r.transform) return o = n, void (s = [ (i = s)[0] * o[0] + i[2] * o[1], i[1] * o[0] + i[3] * o[1], i[0] * o[2] + i[2] * o[3], i[1] * o[2] + i[3] * o[3], i[0] * o[4] + i[2] * o[5] + i[4], i[1] * o[4] + i[3] * o[5] + i[5] ]);
        var i, o;
        if (e === r.constructPath) {
          var u = n[0], p = n[1], h = 0, m = null;
          u.forEach(function(e) {
            if (e === r.rectangle) {
              var t = p[h], n = p[h + 1], a = p[h + 2], i = p[h + 3];
              return l(d(s, t, n), d(s, t + a, n + i)), h += 4, void (m = null);
            }
            if (e === r.moveTo) return m = d(s, p[h], p[h + 1]), void (h += 2);
            if (e === r.lineTo) {
              var o = d(s, p[h], p[h + 1]);
              return m && l(m, o), m = o, void (h += 2);
            }
            return e === r.curveTo ? (h += 6, void (m = null)) : e === r.curveTo2 || e === r.curveTo3 ? (h += 4, 
            void (m = null)) : void (e === r.closePath && (m = null));
          });
        }
      } else s = c.pop() || s; else c.push(s.slice());
    }), {
      hLines: u(i),
      vLines: u(o)
    };
  }
  async function l(t) {
    for (var n = await (e.pdfjsLib ? Promise.resolve(e.pdfjsLib) : a || (a = new Promise(function(t, n) {
      var a = document.createElement("script");
      a.src = "js/vendor/pdf.min.js", a.onload = function() {
        e.pdfjsLib.GlobalWorkerOptions.workerSrc = "js/vendor/pdf.worker.js", t(e.pdfjsLib);
      }, a.onerror = function() {
        n(new Error("PDF engine could not load"));
      }, document.head.appendChild(a);
    }).catch(function(err) {
      /* A failed load must not be cached: the next file tries again. */
      throw a = null, err;
    }))), i = new Uint8Array(await t.arrayBuffer()), o = await n.getDocument({
      data: i,
      disableFontFace: !0,
      isEvalSupported: !1
    }).promise, l = [], s = [], c = 1; c <= o.numPages; c++) {
      var u = await o.getPage(c), p = u.getViewport({
        scale: 1
      }), h = await u.getTextContent(), m = await d(u, p, n), f = h.items.filter(function(e) {
        return e.str.trim();
      }).map(function(e) {
        return {
          s: e.str,
          x: e.transform[4],
          y: p.height - e.transform[5],
          w: e.width
        };
      });
      if (l.push({
        width: p.width,
        height: p.height,
        hLines: m.hLines,
        vLines: m.vLines,
        items: f
      }), f.length < 8) {
        var v = Math.min(2.5, 1800 / p.width), _ = u.getViewport({
          scale: v
        }), g = r("canvas");
        g.width = _.width, g.height = _.height, await u.render({
          canvasContext: g.getContext("2d"),
          viewport: _
        }).promise, s.push({
          page: c,
          canvas: g
        });
      }
    }
    var b = s.length ? s[0].canvas : r("canvas");
    if (!s.length) {
      var y = await o.getPage(1);
      v = Math.min(2, 900 / y.getViewport({
        scale: 1
      }).width), _ = y.getViewport({
        scale: v
      }), b.width = _.width, b.height = _.height, await y.render({
        canvasContext: b.getContext("2d"),
        viewport: _
      }).promise;
    }
    return {
      pages: l,
      preview: b,
      scans: s
    };
  }
  var s = null;
  function c() {
    return e.TimetableOCR ? Promise.resolve(e.TimetableOCR) : s || (s = new Promise(function(t, n) {
      var a = r("script");
      a.src = "js/timetable-ocr.js", a.onload = function() {
        t(e.TimetableOCR);
      }, a.onerror = function() {
        s = null, n(new Error("The offline recognition engine could not load."));
      }, document.head.appendChild(a);
    }));
  }
  e.TimetableImport = {
    open: function() {
      var a = r("div", "ttimp"), d = r("div", "ttimp__intro");
      d.appendChild(r("p", "ttimp__lede", i("Import a school timetable PDF, photo or scan. Recognition stays on this device; check the editable grid before saving.", "导入学校课表 PDF、照片或扫描件。识别只在本机进行，请在可编辑表格中核对后再保存。"))), 
      [ [ i("Original school PDF", "学校原始 PDF"), i("The printed table lines, weekday columns and lesson cells are read directly. Odd/even (A/B) lessons stay in their own week.", "直接读取原始表格线、星期列和课节格；单双周（A/B）课程保留各自周次。") ], [ i("Photo or scanned PDF", "拍照或扫描 PDF"), i("PNG and JPG photos and PDFs without a text layer use the bundled Chinese/English OCR. Direction, contrast and printed table lines are analysed on-device.", "PNG/JPG 照片和无文字层的 PDF 使用内置中英识别，在本机分析方向、对比度与印刷表格线。") ], [ i("Always review", "务必核对"), i("OCR candidates remain unconfirmed. Low-confidence cells are highlighted; correct the subject, teacher, room or week before importing.", "OCR 结果默认不确认，低置信度格子会高亮。导入前请修正科目、老师、教室或周次。") ], [ i("Your existing data", "现有数据"), i("A local safety snapshot is made immediately before import. Occupied slots are skipped rather than overwritten.", "导入前自动创建本机安全快照，已有课程的格子会跳过而不是覆盖。") ] ].forEach(function(e) {
        var t = r("p", "ttimp__note");
        t.appendChild(r("b", "ttimp__notekey", e[0])), t.appendChild(document.createTextNode(e[1])), 
        d.appendChild(t);
      }), a.appendChild(d);
      var s = r("div", "ttimp__pick"), u = document.createElement("input");
      u.type = "file", u.accept = ".pdf,image/png,image/jpeg", u.className = "ttimp__file", 
      u.setAttribute("aria-label", i("Choose timetable PDF or photo", "选择课表 PDF 或照片"));
      var p = r("p", "ttimp__status", i("Choose a PDF, PNG or JPG. OCR may take a little longer on the first use.", "请选择 PDF、PNG 或 JPG，首次识别需要载入本机模型。"));
      p.setAttribute("aria-live", "polite"), s.appendChild(u), s.appendChild(p);
      var h = document.createElement("textarea");
      h.className = "input ttimp__paste", h.rows = 4, h.placeholder = i('Or paste your timetable: one lesson per line — "Mon 1 Maths | Mr Chen | B12" — or copy the grid straight out of Excel.', '或者直接粘贴课表：每行一节课——"周一 1 数学 | 陈老师 | B12"——也可以直接从 Excel 复制整张表。');
      var m = r("button", "btn btn--sm", i("Fill the grid from this text", "用这段文字填充表格"));
      m.type = "button", m.addEventListener("click", function() {
        var t = e.TimetableParse.parseLines(h.value);
        t.length ? (p.textContent = i(t.length + " lines read. Check the grid, then import.", "已读取 " + t.length + " 行。核对表格后即可导入。"), 
        O(t.map(function(e) {
          return Object.assign({
            day: 0,
            periodIndex: 1,
            start: "",
            end: "",
            subject: "",
            subjectEn: "",
            teacher: "",
            room: "",
            week: "all",
            confirmed: !1,
            note: "",
            source: ""
          }, e, {
            confirmed: !0
          });
        }))) : p.textContent = i('Nothing recognised in that text. Each line needs a weekday and a period, e.g. "Mon 1 Maths | Mr Chen | B12".', "这段文字里没有识别到内容。每行需要星期和节次，例如「周一 1 数学 | 陈老师 | B12」。");
      }), s.appendChild(h), s.appendChild(m), a.appendChild(s);
      var f = r("div", "ttimp__preview");
      a.appendChild(f);
      var v = [], _ = "grid", g = "all", b = r("div", "ttimp__tablewrap"), y = r("table", "ttimp__table"), C = document.createElement("datalist");
      C.id = "ttimp-subj-list", b.appendChild(C), b.appendChild(y), a.appendChild(b);
      var w = r("div", "ttimp__rowctl"), k = r("button", "btn btn--sm", i("Grid", "表格"));
      k.type = "button";
      var x = r("button", "btn btn--sm btn--ghost", i("List", "列表"));
      x.type = "button", k.addEventListener("click", function() {
        _ = "grid", k.classList.remove("btn--ghost"), x.classList.add("btn--ghost"), M();
      }), x.addEventListener("click", function() {
        _ = "list", x.classList.remove("btn--ghost"), k.classList.add("btn--ghost"), M();
      });
      var E = document.createElement("select");
      E.className = "input ttimp__week", [ [ "all", i("Every week", "每周") ], [ "A", i("Odd (A)", "单周 A") ], [ "B", i("Even (B)", "双周 B") ] ].forEach(function(e) {
        var t = document.createElement("option");
        t.value = e[0], t.textContent = e[1], E.appendChild(t);
      }), E.title = i("Which week the grid is editing", "表格正在编辑哪一周"), E.addEventListener("change", function() {
        g = E.value, M();
      }), w.appendChild(k), w.appendChild(x), w.appendChild(E);
      var S = r("button", "btn btn--sm", i("Add a row", "添加一行"));
      S.type = "button", w.appendChild(S);
      var I = r("button", "btn btn--sm btn--ghost", i("Check all rows", "全部勾选"));
      I.type = "button", I.addEventListener("click", function() {
        v.forEach(function(e) {
          e.subject && (e.confirmed = !0);
        }), M();
      }), w.appendChild(I);
      var A = r("button", "btn btn--sm btn--ghost", i("Clear all", "全部取消"));
      A.type = "button", A.addEventListener("click", function() {
        v.forEach(function(e) {
          e.confirmed = !1;
        }), M();
      }), w.appendChild(A), a.appendChild(w);
      var N = r("div", "ttimp__sync");
      a.appendChild(N);
      var L = r("div", "ttimp__actions"), j = r("button", "btn btn--primary", i("Import timetable", "导入课表"));
      function M() {
        !function() {
          C.textContent = "";
          var t = {}, n = function(e) {
            e && !t[e] && (t[e] = !0, C.appendChild(new Option(e, e)));
          };
          e.Store.all("subjects").forEach(function(e) {
            n(e.name), n(e.nameZh);
          }), v.forEach(function(e) {
            n(e.subject);
          });
        }(), "grid" !== _ ? function() {
          y.textContent = "", y.className = "ttimp__table ttimp__list";
          var a = r("tr");
          [ i("Day", "星期"), i("Period", "节次"), i("Subject", "科目"), i("Teacher", "老师"), i("Room", "教室"), i("Week", "周次"), i("OK", "确认"), "" ].forEach(function(e) {
            a.appendChild(r("th", "", e));
          }), y.appendChild(a), v.forEach(function(a, o) {
            var d = r("tr");
            a.subject && !a.confirmed && d.classList.add("needs-review");
            var l = r("td"), s = document.createElement("select");
            s.className = "input", t.forEach(function(t, a) {
              var r = document.createElement("option");
              r.value = a, r.textContent = "zh" === e.I18N.getLang() ? n[a] : t, s.appendChild(r);
            }), s.value = a.day, s.addEventListener("change", function() {
              a.day = Number(s.value);
            }), l.appendChild(s), d.appendChild(l);
            var c = r("td"), u = document.createElement("input");
            u.className = "input ttimp__num", u.type = "number", u.min = 1, u.max = 12, u.value = a.periodIndex, 
            u.addEventListener("input", function() {
              /* A whole period number 1-12, as the field offers: 1.5 or 500
                 used to create a period with that number. */
              a.periodIndex = Math.min(12, Math.max(1, Math.round(Number(u.value)) || 1));
            }), c.appendChild(u), d.appendChild(c), [ [ "subject", i("Subject", "科目") ], [ "teacher", i("Teacher", "老师") ], [ "room", i("Room", "教室") ] ].forEach(function(e) {
              var t = r("td"), n = document.createElement("input");
              n.className = "input", n.value = a[e[0]] || "", n.placeholder = e[1], n.addEventListener("input", function() {
                a[e[0]] = n.value.trim(), a.confirmed = !1;
              }), t.appendChild(n), d.appendChild(t);
            });
            var p = r("td"), h = document.createElement("select");
            h.className = "input", [ [ "all", i("Every week", "每周") ], [ "A", i("Odd (A)", "单周 A") ], [ "B", i("Even (B)", "双周 B") ] ].forEach(function(e) {
              var t = document.createElement("option");
              t.value = e[0], t.textContent = e[1], h.appendChild(t);
            }), h.value = a.week, h.addEventListener("change", function() {
              a.week = h.value, a.confirmed = !1;
            }), p.appendChild(h), d.appendChild(p);
            var m = r("td"), f = document.createElement("input");
            f.type = "checkbox", f.checked = a.confirmed, f.addEventListener("change", function() {
              a.confirmed = f.checked;
            }), m.appendChild(f), d.appendChild(m);
            var _ = r("td"), g = r("button", "iconbtn", "×");
            g.type = "button", g.title = i("Remove row", "删除该行"), g.addEventListener("click", function() {
              v.splice(o, 1), M(), F();
            }), _.appendChild(g), d.appendChild(_), a.subject || d.classList.add("is-empty"), 
            y.appendChild(d);
          });
        }() : function() {
          y.textContent = "", y.className = "ttimp__table ttimp__grid";
          var a = e.Store.all("periods").slice().sort(function(e, t) {
            return e.index - t.index;
          }), o = r("tr");
          o.appendChild(r("th", "ttimp__ph", i("Period", "节次"))), t.forEach(function(t, a) {
            var i = r("th", "", "zh" === e.I18N.getLang() ? n[a] : t);
            a > 4 && i.classList.add("ttimp__wkend"), o.appendChild(i);
          }), y.appendChild(o);
          for (var d = 1; d <= T(); d++) {
            var l = r("tr"), s = a[d - 1], c = r("th", "ttimp__ph");
            c.appendChild(r("span", "ttimp__pnum", String(d))), s && s.start && c.appendChild(r("span", "ttimp__ptime", s.start + "–" + s.end)), 
            l.appendChild(c);
            for (var u = 0; u < t.length; u++) l.appendChild(U(u, d));
            y.appendChild(l);
          }
        }();
      }
      function T() {
        var t = e.Store.all("periods").length;
        return v.forEach(function(e) {
          t = Math.max(t, Number(e.periodIndex) || 0);
        }), Math.max(t, 8);
      }
      function D(e, t) {
        return Object.assign({
          day: 0,
          periodIndex: 1,
          start: "",
          end: "",
          subject: "",
          subjectEn: "",
          teacher: "",
          room: "",
          week: "all",
          confirmed: !1,
          note: "",
          source: ""
        }, {
          day: e,
          periodIndex: t,
          week: g,
          _blank: !0
        });
      }
      function U(e, t) {
        var n = r("td", "ttimp__cell" + (e > 4 ? " ttimp__wkend" : "")), a = v.filter(function(n) {
          return n.day === e && Number(n.periodIndex) === t && ("all" === g || (n.week || "all") === g || "all" === (n.week || "all"));
        });
        return a.length || (a = [ D(e, t) ]), a.forEach(function(e) {
          !function(e, t, n) {
            var a = r("div", "ttimp__lesson" + (t.subject && !t.confirmed ? " needs-review" : "")), o = r("div", "ttimp__lesson-head");
            if (o.appendChild(r("span", "ttimp__weekbadge", "A" === t.week ? i("Odd A", "单周 A") : "B" === t.week ? i("Even B", "双周 B") : i("Every week", "每周"))), 
            t.subject) {
              var d = r("button", "ttimp__confirm", t.confirmed ? i("✓ Checked", "✓ 已核对") : i("Check", "核对"));
              d.type = "button", d.setAttribute("aria-pressed", t.confirmed ? "true" : "false"), 
              d.title = t.note || i("Check this cell against the original", "对照原图核对这一格"), d.addEventListener("click", function() {
                t.confirmed = !t.confirmed, t.reviewRequired = !t.confirmed, M();
              }), o.appendChild(d);
            }
            a.appendChild(o);
            var l = document.createElement("input");
            l.className = "input ttimp__subj", l.setAttribute("list", "ttimp-subj-list"), l.setAttribute("aria-label", i("Subject, day " + (t.day + 1) + ", period " + t.periodIndex, "星期 " + (t.day + 1) + " 第 " + t.periodIndex + " 节科目")), 
            l.placeholder = i("+ add", "+ 添加"), l.value = t.subject || "", l.addEventListener("input", function() {
              t._blank && (t._blank = !1, v.push(t)), t.subject = l.value.trim(), t.confirmed = !!t.subject, 
              t.reviewRequired = !1, a.classList.toggle("needs-review", !1);
            }), a.appendChild(l);
            var s = r("div", "ttimp__more is-open");
            if ([ [ "teacher", i("Teacher", "老师") ], [ "room", i("Room", "教室") ] ].forEach(function(e) {
              var n = document.createElement("input");
              n.className = "input ttimp__mini", n.placeholder = e[1], n.value = t[e[0]] || "", 
              n.setAttribute("aria-label", e[1]), n.addEventListener("input", function() {
                t[e[0]] = n.value.trim(), t.confirmed = !1, a.classList.add("needs-review");
              }), s.appendChild(n);
            }), a.appendChild(s), t.note && /low-confidence/i.test(t.note)) {
              var c = r("span", "ttimp__uncertain", i("Some text is uncertain — compare with the image.", "部分文字不确定，请对照原图。"));
              c.title = t.note, a.appendChild(c);
            }
            n && a.classList.add("is-alternating"), e.appendChild(a);
          }(n, e, a.length > 1);
        }), n;
      }
      function P() {
        var e = {}, t = [];
        return v.forEach(function(n) {
          var a = (n.subject || "").trim();
          a && !e[a] && (e[a] = !0, t.push(a));
        }), t;
      }
      function F() {
        N.textContent = "";
        var t = P();
        if (t.length) {
          N._maps = {}, N.appendChild(r("h3", "ttimp__h", i("Subject sync", "科目同步"))), N.appendChild(r("p", "ttimp__hint", i("For each scanned subject, choose an existing course or create a new one. A course code helps distinguish separate sections with the same name. Old records move only when you select them.", "为每个扫描科目选择现有课程或新建课程。同名的不同班级可用课程代码区分；只有明确选择后才迁移旧记录。")));
          var n = e.Store.all("subjects").filter(function(e) {
            return !e.archived;
          });
          t.forEach(function(e, t) {
            var a = r("div", "ttimp__map");
            a.appendChild(r("span", "ttimp__mapname", e));
            var d = r("div", "ttimp__mode"), l = document.createElement("input");
            l.type = "radio", l.name = "ttimp-mode-" + t, l.value = "sync";
            var s = document.createElement("input");
            s.type = "radio", s.name = "ttimp-mode-" + t, s.value = "new";
            var c = document.createElement("label");
            c.className = "ttimp__radio", c.appendChild(l), c.appendChild(document.createTextNode(i("Sync existing", "同步现有课程")));
            var u = document.createElement("label");
            u.className = "ttimp__radio", u.appendChild(s), u.appendChild(document.createTextNode(i("Create new", "新建课程"))), 
            d.appendChild(c), d.appendChild(u);
            var p = document.createElement("select");
            p.className = "input";
            var h = o(e), m = n.filter(function(e) {
              return [ e.name, e.nameZh ].some(function(e) {
                return o(e) === h;
              });
            }), f = 1 === m.length ? m[0] : null;
            m.length > 1 && p.appendChild(new Option(i("Choose a course…", "请选择具体课程…"), "")), 
            n.forEach(function(sub) {
              p.appendChild(new Option(sub.name + (sub.nameZh ? " / " + sub.nameZh : "") + (sub.code ? e.I18N.sep(" · ") + sub.code : ""), sub.id));
            }), l.checked = !!f, s.checked = !f, p.value = f ? f.id : "", p.disabled = !f;
            var v = document.createElement("input");
            v.className = "input", v.type = "text", v.maxLength = 60, v.placeholder = i("Course code for a new subject (needed to distinguish same-name sections)", "新科目课程代码（区分同名班级时填写）");
            var _ = document.createElement("select");
            _.className = "input", _.appendChild(new Option(i("Name: from PDF", "名称：用 PDF 名称"), "pdf")), 
            _.appendChild(new Option(i("Name: from existing course", "名称：用现有课程"), "existing"));
            var g = document.createElement("select");
            g.className = "input", g.appendChild(new Option(i("Move no old records", "不迁移旧记录"), "")), 
            n.forEach(function(e) {
              g.appendChild(new Option(e.name, e.id));
            }), l.addEventListener("change", function() {
              p.disabled = !l.checked;
            }), s.addEventListener("change", function() {
              p.disabled = !l.checked;
            }), a.appendChild(d), a.appendChild(p), a.appendChild(v), a.appendChild(_), a.appendChild(g), 
            N.appendChild(a), N._maps[e] = {
              mode: function() {
                return l.checked ? "sync" : "new";
              },
              target: p,
              courseCode: v,
              nameSrc: _,
              move: g
            };
          });
        }
      }
      function O(e) {
        (v = e).length || (v = [ {
          day: 0,
          periodIndex: 1,
          start: "",
          end: "",
          subject: "",
          subjectEn: "",
          teacher: "",
          room: "",
          week: "all",
          confirmed: !1,
          note: "",
          source: ""
        } ]);
        var t = v.some(function(e) {
          return e.subject && "all" === (e.week || "all");
        });
        !t && v.some(function(e) {
          return e.subject && "A" === e.week;
        }) ? g = "A" : !t && v.some(function(e) {
          return e.subject && "B" === e.week;
        }) && (g = "B"), E.value = g, M(), F();
      }
      j.type = "button", L.appendChild(j), a.appendChild(L);
      var R = 0;
      return u.addEventListener("change", async function() {
        var t = u.files && u.files[0];
        if (t) {
          var n = ++R;
          f.textContent = "", u.disabled = !0;
          try {
            if (/\.pdf$/i.test(t.name)) {
              p.textContent = i("Reading the PDF on this device…", "正在本机读取 PDF…");
              var a = await l(t);
              f.appendChild(a.preview);
              var r = e.TimetableParse.parsePages(a.pages);
              if (!r.length && a.scans.length) for (var o = await c(), d = 0; d < a.scans.length; d++) {
                p.textContent = i("Scanning page " + a.scans[d].page + " on this device…", "正在本机识别第 " + a.scans[d].page + " 页…");
                var s = await o.recogniseCanvas(a.scans[d].canvas, v);
                if (n !== R) return;
                r = r.concat(s.rows);
              }
              if (!r.length) return p.textContent = i("No timetable grid found. The original is preserved above — add or correct rows manually.", "未识别到课表网格。原图保留在上方，请手动添加或修正行。"), 
              void O([ {
                day: 0,
                periodIndex: 1,
                start: "",
                end: "",
                subject: "",
                subjectEn: "",
                teacher: "",
                room: "",
                week: "all",
                confirmed: !1,
                note: "",
                source: ""
              } ]);
              p.textContent = i(r.length + " cells read from the PDF. Check them and A/B weeks before importing.", "已从 PDF 读取 " + r.length + " 项。请核对内容及 A/B 周后再导入。"), 
              O(r.map(function(e) {
                return Object.assign({
                  day: 0,
                  periodIndex: 1,
                  start: "",
                  end: "",
                  subject: "",
                  subjectEn: "",
                  teacher: "",
                  room: "",
                  week: "all",
                  confirmed: !1,
                  note: "",
                  source: ""
                }, e, {
                  confirmed: !1
                });
              }));
            } else {
              p.textContent = i("Preparing the photo for on-device recognition…", "正在准备照片，在本机识别…");
              var h = await c(), m = await h.recognize(t, v);
              if (n !== R) return;
              f.appendChild(m.preview), p.textContent = i(m.rows.length + " candidates found (" + Math.round(m.confidence) + "% average OCR confidence). Review every highlighted cell before importing.", "识别到 " + m.rows.length + " 个候选项（平均置信度 " + Math.round(m.confidence) + "%）。请逐项核对，特别是高亮格子。"), 
              O(m.rows.map(function(e) {
                return Object.assign({
                  day: 0,
                  periodIndex: 1,
                  start: "",
                  end: "",
                  subject: "",
                  subjectEn: "",
                  teacher: "",
                  room: "",
                  week: "all",
                  confirmed: !1,
                  note: "",
                  source: ""
                }, e, {
                  confirmed: !1,
                  reviewRequired: !0
                });
              }));
            }
          } catch (e) {
            p.textContent = i("Could not recognise this file: ", "无法识别该文件：") + ttErr(e) + i(" You can still use the editable grid below.", " 仍可使用下方可编辑表格。"), 
            O([ {
              day: 0,
              periodIndex: 1,
              start: "",
              end: "",
              subject: "",
              subjectEn: "",
              teacher: "",
              room: "",
              week: "all",
              confirmed: !1,
              note: "",
              source: ""
            } ]);
          } finally {
            n === R && (u.disabled = !1);
          }
        }
        function v(e) {
          if (n === R) {
            var t = "recognizing text" === e.status ? i("Reading the printed text… ", "正在识别印刷文字… ") : "loading language traineddata" === e.status ? i("Loading the bundled language model… ", "正在载入内置语言模型… ") : "checking orientation" === e.status ? i("Checking page orientation… ", "正在检查页面方向… ") : i("Preparing offline recognition… ", "正在准备离线识别… ");
            "recognizing text" !== e.status && "checking orientation" !== e.status || (t += Math.round(100 * (e.progress || 0)) + "%"), 
            p.textContent = t;
          }
        }
      }), S.addEventListener("click", function() {
        v.push({
          day: 0,
          periodIndex: 1,
          start: "",
          end: "",
          subject: "",
          subjectEn: "",
          teacher: "",
          room: "",
          week: "all",
          confirmed: !1,
          note: "",
          source: ""
        }), M(), F();
      }), j.addEventListener("click", function() {
        if (v.length) {
          v.forEach(function(e) {
            e.subject = String(e.subject || "").trim();
          });
          var t = v.filter(function(e) {
            return e.subject;
          });
          if (t.length) try {
            var n = e.Store.all("periods").slice(), a = {};
            n.forEach(function(e) {
              a[e.index] = e;
            });
            var r = e.Store.all("subjects"), d = {};
            r.forEach(function(e) {
              d[e.id] = e;
            });
            var l = {}, s = e.Store.settings(), c = N._maps || {}, u = P();
            if (u.some(function(e) {
              return !c[e];
            })) return F(), void (p.textContent = i("Subject names changed. Review the refreshed subject mapping, then import again.", "科目名称已变化。请检查更新后的科目映射，再次点击导入。"));
            var h = "", m = [];
            if (u.forEach(function(t) {
              if (!h) {
                var n = c[t];
                if ("sync" !== n.mode()) {
                  var a = "existing" === n.nameSrc.value && n.target.value ? (d[n.target.value] || {}).name : "", r = String("existing" === n.nameSrc.value && a || t).trim(), l = String(n.courseCode.value || "").trim();
                  if (r) {
                    var s = {
                      name: r,
                      nameZh: /[\u4e00-\u9fa5]/.test(r) ? r : "",
                      code: l
                    };
                    if (e.Store.findSubjectDuplicate(s)) h = i("A subject with that name and course code already exists. Sync it to the existing course or enter a distinct course code.", "已有相同名称和课程代码的科目。请同步到现有科目，或填写不同课程代码。"); else {
                      var u = o(r) + "|" + o(l);
                      m.some(function(e) {
                        return e.key === u;
                      }) ? h = i("Two imported names resolve to the same new subject. Map them to one existing course or use distinct course codes.", "两个导入名称会创建同一科目。请将它们映射到同一现有科目，或使用不同课程代码。") : m.push({
                        key: u,
                        name: r,
                        code: l
                      });
                    }
                  } else h = i("A new subject needs a name.", "新科目必须填写名称。");
                } else {
                  var p = e.Store.get("subjects", n.target.value);
                  if (!p) return void (h = i("Choose an existing course for every “Sync existing” row.", "每个“同步现有课程”项目都必须选择一个科目。"));
                  if ("pdf" === n.nameSrc.value && t && t !== p.name) {
                    var f = {
                      name: t
                    };
                    /[\u4e00-\u9fa5]/.test(t) && (f.nameZh = t), e.Store.findSubjectDuplicate(Object.assign({}, p, f), p.id) && (h = i("That name and course code already belong to another subject. Choose the existing course or keep its current name.", "该名称和课程代码已属于另一科目。请选择现有科目，或保留当前名称。"));
                  }
                }
              }
            }), h) return e.UI.toast(h, "error"), void (p.textContent = h);
            function g(t, n) {
              t && n && t !== n && (e.Store.moveSubjectReferences(t, n), d[t] && e.Store.patch("subjects", t, {
                archived: !0
              }));
            }
            var snapAt = (e.Store.snapshot("pre-timetable-import") || {}).at, wrote = !0;
            u.forEach(function(t) {
              var n = c[t];
              if ("sync" === n.mode()) {
                var a = n.target.value, r = d[a];
                if ("pdf" === n.nameSrc.value && t && t !== r.name) {
                  var o = {
                    name: t
                  };
                  /[\u4e00-\u9fa5]/.test(t) && (o.nameZh = t), e.Store.patch("subjects", a, o), d[a] = Object.assign({}, r, o);
                }
                return l[t] = a, void g(n.move.value, a);
              }
              var u = "existing" === n.nameSrc.value && n.target.value ? (d[n.target.value] || {}).name : "", p = String("existing" === n.nameSrc.value && u || t).trim(), h = e.Store.addSubject({
                name: p,
                nameZh: /[\u4e00-\u9fa5]/.test(p) ? p : "",
                code: String(n.courseCode.value || "").trim(),
                teacher: s.teacher || "",
                room: "",
                color: e.Theme && e.Theme.read && e.Theme.read().hex || "#2447f0",
                archived: !1
              });
              if (!h.ok) throw new Error(i("Subject changed while the import was open. Review the mapping and try again.", "导入期间科目信息发生变化，请重新检查映射后再试。"));
              var m = h.subject;
              d[m.id] = m, l[t] = m.id, g(n.move.value, m.id);
            });
            var f = 0, _ = 0;
            t.forEach(function(t) {
              var n = a[t.periodIndex];
              n || (n = e.Store.add("periods", {
                index: t.periodIndex,
                start: t.start || "08:00",
                end: t.end || "08:45"
              }), a[t.periodIndex] = n);
              var r = l[t.subject];
              if (!r) throw new Error(i("No validated subject mapping exists for “" + t.subject + "”. Review the subject sync choices before importing.", "“" + t.subject + "”没有有效科目映射，请先检查科目同步选项。"));
              e.Store.all("timetable").some(function(e) {
                return e.day === t.day && e.periodId === n.id && (e.week || "all") === t.week;
              }) ? _++ : (e.Store.add("timetable", {
                subjectId: r,
                periodId: n.id,
                day: t.day,
                week: t.week,
                teacher: t.teacher || "",
                room: t.room || "",
                note: t.note || ""
              }), f++);
            }), t.some(function(e) {
              return "A" === e.week || "B" === e.week;
            }) && e.Store.setSettings({
              rotation: !0
            }), e.App.refresh(), e.UI.toast(i("Imported " + f + " lessons" + (_ ? ", skipped " + _ + " conflicts" : "") + ".", "已导入 " + f + " 节课" + (_ ? "，跳过 " + _ + " 个冲突" : "") + "。"), "ok"), 
            e.UI.closeAll();
          } catch (b) {
            /* A failure after the first write would leave half an import
               behind. Writes are synchronous, so nothing has been uploaded
               yet: put the pre-import snapshot back. */
            var back = !1;
            if (wrote && snapAt) try {
              back = e.Store.restoreSnapshot(snapAt);
            } catch (x) {}
            if (back) e.App.refresh(), e.UI.toast(e.I18N.t("tt_err_rolled_back", {
              msg: ttErr(b)
            }), "error"); else e.UI.toast(i("Import failed: ", "导入失败：") + ttErr(b), "error");
            console.error(b);
          }
        }
      }), O([ {
        day: 0,
        periodIndex: 1,
        start: "",
        end: "",
        subject: "",
        subjectEn: "",
        teacher: "",
        room: "",
        week: "all",
        confirmed: !1,
        note: "",
        source: ""
      } ]), e.UI.dialog({
        title: i("Import timetable", "导入课表"),
        body: a,
        size: "lg",
        actions: [ {
          label: i("Close", "关闭"),
          value: null
        } ]
      });
    },
    readPdf: l
  };
})(window);

