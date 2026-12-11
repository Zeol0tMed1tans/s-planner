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
