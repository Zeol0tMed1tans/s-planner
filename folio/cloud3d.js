/* S-Planner — folio/cloud3d.js
 * Galaxy host for Folio: the dot-index / galaxy shell (Folio.renderCloud3D)
 * and the iframe bridge (Folio.GalaxyReference: mount, payload, orbit-save
 * apply). Recovered from folio/folio-bundle.js: the original readable source
 * was not in the repository. Local names are the minifier's except where a
 * function was renamed for a fix.
 * Built into folio/folio.js and folio/folio-bundle.js by
 * build-tools/build-folio.mjs.
 */
(function(e) {
    "use strict";
    var n = e.Folio = e.Folio || {}, t = null, a = null;
    function r(e, n, t, a) {
        var r = e.createElement(n);
        return t && (r.className = t), null != a && (r.textContent = a), r;
    }
    function o(e, n) {
        var t = r(e, "span", "dotindex__icon");
        return t.setAttribute("aria-hidden", "true"), t.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + ({
            plus: '<path d="M12 5v14M5 12h14"/>',
            layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
            list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".8" fill="currentColor"/><circle cx="4.5" cy="12" r=".8" fill="currentColor"/><circle cx="4.5" cy="18" r=".8" fill="currentColor"/>',
            hide: '<path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A10.8 10.8 0 0 1 12 4c5.5 0 9 5.2 9 8a12.3 12.3 0 0 1-2.1 3.8M6.2 6.2A13.4 13.4 0 0 0 3 12c0 2.8 3.5 8 9 8a9.8 9.8 0 0 0 4-.8"/>',
            arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
            search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
            close: '<path d="m7 7 10 10M17 7 7 17"/>',
            chevron: '<path d="m9 5 7 7-7 7"/>',
            book: '<path d="M4 5h11a5 5 0 0 1 5 5v9H9a5 5 0 0 1-5-5z"/><path d="M8 10h8M8 14h5"/>',
            more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
        }[n] || "") + "</svg>", t;
    }
    /* Push current notes/subjects to a mounted galaxy without re-rendering the
       page. The host calls it when Notes is shown again: the galaxy may have
       been mounted (prewarm) before the library had loaded. */
    n.refreshGalaxyData = function(notes, subjects) {
        if (a && a.repaint && a.frame && a.frame.isConnected) a.repaint(notes, subjects);
    };
    n.renderCloud3D = function(i) {
        var d = i.subject || "all";
        if (t && a && a.key === d && a.frame && a.frame.isConnected) return a.repaint && a.repaint(i.galaxyNotes || i.notes, i.subjects), 
        a.resume && a.resume(), a.applyTheme && a.applyTheme(), t;
        t && t.destroy();
        var s = i.box.ownerDocument, l = !!i.zh;
        function p(e, n) {
            return l ? e : n;
        }
        function c(e, n, t, a) {
            var i = r(s, "button", "dotindex__group-action " + (t || ""));
            return i.type = "button", i.title = n, i.setAttribute("aria-label", n), i.appendChild(o(s, e)), 
            i.addEventListener("click", a), i;
        }
        var u = i.query || "", g = "all", x = r(s, "section", "note-space dotindex");
        function h() {
            x.classList.remove("is-controls-open");
            var n = x.querySelector(".notes-controls-panel");
            n && (n.hidden = !0);
            var t = x.querySelector(".notes-controls-scrim");
            t && (t.hidden = !0), e.FolioHost && e.FolioHost.syncControls && e.FolioHost.syncControls();
        }
        x.setAttribute("data-testid", "dot-index");
        var f = r(s, "header", "note-space__hero"), b = r(s, "div", "note-space__copy");
        b.appendChild(r(s, "div", "note-space__eyebrow", "S-PLANNER / " + p("笔记", "NOTES")));
        var m = "all" !== i.subject ? i.subjectFor(i.subject) : null, v = r(s, "h2", "note-space__title");
        v.textContent = m ? m.name : p("笔记", "Notes"), b.appendChild(v);
        var _ = i.subjects.filter(function(e) {
            return i.notes.some(function(n) {
                return n.subjectId === e.id;
            });
        }).length;
        b.appendChild(r(s, "p", "note-space__sub", i.notes.length + p(" 篇笔记 · ", " notes · ") + _ + p(" 个科目", 1 === _ ? " subject" : " subjects"))), 
        f.appendChild(b);
        var w = r(s, "div", "note-space__actions"), y = r(s, "button", "ns-btn ns-btn--subjects");
        y.type = "button", y.appendChild(o(s, "layers")), y.appendChild(r(s, "span", null, p("科目", "Subjects"))), 
        y.setAttribute("aria-label", p("添加、隐藏或恢复科目", "Add, hide or restore subjects")), 
        y.setAttribute("data-testid", "manage-subjects"), y.addEventListener("click", function() {
            h(), i.onManageSubjects();
        }), w.appendChild(y);
        var k = r(s, "button", "ns-btn ns-btn--list");
        k.type = "button", k.appendChild(o(s, "list")), k.appendChild(r(s, "span", null, p("列表", "List"))), 
        k.setAttribute("aria-label", p("打开紧凑列表", "Open compact list")), k.addEventListener("click", function() {
            h(), i.onList();
        }), w.appendChild(k);
        var C = r(s, "button", "ns-btn ns-btn--primary");
        C.type = "button", C.appendChild(o(s, "plus")), C.appendChild(r(s, "span", null, p("新建", "Create"))), 
        C.setAttribute("data-testid", "new-note"), C.setAttribute("aria-haspopup", "dialog"), 
        C.setAttribute("aria-label", p("新建笔记或上传文件", "Create a note or upload files")), C.addEventListener("click", function() {
            h(), (i.onAdd || i.onNew)();
        }), w.appendChild(C);
        var j = r(s, "button", "ns-btn");
        j.type = "button", j.appendChild(o(s, "book")), j.appendChild(r(s, "span", null, p("复习", "Study"))), 
        j.setAttribute("aria-label", p("打开复习", "Open study")), j.addEventListener("click", function() {
            h();
            var e = document.querySelector("#folio-host"), n = e && e.shadowRoot && e.shadowRoot.getElementById("navStudy");
            n && n.click();
        }), w.insertBefore(j, C), f.appendChild(w), x.appendChild(f);
        var S = r(s, "div", "folio-search");
        S.appendChild(o(s, "search"));
        var z = r(s, "input", "folio-search__input");
        z.type = "search", z.value = u, z.placeholder = p("搜索标题、正文或标签…", "Search titles, text or tags…"), 
        z.setAttribute("aria-label", p("搜索全部笔记", "Search your notes")), z.autocomplete = "off", 
        z.spellcheck = !1, S.appendChild(z);
        var E = r(s, "button", "folio-search__clear");
        E.type = "button", E.setAttribute("aria-label", p("清除搜索", "Clear search")), E.appendChild(o(s, "close")), 
        E.hidden = !u, E.addEventListener("click", function() {
            z.value = "", se(""), z.focus();
        }), S.appendChild(E);
        var A = r(s, "div", "note-space__tools");
        A.appendChild(S);
        var N = r(s, "div", "folio-filters");
        N.setAttribute("role", "group"), N.setAttribute("aria-label", p("笔记筛选", "Note filters"));
        var L = {};
        function I(e, n) {
            var t = r(s, "button", "folio-filter" + (e === g ? " is-on" : ""), n);
            t.type = "button", t.setAttribute("data-filter", e), t.setAttribute("aria-pressed", e === g ? "true" : "false"), 
            t.addEventListener("click", function() {
                g = e, re.filter = e, Object.keys(L).forEach(function(n) {
                    var t = n === e;
                    L[n].classList.toggle("is-on", t), L[n].setAttribute("aria-pressed", t ? "true" : "false");
                }), h(), xe();
            }), L[e] = t, N.appendChild(t);
        }
        I("all", p("全部笔记", "All notes")), I("starred", p("已加星", "Starred")), I("progress", p("进度", "Progress")), 
        A.appendChild(N);
        var T = r(s, "button", "ns-btn reference-menu");
        T.type = "button", T.hidden = !0, T.title = p("文库选项", "Library options"), T.setAttribute("aria-label", T.title), 
        T.appendChild(o(s, "more")), T.addEventListener("click", function() {
            var e = T.getBoundingClientRect();
            h(), a && a.menu && a.menu(e);
        }), A.appendChild(T);
        var M = r(s, "div", "notes-controls-scrim");
        M.hidden = !0, M.addEventListener("click", h), x.appendChild(M);
        var P = r(s, "section", "notes-controls-panel glass");
        P.hidden = !0, P.setAttribute("aria-label", p("笔记控制", "Notes controls"));
        var O = r(s, "div", "notes-controls-panel__head");
        O.appendChild(r(s, "strong", null, p("笔记控制中心", "Notes Control Center")));
        var D = r(s, "button", "ns-btn notes-paper-toggle");
        D.type = "button";
        var R = "light" === e.document.documentElement.getAttribute("data-theme");
        if (D.textContent = R ? p("纸张：白色", "Paper: white") : p("纸张：黑色", "Paper: black"), 
        D.setAttribute("aria-pressed", String(R)), D.addEventListener("click", function() {
            var n = "dark" === e.document.documentElement.getAttribute("data-theme");
            e.Store && e.Store.setSettings && e.Store.setSettings({
                theme: n ? "light" : "dark"
            });
        }), O.appendChild(D), n.requestSubjectDeletion) {
            var H = r(s, "button", "ns-btn dotindex__clear-all", p("一键清空科目", "Clear all subjects"));
            H.type = "button", H.disabled = !(i.subjects && i.subjects.length), H.title = p("按安全确认流程清空所有科目", "Safely clear all subjects with confirmation"), 
            H.addEventListener("click", function() {
                var e = (i.subjects || []).map(function(e) {
                    return e.id;
                }).filter(Boolean);
                e.length && (h(), n.requestSubjectDeletion(e));
            }), O.appendChild(H);
        }
        var F = r(s, "button", "ns-btn notes-controls-panel__close", p("关闭", "Close"));
        if (F.type = "button", F.addEventListener("click", h), O.appendChild(F), P.appendChild(O), 
        P.appendChild(f), P.appendChild(A), e.GalaxyReference) {
            var B = r(s, "div", "notes-controls-engine");
            B.appendChild(r(s, "span", "notes-controls-engine__label", p("视界星系引擎", "Horizon Galaxy Engine")));
            var U = r(s, "button", "ns-btn is-on", p("动态模糊：开", "Motion blur: On"));
            U.type = "button", U.setAttribute("data-testid", "galaxy-blur-toggle"), U.addEventListener("click", function() {
                if (a && a.toggleBlur) {
                    var e = a.toggleBlur();
                    U.classList.toggle("is-on", !!e), U.textContent = e ? p("动态模糊：开", "Motion blur: On") : p("动态模糊：关", "Motion blur: Off");
                }
            });
            var q = r(s, "button", "ns-btn", p("重置视角", "Reset view"));
            q.type = "button", q.setAttribute("data-testid", "galaxy-reset-view"), q.addEventListener("click", function() {
                h(), a && a.resetView && a.resetView();
            });
            var W = r(s, "button", "ns-btn", p("飞向星核 · 黑洞彩蛋", "Fly to M31 Core"));
            W.type = "button", W.setAttribute("data-testid", "galaxy-flight-core"), W.title = p("可选彩蛋：进入 M31 核心飞行与视界黑洞模式（按 Esc 随时返回笔记）", "Optional easter egg: fly into M31 core & event horizon (press Esc anytime to return)"), 
            W.addEventListener("click", function() {
                h(), a && a.startFlight && a.startFlight();
            }), B.appendChild(U), B.appendChild(q), B.appendChild(W), P.appendChild(B);
        }
        if (n.data && n.data.settings) {
            var V = r(s, "div", "notes-controls-hub"), G = r(s, "div", "notes-controls-hub__copy");
            G.appendChild(r(s, "strong", null, p("自动同步课程主页（Course Hub）", "Auto-sync Course Hub notes")));
            var Y = r(s, "small", null, "");
            G.appendChild(Y);
            var $ = r(s, "button", "ns-btn");
            function me() {
                var e = !1 !== n.data.settings.importPlanner;
                $.setAttribute("aria-pressed", String(e)), $.textContent = e ? p("已开启", "On") : p("已关闭", "Off"), 
                Y.textContent = e ? p("为每个课表科目自动维护一篇课程主页（含上课时间与教室）；编辑后即转为你的个人笔记。", "Automatically keeps one schedule Course Hub note per subject; editing turns it into your own note.") : p("已暂停自动生成课程主页；新建科目将保持空白，已有笔记全部安全保留。", "Paused — new subjects start completely blank; all existing notes stay safe.");
            }
            $.type = "button", $.setAttribute("data-testid", "course-hub-toggle"), me(), $.addEventListener("click", function() {
                n.data.settings.importPlanner = !(!1 !== n.data.settings.importPlanner), n.save && n.save(), 
                me(), n.data.settings.importPlanner && e.FolioHost && e.FolioHost.bridge && e.FolioHost.bridge();
            }), V.appendChild(G), V.appendChild($), P.appendChild(V);
        }
        var J = r(s, "div", "notes-guide-grid");
        [ [ p("星系（Galaxy）", "Galaxy"), p("每颗恒星 = 1 个科目", "Each star = 1 subject") ], [ p("恒星系（Star System）", "Star System"), p("点击恒星查看该科目的行星笔记", "Tap a star to see its orbiting notes") ], [ p("课程主页（Course Hub）", "Course Hub"), p("课表自动同步页（上方可开关）", "Auto-synced timetable page (toggle above)") ], [ p("未分类（Unfiled）", "Unfiled"), p("尚未分配科目的笔记", "Notes without a subject assigned") ] ].forEach(function(e) {
            var n = r(s, "div", "notes-guide-chip");
            n.appendChild(r(s, "strong", null, e[0])), n.appendChild(r(s, "span", null, e[1])), 
            J.appendChild(n);
        }), P.appendChild(J), x.appendChild(P);
        var X = r(s, "div", "dotindex__shell"), K = r(s, "aside", "dotindex__subjects");
        K.setAttribute("aria-label", p("科目索引", "Subject index"));
        var Q = r(s, "div", "dotindex__rail-head");
        if (Q.appendChild(r(s, "div", "dotindex__rail-title", p("文库", "LIBRARY"))), i.subjects && i.subjects.length && n.requestSubjectDeletion) {
            var Z = r(s, "button", "dotindex__clear-all", p("一键清空科目", "Clear all subjects"));
            Z.type = "button", Z.title = p("按安全确认流程清空所有科目", "Safely clear all subjects with confirmation"), 
            Z.addEventListener("click", function() {
                var e = i.subjects.map(function(e) {
                    return e.id;
                }).filter(Boolean);
                e.length && n.requestSubjectDeletion(e);
            }), Q.appendChild(Z);
        }
        K.appendChild(Q);
        var ee = r(s, "button", "ns-btn");
        function ne(n) {
            if (e.GalaxyReference || e.Notes3D) {
                var t = d;
                if (!a || a.key !== t) if (a && a.destroy(), x.classList.add("is-3d"), X.classList.add("is-3d"), 
                e.GalaxyReference) {
                    x.classList.add("is-reference-galaxy");
                    var r = x.getRootNode().querySelector("#app");
                    r && r.setAttribute("data-workspace", "galaxy"), e.document && e.document.body && e.document.body.setAttribute("data-notes-renderer", "reference"), 
                    a = e.GalaxyReference.mount({
                        root: te,
                        notes: i.galaxyNotes || i.notes,
                        subjects: i.subjects,
                        assetBase: i.assetBase || "",
                        key: t
                    }), T.hidden = !1;
                } else x.classList.remove("is-reference-galaxy"), T.hidden = !0, e.document && e.document.body && e.document.body.removeAttribute("data-notes-renderer"), 
                a = e.Notes3D.mount({
                    root: te,
                    notes: i.notes,
                    subjects: i.subjects,
                    onOpen: i.onOpen,
                    onSubject: i.onSubject,
                    zh: l,
                    scroll: n
                });
            }
        }
        ee.type = "button", ee.appendChild(o(s, "layers")), ee.appendChild(r(s, "span", null, p("星系", "Galaxy"))), 
        ee.setAttribute("aria-label", p("打开 3D 笔记库", "Open 3D library")), ee.disabled = !1, 
        ee.title = p("以三维方式浏览笔记", "Browse notes in 3D"), ee.addEventListener("click", function() {
            ne(!1);
        }), w.insertBefore(ee, C);
        var te = r(s, "div", "dotindex__content");
        X.appendChild(K), X.appendChild(te), e.GalaxyReference && P.appendChild(K);
        var ae = r(s, "section", "reference-results");
        ae.hidden = !0, ae.setAttribute("aria-label", p("笔记搜索结果", "Note search results")), 
        X.appendChild(ae), x.appendChild(X), i.box.innerHTML = "", i.box.className = "scroll scroll--notespace", 
        i.box.appendChild(x);
        var re = {
            points: [],
            projected: [],
            groups: [],
            hover: "",
            query: u,
            filter: g
        }, oe = {};
        function ie(e, n, t, d) {
            var l = r(s, "button", "dotindex__subject" + (i.subject === e ? " is-on" : ""));
            l.type = "button", l.setAttribute("aria-pressed", i.subject === e ? "true" : "false"), 
            l.style.setProperty("--sc", t || "#8792a6"), l.appendChild(function(e, n, t) {
                var a = r(e, "span", "dotindex__minidots");
                a.style.setProperty("--sc", t), a.setAttribute("aria-hidden", "true");
                for (var o = Math.max(0, Math.min(9, n)), i = 0; i < o; i++) a.appendChild(r(e, "i"));
                return o || a.appendChild(r(e, "i", "is-empty")), a;
            }(s, d, t));
            var c = r(s, "span", "dotindex__subject-copy");
            return c.appendChild(r(s, "strong", null, n)), c.appendChild(r(s, "small", null, d + p(" 篇", 1 === d ? " note" : " notes"))), 
            l.appendChild(c), l.appendChild(o(s, "chevron")), l.addEventListener("click", function() {
                a && a.openSystem && x.classList.contains("is-reference-galaxy") ? (h(), a.openSystem(e)) : i.onSubject(e);
            }), l;
        }
        function de(e) {
            if ("starred" === g && !e.starred) return !1;
            if (!u) return !0;
            var n = i.subjectFor(e.subjectId), t = [ e.title, e.body, e.fileName, (e.tags || []).join(" "), n ? n.name : "" ].join(" ").toLowerCase();
            return u.toLowerCase().split(/\s+/).every(function(e) {
                return t.indexOf(e) >= 0;
            });
        }
        function se(e) {
            e && x.classList.contains("is-reference-galaxy") && h(), u = String(e || "").trim(), 
            re.query = u, E.hidden = !u, i.onQuery && i.onQuery(u), xe();
        }
        function le(e, n, t) {
            var d = i.subjectFor(e.subjectId), l = d ? d.color : "#8792a6", c = r(s, "button", "dotindex__note");
            c.type = "button", c.style.setProperty("--sc", l), c.style.setProperty("--i", Math.min(n, 12)), 
            c.setAttribute("data-note-id", e.id), c.setAttribute("aria-label", p("打开笔记：", "Open note: ") + e.title);
            var u = r(s, "span", "dotindex__point");
            u.setAttribute("aria-hidden", "true"), c.appendChild(u);
            var g = r(s, "span", "dotindex__note-body"), x = r(s, "span", "dotindex__note-top");
            x.appendChild(r(s, "strong", null, e.title)), e.starred && x.appendChild(r(s, "span", "dotindex__star", "★")), 
            g.appendChild(x);
            var h = i.excerpt(e);
            h && h !== e.title && g.appendChild(r(s, "span", "dotindex__excerpt", h));
            var f = r(s, "span", "dotindex__date");
            !m && d && f.appendChild(r(s, "span", "dotindex__note-subject", d.name)), "planner" === e.generated && f.appendChild(r(s, "span", "dotindex__kind", p("自动同步", "AUTO-SYNC"))), 
            e.kind && "md" !== e.kind && f.appendChild(r(s, "span", "dotindex__kind", String(e.kind).toUpperCase())), 
            f.appendChild(r(s, "span", null, i.when(e.updated))), g.appendChild(f), c.appendChild(g), 
            c.appendChild(o(s, "arrow")), c.addEventListener("click", function() {
                if (t && a && a.openNote) {
                    var n = a;
                    z.value = "", se(""), n.openNote(e.id);
                } else i.onOpen(e.id);
            }), c.addEventListener("pointerenter", function() {
                re.hover = e.id;
            }), c.addEventListener("pointerleave", function() {
                re.hover === e.id && (re.hover = "");
            });
            var b = {
                id: e.id,
                note: e,
                element: c,
                sx: 0,
                sy: 0
            };
            return re.points.push(b), re.projected.push(b), c;
        }
        function pe(e, n, t) {
            var a = r(s, t || "header", "folio-section__head"), o = r(s, "h3", null, e);
            return a.appendChild(o), null != n && a.appendChild(r(s, "span", null, n)), a;
        }
        function ce(e) {
            var n = r(s, "div", "note-space__empty"), t = !!u || "all" !== g, a = "starred" === g && !u;
            if (n.appendChild(r(s, "div", "note-space__empty-icon", t ? "⌕" : "✎")), n.appendChild(r(s, "h3", null, a ? p("还没有加星笔记", "No starred notes yet") : t ? p("没有匹配的笔记", "No matching notes") : p("从第一篇笔记开始", "Your library is ready"))), 
            n.appendChild(r(s, "p", null, a ? p("打开一篇笔记并点按星标，重要内容就会出现在这里。", "Star a note to keep important work together here.") : t ? p("试试更短的关键词，或切回全部笔记。", "Try a shorter phrase, or switch back to all notes.") : p("写下一个想法，它会在这里拥有自己的位置。", "Write one thought and it will have a place here."))), 
            !t) {
                var o = r(s, "button", "ns-btn ns-btn--primary", p("写第一篇", "Write the first note"));
                o.type = "button", o.addEventListener("click", i.onNew), n.appendChild(o);
            }
            e.appendChild(n);
        }
        function ue(n, t) {
            var a = i.subjectFor(n), o = a ? a.name : p("未分类", "Unfiled"), d = a ? a.color : "#8792a6", l = r(s, "section", "dotindex__group folio-subject" + (t.length ? "" : " is-empty"));
            l.setAttribute("data-subject-id", n || "unfiled"), l.style.setProperty("--sc", d);
            var u = r(s, "header", "dotindex__group-head"), g = r(s, "button", "dotindex__group-title folio-subject__open");
            g.type = "button", g.appendChild(r(s, "span", "dotindex__group-dot"));
            var x = r(s, "span", "dotindex__group-copy");
            x.appendChild(r(s, "h3", null, o)), x.appendChild(r(s, "p", null, t.length + p(" 篇笔记", 1 === t.length ? " note" : " notes"))), 
            g.appendChild(x), g.setAttribute("aria-label", p("查看" + o + "的全部笔记", "View all notes in " + o)), 
            g.addEventListener("click", function() {
                i.onSubject(n || "all");
            }), u.appendChild(g);
            var h = r(s, "div", "dotindex__group-actions"), f = c("plus", p("在" + o + "新建笔记", "Add a note to " + o), "", function() {
                i.onNew(n);
            });
            if (f.setAttribute("data-add-subject", n || "unfiled"), h.appendChild(f), a && i.onHideSubject) {
                var b = c("hide", p("从 Notes 隐藏" + o + "，不删除任何内容", "Hide " + o + " from Notes without deleting anything"), "dotindex__group-action--hide", function() {
                    i.onHideSubject(n);
                });
                b.setAttribute("data-hide-subject", n), h.appendChild(b);
            }
            if (u.appendChild(h), l.appendChild(u), t.length) {
                var m = r(s, "div", "folio-subject__dots"), v = e.innerWidth <= 760 ? 6 : 18;
                if (t.slice(0, v).forEach(function(e) {
                    var n = r(s, "button", "folio-note-dot");
                    n.type = "button", n.style.setProperty("--sc", d), n.title = e.title, n.setAttribute("aria-label", p("打开笔记：", "Open note: ") + e.title), 
                    n.setAttribute("data-note-id", e.id), n.appendChild(r(s, "i")), n.addEventListener("click", function() {
                        i.onOpen(e.id);
                    }), m.appendChild(n);
                }), t.length > v) {
                    var _ = r(s, "button", "folio-subject__more", "+" + (t.length - v));
                    _.type = "button", _.setAttribute("aria-label", p("查看" + o + "其余笔记", "View the remaining notes in " + o)), 
                    _.addEventListener("click", function() {
                        i.onSubject(n);
                    }), m.appendChild(_);
                }
                l.appendChild(m);
                var w = r(s, "button", "folio-subject__latest");
                w.type = "button", w.appendChild(r(s, "span", null, p("最近 ", "Latest "))), w.appendChild(r(s, "strong", null, t[0].title)), 
                w.addEventListener("click", function() {
                    i.onOpen(t[0].id);
                }), l.appendChild(w);
            } else {
                var y = r(s, "button", "dotindex__empty-row");
                y.type = "button", y.appendChild(r(s, "span", null, p("这个科目还没有笔记", "No notes in this subject yet"))), 
                y.appendChild(r(s, "strong", null, p("写一篇", "Write one"))), y.addEventListener("click", function() {
                    i.onNew(n);
                }), l.appendChild(y);
            }
            return l;
        }
        function ge(n, t) {
            var a = r(s, "div", "progress-board");
            [ [ "todo", p("未开始", "Not started") ], [ "doing", p("进行中", "Working progress") ], [ "done", p("已完成", "Completed") ] ].forEach(function(t) {
                var o = n.filter(function(e) {
                    return (e.progress || (e.mastery >= 100 ? "done" : "todo")) === t[0];
                }), d = r(s, "details", "progress-board__group"), l = e.matchMedia && e.matchMedia("(max-width:600px)").matches;
                re.progressOpen || (re.progressOpen = {}), d.open = !l || !0 === re.progressOpen[t[0]], 
                d.dataset.progress = t[0], d.style.setProperty("--progress-color", "done" === t[0] ? "#69e6b1" : "doing" === t[0] ? "#ffcc7a" : "#a9bddd");
                var c = pe(t[1], o.length + p(" 篇", " notes"), "summary");
                if (c.classList.add("progress-board__toggle"), c.addEventListener("click", function(e) {
                    l || e.preventDefault();
                }), d.addEventListener("toggle", function() {
                    l && (re.progressOpen[t[0]] = d.open);
                }), d.appendChild(c), o.length) {
                    var u = r(s, "div", "dotindex__grid");
                    o.forEach(function(n, t) {
                        u.appendChild(function(n, t) {
                            var a = r(s, "div", "progress-card");
                            a.draggable = !(!e.matchMedia || !e.matchMedia("(pointer: fine)").matches), a.addEventListener("dragstart", function(e) {
                                e.dataTransfer && (e.dataTransfer.setData("text/plain", n.id), e.dataTransfer.effectAllowed = "move", 
                                a.classList.add("is-dragging"), re.dragging = n.id);
                            }), a.addEventListener("dragend", function() {
                                a.classList.remove("is-dragging"), re.dragging = null, xe();
                            }), a.appendChild(le(n, t, !0));
                            var o = r(s, "select", "progress-select");
                            return o.setAttribute("aria-label", "Working progress: " + n.title), [ [ "todo", p("未开始", "Not started") ], [ "doing", p("进行中", "Working progress") ], [ "done", p("已完成", "Completed") ] ].forEach(function(e) {
                                var n = r(s, "option", null, e[1]);
                                n.value = e[0], o.appendChild(n);
                            }), o.value = n.progress || (n.mastery >= 100 ? "done" : "todo"), a.dataset.progress = o.value, 
                            o.dataset.progress = o.value, o.addEventListener("click", function(e) {
                                e.stopPropagation();
                            }), o.addEventListener("change", function(e) {
                                e.stopPropagation(), a.dataset.progress = o.value, o.dataset.progress = o.value, 
                                i.onProgress && i.onProgress(n.id, o.value);
                            }), a.appendChild(o), a;
                        }(n, t));
                    }), d.appendChild(u);
                } else d.appendChild(r(s, "p", "subject-manager__scope", p("还没有笔记。", "No notes here yet.")));
                d.addEventListener("dragover", function(e) {
                    !e.dataTransfer || Array.from(e.dataTransfer.types).indexOf("text/plain") < 0 || (e.preventDefault(), 
                    e.dataTransfer.dropEffect = "move", d.classList.add("is-drop-target"));
                }), d.addEventListener("dragleave", function(e) {
                    e.relatedTarget && d.contains(e.relatedTarget) || d.classList.remove("is-drop-target");
                }), d.addEventListener("drop", function(e) {
                    e.preventDefault(), d.classList.remove("is-drop-target");
                    var n = e.dataTransfer ? e.dataTransfer.getData("text/plain") : "", a = i.notes.filter(function(e) {
                        return e.id === n;
                    })[0];
                    a && i.onProgress && (i.onProgress(a.id, t[0]), xe());
                }), a.appendChild(d);
            }), (t || ae).appendChild(a);
        }
        function xe() {
            if (!re.dragging) if (a && x.classList.contains("is-reference-galaxy")) {
                var n = !!u || "all" !== g;
                if (ae.innerHTML = "", ae.hidden = !n, n) {
                    var t = i.notes.filter(de);
                    if (ae.appendChild(pe("progress" === g ? p("工作进度", "Working progress") : "starred" !== g || u ? p("搜索结果", "Search results") : p("已加星笔记", "Starred notes"), t.length + p(" 篇", 1 === t.length ? " note" : " notes"))), 
                    t.length) if ("progress" === g) ge(t); else {
                        var o = r(s, "div", "dotindex__grid");
                        t.forEach(function(e, n) {
                            o.appendChild(le(e, n, !0));
                        }), ae.appendChild(o);
                    } else ce(ae);
                }
            } else if (ae.hidden = !0, T.hidden = !0, x.classList.remove("is-3d"), X.classList.remove("is-3d"), 
            x.classList.remove("is-reference-galaxy"), e.document && e.document.body && e.document.body.removeAttribute("data-notes-renderer"), 
            a && (a.destroy(), a = null), te.innerHTML = "", re.points.length = 0, re.projected.length = 0, 
            m) te.appendChild(function(e) {
                var n = (oe[e] || []).filter(de), t = i.subjectFor(e), a = r(s, "section", "dotindex__group dotindex__group--full" + (n.length ? "" : " is-empty"));
                a.setAttribute("data-subject-id", e || "unfiled");
                var o = r(s, "header", "dotindex__group-head"), d = r(s, "div", "dotindex__group-title");
                d.style.setProperty("--sc", t ? t.color : "#8792a6"), d.appendChild(r(s, "span", "dotindex__group-dot"));
                var l = r(s, "div", "dotindex__group-copy");
                l.appendChild(r(s, "h3", null, t ? t.name : p("未分类", "Unfiled"))), l.appendChild(r(s, "p", null, n.length + p(" 篇笔记", 1 === n.length ? " note" : " notes"))), 
                d.appendChild(l), o.appendChild(d);
                var g = r(s, "div", "dotindex__group-actions"), x = c("plus", p("在此科目新建笔记", "Add a note to this subject"), "", function() {
                    i.onNew(e);
                });
                if (x.setAttribute("data-add-subject", e || "unfiled"), g.appendChild(x), t && i.onHideSubject) {
                    var h = c("hide", p("从 Notes 隐藏此科目，不删除任何内容", "Hide this subject without deleting anything"), "dotindex__group-action--hide", function() {
                        i.onHideSubject(e);
                    });
                    h.setAttribute("data-hide-subject", e), g.appendChild(h);
                }
                if (o.appendChild(g), a.appendChild(o), n.length) {
                    var f = r(s, "div", "dotindex__grid");
                    n.forEach(function(e, n) {
                        f.appendChild(le(e, n));
                    }), a.appendChild(f);
                } else if (u) ce(a); else {
                    var b = r(s, "button", "dotindex__empty-row");
                    b.type = "button", b.appendChild(r(s, "span", null, p("这个科目还没有笔记", "No notes in this subject yet"))), 
                    b.appendChild(r(s, "strong", null, p("写一篇", "Write one"))), b.addEventListener("click", function() {
                        i.onNew(e);
                    }), a.appendChild(b);
                }
                return a;
            }(i.subject)); else {
                var d = i.notes.filter(de);
                if (u || "all" !== g) {
                    var l = r(s, "section", "folio-results"), h = "progress" === g ? p("工作进度", "Working progress") : "starred" !== g || u ? p("搜索结果", "Search results") : p("已加星笔记", "Starred notes");
                    if (l.appendChild(pe(h, d.length + p(" 篇", 1 === d.length ? " note" : " notes"))), 
                    d.length) if ("progress" === g) ge(d, l); else {
                        var f = r(s, "div", "dotindex__grid");
                        d.forEach(function(e, n) {
                            f.appendChild(le(e, n));
                        }), l.appendChild(f);
                    } else ce(l);
                    te.appendChild(l);
                } else if (i.notes.length || i.subjects.length) {
                    if (d.length) {
                        var b = r(s, "section", "folio-recent");
                        b.appendChild(pe(p("最近笔记", "Recent notes"), p("继续思考", "Pick up where you left off")));
                        var v = r(s, "div", "dotindex__grid"), _ = d.slice();
                        i.lastNote && _.sort(function(e, n) {
                            return (e.id === i.lastNote.id ? -1 : 0) - (n.id === i.lastNote.id ? -1 : 0);
                        }), _.slice(0, 4).forEach(function(e, n) {
                            v.appendChild(le(e, n));
                        }), b.appendChild(v), te.appendChild(b);
                    }
                    var w = r(s, "section", "folio-browse");
                    w.appendChild(pe(p("按科目浏览", "Browse by subject"), i.subjects.length + p(" 个科目", 1 === i.subjects.length ? " subject" : " subjects")));
                    var y = r(s, "div", "folio-subjects-grid");
                    i.subjects.forEach(function(e) {
                        y.appendChild(ue(e.id, oe[e.id] || []));
                    }), oe[""] && y.appendChild(ue("", oe[""])), w.appendChild(y), te.appendChild(w);
                } else ce(te);
            }
        }
        i.notes.forEach(function(e) {
            var n = e.subjectId || "";
            (oe[n] = oe[n] || []).push(e);
        }), K.appendChild(ie("all", p("全部笔记", "All notes"), "#8792a6", i.notes.length)), 
        i.subjects.forEach(function(e) {
            K.appendChild(ie(e.id, e.name, e.color, (oe[e.id] || []).length));
        }), z.addEventListener("input", function() {
            se(z.value);
        }), z.addEventListener("keydown", function(e) {
            "Escape" === e.key && z.value && (e.preventDefault(), e.stopPropagation(), se(""));
        }), xe(), i.default3D && !u && (e.GalaxyReference || e.Notes3D) && ne(!1);
        var he = e.ResizeObserver ? new e.ResizeObserver(function() {}) : null;
        function fe(e) {
            "Escape" === e.key && x.classList.contains("is-controls-open") && (e.preventDefault(), 
            h());
        }
        i.reduced || X.addEventListener("pointermove", function(e) {
            var n = X.getBoundingClientRect();
            X.style.setProperty("--mx", (e.clientX - n.left) / n.width * 100 + "%"), X.style.setProperty("--my", (e.clientY - n.top) / n.height * 100 + "%");
        }), e.addEventListener("keydown", fe);
        var be = {
            state: re,
            search: z,
            repaint: xe,
            destroy: function() {
                e.removeEventListener("keydown", fe), he && he.disconnect(), a && (a.destroy(), 
                a = null);
            }
        };
        return t = be, n.cloud = be, n.noteMatrix = be, n.cloud3DState = re, be;
    };
})(window);

