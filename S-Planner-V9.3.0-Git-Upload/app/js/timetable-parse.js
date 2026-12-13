/* S-Planner — timetable-parse.js
 * Recovered from js/halcyon-bundle.js (build 2026-12-06.111): the original
 * readable source was not in the repository. Local names are the minifier's.
 */
(function(e) {
  "use strict";
  var t = [ [ /^(mon|monday)\.?$/i, 0 ], [ /^(tue|tues|tuesday)\.?$/i, 1 ], [ /^(wed|weds|wednesday)\.?$/i, 2 ], [ /^(thu|thur|thurs|thursday)\.?$/i, 3 ], [ /^(fri|friday)\.?$/i, 4 ], [ /^(sat|saturday)\.?$/i, 5 ], [ /^(sun|sunday)\.?$/i, 6 ], [ /^(一|周一|星期一|周1|星期1)$/, 0 ], [ /^(二|周二|星期二|周2|星期2)$/, 1 ], [ /^(三|周三|星期三|周3|星期3)$/, 2 ], [ /^(四|周四|星期四|周4|星期4)$/, 3 ], [ /^(五|周五|星期五|周5|星期5)$/, 4 ], [ /^(六|周六|星期六|周6|星期6)$/, 5 ], [ /^(日|天|周日|周天|星期日|星期天)$/, 6 ] ], n = /^(\d{1,2})[:：.](\d{2})\s*[-–—~至]?\s*(\d{1,2})?[:：.]?(\d{2})?/, a = /(?:楼|栋|馆|室|教室|实验室|Room|ROOM|room|Lab|LAB|lab|Hall|HALL|hall|Gym|Class)\s*[A-Za-z]?\d{0,4}|\b[A-Za-z]\d{2,4}\b/;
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
            y: t.ocr ? e.y : e.y - (e.h || 0) * .35,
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
                      // Join line-wrapped qualifiers before separating subject, translation and teacher.
                      var joined = [];
                      i.forEach(function (line) {
                        var last = joined[joined.length - 1];
                        if (last && /[(（][^()（）]*$/.test(last)) {
                          joined[joined.length - 1] += (/^[A-Za-z]/.test(line) ? ' ' : '') + line;
                        } else joined.push(line);
                      });
                      i = joined;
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