(function(e) {
    "use strict";
    var n = [ "#8fb4ff", "#ffa65c", "#ffd86a", "#ff6f7d" ], t = "folio-unfiled-system", a = "assets", r = 1405200;
    function o(e) {
        for (var n = String(e || ""), t = 2166136261, a = 0; a < n.length; a++) t ^= n.charCodeAt(a), 
        t = Math.imul(t, 16777619);
        return (t >>> 0) % 1e5 / 1e5;
    }
    function i(e) {
        if (!e) return (new Date).toISOString();
        if ("string" == typeof e && /^\d{4}-\d{2}-\d{2}T/.test(e)) return e;
        var n = new Date(e);
        return isNaN(n.getTime()) ? (new Date).toISOString() : n.toISOString();
    }
    function d(n) {
        if (Number.isFinite(n.mastery)) return Math.max(0, Math.min(100, n.mastery));
        var t = (e.Folio && e.Folio.data ? e.Folio.data.reviews : []).filter(function(e) {
            return e.noteId === n.id && !e._del;
        });
        return t.length ? Math.round(t.reduce(function(e, n) {
            return e + 20 * Math.max(1, Math.min(5, n.box || 1));
        }, 0) / t.length) : 0;
    }
    function s(e, n, t) {
        var a = o((e.id || "") + "|" + (e.name || "")), r = (n + .32 + .52 * o((e.id || "") + ":rad")) / Math.max(t || 1, 1), i = Math.max(26, Math.min(104, 26 + 76 * Math.sqrt(Math.max(.06, Math.min(.99, r))) + 12 * (a - .5)));
        return {
            angle: 2.399963229728653 * n + 1.85 * a + .014 * i,
            radius: i
        };
    }
    function phoneViewport() {
        return e.UI && e.UI.isMobile ? e.UI.isMobile() : e.matchMedia("(max-width:760px), (pointer:coarse) and (max-height:600px)").matches;
    }
    function galaxyQuality() {
        try {
            var choice = e.localStorage.getItem("orbitnotes.quality");
            if (choice === "low" || choice === "high") return choice;
        } catch (err) {}
        return phoneViewport() ? "low" : "high";
    }
    function l(a, r) {
        var o = r || [], l = o.map(function(t, a) {
            var r = !!(e.Folio && e.Folio.isPlannerSubject && e.Folio.isPlannerSubject(t)), d = t.plannerId && e.Store && e.Store.subjectById ? e.Store.subjectById(t.plannerId) : null, l = d && d.color || t.color || (e.U && e.U.colorFor ? e.U.colorFor(t.name || t.id) : n[a % 4]), p = t.galaxyPosition && null != t.galaxyPosition.angle && null != t.galaxyPosition.radius ? t.galaxyPosition : s(t, a, o.length);
            return {
                id: t.id,
                name: t.name,
                color: l,
                category: t.galaxyCategory || null,
                star: t.galaxyStar || null,
                locked: r,
                position: p,
                description: t.name + " — S-Planner subject",
                created: i(t.created)
            };
        }), p = (a || []).filter(function(e) {
            return !e._del;
        }), known = {};
        /* A note whose subject is not in the payload (deleted, or a planner subject
           that is gone) is shown under "Unfiled notes"; the galaxy drops notes whose
           system it does not know, which made them invisible there. */
        return l.forEach(function(s) {
            known[s.id] = !0;
        }), p.some(function(e) {
            return !e.subjectId || !known[e.subjectId];
        }) && l.push({
            id: t,
            name: "Unfiled notes",
            color: "#8fb4ff",
            category: null,
            star: "B",
            locked: !0,
            position: s({
                id: t,
                name: "Unfiled"
            }, o.length, o.length + 1),
            description: "Notes without a subject",
            created: new Date(0).toISOString()
        }), {
            version: 1,
            galaxyName: "S-Planner Notes",
            systems: l,
            notes: p.map(function(n, a) {
                var r = Array.isArray(n.attachments) && n.attachments.length ? n.attachments.map(function(e) {
                    return {
                        id: e.id,
                        name: e.name,
                        size: e.size || 0,
                        stored: !1 !== e.stored,
                        serverId: e.serverId || ""
                    };
                }) : [];
                !r.length && n.fileName && r.push({
                    id: n.fileId || n.id + "_file",
                    name: n.fileName,
                    size: n.fileSize || 0,
                    stored: !!n.hasBlob,
                    serverId: n.fileId || ""
                });
                var o, s, l, p = (e.Folio && e.Folio.data ? e.Folio.data.reviews : []).filter(function(e) {
                    return e.noteId === n.id && !e._del;
                }).map(function(e) {
                    return {
                        id: e.id,
                        q: e.q,
                        a: e.a,
                        box: e.box || 1,
                        last: e.last || null
                    };
                });
                return {
                    id: n.id,
                    systemId: n.subjectId && known[n.subjectId] ? n.subjectId : t,
                    title: n.title,
                    type: (o = n, s = (o.tags || []).join(" ").toLowerCase(), l = String(o.kind || "md"), 
                    s.indexOf("exam") >= 0 ? "exam" : s.indexOf("formula") >= 0 ? "formula" : s.indexOf("flash") >= 0 || "cards" === l ? "flashcards" : "pdf" === l || "docx" === l || "rtf" === l ? "reading" : s.indexOf("lab") >= 0 ? "lab" : s.indexOf("vocab") >= 0 ? "vocab" : "summary"),
                    biome: n.biome || null,
                    content: n.body || "",
                    tags: n.tags || [],
                    mastery: d(n),
                    due: n.due || null,
                    pinned: !!n.starred,
                    attachments: r,
                    cards: p,
                    generated: n.generated || "",
                    order: Number.isFinite(n.order) ? n.order : a + 1,
                    progress: [ "todo", "doing", "done" ].indexOf(n.progress) >= 0 ? n.progress : n.mastery >= 100 ? "done" : "todo",
                    created: i(n.created),
                    updated: i(n.updated)
                };
            }).filter(function(e) {
                return e.systemId;
            }),
            trash: [],
            settings: {
                reduceMotion: !(!e.matchMedia || !e.matchMedia("(prefers-reduced-motion: reduce)").matches),
                orbitLines: !0,
                labels: !0,
                autoRotate: !0,
                quality: galaxyQuality()
            }
        };
    }
    var p = function() {
        var n = null, t = "", o = "", i = null, d = [], s = {
            loaded: 0,
            total: 1,
            pct: 0,
            phase: "idle",
            at: 0
        };
        function l() {
            return String(e.APP_BUILD || "v868");
        }
        function p(n, t) {
            var a = (n || "folio/") + t + (e.APP_BUILD ? "?v=" + encodeURIComponent(e.APP_BUILD) : "");
            try {
                var r = new URL(a, e.location.href), o = new URL(e.location.href).searchParams.get("sharecode");
                o && !r.searchParams.get("sharecode") && r.searchParams.set("sharecode", o);
                var i = r.href;
                return e.SYNC && "function" == typeof e.SYNC.withRelayQuery && (i = e.SYNC.withRelayQuery(i)), 
                i;
            } catch (e) {
                return a;
            }
        }
        function c() {
            return new Promise(function(n) {
                if (e.indexedDB) try {
                    var t = e.indexedDB.open("splanner.galaxy.storage.v1", 1);
                    t.onupgradeneeded = function() {
                        var e = t.result;
                        e.objectStoreNames.contains(a) || e.createObjectStore(a);
                    }, t.onsuccess = function() {
                        n(t.result);
                    }, t.onerror = function() {
                        n(null);
                    };
                } catch (e) {
                    n(null);
                } else n(null);
            });
        }
        function u() {
            return c().then(function(e) {
                return e ? new Promise(function(n) {
                    try {
                        var t = e.transaction(a, "readonly").objectStore(a).get("bundle");
                        t.onsuccess = function() {
                            var e = t.result;
                            e && e.build === l() && "string" == typeof e.html && e.html.length > 4e4 && "string" == typeof e.engineJs && e.engineJs.length > 1e5 && e.fieldBuf && e.fieldBuf.byteLength === r ? n(e) : n(null);
                        }, t.onerror = function() {
                            n(null);
                        };
                    } catch (e) {
                        n(null);
                    }
                }) : null;
            });
        }
        function g(e) {
            s = e, d.slice().forEach(function(n) {
                try {
                    n(e);
                } catch (e) {}
            });
        }
        function x(n, t, a, r, o, i) {
            return (n ? n.match(t).catch(function() {
                return null;
            }) : Promise.resolve(null)).then(function(e) {
                return e && e.ok && String(e.headers.get("content-type") || "").toLowerCase().indexOf(r) >= 0 ? e.text().then(function(e) {
                    return "html" === r && e.length > 4e4 || "javascript" === r && e.length > 1e5 ? (i(o, o), 
                    e) : null;
                }) : null;
            }).then(function(d) {
                return d || e.fetch(a, {
                    credentials: "same-origin"
                }).then(function(e) {
                    if (!e || !e.ok) throw new Error("HTTP " + (e ? e.status : 0) + " loading " + t);
                    var a = String(e.headers.get("content-type") || "").toLowerCase();
                    if (a.indexOf(r) < 0 && !("javascript" === r && a.indexOf("ecmascript") >= 0)) throw new Error("Unexpected content-type for " + t);
                    var d = n ? e.clone() : null;
                    return function(e, n, t) {
                        var a = (e.headers && e.headers.get("content-encoding") ? 0 : Number(e.headers && e.headers.get("content-length"))) || n;
                        if (!e.body || "function" != typeof e.body.getReader) return e.text().then(function(e) {
                            return t(e.length, e.length), e;
                        });
                        var r = e.body.getReader(), o = new TextDecoder("utf-8"), i = [], d = 0;
                        return function e() {
                            return r.read().then(function(n) {
                                if (n.done) {
                                    var r = o.decode();
                                    return r && i.push(r), t(Math.max(d, a), Math.max(d, a)), i.join("");
                                }
                                var s = n.value;
                                return d += s ? s.byteLength : 0, i.push(o.decode(s, {
                                    stream: !0
                                })), t(d, Math.max(a, d)), e();
                            });
                        }();
                    }(e, o, i).then(function(e) {
                        return d && n && n.put(t, d).catch(function() {}), e;
                    });
                });
            });
        }
        function h(n, t, a, r, o) {
            return (n ? n.match(t).catch(function() {
                return null;
            }) : Promise.resolve(null)).then(function(e) {
                return e && e.ok && String(e.headers.get("content-type") || "").toLowerCase().indexOf("text/html") < 0 ? e.arrayBuffer().then(function(e) {
                    return e && e.byteLength === r ? (o(r, r), e) : null;
                }) : null;
            }).then(function(i) {
                return i || e.fetch(a, {
                    credentials: "same-origin"
                }).then(function(e) {
                    if (!e || !e.ok) throw new Error("HTTP " + (e ? e.status : 0) + " loading " + t);
                    if (String(e.headers.get("content-type") || "").toLowerCase().indexOf("text/html") >= 0) throw new Error("Unexpected HTML for " + t);
                    var a = n ? e.clone() : null;
                    return function(e, n, t) {
                        var a = (e.headers && e.headers.get("content-encoding") ? 0 : Number(e.headers && e.headers.get("content-length"))) || n;
                        if (!e.body || "function" != typeof e.body.getReader) return e.arrayBuffer().then(function(e) {
                            return t(e.byteLength, e.byteLength), e;
                        });
                        var r = e.body.getReader(), o = [], i = 0;
                        return function e() {
                            return r.read().then(function(n) {
                                if (n.done) {
                                    for (var r = new Uint8Array(i), d = 0, s = 0; s < o.length; s++) r.set(o[s], d), 
                                    d += o[s].byteLength;
                                    return t(Math.max(i, a), Math.max(i, a)), r.buffer;
                                }
                                var l = n.value;
                                return l && l.byteLength && (o.push(l), i += l.byteLength), t(i, Math.max(a, i)), 
                                e();
                            });
                        }();
                    }(e, r, o).then(function(e) {
                        if (!e || e.byteLength !== r) throw new Error("Incomplete binary data for " + t + " (" + (e ? e.byteLength : 0) + ")");
                        return a && n && n.put(t, a).catch(function() {}), e;
                    });
                });
            });
        }
        function assetUrl(bytes, type) {
            try { return e.URL.createObjectURL(new Blob([bytes], {type: type})); }
            catch (err) { return ""; }
        }
        var shellReady;
        function engineUrl(source) {
            return t || (t = assetUrl(source, "application/javascript"));
        }
        function fieldUrl(buffer) {
            return o || (o = assetUrl(buffer, "application/octet-stream"));
        }
        function f(a) {
            n = a;
            return {
                build: a.build,
                html: a.html,
                engineJs: a.engineJs,
                engineBlobUrl: engineUrl(a.engineJs),
                fieldBlobUrl: fieldUrl(a.fieldBuf),
                fromCache: !!a.fromCache
            };
        }
        return {
            warm: function(t) {
                var o = "function" == typeof (t = t || {}).onProgress ? t.onProgress : null;
                var onShellReady = t.onShellReady;
                if (n && n.build === l()) {
                    var b = {
                        loaded: 1,
                        total: 1,
                        pct: 100,
                        phase: "ready",
                        at: performance.now()
                    };
                    if (o) try {
                        o(b);
                    } catch (e) {}
                    return Promise.resolve(f(Object.assign({}, n, {
                        fromCache: !0
                    })));
                }
                // Several mounts can share a cold load (for example after a sync
                // repaint). Each live frame needs the early shell notification.
                if (o) d.push(o);
                var publishShell;
                if (!i) shellReady = new Promise(function(resolve) { publishShell = resolve; });
                if (onShellReady) shellReady.then(function(assets) {
                    if (assets) onShellReady(assets.html, assets.engine, assets.field);
                }).catch(function() {});
                if (i) {
                    if (o && s.at) try {
                        o(s);
                    } catch (e) {}
                    return i;
                }
                var m = t.assetBase || "folio/";
                return g({
                    loaded: 0,
                    total: 1,
                    pct: 5,
                    phase: "storage",
                    at: performance.now()
                }), i = u().then(function(n) {
                    return n ? (g({
                        loaded: 1,
                        total: 1,
                        pct: 100,
                        phase: "ready",
                        at: performance.now()
                    }), f(Object.assign({}, n, {
                        fromCache: !0
                    }))) : Promise.resolve(null).then(function(e) {
                        /* Plain fetch(): the service worker stores these assets in its own
                           per-build bucket. A page-side caches.open() of a hard-coded shell
                           name wrote into a bucket no worker owns any more. */
                        var n = {
                            l: 0,
                            t: 22e4
                        }, t = {
                            l: 0,
                            t: 6e5
                        }, o = {
                            l: 0,
                            t: r
                        };
                        function i() {
                            var e = n.l + t.l + o.l, a = Math.max(1, n.t + t.t + o.t);
                            g({
                                loaded: e,
                                total: a,
                                pct: Math.min(98, Math.max(6, Math.round(e / a * 100))),
                                phase: "download",
                                at: performance.now()
                            });
                        }
                        var d = p(m, "galaxy.html"), s = p(m, "galaxy-engine.js"), u = p(m, "andromeda-m31.bin");
                        var shell = Promise.all([ x(e, "folio/galaxy.html", d, "html", 22e4, function(e, t) {
                            n.l = e, n.t = t, i();
                        }), x(e, "folio/galaxy-engine.js", s, "javascript", 6e5, function(e, n) {
                            t.l = e, t.t = n, i();
                        }) ]);
                        function downloadField() {
                            return h(e, "folio/andromeda-m31.bin", u, r, function(e, n) {
                                o.l = e, o.t = n, i();
                            });
                        }
                        // Give the shell the connection first on phones. The frame and
                        // offline storage then share a single star-field download.
                        var field = onShellReady ? shell.then(downloadField) : downloadField();
                        var fieldLocation = field.then(function(buffer) { return fieldUrl(buffer) || u; }, function() { return u; });
                        shell.then(function(parts) {
                            publishShell({html: parts[0], engine: engineUrl(parts[1]), field: fieldLocation});
                        }, function() { publishShell(null); });
                        return Promise.all([shell, field]).then(function(parts) {
                            var r = {
                                build: l(),
                                html: parts[0][0],
                                engineJs: parts[0][1],
                                fieldBuf: parts[1],
                                savedAt: Date.now()
                            };
                            return function(e) {
                                return c().then(function(n) {
                                    return !!n && new Promise(function(t) {
                                        try {
                                            var r = n.transaction(a, "readwrite");
                                            r.objectStore(a).put(e, "bundle"), r.oncomplete = function() {
                                                t(!0);
                                            }, r.onerror = function() {
                                                t(!1);
                                            };
                                        } catch (e) {
                                            t(!1);
                                        }
                                    });
                                });
                            }(r).catch(function() {}), g({
                                loaded: n.t + t.t + o.t,
                                total: n.t + t.t + o.t,
                                pct: 100,
                                phase: "ready",
                                at: performance.now()
                            }), f(Object.assign({}, r, {
                                fromCache: !1
                            }));
                        });
                    });
                }).then(function(e) {
                    return publishShell(null), shellReady = null, i = null, d = [], e;
                }, function(e) {
                    throw publishShell(null), shellReady = null, i = null, d = [], e;
                });
            },
            readIDB: u,
            status: function() {
                return {
                    cachedInRam: !(!n || n.build !== l()),
                    inFlight: !!i,
                    lastProgress: s
                };
            }
        };
    }();
    /* ---- Galaxy -> Folio write-back ------------------------------------------------
       The galaxy posts its whole database on every save (orbit-save). It holds a
       sanitized copy of what the host sent (galaxy.html Pa(): titles cut to 160,
       bodies to 200k, at most 20 tags, 40 attachments, 500 cards, 64 subjects), and
       that copy can be stale (updates are deferred while its note editor is open).
       So the host only writes back what the galaxy actually changed:
         - a field counts as changed when it differs from every version of that
           note the host has sent (sentNotes keeps the last few, sanitized the same
           way the galaxy sanitizes them), so truncated or stale fields never
           overwrite Folio's copy;
         - subjects are never deleted because they are missing from the galaxy copy
           (hidden subjects and subjects past the 64th are never sent); deleting a
           subject from the galaxy goes through orbit-subject-delete instead;
         - notes and cards deleted elsewhere are not brought back;
         - a card is deleted only when every sent version contained it. */
    var sentNotes = {}, SENT_VERSIONS = 4;
    function clip(v, n) {
        return String(null == v ? "" : v).slice(0, n);
    }
    function same(a, b) {
        return JSON.stringify(a) === JSON.stringify(b);
    }
    function galaxyCardView(c) {
        return {
            id: clip(c.id, 80),
            q: clip(c.q, 1e3),
            a: clip(c.a, 1e3),
            box: Math.max(1, Math.min(5, Math.round(+c.box || 1))),
            last: c.last ? clip(c.last, 40) : null
        };
    }
    function galaxyNoteView(x) {
        return {
            systemId: clip(x.systemId, 80),
            title: clip(x.title, 160) || "Untitled",
            content: clip(x.content, 2e5),
            tags: (Array.isArray(x.tags) ? x.tags : []).slice(0, 20).map(function(t) {
                return clip(t, 40);
            }),
            mastery: Math.max(0, Math.min(100, +x.mastery || 0)),
            due: /^\d{4}-\d{2}-\d{2}$/.test(x.due) ? x.due : null,
            pinned: !!x.pinned,
            biome: x.biome || null,
            order: +x.order || 0,
            progress: [ "todo", "doing", "done" ].indexOf(x.progress) >= 0 ? x.progress : +x.mastery >= 100 ? "done" : "todo",
            attachments: (Array.isArray(x.attachments) ? x.attachments : []).slice(0, 40).map(function(c) {
                return {
                    id: clip(c.id, 80),
                    name: clip(c.name, 120),
                    size: +c.size || 0,
                    stored: !1 !== c.stored,
                    serverId: clip(c.serverId, 120)
                };
            }),
            cards: (Array.isArray(x.cards) ? x.cards : []).slice(0, 500).map(galaxyCardView)
        };
    }
    function recordSentPayload(payload) {
        (payload && payload.notes || []).forEach(function(n) {
            if (!n || !n.id) return;
            var v = galaxyNoteView(n), list = sentNotes[n.id] || (sentNotes[n.id] = []);
            if (list.length && same(list[list.length - 1], v)) return;
            list.push(v), list.length > SENT_VERSIONS && list.shift();
        });
    }
    function changedField(versions, key, value) {
        if ("biome" === key && null == value) return !1;
        return !versions.some(function(v) {
            return same(v[key], value);
        });
    }
    function applyGalaxyCards(F, n, versions) {
        var cards = Array.isArray(n.cards) ? n.cards : [], seen = {}, sent = {}, changed = !1;
        (versions || []).forEach(function(v) {
            v.cards.forEach(function(c) {
                (sent[c.id] = sent[c.id] || []).push(c);
            });
        });
        cards.forEach(function(c) {
            if (!c || !c.id) return;
            seen[c.id] = !0;
            var gv = galaxyCardView(c), prev = sent[c.id];
            if (prev && prev.some(function(p) {
                return same(p, gv);
            })) return;
            var rv = F.data.reviews.filter(function(x) {
                return x.id === c.id;
            })[0];
            if (rv && rv._del) return;
            rv || (rv = {
                id: c.id,
                noteId: n.id,
                q: "",
                a: "",
                box: 1,
                last: null,
                created: Date.now(),
                _rev: 1,
                _del: !1,
                _dirty: !0
            }, F.data.reviews.push(rv), prev = null);
            var patch = {
                noteId: n.id
            };
            [ "q", "a", "box", "last" ].forEach(function(k) {
                (!prev || !prev.some(function(p) {
                    return same(p[k], gv[k]);
                })) && (patch[k] = "box" === k ? gv.box : "last" === k ? c.last || null : String(c[k] || ""));
            });
            Object.assign(rv, patch, {
                _dirty: !0
            }), F.touch(rv), changed = !0;
        });
        versions && versions.length && Object.keys(sent).forEach(function(id) {
            if (seen[id] || sent[id].length < versions.length) return;
            var rv = F.data.reviews.filter(function(x) {
                return x.id === id;
            })[0];
            rv && rv.noteId === n.id && !rv._del && (rv._del = !0, F.touch(rv), changed = !0);
        });
        return changed;
    }
    var GALAXY_TO_FOLIO = {
        systemId: "subjectId",
        title: "title",
        content: "body",
        tags: "tags",
        pinned: "starred",
        due: "due",
        mastery: "mastery",
        biome: "biome",
        order: "order",
        progress: "progress",
        attachments: "attachments"
    };
    function applyGalaxySave(a) {
        var r = e.Folio;
        if (!(r && a && Array.isArray(a.systems) && Array.isArray(a.notes))) return !1;
        var o = {}, changed = !1;
        a.systems.forEach(function(sys, idx) {
            if (!sys || !sys.id) return;
            if (o[sys.id] = !0, sys.id === t || sys.locked) return;
            var s = r.subject(sys.id);
            if (s) {
                if (s._del || r.isPlannerSubject(s)) return;
                var name = String(sys.name || "Untitled").slice(0, 60), color = sys.color || s.color;
                (name !== s.name || color !== s.color) && (r.updateSubject(sys.id, {
                    name: name,
                    color: color
                }), changed = !0);
                sys.category && s.galaxyCategory !== sys.category && (s.galaxyCategory = sys.category, changed = !0);
                !same(s.galaxyStar || null, sys.star || null) && (s.galaxyStar = sys.star || null, changed = !0);
                !same(s.galaxyPosition || null, sys.position || null) && (s.galaxyPosition = sys.position || null, changed = !0);
                return;
            }
            var l = e.FolioHost && e.FolioHost.createSubject && "notes" !== sys.scope ? e.FolioHost.createSubject(String(sys.name || "Untitled").slice(0, 60), sys.color || n[idx % 4], {
                description: sys.description || ""
            }, "global") : r.addSubject(String(sys.name || "Untitled").slice(0, 60), sys.color || n[idx % 4], sys.id, "notes");
            l && l.id !== sys.id && (a.notes.forEach(function(x) {
                x.systemId === sys.id && (x.systemId = l.id);
            }), delete o[sys.id], sys.id = l.id, o[l.id] = !0);
            l && (sys.category && (l.galaxyCategory = sys.category), l.galaxyStar = sys.star || null, l.galaxyPosition = sys.position || null,
            changed = !0);
        });
        a.notes.forEach(function(n) {
            if (!n || !n.id || !o[n.systemId]) return;
            var d = r.data.notes.filter(function(x) {
                return x.id === n.id;
            })[0], versions = sentNotes[n.id], g = galaxyNoteView(n);
            if (d) {
                if (d._del || !versions) return;
                var patch = {};
                Object.keys(GALAXY_TO_FOLIO).forEach(function(k) {
                    if (!changedField(versions, k, g[k])) return;
                    var v = "systemId" === k ? n.systemId === t ? "" : n.systemId : "content" === k ? n.content || "" : "attachments" === k ? Array.isArray(n.attachments) ? n.attachments : [] : "tags" === k ? n.tags || [] : "pinned" === k ? !!n.pinned : "mastery" === k ? n.mastery || 0 : "title" === k ? n.title : g[k];
                    same(d[GALAXY_TO_FOLIO[k]], v) || (patch[GALAXY_TO_FOLIO[k]] = v);
                });
                if (patch.attachments) {
                    var at = patch.attachments;
                    patch.fileName = at[0] ? at[0].name : "", patch.fileSize = at[0] && at[0].size || 0;
                }
                if (Object.keys(patch).length) {
                    var bodyChanged = "body" in patch && patch.body !== d.body;
                    Object.assign(d, patch), d._dirty = !0, r.touch(d), bodyChanged && r.syncCards(d), changed = !0;
                }
                applyGalaxyCards(r, n, versions) && (changed = !0);
                return;
            }
            if (versions) return;
            var att = Array.isArray(n.attachments) ? n.attachments : [];
            r.addNote({
                id: n.id,
                kind: "md",
                created: i(n.created),
                updated: i(n.updated),
                subjectId: n.systemId === t ? "" : n.systemId,
                title: n.title,
                body: n.content || "",
                tags: n.tags || [],
                starred: !!n.pinned,
                due: n.due || null,
                mastery: n.mastery || 0,
                biome: n.biome || null,
                order: n.order || 0,
                progress: g.progress,
                attachments: att,
                fileName: att[0] ? att[0].name : "",
                fileSize: att[0] && att[0].size || 0
            }), applyGalaxyCards(r, n, null), changed = !0;
        });
        (Array.isArray(a.trash) ? a.trash : []).forEach(function(x) {
            var n = x && x.note;
            n && n.id && r.note(n.id) && (r.deleteNote(n.id), changed = !0);
        });
        changed && (r.save(), r.sync && r.sync.pushSoon && r.sync.pushSoon());
        return !0;
    }
    function u(n, t) {
        if (n && n.contentWindow) try {
            n.contentWindow.postMessage(t, e.location.origin);
        } catch (e) {
            try {
                n.contentWindow.postMessage(t, "*");
            } catch (e) {}
        }
    }
    function g(n) {
        var t = e.Folio, a = t && t.note(n.noteId);
        if (!a) return null;
        var r = Array.isArray(a.attachments) ? a.attachments : [];
        return {
            F: t,
            note: a,
            attachments: r,
            attachment: r.filter(function(e) {
                return e.id === n.attachmentId;
            })[0]
        };
    }
    function x() {
        var n = e.Theme && e.Theme.read ? e.Theme.read() : {}, t = e.document.documentElement, a = e.getComputedStyle(t);
        function r(e, n) {
            return String(a.getPropertyValue(e) || "").trim() || n;
        }
        var o = e.document.querySelector(".topbar"), i = e.document.querySelector(".sidebar"), d = e.document.querySelector(".tabbar"), s = !!(e.document.body && "true" === e.document.body.getAttribute("data-orbit-note") && e.innerWidth <= 760), l = i ? e.getComputedStyle(i) : null, p = !!(i && l && "none" !== l.display && "hidden" !== l.visibility && i.getBoundingClientRect().right > 20 && i.getBoundingClientRect().left >= -10);
        return {
            insets: {
                left: !s && p ? Math.round(i.getBoundingClientRect().right + 14) : 0,
                top: !s && o && "none" !== e.getComputedStyle(o).display ? Math.round(o.getBoundingClientRect().bottom + 10) : 0,
                bottom: !s && d && "none" !== e.getComputedStyle(d).display ? Math.round(e.innerHeight - d.getBoundingClientRect().top + 12) : s ? 0 : 20
            },
            dark: "dark" === t.getAttribute("data-theme"),
            accent: n.hex || r("--accent", "#4f6df5"),
            accent2: n.hex2 || r("--accent-2", "#a775e8"),
            surface: r("--surface", "#ffffff"),
            paper: r("--bg", "#f5f7fb"),
            onAccent: r("--on-accent", "#ffffff"),
            accentInk: r("--accent-ink", "#304db6"),
            blur: null != n.blur ? Number(n.blur) : 22,
            opacity: null != n.opacity ? Number(n.opacity) : 34,
            saturation: null != n.saturation ? Number(n.saturation) : 168,
            brightness: null != n.brightness ? Number(n.brightness) : 103,
            radius: null != n.radius ? Number(n.radius) : 26,
            reflection: null != n.reflection ? Number(n.reflection) : 86,
            angle: null != n.angle ? Number(n.angle) : 128,
            tint: null != n.tint ? Number(n.tint) : 6,
            prism: null != n.prism ? Number(n.prism) : 0,
            borderWidth: null != n.borderWidth ? Number(n.borderWidth) : 1,
            depth: null != n.depth ? Number(n.depth) : 58,
            grain: null != n.grain ? Number(n.grain) : 0,
            glass: n.glass || "clear",
            glassSurface: n.surface || "glass"
        };
    }
    function h(e) {
        u(e, {
            type: "orbit-theme",
            theme: x()
        });
    }
    e.GalaxyCache = p;
    var f = null;
    e.GalaxyReference = {
        mount: function(n) {
            var t = n.root, a = t.ownerDocument, r = t.getRootNode().querySelector("#app"), o = e.I18N && e.I18N.getLang ? "zh" === e.I18N.getLang() : !(!e.Store || !e.Store.settings || "zh" !== e.Store.settings().lang);
            function i(e, n) {
                return o ? e : n;
            }
            t.innerHTML = "";
            var d = l(n.notes || [], n.subjects || []), s = JSON.stringify(d), stored = !1;
            recordSentPayload(d);
            /* localStorage is only the boot cache. When it is full the write fails and
               the galaxy would boot from an older copy, so the payload is also pushed
               with updateData() once the frame is ready (see D()). */
            try {
                e.localStorage.setItem("orbitnotes.v1", s), stored = !0;
            } catch (e) {}
            if (f && f.appRoot === r && f.stage && f.stage.isConnected && f.frame && f.frame.isConnected) return f.currentRoot = t, 
            f.opts = n, f.stage.hidden = !1, f.ready && (t.setAttribute("data-galaxy-ready", "true"), 
            t.setAttribute("data-galaxy-ready-at", String(performance.now())), t.removeAttribute("data-galaxy-error")), 
            f.api.key = n.key || "", f.api.repaint(n.notes, n.subjects), f.api.applyTheme(), 
            f.api.resume(), f.api;
            var x = r || t, b = a.createElement("div");
            b.className = "galaxy-stage", b.setAttribute("data-galaxy-stage", "true"), x.appendChild(b);
            var m = a.createElement("div");
            m.className = "galaxy-load", m.setAttribute("role", "status");
            var v = a.createElement("div");
            v.className = "galaxy-load__card";
            var _ = a.createElement("div");
            _.className = "galaxy-load__orbit", _.setAttribute("aria-hidden", "true"), _.innerHTML = "<i></i><b></b>";
            var w = a.createElement("span");
            w.className = "galaxy-load__title", w.textContent = i("正在打开笔记星系", "Opening Study Galaxy");
            var y = a.createElement("p");
            y.className = "galaxy-load__hint", y.textContent = i("正在从应用存储加载星系…", "Loading galaxy from app storage…");
            var k = a.createElement("div");
            k.className = "galaxy-load__bar";
            var C = a.createElement("i");
            C.className = "galaxy-load__bar-fill", k.appendChild(C);
            var j = a.createElement("div");
            j.className = "galaxy-load__actions", j.hidden = !0;
            var S = a.createElement("button");
            S.type = "button", S.className = "ns-btn", S.textContent = i("重试", "Retry"), S.hidden = !0;
            var z = a.createElement("button");
            z.type = "button", z.className = "ns-btn", z.textContent = i("打开列表", "Open List"), 
            z.hidden = !0, j.appendChild(S), j.appendChild(z), v.appendChild(_), v.appendChild(w), 
            v.appendChild(y), v.appendChild(k), v.appendChild(j), m.appendChild(v), b.appendChild(m);
            var E = a.createElement("iframe");
            E.className = "galaxy-frame", E.title = "3D galaxy notes", b.appendChild(E);
            var A = {
                appRoot: r,
                stage: b,
                frame: E,
                currentRoot: t,
                opts: n,
                ready: !1,
                lastPayload: s,
                delivered: stored,
                api: null
            };
            f = A;
            var N = 0, L = performance.now(), I = performance.now(), T = 0, M = !1;
            function P(e, n) {
                e > T && (T = e, I = performance.now()), C.style.width = Math.max(6, Math.min(100, e)) + "%", 
                n && (y.textContent = n);
            }
            function O(e) {
                if (!A.ready) {
                    var n = A.currentRoot || t;
                    if ("true" !== n.getAttribute("data-galaxy-error")) {
                        n.setAttribute("data-galaxy-error", "true"), n.setAttribute("data-galaxy-fallback-at", String(performance.now())), 
                        m.classList.add("is-recovery"), k.hidden = !0, w.textContent = i("你的笔记", "Your notes"), 
                        y.textContent = "string" == typeof e && e ? e : i("3D 星系暂时无法启动，请点重试或先在列表中查看笔记。", "3D Galaxy could not start right now. Tap Retry or open List view.");
                        var r = v.querySelector(".galaxy-load__fallback");
                        r && r.remove();
                        var o = a.createElement("div");
                        if (o.className = "galaxy-load__fallback", (A.opts && A.opts.notes || []).slice(0, 40).forEach(function(e) {
                            var n = a.createElement("button");
                            n.type = "button", n.className = "galaxy-load__note", n.textContent = e.title || i("未命名", "Untitled"), 
                            n.addEventListener("click", function() {
                                try {
                                    var n = E.contentWindow.StudyGalaxy;
                                    if (n && !n.getState().busy && E.contentWindow.document.querySelector("#loader.done")) return void Y.openNote(e.id);
                                } catch (e) {}
                                z.click();
                            }), o.appendChild(n);
                        }), !o.children.length) {
                            var d = a.createElement("p");
                            d.className = "galaxy-load__hint", d.textContent = i("打开列表以新建或阅读笔记。", "Open List to create or read notes."), 
                            o.appendChild(d);
                        }
                        v.insertBefore(o, j), j.hidden = !1, S.hidden = !1, z.hidden = !1;
                    }
                }
            }
            function deliverPayload(o) {
                try {
                    var d = E.contentWindow && E.contentWindow.StudyGalaxy;
                    d && d.updateData && (d.updateData(o || JSON.parse(A.lastPayload)), A.delivered = !0);
                } catch (e) {}
            }
            function D() {
                A.ready = !0, e.clearInterval(N);
                var n = A.currentRoot || t;
                n.setAttribute("data-galaxy-ready", "true"), n.setAttribute("data-galaxy-ready-at", String(performance.now())), 
                n.removeAttribute("data-galaxy-error"), m.classList.remove("is-recovery"), m.hidden = !0,
                h(E), A.delivered || deliverPayload();
            }
            function R() {
                if (E.isConnected) {
                    if (!b.hidden) {
                        try {
                            if (E.contentWindow && E.contentWindow.StudyGalaxy && E.contentWindow.document && E.contentWindow.document.querySelector("#loader.done")) return void D();
                        } catch (e) {}
                        var n = performance.now() - L, t = performance.now() - I;
                        n >= 3500 && j.hidden && (j.hidden = !1, z.hidden = !1), (!M && t >= 25e3 || M && t >= 3e4) && O();
                    }
                } else e.clearInterval(N);
            }
            var H = 0, F = 0;
            function B() {
                H || (H = (e.requestAnimationFrame || e.setTimeout)(function() {
                    H = 0, h(E);
                }));
            }
            function U() {
                B(), e.clearTimeout(F), F = e.setTimeout(function() {
                    h(E);
                    try {
                        var e = E.contentWindow && E.contentWindow.StudyGalaxy;
                        e && e.syncViewport && e.syncViewport(!0);
                    } catch (e) {}
                }, 170);
            }
            var q = new e.MutationObserver(B);
            function W() {
                var t = (n.assetBase || "") + "galaxy.html", a = t + (e.APP_BUILD ? (t.indexOf("?") >= 0 ? "&" : "?") + "v=" + encodeURIComponent(e.APP_BUILD) : "");
                try {
                    var r = new URL(a, e.location.href), o = new URL(e.location.href).searchParams.get("sharecode");
                    o && !r.searchParams.get("sharecode") && r.searchParams.set("sharecode", o), a = r.href, 
                    e.SYNC && "function" == typeof e.SYNC.withRelayQuery && (a = e.SYNC.withRelayQuery(a));
                } catch (e) {}
                return a;
            }
            function V() {
                var started = false;
                function openFrame(html, engine, field) {
                    if (!E.isConnected || !engine || started) return;
                    var base = new URL(n.assetBase || "folio/", e.location.href).href;
                    var init = "<script>window.__GALAXY_ENGINE_URL__=" + JSON.stringify(engine) +
                        ";window.__ANDROMEDA_FIELD_URL__=window.frameElement.galaxyFieldUrl;" +
                        "window.__GALAXY_PARENT_ORIGIN__=" + JSON.stringify(e.location.origin) +
                        ";window.__GALAXY_BASE_URL__=" + JSON.stringify(base) + ";<\/script>";
                    E.galaxyFieldUrl = field;
                    E.removeAttribute("src");
                    E.srcdoc = html.replace(/<head>/i, function() { return "<head>" + init; });
                    started = true;
                    M = false;
                    I = performance.now();
                    P(100, i("正在点亮星系…", "Igniting stars…"));
                }
                L = performance.now(), I = L, T = 0, A.ready = !1, M = !0, k.hidden = !1, P(8, i("正在检查本地星系缓存…", "Checking local galaxy storage…")), 
                e.clearInterval(N), N = e.setInterval(R, 200), p.warm({
                    assetBase: n.assetBase || "folio/",
                    onShellReady: phoneViewport() ? openFrame : null,
                    onProgress: function(e) {
                        if (A.ready || started) return;
                        I = performance.now();
                        if (e.phase === "download") P(e.pct, i("首次缓存星系引擎到设备… " + e.pct + "%", "Caching 3D Galaxy to device… " + e.pct + "%"));
                    }
                }).then(function(assets) {
                    if (assets) openFrame(assets.html, assets.engineBlobUrl, assets.fieldBlobUrl);
                    if (!started && E.isConnected) { M = false; E.removeAttribute("srcdoc"); E.src = W(); }
                }).catch(function() {
                    if (started || !E.isConnected) return;
                    M = false;
                    if (e.navigator.onLine === false) O();
                    E.removeAttribute("srcdoc");
                    E.src = W();
                });
            }
            function G(n) {
                if (n.source === E.contentWindow && (n.origin === e.location.origin || "null" === n.origin)) {
                    var a = e.Folio, r = n.data || {};
                    if ("orbit-ready" === r.type && D(), "orbit-error" === r.type && O(r.message || ""), 
                    "orbit-modal" === r.type && e.document.body && (r.open ? e.document.body.setAttribute("data-orbit-modal", "true") : e.document.body.removeAttribute("data-orbit-modal")), 
                    "orbit-note" === r.type && e.document.body && (r.open ? e.document.body.setAttribute("data-orbit-note", "true") : e.document.body.removeAttribute("data-orbit-note"), 
                    B()), "orbit-save" === r.type && applyGalaxySave(r.db), "orbit-subject-edit" === r.type && a && a.requestSubjectEdit) {
                        var o = a.subject(r.id);
                        o && a.requestSubjectEdit(o);
                    }
                    if ("orbit-subject-delete" === r.type && a && a.requestSubjectDeletion && a.requestSubjectDeletion([ r.id ]), 
                    "orbit-subject-delete-all" === r.type && a && a.requestSubjectDeletion) {
                        var i = (a.subjects ? a.subjects() : []).map(function(e) {
                            return e && e.id;
                        }).filter(Boolean);
                        i.length && a.requestSubjectDeletion(i);
                    }
                    if ("orbit-open-list" === r.type) {
                        var d = A.currentRoot || t, s = d && d.closest(".note-space"), l = s && s.querySelector(".ns-btn--list");
                        l && l.click();
                    }
                    if ("orbit-manage-subjects" === r.type) {
                        var p = A.currentRoot || t, x = p && p.closest(".note-space"), h = x && x.querySelector('[data-testid="manage-subjects"]');
                        h && h.click();
                    }
                    if ("orbit-duplicate-attachments" === r.type && function(n) {
                        var t = e.Folio, a = t && t.note(n.noteId);
                        if (a) {
                            var r = Array.isArray(n.attachments) ? n.attachments : [];
                            Promise.all(r.map(function(e) {
                                return t.getBlob(e.sourceId).then(function(n) {
                                    if (!n) throw new Error("Attachment bytes are unavailable");
                                    return t.putBlob(e.targetId, n);
                                });
                            })).then(function() {
                                return t.getBlob(n.sourceNoteId);
                            }).then(function(e) {
                                return e ? t.putBlob(a.id, e) : null;
                            }).then(function() {
                                a.hasBlob = r.length > 0, r.forEach(function(e) {
                                    var n = a.attachments.filter(function(n) {
                                        return n.id === e.targetId;
                                    })[0];
                                    n && (n.stored = !0);
                                }), t.touch(a), t.save(), t.sync && t.sync.pushSoon && t.sync.pushSoon();
                            }).catch(function(n) {
                                r.forEach(function(e) {
                                    var n = a.attachments.filter(function(n) {
                                        return n.id === e.targetId;
                                    })[0];
                                    n && !n.serverId && (n.stored = !1);
                                }), t.touch(a), t.save(), e.UI && e.UI.toast && e.UI.toast(n.message || "Duplicated attachment could not be copied", "error");
                            });
                        }
                    }(r), "orbit-export-library" === r.type && function(n, t) {
                        var a = JSON.parse(JSON.stringify(t.db || {
                            version: 1,
                            systems: [],
                            notes: [],
                            trash: []
                        })), r = e.Folio;
                        Promise.all((a.notes || []).map(function(e) {
                            var n = Array.isArray(e.attachments) ? e.attachments : [];
                            return Promise.all(n.map(function(t) {
                                return r.getBlob(t.id).then(function(t) {
                                    return t || 1 !== n.length ? t : r.getBlob(e.id);
                                }).then(function(e) {
                                    return !e && t.serverId ? r.downloadFile({
                                        id: t.id,
                                        fileId: t.serverId
                                    }).catch(function() {
                                        return null;
                                    }) : e;
                                }).then(function(e) {
                                    return e ? function(e) {
                                        return new Promise(function(n, t) {
                                            var a = new FileReader;
                                            a.onload = function() {
                                                n(String(a.result || ""));
                                            }, a.onerror = function() {
                                                t(a.error || new Error("Could not read attachment bytes"));
                                            }, a.readAsDataURL(e);
                                        });
                                    }(e).then(function(e) {
                                        return t.data = e, t.stored = !0, e;
                                    }) : (t.stored = !1, t.exportError = "Bytes unavailable on this device or the relay", 
                                    "");
                                });
                            })).then(function() {
                                return e;
                            });
                        })).then(function() {
                            u(n, {
                                type: "orbit-export-ready",
                                name: "s-planner-notes-complete.json",
                                text: JSON.stringify(a, null, 2),
                                mime: "application/json"
                            });
                        }).catch(function(n) {
                            e.UI && e.UI.toast && e.UI.toast(n.message || "Library export failed", "error");
                        });
                    }(E, r), "orbit-attachment" === r.type && function(n, t) {
                        var a = e.Folio, r = a && a.note(t.noteId), o = t.attachment, i = t.blob;
                        r && o && o.id && i && Promise.all([ a.putBlob(o.id, i), a.putBlob(r.id, i) ]).then(function() {
                            return a.uploadFile(i).then(function(e) {
                                return e && e.file && e.file.id || "";
                            }).catch(function() {
                                return "";
                            });
                        }).then(function(e) {
                            r.attachments = Array.isArray(r.attachments) ? r.attachments : [];
                            var t = r.attachments.filter(function(e) {
                                return e.id === o.id;
                            })[0];
                            t || (t = {
                                id: o.id,
                                name: o.name,
                                size: o.size
                            }, r.attachments.push(t)), t.stored = !0, t.serverId = e, r.fileId = e, r.fileName = t.name, 
                            r.fileType = i.type || "", r.fileSize = t.size || i.size || 0, r.hasBlob = !0, a.touch(r), 
                            a.save(), a.sync && a.sync.pushSoon && a.sync.pushSoon(), u(n, {
                                type: "orbit-attachment-stored",
                                noteId: r.id,
                                attachment: t
                            });
                        }).catch(function(e) {
                            u(n, {
                                type: "orbit-attachment-error",
                                message: e && e.message || "Attachment could not be saved"
                            });
                        });
                    }(E, r), "orbit-attachment-download" === r.type && function(n) {
                        var t = g(n);
                        if (t && t.attachment) {
                            var a = t.F, r = t.note, o = t.attachment;
                            a.downloadFile({
                                id: o.id,
                                fileId: o.serverId || (o.id === r.fileId ? r.fileId : "")
                            }).catch(function() {
                                return a.getBlob(r.id);
                            }).then(function(n) {
                                if (!n) throw new Error("No stored copy of this file");
                                if (e.FolioExport && e.FolioExport.save) return e.FolioExport.save(n, o.name || "attachment");
                            }).catch(function(n) {
                                e.UI && e.UI.toast && e.UI.toast(n.message || "Attachment download failed", "error");
                            });
                        }
                    }(r), "orbit-attachment-remove" === r.type && function(e) {
                        var n = g(e);
                        if (n && n.attachment) {
                            var t = n.F, a = n.note, r = n.attachment;
                            a.attachments = n.attachments.filter(function(e) {
                                return e.id !== r.id;
                            });
                            var o = a.attachments[a.attachments.length - 1];
                            a.fileId = o && o.serverId || "", a.fileName = o ? o.name : "", a.fileSize = o && o.size || 0, 
                            a.hasBlob = !!o;
                            var i = o ? t.getBlob(o.id).then(function(e) {
                                return e ? t.putBlob(a.id, e) : null;
                            }) : t.delBlob(a.id);
                            Promise.all([ t.delBlob(r.id), i ]).then(function() {
                                t.touch(a), t.save(), t.sync && t.sync.pushSoon && t.sync.pushSoon();
                            });
                        }
                    }(r), "orbit-download" === r.type) {
                        var f = new Blob([ String(r.text || "") ], {
                            type: r.mime || "application/octet-stream"
                        }), b = String(r.name || "notes-export").replace(/[\\/:*?"<>|]/g, "-").slice(0, 120);
                        e.FolioExport && e.FolioExport.save && e.FolioExport.save(f, b).then(function() {
                            e.UI && e.UI.toast && e.UI.toast("Notes export saved", "ok");
                        }).catch(function() {
                            e.UI && e.UI.toast && e.UI.toast("Notes export failed", "error");
                        });
                    }
                }
            }
            q.observe(e.document.documentElement, {
                attributes: !0,
                attributeFilter: [ "style", "data-theme", "data-surface", "data-glass", "data-nav" ]
            }), e.addEventListener("resize", U), e.addEventListener("orientationchange", U), 
            S.addEventListener("click", function() {
                var n = A.currentRoot || t;
                S.hidden = !0, z.hidden = !0, m.hidden = !1, n.removeAttribute("data-galaxy-error"), 
                n.removeAttribute("data-galaxy-fallback-at"), m.classList.remove("is-recovery");
                var a = v.querySelector(".galaxy-load__fallback");
                a && a.remove(), e.document.body && e.document.body.removeAttribute("data-orbit-modal"), 
                w.textContent = i("正在打开笔记星系", "Opening Study Galaxy"), j.hidden = !0, V();
            }), z.addEventListener("click", function() {
                var e = (A.currentRoot || t).closest(".note-space"), n = e && e.querySelector(".ns-btn--list");
                n && n.click();
            }), E.addEventListener("error", function() {
                O();
            }), E.addEventListener("load", function() {
                h(E), e.setTimeout(function() {
                    h(E);
                }, 120);
            }), e.addEventListener("message", G), V();
            var Y = {
                key: n.key || "",
                frame: E,
                applyTheme: B,
                pause: function() {
                    try {
                        E.contentWindow.StudyGalaxy && E.contentWindow.StudyGalaxy.pause && E.contentWindow.StudyGalaxy.pause();
                    } catch (e) {}
                },
                resume: function() {
                    /* Only a galaxy that is on screen runs: not a hidden stage (list mode)
                       and not one whose dot-index was replaced by the reader. */
                    if (b.hidden || !A.currentRoot || !A.currentRoot.isConnected) return;
                    try {
                        E.contentWindow.StudyGalaxy && E.contentWindow.StudyGalaxy.resume && E.contentWindow.StudyGalaxy.resume();
                    } catch (e) {}
                },
                destroy: function() {
                    if (r && r.removeAttribute("data-workspace"), e.document.body && (e.document.body.removeAttribute("data-notes-renderer"), 
                    e.document.body.removeAttribute("data-orbit-modal"), e.document.body.removeAttribute("data-orbit-note")), 
                    A.ready && b.isConnected && r && r.isConnected) return b.hidden = !0, void Y.pause();
                    e.removeEventListener("message", G), e.removeEventListener("resize", U), e.removeEventListener("orientationchange", U), 
                    e.clearTimeout(F), q.disconnect(), e.clearInterval(N), H && ((e.cancelAnimationFrame || e.clearTimeout)(H), 
                    H = 0), b.parentNode && b.parentNode.removeChild(b), f === A && (f = null);
                },
                repaint: function(t, a) {
                    var r = A.opts || n, o = l(t || r.notes || [], a || r.subjects || []), i = JSON.stringify(o);
                    if (i === A.lastPayload && A.delivered) return;
                    A.lastPayload = i, A.delivered = !1, recordSentPayload(o);
                    try {
                        e.localStorage.setItem("orbitnotes.v1", i);
                    } catch (e) {}
                    deliverPayload(o);
                },
                openSystem: function(e) {
                    try {
                        var n = E.contentWindow && E.contentWindow.StudyGalaxy;
                        if (!n) return;
                        "all" === e && n.home ? n.home() : n.selectSystem ? n.selectSystem(e) : n.enterSystem(e);
                    } catch (e) {}
                },
                openNote: function(n) {
                    var t = 0;
                    !function a() {
                        if (E.isConnected && !(t++ > 300)) {
                            try {
                                var r = E.contentWindow && E.contentWindow.StudyGalaxy;
                                if (r && !r.getState().busy && E.contentWindow.document.querySelector("#loader.done")) return void r.enterNote(n);
                            } catch (e) {}
                            e.setTimeout(a, 100);
                        }
                    }();
                },
                menu: function(n) {
                    try {
                        var t = E.contentWindow && E.contentWindow.StudyGalaxy;
                        if (!t || !t.openLibraryMenu) return;
                        if (!n || !n.width) {
                            var a = e.document.querySelector(".topbar__noteadd");
                            a && (n = a.getBoundingClientRect());
                        }
                        if (!n) return;
                        var r = E.getBoundingClientRect();
                        t.openLibraryMenu({
                            left: n.left - r.left,
                            right: n.right - r.left,
                            top: n.top - r.top,
                            bottom: n.bottom - r.top,
                            width: n.width,
                            height: n.height
                        });
                    } catch (e) {}
                },
                toggleBlur: function(e) {
                    try {
                        if (E.contentWindow) {
                            var n = E.contentWindow.StudyGalaxy;
                            if (n && n.toggleBlur) return n.toggleBlur();
                            E.contentWindow.postMessage({
                                type: "orbit-toggle-blur",
                                enabled: e
                            }, "*");
                        }
                    } catch (e) {}
                    return !0;
                },
                startFlight: function(e) {
                    try {
                        if (E.contentWindow) {
                            var n = E.contentWindow.StudyGalaxy;
                            return n && n.startFlight ? (n.startFlight(e || {}), !0) : (E.contentWindow.postMessage({
                                type: "orbit-flight-core",
                                jumpHorizon: !(!e || !e.jumpHorizon)
                            }, "*"), !0);
                        }
                    } catch (e) {}
                    return !1;
                },
                jumpNearHorizon: function() {
                    try {
                        if (E.contentWindow) {
                            var e = E.contentWindow.StudyGalaxy;
                            return e && e.jumpNearHorizon ? (e.jumpNearHorizon(), !0) : (E.contentWindow.postMessage({
                                type: "orbit-jump-horizon"
                            }, "*"), !0);
                        }
                    } catch (e) {}
                    return !1;
                },
                resetView: function() {
                    try {
                        if (E.contentWindow) {
                            var e = E.contentWindow.StudyGalaxy;
                            return e && e.stopFlight && e.stopFlight(), e && e.home ? (e.home(), !0) : (E.contentWindow.postMessage({
                                type: "orbit-reset-view"
                            }, "*"), !0);
                        }
                    } catch (e) {}
                    return !1;
                },
                getAndromedaState: function() {
                    try {
                        var e = E.contentWindow && E.contentWindow.StudyGalaxy;
                        return e && e.getAndromedaState ? e.getAndromedaState() : null;
                    } catch (e) {
                        return null;
                    }
                },
                getState: function() {
                    try {
                        var e = E.contentWindow && E.contentWindow.StudyGalaxy;
                        return e ? {
                            ready: !0,
                            state: e.getState(),
                            noteCount: e.data.notes.length,
                            systemCount: e.data.systems.length
                        } : {
                            ready: !1
                        };
                    } catch (e) {
                        return {
                            ready: !1
                        };
                    }
                }
            };
            return A.api = Y, Y;
        },
        toDB: l,
        applyDB: applyGalaxySave
    };
})(window);
