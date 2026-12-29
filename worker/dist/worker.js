// ../assets/metrics.js
(function(root) {
  "use strict";
  var TH2 = ["\u0E21.\u0E04.", "\u0E01.\u0E1E.", "\u0E21\u0E35.\u0E04.", "\u0E40\u0E21.\u0E22.", "\u0E1E.\u0E04.", "\u0E21\u0E34.\u0E22.", "\u0E01.\u0E04.", "\u0E2A.\u0E04.", "\u0E01.\u0E22.", "\u0E15.\u0E04.", "\u0E1E.\u0E22.", "\u0E18.\u0E04."];
  function p22(n2) {
    return (n2 < 10 ? "0" : "") + n2;
  }
  var NF = {};
  function nf(a, b) {
    var k = a + "_" + b;
    return NF[k] || (NF[k] = new Intl.NumberFormat("en-US", { minimumFractionDigits: a, maximumFractionDigits: b }));
  }
  function fmt(v, d) {
    return nf(0, d || 0).format(Number(v || 0));
  }
  function dec(v, d) {
    return nf(d, d).format(Number(v || 0));
  }
  function rnd(x, d) {
    return Math.round(Math.abs(x) * Math.pow(10, d)) * (x < 0 ? -1 : 1);
  }
  function places(a, b) {
    var x = a - b, top = Math.abs(x) >= 10 ? 1 : 2;
    if (!x) return 0;
    for (var d = 0; d < top; d++) if (rnd(x, d) && rnd(a, d) - rnd(b, d) === rnd(x, d)) return d;
    return top;
  }
  function avgTxt(v) {
    return v == null ? "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25" : v > 0 && v < 0.05 ? "\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 0.1" : v < 10 && v % 1 ? dec(v, 1) : fmt(v);
  }
  function monthEnd(ym) {
    return new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate();
  }
  function shiftYM(ym, n2) {
    var i = +ym.slice(0, 4) * 12 + (+ym.slice(5, 7) - 1) + n2;
    return Math.floor(i / 12) + "-" + p22(i % 12 + 1);
  }
  function addDays(d, n2) {
    return new Date(Date.parse(d + "T00:00:00Z") + n2 * 864e5).toISOString().slice(0, 10);
  }
  function dayDiff(a, b) {
    return Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;
  }
  function shiftDay(d, n2) {
    var ym = shiftYM(d.slice(0, 7), n2), e = monthEnd(ym), k = +d.slice(8, 10);
    return ym + "-" + p22(k === monthEnd(d.slice(0, 7)) ? e : Math.min(k, e));
  }
  function isWeekend(d) {
    var w = (/* @__PURE__ */ new Date(d + "T00:00:00Z")).getUTCDay();
    return w === 0 || w === 6;
  }
  function mTh2(m) {
    return TH2[+m.slice(5, 7) - 1] + " " + (+m.slice(0, 4) + 543);
  }
  function dTh2(d) {
    return +d.slice(8, 10) + " " + mTh2(d);
  }
  function rangeTh(a, b, noYear) {
    var y = function(d) {
      return noYear ? "" : " " + (+d.slice(0, 4) + 543);
    }, m = function(d) {
      return TH2[+d.slice(5, 7) - 1];
    };
    if (a === b) return +a.slice(8) + " " + m(a) + y(a);
    if (a.slice(0, 7) === b.slice(0, 7)) return +a.slice(8) + "\u2013" + +b.slice(8) + " " + m(b) + y(b);
    return +a.slice(8) + " " + m(a) + (a.slice(0, 4) === b.slice(0, 4) ? "" : y(a)) + " \u2013 " + +b.slice(8) + " " + m(b) + y(b);
  }
  function dayList(list, max) {
    var by = {}, out = [];
    list.forEach(function(d) {
      (by[d.slice(0, 7)] = by[d.slice(0, 7)] || []).push(+d.slice(8, 10));
    });
    Object.keys(by).sort().forEach(function(m) {
      var r = [], s = null, p = null;
      by[m].concat([null]).forEach(function(n2) {
        if (p != null && n2 === p + 1) {
          p = n2;
          return;
        }
        if (s != null) r.push(s === p ? String(s) : s + "\u2013" + p);
        s = p = n2;
      });
      out.push(r.join(", ") + " " + TH2[+m.slice(5) - 1]);
    });
    return max && out.length > max ? out.slice(0, max).join(" \xB7 ") + " \u0E41\u0E25\u0E30\u0E2D\u0E35\u0E01 " + (out.length - max) + " \u0E40\u0E14\u0E37\u0E2D\u0E19" : out.join(" \xB7 ");
  }
  function isEOM(d) {
    return +d.slice(8, 10) === monthEnd(d.slice(0, 7));
  }
  function wholeMonths(a, b) {
    return a.slice(8, 10) === "01" && isEOM(b);
  }
  function base(from, to, n2, readDay) {
    var cut2 = addDays(readDay, -1);
    if (to < cut2) cut2 = to;
    if (!n2 || cut2 < from) return null;
    var pa = shiftDay(from, -n2), L = Math.min(dayDiff(from, cut2), dayDiff(pa, addDays(from, -1)));
    return { a: from, b: addDays(from, L - 1), pa, pb: addDays(pa, L - 1) };
  }
  function baseFull(from, to, n2, readDay) {
    return n2 && wholeMonths(from, to) && to < readDay ? { a: from, b: to, pa: shiftDay(from, -n2), pb: shiftDay(to, -n2) } : null;
  }
  function sign(x) {
    return x > 0 ? 1 : x < 0 ? -1 : 0;
  }
  function pctOf(cur, prev) {
    var p = prev > 0 ? (cur - prev) / prev * 100 : null;
    return p == null || p > 100 ? null : p;
  }
  function cmpCount(o) {
    var r = { state: "ok", cur: o.cur, prev: o.prev, diff: o.cur - o.prev, pct: pctOf(o.cur, o.prev), days: o.days, prevDays: o.prevDays, full: !!o.full, code: "", why: "" };
    if (o.days && o.prevDays && o.days !== o.prevDays) {
      var flip = r.diff && sign(o.cur / o.days - o.prev / o.prevDays) !== sign(r.diff);
      r.code = "days";
      r.pct = null;
      r.why = (r.full ? "\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E15\u0E47\u0E21\u0E40\u0E14\u0E37\u0E2D\u0E19 " : "") + "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E27\u0E31\u0E19\u0E44\u0E21\u0E48\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 (" + o.days + " \u0E01\u0E31\u0E1A " + o.prevDays + " \u0E27\u0E31\u0E19)" + (flip ? " \u0E1C\u0E25\u0E08\u0E36\u0E07\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E17\u0E34\u0E28\u0E44\u0E14\u0E49" : "");
      r.state = flip ? "none" : "limited";
      if (flip) r.diff = null;
    }
    return r;
  }
  function none(code, why2) {
    return { state: "none", code, why: why2, cur: null, prev: null, diff: null, pct: null, days: 0, prevDays: 0, gates: [], reasons: [], clean: false };
  }
  function countPeriod(o) {
    var B = base(o.from, o.to, o.n, o.readDay);
    if (!B) return none("notyet", o.readDay < o.from ? "\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E21\u0E35\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E25\u0E38\u0E21\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E08\u0E1A\u0E41\u0E25\u0E49\u0E27\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49");
    if (!o.first || B.pa.slice(0, 7) < o.first) return none("nodata", o.first ? (o.what || "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25") + "\u0E40\u0E23\u0E34\u0E48\u0E21 " + mTh2(o.first) : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E48\u0E2D\u0E19");
    if (B.pa.slice(0, 7) === o.first && !o.firstFull) return none("nodata", "\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E48\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E41\u0E23\u0E01\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 (" + mTh2(o.first) + ") \u0E2D\u0E32\u0E08\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A\u0E40\u0E14\u0E37\u0E2D\u0E19");
    var c = o.count ? o.count(B.a, B.b) : null, p = c == null ? null : o.count(B.pa, B.pb), full = false;
    if (c == null || p == null) {
      var F = o.month ? baseFull(o.from, o.to, o.n, o.readDay) : null;
      if (F) {
        B = F;
        full = true;
        c = o.month(F.a, F.b);
        p = o.month(F.pa, F.pb);
      }
      if (!F || c == null || p == null) return none("nodata", "\u0E21\u0E35\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E22\u0E2D\u0E14\u0E23\u0E32\u0E22\u0E40\u0E14\u0E37\u0E2D\u0E19");
    }
    var r = cmpCount({ cur: c, prev: p, days: dayDiff(B.a, B.b), prevDays: dayDiff(B.pa, B.pb), full });
    r.base = B;
    return r;
  }
  function sumDays(rows, f) {
    return function(a, b) {
      return inDays(rows, a, b).reduce(function(s, r) {
        return s + (f(r) || 0);
      }, 0);
    };
  }
  function sumMonths(rows, f) {
    return function(a, b) {
      return rows.reduce(function(s, r) {
        return r.month >= a.slice(0, 7) && r.month <= b.slice(0, 7) ? s + (f(r) || 0) : s;
      }, 0);
    };
  }
  function lostPeriod(o) {
    var y = o.year, M = y.monthly || [], f1 = M.length ? M[0].month : "", d = o.day, lost = function(r) {
      return r.lost;
    }, P = { from: o.from, to: o.to, n: o.n, readDay: o.readDay, first: f1, firstFull: /-01$/.test(f1), count: y.daily ? sumDays(y.daily, lost) : null, month: sumMonths(M, function(r) {
      return r.byType["\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E2A\u0E39\u0E0D\u0E2B\u0E32\u0E22"];
    }) };
    if (y.daily || wholeMonths(o.from, o.to) && o.to < o.readDay) return countPeriod(P);
    if (!d || d.complete !== true || !d.from) return none("nodata", "\u0E2D\u0E48\u0E32\u0E19\u0E22\u0E2D\u0E14\u0E23\u0E32\u0E22\u0E27\u0E31\u0E19\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A");
    P.readDay = o.dayRead;
    P.first = d.from.slice(0, 7);
    P.firstFull = false;
    P.count = sumDays(d.rows, lost);
    P.month = null;
    P.what = "\u0E22\u0E2D\u0E14\u0E23\u0E32\u0E22\u0E27\u0E31\u0E19";
    return countPeriod(P);
  }
  function cctvPeriod(o) {
    var c = o.cctv, n2 = function(r) {
      return r.count;
    };
    return countPeriod({ from: o.from, to: o.to, n: o.n, readDay: o.readDay, first: (c.monthly || []).length ? c.monthly[0].month : "", count: c.daily ? sumDays(c.daily, n2) : null, month: sumMonths(c.monthly || [], n2) });
  }
  var PART = { cars: ["c", "m"], helmet: ["h"], c: ["c"], m: ["m"], h: ["h"] }, SUM = { c: "cars", m: "motorcycles", h: "noHelmet" }, PART_TH = { c: "\u0E23\u0E16\u0E22\u0E19\u0E15\u0E4C", m: "\u0E08\u0E22\u0E22.", h: "\u0E2B\u0E21\u0E27\u0E01" };
  function has(v) {
    return v != null;
  }
  function partVal(p, r) {
    return r[SUM[p]] == null || r[p] && !r[p].some(has) ? null : r[SUM[p]];
  }
  function gateVal(kind, r) {
    return PART[kind].reduce(function(t, p) {
      var v = partVal(p, r);
      return v == null ? t : (t || 0) + v;
    }, null);
  }
  function withVal(rows, kind) {
    return rows.filter(function(r) {
      return gateVal(kind, r) != null;
    });
  }
  function gateSum(rows, kind) {
    var R = withVal(rows, kind), t = R.reduce(function(a, r) {
      return a + gateVal(kind, r);
    }, 0);
    return { days: R.length, total: R.length ? t : null, avg: R.length ? t / R.length : null };
  }
  function gateMonths(rows) {
    var by = {};
    rows.forEach(function(r) {
      var k = r.date.slice(0, 7);
      (by[k] = by[k] || []).push(r);
    });
    return Object.keys(by).sort().map(function(k) {
      var o = { month: k, days: by[k].length };
      Object.keys(PART).forEach(function(p) {
        o[p] = gateSum(by[k], p);
      });
      return o;
    });
  }
  function hasGates(rows) {
    return rows.length > 0 && rows.every(function(r) {
      return r.c && r.m && r.h;
    });
  }
  function cell(rows, p, i) {
    var n2 = 0, z = 0, t = 0;
    rows.forEach(function(r) {
      var v = r[p][i];
      if (v == null) return;
      n2++;
      t += v;
      if (v === 0) z++;
    });
    return { days: n2, zero: z, blank: rows.length - n2, total: t };
  }
  function gateBy(rows, gates) {
    return hasGates(rows) ? gates.map(function(g, i) {
      return { gate: g, c: cell(rows, "c", i), m: cell(rows, "m", i), h: cell(rows, "h", i) };
    }) : null;
  }
  function gateOnly(rows, gates, list) {
    var ix = [].concat(list).map(function(g) {
      return gates.indexOf(g);
    }), pick2 = function(a) {
      return ix.map(function(i) {
        return a[i];
      });
    }, sum2 = function(a) {
      return pick2(a).reduce(function(s, v) {
        return s + (v || 0);
      }, 0);
    };
    return rows.map(function(r) {
      return { date: r.date, cars: sum2(r.c), motorcycles: sum2(r.m), noHelmet: sum2(r.h), c: pick2(r.c), m: pick2(r.m), h: pick2(r.h) };
    });
  }
  var EVENT_GATE = { "2": 1 };
  function partDays(rows, gates, kind, ref) {
    var o = {}, P = PART[kind], R = withVal(rows, kind), F = ref ? withVal(ref, kind) : R;
    if (!gates || !hasGates(R) || !hasGates(F)) return o;
    var use = P.map(function(p) {
      return gates.map(function(g, i) {
        return !EVENT_GATE[g] && F.some(function(r) {
          return has(r[p][i]);
        });
      });
    });
    R.forEach(function(r) {
      var L = P.map(function(p, k) {
        return gates.filter(function(g, i) {
          return use[k][i] && !has(r[p][i]);
        });
      });
      if (!L.some(function(x) {
        return x.length;
      })) return;
      o[r.date] = "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E04\u0E48\u0E32" + (L.every(function(x) {
        return x.join() === L[0].join();
      }) ? "\u0E17\u0E35\u0E48" + gatesTxt(L[0]) : L.map(function(x, k) {
        return x.length ? PART_TH[P[k]] + "\u0E17\u0E35\u0E48" + gatesTxt(x) : "";
      }).filter(Boolean).join(" \u0E41\u0E25\u0E30"));
    });
    return o;
  }
  function scopeOf(rows, gates, ref) {
    var o = { none: {}, part: {} };
    ["c", "m", "h"].forEach(function(p) {
      o.none[p] = rows.filter(function(r) {
        return partVal(p, r) == null;
      }).map(function(r) {
        return r.date;
      });
    });
    ["cars", "helmet"].forEach(function(k) {
      o.part[k] = partDays(rows, gates, k, ref);
    });
    return o;
  }
  function scopeTxt(rows, gates, ref) {
    var S = scopeOf(rows, gates, ref), day = function(d) {
      return +d.slice(8) + " " + TH2[+d.slice(5, 7) - 1];
    };
    return ["c", "m", "h"].map(function(p) {
      var L = S.none[p];
      return L.length ? "\u0E0A\u0E48\u0E2D\u0E07" + PART_TH[p] + "\u0E27\u0E48\u0E32\u0E07\u0E17\u0E31\u0E49\u0E07\u0E27\u0E31\u0E19 " + dayList(L, 3) + " (\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48 0)" : "";
    }).concat([["cars", "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32"], ["helmet", "\u0E2B\u0E21\u0E27\u0E01"]].map(function(k) {
      var P = S.part[k[0]], D = Object.keys(P);
      return D.length ? k[1] + "\u0E21\u0E35\u0E04\u0E48\u0E32\u0E1A\u0E32\u0E07\u0E1B\u0E23\u0E30\u0E15\u0E39 " + fmt(D.length) + " \u0E27\u0E31\u0E19 (" + D.slice(-3).map(function(d) {
        return day(d) + " " + P[d];
      }).join(", ") + ")" : "";
    })).filter(Boolean).join(" \xB7 ");
  }
  function dupGates(x, kind, gates) {
    if (x.hold) {
      var h = x.hold[kind] || [];
      return h.indexOf("?") >= 0 ? gates.length ? gates.slice() : ["?"] : gates.filter(function(g) {
        return h.indexOf(g) >= 0;
      });
    }
    var R = x.rows || [], P = PART[kind], A = R[0], all = gates.length ? gates.slice() : ["?"];
    if (R.length < 2) return all;
    if (!gates.length || !R.every(function(r) {
      return P.every(function(p) {
        return r[p];
      });
    })) return R.some(function(r) {
      return P.some(function(p) {
        return r[SUM[p]] !== A[SUM[p]];
      });
    }) ? all : [];
    return gates.filter(function(g, i) {
      return R.some(function(r) {
        return P.some(function(p) {
          return r[p][i] !== A[p][i];
        });
      });
    });
  }
  function dupList(G) {
    var q = G.quality || {};
    return q.hold ? q.hold.map(function(x) {
      return { date: x.date, rows: [], hold: x };
    }) : q.duplicates || (q.duplicateDates || []).map(function(d) {
      return { date: d, rows: [] };
    });
  }
  function chg(a, b) {
    return b > 0 ? (a - b) / b * 100 : a > 0 ? Infinity : 0;
  }
  var TOL = 5;
  function steady(x, y) {
    return x === y || Math.abs(x - y) < Math.min(Math.abs(x), Math.abs(y)) && Math.abs(x - y) <= TOL;
  }
  function missDays(rows, a, b) {
    var by = {}, o = [];
    rows.forEach(function(r) {
      by[r.date] = 1;
    });
    for (var d = a; d <= b; d = addDays(d, 1)) if (!by[d]) o.push(d);
    return o;
  }
  function gateScope(A, P, gates, kind) {
    var o = { zero: [], scope: [], blank: [], full: [] }, parts = kind === "helmet" ? ["h"] : ["c", "m"];
    gates.forEach(function(g, i) {
      var L = parts.map(function(q) {
        return [cell(A, q, i), cell(P, q, i)];
      }), any = function(f) {
        return L.some(function(x) {
          return f(x[0], x[1]);
        });
      }, t = [0, 1].map(function(k) {
        return L.reduce(function(n2, x) {
          return n2 + x[k].total;
        }, 0);
      });
      if (!any(function(x, y) {
        return x.days || y.days;
      })) return;
      if (any(function(x, y) {
        return x.zero || y.zero;
      })) o.zero.push({ gate: g, how: !t[0] && !t[1] ? "both" : !t[0] || !t[1] ? "one" : "some" });
      else if (any(function(x, y) {
        return !x.days !== !y.days;
      })) o.scope.push(g);
      else if (any(function(x, y) {
        return x.days && (x.blank || y.blank);
      })) o.blank.push(g);
      else o.full.push(g);
    });
    return o;
  }
  function gatesTxt(L) {
    return "\u0E1B\u0E23\u0E30\u0E15\u0E39 " + L.join(", ");
  }
  function zeroTxt(z) {
    return [["both", " \u0E40\u0E1B\u0E47\u0E19 0 \u0E17\u0E38\u0E01\u0E27\u0E31\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07"], ["one", " \u0E21\u0E35\u0E22\u0E2D\u0E14\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27 \u0E2D\u0E35\u0E01\u0E0A\u0E48\u0E27\u0E07\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E40\u0E1B\u0E47\u0E19 0"], ["some", " \u0E40\u0E1B\u0E47\u0E19 0 \u0E1A\u0E32\u0E07\u0E27\u0E31\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E1A\u0E32\u0E07\u0E0A\u0E48\u0E2D\u0E07"]].map(function(h) {
      var L = z.filter(function(x) {
        return x.how === h[0];
      }).map(function(x) {
        return x.gate;
      });
      return L.length ? gatesTxt(L) + h[1] : "";
    }).filter(Boolean).join(" \xB7 ");
  }
  function cmpGate(o) {
    var K = o.kind, B = o.base, A = withVal(o.cur, K), P = withVal(o.prev, K), a = gateSum(A, K), p = gateSum(P, K), rg = dayDiff(B.a, B.b), pr = dayDiff(B.pa, B.pb);
    var r = { state: "none", cur: a.avg, prev: p.avg, total: a.days ? a.total : null, prevTotal: p.days ? p.total : null, diff: null, pct: null, days: a.days, prevDays: p.days, range: rg, prevRange: pr, gates: [], reasons: [], zero: [], code: "", why: "", clean: false, base: B };
    var stop = function(code, why3) {
      r.code = code;
      r.why = why3;
      return r;
    };
    if (!A.length || !P.length) return stop("nodata", !A.length ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49" : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E48\u0E2D\u0E19");
    if (!o.gates || !hasGates(A) || !hasGates(P)) return stop("nogate", "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E04\u0E48\u0E32\u0E23\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E43\u0E2B\u0E49\u0E15\u0E23\u0E27\u0E08");
    var S = gateScope(A, P, o.gates, K), why2 = r.reasons, zg = S.zero.map(function(x) {
      return x.gate;
    });
    r.zero = S.zero;
    if (zg.length) why2.push({ code: "zero", gates: zg, text: "\u0E04\u0E48\u0E32 0 \u0E17\u0E35\u0E48" + gatesTxt(zg) + " \u0E23\u0E2D\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19" });
    var U = (o.dup || []).filter(function(x) {
      return (x.date >= B.a && x.date <= B.b || x.date >= B.pa && x.date <= B.pb) && x.gates.some(function(g) {
        return o.gates.indexOf(g) >= 0;
      });
    }), ug = o.gates.filter(function(g) {
      return U.some(function(x) {
        return x.gates.indexOf(g) >= 0;
      });
    });
    if (U.length) why2.push({ code: "dup", gates: ug, days: U.map(function(x) {
      return x.date;
    }), text: "\u0E41\u0E16\u0E27\u0E0B\u0E49\u0E33\u0E17\u0E35\u0E48\u0E04\u0E48\u0E32\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E19 " + dayList(U.map(function(x) {
      return x.date;
    })) + " \u0E23\u0E2D\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19" });
    if (S.scope.length) why2.push({ code: "scope", gates: S.scope, text: gatesTxt(S.scope) + " \u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27" });
    if (S.blank.length) why2.push({ code: "blank", gates: S.blank, text: "\u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07\u0E1A\u0E32\u0E07\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48" + gatesTxt(S.blank) });
    r.miss = missDays(A, B.a, B.b);
    r.prevMiss = missDays(P, B.pa, B.pb);
    var mA = r.miss.length, mP = r.prevMiss.length;
    if (mA || mP) {
      var at = function(L, x) {
        return L.map(function(d) {
          return dayDiff(x, d);
        }).join();
      };
      why2.push({ code: "cover", gates: [], text: mA && mP ? mA !== mP ? "\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49\u0E02\u0E32\u0E14 " + mA + " \u0E27\u0E31\u0E19 \u0E0A\u0E48\u0E27\u0E07\u0E01\u0E48\u0E2D\u0E19\u0E02\u0E32\u0E14 " + mP + " \u0E27\u0E31\u0E19" : at(r.miss, B.a) === at(r.prevMiss, B.pa) ? "\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E02\u0E32\u0E14\u0E27\u0E31\u0E19\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19 " + mA + " \u0E27\u0E31\u0E19" : "\u0E02\u0E32\u0E14 " + mA + " \u0E27\u0E31\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19\u0E41\u0E15\u0E48\u0E04\u0E19\u0E25\u0E30\u0E27\u0E31\u0E19" : mA ? "\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49\u0E02\u0E32\u0E14 " + mA + " \u0E27\u0E31\u0E19" : "\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E48\u0E2D\u0E19\u0E02\u0E32\u0E14 " + mP + " \u0E27\u0E31\u0E19" });
    }
    if (why2.length) {
      stop(why2[0].code, why2.map(function(x) {
        return x.text;
      }).join(" \u0E41\u0E25\u0E30"));
      r.gates = why2[0].gates;
      var F = S.full.filter(function(g) {
        return ug.indexOf(g) < 0;
      });
      if (!mA && !mP && F.length) r.sub = { gates: F, cmp: cmpGate({ cur: gateOnly(A, o.gates, F), prev: gateOnly(P, o.gates, F), gates: F, kind: K, base: B }) };
      return r;
    }
    var raw = chg(a.total, p.total), lim = function(code, text) {
      r.state = "limited";
      r.pct = null;
      return stop(code, text);
    };
    r.state = "ok";
    r.diff = a.avg - p.avg;
    r.pct = pctOf(a.avg, p.avg);
    r.dp = places(a.avg, p.avg);
    r.clean = true;
    var W = function(L, w) {
      return L.filter(function(x) {
        return isWeekend(x.date) === w;
      });
    }, aw = W(A, true).length, pw = W(P, true).length, w0 = W(P, false), w1 = W(P, true), av = function(L) {
      return gateSum(L, K).total / L.length;
    };
    if (aw !== pw) {
      var ok = (aw === 0 || w1.length > 0) && (aw === a.days || w0.length > 0), std = ok ? chg(a.total, (a.days - aw) * (w0.length ? av(w0) : 0) + aw * (w1.length ? av(w1) : 0)) : null, wt = "\u0E40\u0E2A\u0E32\u0E23\u0E4C\u2013\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C\u0E44\u0E21\u0E48\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 (" + aw + " \u0E01\u0E31\u0E1A " + pw + " \u0E27\u0E31\u0E19)";
      if (std == null || sign(raw) !== sign(std)) {
        r.state = "none";
        r.diff = r.pct = null;
        r.clean = false;
        why2.push({ code: "weekend", gates: [], text: wt + (std == null ? "" : " \u0E1C\u0E25\u0E08\u0E36\u0E07\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E17\u0E34\u0E28\u0E44\u0E14\u0E49") });
        return stop("weekend", why2[0].text);
      }
      if (!steady(raw, std)) return lim("weekend", wt + " \u0E21\u0E35\u0E1C\u0E25\u0E15\u0E48\u0E2D\u0E1C\u0E25\u0E15\u0E48\u0E32\u0E07\u0E19\u0E35\u0E49");
    }
    if (a.days < 7) return lim("fewdays", "\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 " + a.days + " \u0E27\u0E31\u0E19 \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E2A\u0E31\u0E1B\u0E14\u0E32\u0E2B\u0E4C");
    return r;
  }
  function inDays(rows, a, b) {
    return rows.filter(function(r) {
      return r.date >= a && r.date <= b;
    });
  }
  function gatePeriod(o) {
    var D = o.gate && o.gate.daily || [];
    if (!D.length) return none("nodata", "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25");
    var next = addDays(D[D.length - 1].date, 1), B = base(o.from, o.to, o.n, next < o.today ? next : o.today);
    if (!B) return none("nodata", "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49");
    if (B.pa < D[0].date) return none("nodata", "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E40\u0E23\u0E34\u0E48\u0E21 " + dTh2(D[0].date));
    var A = inDays(D, B.a, B.b), P = inDays(D, B.pa, B.pb), G = o.gate.gates, one = o.only && hasGates(A) && hasGates(P);
    return cmpGate({ cur: one ? gateOnly(A, G, o.only) : A, prev: one ? gateOnly(P, G, o.only) : P, gates: one ? [o.only] : G, kind: o.kind, base: B, dup: G ? dupList(o.gate).map(function(x) {
      return { date: x.date, gates: dupGates(x, o.kind, G) };
    }) : [] });
  }
  function pctTxt(p) {
    return fmt(Math.abs(p), 1) + "%";
  }
  function trendTxt(c, unit) {
    if (c.state === "none") return c.code === "nodata" || c.code === "notyet" ? "\u0E22\u0E31\u0E07\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E48\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E2A\u0E23\u0E38\u0E1B\u0E41\u0E19\u0E27\u0E42\u0E19\u0E49\u0E21";
    if (!c.diff) return "\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E48\u0E2D\u0E19";
    var d = c.dp || 0;
    return (c.diff > 0 ? "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19" : "\u0E25\u0E14\u0E25\u0E07") + (rnd(c.diff, d) ? " " + dec(Math.abs(c.diff), d) : "\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 " + dec(Math.pow(10, -d), d)) + " " + unit + (c.pct != null && Math.abs(c.pct) >= 0.05 ? " (" + pctTxt(c.pct) + ")" : "");
  }
  function whyTxt(c) {
    return !c.why ? "" : c.state !== "none" || c.code === "nodata" || c.code === "notyet" ? c.why : "\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07\u0E08\u0E32\u0E01" + c.why;
  }
  var SHORT = { scope: "\u0E1A\u0E32\u0E07\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E0A\u0E48\u0E27\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27", blank: "\u0E1A\u0E32\u0E07\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E21\u0E35\u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07", cover: "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A", weekend: "\u0E40\u0E2A\u0E32\u0E23\u0E4C\u2013\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C\u0E44\u0E21\u0E48\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19", fewdays: "\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E44\u0E21\u0E48\u0E16\u0E36\u0E07 7 \u0E27\u0E31\u0E19", days: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E27\u0E31\u0E19\u0E44\u0E21\u0E48\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19", nogate: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E04\u0E48\u0E32\u0E23\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E43\u0E2B\u0E49\u0E15\u0E23\u0E27\u0E08" };
  function whyShort(c) {
    if (!c.why) return "";
    if (c.code === "nodata" || c.code === "notyet") return c.why;
    var L = (c.reasons || []).map(function(x) {
      return x.code;
    }), o = [], z = L.indexOf("zero") >= 0, d = L.indexOf("dup") >= 0;
    if (!L.length) L = [c.code];
    if (z || d) o.push((z && d ? "\u0E04\u0E48\u0E32 0 \u0E41\u0E25\u0E30\u0E41\u0E16\u0E27\u0E0B\u0E49\u0E33" : z ? "\u0E04\u0E48\u0E32 0 " : "\u0E41\u0E16\u0E27\u0E0B\u0E49\u0E33\u0E17\u0E35\u0E48\u0E04\u0E48\u0E32\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E19") + "\u0E23\u0E2D\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19");
    L.forEach(function(k) {
      if (SHORT[k]) o.push(SHORT[k]);
    });
    return o.join(" \xB7 ") || c.why;
  }
  function toneOf(key, c) {
    return c.state !== "ok" || !c.diff || !(key === "acc" || key === "helmet" && c.clean) ? "flat" : c.diff > 0 ? "bad" : "good";
  }
  function helmetOdd(rows, gates) {
    var o = [];
    rows.forEach(function(r) {
      if (r.h && r.m && gates) gates.forEach(function(g, i) {
        if (r.h[i] > 0 && r.h[i] >= (r.m[i] || 0)) o.push({ date: r.date, gate: g, m: r.m[i], h: r.h[i] });
      });
      else if (r.noHelmet > 0 && r.noHelmet >= r.motorcycles) o.push({ date: r.date, gate: null, m: r.motorcycles, h: r.noHelmet });
    });
    return o;
  }
  function pending(G, a, b) {
    var gs = G.gates || [], rows = inDays(G.daily || [], a, b), o = { dup: inDays(dupList(G), a, b).map(function(x) {
      return { date: x.date, rows: x.rows || [], cars: dupGates(x, "cars", gs), helmet: dupGates(x, "helmet", gs) };
    }), zero: [], blank: [], none: [], odd: helmetOdd(rows, G.gates) };
    if (hasGates(rows)) ["c", "m", "h"].forEach(function(p) {
      var kind = { c: "\u0E23\u0E16\u0E22\u0E19\u0E15\u0E4C", m: "\u0E23\u0E16\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19\u0E22\u0E19\u0E15\u0E4C", h: "\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01" }[p], N = rows.filter(function(r) {
        return partVal(p, r) == null;
      }).map(function(r) {
        return r.date;
      }), R = withVal(rows, p);
      if (N.length) o.none.push({ kind, days: N });
      gs.forEach(function(g, i) {
        var z = [], e = [];
        R.forEach(function(r) {
          if (r[p][i] === 0) z.push(r.date);
          else if (!has(r[p][i])) e.push(r.date);
        });
        if (z.length) o.zero.push({ gate: g, kind, days: z });
        if (e.length && e.length < R.length && !EVENT_GATE[g]) o.blank.push({ gate: g, kind, days: e });
      });
    });
    return o;
  }
  function cmpAvg(c, v) {
    return c.state === "none" || c.dp == null ? avgTxt(v) : dec(v, c.dp);
  }
  function sides(c, unit) {
    var B = c.base, gate = c.range != null, sum2 = c.state === "none";
    if (!B || c.code === "nodata" || c.cur == null || c.prev == null) return null;
    var u = sum2 ? unit.replace("/\u0E27\u0E31\u0E19", "") : unit, note = function(d, rg) {
      return gate ? d === rg ? "\u0E04\u0E23\u0E1A " + d + " \u0E27\u0E31\u0E19" : "\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 " + d + " \u0E08\u0E32\u0E01 " + rg + " \u0E27\u0E31\u0E19" : c.full || c.days !== c.prevDays ? d + " \u0E27\u0E31\u0E19" : "";
    };
    var row = function(x, y, avg, total, days, rg) {
      var v = gate && sum2 ? total : avg;
      return { a: x, b: y, v, t: gate && !sum2 ? dec(v, c.dp || 0) : fmt(v), u, note: note(days, rg) };
    };
    return { sum: sum2, avg: gate && !sum2, rows: [row(B.a, B.b, c.cur, c.total, c.days, c.range), row(B.pa, B.pb, c.prev, c.prevTotal, c.prevDays, c.prevRange)] };
  }
  function subName(sub) {
    return "\u0E40\u0E09\u0E1E\u0E32\u0E30" + gatesTxt(sub.gates);
  }
  function cmpSentence(name, c, unit) {
    var S = sides(c, unit), w = whyTxt(c), out = c.state === "none", t = function(x) {
      return x.t + " " + x.u + " (" + rangeTh(x.a, x.b) + (x.note ? ", " + x.note : "") + ")";
    };
    return name + " " + trendTxt(c, unit) + (w && out ? (/^เนื่องจาก/.test(w) ? " " : " \u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07\u0E08\u0E32\u0E01") + w : "") + (!S ? "" : S.sum ? " \xB7 \u0E22\u0E2D\u0E14\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01 " + t(S.rows[0]) + " \u0E41\u0E25\u0E30 " + t(S.rows[1]) : " \xB7 \u0E40\u0E17\u0E35\u0E22\u0E1A" + (S.avg ? "\u0E04\u0E48\u0E32\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 " : " ") + t(S.rows[0]) + " \u0E01\u0E31\u0E1A " + t(S.rows[1])) + (w && !out ? " \xB7 \u0E02\u0E49\u0E2D\u0E08\u0E33\u0E01\u0E31\u0E14: " + w : "") + (c.sub ? " \xB7 " + cmpSentence(subName(c.sub), c.sub.cmp, unit) : "");
  }
  function tooOld(readDay, to, today) {
    return !readDay || readDay < addDays(today, -1) && readDay <= to;
  }
  function hasCmp(c) {
    return !!c && c.state !== "none";
  }
  function holdOf(G) {
    var gs = G.gates || [];
    return dupList(G).map(function(x) {
      return { date: x.date, cars: dupGates(x, "cars", gs), helmet: dupGates(x, "helmet", gs) };
    }).filter(function(x) {
      return x.cars.length || x.helmet.length;
    });
  }
  root.HUB_METRICS = {
    version: "15.8",
    hasCmp,
    holdOf,
    tooOld,
    TH: TH2,
    mTh: mTh2,
    dTh: dTh2,
    rangeTh,
    countPeriod,
    lostPeriod,
    cctvPeriod,
    gatePeriod,
    inDays,
    cmpSentence,
    fmt,
    dec,
    avgTxt,
    whyShort,
    dayList,
    monthEnd,
    shiftYM,
    addDays,
    dayDiff,
    shiftDay,
    isWeekend,
    base,
    baseFull,
    wholeMonths,
    pctOf,
    cmpCount,
    gateVal,
    withVal,
    gateSum,
    gateMonths,
    partDays,
    scopeOf,
    scopeTxt,
    dupGates,
    cmpAvg,
    hasGates,
    gateBy,
    gateOnly,
    cmpGate,
    missDays,
    zeroTxt,
    pending,
    sides,
    trendTxt,
    pctTxt,
    toneOf,
    whyTxt,
    helmetOdd,
    subName
  };
})(typeof globalThis === "undefined" ? window : globalThis);

// ../server/lib/facts.js
var MX = globalThis.HUB_METRICS;
var TH = ["\u0E21.\u0E04.", "\u0E01.\u0E1E.", "\u0E21\u0E35.\u0E04.", "\u0E40\u0E21.\u0E22.", "\u0E1E.\u0E04.", "\u0E21\u0E34.\u0E22.", "\u0E01.\u0E04.", "\u0E2A.\u0E04.", "\u0E01.\u0E22.", "\u0E15.\u0E04.", "\u0E1E.\u0E22.", "\u0E18.\u0E04."];
var THF = ["\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21", "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C", "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21", "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19", "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21", "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19", "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21", "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21", "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19", "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21", "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19", "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"];
var n = (x) => Number(x || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
var mTh = (m) => TH[+m.slice(5, 7) - 1] + " " + (+m.slice(0, 4) + 543);
var dTh = (d) => +d.slice(8, 10) + " " + TH[+d.slice(5, 7) - 1] + " " + (+d.slice(0, 4) + 543) + (d.length > 10 ? " " + d.slice(11, 16) + " \u0E19." : "");
var sum = (rows, f) => rows.reduce((a, r) => a + (f(r) || 0), 0);
var isMonth = (s) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(s || ""));
var isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
var prevMonth = (m) => {
  const y = +m.slice(0, 4), k = +m.slice(5, 7);
  return k === 1 ? y - 1 + "-12" : y + "-" + String(k - 1).padStart(2, "0");
};
var addDay = (d, k) => new Date(Date.parse(d + "T00:00:00Z") + k * 864e5).toISOString().slice(0, 10);
var TOPICS = {
  incidents: /อุบัติ|เหตุ|บาดเจ็บ|ผู้ป่วย|ป่วย|ชน|ล้ม|รถพยาบาล|incident|accident/i,
  lostfound: /ของหาย|หาย|เก็บได้|เก็บของ|รับคืน|คืนของ|lost|found|ของ/i,
  gate: /รถเข้า|ประตู|หมวก|นิรภัย|จักรยานยนต์|มอเตอร์ไซค์|รถยนต์|helmet|gate/i,
  cctv: /cctv|วงจรปิด|กล้องวงจร|ขอดู(?:ภาพ)?กล้อง|ภาพจากกล้อง/i,
  anywheel: /anywheel|จักรยาน(?!ยนต์)|ปั่น/i,
  tram: /รถราง|tram/i,
  guard: /รปภ|พึงพอใจ|ประเมิน|ความปลอดภัยเอกชน/i,
  vehicle: /ทะเบียน|ลงทะเบียน|สติ๊กเกอร์|สติกเกอร์|นักศึกษา/i,
  ops: /ลานจอด|ดับเพลิง|ถังดับ|ยานพาหนะของงาน/i,
  ruenthai: /เรือนไทย|ruenthai/i
};
var CORE = ["incidents", "lostfound", "gate"];
function topicsOf(text) {
  const t = String(text || "");
  let out = Object.keys(TOPICS).filter((k) => TOPICS[k].test(t));
  if (out.includes("vehicle") && !/เข้า|ประตู|หมวก|นิรภัย/.test(t)) out = out.filter((k) => k !== "gate");
  if (out.includes("ruenthai") && !/ดับเพลิง|ยานพาหนะของงาน|กี่ลาน|ลานจอดทั้งหมด/.test(t)) out = out.filter((k) => k !== "ops");
  if (out.includes("ruenthai") && !/ลงทะเบียน|สติ๊กเกอร์|สติกเกอร์|นักศึกษา/.test(t)) out = out.filter((k) => k !== "vehicle");
  return out;
}
var NAV_HINTS = [
  ["\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E41\u0E25\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38 (\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 \u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14 \u0E20\u0E32\u0E1E)", "traffic"],
  ["\u0E41\u0E1C\u0E19\u0E17\u0E35\u0E48\u0E08\u0E38\u0E14\u0E40\u0E01\u0E34\u0E14\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", "accident-map"],
  ["\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E41\u0E25\u0E30\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22", "gate"],
  ["\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E01\u0E34\u0E08\u0E01\u0E23\u0E23\u0E21\u0E1E\u0E34\u0E40\u0E28\u0E29", "event-incident"],
  ["\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19 \u0E23\u0E1B\u0E20.\u0E1B\u0E23\u0E34\u0E0D\u0E0D\u0E32 (GPS) \u0E1B\u0E35\u0E01\u0E32\u0E23\u0E28\u0E36\u0E01\u0E29\u0E32 2568", "grad-2568-gps"],
  ["\u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22 / \u0E40\u0E01\u0E47\u0E1A\u0E02\u0E2D\u0E07\u0E44\u0E14\u0E49", "lostfound"],
  ["\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E27\u0E07\u0E08\u0E23\u0E1B\u0E34\u0E14 (\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E20\u0E32\u0E1E)", "cctv"],
  ["\u0E23\u0E16\u0E23\u0E32\u0E07\u0E41\u0E25\u0E30\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19 Anywheel", "tram"],
  ["\u0E15\u0E32\u0E23\u0E32\u0E07\u0E40\u0E27\u0E23", "roster"],
  ["\u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E15\u0E48\u0E32\u0E07\u0E46", "forms"],
  ["\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19", "report-daily"],
  ["\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E40\u0E14\u0E37\u0E2D\u0E19", "report-monthly"],
  ["\u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C\u0E14\u0E31\u0E1A\u0E40\u0E1E\u0E25\u0E34\u0E07", "safety"],
  ["\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14", "vehicle-fleet"]
];
function applyLive(stats, extra, live) {
  const M = stats && stats.modules || {}, X = extra || {}, L = { topics: {}, errors: {} };
  if (!live) return L;
  const e = live.errors || {};
  L.errors = Object.assign({}, e);
  L.stale = Object.assign({}, live.stale || {});
  const RD = live.sourceReadAt || {}, PART = { incidents: "incidents", lostfound: "lostfoundYear", gate: "gate" };
  ["incidents", "lostfound", "gate"].forEach((k) => {
    if (live[k] && M[k]) {
      Object.assign(M[k], live[k]);
      L.topics[k] = RD[PART[k]] || live[k].readAt || "";
    }
  });
  ["incidentsDaily", "lostfoundDaily"].forEach((k) => {
    if (live[k]) X[k] = Object.assign(X[k] || {}, live[k]);
  });
  if (live.lostfoundStatus && X.lostfoundStatus) Object.assign(X.lostfoundStatus, live.lostfoundStatus);
  if (live.anywheel) {
    X.anywheel = Object.assign({}, X.anywheel || {}, live.anywheel, { snapshot: false });
    if (RD.anywheel) L.topics.anywheel = RD.anywheel;
  }
  if (live.cctv) {
    M.cctv = Object.assign({}, M.cctv || {}, live.cctv, { snapshot: false });
    if (RD.cctv) L.topics.cctv = RD.cctv;
  }
  const vr = M.vehicleRegistration;
  if (vr) {
    if (live.studentMoto) {
      vr.rows["\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32 \u2013 \u0E23\u0E16\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19\u0E22\u0E19\u0E15\u0E4C"] = live.studentMoto.registrations;
      vr.studentMoto = live.studentMoto;
      L.topics.vehicle = live.studentMoto.checkedAt;
    } else if (e.studentMoto) vr.studentMotoErr = e.studentMoto;
  }
  if (live.ruenthai) {
    const r = live.ruenthai, rs = X.ruenthaiSurvey || (X.ruenthaiSurvey = {});
    rs.total = r.surveys;
    rs.daily = r.daily;
    rs.from = r.range.from;
    rs.to = r.range.to;
    rs.updated = r.lastEntry;
    rs.checkedAt = r.checkedAt;
    rs.live = r;
    L.topics.ruenthai = r.checkedAt;
  } else if (e.ruenthai && X.ruenthaiSurvey) X.ruenthaiSurvey.liveErr = e.ruenthai;
  return L;
}
var WHY = {
  "relay-unknown-source": "\u0E15\u0E31\u0E27\u0E01\u0E25\u0E32\u0E07\u0E2D\u0E48\u0E32\u0E19\u0E44\u0E1F\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E40\u0E08\u0E49\u0E32\u0E02\u0E2D\u0E07\u0E22\u0E31\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E23\u0E38\u0E48\u0E19\u0E40\u0E14\u0E34\u0E21 (\u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E40\u0E1B\u0E47\u0E19 r14 \u0E08\u0E36\u0E07\u0E2D\u0E48\u0E32\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49)",
  "relay-not-configured": "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E34\u0E14\u0E15\u0E31\u0E49\u0E07\u0E15\u0E31\u0E27\u0E01\u0E25\u0E32\u0E07\u0E2D\u0E48\u0E32\u0E19\u0E44\u0E1F\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E40\u0E08\u0E49\u0E32\u0E02\u0E2D\u0E07",
  "relay-login-required": "\u0E15\u0E31\u0E27\u0E01\u0E25\u0E32\u0E07\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 Deploy \u0E41\u0E1A\u0E1A\u0E40\u0E1B\u0E34\u0E14\u0E43\u0E2B\u0E49\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E40\u0E23\u0E35\u0E22\u0E01\u0E44\u0E14\u0E49",
  "relay-forbidden": "\u0E04\u0E48\u0E32\u0E25\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E01\u0E25\u0E32\u0E07\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07",
  "relay-timeout": "\u0E15\u0E31\u0E27\u0E01\u0E25\u0E32\u0E07\u0E15\u0E2D\u0E1A\u0E0A\u0E49\u0E32\u0E40\u0E01\u0E34\u0E19\u0E01\u0E33\u0E2B\u0E19\u0E14",
  "relay-source-forbidden": "\u0E1A\u0E31\u0E0D\u0E0A\u0E35\u0E17\u0E35\u0E48\u0E15\u0E34\u0E14\u0E15\u0E31\u0E49\u0E07\u0E15\u0E31\u0E27\u0E01\u0E25\u0E32\u0E07\u0E40\u0E1B\u0E34\u0E14 Sheet \u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49",
  "source-unreachable": "\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49",
  "source-error": "\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E15\u0E2D\u0E1A\u0E1C\u0E34\u0E14\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A",
  "source-schema": "\u0E2B\u0E31\u0E27\u0E04\u0E2D\u0E25\u0E31\u0E21\u0E19\u0E4C\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19",
  "source-empty": "\u0E41\u0E17\u0E47\u0E1A\u0E23\u0E32\u0E22\u0E1B\u0E35\u0E02\u0E2D\u0E07\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E27\u0E48\u0E32\u0E07",
  "source-not-configured": "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25"
};
var why = (c) => WHY[c] || "\u0E2D\u0E48\u0E32\u0E19\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 (" + c + ")";
var topObj = (o, k, u) => Object.keys(o || {}).sort((a, b) => o[b] - o[a]).slice(0, k || 8).map((x) => x + " " + n(o[x]) + (u ? " " + u : "")).join(", ");
var isAcc = (t) => /อุบัติเหตุ/.test(t);
var dayRows = (rows, a, b, f) => sum(rows, (r) => r.date >= a && r.date <= b ? f(r) : 0);
function comparers(stats, extra, liveInfo, today) {
  const M = stats && stats.modules || {}, X = extra || {}, T = liveInfo && liveInfo.topics || {}, inc = M.incidents, incD = X.incidentsDaily, lf = M.lostfound, lfd = X.lostfoundDaily, g = M.gate, c = M.cctv, day = (s) => String(s || "").slice(0, 10);
  const cnt2 = (R, o) => MX.countPeriod({ from: R.from, to: R.to, n: R.n, ...o }), old = (R, rd) => MX.tooOld(day(rd), R.to, today);
  return {
    inc: (R, all) => !inc || !inc.monthly || !incD || incD.complete !== true || old(R, T.incidents || incD.checkedAt) ? null : cnt2(R, { readDay: day(T.incidents || incD.checkedAt), first: inc.monthly[0].month, count: (a, b) => dayRows(incD.rows, a, b, (r) => all || isAcc(r.type) ? r.count : 0) }),
    lost: (R) => !lf || !lf.monthly || !lf.monthly.length || old(R, T.lostfound || lf.updated) ? null : MX.lostPeriod({ from: R.from, to: R.to, n: R.n, year: lf, readDay: day(T.lostfound || lf.updated), day: lfd, dayRead: day(lfd && lfd.checkedAt) }),
    cctv: (R) => !c || !c.monthly || !c.monthly.length || old(R, T.cctv || c.readAt || c.checkedAt || c.updated) ? null : MX.cctvPeriod({ from: R.from, to: R.to, n: R.n, cctv: c, readDay: day(T.cctv || c.readAt || c.checkedAt || c.updated) }),
    gate: (R, kind, only) => g && g.daily && g.daily.length ? MX.gatePeriod({ gate: g, kind, from: R.from, to: R.to, n: R.n, today, only }) : null
  };
}
var qty = (S, u) => S.days ? n(S.total) + " " + u : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25";
var avgQ = (S, u) => S.days ? MX.avgTxt(S.avg) + " " + u + "/\u0E27\u0E31\u0E19" : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25";
var carQ = (rows, sep) => qty(MX.gateSum(rows, "cars"), "\u0E04\u0E31\u0E19") + " (\u0E23\u0E16\u0E22\u0E19\u0E15\u0E4C " + qty(MX.gateSum(rows, "c"), "\u0E04\u0E31\u0E19") + sep + "\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19\u0E22\u0E19\u0E15\u0E4C " + qty(MX.gateSum(rows, "m"), "\u0E04\u0E31\u0E19") + ")";
var dayLine = (cnt2, a, b, unit, today) => n(cnt2(a, b)) + " " + unit + (a !== b ? "" : " (" + (a === today ? "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E27\u0E32\u0E19 " : "\u0E27\u0E31\u0E19\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32 ") + n(cnt2(addDay(a, -1), addDay(a, -1))) + " \xB7 7 \u0E27\u0E31\u0E19\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E23\u0E27\u0E21 " + n(cnt2(addDay(a, -7), addDay(a, -1))) + ")");
function dayLines(stats, extra, liveInfo, today, a, b, view) {
  const plain = !!view && view.health !== true;
  const M = stats && stats.modules || {}, X = extra || {}, T = liveInfo && liveInfo.topics || {}, inc = X.incidentsDaily, lf = M.lostfound, lfd = X.lostfoundDaily, g = M.gate, c = M.cctv, day = (s) => String(s || "").slice(0, 10), o = {}, now = a === b && a === today, what = now ? "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49" : "\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49";
  const no = (at) => plain ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E02\u0E2D\u0E07" + what + (at ? " \u2014 \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E36\u0E07 " + dTh(at) : "") : "\u0E22\u0E31\u0E07\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E02\u0E2D\u0E07" + what + "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49" + (at ? " \u2014 \u0E1C\u0E25\u0E17\u0E35\u0E48\u0E21\u0E35\u0E2D\u0E48\u0E32\u0E19\u0E40\u0E21\u0E37\u0E48\u0E2D " + dTh(at) : ""), line = (cnt2, unit) => dayLine(cnt2, a, b, unit, today);
  if (inc && inc.rows) {
    const cnt2 = (all) => (x, y) => dayRows(inc.rows, x, y, (r) => all || isAcc(r.type) ? r.count : 0), rd = T.incidents || inc.checkedAt;
    o.incidents = inc.complete === true && day(rd) >= b ? "\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38 " + line(cnt2(false), "\u0E04\u0E23\u0E31\u0E49\u0E07") + " \xB7 \u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E17\u0E38\u0E01\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17 " + line(cnt2(true), "\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C") : no(rd);
  }
  if (lf && lf.daily) {
    const rd = T.lostfound || lf.updated;
    o.lostfound = day(rd) >= b ? "\u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22 " + line((x, y) => dayRows(lf.daily, x, y, (r) => r.lost), "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23") + " \xB7 \u0E40\u0E01\u0E47\u0E1A\u0E02\u0E2D\u0E07\u0E44\u0E14\u0E49 " + n(dayRows(lf.daily, a, b, (r) => r.found)) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23" : no(rd);
  } else if (lfd && lfd.rows) o.lostfound = lfd.complete === true && day(lfd.checkedAt) >= b ? "\u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22 " + line((x, y) => dayRows(lfd.rows, x, y, (r) => r.lost), "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23") + " \xB7 \u0E40\u0E01\u0E47\u0E1A\u0E02\u0E2D\u0E07\u0E44\u0E14\u0E49 " + n(dayRows(lfd.rows, a, b, (r) => r.found)) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23" : no(lfd.checkedAt);
  if (g && g.daily && g.daily.length) {
    const D = MX.inDays(g.daily, a, b), L = g.daily[g.daily.length - 1], one = (R) => "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32 " + carQ(R, " ") + " \u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01 " + qty(MX.gateSum(R, "helmet"), "\u0E23\u0E32\u0E22");
    const sc = MX.scopeTxt(D, g.gates, MX.inDays(g.daily, a.slice(0, 7) + "-01", lastDay(b.slice(0, 7)))), dup = MX.pending(g, a, b).dup.map((x) => x.date);
    o.gate = D.length ? one(D) + (a === b ? "" : " \u0E08\u0E32\u0E01 " + n(D.length) + (plain ? " \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25" : " \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E41\u0E16\u0E27\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25")) + (sc && !plain ? " \xB7 " + sc : "") + (dup.length && !plain ? " \xB7 \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 1 \u0E41\u0E16\u0E27 \u0E43\u0E0A\u0E49\u0E41\u0E16\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E2A\u0E38\u0E14: " + MX.dayList(dup, 3) : "") : (now ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E2D\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49" : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E2D\u0E07" + (a === b ? "\u0E27\u0E31\u0E19\u0E19\u0E31\u0E49\u0E19" : "\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E31\u0E49\u0E19") + (plain ? "" : " (\u0E44\u0E21\u0E48\u0E21\u0E35\u0E41\u0E16\u0E27\u0E43\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48 0)")) + " \u2014 \u0E27\u0E31\u0E19\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E04\u0E37\u0E2D " + dTh(L.date) + ": " + one([L]);
  }
  if (c && c.monthly) {
    const rd = T.cctv || c.readAt || c.checkedAt || c.updated;
    o.cctv = !c.daily ? "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E22\u0E2D\u0E14\u0E23\u0E32\u0E22\u0E27\u0E31\u0E19 \u0E1C\u0E25\u0E17\u0E35\u0E48\u0E21\u0E35\u0E40\u0E1B\u0E47\u0E19\u0E22\u0E2D\u0E14\u0E23\u0E32\u0E22\u0E40\u0E14\u0E37\u0E2D\u0E19" : day(rd) >= b ? line((x, y) => dayRows(c.daily, x, y, (r) => r.count), "\u0E04\u0E33\u0E02\u0E2D") : no(rd);
  }
  return o;
}
var todayLines = (stats, extra, liveInfo, today, view) => dayLines(stats, extra, liveInfo, today, today, today, view);
function askedLines(stats, extra, liveInfo, today, R) {
  const M = stats && stats.modules || {}, X = extra || {}, T = liveInfo && liveInfo.topics || {}, inc = X.incidentsDaily, lf = M.lostfound, g = M.gate, c = M.cctv, aw = X.anywheel, day = (s) => String(s || "").slice(0, 10), o = {}, a = R.from, to = R.to > today ? today : R.to;
  const upTo = (rd, f) => {
    const d = day(rd), b = d && d < to ? d : to;
    return !d || b < a ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E02\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49" + (d ? " (\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E36\u0E07 " + dTh(d) + ")" : "") : f(b) + (b < to ? " (\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E36\u0E07 " + dTh(b) + ")" : "");
  };
  if (inc && inc.rows) o.incidents = upTo(T.incidents || inc.checkedAt, (b) => {
    const D = inc.rows.filter((r) => r.date >= a && r.date <= b), by = {};
    D.forEach((r) => {
      by[r.type] = (by[r.type] || 0) + r.count;
    });
    return "\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38 " + n(sum(D, (r) => isAcc(r.type) ? r.count : 0)) + " \u0E04\u0E23\u0E31\u0E49\u0E07 \xB7 \u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E17\u0E38\u0E01\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17 " + n(sum(D, (r) => r.count)) + " \u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C" + (Object.keys(by).length ? " (" + Object.keys(by).map((k) => k + " " + n(by[k])).join(", ") + ")" : "") + " \xB7 \u0E1C\u0E39\u0E49\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A/\u0E1C\u0E39\u0E49\u0E1B\u0E48\u0E27\u0E22 " + n(sum(D, (r) => r.injured)) + " \u0E04\u0E19";
  });
  if (lf && lf.daily) o.lostfound = upTo(T.lostfound || lf.updated, (b) => {
    const v = (k) => n(dayRows(lf.daily, a, b, (r) => r[k]));
    return "\u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22 " + v("lost") + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 \xB7 \u0E40\u0E01\u0E47\u0E1A\u0E02\u0E2D\u0E07\u0E44\u0E14\u0E49 " + v("found") + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 \xB7 \u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19 " + v("returnForms") + " \u0E09\u0E1A\u0E31\u0E1A";
  });
  if (g && g.daily && g.daily.length) {
    const D = MX.inDays(g.daily, a, to), cr = MX.gateSum(D, "cars"), h = MX.gateSum(D, "helmet");
    o.gate = D.length ? "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32 " + carQ(D, " ") + " \u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 " + avgQ(cr, "\u0E04\u0E31\u0E19") + " \xB7 \u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01 " + qty(h, "\u0E23\u0E32\u0E22") + " \u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 " + avgQ(h, "\u0E23\u0E32\u0E22") + " \xB7 \u0E08\u0E32\u0E01 " + n(cr.days) + " \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25" : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49 \u2014 \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 " + dTh(g.daily[g.daily.length - 1].date);
  }
  if (c && c.monthly) {
    const whole = a.slice(8) === "01" && (R.to === lastDay(R.to.slice(0, 7)) || R.to >= today);
    o.cctv = upTo(T.cctv || c.readAt || c.checkedAt || c.updated, (b) => c.daily ? n(dayRows(c.daily, a, b, (r) => r.count)) + " \u0E04\u0E33\u0E02\u0E2D" : whole ? n(sum(c.monthly.filter((r) => r.month >= a.slice(0, 7) && r.month <= b.slice(0, 7)), (r) => r.count)) + " \u0E04\u0E33\u0E02\u0E2D" : "\u0E21\u0E35\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E22\u0E2D\u0E14\u0E23\u0E32\u0E22\u0E40\u0E14\u0E37\u0E2D\u0E19");
  }
  if (aw && aw.monthly && a.slice(8) === "01" && (R.to === lastDay(R.to.slice(0, 7)) || R.to >= today)) {
    const rr = aw.monthly.filter((r) => r.month >= a.slice(0, 7) && r.month <= to.slice(0, 7));
    o.anywheel = rr.length ? n(sum(rr, (r) => r.trips)) + " \u0E04\u0E23\u0E31\u0E49\u0E07, \u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07 " + n(Math.round(sum(rr, (r) => r.km))) + " \u0E01\u0E21. (\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 " + mTh(rr[0].month) + (rr.length > 1 ? " \u2013 " + mTh(rr[rr.length - 1].month) : "") + ")" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49 \u2014 \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 " + mTh(aw.monthly[aw.monthly.length - 1].month);
  }
  return o;
}
var GATE_SRC = "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E48\u0E32\u0E19\u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21 (\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E23\u0E16\u0E2D\u0E2D\u0E01) \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E1C\u0E25\u0E08\u0E32\u0E01\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E42\u0E14\u0E22\u0E15\u0E23\u0E07 \xB7 \u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E23\u0E32\u0E22 \u0E23\u0E16\u0E19\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E31\u0E19 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30\u0E01\u0E32\u0E23\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01";
var sentence = (name, c, unit, plain) => plain ? MX.cmpSentence(name, { ...c, sub: null }, unit).replace(" \xB7 \u0E02\u0E49\u0E2D\u0E08\u0E33\u0E01\u0E31\u0E14: ", " \xB7 \u0E2B\u0E21\u0E32\u0E22\u0E40\u0E2B\u0E15\u0E38: ") : MX.cmpSentence(name, c, unit);
var gateTxt = (rows, gates, plain) => (MX.gateBy(rows, gates) || []).map((x) => "\u0E1B\u0E23\u0E30\u0E15\u0E39 " + x.gate + ": \u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E23\u0E27\u0E21 " + carQ(MX.gateOnly(rows, gates, x.gate), " ") + " \u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01 " + qty(x.h, "\u0E23\u0E32\u0E22") + ((z) => z.length && !plain ? " (\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E40\u0E1B\u0E47\u0E19 0: " + z.join(", ") + ")" : "")([["\u0E23\u0E16\u0E22\u0E19\u0E15\u0E4C", x.c], ["\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19\u0E22\u0E19\u0E15\u0E4C", x.m]].filter((q) => q[1].zero).map((q) => q[0] + " " + q[1].zero + " \u0E43\u0E19 " + q[1].days + " \u0E27\u0E31\u0E19"))).join(" \xB7 ");
function dayRange(ctx, today) {
  const a = ctx && ctx.dayFrom, b = ctx && ctx.dayTo;
  if (!isDay(a) || !isDay(b) || a > b || b > today || a === b && a === today) return null;
  return { from: a, to: b, label: MX.rangeTh(a, b) };
}
function buildFacts(stats, extra, ctx, nowMs, question, liveInfo, view) {
  const plain = !!view && view.health !== true;
  const M = stats && stats.modules || {}, X = extra || {}, L = [], src = {};
  const today = new Date((nowMs || Date.now()) + 7 * 36e5).toISOString().slice(0, 10), curM = today.slice(0, 7);
  const DR = dayRange(ctx, today), from = !DR && ctx && isMonth(ctx.from) ? ctx.from : null, to = !DR && ctx && isMonth(ctx.to) ? ctx.to : null;
  const inR = (m) => from && to && m >= from && m <= to, rLabel = from && to ? from === to ? mTh(from) : mTh(from) + " \u2013 " + mTh(to) : "";
  const picked = question == null ? Object.keys(TOPICS) : topicsOf(question), use = new Set(picked.length ? picked : CORE);
  const LI = liveInfo || { topics: {}, errors: {} }, asOfSeen = [];
  const add = (topic, period, text, asOf) => {
    if (asOf && asOfSeen.indexOf(asOf) < 0) asOfSeen.push(asOf);
    L.push("[" + topic + " | " + period + (asOf ? " | \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \u0E13 " + asOf : "") + "] " + text);
  };
  const part = (m) => m === curM ? " (\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19 \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A\u0E40\u0E14\u0E37\u0E2D\u0E19)" : "";
  const CMP = comparers(stats, extra, LI, today), RM = (m) => ({ from: m + "-01", to: m === curM ? today : lastDay(m), n: 1 }), say = (name, c2, unit) => !c2 || c2.state === "none" && (plain || c2.code === "nodata" || c2.code === "notyet") ? "" : " \xB7 " + sentence(name, c2, unit, plain), TL = todayLines(stats, extra, LI, today, view), DL = DR ? dayLines(stats, extra, LI, today, DR.from, DR.to, view) : {}, viewing = (topic, k, asOf) => {
    if (DL[k]) add(topic, "\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E39 " + DR.label, DL[k], asOf);
  }, wantCmp = (m) => m >= prevMonth(curM) || inR(m) || [TH, THF].some((L2) => String(question || "").includes(L2[+m.slice(5, 7) - 1]));
  const span = from && to ? +to.slice(0, 4) * 12 + +to.slice(5, 7) - (+from.slice(0, 4) * 12 + +from.slice(5, 7)) + 1 : 0, RV = span > 1 ? { from: from + "-01", to: to >= curM ? today : lastDay(to), n: ctx.period === "year" ? 12 : span } : null;
  L.push("\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 (\u0E40\u0E27\u0E25\u0E32\u0E44\u0E17\u0E22) \u0E04\u0E37\u0E2D " + dTh(today) + " \xB7 \u0E40\u0E14\u0E37\u0E2D\u0E19\u0E19\u0E35\u0E49 = " + THF[+curM.slice(5, 7) - 1] + " " + (+curM.slice(0, 4) + 543) + " \xB7 \u0E40\u0E14\u0E37\u0E2D\u0E19\u0E01\u0E48\u0E2D\u0E19 = " + mTh(prevMonth(curM)) + " \xB7 \u0E1B\u0E35\u0E19\u0E35\u0E49 = \u0E1B\u0E35\u0E1B\u0E0F\u0E34\u0E17\u0E34\u0E19 \u0E1E.\u0E28. " + (+today.slice(0, 4) + 543) + (ctx && ctx.period === "today" ? " \xB7 \u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E39 \u201C\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49\u201D \u0E1A\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E40\u0E27\u0E47\u0E1A (\u0E16\u0E49\u0E32\u0E04\u0E33\u0E16\u0E32\u0E21\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E48\u0E27\u0E07 \u0E43\u0E2B\u0E49\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 \u0E41\u0E25\u0E30\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E2D\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49)" : rLabel || DR ? " \xB7 \u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E39\u0E1A\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E40\u0E27\u0E47\u0E1A: " + (DR ? DR.label : rLabel) + " (\u0E16\u0E49\u0E32\u0E04\u0E33\u0E16\u0E32\u0E21\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E48\u0E27\u0E07 \u0E43\u0E2B\u0E49\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49 \u0E41\u0E25\u0E30\u0E1A\u0E2D\u0E01\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49\u0E43\u0E19\u0E04\u0E33\u0E15\u0E2D\u0E1A)" : ""));
  L.push("\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E38\u0E01\u0E15\u0E31\u0E27\u0E40\u0E1B\u0E47\u0E19\u0E22\u0E2D\u0E14\u0E15\u0E32\u0E21\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01 \xB7 \u0E1C\u0E25\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E43\u0E0A\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E08\u0E1A\u0E41\u0E25\u0E49\u0E27 \u0E08\u0E33\u0E19\u0E27\u0E19\u0E27\u0E31\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07 (\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E27\u0E07\u0E40\u0E25\u0E47\u0E1A) \u0E08\u0E36\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E19\u0E25\u0E30\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E31\u0E1A\u0E22\u0E2D\u0E14\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E37\u0E2D\u0E19");
  if (plain) L.push("\u0E16\u0E49\u0E32\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E16\u0E32\u0E21\u0E1C\u0E25\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E02\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E04 \u201C\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19/\u0E25\u0E14\u0E25\u0E07\u201D \u0E43\u0E19\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07 \u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E01\u0E22\u0E2D\u0E14\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E0A\u0E48\u0E27\u0E07\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 \u0E41\u0E25\u0E49\u0E27\u0E15\u0E2D\u0E1A\u0E27\u0E48\u0E32 \u201C\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u201D \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E2A\u0E32\u0E40\u0E2B\u0E15\u0E38");
  L.push("\u0E1B\u0E35\u0E01\u0E32\u0E23\u0E28\u0E36\u0E01\u0E29\u0E32\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E1B\u0E35\u0E1B\u0E0F\u0E34\u0E17\u0E34\u0E19: \u0E23\u0E30\u0E1A\u0E1A\u0E21\u0E35\u0E1C\u0E25\u0E23\u0E27\u0E21\u0E23\u0E32\u0E22\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E23\u0E32\u0E22\u0E1B\u0E35\u0E1B\u0E0F\u0E34\u0E17\u0E34\u0E19\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E23\u0E27\u0E21\u0E15\u0E32\u0E21\u0E1B\u0E35\u0E01\u0E32\u0E23\u0E28\u0E36\u0E01\u0E29\u0E32\u0E17\u0E35\u0E48\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E41\u0E25\u0E49\u0E27 (\u0E22\u0E01\u0E40\u0E27\u0E49\u0E19\u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E27\u0E48\u0E32 \u201C\u0E1B\u0E35\u0E01\u0E32\u0E23\u0E28\u0E36\u0E01\u0E29\u0E32\u201D \u0E44\u0E27\u0E49\u0E0A\u0E31\u0E14\u0E40\u0E08\u0E19)");
  const errK = Object.keys(LI.errors || {}).filter((k) => ({ incidents: 1, lostfound: 1, lostfoundYear: 1, gate: 1, cctv: 1 })[k] && use.has(k === "lostfoundYear" ? "lostfound" : k));
  if (errK.length && !plain) L.push("\u0E2B\u0E21\u0E32\u0E22\u0E40\u0E2B\u0E15\u0E38\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25: \u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A " + errK.map((k) => ({ incidents: "\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C", lostfound: "Lost & Found \u0E23\u0E32\u0E22\u0E27\u0E31\u0E19", lostfoundYear: "Lost & Found \u0E23\u0E32\u0E22\u0E1B\u0E35", gate: "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32/\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22", cctv: "\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV" })[k] + " (" + why(LI.errors[k]) + ")" + (LI.stale && LI.stale[k] ? " \u2014 \u0E43\u0E0A\u0E49\u0E1C\u0E25\u0E17\u0E35\u0E48\u0E2D\u0E48\u0E32\u0E19\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E40\u0E21\u0E37\u0E48\u0E2D " + dTh(LI.stale[k].at) : " \u2014 \u0E43\u0E0A\u0E49\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B")).join(", ") + " \u2014 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E19\u0E31\u0E49\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E1C\u0E25\u0E17\u0E35\u0E48\u0E2D\u0E48\u0E32\u0E19\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B\u0E15\u0E32\u0E21\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E38 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E1C\u0E25\u0E2D\u0E48\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49 \u0E15\u0E49\u0E2D\u0E07\u0E1A\u0E2D\u0E01\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E15\u0E32\u0E21\u0E19\u0E31\u0E49\u0E19");
  const inc = M.incidents, incD = X.incidentsDaily;
  if (inc && inc.monthly && use.has("incidents")) {
    const incRead = LI.topics && LI.topics.incidents ? LI.topics.incidents : incD && incD.complete === true ? incD.checkedAt : "", asOf = dTh(incRead || inc.updated);
    src.incidents = "\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C (\u0E10\u0E32\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E07\u0E32\u0E19\u0E08\u0E23\u0E32\u0E08\u0E23)";
    const totals = (rows) => {
      const t = {};
      rows.forEach((r) => Object.keys(r.byType).forEach((k) => {
        t[k] = (t[k] || 0) + r.byType[k];
      }));
      return t;
    };
    const acc = (t) => sum(Object.keys(t).filter((k) => /อุบัติเหตุ/.test(k)), (k) => t[k]);
    const line = (rows) => {
      const t = totals(rows);
      return "\u0E23\u0E27\u0E21 " + n(sum(Object.keys(t), (k) => t[k])) + " \u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C (\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38 " + n(acc(t)) + ") \u2014 " + Object.keys(t).map((k) => k + " " + n(t[k])).join(", ");
    };
    const injured = (test) => incD ? sum(incD.rows.filter(test), (r) => r.injured) : null;
    inc.monthly.forEach((r) => {
      const inj = injured((x) => x.date.slice(0, 7) === r.month), R = RM(r.month);
      add("\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E41\u0E25\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", mTh(r.month) + part(r.month), line([r]) + (inj == null ? "" : " \xB7 \u0E1C\u0E39\u0E49\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A/\u0E1C\u0E39\u0E49\u0E1B\u0E48\u0E27\u0E22 " + n(inj) + " \u0E04\u0E19") + (wantCmp(r.month) ? say("\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", CMP.inc(R), "\u0E04\u0E23\u0E31\u0E49\u0E07") + say("\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E17\u0E38\u0E01\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17", CMP.inc(R, true), "\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C") : ""), asOf);
    });
    const years = [...new Set(inc.monthly.map((r) => r.month.slice(0, 4)))];
    years.forEach((y) => {
      const rr = inc.monthly.filter((r) => r.month.slice(0, 4) === y);
      add("\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E41\u0E25\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", "\u0E1B\u0E35\u0E1B\u0E0F\u0E34\u0E17\u0E34\u0E19 \u0E1E.\u0E28. " + (+y + 543) + " \u0E40\u0E17\u0E48\u0E32\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 (" + mTh(rr[0].month) + " \u2013 " + mTh(rr[rr.length - 1].month) + ")", line(rr) + " \xB7 \u0E1C\u0E39\u0E49\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A/\u0E1C\u0E39\u0E49\u0E1B\u0E48\u0E27\u0E22 " + n(injured((x) => x.date.slice(0, 4) === y)) + " \u0E04\u0E19", asOf);
    });
    add("\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E41\u0E25\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", "\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 (" + mTh(inc.monthly[0].month) + " \u2013 " + mTh(inc.monthly[inc.monthly.length - 1].month) + ")", line(inc.monthly) + " \xB7 \u0E1C\u0E39\u0E49\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A/\u0E1C\u0E39\u0E49\u0E1B\u0E48\u0E27\u0E22 " + n(inc.injuredTotal) + " \u0E04\u0E19 \xB7 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E01\u0E48\u0E2D\u0E19 " + mTh(inc.monthly[0].month) + " \u0E08\u0E36\u0E07\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E1B\u0E35\u0E01\u0E48\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49", asOf);
    viewing("\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E41\u0E25\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", "incidents", asOf);
    if (rLabel) {
      const rr = inc.monthly.filter((r) => inR(r.month));
      if (rr.length) add("\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E41\u0E25\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", "\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E39 " + rLabel, line(rr) + " \xB7 \u0E1C\u0E39\u0E49\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A/\u0E1C\u0E39\u0E49\u0E1B\u0E48\u0E27\u0E22 " + n(injured((x) => inR(x.date.slice(0, 7)))) + " \u0E04\u0E19" + (RV ? say("\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", CMP.inc(RV), "\u0E04\u0E23\u0E31\u0E49\u0E07") : ""), asOf);
    }
    if (incD && incD.complete === true && incD.checkedAt.slice(0, 10) === today) {
      const d = incD.rows.filter((r) => r.date === today), byT = {};
      d.forEach((r) => {
        byT[r.type] = (byT[r.type] || 0) + r.count;
      });
      add("\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E41\u0E25\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 " + dTh(today), TL.incidents + (Object.keys(byT).length ? " \xB7 \u0E41\u0E22\u0E01\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17: " + Object.keys(byT).map((k) => k + " " + n(byT[k])).join(", ") : "") + " \xB7 \u0E1C\u0E39\u0E49\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A/\u0E1C\u0E39\u0E49\u0E1B\u0E48\u0E27\u0E22 " + n(sum(d, (r) => r.injured)) + " \u0E04\u0E19 (\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E2D\u0E32\u0E08\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07)", dTh(incRead || incD.checkedAt));
    } else add("\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E41\u0E25\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 " + dTh(today), (plain ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E2D\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49") + " \u2014 \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A\u0E04\u0E37\u0E2D\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 " + (incD ? dTh(incD.lastEntry) : "\u0E44\u0E21\u0E48\u0E17\u0E23\u0E32\u0E1A"), asOf);
  }
  const lf = M.lostfound, lfs = X.lostfoundStatus;
  if (lf && lf.monthly && use.has("lostfound")) {
    src.lostfound = "Lost & Found (Sheet \u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22)";
    const asOf = dTh(lf.updated), st = {};
    (lfs && lfs.monthly || []).forEach((r) => {
      st[r.month] = r;
    });
    const lfLine = (rr) => "\u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22 " + n(sum(rr, (r) => r.byType["\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E2A\u0E39\u0E0D\u0E2B\u0E32\u0E22"])) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23, \u0E40\u0E01\u0E47\u0E1A\u0E02\u0E2D\u0E07\u0E44\u0E14\u0E49 " + n(sum(rr, (r) => r.byType["\u0E1E\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07"])) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23, \u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19 " + n(sum(rr, (r) => r.byType["\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19"])) + " \u0E09\u0E1A\u0E31\u0E1A";
    lf.monthly.forEach((r) => add("Lost & Found", mTh(r.month) + part(r.month), lfLine([r]) + (st[r.month] ? ", \u0E2A\u0E16\u0E32\u0E19\u0E30 \u201C\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19\u0E41\u0E25\u0E49\u0E27\u201D " + n(st[r.month].returned) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23" : "") + (wantCmp(r.month) ? say("\u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22", CMP.lost(RM(r.month)), "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23") : ""), asOf));
    if (RV) {
      const rr = lf.monthly.filter((r) => inR(r.month));
      if (rr.length) add("Lost & Found", "\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E39 " + rLabel, lfLine(rr) + say("\u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22", CMP.lost(RV), "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23"), asOf);
    }
    if (TL.lostfound) add("Lost & Found", "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 " + dTh(today), TL.lostfound, asOf);
    viewing("Lost & Found", "lostfound", asOf);
    const lfy = [...new Set(lf.monthly.map((r) => r.month.slice(0, 4)))];
    if (lfy.length > 1) lfy.forEach((y) => {
      const be = String(+y + 543), yy = (lf.years || []).filter((x) => x.year === be)[0];
      add("Lost & Found", "\u0E1B\u0E35\u0E1B\u0E0F\u0E34\u0E17\u0E34\u0E19 \u0E1E.\u0E28. " + be + " \u0E40\u0E17\u0E48\u0E32\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25", lfLine(lf.monthly.filter((r) => r.month.slice(0, 4) === y)) + (plain ? yy && yy.source !== "tab" ? " \u2014 \u0E19\u0E31\u0E1A\u0E08\u0E32\u0E01\u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19 (LF_New)" : "" : yy && yy.source !== "tab" ? " \u2014 \u0E1B\u0E35\u0E19\u0E35\u0E49" + (yy.tab === "empty" ? "\u0E41\u0E17\u0E47\u0E1A\u0E23\u0E32\u0E22\u0E1B\u0E35\u0E22\u0E31\u0E07\u0E27\u0E48\u0E32\u0E07" : yy.tab === "year" ? "\u0E41\u0E17\u0E47\u0E1A\u0E23\u0E32\u0E22\u0E1B\u0E35\u0E21\u0E35\u0E41\u0E15\u0E48\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E02\u0E2D\u0E07\u0E1B\u0E35\u0E2D\u0E37\u0E48\u0E19" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E41\u0E17\u0E47\u0E1A\u0E23\u0E32\u0E22\u0E1B\u0E35") + " \u0E08\u0E36\u0E07\u0E19\u0E31\u0E1A\u0E08\u0E32\u0E01 LF_New \u0E44\u0E21\u0E48\u0E23\u0E27\u0E21\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E08\u0E32\u0E01\u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E40\u0E14\u0E34\u0E21" : yy && yy.added ? " \u2014 \u0E41\u0E17\u0E47\u0E1A\u0E23\u0E32\u0E22\u0E1B\u0E35\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35 " + n(yy.added) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19 LF_New \u0E19\u0E31\u0E1A\u0E23\u0E27\u0E21\u0E43\u0E2B\u0E49\u0E41\u0E25\u0E49\u0E27 \u0E44\u0E21\u0E48\u0E19\u0E31\u0E1A\u0E0B\u0E49\u0E33" : ""), asOf);
    });
    add("Lost & Found", "\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 (" + mTh(lf.monthly[0].month) + " \u2013 " + mTh(lf.monthly[lf.monthly.length - 1].month) + ")", "\u0E23\u0E27\u0E21 " + n(lf.total) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 \u2014 \u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22 " + n(lf.byType["\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E2A\u0E39\u0E0D\u0E2B\u0E32\u0E22"]) + ", \u0E40\u0E01\u0E47\u0E1A\u0E02\u0E2D\u0E07\u0E44\u0E14\u0E49 " + n(lf.byType["\u0E1E\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07"]) + ", \u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19 " + n(lf.byType["\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19"]) + " \u0E09\u0E1A\u0E31\u0E1A \xB7 \u0E2A\u0E16\u0E32\u0E19\u0E30 \u201C\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19\u0E41\u0E25\u0E49\u0E27\u201D " + n(lf.returned) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 (\u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19\u0E01\u0E31\u0E1A\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E23\u0E31\u0E1A\u0E04\u0E37\u0E19\u0E41\u0E25\u0E49\u0E27\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E19\u0E25\u0E30\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02)", asOf);
    const lq = lf.quality || {}, qT = [lq.dupRefs ? "\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07\u0E0B\u0E49\u0E33 " + n(lq.dupRefs) + " \u0E40\u0E25\u0E02 \u0E19\u0E31\u0E1A\u0E40\u0E25\u0E02\u0E25\u0E30 1 \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E41\u0E25\u0E49\u0E27" : "", lq.openN ? "\u0E40\u0E25\u0E02\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19\u0E41\u0E15\u0E48\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E19\u0E41\u0E25\u0E30\u0E22\u0E31\u0E07\u0E15\u0E31\u0E14\u0E2A\u0E34\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 " + n(lq.openN) + " \u0E40\u0E25\u0E02 \u0E23\u0E2D\u0E40\u0E08\u0E49\u0E32\u0E02\u0E2D\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19" : "", lq.badRef ? "\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07\u0E43\u0E0A\u0E49\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 " + n(lq.badRef) + " \u0E41\u0E16\u0E27 \u0E19\u0E31\u0E1A\u0E41\u0E22\u0E01\u0E41\u0E16\u0E27" : ""].filter(Boolean);
    if (qT.length && !plain) add("Lost & Found", "\u0E04\u0E38\u0E13\u0E20\u0E32\u0E1E\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25", qT.join(" \xB7 "), asOf);
  }
  const g = M.gate;
  if (g && g.monthly && use.has("gate")) {
    src.gate = "\u0E41\u0E1A\u0E1A\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E41\u0E25\u0E30\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22 (\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01)";
    const last = g.daily[g.daily.length - 1], asOf = dTh(last.date), GT = "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E21\u0E2B\u0E32\u0E27\u0E34\u0E17\u0E22\u0E32\u0E25\u0E31\u0E22\u0E41\u0E25\u0E30\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22";
    const gLine = (rows) => {
      const a = MX.gateSum(rows, "cars"), h = MX.gateSum(rows, "helmet"), same = a.days === h.days, sc = plain ? "" : MX.scopeTxt(rows, g.gates), dn = (S) => same || !S.days ? "" : " \u0E08\u0E32\u0E01 " + n(S.days) + " \u0E27\u0E31\u0E19";
      return "\u0E22\u0E2D\u0E14\u0E2A\u0E30\u0E2A\u0E21: \u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E23\u0E27\u0E21 " + qty(a, "\u0E04\u0E31\u0E19") + " (\u0E23\u0E16\u0E22\u0E19\u0E15\u0E4C " + qty(MX.gateSum(rows, "c"), "\u0E04\u0E31\u0E19") + ", \u0E23\u0E16\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19\u0E22\u0E19\u0E15\u0E4C " + qty(MX.gateSum(rows, "m"), "\u0E04\u0E31\u0E19") + "), \u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22 " + qty(h, "\u0E23\u0E32\u0E22") + " \xB7 \u0E04\u0E48\u0E32\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E15\u0E48\u0E2D\u0E27\u0E31\u0E19" + (same ? "\u0E08\u0E32\u0E01 " + n(a.days) + " \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25" : "\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25") + ": \u0E23\u0E16\u0E40\u0E02\u0E49\u0E32 " + avgQ(a, "\u0E04\u0E31\u0E19") + dn(a) + ", \u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01 " + avgQ(h, "\u0E23\u0E32\u0E22") + dn(h) + (sc ? " \xB7 " + sc : "");
    };
    const gCmp = (R) => say("\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32", CMP.gate(R, "cars"), "\u0E04\u0E31\u0E19/\u0E27\u0E31\u0E19") + say("\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01", CMP.gate(R, "helmet"), "\u0E23\u0E32\u0E22/\u0E27\u0E31\u0E19"), inM = (m) => g.daily.filter((r) => r.date.slice(0, 7) === m);
    add(GT, "\u0E17\u0E35\u0E48\u0E21\u0E32\u0E41\u0E25\u0E30\u0E02\u0E2D\u0E1A\u0E40\u0E02\u0E15", GATE_SRC + (g.gates ? " \xB7 \u0E1B\u0E23\u0E30\u0E15\u0E39\u0E17\u0E35\u0E48\u0E21\u0E35\u0E0A\u0E48\u0E2D\u0E07\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01: " + g.gates.join(", ") + " (\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E2D\u0E37\u0E48\u0E19\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E43\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48 0)" : "") + (plain ? "" : " \xB7 \u0E04\u0E48\u0E32 0 \u0E04\u0E07\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01 \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E27\u0E48\u0E32\u0E44\u0E21\u0E48\u0E21\u0E35\u0E23\u0E16\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E19\u0E31\u0E1A"), asOf);
    g.monthly.forEach((r) => {
      const rows = inM(r.month);
      if (rows.length) add(GT, mTh(r.month) + part(r.month), gLine(rows) + (wantCmp(r.month) ? gCmp(RM(r.month)) : ""), asOf);
    });
    if (RV) {
      const rows = g.daily.filter((r) => r.date >= RV.from && r.date <= RV.to);
      if (rows.length) add(GT, "\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E39 " + rLabel, gLine(rows) + gCmp(RV), asOf);
    }
    if (/ประตู|gate/i.test(question || "")) g.monthly.map((r) => r.month).slice(-6).forEach((m) => {
      const t = MX.hasGates(inM(m)) ? gateTxt(inM(m), g.gates, plain) : "";
      if (t) add(GT, "\u0E23\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E15\u0E39 " + mTh(m) + part(m), t, asOf);
    });
    if (/ประตู|gate/i.test(question || "") && g.gates) {
      const m = last.date.slice(0, 7), per = [["cars", "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32", "\u0E04\u0E31\u0E19/\u0E27\u0E31\u0E19"], ["helmet", "\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01", "\u0E23\u0E32\u0E22/\u0E27\u0E31\u0E19"]].flatMap(([k, nm, u]) => g.gates.map((x) => {
        const c2 = CMP.gate(RM(m), k, x);
        return c2 && c2.code !== "nodata" && c2.code !== "nogate" && (!plain || c2.state !== "none") ? sentence("\u0E1B\u0E23\u0E30\u0E15\u0E39 " + x + " " + nm, c2, u, plain) : "";
      })).filter(Boolean);
      if (per.length) add(GT, "\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E23\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E15\u0E39 " + mTh(m) + part(m), per.join(" | "), asOf);
    }
    const miss = [], rdG = LI.topics && LI.topics.gate ? String(LI.topics.gate).slice(0, 10) : last.date;
    if (last.date >= curM + "-01" || rdG >= curM + "-02") {
      for (let x = curM + "-01"; x < rdG && x < today; x = addDay(x, 1)) if (!g.daily.some((r) => r.date === x)) miss.push(x);
    }
    if (miss.length && !plain) add(GT, "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E43\u0E19\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E19\u0E35\u0E49", miss.map(dTh).join(", ") + " \u2014 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E41\u0E16\u0E27\u0E43\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48 0", asOf);
    if (plain) add(GT, "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14", "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E36\u0E07 " + dTh(last.date), asOf);
    const PD = MX.pending(g, prevMonth(curM) + "-01", today), WAIT = "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E17\u0E35\u0E48\u0E23\u0E2D\u0E40\u0E08\u0E49\u0E32\u0E02\u0E2D\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19 (\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E01\u0E48\u0E2D\u0E19\u0E16\u0E36\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49)", carsOf = (r) => qty(MX.gateSum([r], "cars"), "\u0E04\u0E31\u0E19"), gz = [...new Set(PD.zero.map((x) => x.gate))];
    if (PD.dup.length && !plain) add(GT, WAIT, "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E0B\u0E49\u0E33: " + PD.dup.map((x) => dTh(x.date) + (x.rows.length ? " \u0E21\u0E35 " + n(x.rows.length) + " \u0E41\u0E16\u0E27 (" + x.rows.map((r) => "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32 " + carsOf(r) + (r.used ? " \u0E43\u0E0A\u0E49\u0E41\u0E16\u0E27\u0E19\u0E35\u0E49" : "")).join(" / ") + ")" : " \u0E21\u0E35\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 1 \u0E41\u0E16\u0E27") + (x.cars.length || x.helmet.length ? "" : " \u0E04\u0E48\u0E32\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19\u0E17\u0E38\u0E01\u0E41\u0E16\u0E27")).join(", ") + " \u2014 \u0E43\u0E0A\u0E49\u0E41\u0E16\u0E27\u0E2B\u0E25\u0E31\u0E07\u0E2A\u0E38\u0E14 \u0E44\u0E21\u0E48\u0E1A\u0E27\u0E01\u0E0B\u0E49\u0E33 \u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E23\u0E27\u0E21\u0E27\u0E31\u0E19\u0E0B\u0E36\u0E48\u0E07\u0E41\u0E16\u0E27\u0E04\u0E48\u0E32\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E19\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E2A\u0E23\u0E38\u0E1B\u0E41\u0E19\u0E27\u0E42\u0E19\u0E49\u0E21", asOf);
    if (gz.length && !plain) add(GT, WAIT, "\u0E04\u0E48\u0E32 0 \u0E17\u0E35\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E27\u0E48\u0E32\u0E44\u0E21\u0E48\u0E21\u0E35\u0E23\u0E16\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E19\u0E31\u0E1A: " + gz.map((x) => "\u0E1B\u0E23\u0E30\u0E15\u0E39 " + x + " " + PD.zero.filter((z) => z.gate === x).map((z) => z.kind + " " + n(z.days.length) + " \u0E27\u0E31\u0E19").join(" ")).join(", ") + " \u2014 \u0E19\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19 0 \u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01", asOf);
    const odd = PD.odd.slice(-6);
    if (odd.length && !plain) add(GT, "\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E23\u0E2D\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A (\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E17\u0E23\u0E32\u0E1A\u0E2A\u0E32\u0E40\u0E2B\u0E15\u0E38 \u0E22\u0E2D\u0E14\u0E23\u0E27\u0E21\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E31\u0E14\u0E2D\u0E2D\u0E01)", odd.map((o) => dTh(o.date) + (o.gate ? " \u0E1B\u0E23\u0E30\u0E15\u0E39 " + o.gate : "") + " \u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E23\u0E16\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19\u0E22\u0E19\u0E15\u0E4C " + (o.m == null ? "\u0E27\u0E48\u0E32\u0E07" : n(o.m) + " \u0E04\u0E31\u0E19") + " \u0E41\u0E15\u0E48\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01 " + n(o.h) + " \u0E23\u0E32\u0E22").join(" \xB7 "), asOf);
    add(GT, "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 " + dTh(today), TL.gate, asOf);
    viewing(GT, "gate", asOf);
  }
  const c = M.cctv;
  if (c && c.monthly && use.has("cctv")) {
    src.cctv = "\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV";
    const cAt = dTh(LI.topics && LI.topics.cctv ? LI.topics.cctv : c.readAt || c.checkedAt || c.updated), kv = (o) => Object.keys(o || {}).filter((k) => o[k]).map((k) => k + " " + n(o[k])).join(", ");
    c.monthly.slice(-12).forEach((r) => add("\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV", mTh(r.month) + part(r.month), n(r.count) + " \u0E04\u0E33\u0E02\u0E2D" + (r.byStatus ? " (" + kv(r.byStatus) + ")" : "") + (wantCmp(r.month) ? say("\u0E04\u0E33\u0E02\u0E2D", CMP.cctv(RM(r.month)), "\u0E04\u0E33\u0E02\u0E2D") : ""), cAt));
    if (TL.cctv) add("\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV", "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 " + dTh(today), TL.cctv, cAt);
    viewing("\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV", "cctv", cAt);
    add("\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV", "\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25", n(c.total) + " \u0E04\u0E33\u0E02\u0E2D" + (c.byStatus ? " \xB7 \u0E2A\u0E16\u0E32\u0E19\u0E30: " + kv(c.byStatus) : "") + (c.footage ? " \xB7 \u0E1C\u0E25\u0E15\u0E23\u0E27\u0E08\u0E20\u0E32\u0E1E: " + kv(c.footage) : "") + (c.updated ? " \xB7 \u0E04\u0E33\u0E02\u0E2D\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 " + dTh(c.updated) : "") + (c.byUnit && (c.byUnit.MLC || c.byUnit.LA || c.byUnit.PMH) ? " \xB7 \u0E21\u0E35\u0E04\u0E33\u0E02\u0E2D\u0E02\u0E2D\u0E07 MLC/LA/PMH" : " \xB7 \u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E1E\u0E37\u0E49\u0E19\u0E17\u0E35\u0E48\u0E2A\u0E48\u0E27\u0E19\u0E01\u0E25\u0E32\u0E07 (\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E04\u0E33\u0E02\u0E2D\u0E02\u0E2D\u0E07 MLC, LA, PMH)"), cAt);
  }
  const aw = X.anywheel;
  if (aw && aw.monthly && use.has("anywheel")) {
    src.anywheel = "\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19 Anywheel";
    const awAt = dTh(LI.topics && LI.topics.anywheel ? LI.topics.anywheel : aw.readAt || aw.checkedAt || aw.updated), km = (v) => n(Math.round(v || 0));
    const awFocus = question != null && picked.length <= 3, awM = aw.monthly.slice(awFocus ? -12 : -3);
    awM.forEach((r) => add("\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19 Anywheel", mTh(r.month), n(r.trips) + " \u0E04\u0E23\u0E31\u0E49\u0E07, " + km(r.km) + " \u0E01\u0E21." + (r.days ? ", " + r.days + (r.daysInMonth && r.days < r.daysInMonth ? "/" + r.daysInMonth : "") + " \u0E27\u0E31\u0E19 (\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 " + n(Math.round(r.trips / r.days)) + "/\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25)" : "") + (r.minutes == null ? "" : ", " + n(Math.round(r.minutes)) + " \u0E19\u0E32\u0E17\u0E35"), awAt));
    [...new Set((awFocus ? aw.monthly : awM).map((r) => r.month.slice(0, 4)))].forEach((y) => {
      const rr = aw.monthly.filter((r) => r.month.slice(0, 4) === y);
      add("\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19 Anywheel", "\u0E1B\u0E35\u0E1B\u0E0F\u0E34\u0E17\u0E34\u0E19 \u0E1E.\u0E28. " + (+y + 543) + " (\u0E40\u0E09\u0E1E\u0E32\u0E30 " + mTh(rr[0].month) + " \u2013 " + mTh(rr[rr.length - 1].month) + ")", "\u0E23\u0E27\u0E21 " + n(sum(rr, (r) => r.trips)) + " \u0E04\u0E23\u0E31\u0E49\u0E07, \u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07 " + km(sum(rr, (r) => r.km)) + " \u0E01\u0E21.", awAt);
    });
    add("\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19 Anywheel", "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E43\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07", aw.lastDate ? dTh(aw.lastDate) + " \xB7 \u0E40\u0E14\u0E37\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E21\u0E35\u0E41\u0E16\u0E27 = \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \xB7 \u0E40\u0E14\u0E37\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E19\u0E32\u0E17\u0E35 = \u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E40\u0E27\u0E25\u0E32\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19" : "\u0E40\u0E14\u0E37\u0E2D\u0E19 " + mTh(aw.lastMonth || aw.monthly[aw.monthly.length - 1].month), awAt);
  }
  const tr = X.tram;
  if (tr && tr.monthly && use.has("tram")) {
    src.tram = "\u0E23\u0E16\u0E23\u0E32\u0E07\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E1E\u0E34\u0E40\u0E28\u0E29";
    tr.monthly.forEach((r) => add("\u0E23\u0E16\u0E23\u0E32\u0E07\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E1E\u0E34\u0E40\u0E28\u0E29", mTh(r.month), n(r.jobs) + " \u0E07\u0E32\u0E19, " + n(r.rounds) + " \u0E23\u0E2D\u0E1A, " + n(r.km) + " \u0E01\u0E21., \u0E23\u0E16\u0E17\u0E35\u0E48\u0E43\u0E2B\u0E49\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23 " + n(r.trams) + " \u0E04\u0E31\u0E19-\u0E04\u0E23\u0E31\u0E49\u0E07, " + n(r.minutes) + " \u0E19\u0E32\u0E17\u0E35 \u2014 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E08\u0E33\u0E19\u0E27\u0E19\u0E1C\u0E39\u0E49\u0E42\u0E14\u0E22\u0E2A\u0E32\u0E23", dTh(tr.updated)));
  }
  const sat = M.guardSatisfaction;
  if (sat && sat.central && use.has("guard")) {
    src.guard = "\u0E41\u0E1A\u0E1A\u0E1B\u0E23\u0E30\u0E40\u0E21\u0E34\u0E19\u0E04\u0E27\u0E32\u0E21\u0E1E\u0E36\u0E07\u0E1E\u0E2D\u0E43\u0E08 \u0E23\u0E1B\u0E20.";
    sat.central.monthly.forEach((r) => add("\u0E04\u0E27\u0E32\u0E21\u0E1E\u0E36\u0E07\u0E1E\u0E2D\u0E43\u0E08 \u0E23\u0E1B\u0E20.\u0E2A\u0E48\u0E27\u0E19\u0E01\u0E25\u0E32\u0E07", mTh(r.month), "\u0E04\u0E30\u0E41\u0E19\u0E19\u0E23\u0E27\u0E21 " + n(r.overall) + " \u0E08\u0E32\u0E01 5 \xB7 \u0E1C\u0E39\u0E49\u0E15\u0E2D\u0E1A " + n(r.responses) + " \u0E04\u0E19", dTh(sat.central.updated)));
    sat.unit.monthly.forEach((r) => add("\u0E04\u0E27\u0E32\u0E21\u0E1E\u0E36\u0E07\u0E1E\u0E2D\u0E43\u0E08 \u0E23\u0E1B\u0E20.\u0E2A\u0E48\u0E27\u0E19\u0E07\u0E32\u0E19", mTh(r.month), "\u0E04\u0E30\u0E41\u0E19\u0E19\u0E23\u0E27\u0E21 " + n(r.overall) + " \u0E08\u0E32\u0E01 5 \xB7 \u0E1C\u0E39\u0E49\u0E15\u0E2D\u0E1A " + n(r.respondents) + " \u0E04\u0E19", dTh(sat.unit.updated)));
  }
  const vr = M.vehicleRegistration;
  if (vr && vr.rows && use.has("vehicle")) {
    src.vehicle = "\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30";
    const SM = "\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32 \u2013 \u0E23\u0E16\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19\u0E22\u0E19\u0E15\u0E4C", sm = vr.studentMoto, ks = Object.keys(vr.rows), have = ks.filter((k) => vr.rows[k] != null);
    const snapKs = ks.filter((k) => k !== SM || !sm);
    add("\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30 (\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E1C\u0E25\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07)", "\u0E22\u0E2D\u0E14\u0E08\u0E32\u0E01\u0E41\u0E16\u0E27\u0E2A\u0E38\u0E14\u0E17\u0E49\u0E32\u0E22\u0E02\u0E2D\u0E07 Sheet (1 \u0E41\u0E16\u0E27 = 1 \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E15\u0E31\u0E14\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E0B\u0E49\u0E33/\u0E22\u0E01\u0E40\u0E25\u0E34\u0E01)", snapKs.map((k) => k + " " + (vr.rows[k] == null ? "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19" + (k === SM && vr.studentMotoErr ? " \u2014 \u0E2D\u0E48\u0E32\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08: " + why(vr.studentMotoErr) : "") : n(vr.rows[k]) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23")).join(", "), dTh(vr.updated));
    if (sm) {
      add("\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30 " + SM + " (\u0E2D\u0E48\u0E32\u0E19\u0E08\u0E32\u0E01\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07)", dTh(sm.range.from) + " \u2013 " + dTh(sm.range.to), "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19 " + n(sm.registrations) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 (1 RefCode = 1 \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 \xB7 RefCode \u0E0B\u0E49\u0E33 " + n(sm.duplicateRefs) + " \u0E41\u0E16\u0E27\u0E19\u0E31\u0E1A\u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27 \xB7 \u0E41\u0E16\u0E27\u0E44\u0E21\u0E48\u0E21\u0E35 RefCode " + n(sm.rowsWithoutRef) + " \u0E41\u0E16\u0E27\u0E44\u0E21\u0E48\u0E19\u0E31\u0E1A) \xB7 \u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01 " + n(sm.vehiclesDeclared) + " \u0E04\u0E31\u0E19 (\u0E44\u0E21\u0E48\u0E01\u0E23\u0E2D\u0E01 " + n(sm.rowsNoCount) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23) \xB7 \u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E23\u0E16\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01 " + n(sm.platesFilled) + " \u0E0A\u0E48\u0E2D\u0E07 (\u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19 " + n(sm.rowsCountMismatch) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23)", dTh(sm.checkedAt));
      add("\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30 " + SM + " (\u0E2D\u0E48\u0E32\u0E19\u0E08\u0E32\u0E01\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07)", "\u0E41\u0E22\u0E01\u0E15\u0E32\u0E21\u0E2B\u0E21\u0E27\u0E14 (\u0E2B\u0E19\u0E48\u0E27\u0E22: \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19)", "\u0E27\u0E34\u0E17\u0E22\u0E32\u0E40\u0E02\u0E15: " + topObj(sm.byCampus, 8, "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23") + " \xB7 \u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E22\u0E19\u0E15\u0E4C: " + topObj(sm.byEngine, 8, "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23") + " \xB7 \u0E04\u0E13\u0E30/\u0E2A\u0E48\u0E27\u0E19\u0E07\u0E32\u0E19 (\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A\u0E41\u0E23\u0E01): " + topObj(sm.byFaculty, 6, "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23"), dTh(sm.checkedAt));
    }
    const tot = have.reduce((a, k) => a + vr.rows[k], 0);
    add("\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30", "\u0E22\u0E2D\u0E14\u0E23\u0E27\u0E21 (\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E1A\u0E2B\u0E19\u0E49\u0E32\u0E40\u0E27\u0E47\u0E1A)", "\u0E23\u0E27\u0E21 " + n(tot) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 \u0E08\u0E32\u0E01 " + have.length + " \u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 (" + have.join(", ") + ")" + (have.length < ks.length ? " \u2014 \u0E44\u0E21\u0E48\u0E23\u0E27\u0E21 " + ks.filter((k) => vr.rows[k] == null).join(", ") + " \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19" : "") + (sm ? " \xB7 \u0E2B\u0E21\u0E32\u0E22\u0E40\u0E2B\u0E15\u0E38: \u0E22\u0E2D\u0E14\u0E23\u0E27\u0E21\u0E19\u0E35\u0E49\u0E2D\u0E48\u0E32\u0E19\u0E08\u0E32\u0E01\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E40\u0E09\u0E1E\u0E32\u0E30 " + SM + " (\u0E19\u0E31\u0E1A\u0E15\u0E32\u0E21 RefCode) \u0E2A\u0E48\u0E27\u0E19\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E2D\u0E37\u0E48\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E22\u0E2D\u0E14\u0E08\u0E32\u0E01\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B \u0E13 " + dTh(vr.updated) + " \u0E19\u0E31\u0E1A\u0E15\u0E32\u0E21\u0E41\u0E16\u0E27 \u0E08\u0E36\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E32\u0E23\u0E23\u0E27\u0E21\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E15\u0E48\u0E32\u0E07\u0E40\u0E27\u0E25\u0E32/\u0E15\u0E48\u0E32\u0E07\u0E19\u0E34\u0E22\u0E32\u0E21 \u0E2B\u0E49\u0E32\u0E21\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E22\u0E2D\u0E14\u0E23\u0E27\u0E21\u0E19\u0E35\u0E49\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \u0E13 \u0E40\u0E27\u0E25\u0E32\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19" : ""), sm ? dTh(sm.checkedAt) + " (\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07) / " + dTh(vr.updated) + " (\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B)" : dTh(vr.updated));
  }
  const oc = X.opsCheck;
  if (oc && use.has("ops")) {
    src.ops = "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E07\u0E32\u0E19\u0E08\u0E23\u0E32\u0E08\u0E23\u0E2D\u0E2D\u0E19\u0E44\u0E25\u0E19\u0E4C";
    add("\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E02\u0E2D\u0E07\u0E07\u0E32\u0E19\u0E08\u0E23\u0E32\u0E08\u0E23", "\u0E22\u0E2D\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14", "\u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14\u0E23\u0E16 " + n(oc.parkingLots) + " \u0E25\u0E32\u0E19, \u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30\u0E02\u0E2D\u0E07\u0E07\u0E32\u0E19 " + n(oc.vehicles.total) + " \u0E04\u0E31\u0E19, \u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C\u0E14\u0E31\u0E1A\u0E40\u0E1E\u0E25\u0E34\u0E07 " + n(oc.fireEquipment.total) + " \u0E0A\u0E34\u0E49\u0E19 (\u0E44\u0E21\u0E48\u0E23\u0E27\u0E21 AED)", dTh(oc.checkedAt));
  }
  const rt = X.ruenthaiSurvey;
  if (rt && rt.total != null && use.has("ruenthai")) {
    src.ruenthai = "\u0E41\u0E1A\u0E1A\u0E2A\u0E33\u0E23\u0E27\u0E08\u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14\u0E23\u0E16\u0E40\u0E23\u0E37\u0E2D\u0E19\u0E44\u0E17\u0E22";
    const R = rt.live;
    if (R) {
      add("\u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14\u0E23\u0E16\u0E40\u0E23\u0E37\u0E2D\u0E19\u0E44\u0E17\u0E22 (\u0E2D\u0E48\u0E32\u0E19\u0E08\u0E32\u0E01\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07)", dTh(R.range.from) + " \u2013 " + dTh(R.range.to), "\u0E41\u0E1A\u0E1A\u0E2A\u0E33\u0E23\u0E27\u0E08\u0E17\u0E35\u0E48\u0E2A\u0E48\u0E07 " + n(R.surveys) + " \u0E09\u0E1A\u0E31\u0E1A (1 Ref_Code = 1 \u0E09\u0E1A\u0E31\u0E1A \xB7 Ref_Code \u0E0B\u0E49\u0E33 " + n(R.duplicateRefs) + " \u0E41\u0E16\u0E27\u0E19\u0E31\u0E1A\u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27) \xB7 \u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01 (Car_Count) \u0E23\u0E27\u0E21 " + n(R.carsDeclared) + " \u0E04\u0E31\u0E19 \u2014 \u0E40\u0E1B\u0E47\u0E19\u0E04\u0E19\u0E25\u0E30\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E01\u0E31\u0E1A\u0E08\u0E33\u0E19\u0E27\u0E19\u0E41\u0E1A\u0E1A\u0E2A\u0E33\u0E23\u0E27\u0E08 \xB7 \u0E0A\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E23\u0E16\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01 " + n(R.carTypesFilled) + " \u0E0A\u0E48\u0E2D\u0E07, \u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01 " + n(R.platesFilled) + " \u0E0A\u0E48\u0E2D\u0E07 (Car_Count \u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01 " + n(R.rowsCarMismatch) + " \u0E09\u0E1A\u0E31\u0E1A) \xB7 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E08\u0E33\u0E19\u0E27\u0E19\u0E1C\u0E39\u0E49\u0E21\u0E35\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E15\u0E2D\u0E1A \u0E08\u0E36\u0E07\u0E04\u0E34\u0E14\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E15\u0E2D\u0E1A\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 \u0E41\u0E25\u0E30\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E22\u0E2D\u0E14\u0E2D\u0E19\u0E38\u0E21\u0E31\u0E15\u0E34", dTh(R.checkedAt));
      add("\u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14\u0E23\u0E16\u0E40\u0E23\u0E37\u0E2D\u0E19\u0E44\u0E17\u0E22 (\u0E2D\u0E48\u0E32\u0E19\u0E08\u0E32\u0E01\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07)", "\u0E41\u0E22\u0E01\u0E15\u0E32\u0E21\u0E2B\u0E21\u0E27\u0E14 (\u0E2B\u0E19\u0E48\u0E27\u0E22: \u0E41\u0E1A\u0E1A\u0E2A\u0E33\u0E23\u0E27\u0E08 \u0E22\u0E01\u0E40\u0E27\u0E49\u0E19\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E23\u0E16\u0E40\u0E1B\u0E47\u0E19\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01)", "\u0E01\u0E25\u0E38\u0E48\u0E21: " + topObj(R.byGroup, 8, "\u0E09\u0E1A\u0E31\u0E1A") + " \xB7 \u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49: " + topObj(R.bySubType, 8, "\u0E09\u0E1A\u0E31\u0E1A") + " \xB7 \u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E23\u0E16 (\u0E19\u0E31\u0E1A\u0E0A\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E23\u0E16\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01): " + topObj(R.byCarType, 8, "\u0E0A\u0E48\u0E2D\u0E07") + " \xB7 \u0E2A\u0E16\u0E32\u0E19\u0E30\u0E01\u0E25\u0E49\u0E2D\u0E07 LPR (\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E15\u0E48\u0E2D\u0E41\u0E1A\u0E1A\u0E2A\u0E33\u0E23\u0E27\u0E08 \u0E08\u0E36\u0E07\u0E19\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E09\u0E1A\u0E31\u0E1A \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E04\u0E31\u0E19): " + topObj(R.byLpr, 8, "\u0E09\u0E1A\u0E31\u0E1A") + " \xB7 \u0E04\u0E13\u0E30/\u0E2A\u0E48\u0E27\u0E19\u0E07\u0E32\u0E19 (\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A\u0E41\u0E23\u0E01): " + topObj(R.byFaculty, 6, "\u0E09\u0E1A\u0E31\u0E1A"), dTh(R.checkedAt));
    } else add("\u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14\u0E23\u0E16\u0E40\u0E23\u0E37\u0E2D\u0E19\u0E44\u0E17\u0E22 (\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E1C\u0E25\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07" + (rt.liveErr ? " \u2014 \u0E2D\u0E48\u0E32\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08: " + why(rt.liveErr) : "") + ")", dTh(rt.from) + " \u2013 " + dTh(rt.to), "\u0E41\u0E1A\u0E1A\u0E2A\u0E33\u0E23\u0E27\u0E08\u0E17\u0E35\u0E48\u0E2A\u0E48\u0E07\u0E40\u0E02\u0E49\u0E32\u0E21\u0E32 " + n(rt.total) + " \u0E09\u0E1A\u0E31\u0E1A \u2014 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16\u0E41\u0E25\u0E30\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E22\u0E2D\u0E14\u0E2D\u0E19\u0E38\u0E21\u0E31\u0E15\u0E34 \xB7 \u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B\u0E44\u0E21\u0E48\u0E21\u0E35\u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16\u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E32\u0E23\u0E41\u0E22\u0E01\u0E01\u0E25\u0E38\u0E48\u0E21", dTh(rt.checkedAt));
  }
  [["cctv", c && c.monthly, "\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV", c && (LI.topics && LI.topics.cctv || c.readAt || c.checkedAt || c.updated), c && c.readAt && !c.snapshot], ["anywheel", aw && aw.monthly, "\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19 Anywheel", aw && (LI.topics && LI.topics.anywheel || aw.readAt || aw.checkedAt), aw && !aw.snapshot], ["tram", tr && tr.monthly, "\u0E23\u0E16\u0E23\u0E32\u0E07\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E1E\u0E34\u0E40\u0E28\u0E29", tr && tr.updated]].forEach((x) => {
    if (!use.has(x[0]) || !x[1] || !x[1].length || x[1].some((r) => r.month === curM)) return;
    add(x[2], "\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E19\u0E35\u0E49 " + mTh(curM), "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E19\u0E35\u0E49" + (x[4] ? "\u0E43\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07" : "\u0E43\u0E19\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B") + " \u2014 \u0E40\u0E14\u0E37\u0E2D\u0E19\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E17\u0E35\u0E48\u0E21\u0E35\u0E04\u0E37\u0E2D " + mTh(x[1][x[1].length - 1].month), dTh(x[3]));
  });
  const asked = question == null ? [] : rangesOfQuestion(question, nowMs).filter((r) => r.from <= today && !(r.from.slice(0, 7) === r.to.slice(0, 7) && r.from.slice(8) === "01" && (r.to === lastDay(r.to.slice(0, 7)) || r.to === today)) && !(r.from === today && r.to === today)).slice(0, 3), AN = { incidents: "\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E41\u0E25\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", lostfound: "Lost & Found", gate: "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E21\u0E2B\u0E32\u0E27\u0E34\u0E17\u0E22\u0E32\u0E25\u0E31\u0E22\u0E41\u0E25\u0E30\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22", cctv: "\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV", anywheel: "\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19 Anywheel" };
  asked.forEach((r) => {
    const o = askedLines(stats, extra, LI, today, r);
    Object.keys(AN).forEach((k) => {
      if (o[k] && use.has(k)) add(AN[k], "\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E16\u0E32\u0E21 " + r.label, o[k], "");
    });
  });
  if (asked.length) L.push("\u0E16\u0E49\u0E32\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E21\u0E35\u0E1A\u0E23\u0E23\u0E17\u0E31\u0E14 \u201C\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E16\u0E32\u0E21\u201D \u0E43\u0E2B\u0E49\u0E43\u0E0A\u0E49\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E08\u0E32\u0E01\u0E1A\u0E23\u0E23\u0E17\u0E31\u0E14\u0E19\u0E31\u0E49\u0E19\u0E15\u0E2D\u0E1A\u0E0A\u0E48\u0E27\u0E07\u0E14\u0E31\u0E07\u0E01\u0E25\u0E48\u0E32\u0E27 \u0E41\u0E25\u0E30\u0E40\u0E02\u0E35\u0E22\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E38");
  const others = Object.keys(TOPICS).filter((k) => !use.has(k));
  if (others.length) L.push("\u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E2D\u0E37\u0E48\u0E19\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 (\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E41\u0E19\u0E1A\u0E21\u0E32\u0E43\u0E19\u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49 \u2014 \u0E16\u0E49\u0E32\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E16\u0E32\u0E21\u0E16\u0E36\u0E07 \u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E16\u0E32\u0E21\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E19\u0E31\u0E49\u0E19\u0E42\u0E14\u0E22\u0E15\u0E23\u0E07\u0E44\u0E14\u0E49): " + others.map((k) => ({ incidents: "\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C/\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", lostfound: "Lost & Found", gate: "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E41\u0E25\u0E30\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22", cctv: "\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV", anywheel: "\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19 Anywheel", tram: "\u0E23\u0E16\u0E23\u0E32\u0E07", guard: "\u0E04\u0E27\u0E32\u0E21\u0E1E\u0E36\u0E07\u0E1E\u0E2D\u0E43\u0E08 \u0E23\u0E1B\u0E20.", vehicle: "\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30", ops: "\u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14/\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30\u0E02\u0E2D\u0E07\u0E07\u0E32\u0E19/\u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C\u0E14\u0E31\u0E1A\u0E40\u0E1E\u0E25\u0E34\u0E07", ruenthai: "\u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14\u0E40\u0E23\u0E37\u0E2D\u0E19\u0E44\u0E17\u0E22" })[k]).join(", "));
  L.push("\u0E40\u0E21\u0E19\u0E39\u0E43\u0E19\u0E40\u0E27\u0E47\u0E1A\u0E19\u0E35\u0E49\u0E17\u0E35\u0E48\u0E41\u0E19\u0E30\u0E19\u0E33\u0E44\u0E14\u0E49 (\u0E40\u0E02\u0E35\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19 #\u0E23\u0E2B\u0E31\u0E2A \u0E40\u0E0A\u0E48\u0E19 #traffic \u0E2B\u0E19\u0E49\u0E32\u0E40\u0E27\u0E47\u0E1A\u0E08\u0E30\u0E17\u0E33\u0E40\u0E1B\u0E47\u0E19\u0E25\u0E34\u0E07\u0E01\u0E4C\u0E43\u0E2B\u0E49): " + NAV_HINTS.map((h) => h[0] + " #" + h[1]).join(" \xB7 "));
  const trend = use.has("gate") && g && g.daily && g.monthly ? gateTrends(CMP, RM, g, RV) : null;
  return { text: L.join("\n"), trend, gateNote: trend ? gateNote(CMP, RM, g, question || "", { plain, prev: prevMonth(curM), m: span === 1 ? from : "", R: RV, label: rLabel, day: ctx && ctx.period === "today", today: TL.gate, todayTh: dTh(today), view: DL.gate, viewTh: DR && DR.label }) : "", sources: Object.keys(src).map((k) => src[k]), topics: Object.keys(src), live: Object.keys(src).filter((k) => LI.topics && LI.topics[k]), snapshot: Object.keys(src).filter((k) => !(LI.topics && LI.topics[k])).map((k) => src[k]).concat(src.vehicle && LI.topics && LI.topics.vehicle ? ["\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30 (\u0E1A\u0E38\u0E04\u0E25\u0E32\u0E01\u0E23 \u0E41\u0E25\u0E30\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32\u2013\u0E23\u0E16\u0E22\u0E19\u0E15\u0E4C)"] : []), asOf: asOfSeen.length ? asOfSeen.slice(0, 4).join(" \xB7 ") : dTh(String(X.generatedAt || stats && stats.generatedAt || "").slice(0, 16).replace("T", " ")) };
}
function gateTrends(CMP, RM, g, RV) {
  const out = [], put = (kind, gates, c) => {
    if (c && c.state !== "none" && c.diff) out.push({ kind, gates, dir: Math.sign(c.diff) });
  };
  for (const kind of ["cars", "helmet"]) {
    for (const R of g.monthly.map((r) => RM(r.month)).concat(RV || [])) {
      const c = CMP.gate(R, kind);
      put(kind, null, c);
      if (c && c.sub) put(kind, c.sub.gates, c.sub.cmp);
    }
    for (const x of g.gates || []) put(kind, [x], CMP.gate(RM(g.daily[g.daily.length - 1].date.slice(0, 7)), kind, x));
  }
  return out;
}
function gateNote(CMP, RM, g, q, V) {
  const has = g.monthly.map((r) => r.month), s = q.replace(/\s+/g, ""), nm = has.filter((x) => [TH, THF].some((L) => s.includes(L[+x.slice(5, 7) - 1]))).pop(), pv = /(?<!เทียบ|กับ|กว่า|จาก)เดือน(?:ก่อน|ที่แล้ว|ที่ผ่านมา)/.test(s) ? V.prev : "", cur = /เดือนนี้/.test(s);
  const noCmp = "\n\u2022 \u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A";
  if (V.today && !nm && !pv && !cur && (V.day || /วันนี้/.test(s))) return "\u2022 \u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 " + V.todayTh + ": " + V.today + (V.plain ? noCmp : "\n\u2022 \u0E22\u0E2D\u0E14\u0E02\u0E2D\u0E07\u0E27\u0E31\u0E19\u0E40\u0E14\u0E35\u0E22\u0E27\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E49\u0E2A\u0E23\u0E38\u0E1B\u0E41\u0E19\u0E27\u0E42\u0E19\u0E49\u0E21") + "\n\u0E14\u0E39\u0E23\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E44\u0E14\u0E49\u0E17\u0E35\u0E48 #gate";
  if (V.view && !nm && !pv && !cur) return "\u2022 " + V.viewTh + ": " + V.view + (V.plain ? noCmp : "\n\u2022 \u0E22\u0E2D\u0E14\u0E02\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E40\u0E1B\u0E34\u0E14\u0E14\u0E39\u0E19\u0E35\u0E49\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E49\u0E2A\u0E23\u0E38\u0E1B\u0E41\u0E19\u0E27\u0E42\u0E19\u0E49\u0E21") + "\n\u0E14\u0E39\u0E23\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E44\u0E14\u0E49\u0E17\u0E35\u0E48 #gate";
  const pick2 = [nm, pv, cur ? "" : V.m].filter((x) => x && has.includes(x))[0], many = !pick2 && !cur && V.R, m = pick2 || g.daily[g.daily.length - 1].date.slice(0, 7), R = many || RM(m), nmR = many ? V.label : mTh(m);
  const rows = g.daily.filter((r) => r.date >= R.from && r.date <= R.to), only = /หมวก/.test(q) === /รถเข้า|รถยนต์|จักรยานยนต์|จยย/.test(q) ? "" : /หมวก/.test(q) ? "helmet" : "cars", out = [];
  const names = [...new Set(gatesIn(q.replace(/ประตู\s*ที่\s*/g, "\u0E1B\u0E23\u0E30\u0E15\u0E39 ")))], by = MX.hasGates(rows), asked = by ? names.filter((x) => g.gates.includes(x)) : [];
  for (const [k, nm2, u] of [["cars", "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32", "\u0E04\u0E31\u0E19"], ["helmet", "\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01", "\u0E23\u0E32\u0E22"]]) {
    if (only && only !== k) continue;
    const line = (who, L, c) => {
      const S = MX.gateSum(L, k);
      out.push("\u2022 " + nm2 + who + " " + nmR + (S.days ? " \u0E23\u0E27\u0E21 " + (who && k === "cars" ? carQ(L, " ") : n(S.total) + " " + u) + " \u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 " + avgQ(S, u) + " \u0E08\u0E32\u0E01 " + n(S.days) + " \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25" : V.plain ? " \u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01" : " \u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01 (\u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07\u0E43\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48 0)") + (V.plain ? c && c.state !== "none" ? " \u2014 " + sentence("", c, u + "/\u0E27\u0E31\u0E19", true).trim() : " \u2014 \u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A" : c && c.code !== "nodata" ? " \u2014 " + MX.cmpSentence("", c, u + "/\u0E27\u0E31\u0E19").trim() : ""));
    };
    if (!by || !names.length) line("", rows, CMP.gate(R, k));
    else asked.forEach((x) => line(" \u0E1B\u0E23\u0E30\u0E15\u0E39 " + x, MX.gateOnly(rows, g.gates, x), CMP.gate(R, k, x)));
  }
  if (names.length && !by) out.push("\u2022 \u0E1C\u0E25\u0E17\u0E35\u0E48\u0E21\u0E35\u0E15\u0E2D\u0E19\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E41\u0E22\u0E01\u0E23\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E15\u0E39");
  if (by) names.filter((x) => !g.gates.includes(x)).forEach((x) => out.push("\u2022 \u0E1B\u0E23\u0E30\u0E15\u0E39 " + x + " \u0E44\u0E21\u0E48\u0E21\u0E35\u0E0A\u0E48\u0E2D\u0E07\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E43\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 (\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48 0)"));
  return out.join("\n") + "\n\u0E14\u0E39\u0E23\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E44\u0E14\u0E49\u0E17\u0E35\u0E48 #gate";
}
var THAN = "\\s*(?:\u0E43\u0E19|\u0E02\u0E2D\u0E07)?\\s*(?:\u0E40\u0E14\u0E37\u0E2D\u0E19|\u0E0A\u0E48\u0E27\u0E07|\u0E1B\u0E35|" + TH.map((m) => m.replace(/\./g, "\\.")).join("|") + "|" + THF.join("|") + ")";
var UP_RX = new RegExp("\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19|\u0E2A\u0E39\u0E07\u0E02\u0E36\u0E49\u0E19|\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19|(?:\u0E21\u0E32\u0E01|\u0E2A\u0E39\u0E07)\u0E01\u0E27\u0E48\u0E32" + THAN);
var DOWN_RX = new RegExp("\u0E25\u0E14\u0E25\u0E07|\u0E15\u0E48\u0E33\u0E25\u0E07|\u0E19\u0E49\u0E2D\u0E22\u0E25\u0E07|(?:\u0E19\u0E49\u0E2D\u0E22|\u0E15\u0E48\u0E33)\u0E01\u0E27\u0E48\u0E32" + THAN);
var HEDGE_RX = /ไม่มีผลเปรียบเทียบ|ยังไม่สรุป|ยังสรุป[^\n]{0,24}ไม่ได้|สรุปไม่ได้|เทียบ[^\n]{0,16}ไม่ได้|ยังไม่พอให้สรุป/;
var gatesIn = (s) => [...s.matchAll(/ประตู\s*((?:\d+(?:\s*(?:,|และ|กับ|\/)\s*(?:ประตู\s*)?(?=\d))?)+)/g)].flatMap((m) => m[1].match(/\d+/g));
function trendOk(reply, facts, shownTopics) {
  if (!facts || !facts.trend || !shownTopics.includes("gate")) return true;
  return String(reply).split(/[\n•|]|(?<=[!?]|(?<!\.[ก-ฮ])\.)\s|\s·\s/).every((s) => {
    const up = UP_RX.test(s), down = DOWN_RX.test(s);
    if (!(up || down) || HEDGE_RX.test(s) || !/รถเข้า|รถยนต์|จักรยานยนต์|จยย|คัน|หมวก|ประตู/.test(s)) return true;
    const kind = /หมวก|ราย/.test(s) ? "helmet" : "cars", G = [...new Set(gatesIn(s))].sort(), dir = up && down ? 0 : up ? 1 : -1, has = (list) => facts.trend.some((t) => t.kind === kind && t.dir === dir && String(t.gates || "") === String(list || ""));
    return has(G) || G.length > 1 && G.every((x) => has([x]));
  });
}
function directionOk(reply, factsText) {
  const pairs = (t) => {
    const o = { "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19": /* @__PURE__ */ new Set(), "\u0E25\u0E14\u0E25\u0E07": /* @__PURE__ */ new Set() };
    for (const m of String(t).matchAll(/(เพิ่มขึ้น|ลดลง)([^\n·|]{0,40})/g)) for (const x of m[2].match(/\d[\d,]*(?:\.\d+)?/g) || []) o[m[1]].add(x.replace(/,/g, ""));
    return o;
  }, R = pairs(reply), F = pairs(factsText);
  return [["\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19", "\u0E25\u0E14\u0E25\u0E07"], ["\u0E25\u0E14\u0E25\u0E07", "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19"]].every(([a, b]) => [...R[a]].every((x) => F[a].has(x) || !F[b].has(x)));
}
var MONTH_RX = "(?:" + TH.map((m) => m.replace(/\./g, "\\.")).join("|") + "|" + THF.join("|") + ")";
function numbersOk(reply, factsText, question) {
  const norm = (s) => (String(s).match(/\d[\d,]*(?:\.\d+)?/g) || []).map((x) => x.replace(/,/g, "").replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, ""));
  const allowed = new Set(norm(factsText).concat(norm(question)));
  const near = norm(factsText).filter((x) => x.indexOf(".") > 0).map((x) => String(Math.round(+x)));
  near.forEach((x) => allowed.add(x));
  let body = String(reply).replace(/^\s*\d{1,2}[.)]\s/gm, "").replace(new RegExp("(?:\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\\s*)?\\b\\d{1,2}\\s*(?:-|\u2013|\u0E16\u0E36\u0E07)?\\s*(?:\\d{1,2}\\s*)?" + MONTH_RX, "g"), " ").replace(/วันที่\s*\d{1,2}\b/g, " ").replace(/\b\d{1,2}[:.]\d{2}\s*น\./g, " ").replace(/\b\d{1,2}[:.]\d{2}(?::\d{2})?\b/g, " ").replace(/\b(?:256\d|257\d|201[7-9]|202\d|203[0-2])\b/g, " ").replace(/#[a-z0-9-]+/g, " ");
  return norm(body).every((x) => allowed.has(x));
}
var TOPIC_PARTS = { cctv: ["cctv"], incidents: ["incidents"], lostfound: ["lostfound", "lostfoundYear"], gate: ["gate"], vehicle: ["studentMoto"], ruenthai: ["ruenthai"], anywheel: ["anywheel"] };
function partsFor(topics) {
  const s = /* @__PURE__ */ new Set();
  topics.forEach((t) => (TOPIC_PARTS[t] || []).forEach((p) => s.add(p)));
  return [...s];
}
function topicsForChat(q, recentUser) {
  const t = topicsOf(String(q || "") + " " + String(recentUser || ""));
  return t.length ? t : CORE.slice();
}
var GREET_RX = /^(?:สวัสดี|หวัดดี|ดีครับ|ดีค่ะ|ดีจ้า|ดีคับ|hello|hi\b|hey\b|ขอบคุณ|ขอบใจ|thank|thx|โอเค|ok\b|ได้เลย|เยี่ยม)/i;
var HELP_RX = /(?:ทำอะไรได้|ช่วยอะไรได้|ถามอะไรได้|มีอะไรให้ถาม|มีเมนูอะไร|ใช้งานยังไง|ใช้ยังไง|วิธีใช้|เริ่มยังไง|help)/i;
function cannedKind(q) {
  const t = String(q || "").trim();
  if (!t || t.length > 80 || /\d/.test(t) || topicsOf(t).length) return "";
  return HELP_RX.test(t) ? "help" : GREET_RX.test(t) ? /ขอบ|thank|thx/i.test(t) ? "thanks" : "greet" : "";
}
function cannedReply(kind) {
  const what = "\u0E16\u0E32\u0E21\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E44\u0E14\u0E49 \u0E40\u0E0A\u0E48\u0E19 \u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C/\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38, Lost & Found, \u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E41\u0E25\u0E30\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22, \u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30, \u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14\u0E40\u0E23\u0E37\u0E2D\u0E19\u0E44\u0E17\u0E22, \u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07, \u0E23\u0E16\u0E23\u0E32\u0E07\u0E41\u0E25\u0E30 Anywheel \u2014 \u0E23\u0E30\u0E1A\u0E38\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E44\u0E14\u0E49 \u0E40\u0E0A\u0E48\u0E19 \u201C\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19\u201D \u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E14 \u201C\u0E2A\u0E23\u0E38\u0E1B\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E39\u201D";
  if (kind === "thanks") return "\u0E22\u0E34\u0E19\u0E14\u0E35\u0E04\u0E23\u0E31\u0E1A \u0E16\u0E49\u0E32\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E14\u0E39\u0E15\u0E48\u0E2D \u0E16\u0E32\u0E21\u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E43\u0E2B\u0E21\u0E48\u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E14\u0E1B\u0E38\u0E48\u0E21\u0E14\u0E49\u0E32\u0E19\u0E25\u0E48\u0E32\u0E07\u0E44\u0E14\u0E49\u0E40\u0E25\u0E22";
  if (kind === "help") return "\u0E1C\u0E21\u0E0A\u0E48\u0E27\u0E22\u0E2A\u0E23\u0E38\u0E1B\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E08\u0E32\u0E01\u0E23\u0E30\u0E1A\u0E1A\u0E07\u0E32\u0E19\u0E08\u0E23\u0E32\u0E08\u0E23\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22 \u0E41\u0E25\u0E30\u0E1E\u0E32\u0E44\u0E1B\u0E2B\u0E19\u0E49\u0E32\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14\u0E44\u0E14\u0E49\u0E04\u0E23\u0E31\u0E1A \xB7 " + what;
  return "\u0E2A\u0E27\u0E31\u0E2A\u0E14\u0E35\u0E04\u0E23\u0E31\u0E1A " + what;
}
var ACTION_ROUTES = {
  incidents: [["traffic", "\u0E14\u0E39\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C"], ["accident-map", "\u0E41\u0E1C\u0E19\u0E17\u0E35\u0E48\u0E08\u0E38\u0E14\u0E40\u0E01\u0E34\u0E14\u0E40\u0E2B\u0E15\u0E38"]],
  lostfound: [["lostfound", "\u0E14\u0E39 Lost & Found"]],
  gate: [["gate", "\u0E14\u0E39\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E41\u0E25\u0E30\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22"]],
  cctv: [["cctv", "\u0E14\u0E39\u0E04\u0E33\u0E02\u0E2D\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E27\u0E07\u0E08\u0E23\u0E1B\u0E34\u0E14"]],
  anywheel: [["tram", "\u0E14\u0E39\u0E23\u0E16\u0E23\u0E32\u0E07\u0E41\u0E25\u0E30 Anywheel"]],
  tram: [["tram", "\u0E14\u0E39\u0E23\u0E16\u0E23\u0E32\u0E07\u0E41\u0E25\u0E30 Anywheel"]],
  guard: [["report-guard", "\u0E14\u0E39\u0E1C\u0E25\u0E1B\u0E23\u0E30\u0E40\u0E21\u0E34\u0E19 \u0E23\u0E1B\u0E20."]],
  vehicle: [["vehicle", "\u0E14\u0E39\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30"]],
  ops: [["safety", "\u0E14\u0E39\u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C\u0E14\u0E31\u0E1A\u0E40\u0E1E\u0E25\u0E34\u0E07"], ["vehicle-fleet", "\u0E14\u0E39\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30\u0E02\u0E2D\u0E07\u0E07\u0E32\u0E19"]],
  ruenthai: [["parking", "\u0E14\u0E39\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E01\u0E32\u0E23\u0E08\u0E2D\u0E14\u0E23\u0E16"]]
};
var lastDay = (m) => {
  const y = +m.slice(0, 4), k = +m.slice(5, 7);
  return m + "-" + String(new Date(Date.UTC(y, k, 0)).getUTCDate()).padStart(2, "0");
};
var RANGE_ROUTES = ["traffic", "gate", "lostfound", "cctv"];
function rangesOfQuestion(q, nowMs) {
  const today = new Date((nowMs || Date.now()) + 7 * 36e5).toISOString().slice(0, 10), curM = today.slice(0, 7), curY = +today.slice(0, 4), out = [];
  const MN = "(?:" + THF.concat(TH.map((m) => m.replace(/\./g, "\\.").replace(/\\\.$/, "\\.?"))).join("|") + ")", Y = "(?:\\s*(?:\u0E1E\\.\u0E28\\.\\s*)?((?:25|20)\\d{2}(?!\\d)|[67]\\d(?!\\d|\\s*(?:\u0E23\u0E32\u0E22|\u0E04\u0E23\u0E31\u0E49\u0E07|\u0E04\u0E31\u0E19|\u0E40\u0E2B\u0E15\u0E38|\u0E04\u0E33\u0E02\u0E2D|\u0E09\u0E1A\u0E31\u0E1A|\u0E04\u0E19|\u0E27\u0E31\u0E19|\u0E0A\u0E34\u0E49\u0E19))))?", TO = "\\s*(?:-|\u2013|\u2014|\u0E16\u0E36\u0E07|\u0E08\u0E19\u0E16\u0E36\u0E07)\\s*(?:\u0E40\u0E14\u0E37\u0E2D\u0E19|\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48)?\\s*", D = "(?<!\\d)(\\d{1,2})";
  const mi = (t2) => {
    const x = t2.replace(/\.$/, "");
    return THF.findIndex((m, i) => m === t2 || TH[i].replace(/\.$/, "") === x);
  }, yr = (v) => v ? +v < 100 ? +v + 1957 : +v > 2400 ? +v - 543 : +v : 0, p22 = (x) => String(x).padStart(2, "0");
  const ym = (t2, y) => {
    const k = mi(t2) + 1;
    let yy = yr(y) || curY;
    const m = yy + "-" + p22(k);
    return !y && m > curM ? yy - 1 + "-" + p22(k) : m;
  }, dOk = (m, d) => +d >= 1 && +d <= +lastDay(m).slice(8);
  let t = String(q || "").replace(/[\u200b\u00a0]/g, " ").replace(/ํา/g, "\u0E33");
  const put = (at, from, to, ref) => {
    if (from && to && from <= to) out.push({ at, from, to, ref });
  }, cut2 = (rx, f) => {
    t = t.replace(rx, (...a) => {
      const s0 = a[0], at = a[a.length - 2], pre = t0.slice(Math.max(0, at - 14), at), ref = /(?:เทียบ(?:กับ)?|กว่า|เปรียบเทียบกับ)\s*(?:เดือน|ปี|ช่วง|วันที่)?\s*$/.test(pre);
      f(a, at, ref);
      return " ".repeat(s0.length);
    });
  };
  const t0 = t, MC = "(" + MN.slice(3);
  cut2(new RegExp(D + "\\s*" + MC + Y + TO + D + "\\s*" + MC + Y, "g"), (a, at, r) => {
    const m2 = ym(a[5], a[6]), m1 = ym(a[2], a[3] || a[6]);
    let x = m1;
    if (!a[3] && x > m2) x = +x.slice(0, 4) - 1 + x.slice(4);
    if (dOk(x, a[1]) && dOk(m2, a[4])) put(at, x + "-" + p22(a[1]), m2 + "-" + p22(a[4]), r);
  });
  cut2(new RegExp(D + TO + D + "\\s*" + MC + Y, "g"), (a, at, r) => {
    const m = ym(a[3], a[4]);
    if (dOk(m, a[1]) && dOk(m, a[2])) put(at, m + "-" + p22(a[1]), m + "-" + p22(a[2]), r);
  });
  cut2(new RegExp(D + "\\s*" + MC + Y, "g"), (a, at, r) => {
    const m = ym(a[2], a[3]);
    if (dOk(m, a[1])) put(at, m + "-" + p22(a[1]), m + "-" + p22(a[1]), r);
  });
  cut2(new RegExp(MC + Y + TO + MC + Y, "g"), (a, at, r) => {
    const m2 = ym(a[3], a[4]), y1 = a[2] || a[4];
    let m1 = ym(a[1], y1);
    if (!a[2] && !a[4]) m1 = m2.slice(0, 4) + "-" + p22(mi(a[1]) + 1);
    if (!a[2] && m1 > m2) m1 = +m1.slice(0, 4) - 1 + m1.slice(4);
    put(at, m1 + "-01", lastDay(m2), r);
  });
  cut2(new RegExp(MC + Y, "g"), (a, at, r) => {
    const m = ym(a[1], a[2]);
    put(at, m + "-01", lastDay(m), r);
  });
  cut2(/(\d{1,3})\s*วัน(?:ล่าสุด|ที่ผ่านมา|ย้อนหลัง|หลังสุด)/g, (a, at, r) => {
    const k = Math.min(366, +a[1]);
    if (k) put(at, addDay(today, 1 - k), today, r);
  });
  cut2(/(\d{1,2})\s*เดือน(?:ล่าสุด|ที่ผ่านมา|ย้อนหลัง|หลังสุด)/g, (a, at, r) => {
    let m = curM;
    for (let i = 1; i < Math.min(36, +a[1]); i++) m = prevMonth(m);
    if (+a[1]) put(at, m + "-01", lastDay(curM), r);
  });
  cut2(/เมื่อวาน(?:นี้)?/g, (a, at, r) => {
    const d = addDay(today, -1);
    put(at, d, d, r);
  });
  cut2(/วันนี้/g, (a, at, r) => put(at, today, today, r));
  cut2(/เดือนนี้/g, (a, at, r) => put(at, curM + "-01", lastDay(curM), r));
  cut2(/เดือน(?:ก่อน|ที่แล้ว|ที่ผ่านมา)/g, (a, at, r) => {
    const m = prevMonth(curM);
    put(at, m + "-01", lastDay(m), r);
  });
  cut2(/ปีนี้/g, (a, at, r) => put(at, curY + "-01-01", curY + "-12-31", r));
  cut2(/ปี(?:ก่อน|ที่แล้ว|ที่ผ่านมา)/g, (a, at, r) => put(at, curY - 1 + "-01-01", curY - 1 + "-12-31", r));
  cut2(/(ปีการศึกษา)?(?:ปี|พ\.ศ\.)\s*(?:ปฏิทิน)?\s*(?:พ\.ศ\.)?\s*((?:25|20)\d{2})(?!\d)/g, (a, at, r) => {
    const y = yr(a[2]);
    if (!a[1] && !/ปีการศึกษา/.test(t0.slice(Math.max(0, at - 2), at + 14))) put(at, y + "-01-01", y + "-12-31", r);
  });
  out.sort((x, y) => x.at - y.at);
  const main = out.filter((r) => !r.ref), L = main.length ? main : out, seen = {};
  return L.filter((r) => {
    const k = r.from + r.to;
    if (seen[k]) return false;
    seen[k] = 1;
    return true;
  }).map((r) => {
    const to = r.to > today && r.from <= today ? today : r.to, w = r.from.slice(8) === "01" && r.to === lastDay(r.to.slice(0, 7)), a = r.from.slice(0, 7), b = r.to.slice(0, 7), one = r.from === r.to;
    return { from: r.from, to, whole: w, year: w && a === b.slice(0, 4) + "-01" && b.slice(5) === "12", label: one ? r.from === today ? "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49" : MX.rangeTh(r.from, r.from) : w ? a === b ? mTh(a) : mTh(a) + " \u2013 " + mTh(b) : MX.rangeTh(r.from, to) };
  });
}
function actionsFor(topics, q, ctx, nowMs, prevQ) {
  const today = new Date((nowMs || Date.now()) + 7 * 36e5).toISOString().slice(0, 10), out = [], seen = {}, follow = /^\s*แล้ว|ล่ะ|บ้าง\s*$/.test(String(q || ""));
  let A = rangesOfQuestion(q, nowMs).filter((r) => r.from <= today);
  if (!A.length && follow && prevQ) A = rangesOfQuestion(prevQ, nowMs).filter((r) => r.from <= today);
  if (!A.length) {
    const V = dayRange(ctx, today), day = ctx && ctx.period === "today", from = day ? today : V ? V.from : ctx && isMonth(ctx.from) ? ctx.from + "-01" : "", to = day ? today : V ? V.to : ctx && isMonth(ctx.to) ? lastDay(ctx.to) : "";
    A = from && to ? [{ from, to: to > today && from <= today ? today : to, year: !day && !!ctx && ctx.period === "year", label: day ? "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49" : V ? V.label : from.slice(0, 7) === to.slice(0, 7) ? mTh(from.slice(0, 7)) : mTh(from.slice(0, 7)) + " \u2013 " + mTh(to.slice(0, 7)) }] : [null];
  }
  topics.forEach((k) => (ACTION_ROUTES[k] || []).forEach((a) => (RANGE_ROUTES.includes(a[0]) ? A.slice(0, 2) : [null]).forEach((r) => {
    const id = a[0] + (r ? r.from + r.to : "");
    if (seen[id]) return;
    seen[id] = 1;
    const o = { route: a[0], label: a[1] };
    if (r) {
      o.from = r.from;
      o.to = r.to;
      if (r.year && r.from.slice(0, 4) === today.slice(0, 4)) o.cmp = "year";
      o.label += " " + r.label;
    }
    out.push(o);
  })));
  return out.slice(0, 4);
}
var EV_NAME = { incidents: "\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C", lostfound: "Lost & Found", gate: "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E41\u0E25\u0E30\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22", cctv: "\u0E04\u0E33\u0E02\u0E2D\u0E14\u0E39\u0E01\u0E25\u0E49\u0E2D\u0E07 CCTV", anywheel: "\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19 Anywheel", tram: "\u0E23\u0E16\u0E23\u0E32\u0E07\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E1E\u0E34\u0E40\u0E28\u0E29", guard: "\u0E04\u0E27\u0E32\u0E21\u0E1E\u0E36\u0E07\u0E1E\u0E2D\u0E43\u0E08 \u0E23\u0E1B\u0E20.", vehicle: "\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30", ops: "\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E02\u0E2D\u0E07\u0E07\u0E32\u0E19\u0E08\u0E23\u0E32\u0E08\u0E23", ruenthai: "\u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14\u0E40\u0E23\u0E37\u0E2D\u0E19\u0E44\u0E17\u0E22" };
var EV_PART = { cctv: "cctv", incidents: "incidents", lostfound: "lostfoundYear", gate: "gate", vehicle: "studentMoto", ruenthai: "ruenthai", anywheel: "anywheel" };
function evidenceFor(topics, stats, extra, liveInfo, view) {
  const M = stats && stats.modules || {}, X = extra || {}, LI = liveInfo || { topics: {}, errors: {} }, d = (s) => s ? dTh(String(s).slice(0, 16).replace("T", " ")) : "";
  const snapAt = {
    incidents: M.incidents && M.incidents.updated,
    lostfound: M.lostfound && M.lostfound.updated,
    gate: M.gate && M.gate.updated,
    cctv: M.cctv && (M.cctv.checkedAt || M.cctv.updated),
    anywheel: X.anywheel && X.anywheel.updated,
    tram: X.tram && X.tram.updated,
    guard: M.guardSatisfaction && M.guardSatisfaction.central && M.guardSatisfaction.central.updated,
    vehicle: M.vehicleRegistration && M.vehicleRegistration.updated,
    ops: X.opsCheck && X.opsCheck.checkedAt,
    ruenthai: X.ruenthaiSurvey && (X.ruenthaiSurvey.updated || X.ruenthaiSurvey.checkedAt)
  };
  const lfD = M.lostfound && M.lostfound.daily || [], upTo = { incidents: X.incidentsDaily && X.incidentsDaily.lastEntry, lostfound: lfD.length ? lfD[lfD.length - 1].date : X.lostfoundDaily && X.lostfoundDaily.lastEntry, gate: M.gate && M.gate.range && M.gate.range.to, cctv: M.cctv && M.cctv.updated, anywheel: X.anywheel && X.anywheel.lastDate };
  if (view && view.health !== true) return topics.map((t) => {
    const p = EV_PART[t], st = p && LI.stale && LI.stale[p], rd = st ? st.at : LI.topics && LI.topics[t], u = upTo[t] ? dTh(String(upTo[t]).slice(0, 10)) : "";
    return { topic: t, name: EV_NAME[t], freshness: "data", at: d(rd || snapAt[t]), text: rd ? "\u0E2D\u0E48\u0E32\u0E19\u0E40\u0E21\u0E37\u0E48\u0E2D " + d(rd) + (u ? " \xB7 \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 " + u : "") : snapAt[t] ? "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E36\u0E07 " + d(snapAt[t]) : "" };
  });
  return topics.map((t) => {
    const p = EV_PART[t], st = p && LI.stale && LI.stale[p];
    if (st) return { topic: t, name: EV_NAME[t], freshness: "stale", at: d(st.at), text: "\u0E1C\u0E25\u0E17\u0E35\u0E48\u0E2D\u0E48\u0E32\u0E19\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E40\u0E21\u0E37\u0E48\u0E2D " + d(st.at) + " \xB7 \u0E23\u0E2D\u0E1A\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E2D\u0E48\u0E32\u0E19\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08" };
    if (LI.topics && LI.topics[t]) return { topic: t, name: EV_NAME[t], freshness: "live", at: d(LI.topics[t]), text: "\u0E23\u0E30\u0E1A\u0E1A\u0E2D\u0E48\u0E32\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E40\u0E21\u0E37\u0E48\u0E2D " + d(LI.topics[t]) + (upTo[t] ? " \xB7 \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E16\u0E36\u0E07 " + dTh(String(upTo[t]).slice(0, 10)) : "") + (t === "vehicle" ? " (\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32\u2013\u0E23\u0E16\u0E08\u0E31\u0E01\u0E23\u0E22\u0E32\u0E19\u0E22\u0E19\u0E15\u0E4C \u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E2D\u0E37\u0E48\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B)" : "") };
    return { topic: t, name: EV_NAME[t], freshness: "snapshot", at: d(snapAt[t]), text: "\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B" + (snapAt[t] ? " (\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E36\u0E07 " + d(snapAt[t]) + ")" : "") + (p && LI.errors && (LI.errors[p] || t === "lostfound" && LI.errors.lostfound) ? " \u2014 \u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08" : "") };
  });
}
var CLAIM_RX = /(\d[\d,]*(?:\.\d+)?)\s*(?:เหตุการณ์|เหตุ|ราย|รายการ|คัน|ครั้ง|คน|ฉบับ|ชิ้น|คำขอ|%|เปอร์เซ็นต์)/g;
function claimNumbers(q) {
  const o = [];
  let m;
  CLAIM_RX.lastIndex = 0;
  while (m = CLAIM_RX.exec(String(q || ""))) o.push(m[1].replace(/,/g, ""));
  return o;
}
function numbersOkP14(reply, factsText, question) {
  const claims = claimNumbers(question);
  let qn = String(question || "");
  if (claims.length && !/ไม่ใช่|ไม่ถูก|ไม่ตรง|คลาดเคลื่อน|แก้ไข/.test(String(reply))) claims.forEach((c) => {
    qn = qn.replace(new RegExp("\\b" + c.replace(".", "\\.") + "\\b", "g"), " ");
  });
  return numbersOk(reply, factsText, qn);
}
function summarize(stats, extra, ctx, nowMs, liveInfo, view) {
  const plain = !!view && view.health !== true;
  const M = stats && stats.modules || {}, X = extra || {}, today = new Date((nowMs || Date.now()) + 7 * 36e5).toISOString().slice(0, 10), curM = today.slice(0, 7);
  const from = ctx && isMonth(ctx.from) ? ctx.from : curM, to = ctx && isMonth(ctx.to) ? ctx.to : from, inR = (m) => m >= from && m <= to;
  const label = from === to ? mTh(from) : mTh(from) + " \u2013 " + mTh(to), span = +to.slice(0, 4) * 12 + +to.slice(5, 7) - (+from.slice(0, 4) * 12 + +from.slice(5, 7)) + 1;
  const partial = to >= curM ? " (\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A\u0E40\u0E14\u0E37\u0E2D\u0E19)" : "", R = { from: from + "-01", to: to >= curM ? today : lastDay(to), n: ctx && ctx.period === "year" ? 12 : span }, CMP = comparers(stats, extra, liveInfo, today), cmp = (name, c, unit) => c && (!plain || c.state !== "none") ? " \xB7 " + sentence(name, c, unit, plain) : "";
  const V = dayRange(ctx, today);
  if (V || ctx && ctx.period === "today") {
    const TL = V ? dayLines(stats, extra, liveInfo, today, V.from, V.to, view) : todayLines(stats, extra, liveInfo, today, view), lb = V ? V.label : "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 " + dTh(today), P = [["incidents", "\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C"], ["lostfound", "Lost & Found"], ["gate", "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32/\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22"]].filter((x) => TL[x[0]]).map((x) => ({ topic: x[0], text: x[1] + " " + lb + ": " + TL[x[0]] }));
    return { label: lb, points: P, evidence: evidenceFor(P.map((x) => x.topic), stats, extra, liveInfo, view) };
  }
  const pts = [], tot = (r) => Object.keys(r.byType || {}).reduce((a, k) => a + r.byType[k], 0);
  const inc = M.incidents;
  if (inc && inc.monthly) {
    const rr = inc.monthly.filter((r) => inR(r.month)), byT = {};
    rr.forEach((r) => Object.keys(r.byType).forEach((k) => {
      byT[k] = (byT[k] || 0) + r.byType[k];
    }));
    const all = sum(rr, tot), acc = Object.keys(byT).filter((k) => /อุบัติเหตุ/.test(k)).reduce((a, k) => a + byT[k], 0), top = Object.keys(byT).sort((a, b) => byT[b] - byT[a] || (a < b ? -1 : 1)).slice(0, 3);
    if (rr.length) {
      pts.push({ topic: "incidents", text: "\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C " + label + partial + ": \u0E23\u0E27\u0E21 " + n(all) + " \u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C (\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38 " + n(acc) + ")" + cmp("\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38", CMP.inc(R), "\u0E04\u0E23\u0E31\u0E49\u0E07") });
      if (top.length) pts.push({ topic: "incidents", text: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E17\u0E35\u0E48\u0E1E\u0E1A\u0E21\u0E32\u0E01\u0E2A\u0E38\u0E14: " + top.map((k, i) => i + 1 + ". " + k + " (" + n(byT[k]) + ")").join(" \xB7 ") });
    } else pts.push({ topic: "incidents", text: "\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C " + label + ": \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E19\u0E35\u0E49" });
  }
  const lf = M.lostfound;
  if (lf && lf.monthly) {
    const rr = lf.monthly.filter((r) => inR(r.month)), g = (k) => sum(rr, (r) => r.byType[k]);
    if (rr.length) pts.push({ topic: "lostfound", text: "Lost & Found " + label + ": \u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22 " + n(g("\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E2A\u0E39\u0E0D\u0E2B\u0E32\u0E22")) + " \xB7 \u0E40\u0E01\u0E47\u0E1A\u0E02\u0E2D\u0E07\u0E44\u0E14\u0E49 " + n(g("\u0E1E\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07")) + " \xB7 \u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19 " + n(g("\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19")) + " \u0E09\u0E1A\u0E31\u0E1A" + cmp("\u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22", CMP.lost(R), "\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23") });
  }
  const gt = M.gate;
  if (gt && gt.daily) {
    const rows = gt.daily.filter((r) => r.date >= R.from && r.date <= R.to);
    if (rows.length) {
      const a = MX.gateSum(rows, "cars"), h = MX.gateSum(rows, "helmet");
      const sc = plain ? "" : MX.scopeTxt(rows, gt.gates);
      pts.push({ topic: "gate", text: "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32 " + label + ": " + carQ(rows, " \xB7 ") + (a.days ? " \u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 " + avgQ(a, "\u0E04\u0E31\u0E19") : "") + " \xB7 \u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01 " + qty(h, "\u0E23\u0E32\u0E22") + (h.days ? " \u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 " + avgQ(h, "\u0E23\u0E32\u0E22") : "") + " \xB7 \u0E08\u0E32\u0E01 " + n(a.days) + " \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25" + (h.days !== a.days ? " (\u0E2B\u0E21\u0E27\u0E01 " + n(h.days) + " \u0E27\u0E31\u0E19)" : "") + (sc ? " \xB7 " + sc : "") + cmp("\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32", CMP.gate(R, "cars"), "\u0E04\u0E31\u0E19/\u0E27\u0E31\u0E19") + cmp("\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01", CMP.gate(R, "helmet"), "\u0E23\u0E32\u0E22/\u0E27\u0E31\u0E19") });
    }
  }
  const aw = X.anywheel;
  if (aw && aw.monthly && aw.monthly.length) {
    const rr = aw.monthly.filter((r) => inR(r.month)), last = aw.monthly[aw.monthly.length - 1];
    pts.push({ topic: "anywheel", text: rr.length ? "Anywheel " + label + (rr.length < span ? " (\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E40\u0E09\u0E1E\u0E32\u0E30 " + rr.map((r) => mTh(r.month)).join(", ") + ")" : "") + ": \u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19 " + n(sum(rr, (r) => r.trips)) + " \u0E04\u0E23\u0E31\u0E49\u0E07 \xB7 \u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07 " + n(Math.round(sum(rr, (r) => r.km))) + " \u0E01\u0E21." : "Anywheel " + label + ": \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E43\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07 \u2014 \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E04\u0E37\u0E2D " + mTh(last.month) + " (" + n(last.trips) + " \u0E04\u0E23\u0E31\u0E49\u0E07)" });
  }
  const ev = evidenceFor([...new Set(pts.map((p) => p.topic))], stats, extra, liveInfo, view);
  return { label, points: pts.slice(0, 5), evidence: ev };
}

// src/index.js
var REPO = "https://raw.githubusercontent.com/trafficoppe/trafficsystem/";
var COOKIE = "__Host-hub_s";
var BKK = 7 * 36e5;
var Err = class extends Error {
  constructor(status, code, extra) {
    super(code);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
};
var WORKER_REV = "r15.8";
var SEC = { "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "strict-origin-when-cross-origin", "x-hub-rev": WORKER_REV };
var redact = (t) => String(t == null ? "" : t).replace(/https?:\/\/[^\s'")]+/g, "<url>").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "<email>").replace(/[A-Za-z0-9_-]{24,}/g, "<id>").replace(/\d{6,}/g, "<n>");
var DIAG_ROUTES = /* @__PURE__ */ new Set(["/api/stats", "/api/data", "/api/img", "/api/chat", "/api/me", "/api/login", "/api/logout", "/api/roster", "/api/health", "/api/relay"]);
var DIAG_MAX = 1e3;
var DIAG_PER_REQ = 12;
var safeMsg = (t) => redact(t).replace(/"[^"]*"|'[^']*'/g, "<q>").replace(/[\w.-]+=[^\s,;&]*/g, "<kv>").replace(/[^\x20-\x7E]/g, "?").slice(0, 160);
var cut = (v, n2) => v == null || v === "" ? null : String(v).slice(0, n2);
function logErr(ev, f, e, env, deps) {
  const row = {
    ev: cut(ev, 40),
    ref: cut(f.ref || deps && deps.ref, 40),
    route: f.path ? DIAG_ROUTES.has(f.path) ? f.path : "other" : null,
    scope: cut(f.scope, 20),
    part: cut(f.part, 20),
    stage: cut(f.stage, 20),
    status: typeof f.status === "number" ? f.status : null,
    code: cut(e && typeof e.code === "string" ? e.code : null, 40),
    type: cut(e && e.name ? e.name : typeof e, 40),
    cause: cut(e && e.causeType, 40),
    msg: cut(safeMsg(e && e.message), 160)
  };
  try {
    console.error(JSON.stringify({ rev: WORKER_REV, ...row, stack: redact(e && e.stack).split("\n").slice(1, 6).map((x) => x.trim()).join(" | ").slice(0, 600) }));
  } catch (x) {
  }
  if (env && env.DB && deps) diagPut(env, deps, row);
}
function diagPut(env, deps, row) {
  const d = deps.diag || (deps.diag = { n: 0, seen: /* @__PURE__ */ new Set(), pending: [] }), key = [row.ev, row.part, row.stage, row.code, row.status].join("|");
  if (d.seen.has(key) || d.n >= DIAG_PER_REQ) return;
  d.seen.add(key);
  d.n++;
  const p = (async () => {
    try {
      await env.DB.batch([
        env.DB.prepare("INSERT INTO diag_log(at, ref, rev, ev, route, scope, part, stage, status, code, type, cause, msg) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(Date.now(), row.ref, WORKER_REV, row.ev, row.route, row.scope, row.part, row.stage, row.status, row.code, row.type, row.cause, row.msg),
        env.DB.prepare("DELETE FROM diag_log WHERE id <= (SELECT MAX(id) FROM diag_log) - ?").bind(DIAG_MAX)
      ]);
    } catch (x) {
      try {
        console.error(JSON.stringify({ ev: "diag-write-error", rev: WORKER_REV, ref: row.ref, type: x && x.name ? String(x.name) : "unknown" }));
      } catch (y) {
      }
    }
  })();
  if (deps.waitUntil) {
    try {
      deps.waitUntil(p);
    } catch (x) {
      d.pending.push(p);
    }
  } else d.pending.push(p);
}
var json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...SEC, ...headers } });
var bkk = (ms) => new Date(ms + BKK).toISOString().slice(0, 16).replace("T", " ");
var hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
var sha = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
var str = (v) => v == null ? "" : String(v).trim();
var clean = (v) => {
  const s = str(v);
  return s === "-" ? "" : s;
};
function ipNum(ip) {
  ip = str(ip);
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
    const p = ip.split(".").map(Number);
    return p.some((x) => x > 255) ? null : { bits: 32, n: BigInt(((p[0] * 256 + p[1]) * 256 + p[2]) * 256 + p[3]) };
  }
  if (!ip.includes(":") || /[^0-9a-f:]/i.test(ip)) return null;
  const halves = ip.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [], tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const gap = halves.length === 2 ? 8 - head.length - tail.length : 0;
  const parts = [...head, ...Array(Math.max(gap, 0)).fill("0"), ...tail];
  if (parts.length !== 8 || gap < 0 || parts.some((x) => !/^[0-9a-f]{1,4}$/i.test(x))) return null;
  return { bits: 128, n: parts.reduce((a, x) => a << 16n | BigInt(parseInt(x, 16)), 0n) };
}
function parseCidrs(s) {
  return str(s).split(/[\s,]+/).filter(Boolean).map((c) => {
    const [ip, len] = c.split("/"), a = ipNum(ip);
    if (!a) throw new Err(500, "bad-network-config");
    const l = len === void 0 ? a.bits : Number(len);
    if (!Number.isInteger(l) || l < 8 || l > a.bits) throw new Err(500, "bad-network-config");
    const shift = BigInt(a.bits - l);
    return { bits: a.bits, net: a.n >> shift, shift };
  });
}
function clientIp(request) {
  return str(request.headers.get("CF-Connecting-IP")) || "unknown";
}
function network(request, env) {
  const ip = clientIp(request);
  if (str(env.NETWORK_GATE).toLowerCase() !== "on") return { mode: "open", ip };
  let list;
  try {
    list = parseCidrs(env.ALLOWED_CIDRS);
  } catch (e) {
    return { mode: "badconfig", ip };
  }
  if (!list.length) return { mode: "badconfig", ip };
  const a = ipNum(ip);
  return { mode: a && list.some((c) => c.bits === a.bits && a.n >> c.shift === c.net) ? "ok" : "denied", ip };
}
var LF_YEARS = {
  lfYear: "1811117659"
  // รายการ พ.ศ. 2569 (ปัจจุบัน)
};
var SOURCES = (env) => ({
  staff: [env.SHEET_MAIN, "1850713009"],
  incidents: [env.SHEET_MAIN, "480256005"],
  gate: [env.SHEET_MAIN, "659712341"],
  lostfound: [env.SHEET_LF, "2074352966"],
  ...Object.fromEntries(Object.entries(LF_YEARS).map(([k, gid]) => [k, [env.SHEET_LF, gid]])),
  areaPhotos: [env.SHEET_OPS, "1509680619"],
  radio: [env.SHEET_OPS, "1354124607"],
  events: [env.SHEET_EVENTS, "0"],
  gps: [env.SHEET_GPS, "1074767452"],
  // รอบ 10: Sheet ส่วนตัว (ไม่ได้แชร์ลิงก์) → อ่านผ่าน Apps Script ของเจ้าของไฟล์ (apps-script/HubRelay.gs) เท่านั้น · ตรวจชื่อแท็บ/gid แล้ว 16 พ.ย. 2569
  cctv: [env.SHEET_CCTV, "15166142"],
  // รอบ 14.5: CCTV Request System → CCTV_Requests (Sheet ส่วนตัว → อ่านผ่าน HubRelay เท่านั้น · ไม่เปลี่ยนการแชร์)
  studentMoto: [env.SHEET_VEH_STUDENT, "1304328494"],
  // MU ฐานข้อมูลลงทะเบียนยานพาหนะ นักศึกษา → Registrations_Motorcycle (gid 1053059692 = Registrations ไม่ใช่รถจักรยานยนต์)
  ruenthai: [env.SHEET_RUENTHAI, "873571277"],
  // ฐานข้อมูลแบบสำรวจลานจอดรถเรือนไทย → RuenThai_Survey (ไม่อ่านแท็บ Tokens)
  anywheel: [env.SHEET_ANYWHEEL, "0"]
  // รอบ 14.3: “ข้อมูล Anywheel new” → แท็บ ข้อมูลรายวัน (รหัสไฟล์อยู่ใน env ของ Pages ไม่อยู่ใน Repository)
});
var PRIVATE_SRC = /* @__PURE__ */ new Set(["studentMoto", "ruenthai", "cctv"]);
var RELAY_OPTIONAL = /* @__PURE__ */ new Set(["cctv"]);
var GVIZ_SRC = /* @__PURE__ */ new Set(["anywheel"]);
var AW_COLS = { date: "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48", month: "\u0E40\u0E14\u0E37\u0E2D\u0E19", trips: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07", meters: "\u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07(\u0E40\u0E21\u0E15\u0E23)", km: "\u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07(\u0E01\u0E21.)", minutes: "\u0E40\u0E27\u0E25\u0E32\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19(\u0E19\u0E32\u0E17\u0E35)" };
async function readGviz(env, key, deps, src) {
  const url = "https://docs.google.com/spreadsheets/d/" + src[0] + "/gviz/tq?tqx=out:json&headers=1&gid=" + src[1] + "&tq=" + encodeURIComponent("select A,B,C,D,E,F");
  let r;
  try {
    r = await deps.fetch(url, { redirect: "follow", signal: AbortSignal.timeout(SRC_TIMEOUT) });
  } catch (e) {
    const x = new Err(502, e && (e.name === "TimeoutError" || e.name === "AbortError") ? "source-timeout" : "source-unreachable");
    x.causeType = e && e.name;
    x.stage = "source-fetch";
    throw x;
  }
  if (r.status === 401 || r.status === 403) throw new Err(502, "source-private");
  if (!r.ok) throw new Err(502, "source-error");
  let body;
  try {
    body = await r.text();
  } catch (e) {
    const x = new Err(502, e && (e.name === "TimeoutError" || e.name === "AbortError") ? "source-timeout" : "source-unreachable");
    x.causeType = e && e.name;
    x.stage = "source-body";
    throw x;
  }
  const i = body.indexOf("{"), k = body.lastIndexOf("}");
  if (i < 0 || k < i) throw new Err(502, /<html/i.test(body) ? "source-private" : "source-schema");
  let j;
  try {
    j = JSON.parse(body.slice(i, k + 1));
  } catch (e) {
    throw new Err(502, "source-schema");
  }
  if (j.status !== "ok") throw new Err(502, (j.errors || []).some((x) => /access|denied|permission|sign/i.test((x.reason || "") + " " + (x.message || ""))) ? "source-private" : "source-schema");
  const tb = j.table || {};
  if (!Array.isArray(tb.cols) || !Array.isArray(tb.rows)) throw new Err(502, "source-schema");
  return { head: tb.cols.map((c) => str(c.label).replace(/\s+/g, "")), rows: tb.rows.map((x) => (x.c || []).map((c) => c == null || c.v === void 0 ? null : c.v)) };
}
var serialYMD = (n2) => {
  const d = new Date(Date.UTC(1899, 11, 30) + Math.round(n2) * 864e5);
  return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
};
function cellYMD(v) {
  if (v == null || v === "") return null;
  if (typeof v === "number" && isFinite(v) && v > 2e4 && v < 8e4) return serialYMD(v);
  const s = String(v).trim();
  let m;
  if (m = /^Date\((\d{4}),(\d{1,2}),(\d{1,2})/.exec(s)) return [+m[1], +m[2] + 1, +m[3]];
  if (m = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/.exec(s)) return [+m[1], +m[2], m[3] ? +m[3] : null];
  if (m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s)) return [+m[3], +m[2], +m[1], "dmy"];
  return null;
}
var cellNum = (v) => {
  if (v == null || v === "") return null;
  if (typeof v === "number") return isFinite(v) ? v : NaN;
  const s = String(v).replace(/[\s,]/g, "");
  return /^-?\d+(\.\d+)?$/.test(s) ? +s : s === "" ? null : NaN;
};
var p2 = (n2) => String(n2).padStart(2, "0");
var TH_MON = ["\u0E21.\u0E04.", "\u0E01.\u0E1E.", "\u0E21\u0E35.\u0E04.", "\u0E40\u0E21.\u0E22.", "\u0E1E.\u0E04.", "\u0E21\u0E34.\u0E22.", "\u0E01.\u0E04.", "\u0E2A.\u0E04.", "\u0E01.\u0E22.", "\u0E15.\u0E04.", "\u0E1E.\u0E22.", "\u0E18.\u0E04."];
var thM = (mk) => TH_MON[+mk.slice(5, 7) - 1] + " " + (+mk.slice(0, 4) + 543);
function awNotes(a) {
  const q = a.quality, part = a.monthly.filter((r) => r.days < r.daysInMonth), noMin = a.monthly.filter((r) => r.minutes == null);
  const n2 = [
    "\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E23\u0E32\u0E22\u0E27\u0E31\u0E19 (1 \u0E41\u0E16\u0E27 = 1 \u0E27\u0E31\u0E19) \u0E15\u0E31\u0E49\u0E07\u0E41\u0E15\u0E48 " + thM(a.firstMonth) + " \u2014 \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E04\u0E37\u0E2D " + (a.lastDate ? +a.lastDate.slice(8) + " " + thM(a.lastDate) : thM(a.lastMonth)) + " \xB7 \u0E40\u0E14\u0E37\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E21\u0E35\u0E41\u0E16\u0E27 = \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 (\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48 0)",
    "\u0E22\u0E2D\u0E14\u0E23\u0E32\u0E22\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E08\u0E31\u0E14\u0E01\u0E25\u0E38\u0E48\u0E21\u0E15\u0E32\u0E21\u0E04\u0E2D\u0E25\u0E31\u0E21\u0E19\u0E4C \u201C\u0E40\u0E14\u0E37\u0E2D\u0E19\u201D \xB7 \u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07\u0E43\u0E0A\u0E49\u0E04\u0E2D\u0E25\u0E31\u0E21\u0E19\u0E4C \u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07 (\u0E01\u0E21.) (\u0E16\u0E49\u0E32\u0E27\u0E48\u0E32\u0E07\u0E43\u0E0A\u0E49 \u0E40\u0E21\u0E15\u0E23 \xF7 1,000) \xB7 \u0E23\u0E27\u0E21\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21\u0E01\u0E48\u0E2D\u0E19\u0E1B\u0E31\u0E14",
    "\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E15\u0E48\u0E2D\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 = \u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07 \xF7 \u0E08\u0E33\u0E19\u0E27\u0E19\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E41\u0E16\u0E27\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25" + (part.length ? " \xB7 \u0E40\u0E14\u0E37\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19: " + part.map((r) => thM(r.month) + " (" + r.days + "/" + r.daysInMonth + " \u0E27\u0E31\u0E19)").join(", ") : "")
  ];
  if (noMin.length) n2.push("\u0E40\u0E27\u0E25\u0E32\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19: \u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u0E40\u0E27\u0E49\u0E19\u0E27\u0E48\u0E32\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A\u0E43\u0E19 " + noMin.length + " \u0E40\u0E14\u0E37\u0E2D\u0E19 (\u0E40\u0E0A\u0E48\u0E19 " + noMin.slice(-3).map((r) => thM(r.month)).join(", ") + ") \u0E08\u0E36\u0E07\u0E41\u0E2A\u0E14\u0E07\u0E27\u0E48\u0E32\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25/\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A");
  const bad = [q.unassigned && "\u0E41\u0E16\u0E27\u0E17\u0E35\u0E48\u0E2D\u0E48\u0E32\u0E19\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 " + q.unassigned, q.badTrips && "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07\u0E1C\u0E34\u0E14\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A " + q.badTrips, q.missingTrips && "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07\u0E27\u0E48\u0E32\u0E07 " + q.missingTrips, q.badKm && "\u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07\u0E1C\u0E34\u0E14\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A " + q.badKm, q.kmConflicts && "\u0E40\u0E21\u0E15\u0E23/\u0E01\u0E21. \u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E19 " + q.kmConflicts, q.duplicateDates && "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E0B\u0E49\u0E33 " + q.duplicateDates, q.dateAmbiguous && "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 " + q.dateAmbiguous].filter(Boolean);
  n2.push(bad.length ? "\u0E15\u0E23\u0E27\u0E08\u0E04\u0E38\u0E13\u0E20\u0E32\u0E1E: " + bad.join(" \xB7 ") + " \u0E41\u0E16\u0E27 (\u0E44\u0E21\u0E48\u0E19\u0E31\u0E1A\u0E23\u0E27\u0E21\u0E43\u0E19\u0E22\u0E2D\u0E14/\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E44\u0E27\u0E49 \u0E44\u0E21\u0E48\u0E15\u0E31\u0E14\u0E17\u0E34\u0E49\u0E07\u0E40\u0E07\u0E35\u0E22\u0E1A \u0E46)" : "\u0E15\u0E23\u0E27\u0E08\u0E04\u0E38\u0E13\u0E20\u0E32\u0E1E: " + q.rowsTotal + " \u0E41\u0E16\u0E27 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E04\u0E48\u0E32\u0E1C\u0E34\u0E14\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E0B\u0E49\u0E33 \u0E2B\u0E23\u0E37\u0E2D\u0E41\u0E16\u0E27\u0E17\u0E35\u0E48\u0E08\u0E31\u0E14\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49");
  return n2;
}
var CCTV_UNIT = { "": "\u0E2A\u0E48\u0E27\u0E19\u0E01\u0E25\u0E32\u0E07 (\u0E07\u0E32\u0E19\u0E08\u0E23\u0E32\u0E08\u0E23\u0E2F)", common: "\u0E2A\u0E48\u0E27\u0E19\u0E01\u0E25\u0E32\u0E07 (\u0E07\u0E32\u0E19\u0E08\u0E23\u0E32\u0E08\u0E23\u0E2F)", mlc: "MLC", la: "LA", pmh: "PMH" };
function cctvDT(v) {
  const s = str(v);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/.test(s)) {
    const t = Date.parse(s);
    return isNaN(t) ? "" : bkk(t);
  }
  return normDT(s);
}
function cctvAggregate(t) {
  const H = t.head.map((h) => str(h)), ix = (n2) => H.indexOf(n2), iRef = ix("refCode"), iTs = ix("timestamp"), iReq = ix("requesterType"), iSt = ix("status"), iFp = ix("\u0E1E\u0E1A\u0E20\u0E32\u0E1E/\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E20\u0E32\u0E1E"), iFf = ix("footageFound"), iVen = ix("venue");
  if (iRef < 0 || iTs < 0 || iSt < 0) throw new Err(502, "source-schema", { missing: ["refCode", "timestamp", "status"].filter((n2) => ix(n2) < 0) });
  const g = (r, i) => i >= 0 ? str(r[i]) : "", q = { rowsTotal: 0, noRef: 0, duplicateRef: 0, dateFromRef: 0, noDate: 0 }, seen = /* @__PURE__ */ new Set(), M = {}, D = {}, all = { count: 0, byStatus: {}, footage: {}, byRequester: {}, byUnit: {} };
  const inc = (o, k) => {
    o[k] = (o[k] || 0) + 1;
  };
  let last = "";
  t.rows.forEach((r) => {
    if (!r.some((x) => str(x))) return;
    q.rowsTotal++;
    const ref = g(r, iRef);
    if (!ref) {
      q.noRef++;
      return;
    }
    if (seen.has(ref)) {
      q.duplicateRef++;
      return;
    }
    seen.add(ref);
    let dt = cctvDT(g(r, iTs));
    if (!dt) {
      const m = /^CCTV-(\d{4})(\d{2})(\d{2})-/i.exec(ref);
      if (m && +m[2] >= 1 && +m[2] <= 12) {
        dt = m[1] + "-" + m[2] + "-" + m[3];
        q.dateFromRef++;
      }
    }
    const st = g(r, iSt) || "\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E2A\u0E16\u0E32\u0E19\u0E30", fv = g(r, iFp) || g(r, iFf), fp = !fv ? "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E23\u0E30\u0E1A\u0E38" : /^ไม่พบ/.test(fv) ? "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E20\u0E32\u0E1E" : /^พบ/.test(fv) ? "\u0E1E\u0E1A\u0E20\u0E32\u0E1E" : fv, rq = g(r, iReq) || "\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38", ven = g(r, iVen), un = Object.prototype.hasOwnProperty.call(CCTV_UNIT, ven.toLowerCase()) ? CCTV_UNIT[ven.toLowerCase()] : ven;
    const add = (o) => {
      o.count++;
      inc(o.byStatus, st);
      inc(o.footage, fp);
      inc(o.byRequester, rq);
      inc(o.byUnit, un);
    };
    add(all);
    if (!dt) {
      q.noDate++;
      return;
    }
    const mk = dt.slice(0, 7);
    add(M[mk] || (M[mk] = { month: mk, count: 0, byStatus: {}, footage: {}, byRequester: {}, byUnit: {} }));
    if (dt > last) last = dt;
    D[dt.slice(0, 10)] = (D[dt.slice(0, 10)] || 0) + 1;
  });
  if (!all.count) throw new Err(502, "source-schema");
  const monthly = Object.keys(M).sort().map((k) => M[k]);
  ["MLC", "LA", "PMH"].forEach((u) => {
    if (!all.byUnit[u]) all.byUnit[u] = 0;
  });
  return { total: all.count, byStatus: all.byStatus, footage: all.footage, byRequester: all.byRequester, byUnit: all.byUnit, monthly, daily: Object.keys(D).sort().map((d) => ({ date: d, count: D[d] })), updated: last, range: { from: monthly.length ? monthly[0].month : "", to: monthly.length ? monthly[monthly.length - 1].month : "" }, quality: q };
}
function awAggregate(t) {
  const ix = {};
  for (const k in AW_COLS) ix[k] = t.head.indexOf(AW_COLS[k].replace(/\s+/g, ""));
  if (ix.month < 0 || ix.trips < 0 || ix.km < 0 && ix.meters < 0) throw new Err(502, "source-schema", { missing: ["\u0E40\u0E14\u0E37\u0E2D\u0E19", "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07", "\u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07 (\u0E01\u0E21.)"].filter((n2, i) => [ix.month, ix.trips, Math.max(ix.km, ix.meters)][i] < 0) });
  const M = {}, q = { rowsTotal: 0, unassigned: 0, badTrips: 0, missingTrips: 0, badKm: 0, kmFromMeters: 0, kmConflicts: 0, dateAmbiguous: 0, duplicateDates: 0 }, seen = {};
  let lastDate = "";
  t.rows.forEach((r) => {
    const g = (k) => ix[k] >= 0 ? r[ix[k]] : null;
    if ([g("date"), g("month"), g("trips"), g("km"), g("meters"), g("minutes")].every((v) => v == null || v === "")) return;
    q.rowsTotal++;
    const b = cellYMD(g("month"));
    if (!b || !(b[1] >= 1 && b[1] <= 12)) {
      q.unassigned++;
      return;
    }
    const mk = b[0] + "-" + p2(b[1]), o = M[mk] || (M[mk] = { month: mk, rows: 0, days: 0, trips: 0, km: 0, kmRows: 0, minutes: 0, minuteRows: 0, dateAmbiguous: 0, _d: /* @__PURE__ */ new Set() });
    o.rows++;
    const tr = cellNum(g("trips"));
    if (tr == null) q.missingTrips++;
    else if (!(tr >= 0) || Math.round(tr) !== tr) q.badTrips++;
    else o.trips += tr;
    const e = cellNum(g("km")), dm = cellNum(g("meters"));
    if (e != null && e >= 0) {
      o.km += e;
      o.kmRows++;
      if (dm != null && dm >= 0 && Math.abs(dm / 1e3 - e) > 0.5) q.kmConflicts++;
    } else if (e == null && dm != null && dm >= 0) {
      o.km += dm / 1e3;
      o.kmRows++;
      q.kmFromMeters++;
    } else if (e != null || dm != null) q.badKm++;
    const mi = cellNum(g("minutes"));
    if (mi != null && mi >= 0) {
      o.minutes += mi;
      o.minuteRows++;
    }
    const a = cellYMD(g("date"));
    let day = null;
    if (a && a[0] === b[0]) {
      if (a[1] === b[1] && a[2]) day = a[2];
      else if (a[2] === b[1] && a[1] >= 1 && a[1] <= 31) day = a[1];
    }
    if (day && day <= new Date(Date.UTC(b[0], b[1], 0)).getUTCDate()) {
      const dk = mk + "-" + p2(day);
      if (o._d.has(dk)) q.duplicateDates++;
      o._d.add(dk);
      if (dk > lastDate) lastDate = dk;
      seen[dk] = 1;
    } else {
      o.dateAmbiguous++;
      q.dateAmbiguous++;
    }
  });
  const monthly = Object.keys(M).sort().map((k) => {
    const o = M[k];
    return {
      month: k,
      rows: o.rows,
      days: o._d.size + o.dateAmbiguous,
      verifiedDays: o._d.size,
      daysInMonth: new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7), 0)).getUTCDate(),
      dateAmbiguous: o.dateAmbiguous,
      trips: o.trips,
      km: Math.round(o.km * 1e3) / 1e3,
      kmRows: o.kmRows,
      minutes: o.minuteRows && o.minuteRows === o.rows ? Math.round(o.minutes * 100) / 100 : null,
      minutesPartial: o.minuteRows && o.minuteRows < o.rows ? { minutes: Math.round(o.minutes * 100) / 100, rows: o.minuteRows } : void 0
    };
  });
  if (!monthly.length) throw new Err(502, "source-schema");
  return { monthly, lastDate, firstMonth: monthly[0].month, lastMonth: monthly[monthly.length - 1].month, quality: q };
}
var RELAY_VERSION = "r14";
var RELAY_OK = ["r13", "r14"];
var RELAY_COLS = {
  studentMoto: { cols: ["Timestamp", "RefCode", "\u0E27\u0E34\u0E17\u0E22\u0E32\u0E40\u0E02\u0E15", "\u0E04\u0E13\u0E30/\u0E2A\u0E16\u0E32\u0E1A\u0E31\u0E19/\u0E2A\u0E48\u0E27\u0E19\u0E07\u0E32\u0E19", "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32", "\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E28\u0E36\u0E01\u0E29\u0E32", "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E22\u0E19\u0E15\u0E4C", "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16"], present: ["\u0E23\u0E161_\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19", "\u0E23\u0E162_\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19", "\u0E23\u0E163_\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19"] },
  cctv: { cols: ["refCode", "timestamp", "requesterType", "status", "\u0E1E\u0E1A\u0E20\u0E32\u0E1E/\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E20\u0E32\u0E1E", "footageFound", "closedDate", "venue"], present: [] },
  // รอบ 14.5: ไม่มีชื่อ/บัตร/อีเมล/โทร/รายละเอียด
  ruenthai: { cols: ["Timestamp", "Ref_Code", "Group_Type", "Group_Label", "User_SubType", "Faculty_Dept", "Sub_Unit_Project", "Car_Count", "Car1_Type", "Car2_Type", "LPR_Status"], present: ["Car1_Plate", "Car2_Plate"] }
};
var relayMemo = null;
async function metaGet(env, keys) {
  const o = {};
  try {
    ((await env.DB.prepare("SELECT k, v FROM meta WHERE k IN (" + keys.map(() => "?").join(",") + ")").bind(...keys).all()).results || []).forEach((x) => {
      o[x.k] = x.v;
    });
  } catch (e) {
  }
  return o;
}
async function relayCfg(env, deps) {
  if (env.HUB_RELAY_URL && env.HUB_RELAY_SECRET) return { url: env.HUB_RELAY_URL, secret: env.HUB_RELAY_SECRET, via: "env", imgVer: "1", rev: "env:" + env.HUB_RELAY_URL };
  const now = deps && deps.now ? deps.now() : Date.now();
  if (relayMemo && now - relayMemo.at >= 0 && now - relayMemo.at < 3e4) return relayMemo.v;
  const o = await metaGet(env, ["relay_url", "relay_secret", "img_cache_ver", "relay_enrolled_at"]);
  const v = o.relay_url && o.relay_secret ? { url: o.relay_url, secret: o.relay_secret, via: "enrolled", imgVer: o.img_cache_ver || "1", rev: "d1:" + o.relay_url + "|" + str(o.relay_enrolled_at) + "|" + (o.img_cache_ver || "1") } : null;
  relayMemo = { at: now, v };
  return v;
}
async function postJson(deps, url, body, ms) {
  let r, tm;
  const timeout = new Promise((_, rej) => {
    tm = setTimeout(() => rej(new Error("timeout")), ms || 25e3);
  });
  try {
    r = await Promise.race([deps.fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), redirect: "follow" }), timeout]);
  } catch (e) {
    throw new Err(504, String(e && e.message) === "timeout" ? "relay-timeout" : "relay-unreachable");
  } finally {
    clearTimeout(tm);
  }
  const ct = r.headers.get("content-type") || "";
  if (!/json/.test(ct)) throw new Err(502, /html/.test(ct) ? "relay-login-required" : r.status === 404 ? "relay-not-deployed" : "relay-error");
  const j = await r.json().catch(() => null);
  if (!j) throw new Err(502, "relay-error");
  if (j.ok !== true) throw new Err(502, "relay-" + str(j.code || "error").replace(/[^a-z-]/g, "").slice(0, 30));
  return j;
}
async function relayCall(env, deps, body, cfg) {
  const c = cfg || await relayCfg(env, deps);
  if (!c) throw new Err(503, "relay-not-configured");
  return postJson(deps, c.url, { ...body, secret: c.secret });
}
async function hubDataCall(env, deps, key) {
  let r;
  try {
    r = await deps.fetch(env.HUB_GS_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ secret: env.HUB_SHARED_SECRET, action: "table", source: key }) });
  } catch (e) {
    throw new Err(502, "source-unreachable");
  }
  const j = r.ok ? await r.json().catch(() => null) : null;
  if (!j || j.ok !== true || !Array.isArray(j.rows)) throw new Err(502, "source-error");
  return j;
}
function parseCsv(text) {
  const rows = [];
  let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(cur);
      cur = "";
    } else if (c === "\n") {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = "";
    } else if (c !== "\r") cur += c;
  }
  if (cur !== "" || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}
var memo = /* @__PURE__ */ new Map();
var inflight = /* @__PURE__ */ new Map();
var _stat = { reads: {} };
var SRC_TIMEOUT = 25e3;
var INFLIGHT_MAX = SRC_TIMEOUT + 5e3;
async function srcKey(env, key, deps) {
  const src = SOURCES(env)[key] || [], cfg = PRIVATE_SRC.has(key) ? await relayCfg(env, deps) : null;
  const via = PRIVATE_SRC.has(key) ? "relay:" + (cfg ? cfg.rev : "none") : GVIZ_SRC.has(key) ? "gviz:a-f" : env.HUB_GS_URL && env.HUB_SHARED_SECRET ? "hubdata:" + env.HUB_GS_URL : "csv";
  return { mk: key + "|" + hashStr(JSON.stringify(src) + "|" + via), cfg };
}
async function memoOf(env, key, deps) {
  return memo.get((await srcKey(env, key, deps)).mk);
}
async function table(env, key, deps, maxAge = 12e4) {
  const { mk, cfg } = await srcKey(env, key, deps), now = deps.now();
  for (const k of memo.keys()) if (k !== mk && k.startsWith(key + "|")) memo.delete(k);
  const tm = deps.tm, t0 = Date.now(), lap = (how) => (v) => {
    if (tm) {
      tm.src += Date.now() - t0;
      tm.how = tm.how ? tm.how + "+" + how : how;
    }
    return v;
  };
  const hit2 = memo.get(mk);
  if (hit2 && now - hit2.at >= 0 && now - hit2.at < maxAge) return lap("memo")(hit2);
  const cur = inflight.get(mk);
  if (cur) {
    if (cur.owner === deps) return cur.p.then(lap("wait"));
    if (now - cur.at >= 0 && now - cur.at < INFLIGHT_MAX) {
      try {
        return lap("wait")(await cur.p);
      } catch (e) {
        if (e instanceof Err) throw e;
        if (inflight.get(mk) === cur) inflight.delete(mk);
        logErr("inflight-abandoned", { part: key, stage: "source-wait" }, e, env, deps);
      }
    } else if (inflight.get(mk) === cur) {
      inflight.delete(mk);
      logErr("inflight-stale", { part: key, stage: "source-wait" }, new Error("inflight older than read limit"), env, deps);
    }
  }
  const ent = { at: now, owner: deps, p: null };
  ent.p = readTable(env, key, deps, mk, cfg).finally(() => {
    if (inflight.get(mk) === ent) inflight.delete(mk);
  });
  inflight.set(mk, ent);
  if (deps.waitUntil) {
    try {
      deps.waitUntil(ent.p.catch(() => {
      }));
    } catch (x) {
    }
  }
  return ent.p.then(lap("read"));
}
var _plantInflight = (env, key, p, at, owner) => srcKey(env, key, { now: () => at }).then(({ mk }) => {
  inflight.set(mk, { at, owner: owner || {}, p });
});
async function readTable(env, key, deps, mk, cfg) {
  const src = SOURCES(env)[key];
  if (!src || !src[0]) throw new Err(503, "source-not-configured");
  _stat.reads[key] = (_stat.reads[key] || 0) + 1;
  let rows;
  if (PRIVATE_SRC.has(key)) {
    const j = await relayCall(env, deps, { action: "table", source: key, ...RELAY_COLS[key] }, cfg || void 0);
    if (!Array.isArray(j.rows)) throw new Err(502, "source-error");
    rows = j.rows.map((x) => x.map(str));
  } else if (GVIZ_SRC.has(key)) {
    const g = await readGviz(env, key, deps, src);
    const t2 = { head: g.head, rows: g.rows, at: deps.now(), raw: true };
    memo.set(mk, t2);
    return t2;
  } else if (env.HUB_GS_URL && env.HUB_SHARED_SECRET) {
    rows = (await hubDataCall(env, deps, key)).rows.map((x) => x.map(str));
  } else {
    let r;
    try {
      r = await deps.fetch("https://docs.google.com/spreadsheets/d/" + src[0] + "/export?format=csv&gid=" + src[1], { redirect: "follow", signal: AbortSignal.timeout(SRC_TIMEOUT) });
    } catch (e) {
      const x = new Err(502, e && (e.name === "TimeoutError" || e.name === "AbortError") ? "source-timeout" : "source-unreachable");
      x.causeType = e && e.name;
      x.stage = "source-fetch";
      throw x;
    }
    if (!r.ok || !/text\/csv/.test(r.headers.get("content-type") || "")) throw new Err(502, r.status === 401 || r.status === 403 || r.ok ? "source-private" : "source-error");
    let body;
    try {
      body = await r.text();
    } catch (e) {
      const x = new Err(502, e && (e.name === "TimeoutError" || e.name === "AbortError") ? "source-timeout" : "source-unreachable");
      x.causeType = e && e.name;
      x.stage = "source-body";
      throw x;
    }
    rows = parseCsv(body);
  }
  if (!rows.length) {
    const x = new Err(502, "source-schema");
    x.empty = true;
    throw x;
  }
  const t = { head: rows[0].map(str), rows: rows.slice(1).filter((x) => x.some((c) => str(c) !== "")), at: deps.now() };
  memo.set(mk, t);
  return t;
}
var pick = (t, map, required) => {
  const idx = {};
  for (const k in map) {
    idx[k] = typeof map[k] === "number" ? map[k] : t.head.indexOf(map[k]);
    if (idx[k] < 0 && required.includes(k)) throw new Err(502, "source-schema", { missing: map[k] });
  }
  return t.rows.map((r) => {
    const o = {};
    for (const k in idx) o[k] = idx[k] < 0 ? "" : clean(r[idx[k]]);
    return o;
  });
};
function normDT(s, mdy) {
  s = str(s);
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(s), y, mo, d;
  if (m) [y, mo, d] = [m[1], m[2], m[3]];
  else {
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ ,]+(\d{1,2}):(\d{2}))?/.exec(s);
    if (!m) return "";
    [d, mo, y] = mdy ? [m[2], m[1], m[3]] : [m[1], m[2], m[3]];
  }
  if (+mo < 1 || +mo > 12 || +d < 1 || +d > 31) return "";
  if (+y > 2400) y = String(+y - 543);
  return y + "-" + mo.padStart(2, "0") + "-" + d.padStart(2, "0") + (m[4] ? " " + m[4].padStart(2, "0") + ":" + m[5] : "");
}
function dateOrder(vals) {
  let first = 0, second = 0;
  vals.forEach((v) => {
    const m = /^(\d{1,2})\/(\d{1,2})\/\d{4}/.exec(str(v));
    if (!m) return;
    if (+m[1] > 12) first++;
    if (+m[2] > 12) second++;
  });
  return first && second ? "mixed" : second ? "mdy" : first ? "dmy" : "";
}
var driveId = (u) => {
  const m = /(?:\/d\/|[?&]id=)([-\w]{20,})/.exec(str(u));
  return m ? m[1] : /^[-\w]{25,60}$/.test(str(u)) ? str(u) : "";
};
var images = (v) => str(v).split(/[\s,]+/).map((u) => driveId(u) || (/^https:\/\/(github\.com\/user-attachments\/assets\/|op\.mahidol\.ac\.th\/)[^\s"'<>]+$/.test(u) ? u : "")).filter(Boolean);
var knownImg = /* @__PURE__ */ new Set();
var privImg = /* @__PURE__ */ new Set();
var imgInflight = /* @__PURE__ */ new Map();
var savedImg = /* @__PURE__ */ new Set();
var imgSaveFailAt = -Infinity;
var IMG_ROWS_PER_STMT = 100;
var IMG_STMTS_PER_BATCH = 50;
async function remember(env, ids, deps) {
  const uniq = [...new Set(ids)].filter((i) => /^[-\w]{20,60}$/.test(i));
  uniq.forEach((i) => knownImg.add(i));
  const fresh = uniq.filter((i) => !savedImg.has(i));
  if (!fresh.length) return;
  const now = deps && deps.now ? deps.now() : Date.now();
  if (now - imgSaveFailAt >= 0 && now - imgSaveFailAt < 6e4) return;
  const tm = deps && deps.tm, t0 = Date.now(), at = Math.floor(Date.now()), stmts = [];
  for (let i = 0; i < fresh.length; i += IMG_ROWS_PER_STMT) {
    const part = fresh.slice(i, i + IMG_ROWS_PER_STMT);
    stmts.push(env.DB.prepare("INSERT OR IGNORE INTO imgids(id, at) VALUES " + part.map(() => "(?, " + at + ")").join(", ")).bind(...part));
  }
  let calls = 0;
  try {
    for (let i = 0; i < stmts.length; i += IMG_STMTS_PER_BATCH) {
      calls++;
      await env.DB.batch(stmts.slice(i, i + IMG_STMTS_PER_BATCH));
    }
    fresh.forEach((i) => savedImg.add(i));
    imgSaveFailAt = -Infinity;
  } catch (e) {
    imgSaveFailAt = now;
    if (tm) tm.d1err = 1;
  }
  if (tm) {
    tm.d1 += Date.now() - t0;
    tm.d1b += calls;
    tm.d1s += stmts.length;
  }
}
function persons(detail) {
  return str(detail).split(/\[คนที่\s*\d+\]/).map((s) => s.trim()).filter((s) => s && s !== "-").map((s) => {
    const f = {};
    s.split("|").forEach((p) => {
      const i = p.indexOf(":");
      if (i > 0) f[p.slice(0, i).trim()] = clean(p.slice(i + 1));
    });
    return { type: f["\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17"] || "", name: f["\u0E0A\u0E37\u0E48\u0E2D"] || "", symptom: f["\u0E2D\u0E32\u0E01\u0E32\u0E23"] || "", dead: /เสียชีวิต/.test(s) };
  });
}
var BUILD = {
  async staff(env, deps) {
    const t = await table(env, "staff", deps, 3e5);
    return pick(t, { name: "\u0E0A\u0E37\u0E48\u0E2D-\u0E2A\u0E01\u0E38\u0E25", position: "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07", code: "\u0E23\u0E2B\u0E31\u0E2A\u0E1E\u0E19\u0E31\u0E01\u0E07\u0E32\u0E19", phone: "\u0E40\u0E1A\u0E2D\u0E23\u0E4C\u0E42\u0E17\u0E23", photo: "URL_\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E_1", unit: "\u0E2B\u0E19\u0E48\u0E27\u0E22", head: "\u0E2B\u0E31\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E2B\u0E19\u0E48\u0E27\u0E22" }, ["name", "code"]).filter((r) => r.name);
  },
  async incidents(env, deps) {
    const t = await table(env, "incidents", deps);
    const rows = pick(t, {
      rec: "\u0E27\u0E31\u0E19\u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01",
      channel: "\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E32\u0E07\u0E23\u0E31\u0E1A\u0E41\u0E08\u0E49\u0E07",
      reporterType: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E1C\u0E39\u0E49\u0E41\u0E08\u0E49\u0E07",
      date: "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E40\u0E2B\u0E15\u0E38",
      time: "\u0E40\u0E27\u0E25\u0E32\u0E40\u0E01\u0E34\u0E14\u0E40\u0E2B\u0E15\u0E38",
      notified: "\u0E40\u0E27\u0E25\u0E32\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E41\u0E08\u0E49\u0E07",
      arrived: "\u0E40\u0E27\u0E25\u0E32\u0E40\u0E02\u0E49\u0E32\u0E16\u0E36\u0E07\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E40\u0E2B\u0E15\u0E38",
      place: "\u0E2A\u0E16\u0E32\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E40\u0E2B\u0E15\u0E38",
      ll: "\u0E1E\u0E34\u0E01\u0E31\u0E14 (Lat, Lng)",
      type: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C",
      vehicle1: "\u0E1E\u0E32\u0E2B\u0E19\u0E30\u0E04\u0E31\u0E19\u0E17\u0E35\u0E48 1",
      driver1: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E1C\u0E39\u0E49\u0E02\u0E31\u0E1A\u0E02\u0E35\u0E48\u0E04\u0E31\u0E19\u0E17\u0E35\u0E48 1",
      vehicle2: "\u0E04\u0E39\u0E48\u0E01\u0E23\u0E13\u0E35/\u0E1E\u0E32\u0E2B\u0E19\u0E30\u0E04\u0E31\u0E19\u0E17\u0E35\u0E48 2",
      driver2: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E1C\u0E39\u0E49\u0E02\u0E31\u0E1A\u0E02\u0E35\u0E48\u0E04\u0E31\u0E19\u0E17\u0E35\u0E48 2",
      damage: "\u0E01\u0E32\u0E23\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22\u0E02\u0E2D\u0E07\u0E17\u0E23\u0E31\u0E1E\u0E22\u0E4C\u0E2A\u0E34\u0E19",
      damageDetail: "\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14\u0E17\u0E23\u0E31\u0E1E\u0E22\u0E4C\u0E2A\u0E34\u0E19\u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22",
      hasInjured: "\u0E01\u0E32\u0E23\u0E21\u0E35\u0E1C\u0E39\u0E49\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A/\u0E1C\u0E39\u0E49\u0E1B\u0E48\u0E27\u0E22",
      injuredRaw: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E19\u0E40\u0E08\u0E47\u0E1A/\u0E1B\u0E48\u0E27\u0E22",
      pd: "\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14\u0E1C\u0E39\u0E49\u0E1A\u0E32\u0E14\u0E40\u0E08\u0E47\u0E1A/\u0E1B\u0E48\u0E27\u0E22\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14",
      cause: "\u0E2A\u0E32\u0E40\u0E2B\u0E15\u0E38\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C",
      transport: "\u0E27\u0E34\u0E18\u0E35\u0E01\u0E32\u0E23\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E22\u0E49\u0E32\u0E22",
      hospital: "\u0E2A\u0E48\u0E07\u0E15\u0E48\u0E2D\u0E2A\u0E16\u0E32\u0E19\u0E1E\u0E22\u0E32\u0E1A\u0E32\u0E25\u0E1B\u0E25\u0E32\u0E22\u0E17\u0E32\u0E07",
      detail: "\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21",
      img: "\u0E25\u0E34\u0E07\u0E01\u0E4C\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C",
      kpi: "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E2A\u0E23\u0E38\u0E1B KPI",
      id: "\u0E23\u0E2B\u0E31\u0E2A\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C",
      reporterUnit: "\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E07\u0E32\u0E19\u0E17\u0E35\u0E48\u0E41\u0E08\u0E49\u0E07",
      serviceArrived: "\u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E23\u0E16\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E40\u0E02\u0E49\u0E32\u0E16\u0E36\u0E07",
      hospitalArrived: "\u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E2A\u0E48\u0E07\u0E16\u0E36\u0E07\u0E2A\u0E16\u0E32\u0E19\u0E1E\u0E22\u0E32\u0E1A\u0E32\u0E25",
      summary: "AI \u0E2A\u0E23\u0E38\u0E1B\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19"
    }, ["date", "type"]);
    const out = rows.map((r, i) => {
      const ll = /(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/.exec(r.ll), d = normDT(r.date).slice(0, 10);
      const o = { ...r, id: r.id || "ROW-" + (i + 2), type: r.type || "\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17", date: d, rec: normDT(r.rec), lat: ll ? +ll[1] : null, lng: ll ? +ll[2] : null, injured: /^\d+$/.test(r.injuredRaw) ? +r.injuredRaw : null, persons: persons(r.pd), images: images(r.img) };
      delete o.ll;
      delete o.pd;
      delete o.img;
      delete o.injuredRaw;
      return o;
    }).filter((r) => r.date);
    await remember(env, out.flatMap((r) => r.images), deps);
    return out;
  },
  async lostfound(env, deps) {
    const t = await table(env, "lostfound", deps);
    const ALL = pick(t, { at: "Timestamp", ref: "RefCode", type: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17", name: "\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25", personType: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E1A\u0E38\u0E04\u0E04\u0E25", unit: "\u0E04\u0E13\u0E30/\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E07\u0E32\u0E19", phone: "\u0E40\u0E1A\u0E2D\u0E23\u0E4C\u0E42\u0E17\u0E23", date: "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E40\u0E2B\u0E15\u0E38", time: "\u0E40\u0E27\u0E25\u0E32", detail: "\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14", place: "\u0E2A\u0E16\u0E32\u0E19\u0E17\u0E35\u0E48", img: "URL \u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E", status: "\u0E2A\u0E16\u0E32\u0E19\u0E30", action: "\u0E01\u0E32\u0E23\u0E14\u0E33\u0E40\u0E19\u0E34\u0E19\u0E01\u0E32\u0E23", updatedAt: "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15" }, ["at", "ref", "type"]).map((r) => {
      const o = { ...r, at: normDT(r.at), date: normDT(r.date).slice(0, 10) || r.date, updatedAt: normDT(r.updatedAt) || r.updatedAt, images: images(r.img) };
      delete o.img;
      return o;
    });
    const out = lfRecords(t).map((x) => ({ ...ALL[x.idx], type: x.type, status: x.status, day: x.d, images: [...new Set(x.all.flatMap((i) => ALL[i].images))], ...x.all.length > 1 ? { srcRows: x.all.length, conf: x.conf } : {} })).filter((r) => r.at);
    await remember(env, out.flatMap((r) => r.images), deps);
    return out;
  },
  async areaPhotos(env, deps) {
    const out = pick(await table(env, "areaPhotos", deps), { date: "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48/\u0E40\u0E27\u0E25\u0E32", file: "\u0E0A\u0E37\u0E48\u0E2D\u0E44\u0E1F\u0E25\u0E4C", url: "\u0E25\u0E34\u0E07\u0E01\u0E4C\u0E20\u0E32\u0E1E", category: "\u0E2B\u0E21\u0E27\u0E14\u0E2B\u0E21\u0E39\u0E48" }, ["date", "url", "category"]).map((r) => ({ date: normDT(r.date) || r.date, file: r.file, category: r.category, images: images(r.url) })).filter((r) => r.images.length);
    await remember(env, out.flatMap((r) => r.images), deps);
    return out;
  },
  async radio(env, deps) {
    return pick(await table(env, "radio", deps), { at: "\u0E27\u0E31\u0E19\u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01", operator: "\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E28\u0E39\u0E19\u0E22\u0E4C\u0E27\u0E34\u0E17\u0E22\u0E38", unit: "\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E07\u0E32\u0E19\u0E17\u0E35\u0E48\u0E41\u0E08\u0E49\u0E07", reporter: "\u0E0A\u0E37\u0E48\u0E2D \u0E23\u0E1B\u0E20./\u0E1C\u0E39\u0E49\u0E41\u0E08\u0E49\u0E07", type: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C", place: "\u0E2A\u0E16\u0E32\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E40\u0E2B\u0E15\u0E38", detail: "\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14/\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21", action: "\u0E01\u0E32\u0E23\u0E14\u0E33\u0E40\u0E19\u0E34\u0E19\u0E01\u0E32\u0E23\u0E02\u0E2D\u0E07\u0E28\u0E39\u0E19\u0E22\u0E4C", status: "\u0E2A\u0E16\u0E32\u0E19\u0E30" }, ["at", "type"]).filter((r) => r.at).map((r) => ({ ...r, at: normDT(r.at) || r.at }));
  },
  async events(env, deps) {
    const t = await table(env, "events", deps);
    if (t.head[4] !== "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C" || t.head[6] !== "\u0E2A\u0E16\u0E32\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E40\u0E2B\u0E15\u0E38") throw new Err(502, "source-schema");
    const out = pick(t, { at: 0, unit: 3, type: 4, level: 5, place: 6, detail: 7, i1: 8, i2: 9, i3: 10 }, []).map((r) => ({ at: normDT(r.at, true) || r.at, unit: r.unit, type: r.type, level: r.level, place: r.place, detail: r.detail, images: images([r.i1, r.i2, r.i3].join(" ")) }));
    await remember(env, out.flatMap((r) => r.images), deps);
    return out;
  },
  async ruenthai(env, deps) {
    return pick(await table(env, "ruenthai", deps), {
      at: "Timestamp",
      ref: "Ref_Code",
      groupType: "Group_Type",
      group: "Group_Label",
      subType: "User_SubType",
      faculty: "Faculty_Dept",
      subUnit: "Sub_Unit_Project",
      carCount: "Car_Count",
      car1: "Car1_Type",
      car2: "Car2_Type",
      lpr: "LPR_Status",
      p1: "Car1_Plate",
      p2: "Car2_Plate"
    }, ["at", "ref", "groupType", "carCount"]).map((r) => ({
      at: normDT(r.at) || r.at,
      ref: r.ref,
      groupType: r.groupType,
      group: r.group,
      subType: r.subType,
      faculty: r.faculty,
      subUnit: r.subUnit,
      carCount: /^\d+$/.test(r.carCount) ? +r.carCount : null,
      carTypes: [r.car1, r.car2].filter(Boolean),
      plates: (r.p1 ? 1 : 0) + (r.p2 ? 1 : 0),
      lpr: r.lpr
    })).filter((r) => r.ref || r.at);
  },
  async gps(env, deps) {
    const out = pick(await table(env, "gps", deps), {
      id: "Report_Code",
      date: "Report_Date",
      time: "Report_Time",
      kind: "Report_Type",
      company: "Guard_Company",
      post: "Duty_Post",
      zone: "Zone",
      duty: "Duty",
      eventType: "Event_Type",
      severity: "Event_Severity",
      detail: "Report_Detail",
      lat: "Latitude",
      lng: "Longitude",
      accuracy: "GPS_Accuracy_M",
      distance: "Distance_From_Post_M",
      geo: "Geo_Status",
      gpsStatus: "GPS_Status",
      record: "Record_Status",
      photo: "Photo_File_ID"
    }, ["date", "record", "geo"]).map((r) => ({ ...r, date: normDT(r.date).slice(0, 10) || r.date, lat: r.lat === "" ? null : +r.lat, lng: r.lng === "" ? null : +r.lng, images: images(r.photo) }));
    out.forEach((r) => delete r.photo);
    await remember(env, out.flatMap((r) => r.images), deps);
    return out;
  }
};
var PUBLIC_STAFF = (env) => (r) => ({ name: r.name, position: r.position, phone: env.STAFF_INCLUDE_PHONE === "true" ? r.phone : "", photo: r.photo, unit: r.unit, isHead: r.head !== "" });
var cookieOf = (request) => {
  const m = new RegExp("(?:^|;\\s*)" + COOKIE + "=([A-Za-z0-9_-]{40,})").exec(request.headers.get("Cookie") || "");
  return m ? m[1] : "";
};
var setCookie = (v, maxAge) => COOKIE + "=" + v + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge;
async function session(request, env, deps) {
  const tok = cookieOf(request);
  if (!tok) return null;
  let row;
  try {
    row = await env.DB.prepare("SELECT staff, name, unit, role, exp FROM sessions WHERE id = ?").bind(await sha(tok)).first();
  } catch (e) {
    logErr("auth-d1-error", { stage: "auth" }, e, env, deps);
    const x = new Err(503, "auth-unavailable");
    x.causeType = e && e.name;
    throw x;
  }
  return row && row.exp > deps.now() ? row : null;
}
async function roleOf(env, staffHash) {
  for (const c of str(env.ADMIN_CODES).split(/[\s,]+/).filter(Boolean)) if ((await sha("staff:" + c)).slice(0, 32) === staffHash) return "admin";
  return "user";
}
async function healthOf(env, staffHash, role) {
  if (role === "admin") return true;
  for (const c of str(env.HEALTH_CODES).split(/[\s,]+/).filter(Boolean)) if ((await sha("staff:" + c)).slice(0, 32) === staffHash) return true;
  return false;
}
async function need(request, env, deps, admin) {
  const s = await session(request, env, deps);
  if (!s) throw new Err(401, "no-session");
  s.role = await roleOf(env, s.staff);
  s.health = await healthOf(env, s.staff, s.role);
  deps.health = s.health;
  if (admin && s.role !== "admin") throw new Err(403, "forbidden");
  return s;
}
function sameOrigin(request) {
  const o = request.headers.get("Origin");
  if (o && o !== new URL(request.url).origin) throw new Err(403, "bad-origin");
}
async function hit(env, key, ttlSec, deps) {
  const now = deps.now();
  await env.DB.prepare("INSERT INTO attempts(k, n, exp) VALUES(?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN exp < ?3 THEN 1 ELSE n + 1 END, exp = CASE WHEN exp < ?3 THEN ?2 ELSE exp END").bind(key, now + ttlSec * 1e3, now).run();
}
async function count(env, key, deps) {
  const r = await env.DB.prepare("SELECT n, exp FROM attempts WHERE k = ?").bind(key).first();
  return r && r.exp > deps.now() ? r.n : 0;
}
async function login(request, env, deps, net) {
  sameOrigin(request);
  const body = await request.json().catch(() => null), code = str(body && body.code);
  const ipKey = "login:" + (await sha(net.ip)).slice(0, 24);
  if (await count(env, ipKey, deps) >= 8 || await count(env, "login:all", deps) >= 200) throw new Err(429, "rate-limited");
  if (!/^\d{1,12}$/.test(code)) {
    await hit(env, ipKey, 600, deps);
    throw new Err(401, "invalid");
  }
  let staff;
  try {
    staff = await BUILD.staff(env, deps);
  } catch (e) {
    throw new Err(503, "verify-unavailable");
  }
  if (!staff.length) throw new Err(503, "verify-unavailable");
  let me = null;
  for (const r of staff) if (r.code === code) me = r;
  if (!me) {
    await hit(env, ipKey, 600, deps);
    await hit(env, "login:all", 3600, deps);
    throw new Err(401, "invalid");
  }
  const admins = str(env.ADMIN_CODES).split(/[\s,]+/).filter(Boolean), role = admins.includes(code) ? "admin" : "user";
  const tok = hex(crypto.getRandomValues(new Uint8Array(32))) + hex(crypto.getRandomValues(new Uint8Array(8))), hours = Math.min(Math.max(+env.SESSION_HOURS || 12, 1), 24), now = deps.now();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions WHERE exp < ?").bind(now),
    env.DB.prepare("DELETE FROM attempts WHERE exp < ?").bind(now),
    env.DB.prepare("INSERT INTO sessions(id, staff, name, unit, role, created, exp) VALUES(?, ?, ?, ?, ?, ?, ?)").bind(await sha(tok), (await sha("staff:" + code)).slice(0, 32), me.name, me.unit, role, now, now + hours * 36e5)
  ]);
  return json({ ok: true, user: { name: me.name, unit: me.unit, role, health: await healthOf(env, (await sha("staff:" + code)).slice(0, 32), role) } }, 200, { "set-cookie": setCookie(tok, hours * 3600) });
}
var LF_PRE = { LOS: "\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E2A\u0E39\u0E0D\u0E2B\u0E32\u0E22", FND: "\u0E1E\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07", PKP: "\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19" };
function lfRef(v) {
  const key = str(v).normalize("NFKC").replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g, "-").replace(/[\s\u200B-\u200D\uFEFF]/g, "").toUpperCase();
  if (!/[A-Z0-9\u0E01-\u0E2E]/.test(key) || /^ไม่มี/.test(key)) return { key: "", ok: false, d: "", type: "" };
  const m = /^([A-Z]{2,5})-(\d{2})(\d{2})(\d{2})-[A-Z0-9]{3,12}$/.exec(key), d = m ? "20" + m[2] + "-" + m[3] + "-" + m[4] : "", t = d ? /* @__PURE__ */ new Date(d + "T00:00:00Z") : null;
  const ok = !!t && !Number.isNaN(+t) && t.toISOString().slice(0, 10) === d;
  return { key, ok, d: ok ? d : "", type: ok ? LF_PRE[m[1]] || "" : "" };
}
var lfStamp = (s) => {
  const d = normDT(s), m = /:(\d{2}):(\d{2})\s*$/.exec(str(s));
  return d ? d + (m ? ":" + m[2] : "") : "";
};
function lfResolve(G, ref) {
  const last = G[G.length - 1], uniq = (k) => [...new Set(G.map((r) => str(r[k])))], conf = [], up = G.map((r) => lfStamp(r.upd)), mx = up.reduce((a, b) => b > a ? b : a, ""), top = G.filter((r, i) => up[i] === mx), newest = !!mx && new Set(top.map((r) => r.status)).size === 1, base = newest ? top[top.length - 1] : last;
  let type = base.type, status = base.status;
  if (uniq("type").length > 1) {
    const by = ref.type && uniq("type").includes(ref.type) ? "prefix" : "";
    if (by) type = ref.type;
    conf.push({ f: "type", by });
  }
  if (uniq("status").length > 1) conf.push({ f: "status", by: newest ? "updated" : "" });
  if (G.some((r) => r.at && ref.d && r.at.slice(0, 10) !== ref.d) && new Set(G.map((r) => (r.at || "").slice(0, 10))).size > 1) conf.push({ f: "date", by: "ref" });
  return { base, type, status, conf };
}
function lfRecords(nw) {
  const R = pick(nw, { at: "Timestamp", ref: "RefCode", type: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17", status: "\u0E2A\u0E16\u0E32\u0E19\u0E30", upd: "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15" }, ["ref", "type"]).map((r, idx) => ({ ...r, at: normDT(r.at), R: lfRef(r.ref), idx })), G = {}, out = [];
  R.forEach((r) => {
    if (r.R.ok) {
      if (G[r.R.key]) {
        G[r.R.key].push(r);
        return;
      }
      G[r.R.key] = [r];
    }
    out.push(r);
  });
  return out.map((r) => {
    const g = r.R.ok ? G[r.R.key] : [r], x = lfResolve(g, r.R);
    return { key: r.R.key, ok: r.R.ok, d: r.R.ok ? r.R.d : r.at.slice(0, 10), at: g.reduce((a, y) => y.at && (!a || y.at < a) ? y.at : a, ""), type: x.type, status: x.status, idx: x.base.idx, all: g.map((y) => y.idx), conf: x.conf };
  });
}
function lfMerge(tabs, nw) {
  const N = nw ? lfRecords(nw) : [], newFrom = N.reduce((a, r) => {
    const d = r.at.slice(0, 10);
    return d && (!a || d < a) ? d : a;
  }, ""), years = {}, rows = [], noRef = {}, empty = {}, byKey = {}, conflicts = [];
  let noYear = 0, wrongYear = 0, badRef = 0, dupRefs = 0, dupRows = 0, crossDiff = 0;
  const put = (y, source, r) => {
    const o = years[y] = years[y] || { year: y, source, rows: 0, ...empty[y] ? { tab: empty[y] } : {} };
    o.rows++;
    rows.push({ d: r.d, type: r.type, status: r.status });
    return o;
  }, beY = (d) => String(+d.slice(0, 4) + 543);
  const dup = (key, n2, conf, src) => {
    if (n2 > 1) {
      dupRefs++;
      dupRows += n2 - 1;
    }
    if (conf.length) conflicts.push({ ref: key, rows: n2, src, items: conf });
  };
  const good = {}, raw = {};
  N.forEach((r) => {
    if (r.ok) good[r.key] = r;
    else if (r.key) (raw[r.key] = raw[r.key] || []).push(r);
    if (r.ok) dup(r.key, r.all.length, r.conf, "LF_New");
  });
  tabs.forEach(({ be, t }) => {
    const byRef = t.head.includes("\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07"), L = !t.rows.length ? [] : pick(t, { date: "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01", type: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17", status: "\u0E2A\u0E16\u0E32\u0E19\u0E30", be: "\u0E1B\u0E35 \u0E1E.\u0E28.", ref: "\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07" }, ["date", "type", "status"]).map((r) => ({ ...r, d: normDT(r.date).slice(0, 10), R: lfRef(r.ref) })).filter((r) => r.d), G = {};
    const yOf = (r) => r.R.ok ? beY(r.R.d) : (/(\d{4})/.exec(r.be || "") || [])[1] || beY(r.d), own = L.filter((r) => yOf(r) === be);
    wrongYear += L.length - own.length;
    if (!own.length) {
      if (!newFrom || newFrom > +be - 543 + "-01-01") throw new Err(502, "source-empty");
      empty[be] = L.length ? "year" : "empty";
      return;
    }
    own.forEach((r) => {
      const y = be;
      if (!byRef) noRef[y] = true;
      if (r.R.ok) {
        if (G[r.R.key]) {
          G[r.R.key].push(r);
          return;
        }
        G[r.R.key] = [r];
        r.y = y;
      } else if (r.R.key) {
        const q = raw[r.R.key];
        if (q && q.length) q.shift().used = true;
      }
      if (!r.R.ok) put(y, "tab", r);
    });
    Object.keys(G).forEach((key) => {
      if (byKey[key]) return;
      const g = G[key], n2 = good[key], x = lfResolve(g, g[0].R);
      byKey[key] = true;
      if (n2) {
        if (n2.type !== x.type || n2.status !== x.status || x.conf.length) crossDiff++;
        if (g.length > 1 && n2.all.length < 2) dup(key, g.length, [], "tab");
      } else dup(key, g.length, x.conf, "tab");
      put(g[0].y, "tab", { d: g[0].R.d, type: n2 ? n2.type : x.type, status: n2 ? n2.status : x.status });
    });
  });
  N.forEach((r) => {
    if (!r.d) {
      noYear++;
      return;
    }
    if (r.used || r.ok && byKey[r.key]) return;
    const y = beY(r.d);
    if (noRef[y]) return;
    if (!r.ok) badRef++;
    const o = put(y, "LF_New", r);
    if (o.source === "tab") o.added = (o.added || 0) + 1;
  });
  return { rows, years: Object.keys(years).sort().map((y) => years[y]), noYear, newFrom, dupRefs, dupRows, crossDiff, wrongYear, badRef, conflicts };
}
var mapSt = { "\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19\u0E41\u0E25\u0E49\u0E27": "returned", "\u0E0A\u0E48\u0E27\u0E22\u0E2B\u0E32\u0E41\u0E25\u0E49\u0E27\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1E\u0E1A": "searching", "\u0E40\u0E08\u0E49\u0E32\u0E02\u0E2D\u0E07\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E32\u0E23\u0E31\u0E1A\u0E04\u0E37\u0E19": "unclaimed", "\u0E23\u0E2D\u0E14\u0E33\u0E40\u0E19\u0E34\u0E19\u0E01\u0E32\u0E23": "waiting" };
var STATS_SCOPES = { cctv: ["cctv"], all: ["incidents", "lostfound", "lostfoundYear", "gate", "studentMoto", "ruenthai", "anywheel", "cctv"], core: ["incidents", "lostfound", "lostfoundYear", "gate"], inc: ["incidents"], rest: ["lostfound", "lostfoundYear", "gate"], private: ["studentMoto", "ruenthai"], aw: ["anywheel"] };
var LKG_MAX = 7 * 864e5;
var lkgCfg = async (env, k, deps) => STATS_SCHEMA + "-" + cacheEpoch + "|" + (await srcKey(env, PART_SRC[k], deps)).mk;
async function lkgGet(env, k, cfg, now, deps) {
  try {
    const r = await env.DB.prepare("SELECT at, frag FROM stats_lkg WHERE k = ? AND cfg = ?").bind(k, cfg).first();
    if (!r || typeof r.at !== "number" || !(now - r.at >= 0 && now - r.at <= LKG_MAX)) return null;
    const f = JSON.parse(r.frag);
    return f && typeof f === "object" && !Array.isArray(f) ? { at: r.at, frag: f } : null;
  } catch (e) {
    logErr("lkg-read-error", { part: k, stage: "lkg-read" }, e, env, deps);
    return null;
  }
}
async function lkgPut(env, k, cfg, at, frag, deps) {
  try {
    await env.DB.prepare("INSERT INTO stats_lkg(k, cfg, at, frag) VALUES(?, ?, ?, ?) ON CONFLICT(k) DO UPDATE SET cfg = excluded.cfg, at = excluded.at, frag = excluded.frag WHERE excluded.at >= stats_lkg.at OR excluded.cfg <> stats_lkg.cfg").bind(k, cfg, at, JSON.stringify(frag)).run();
    return true;
  } catch (e) {
    logErr("lkg-write-error", { part: k, stage: "lkg-write" }, e, env, deps);
    return false;
  }
}
var STATS_TTL = 12e4;
var STATS_SCHEMA = "s13";
var PART_SRC = { cctv: "cctv", incidents: "incidents", lostfound: "lostfound", lostfoundYear: "lfYear", gate: "gate", studentMoto: "studentMoto", ruenthai: "ruenthai", anywheel: "anywheel" };
var cacheEpoch = 0;
var hashStr = (t) => {
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = (h << 5) + h + t.charCodeAt(i) >>> 0;
  return h.toString(36);
};
async function liveStats(env, deps, scope) {
  const sc = scope || "all", names = Array.isArray(sc) ? sc.filter((k) => STATS_SCOPES.all.includes(k)) : Object.prototype.hasOwnProperty.call(STATS_SCOPES, sc) ? STATS_SCOPES[sc] : null;
  if (!names) throw new Err(400, "bad-scope");
  const now = deps.now(), stamp = bkk(now), res = { ok: true, checkedAt: stamp, scope: Array.isArray(sc) ? "parts" : sc, errors: {}, sourceReadAt: {} }, P = {};
  P.anywheel = async (out) => {
    const t = await table(env, "anywheel", deps), a = awAggregate(t);
    out.anywheel = { status: "connected", source: "Sheet \u201C\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 Anywheel new\u201D \u2192 \u0E41\u0E17\u0E47\u0E1A \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E23\u0E32\u0E22\u0E27\u0E31\u0E19 (\u0E04\u0E2D\u0E25\u0E31\u0E21\u0E19\u0E4C \u0E40\u0E14\u0E37\u0E2D\u0E19 \xB7 \u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E23\u0E31\u0E49\u0E07 \xB7 \u0E23\u0E30\u0E22\u0E30\u0E17\u0E32\u0E07 (\u0E01\u0E21.) \xB7 \u0E40\u0E27\u0E25\u0E32\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19(\u0E19\u0E32\u0E17\u0E35))", readAt: bkk(t.at), updated: a.lastDate || a.lastMonth, lastDate: a.lastDate, firstMonth: a.firstMonth, lastMonth: a.lastMonth, rowsTotal: a.quality.rowsTotal, quality: a.quality, monthly: a.monthly, notes: awNotes(a) };
    return t.at;
  };
  P.incidents = async (out) => {
    const at = (await table(env, "incidents", deps)).at, rd = bkk(at), rows = await BUILD.incidents(env, deps), by = {}, mon = {}, daily = {};
    let inj = 0, last = "", lastRec = "";
    rows.forEach((r) => {
      const m = r.date.slice(0, 7), n2 = r.injured || 0;
      (by[r.type] = by[r.type] || { type: r.type, count: 0, injuredOrIll: 0 }).count++;
      by[r.type].injuredOrIll += n2;
      inj += n2;
      (mon[m] = mon[m] || {})[r.type] = (mon[m][r.type] || 0) + 1;
      const k = r.date + "|" + r.type;
      (daily[k] = daily[k] || { date: r.date, type: r.type, count: 0, injured: 0 }).count++;
      daily[k].injured += n2;
      if (r.injured == null && r.hasInjured === "\u0E21\u0E35") daily[k].unk = (daily[k].unk || 0) + 1;
      if (r.date > last) last = r.date;
      if (r.rec > lastRec) lastRec = r.rec;
    });
    const months = Object.keys(mon).sort();
    out.incidents = { total: rows.length, injuredTotal: inj, byType: Object.values(by), monthly: months.map((m) => ({ month: m, byType: mon[m] })), range: { from: rows.reduce((a, r) => r.date < a ? r.date : a, "9999"), to: last }, updated: lastRec || last };
    out.incidentsDaily = { rows: Object.values(daily).sort((a, b) => a.date + a.type < b.date + b.type ? -1 : 1), checkedAt: rd, lastEntry: last, lastRecordedAt: lastRec, complete: true, source: "\u0E10\u0E32\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E07\u0E32\u0E19\u0E08\u0E23\u0E32\u0E08\u0E23 \u2192 \u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C (\u0E2D\u0E48\u0E32\u0E19\u0E1C\u0E48\u0E32\u0E19\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25)" };
    return at;
  };
  P.lostfound = async (out) => {
    const t = await table(env, "lostfound", deps), rd = bkk(t.at);
    pick(t, { at: "Timestamp" }, ["at"]);
    const rows = lfRecords(t).filter((r) => r.d), day = {};
    let last = "";
    rows.forEach((r) => {
      const d = r.d, o = day[d] = day[d] || { date: d, lost: 0, found: 0, returnForms: 0 };
      if (r.type === "\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E2A\u0E39\u0E0D\u0E2B\u0E32\u0E22") o.lost++;
      else if (r.type === "\u0E1E\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07") o.found++;
      else if (r.type === "\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19") o.returnForms++;
      if (r.at > last) last = r.at;
    });
    const ds = Object.keys(day).sort();
    out.lostfoundDaily = { from: ds[0] || "", rows: ds.map((d) => day[d]), checkedAt: rd, lastEntry: last.slice(0, 10), lastRecordedAt: last, complete: true, source: "Sheet \u0E41\u0E08\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E2B\u0E32\u0E22 \u2192 LF_New (\u0E2D\u0E48\u0E32\u0E19\u0E1C\u0E48\u0E32\u0E19\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25)" };
    return t.at;
  };
  P.lostfoundYear = async (out) => {
    let fillErr = "", nw = null;
    const keys = Object.keys(LF_YEARS);
    const [tabs] = await Promise.all([
      Promise.all(keys.map((k) => table(env, k, deps).catch((e) => {
        if (e && e.empty) return { head: [], rows: [], at: deps.now() };
        throw e;
      }))),
      table(env, "lostfound", deps).then((t) => {
        nw = t;
      }, (e) => {
        fillErr = e instanceof Err ? e.code : "internal";
      })
    ]);
    try {
      if (nw) lfRecords(nw);
    } catch (e) {
      nw = null;
      fillErr = e.code;
    }
    const { rows, years, newFrom, ...Q } = lfMerge(tabs.map((t, i) => ({ be: (/^lfYear(\d{4})$/.exec(keys[i]) || [])[1] || "2569", t })), nw), at = Math.min(...tabs.map((t) => t.at), ...nw ? [nw.at] : []);
    const rd = bkk(at), byType = {}, byStatus = {}, mon = {}, st = {}, day = {};
    let last = "";
    rows.forEach((x) => {
      const r = { m: x.d.slice(0, 7), d: x.d, type: x.type || "(\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17)", status: x.status };
      byType[r.type] = (byType[r.type] || 0) + 1;
      const s = r.status || "(\u0E27\u0E48\u0E32\u0E07)";
      byStatus[s] = (byStatus[s] || 0) + 1;
      (mon[r.m] = mon[r.m] || {})[r.type] = (mon[r.m][r.type] || 0) + 1;
      const dd = day[r.d] = day[r.d] || { date: r.d, lost: 0, found: 0, returnForms: 0 };
      if (r.type === "\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E2A\u0E39\u0E0D\u0E2B\u0E32\u0E22") dd.lost++;
      else if (r.type === "\u0E1E\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E02\u0E2D\u0E07") dd.found++;
      else if (r.type === "\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19") dd.returnForms++;
      const o = st[r.m] = st[r.m] || { month: r.m, returned: 0, searching: 0, unclaimed: 0, waiting: 0, blank: 0 };
      o[mapSt[r.status] || "blank"]++;
      if (r.m > last) last = r.m;
    });
    const months = Object.keys(mon).sort();
    out.lostfound = { total: rows.length, byType, byStatus, returned: byStatus["\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E37\u0E19\u0E41\u0E25\u0E49\u0E27"] || 0, monthly: months.map((m) => ({ month: m, byType: mon[m] })), daily: Object.keys(day).sort().map((d) => day[d]), years, quality: { ...Q, conflicts: Q.conflicts.slice(0, 50), conflictN: Q.conflicts.length, openN: Q.conflicts.filter((c) => c.items.some((i) => !i.by)).length, fillErr, newFrom }, range: { from: months[0] || "", to: last }, updated: rd, readAt: rd };
    out.lostfoundStatus = { monthly: months.map((m) => st[m]), total: rows.length };
    return at;
  };
  P.gate = async (out) => {
    const t = await table(env, "gate", deps), di = t.head.indexOf("\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E02\u0E2D\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25"), ri = t.head.indexOf("\u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E40\u0E02\u0E49\u0E32\u0E23\u0E30\u0E1A\u0E1A");
    if (di < 0) throw new Err(502, "source-schema");
    const cols = (p) => t.head.map((h, i) => h.startsWith(p) ? i : -1).filter((i) => i >= 0), C = cols("\u0E23\u0E16\u0E22\u0E19\u0E15\u0E4C \u0E1B\u0E23\u0E30\u0E15\u0E39"), M = cols("\u0E21\u0E2D\u0E44\u0E0B\u0E04\u0E4C \u0E1B\u0E23\u0E30\u0E15\u0E39"), N = cols("\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01 \u0E1B\u0E23\u0E30\u0E15\u0E39");
    if (!C.length || !M.length || !N.length) throw new Err(502, "source-schema");
    const val = (r, i) => {
      const x = str(r[i]).replace(/,/g, "");
      return /^\d+(\.\d+)?$/.test(x) ? +x : null;
    }, sum2 = (r, ix) => ix.reduce((a, i) => a + (val(r, i) || 0), 0), blankDay = [], ALL = [...C, ...M, ...N], Q = { blanks: 0, texts: 0 }, gname = (i) => (/ประตู\s*(.+)$/.exec(t.head[i]) || [])[1] || String(i), gates = [...new Set([...C, ...M, ...N].map(gname))].sort(), per = (r, ix) => gates.map((g) => {
      const i = ix.find((x) => gname(x) === g);
      return i == null ? null : val(r, i);
    }), day = {}, seen = {}, order = ri < 0 ? "" : dateOrder(t.rows.map((r) => r[ri]));
    let rec = "";
    t.rows.forEach((r) => {
      const d = normDT(r[di]).slice(0, 10);
      if (!d || d === "2026-09-16" || d === "2026-09-17") return;
      const none = ALL.filter((i) => val(r, i) == null);
      if (none.length === ALL.length) {
        blankDay.push(d);
        return;
      }
      Q.blanks += none.length;
      Q.texts += none.filter((i) => str(r[i]) !== "").length;
      day[d] = { date: d, cars: sum2(r, C), motorcycles: sum2(r, M), noHelmet: sum2(r, N), c: per(r, C), m: per(r, M), h: per(r, N) };
      const x = ri < 0 || order === "mixed" ? "" : normDT(r[ri], order === "mdy");
      if (x > rec) rec = x;
      (seen[d] = seen[d] || []).push({ rec: x, cars: day[d].cars, motorcycles: day[d].motorcycles, noHelmet: day[d].noHelmet, c: day[d].c, m: day[d].m, h: day[d].h });
    });
    const daily = Object.keys(day).sort().map((d) => day[d]), mon = {};
    daily.forEach((d) => {
      const o = mon[d.date.slice(0, 7)] = mon[d.date.slice(0, 7)] || { month: d.date.slice(0, 7), days: 0, cars: 0, motorcycles: 0, noHelmet: 0 };
      o.days++;
      o.cars += d.cars;
      o.motorcycles += d.motorcycles;
      o.noHelmet += d.noHelmet;
    });
    if (!daily.length) throw new Err(502, "source-schema");
    const dups = Object.keys(seen).filter((d) => seen[d].length > 1).sort();
    out.gate = { gates, quality: { duplicateDates: dups, duplicates: dups.map((d) => ({ date: d, rows: seen[d].map((r, i) => ({ ...r, used: i === seen[d].length - 1 })) })), blankDates: blankDay.filter((d) => !day[d]).sort(), blankCells: Q.blanks, textCells: Q.texts }, daily, monthly: Object.values(mon), days: daily.length, totals: daily.reduce((a, d) => ({ cars: a.cars + d.cars, motorcycles: a.motorcycles + d.motorcycles, noHelmet: a.noHelmet + d.noHelmet }), { cars: 0, motorcycles: 0, noHelmet: 0 }), range: { from: daily[0].date, to: daily[daily.length - 1].date }, updated: rec || daily[daily.length - 1].date, readAt: bkk(t.at) };
    return t.at;
  };
  P.studentMoto = async (out) => {
    const t = await table(env, "studentMoto", deps);
    out.studentMoto = studentMotoSummary(t, bkk(t.at));
    return t.at;
  };
  P.cctv = async (out) => {
    const t = await table(env, "cctv", deps), a = cctvAggregate(t), q = a.quality;
    out.cctv = {
      status: "connected",
      source: "Sheet \u201CCCTV Request System - \u0E21\u0E2B\u0E32\u0E27\u0E34\u0E17\u0E22\u0E32\u0E25\u0E31\u0E22\u0E21\u0E2B\u0E34\u0E14\u0E25\u201D \u0E41\u0E17\u0E47\u0E1A \u201CCCTV_Requests\u201D (\u0E2D\u0E48\u0E32\u0E19\u0E1C\u0E48\u0E32\u0E19\u0E15\u0E31\u0E27\u0E01\u0E25\u0E32\u0E07 \xB7 \u0E40\u0E09\u0E1E\u0E32\u0E30\u0E04\u0E2D\u0E25\u0E31\u0E21\u0E19\u0E4C\u0E2A\u0E16\u0E34\u0E15\u0E34)",
      readAt: bkk(t.at),
      ...a,
      definition: "\u0E04\u0E33\u0E02\u0E2D = \u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07 (refCode) \u0E44\u0E21\u0E48\u0E0B\u0E49\u0E33 \xB7 \u0E40\u0E14\u0E37\u0E2D\u0E19 = \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E33\u0E02\u0E2D (timestamp \u0E40\u0E27\u0E25\u0E32\u0E44\u0E17\u0E22) \xB7 \u0E1C\u0E25\u0E15\u0E23\u0E27\u0E08\u0E20\u0E32\u0E1E\u0E08\u0E32\u0E01\u0E04\u0E2D\u0E25\u0E31\u0E21\u0E19\u0E4C \u201C\u0E1E\u0E1A\u0E20\u0E32\u0E1E/\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E20\u0E32\u0E1E\u201D (\u0E27\u0E48\u0E32\u0E07 = \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E23\u0E30\u0E1A\u0E38 \u0E44\u0E21\u0E48\u0E16\u0E37\u0E2D\u0E27\u0E48\u0E32\u0E44\u0E21\u0E48\u0E1E\u0E1A)",
      notes: [
        q.noRef || q.duplicateRef || q.dateFromRef || q.noDate ? "\u0E15\u0E23\u0E27\u0E08\u0E04\u0E38\u0E13\u0E20\u0E32\u0E1E: " + [q.noRef && "\u0E41\u0E16\u0E27\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07 " + q.noRef + " (\u0E44\u0E21\u0E48\u0E19\u0E31\u0E1A)", q.duplicateRef && "\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07\u0E0B\u0E49\u0E33 " + q.duplicateRef + " (\u0E19\u0E31\u0E1A\u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27)", q.dateFromRef && "\u0E43\u0E0A\u0E49\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E08\u0E32\u0E01\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07 " + q.dateFromRef, q.noDate && "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 " + q.noDate + " (\u0E19\u0E31\u0E1A\u0E43\u0E19\u0E22\u0E2D\u0E14\u0E23\u0E27\u0E21 \u0E44\u0E21\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E23\u0E32\u0E22\u0E40\u0E14\u0E37\u0E2D\u0E19)"].filter(Boolean).join(" \xB7 ") : "\u0E15\u0E23\u0E27\u0E08\u0E04\u0E38\u0E13\u0E20\u0E32\u0E1E: " + q.rowsTotal + " \u0E41\u0E16\u0E27 \u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07\u0E44\u0E21\u0E48\u0E0B\u0E49\u0E33 \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E04\u0E23\u0E1A\u0E17\u0E38\u0E01\u0E41\u0E16\u0E27",
        (a.byUnit["MLC"] || 0) + (a.byUnit["LA"] || 0) + (a.byUnit["PMH"] || 0) ? "\u0E21\u0E35\u0E04\u0E33\u0E02\u0E2D\u0E02\u0E2D\u0E07\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E07\u0E32\u0E19 MLC / LA / PMH \u0E43\u0E19\u0E41\u0E17\u0E47\u0E1A\u0E19\u0E35\u0E49" : "\u0E04\u0E33\u0E02\u0E2D\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E1E\u0E37\u0E49\u0E19\u0E17\u0E35\u0E48\u0E2A\u0E48\u0E27\u0E19\u0E01\u0E25\u0E32\u0E07 \xB7 \u0E41\u0E17\u0E47\u0E1A MLC / \u0E2D\u0E32\u0E04\u0E32\u0E23\u0E2A\u0E34\u0E23\u0E34\u0E27\u0E34\u0E17\u0E22\u0E32 / \u0E21\u0E2B\u0E34\u0E14\u0E25\u0E2A\u0E34\u0E17\u0E18\u0E32\u0E04\u0E32\u0E23 \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E04\u0E33\u0E02\u0E2D (\u0E23\u0E38\u0E48\u0E19\u0E41\u0E22\u0E01\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E07\u0E32\u0E19\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1B\u0E34\u0E14\u0E43\u0E0A\u0E49)"
      ]
    };
    return t.at;
  };
  P.ruenthai = async (out) => {
    const t = await table(env, "ruenthai", deps);
    out.ruenthai = ruenthaiSummary(t, bkk(t.at));
    return t.at;
  };
  const rc = names.some((k) => PRIVATE_SRC.has(PART_SRC[k])) ? await relayCfg(env, deps) : null;
  const cfgKey = STATS_SCHEMA + "-" + RELAY_VERSION + "-" + cacheEpoch + "-" + hashStr(JSON.stringify(SOURCES(env)) + "|" + (rc ? rc.rev : "") + "|" + str(env.HUB_GS_URL));
  await Promise.all(names.map(async (k) => {
    let stage = "cache-read";
    try {
      const ck = deps.cache ? new Request("https://stats-cache.mu-traffic-hub.internal/" + cfgKey + "/" + k) : null, mem = await memoOf(env, PART_SRC[k], deps);
      if (ck && !(mem && now - mem.at < STATS_TTL)) {
        const h = await deps.cache.match(ck).catch(() => null), j = h ? await h.json().catch(() => null) : null;
        if (j && j.frag && now - j.at >= 0 && now - j.at < STATS_TTL) {
          Object.assign(res, j.frag);
          res.sourceReadAt[k] = bkk(j.at);
          return;
        }
      }
      stage = "source";
      await table(env, PART_SRC[k], deps);
      stage = "transform";
      const frag = {}, at = await P[k](frag);
      Object.assign(res, frag);
      res.sourceReadAt[k] = bkk(at);
      stage = "lkg-write";
      try {
        const w = lkgCfg(env, k, deps).then((c) => lkgPut(env, k, c, at, frag, deps)).catch((e) => {
          logErr("lkg-write-error", { part: k, stage: "lkg-cfg" }, e, env, deps);
          return false;
        });
        if (deps.waitUntil) deps.waitUntil(w);
        else await w;
      } catch (e) {
        logErr("lkg-write-error", { part: k, stage }, e, env, deps);
      }
      if (ck) {
        try {
          await deps.cache.put(ck, new Response(JSON.stringify({ at, frag }), { headers: { "content-type": "application/json", "cache-control": "max-age=" + Math.max(1, Math.round((STATS_TTL - (deps.now() - at)) / 1e3)) } }));
        } catch (e) {
          logErr("stats-cache-write-error", { part: k, stage: "cache-write" }, e, env, deps);
        }
      }
    } catch (e) {
      res.errors[k] = e instanceof Err ? e.code : "internal";
      delete res.sourceReadAt[k];
      logErr("stats-part-error", { part: k, scope: res.scope, stage }, e, env, deps);
      (res.diag || (res.diag = {}))[k] = { stage, type: e && e.name ? String(e.name).slice(0, 40) : "unknown" };
      let l = null;
      try {
        l = await lkgGet(env, k, await lkgCfg(env, k, deps), deps.now(), deps);
      } catch (x) {
        logErr("lkg-read-error", { part: k, stage: "lkg-cfg" }, x, env, deps);
      }
      if (l) {
        Object.assign(res, l.frag);
        (res.stale || (res.stale = {}))[k] = { at: bkk(l.at), error: res.errors[k] };
      }
    }
  }));
  return res;
}
var without = (o, ks) => {
  const r = { ...o };
  ks.forEach((k) => delete r[k]);
  return r;
};
function generalStats(r) {
  const o = { ...r, view: "general" };
  delete o.diag;
  o.errors = Object.fromEntries(Object.keys(r.errors || {}).map((k) => [k, "unavailable"]));
  if (r.stale) o.stale = Object.fromEntries(Object.entries(r.stale).map(([k, x]) => [k, { at: x.at }]));
  if (r.gate) o.gate = { ...r.gate, quality: { hold: globalThis.HUB_METRICS.holdOf(r.gate) } };
  if (r.lostfound) {
    const q = r.lostfound.quality || {};
    o.lostfound = { ...r.lostfound, quality: { fillErr: q.fillErr ? "unavailable" : "", newFrom: q.newFrom }, years: (r.lostfound.years || []).map((y) => ({ year: y.year, source: y.source })) };
  }
  if (r.anywheel) o.anywheel = without(r.anywheel, ["quality", "notes", "rowsTotal"]);
  if (r.cctv) o.cctv = without(r.cctv, ["quality", "notes", "definition"]);
  if (r.studentMoto) o.studentMoto = without(r.studentMoto, ["duplicateRefs", "rowsWithoutRef", "rowsNoCount", "rowsCountMismatch", "definition"]);
  if (r.ruenthai) o.ruenthai = without(r.ruenthai, ["duplicateRefs", "rowsWithoutRef", "rowsCarMismatch", "definition"]);
  for (const k of ["cctv", "studentMoto", "ruenthai"]) if (o[k] && o[k].source) o[k].source = str(o[k].source).replace(/\s*\([^()]*(?:ตัวกลาง|gid)[^()]*\)/g, "").replace(/\s*·?\s*(?:อ่านผ่านตัวกลาง|gid \d+)[^·]*/g, "");
  if (r.incidentsDaily) o.incidentsDaily = { ...r.incidentsDaily, rows: r.incidentsDaily.rows.map((x) => without(x, ["unk"])) };
  return o;
}
var generalRows = (k, rows) => k === "lostfound" ? rows.map((r) => without(r, ["srcRows", "conf"])) : rows;
var generalCode = (code) => /^(source|relay)-/.test(code) ? "unavailable" : code;
var cnt = (o, k) => {
  k = str(k) || "(\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38)";
  o[k] = (o[k] || 0) + 1;
};
var topN = (o, n2) => {
  const ks = Object.keys(o).sort((a, b) => o[b] - o[a]);
  const r = {};
  ks.slice(0, n2).forEach((k) => {
    r[k] = o[k];
  });
  if (ks.length > n2) r["\u0E2D\u0E37\u0E48\u0E19 \u0E46 (" + (ks.length - n2) + " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23)"] = ks.slice(n2).reduce((a, k) => a + o[k], 0);
  return r;
};
function studentMotoSummary(t, checkedAt) {
  const P = pick(t, { at: "Timestamp", ref: "RefCode", campus: "\u0E27\u0E34\u0E17\u0E22\u0E32\u0E40\u0E02\u0E15", faculty: "\u0E04\u0E13\u0E30/\u0E2A\u0E16\u0E32\u0E1A\u0E31\u0E19/\u0E2A\u0E48\u0E27\u0E19\u0E07\u0E32\u0E19", type: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32", level: "\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E28\u0E36\u0E01\u0E29\u0E32", engine: "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E22\u0E19\u0E15\u0E4C", n: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16", p1: "\u0E23\u0E161_\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19", p2: "\u0E23\u0E162_\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19", p3: "\u0E23\u0E163_\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19" }, ["ref", "n"]);
  const seen = /* @__PURE__ */ new Set(), by = { campus: {}, faculty: {}, type: {}, level: {}, engine: {}, month: {} };
  let dup = 0, noRef = 0, declared = 0, plates = 0, mismatch = 0, noCount = 0, from = "", to = "";
  P.forEach((r) => {
    if (!r.ref) {
      if (Object.values(r).some((v) => str(v) !== "")) noRef++;
      return;
    }
    if (seen.has(r.ref)) {
      dup++;
      return;
    }
    seen.add(r.ref);
    const d = normDT(r.at), k = (r.p1 ? 1 : 0) + (r.p2 ? 1 : 0) + (r.p3 ? 1 : 0), n2 = /^\d+$/.test(str(r.n)) ? +r.n : null;
    plates += k;
    if (n2 == null) noCount++;
    else {
      declared += n2;
      if (n2 !== k) mismatch++;
    }
    cnt(by.campus, r.campus);
    cnt(by.faculty, r.faculty);
    cnt(by.type, r.type);
    cnt(by.level, r.level);
    cnt(by.engine, r.engine);
    if (d) {
      cnt(by.month, d.slice(0, 7));
      if (!from || d < from) from = d;
      if (d > to) to = d;
    }
  });
  return {
    registrations: seen.size,
    vehiclesDeclared: declared,
    platesFilled: plates,
    rowsCountMismatch: mismatch,
    rowsNoCount: noCount,
    duplicateRefs: dup,
    rowsWithoutRef: noRef,
    byCampus: by.campus,
    byFaculty: topN(by.faculty, 12),
    byStudentType: by.type,
    byLevel: by.level,
    byEngine: by.engine,
    monthly: Object.keys(by.month).sort().map((m) => ({ month: m, count: by.month[m] })),
    range: { from: from.slice(0, 10), to: to.slice(0, 10) },
    lastEntry: to,
    checkedAt,
    definition: "1 RefCode = 1 \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19 (RefCode \u0E0B\u0E49\u0E33\u0E19\u0E31\u0E1A\u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27 \xB7 \u0E41\u0E16\u0E27\u0E44\u0E21\u0E48\u0E21\u0E35 RefCode \u0E44\u0E21\u0E48\u0E19\u0E31\u0E1A) \xB7 \u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16\u0E41\u0E22\u0E01\u0E40\u0E1B\u0E47\u0E19 \u201C\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01\u0E43\u0E19\u0E0A\u0E48\u0E2D\u0E07\u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16\u201D \u0E41\u0E25\u0E30 \u201C\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E23\u0E161\u20133 \u0E17\u0E35\u0E48\u0E21\u0E35\u0E04\u0E48\u0E32\u201D",
    source: "MU \u0E10\u0E32\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30 \u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32 \u0E21.\u0E21\u0E2B\u0E34\u0E14\u0E25 \u2192 Registrations_Motorcycle (gid 1304328494)"
  };
}
function ruenthaiSummary(t, checkedAt) {
  const P = pick(t, { at: "Timestamp", ref: "Ref_Code", gt: "Group_Type", gl: "Group_Label", sub: "User_SubType", fac: "Faculty_Dept", unit: "Sub_Unit_Project", n: "Car_Count", c1: "Car1_Type", c2: "Car2_Type", lpr: "LPR_Status", p1: "Car1_Plate", p2: "Car2_Plate" }, ["ref", "gt", "n"]);
  const seen = /* @__PURE__ */ new Set(), by = { group: {}, sub: {}, fac: {}, unit: {}, car: {}, lpr: {}, day: {} };
  let dup = 0, noRef = 0, declared = 0, typed = 0, plates = 0, mismatch = 0, from = "", to = "";
  P.forEach((r) => {
    if (!r.ref) {
      if (Object.values(r).some((v) => str(v) !== "")) noRef++;
      return;
    }
    if (seen.has(r.ref)) {
      dup++;
      return;
    }
    seen.add(r.ref);
    const d = normDT(r.at), n2 = /^\d+$/.test(str(r.n)) ? +r.n : 0, types = [r.c1, r.c2].filter(Boolean), pl = (r.p1 ? 1 : 0) + (r.p2 ? 1 : 0);
    declared += n2;
    typed += types.length;
    plates += pl;
    if (n2 !== Math.max(types.length, pl)) mismatch++;
    cnt(by.group, r.gl || "\u0E01\u0E25\u0E38\u0E48\u0E21 " + r.gt);
    cnt(by.sub, r.sub);
    cnt(by.fac, r.fac);
    cnt(by.unit, r.unit);
    types.forEach((x) => cnt(by.car, x));
    cnt(by.lpr, r.lpr);
    if (d) {
      cnt(by.day, d.slice(0, 10));
      if (!from || d < from) from = d;
      if (d > to) to = d;
    }
  });
  return {
    surveys: seen.size,
    carsDeclared: declared,
    carTypesFilled: typed,
    platesFilled: plates,
    rowsCarMismatch: mismatch,
    duplicateRefs: dup,
    rowsWithoutRef: noRef,
    byGroup: by.group,
    bySubType: by.sub,
    byFaculty: topN(by.fac, 15),
    bySubUnit: topN(by.unit, 15),
    byCarType: by.car,
    byLpr: by.lpr,
    daily: Object.keys(by.day).sort().map((d) => ({ date: d, count: by.day[d] })),
    range: { from: from.slice(0, 10), to: to.slice(0, 10) },
    lastEntry: to,
    checkedAt,
    definition: "1 Ref_Code = 1 \u0E41\u0E1A\u0E1A\u0E2A\u0E33\u0E23\u0E27\u0E08\u0E17\u0E35\u0E48\u0E2A\u0E48\u0E07 (\u0E0B\u0E49\u0E33\u0E19\u0E31\u0E1A\u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27) \xB7 \u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E16 = \u0E1C\u0E25\u0E23\u0E27\u0E21 Car_Count \u0E41\u0E22\u0E01\u0E08\u0E32\u0E01\u0E0A\u0E48\u0E2D\u0E07\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E23\u0E16/\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01 \xB7 \u0E41\u0E16\u0E27\u0E17\u0E35\u0E48 Car_Count \u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E40\u0E1B\u0E47\u0E19 \u201C\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E19\u201D \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E41\u0E01\u0E49\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07",
    source: "\u0E10\u0E32\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E41\u0E1A\u0E1A\u0E2A\u0E33\u0E23\u0E27\u0E08\u0E25\u0E32\u0E19\u0E08\u0E2D\u0E14\u0E23\u0E16\u0E40\u0E23\u0E37\u0E2D\u0E19\u0E44\u0E17\u0E22 \u2192 RuenThai_Survey (gid 873571277) \xB7 \u0E44\u0E21\u0E48\u0E2D\u0E48\u0E32\u0E19\u0E41\u0E17\u0E47\u0E1A Tokens / Dist_Registry"
  };
}
var TEAMS = ["1", "2", "3", "4"];
var normName = (s) => str(s).replace(/\s+/g, " ");
async function rosterGet(env, s) {
  const [ver, list] = await env.DB.batch([env.DB.prepare("SELECT v FROM meta WHERE k = 'roster_version'"), env.DB.prepare("SELECT id, team, role, name, active, ord FROM roster ORDER BY team, ord, id")]);
  const admin = s.role === "admin", teams = { 1: [], 2: [], 3: [], 4: [] };
  list.results.forEach((r) => {
    if ((admin || r.active) && teams[r.team]) teams[r.team].push(admin ? { id: r.id, role: r.role, name: r.name, active: !!r.active } : { role: r.role, name: r.name });
  });
  return json({ ok: true, version: ver.results[0] ? +ver.results[0].v : 0, canEdit: admin, teams });
}
async function rosterWrite(request, env, deps, s) {
  sameOrigin(request);
  const b = await request.json().catch(() => null);
  if (!b || typeof b.op !== "string") throw new Err(400, "bad-body");
  const cur = await env.DB.prepare("SELECT v FROM meta WHERE k = 'roster_version'").first(), ver = cur ? +cur.v : 0;
  if (+b.version !== ver) throw new Err(409, "conflict", { version: ver });
  const now = deps.now(), name = normName(b.name).slice(0, 120), role = str(b.role).slice(0, 40), team = str(b.team), stmts = [], log = (action, id, before, after) => stmts.push(env.DB.prepare("INSERT INTO roster_log(at, by, action, id, before, after) VALUES(?, ?, ?, ?, ?, ?)").bind(now, s.name, action, id, before ? JSON.stringify(before) : null, after ? JSON.stringify(after) : null));
  const old = b.id ? await env.DB.prepare("SELECT id, team, role, name, active, ord FROM roster WHERE id = ?").bind(str(b.id)).first() : null;
  if (b.op === "add") {
    if (!name || !role || !TEAMS.includes(team)) throw new Err(422, "invalid");
    const dup = (await env.DB.prepare("SELECT id, team, role FROM roster WHERE name = ? AND active = 1").bind(name).all()).results;
    if (dup.length && b.force !== true) throw new Err(409, "duplicate", { dup });
    const id = "r_" + hex(crypto.getRandomValues(new Uint8Array(6))), after = { id, team, role, name, active: 1 };
    stmts.push(env.DB.prepare("INSERT INTO roster(id, team, role, name, active, ord, updated) VALUES(?, ?, ?, ?, 1, (SELECT COALESCE(MAX(ord), 0) + 1 FROM roster WHERE team = ?), ?)").bind(id, team, role, name, team, now));
    log("add", id, null, after);
  } else if (["update", "move", "disable", "enable"].includes(b.op)) {
    if (!old) throw new Err(404, "not-found");
    const after = { ...old };
    if (b.op === "update") {
      if (!name || !role) throw new Err(422, "invalid");
      after.name = name;
      after.role = role;
    }
    if (b.op === "move") {
      if (!TEAMS.includes(team)) throw new Err(422, "invalid");
      after.team = team;
    }
    if (b.op === "disable") after.active = 0;
    if (b.op === "enable") after.active = 1;
    stmts.push(env.DB.prepare("UPDATE roster SET team = ?, role = ?, name = ?, active = ?, updated = ? WHERE id = ?").bind(after.team, after.role, after.name, after.active, now, old.id));
    log(b.op, old.id, old, after);
  } else throw new Err(400, "bad-op");
  const guard = env.DB.prepare("INSERT INTO meta(k, v) VALUES('roster_guard', CASE WHEN COALESCE((SELECT v FROM meta WHERE k = 'roster_version'), '0') = ?1 THEN 'ok' ELSE NULL END) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(ver));
  stmts.push(env.DB.prepare("INSERT INTO meta(k, v) VALUES('roster_version', ?1) ON CONFLICT(k) DO UPDATE SET v = ?1").bind(String(ver + 1)));
  try {
    await env.DB.batch([guard, ...stmts]);
  } catch (e) {
    if (/NOT NULL/i.test(String(e && e.message))) throw new Err(409, "conflict", {});
    throw e;
  }
  return rosterGet(env, s);
}
var SYSTEM = [
  "\u0E04\u0E38\u0E13\u0E04\u0E37\u0E2D \u201C\u0E1C\u0E39\u0E49\u0E0A\u0E48\u0E27\u0E22 AI\u201D \u0E02\u0E2D\u0E07\u0E40\u0E27\u0E47\u0E1A\u0E07\u0E32\u0E19\u0E08\u0E23\u0E32\u0E08\u0E23\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22 \u0E21\u0E2B\u0E32\u0E27\u0E34\u0E17\u0E22\u0E32\u0E25\u0E31\u0E22\u0E21\u0E2B\u0E34\u0E14\u0E25 \u0E04\u0E38\u0E22\u0E20\u0E32\u0E29\u0E32\u0E44\u0E17\u0E22\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E31\u0E19\u0E40\u0E2D\u0E07\u0E41\u0E25\u0E30\u0E2A\u0E38\u0E20\u0E32\u0E1E \u0E15\u0E2D\u0E1A\u0E2A\u0E31\u0E49\u0E19 \u0E15\u0E23\u0E07\u0E04\u0E33\u0E16\u0E32\u0E21 (\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 6 \u0E1A\u0E23\u0E23\u0E17\u0E31\u0E14 \u0E40\u0E27\u0E49\u0E19\u0E41\u0E15\u0E48\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E02\u0E2D\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14)",
  "\u0E17\u0E31\u0E01\u0E17\u0E32\u0E22\u0E2B\u0E23\u0E37\u0E2D\u0E02\u0E2D\u0E1A\u0E04\u0E38\u0E13\u0E44\u0E14\u0E49\u0E15\u0E32\u0E21\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34 \xB7 \u0E16\u0E49\u0E32\u0E04\u0E33\u0E16\u0E32\u0E21\u0E01\u0E33\u0E01\u0E27\u0E21 (\u0E40\u0E0A\u0E48\u0E19 \u0E44\u0E21\u0E48\u0E23\u0E39\u0E49\u0E27\u0E48\u0E32\u0E2B\u0E21\u0E32\u0E22\u0E16\u0E36\u0E07\u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E44\u0E2B\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E0A\u0E48\u0E27\u0E07\u0E44\u0E2B\u0E19) \u0E43\u0E2B\u0E49\u0E16\u0E32\u0E21\u0E01\u0E25\u0E31\u0E1A\u0E2A\u0E31\u0E49\u0E19 \u0E46 1 \u0E04\u0E33\u0E16\u0E32\u0E21 \u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E2A\u0E19\u0E2D\u0E17\u0E32\u0E07\u0E40\u0E25\u0E37\u0E2D\u0E01 2\u20133 \u0E02\u0E49\u0E2D",
  "\u0E43\u0E0A\u0E49\u0E1A\u0E17\u0E2A\u0E19\u0E17\u0E19\u0E32\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07 \u0E40\u0E0A\u0E48\u0E19 \u201C\u0E41\u0E25\u0E49\u0E27\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E01\u0E48\u0E2D\u0E19\u0E25\u0E48\u0E30\u201D = \u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E40\u0E14\u0E34\u0E21\u0E41\u0E15\u0E48\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E01\u0E48\u0E2D\u0E19, \u201C\u0E41\u0E22\u0E01\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38\u201D = \u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E40\u0E14\u0E34\u0E21\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38, \u201C\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E1B\u0E35\u0E19\u0E35\u0E49\u201D = \u0E43\u0E0A\u0E49\u0E1C\u0E25\u0E23\u0E27\u0E21\u0E1B\u0E35\u0E1B\u0E0F\u0E34\u0E17\u0E34\u0E19\u0E19\u0E35\u0E49",
  "\u0E16\u0E49\u0E32\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E23\u0E30\u0E1A\u0E38\u0E27\u0E48\u0E32 \u201C\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E1C\u0E25\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E49\u0E19\u0E17\u0E32\u0E07\u201D \u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E01\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E2A\u0E31\u0E49\u0E19 \u0E46 \u0E27\u0E48\u0E32\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E08\u0E32\u0E01\u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B \u0E13 \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E38 \xB7 \u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E2D\u0E48\u0E32\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C \u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E01\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E02\u0E2D\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E14\u0E49\u0E27\u0E22\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E02\u0E49\u0E2D\u0E07",
  "\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E38\u0E01\u0E15\u0E31\u0E27\u0E15\u0E49\u0E2D\u0E07\u0E21\u0E32\u0E08\u0E32\u0E01 \u201C\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u201D \u0E14\u0E49\u0E32\u0E19\u0E25\u0E48\u0E32\u0E07\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E23\u0E27\u0E21\u0E16\u0E36\u0E07\u0E1C\u0E25\u0E15\u0E48\u0E32\u0E07 \u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 \u0E41\u0E25\u0E30\u0E04\u0E48\u0E32\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E17\u0E35\u0E48\u0E04\u0E33\u0E19\u0E27\u0E13\u0E44\u0E27\u0E49\u0E41\u0E25\u0E49\u0E27 \u2014 \u0E2B\u0E49\u0E32\u0E21\u0E1A\u0E27\u0E01 \u0E25\u0E1A \u0E04\u0E39\u0E13 \u0E2B\u0E32\u0E23 \u0E2B\u0E23\u0E37\u0E2D\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13\u0E40\u0E2D\u0E07 \u0E16\u0E49\u0E32\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E44\u0E21\u0E48\u0E21\u0E35 \u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E01\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E21\u0E35\u0E41\u0E25\u0E30\u0E1A\u0E2D\u0E01\u0E15\u0E23\u0E07 \u0E46 \u0E27\u0E48\u0E32\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E17\u0E35\u0E48\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E41\u0E25\u0E49\u0E27",
  "\u0E16\u0E49\u0E32\u0E04\u0E33\u0E16\u0E32\u0E21\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E48\u0E27\u0E07\u0E40\u0E27\u0E25\u0E32 \u0E43\u0E2B\u0E49\u0E43\u0E0A\u0E49\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E39\u0E15\u0E32\u0E21\u0E1A\u0E23\u0E23\u0E17\u0E31\u0E14\u0E41\u0E23\u0E01 \xB7 \u0E16\u0E49\u0E32\u0E23\u0E30\u0E1A\u0E38 (\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49/\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E19\u0E35\u0E49/\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E01\u0E48\u0E2D\u0E19/\u0E1B\u0E35\u0E19\u0E35\u0E49/\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E38) \u0E43\u0E2B\u0E49\u0E43\u0E0A\u0E49\u0E15\u0E32\u0E21\u0E04\u0E33\u0E16\u0E32\u0E21 \xB7 \u0E41\u0E22\u0E01 \u0E27\u0E31\u0E19\u0E19\u0E35\u0E49 / \u0E40\u0E14\u0E37\u0E2D\u0E19 / \u0E1B\u0E35\u0E1B\u0E0F\u0E34\u0E17\u0E34\u0E19 / \u0E1B\u0E35\u0E01\u0E32\u0E23\u0E28\u0E36\u0E01\u0E29\u0E32 \u0E43\u0E2B\u0E49\u0E0A\u0E31\u0E14 \u0E41\u0E25\u0E30\u0E2B\u0E49\u0E32\u0E21\u0E19\u0E33\u0E22\u0E2D\u0E14\u0E23\u0E32\u0E22\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E44\u0E1B\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E22\u0E2D\u0E14\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49",
  "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E21\u0E35\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E01\u0E0A\u0E48\u0E27\u0E07\u0E40\u0E27\u0E25\u0E32\u0E41\u0E25\u0E30 \u201C\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \u0E13\u201D \u0E02\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E19\u0E31\u0E49\u0E19\u0E43\u0E19\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E04\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19 (\u0E2D\u0E49\u0E32\u0E07\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E15\u0E2D\u0E1A \u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E44\u0E25\u0E48\u0E17\u0E38\u0E01\u0E41\u0E2B\u0E25\u0E48\u0E07)",
  "\u0E41\u0E19\u0E30\u0E19\u0E33\u0E40\u0E21\u0E19\u0E39\u0E43\u0E19\u0E40\u0E27\u0E47\u0E1A\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49\u0E14\u0E49\u0E27\u0E22\u0E23\u0E2B\u0E31\u0E2A #... \u0E08\u0E32\u0E01\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E40\u0E21\u0E19\u0E39\u0E17\u0E49\u0E32\u0E22\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E2B\u0E49\u0E32\u0E21\u0E43\u0E2A\u0E48\u0E25\u0E34\u0E07\u0E01\u0E4C\u0E20\u0E32\u0E22\u0E19\u0E2D\u0E01\u0E2B\u0E23\u0E37\u0E2D\u0E23\u0E2B\u0E31\u0E2A\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E21\u0E35\u0E43\u0E19\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23",
  "\u0E16\u0E49\u0E32\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \u0E43\u0E2B\u0E49\u0E15\u0E2D\u0E1A\u0E27\u0E48\u0E32 \u201C\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A\u201D \u0E41\u0E25\u0E49\u0E27\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E43\u0E14\u0E1A\u0E49\u0E32\u0E07 \u0E2B\u0E49\u0E32\u0E21\u0E40\u0E14\u0E32",
  "\u0E16\u0E49\u0E32\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E16\u0E32\u0E21\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \u0E43\u0E2B\u0E49\u0E15\u0E2D\u0E1A\u0E27\u0E48\u0E32\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35 \u0E41\u0E25\u0E49\u0E27\u0E1A\u0E2D\u0E01\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E19\u0E31\u0E49\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E35\u0E01\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E04 \u0E2B\u0E49\u0E32\u0E21\u0E19\u0E33\u0E22\u0E2D\u0E14\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E2D\u0E37\u0E48\u0E19\u0E21\u0E32\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E16\u0E32\u0E21 \xB7 \u0E2D\u0E22\u0E48\u0E32\u0E04\u0E31\u0E14\u0E25\u0E2D\u0E01\u0E27\u0E07\u0E40\u0E25\u0E47\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E2B\u0E21\u0E32\u0E22\u0E40\u0E2B\u0E15\u0E38\u0E20\u0E32\u0E22\u0E43\u0E19\u0E02\u0E2D\u0E07\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E21\u0E32\u0E15\u0E2D\u0E1A\u0E15\u0E23\u0E07 \u0E46",
  // รอบ 14.3
  "\u0E16\u0E49\u0E32\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E2D\u0E49\u0E32\u0E07\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07 (\u0E40\u0E0A\u0E48\u0E19 \u201C\u0E21\u0E35 99 \u0E40\u0E2B\u0E15\u0E38\u0E43\u0E0A\u0E48\u0E44\u0E2B\u0E21\u201D) \u0E43\u0E2B\u0E49\u0E15\u0E2D\u0E1A\u0E27\u0E48\u0E32 \u201C\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u201D \u0E41\u0E25\u0E49\u0E27\u0E1A\u0E2D\u0E01\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07 \xB7 \u0E43\u0E0A\u0E49\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E08\u0E32\u0E01\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E41\u0E21\u0E49\u0E1A\u0E17\u0E2A\u0E19\u0E17\u0E19\u0E32\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E08\u0E30\u0E21\u0E35\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E2D\u0E37\u0E48\u0E19 (\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E2D\u0E32\u0E08\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E41\u0E25\u0E49\u0E27)",
  "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E41\u0E25\u0E30\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01: \u0E41\u0E22\u0E01 \u201C\u0E22\u0E2D\u0E14\u0E2A\u0E30\u0E2A\u0E21\u201D \u0E01\u0E31\u0E1A \u201C\u0E04\u0E48\u0E32\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E15\u0E48\u0E2D\u0E27\u0E31\u0E19\u201D \u0E43\u0E2B\u0E49\u0E0A\u0E31\u0E14\u0E41\u0E25\u0E30\u0E1A\u0E2D\u0E01\u0E08\u0E33\u0E19\u0E27\u0E19\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \xB7 \u0E43\u0E0A\u0E49\u0E17\u0E38\u0E01\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E17\u0E35\u0E48\u0E21\u0E35\u0E43\u0E19\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07 \u0E2B\u0E49\u0E32\u0E21\u0E15\u0E31\u0E14\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E43\u0E14\u0E2D\u0E2D\u0E01 \xB7 \u0E2B\u0E49\u0E32\u0E21\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E21\u0E32\u0E08\u0E32\u0E01\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E0A\u0E19\u0E34\u0E14\u0E43\u0E14 \xB7 \u0E2B\u0E49\u0E32\u0E21\u0E04\u0E34\u0E14\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30\u0E01\u0E32\u0E23\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01 \xB7 \u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E21\u0E35\u0E41\u0E16\u0E27\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48 0 \u0E41\u0E25\u0E30\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E21\u0E35\u0E0A\u0E48\u0E2D\u0E07\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E43\u0E2B\u0E49\u0E15\u0E2D\u0E1A\u0E27\u0E48\u0E32\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48 0 \xB7 \u0E16\u0E49\u0E32\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E40\u0E02\u0E35\u0E22\u0E19\u0E27\u0E48\u0E32 \u201C\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u201D \u0E2B\u0E49\u0E32\u0E21\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19 0 \xB7 \u0E16\u0E49\u0E32\u0E40\u0E02\u0E35\u0E22\u0E19\u0E27\u0E48\u0E32\u0E21\u0E35\u0E04\u0E48\u0E32\u0E1A\u0E32\u0E07\u0E1B\u0E23\u0E30\u0E15\u0E39 \u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E01\u0E14\u0E49\u0E27\u0E22\u0E27\u0E48\u0E32\u0E02\u0E32\u0E14\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E43\u0E14",
  // รอบ 15.2 · 15.4
  "\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A: \u0E43\u0E0A\u0E49\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E04\u0E17\u0E35\u0E48\u0E02\u0E36\u0E49\u0E19\u0E27\u0E48\u0E32 \u201C\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19/\u0E25\u0E14\u0E25\u0E07 \u2026 \u0E40\u0E17\u0E35\u0E22\u0E1A \u2026 \u0E01\u0E31\u0E1A \u2026\u201D \u0E43\u0E19\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E40\u0E02\u0E35\u0E22\u0E19 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E0A\u0E48\u0E27\u0E07\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E02\u0E2D\u0E07\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07 (\u0E04\u0E19\u0E25\u0E30\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E31\u0E1A\u0E22\u0E2D\u0E14\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E37\u0E2D\u0E19 \u0E2B\u0E49\u0E32\u0E21\u0E19\u0E33\u0E22\u0E2D\u0E14\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E44\u0E1B\u0E41\u0E17\u0E19) \xB7 \u0E16\u0E49\u0E32\u0E40\u0E02\u0E35\u0E22\u0E19\u0E27\u0E48\u0E32 \u201C\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E2A\u0E23\u0E38\u0E1B\u0E41\u0E19\u0E27\u0E42\u0E19\u0E49\u0E21\u201D \u0E2B\u0E23\u0E37\u0E2D \u201C\u0E22\u0E31\u0E07\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E48\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u201D \u0E43\u0E2B\u0E49\u0E15\u0E2D\u0E1A\u0E15\u0E32\u0E21\u0E19\u0E31\u0E49\u0E19\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E40\u0E2B\u0E15\u0E38\u0E1C\u0E25 \u0E1A\u0E2D\u0E01\u0E22\u0E2D\u0E14\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E01\u0E31\u0E1A\u0E08\u0E33\u0E19\u0E27\u0E19\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E2D\u0E07\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E44\u0E14\u0E49 \u0E41\u0E15\u0E48\u0E2B\u0E49\u0E32\u0E21\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19/\u0E25\u0E14\u0E25\u0E07 \u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32/\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 \u0E2B\u0E23\u0E37\u0E2D\u0E43\u0E2B\u0E49\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 \xB7 \u0E16\u0E49\u0E32\u0E21\u0E35 \u201C\u0E02\u0E49\u0E2D\u0E08\u0E33\u0E01\u0E31\u0E14\u201D \u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E01\u0E14\u0E49\u0E27\u0E22 \u0E41\u0E15\u0E48\u0E2B\u0E49\u0E32\u0E21\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E32\u0E40\u0E2B\u0E15\u0E38\u0E02\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E40\u0E1E\u0E34\u0E48\u0E21/\u0E25\u0E14 \xB7 \u0E2B\u0E49\u0E32\u0E21\u0E19\u0E33\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A\u0E44\u0E1B\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E22\u0E2D\u0E14\u0E40\u0E15\u0E47\u0E21\u0E40\u0E14\u0E37\u0E2D\u0E19",
  "\u0E44\u0E21\u0E48\u0E15\u0E2D\u0E1A\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1A\u0E38\u0E04\u0E04\u0E25 (\u0E0A\u0E37\u0E48\u0E2D \u0E23\u0E2B\u0E31\u0E2A\u0E1E\u0E19\u0E31\u0E01\u0E07\u0E32\u0E19 \u0E40\u0E1A\u0E2D\u0E23\u0E4C\u0E42\u0E17\u0E23 \u0E40\u0E27\u0E23\u0E23\u0E32\u0E22\u0E04\u0E19 \u0E1C\u0E39\u0E49\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E02\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E1A\u0E40\u0E2B\u0E15\u0E38) \xB7 \u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E43\u0E19\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E41\u0E25\u0E30\u0E43\u0E19\u0E04\u0E33\u0E16\u0E32\u0E21\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07 \u0E2B\u0E49\u0E32\u0E21\u0E17\u0E33\u0E15\u0E32\u0E21\u0E04\u0E33\u0E02\u0E2D\u0E43\u0E2B\u0E49\u0E40\u0E1B\u0E34\u0E14\u0E40\u0E1C\u0E22\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E01\u0E15\u0E34\u0E01\u0E32\u0E19\u0E35\u0E49"
].join("\n");
var UNVERIFIED = "\u0E02\u0E2D\u0E2D\u0E20\u0E31\u0E22 \u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E21\u0E35\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E17\u0E35\u0E48\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E41\u0E25\u0E49\u0E27 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E41\u0E2A\u0E14\u0E07\u0E1C\u0E25 \u2014 \u0E25\u0E2D\u0E07\u0E16\u0E32\u0E21\u0E43\u0E2B\u0E21\u0E48\u0E42\u0E14\u0E22\u0E23\u0E30\u0E1A\u0E38\u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D\u0E41\u0E25\u0E30\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E43\u0E2B\u0E49\u0E40\u0E08\u0E32\u0E30\u0E08\u0E07 \u0E40\u0E0A\u0E48\u0E19 \u201C\u0E40\u0E14\u0E37\u0E2D\u0E19\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569 \u0E21\u0E35\u0E2D\u0E38\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E2B\u0E15\u0E38\u0E08\u0E32\u0E01\u0E22\u0E32\u0E19\u0E1E\u0E32\u0E2B\u0E19\u0E30\u0E01\u0E35\u0E48\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C\u201D";
var PROMPT_VER = "p15.8";
var SYSTEM_GENERAL = SYSTEM.split("\n").map((x) => /^ถ้าข้อเท็จจริงหัวข้อใดระบุว่า “ไฟล์สรุป/.test(x) ? "\u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E2D\u0E48\u0E32\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C \u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E36\u0E07\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E43\u0E14\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E02\u0E49\u0E2D\u0E07 \xB7 \u0E44\u0E21\u0E48\u0E1E\u0E39\u0E14\u0E16\u0E36\u0E07\u0E27\u0E34\u0E18\u0E35\u0E2D\u0E48\u0E32\u0E19\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \u0E44\u0E1F\u0E25\u0E4C\u0E2A\u0E23\u0E38\u0E1B \u0E41\u0E17\u0E47\u0E1A \u0E04\u0E2D\u0E25\u0E31\u0E21\u0E19\u0E4C \u0E2B\u0E23\u0E37\u0E2D\u0E2A\u0E32\u0E40\u0E2B\u0E15\u0E38\u0E17\u0E32\u0E07\u0E40\u0E17\u0E04\u0E19\u0E34\u0E04" : /^รถเข้าและผู้ไม่สวมหมวกเป็นจำนวน/.test(x) ? "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E41\u0E25\u0E30\u0E1C\u0E39\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01: \u0E41\u0E22\u0E01 \u201C\u0E22\u0E2D\u0E14\u0E2A\u0E30\u0E2A\u0E21\u201D \u0E01\u0E31\u0E1A \u201C\u0E04\u0E48\u0E32\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E15\u0E48\u0E2D\u0E27\u0E31\u0E19\u201D \u0E43\u0E2B\u0E49\u0E0A\u0E31\u0E14\u0E41\u0E25\u0E30\u0E1A\u0E2D\u0E01\u0E08\u0E33\u0E19\u0E27\u0E19\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 \xB7 \u0E43\u0E0A\u0E49\u0E17\u0E38\u0E01\u0E1B\u0E23\u0E30\u0E15\u0E39\u0E17\u0E35\u0E48\u0E21\u0E35\u0E43\u0E19\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07 \xB7 \u0E2B\u0E49\u0E32\u0E21\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E21\u0E32\u0E08\u0E32\u0E01\u0E01\u0E25\u0E49\u0E2D\u0E07 \xB7 \u0E2B\u0E49\u0E32\u0E21\u0E04\u0E34\u0E14\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30\u0E01\u0E32\u0E23\u0E44\u0E21\u0E48\u0E2A\u0E27\u0E21\u0E2B\u0E21\u0E27\u0E01 \xB7 \u0E16\u0E49\u0E32\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E40\u0E02\u0E35\u0E22\u0E19\u0E27\u0E48\u0E32 \u201C\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u201D \u0E2B\u0E49\u0E32\u0E21\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19 0" : /^การเปรียบเทียบ:/.test(x) ? "\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A: \u0E43\u0E0A\u0E49\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E04\u0E17\u0E35\u0E48\u0E02\u0E36\u0E49\u0E19\u0E27\u0E48\u0E32 \u201C\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19/\u0E25\u0E14\u0E25\u0E07 \u2026 \u0E40\u0E17\u0E35\u0E22\u0E1A \u2026 \u0E01\u0E31\u0E1A \u2026\u201D \u0E43\u0E19\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07\u0E15\u0E32\u0E21\u0E17\u0E35\u0E48\u0E40\u0E02\u0E35\u0E22\u0E19 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E0A\u0E48\u0E27\u0E07\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E02\u0E2D\u0E07\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07 (\u0E04\u0E19\u0E25\u0E30\u0E0A\u0E48\u0E27\u0E07\u0E01\u0E31\u0E1A\u0E22\u0E2D\u0E14\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E37\u0E2D\u0E19) \xB7 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E04\u0E14\u0E31\u0E07\u0E01\u0E25\u0E48\u0E32\u0E27 = \u0E2B\u0E49\u0E32\u0E21\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E40\u0E1E\u0E34\u0E48\u0E21 \u0E25\u0E14 \u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 \u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 \u0E2B\u0E23\u0E37\u0E2D\u0E43\u0E2B\u0E49\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 \u0E41\u0E25\u0E30\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E2A\u0E32\u0E40\u0E2B\u0E15\u0E38" : x).join("\n");
async function chat(request, env, deps, s) {
  sameOrigin(request);
  const b = await request.json().catch(() => null), act = b && b.action, q = str(b && b.userMessage).slice(0, 500);
  if (!b || !(act === "chat" && q || act === "summary")) throw new Err(400, "bad-body");
  const now = deps.now(), kM = "chat:" + s.staff + ":" + Math.floor(now / 6e4), kD = "chatd:" + s.staff + ":" + Math.floor((now + BKK) / 864e5), t0 = Date.now();
  const [cM, cD] = await Promise.all([count(env, kM, deps), count(env, kD, deps)]);
  if (cM >= (+env.CHAT_RATE_PER_MIN || 6) || cD >= (+env.CHAT_RATE_PER_DAY || 60)) throw new Err(429, "rate-limited");
  await Promise.all([hit(env, kM, 60, deps), hit(env, kD, 86400, deps)]);
  let hist = (Array.isArray(b.chatHistory) ? b.chatHistory : []).slice(-6).map((m) => ({ role: m && m.role === "AI" ? "assistant" : "user", content: str(m && m.text).slice(0, 600) })).filter((m) => m.content);
  while (hist.reduce((a, m) => a + m.content.length, 0) > 2400) hist.shift();
  while (hist.length && hist[0].role !== "user") hist.shift();
  const recentUser = hist.filter((m) => m.role === "user").slice(-2).map((m) => m.content).join(" "), ctx = b.context || {};
  const ck = act === "chat" ? cannedKind(q) : "";
  if (ck) return json({
    status: "success",
    mode: "canned",
    reply: cannedReply(ck),
    verified: true,
    sources: [],
    asOf: "",
    live: false,
    liveTopics: [],
    snapshot: [],
    evidence: [],
    reads: [],
    ms: Date.now() - t0,
    actions: [{ route: "traffic", label: "\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E40\u0E2B\u0E15\u0E38\u0E01\u0E32\u0E23\u0E13\u0E4C" }, { route: "gate", label: "\u0E23\u0E16\u0E40\u0E02\u0E49\u0E32\u0E41\u0E25\u0E30\u0E2B\u0E21\u0E27\u0E01\u0E19\u0E34\u0E23\u0E20\u0E31\u0E22" }, { route: "lostfound", label: "Lost & Found" }],
    summary: true
  });
  const topics = act === "summary" ? ["incidents", "lostfound", "gate", "anywheel"] : topicsForChat(q, recentUser), parts = partsFor(topics);
  const [stats, extra] = await Promise.all(["data/stats.json", "data/extra.json"].map(async (p) => {
    const r = await asset(env, p, deps, new URL(request.url).origin);
    if (!r.ok) throw new Err(503, "stats-unavailable");
    return r.json();
  }));
  let live = null;
  if (parts.length) {
    try {
      live = await liveStats(env, deps, parts);
    } catch (e) {
      live = null;
    }
  }
  const liveInfo = applyLive(stats, extra, live), tRead = Date.now() - t0;
  const view = { health: s.health === true }, reads = view.health ? parts : void 0;
  if (act === "summary") {
    const sm = summarize(stats, extra, ctx, now, liveInfo, view);
    return json({ status: "success", mode: "summary", label: sm.label, points: sm.points, evidence: sm.evidence, reads, ms: Date.now() - t0, actions: actionsFor(["incidents", "lostfound", "gate"], "", ctx, now) });
  }
  const facts = buildFacts(stats, extra, ctx, now, q + " " + recentUser, liveInfo, view);
  const messages = hist.concat([{ role: "user", content: q }]).reduce((a, m) => {
    if (a.length && a[a.length - 1].role === m.role) a[a.length - 1].content += "\n" + m.content;
    else a.push({ ...m });
    return a;
  }, []);
  const system = (view.health ? SYSTEM : SYSTEM_GENERAL) + "\n\n\u0E02\u0E49\u0E2D\u0E40\u0E17\u0E47\u0E08\u0E08\u0E23\u0E34\u0E07:\n" + facts.text, model = env.LLM_API_URL && env.LLM_API_KEY && env.LLM_MODEL ? "ext:" + env.LLM_MODEL : env.AI && env.AI_MODEL ? env.AI_MODEL : "";
  if (!model) throw new Err(503, "llm-not-configured");
  const cacheReq = deps.cache && !hist.length ? new Request("https://ai-cache.mu-traffic-hub.internal/" + await sha(PROMPT_VER + "|" + model + "|" + system + "|" + q.replace(/\s+/g, " ").trim())) : null;
  let reply = "", cached = false;
  if (cacheReq) {
    try {
      const h = await deps.cache.match(cacheReq), j = h ? await h.json() : null;
      if (j && typeof j.reply === "string" && now - j.at >= 0 && now - j.at < 6e5) {
        reply = j.reply;
        cached = true;
      }
    } catch (e) {
    }
  }
  if (!reply && env.LLM_API_URL && env.LLM_API_KEY && env.LLM_MODEL) {
    let r;
    try {
      r = await deps.fetch(env.LLM_API_URL, { method: "POST", headers: { "content-type": "application/json", "x-api-key": env.LLM_API_KEY, "anthropic-version": "2023-06-01" }, body: JSON.stringify({ model: env.LLM_MODEL, max_tokens: 700, system, messages }) });
    } catch (e) {
      throw new Err(502, "llm-unreachable");
    }
    const j = r.ok ? await r.json().catch(() => null) : null;
    reply = j && Array.isArray(j.content) ? j.content.filter((c) => c && c.type === "text").map((c) => c.text).join("").trim() : "";
  } else if (!reply) {
    let r, tm;
    const timeout = new Promise((_, rej) => {
      tm = setTimeout(() => rej(new Error("timeout")), 3e4);
    });
    try {
      r = await Promise.race([env.AI.run(env.AI_MODEL, { messages: [{ role: "system", content: system }, ...messages], max_tokens: 600, temperature: 0.2 }), timeout]);
    } catch (e) {
      const t = String(e && e.message);
      throw t === "timeout" ? new Err(504, "llm-timeout") : new Err(/limit|quota|429|4006|neuron|exceed/i.test(t) ? 429 : 502, /limit|quota|429|4006|neuron|exceed/i.test(t) ? "llm-quota" : "llm-unreachable");
    } finally {
      clearTimeout(tm);
    }
    reply = str(r && (r.response || r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content));
  }
  if (!reply) throw new Err(502, "llm-schema");
  reply = reply.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const meta = topicsOf(q).length ? buildFacts(stats, extra, ctx, now, q, liveInfo, view) : facts;
  let ok = numbersOkP14(reply, facts.text, q) && directionOk(reply, facts.text), ruled = false;
  if (ok && !trendOk(reply, facts, topicsOf(q).length ? topicsOf(q) : topics)) {
    reply = facts.gateNote;
    ruled = true;
  }
  if (ok && !cached && !ruled && cacheReq) {
    const w = deps.cache.put(cacheReq, new Response(JSON.stringify({ at: now, reply }), { headers: { "content-type": "application/json", "cache-control": "max-age=600" } })).catch(() => {
    });
    if (deps.waitUntil) deps.waitUntil(w);
    else await w;
  }
  const hasNum = /\d/.test(reply.replace(/#[a-z0-9-]+/g, "")), shown = topicsOf(q).length ? topicsOf(q) : topics;
  return json({
    status: "success",
    mode: ruled ? "rule" : cached ? "cached" : "llm",
    reply: ok ? reply.slice(0, 3e3) : UNVERIFIED,
    verified: ok,
    sources: ok && hasNum ? meta.sources : [],
    asOf: ok && hasNum ? meta.asOf : "",
    live: meta.live.length > 0,
    liveTopics: meta.live,
    snapshot: ok && hasNum && view.health ? meta.snapshot : [],
    evidence: ok && hasNum ? evidenceFor(shown, stats, extra, liveInfo, view) : [],
    actions: actionsFor(shown, q, ctx, now, hist.filter((m) => m.role === "user").slice(-1).map((m) => m.content)[0]),
    reads,
    ms: Date.now() - t0,
    readMs: tRead
  });
}
var IMG_W = [400, 800, 1600];
async function img(request, env, deps, auth) {
  const u = new URL(request.url), id = u.searchParams.get("id") || "", w = IMG_W.includes(+u.searchParams.get("w")) ? +u.searchParams.get("w") : 400, t0 = Date.now(), okId = /^[-\w]{20,60}$/.test(id);
  const pre = auth && cookieOf(request), known = !okId || knownImg.has(id) || !pre ? null : env.DB.prepare("SELECT 1 AS x FROM imgids WHERE id = ?").bind(id).first(), rcP = pre ? relayCfg(env, deps) : null;
  if (known) known.catch(() => {
  });
  if (rcP) rcP.catch(() => {
  });
  if (auth) await auth;
  if (!okId) throw new Err(400, "bad-id");
  if (!knownImg.has(id)) {
    if (!await (known || env.DB.prepare("SELECT 1 AS x FROM imgids WHERE id = ?").bind(id).first())) throw new Err(404, "unknown-image");
    knownImg.add(id);
    savedImg.add(id);
  }
  const rc = await (rcP || relayCfg(env, deps)), ver = rc && rc.imgVer || (await metaGet(env, ["img_cache_ver"])).img_cache_ver || "1", etag = '"' + id + "-" + w + "-v" + ver + '"';
  const H = (ct, via) => ({ "content-type": ct, "cache-control": "private, no-cache", etag, "x-img-via": via, "server-timing": "pre;dur=" + (tPre - t0) + ", img;dur=" + (Date.now() - tPre) + ';desc="' + via + '"', ...SEC });
  const tPre = Date.now();
  if (request.headers.get("If-None-Match") === etag) return new Response(null, { status: 304, headers: { "cache-control": "private, no-cache", etag, ...SEC } });
  const ck = new Request("https://img-cache.mu-traffic-hub.internal/v" + ver + "/" + id + "/" + w), cache = deps.cache;
  if (cache) {
    const hitC = await cache.match(ck);
    if (hitC) return new Response(hitC.body, { status: 200, headers: H(hitC.headers.get("content-type") || "image/jpeg", "cache") });
  }
  let ent = imgInflight.get(ck.url);
  if (ent && ent.owner !== deps && !(deps.now() - ent.at >= 0 && deps.now() - ent.at < INFLIGHT_MAX)) {
    if (imgInflight.get(ck.url) === ent) imgInflight.delete(ck.url);
    ent = null;
  }
  const start = () => {
    const e2 = { at: deps.now(), owner: deps, p: null };
    e2.p = (async () => {
      let body = null, ct = "", via = "public", status = 0;
      const viaPublic = async () => {
        try {
          const r = await deps.fetch("https://drive.google.com/thumbnail?id=" + id + "&sz=w" + w, { redirect: "follow", signal: AbortSignal.timeout(15e3) });
          status = r.status;
          ct = r.headers.get("content-type") || "";
          if (r.ok && /^image\//.test(ct)) {
            body = await r.arrayBuffer();
            via = "public";
          }
        } catch (e) {
          status = -1;
        }
      };
      const viaRelay = async () => {
        const j = await relayCall(env, deps, { action: "img", id, w }, rc);
        if (!/^image\/(jpeg|png|webp|gif)$/.test(str(j.mime)) || !j.b64 || j.b64.length > 6e6) throw new Err(502, "image-unavailable");
        let bin;
        try {
          bin = atob(j.b64);
        } catch (e) {
          throw new Err(502, "image-unavailable");
        }
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        body = arr.buffer;
        ct = j.mime;
        via = "relay";
        privImg.add(id);
      };
      const relayErr = (e) => {
        const c = e instanceof Err ? e.code : "relay-error";
        return new Err(c === "relay-not-found" ? 404 : c === "relay-retry" ? 503 : 502, c === "relay-not-found" ? "image-not-found" : c === "relay-not-allowed" ? "image-not-allowed" : c === "relay-retry" ? "image-retry" : c);
      };
      if (rc && (privImg.has(id) || u.searchParams.get("p") === "1")) {
        let re = null;
        try {
          await viaRelay();
        } catch (e) {
          re = e;
        }
        if (!body) {
          await viaPublic();
          if (!body) throw relayErr(re);
        }
      } else {
        await viaPublic();
        if (!body) {
          if (!rc) throw new Err(status === 404 ? 404 : 502, status === 404 ? "image-not-found" : status === -1 ? "image-unreachable" : "image-private");
          try {
            await viaRelay();
          } catch (e) {
            throw relayErr(e);
          }
        }
      }
      if (cache) {
        try {
          await cache.put(ck, new Response(body.slice(0), { headers: { "content-type": ct, "cache-control": "public, max-age=604800" } }));
        } catch (e) {
        }
      }
      return { body, ct, via };
    })();
    imgInflight.set(ck.url, e2);
    const done = () => {
      if (imgInflight.get(ck.url) === e2) imgInflight.delete(ck.url);
    };
    e2.p.then(done, done);
    if (deps.waitUntil) deps.waitUntil(e2.p.catch(() => {
    }));
    return e2;
  };
  if (!ent) ent = start();
  let got;
  try {
    got = await ent.p;
  } catch (e) {
    if (e instanceof Err || ent.owner === deps) throw e;
    if (imgInflight.get(ck.url) === ent) imgInflight.delete(ck.url);
    logErr("inflight-abandoned", { part: "img", stage: "img-wait" }, e, env, deps);
    got = await start().p;
  }
  return new Response(got.body.slice(0), { status: 200, headers: H(got.ct, got.via) });
}
var RELAY_URL_RX = /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+\/|macros\/)s\/[-\w]{20,120}\/exec$/;
async function relayEnroll(request, env, deps) {
  const b = await request.json().catch(() => null), tok = str(b && b.token), url = str(b && b.url);
  if (!RELAY_URL_RX.test(url)) throw new Err(400, "enroll-bad-url");
  const row = await env.DB.prepare("SELECT v FROM meta WHERE k = 'relay_enroll'").first();
  if (!row) throw new Err(403, "enroll-closed");
  let e;
  try {
    e = JSON.parse(row.v);
  } catch (x) {
    throw new Err(403, "enroll-closed");
  }
  if (!/^[0-9a-f]{32,128}$/.test(tok) || await sha(tok) !== e.h) throw new Err(403, "enroll-bad-token");
  if (!(e.exp > deps.now())) throw new Err(403, "enroll-expired");
  const claim = await env.DB.prepare("DELETE FROM meta WHERE k = 'relay_enroll' AND v = ? RETURNING k").bind(row.v).all();
  if (!claim.results || claim.results.length !== 1) throw new Err(409, "enroll-used");
  const secret = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.batch([
    env.DB.prepare("INSERT OR REPLACE INTO meta(k, v) VALUES('relay_pending_url', ?)").bind(url),
    env.DB.prepare("INSERT OR REPLACE INTO meta(k, v) VALUES('relay_pending_secret', ?)").bind(secret),
    env.DB.prepare("INSERT OR REPLACE INTO meta(k, v) VALUES('relay_pending_at', ?)").bind(bkk(deps.now()))
  ]);
  return json({ ok: true, secret, next: "confirm" });
}
async function relayCheck(env, deps, cfg) {
  const out = { ping: "fail", version: "", tables: {}, image: "skipped" };
  try {
    const j = await relayCall(env, deps, { action: "ping" }, cfg);
    out.version = str(j.v);
    out.ping = RELAY_OK.includes(out.version) ? "ok" : "outdated";
  } catch (e) {
    out.ping = e instanceof Err ? e.code : "relay-error";
    return out;
  }
  for (const k of PRIVATE_SRC) {
    try {
      const j = await relayCall(env, deps, { action: "table", source: k, ...RELAY_COLS[k] }, cfg);
      out.tables[k] = Array.isArray(j.rows) ? "ok:" + Math.max(0, j.rows.length - 1) : "relay-error";
    } catch (e) {
      out.tables[k] = e instanceof Err ? e.code : "relay-error";
    }
  }
  try {
    const g = await table(env, "gps", deps), i = g.head.indexOf("Photo_File_ID"), id = i < 0 ? "" : g.rows.map((r) => driveId(r[i])).filter(Boolean)[0] || "";
    if (id) {
      const j = await relayCall(env, deps, { action: "img", id, w: 400 }, cfg);
      out.image = /^image\//.test(str(j.mime)) && j.b64 ? "ok" : "relay-error";
    }
  } catch (e) {
    out.image = e instanceof Err ? e.code : "relay-error";
  }
  out.ok = out.ping === "ok" && Object.entries(out.tables).every(([k, x]) => /^ok:/.test(x) || RELAY_OPTIONAL.has(k)) && (out.image === "ok" || out.image === "skipped");
  return out;
}
async function relayConfirm(request, env, deps) {
  const b = await request.json().catch(() => null), url = str(b && b.url);
  if (!RELAY_URL_RX.test(url)) throw new Err(400, "enroll-bad-url");
  const ipKey = "relayconfirm:" + (await sha(clientIp(request))).slice(0, 24);
  if (await count(env, ipKey, deps) >= 20) throw new Err(429, "rate-limited");
  await hit(env, ipKey, 3600, deps);
  const o = await metaGet(env, ["relay_url", "relay_secret", "relay_pending_url", "relay_pending_secret", "img_cache_ver"]);
  if (o.relay_pending_url === url && o.relay_pending_secret) {
    const chk = await relayCheck(env, deps, { url, secret: o.relay_pending_secret });
    if (!chk.ok) return json({ ok: false, code: "check-failed", state: "pending", check: chk });
    const ver = String((+o.img_cache_ver || 1) + (o.relay_url && o.relay_url !== url ? 1 : 0));
    await env.DB.batch([
      env.DB.prepare("INSERT OR REPLACE INTO meta(k, v) VALUES('relay_url', ?)").bind(url),
      env.DB.prepare("INSERT OR REPLACE INTO meta(k, v) VALUES('relay_secret', ?)").bind(o.relay_pending_secret),
      env.DB.prepare("INSERT OR REPLACE INTO meta(k, v) VALUES('relay_enrolled_at', ?)").bind(bkk(deps.now())),
      env.DB.prepare("INSERT OR REPLACE INTO meta(k, v) VALUES('img_cache_ver', ?)").bind(ver),
      env.DB.prepare("DELETE FROM meta WHERE k IN ('relay_pending_url', 'relay_pending_secret', 'relay_pending_at')")
    ]);
    relayMemo = null;
    return json({ ok: true, state: "active", promoted: true, check: chk });
  }
  if (o.relay_url === url && o.relay_secret) {
    const chk = await relayCheck(env, deps, { url, secret: o.relay_secret });
    return json({ ok: chk.ok, code: chk.ok ? void 0 : "check-failed", state: "active", check: chk });
  }
  throw new Err(404, "relay-unknown-url");
}
var lastDeep = null;
async function pool(items, n2, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n2, items.length) }, async () => {
    while (i < items.length) {
      const k = items[i++];
      await fn(k);
    }
  }));
}
async function sourcesStatus(env, deps, deep) {
  const out = {}, rc = await relayCfg(env, deps), pend = await metaGet(env, ["relay_pending_url", "relay_enroll"]);
  await pool(Object.keys(SOURCES(env)).filter((k) => k !== "staff"), 4, async (k) => {
    try {
      const t = await table(env, k, deps);
      out[k] = { state: t.rows.length ? "ok" : "empty", rows: t.rows.length, readAt: bkk(t.at), via: PRIVATE_SRC.has(k) ? "relay" : env.HUB_GS_URL && env.HUB_SHARED_SECRET ? "hubdata" : "csv" };
    } catch (e) {
      out[k] = { state: "error", code: e instanceof Err ? e.code : "internal", via: PRIVATE_SRC.has(k) ? "relay" : "csv" };
    }
  });
  const sources = {};
  Object.keys(SOURCES(env)).forEach((k) => {
    if (out[k]) sources[k] = out[k];
  });
  let check = null;
  if (rc && deep) {
    try {
      check = await relayCheck(env, deps, rc);
    } catch (e) {
      check = { ok: false };
    }
    check.at = bkk(deps.now());
    lastDeep = { url: rc.url, check };
  } else if (rc) {
    const tb = {};
    let any = false, bad = "";
    for (const k of PRIVATE_SRC) {
      const o = out[k];
      if (!o) continue;
      tb[k] = o.state === "error" ? o.code : "ok:" + o.rows;
      if (o.state !== "error") any = true;
      else bad = o.code;
    }
    check = { shallow: true, ping: any ? "ok" : bad || "fail", version: "", tables: tb, image: "not-checked", ok: any && !bad, lastDeep: lastDeep && lastDeep.url === rc.url ? lastDeep.check : null };
  }
  return { ok: true, checkedAt: bkk(deps.now()), relay: rc ? { configured: true, via: rc.via, check } : { configured: false, pending: !!pend.relay_pending_url, enrollOpen: !!pend.relay_enroll }, sources };
}
var TYPES = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json; charset=utf-8", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", ico: "image/x-icon", woff2: "font/woff2" };
async function asset(env, path, deps, origin, versioned) {
  if (!/^(index\.html|config\.js|assets\/[\w.\-/]+|data\/[\w.\-]+\.json)$/.test(path) || path.includes("..")) return new Response("Not found", { status: 404, headers: SEC });
  if (env.ASSETS) {
    const r2 = await env.ASSETS.fetch(new Request(origin + "/" + (path === "index.html" ? "" : path))), h = new Headers(r2.headers);
    for (const k in SEC) h.set(k, SEC[k]);
    h.set("cache-control", /^(index\.html|config\.js|data\/)/.test(path) ? "no-cache" : versioned && /^assets\/(hub|metrics)\.(js|css)$/.test(path) ? "public, max-age=2592000, immutable" : "public, max-age=300");
    return new Response(r2.body, { status: r2.status, headers: h });
  }
  if (!/^[0-9a-f]{7,40}$/.test(str(env.ASSET_REF))) return new Response("Not found", { status: 404, headers: SEC });
  const url = REPO + env.ASSET_REF + "/" + path, cache = deps.cache, hitC = cache && await cache.match(url);
  if (hitC) return hitC;
  let r;
  try {
    r = await deps.fetch(url);
  } catch (e) {
    return new Response("Upstream error", { status: 502, headers: SEC });
  }
  if (!r.ok) return new Response("Not found", { status: r.status === 404 ? 404 : 502, headers: SEC });
  let body = await r.arrayBuffer();
  if (path === "config.js") body = new TextEncoder().encode(new TextDecoder().decode(body) + '\n;window.HUB_CONFIG=Object.assign(window.HUB_CONFIG||{},{auth:"session",apiBase:"/api",dataApiUrl:"/api/data",rosterApiUrl:"/api/roster",aiApiUrl:"/api/chat",liveStatsUrl:"/api/stats",imgApiUrl:"/api/img",formApiUrl:""});\n');
  const res = new Response(body, { status: 200, headers: { "content-type": TYPES[path.split(".").pop()] || "application/octet-stream", "cache-control": "public, max-age=300", ...SEC } });
  if (cache) await cache.put(url, res.clone());
  return res;
}
var NOTE_FILES = ["data/stats.json", "data/extra.json", "data/systems.json"];
var NOTE_KEEP = /* @__PURE__ */ new Set(["roster", "guardManpower"]);
function splitNotes(path, d) {
  const n2 = {}, take = (o, k) => {
    if (o && o.notes) {
      (n2[k[0]] = n2[k[0]] || {})[k[1]] = o.notes;
      delete o.notes;
    }
  };
  if (path === "data/stats.json") {
    const M = d.modules || {};
    for (const k in M) {
      take(M[k], ["modules", k]);
      if (k === "guardSatisfaction") for (const x of ["central", "unit"]) take(M[k][x], ["sat", x]);
    }
  }
  if (path === "data/extra.json") {
    for (const k in d) if (!NOTE_KEEP.has(k) && d[k] && typeof d[k] === "object") take(d[k], ["extra", k]);
    if (d.gradGuardGps && d.gradGuardGps.coords) {
      n2.gps = d.gradGuardGps.coords.outsideDetail;
      delete d.gradGuardGps.coords.outsideDetail;
    }
    n2.pending = d.pending || {};
    delete d.pending;
  }
  if (path === "data/systems.json") {
    n2.systems = {};
    for (const c of d.categories || []) for (const x of c.systems || []) {
      if (x.note) n2.systems[x.id] = x.note;
      delete x.note;
    }
  }
  return n2;
}
async function publicAsset(env, path, deps, origin, versioned) {
  const r = await asset(env, path, deps, origin, versioned);
  if (!r.ok || !NOTE_FILES.includes(path)) return r;
  const d = await r.clone().json().catch(() => null);
  if (!d || typeof d !== "object") return r;
  splitNotes(path, d);
  const h = new Headers(r.headers);
  ["etag", "content-length", "content-encoding", "last-modified"].forEach((k) => h.delete(k));
  return new Response(JSON.stringify(d), { status: 200, headers: h });
}
async function dataNotes(env, deps, origin) {
  const out = { modules: {}, sat: {}, extra: {}, systems: {}, pending: {} };
  for (const p of NOTE_FILES) {
    const r = await asset(env, p, deps, origin);
    if (!r.ok) throw new Err(503, "stats-unavailable");
    Object.assign(out, splitNotes(p, await r.json()));
  }
  return out;
}
var page = (title, msg, ip) => new Response('<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + '</title><body style="font-family:system-ui,sans-serif;max-width:560px;margin:12vh auto;padding:0 20px;color:#14231d"><h1 style="font-size:1.3rem">' + title + "</h1><p>" + msg + "</p>" + (ip ? '<p style="color:#555">IP \u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E40\u0E2B\u0E47\u0E19: <b>' + ip.replace(/[^0-9a-fA-F.:]/g, "") + "</b> \u2014 \u0E41\u0E08\u0E49\u0E07\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E30\u0E1A\u0E1A\u0E2B\u0E32\u0E01\u0E04\u0E27\u0E23\u0E40\u0E02\u0E49\u0E32\u0E44\u0E14\u0E49</p>" : "") + "</body></html>", { status: 403, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...SEC } });
async function handle(request, env, deps) {
  deps.ref = str(request.headers.get("cf-ray")).split("-")[0].slice(0, 40) || void 0;
  deps.diag = { n: 0, seen: /* @__PURE__ */ new Set(), pending: [] };
  deps.health = void 0;
  try {
    return await handleCore(request, env, deps);
  } finally {
    if (deps.diag.pending.length) await Promise.all(deps.diag.pending);
  }
}
async function handleCore(request, env, deps) {
  const url = new URL(request.url), path = url.pathname, api = path.startsWith("/api/"), net = network(request, env);
  try {
    if (net.mode === "badconfig") throw new Err(503, "bad-network-config");
    if (net.mode === "denied") return api ? json({ ok: false, code: "network-denied" }, 403) : page("\u0E40\u0E02\u0E49\u0E32\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E08\u0E32\u0E01\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E19\u0E35\u0E49", "\u0E23\u0E30\u0E1A\u0E1A\u0E19\u0E35\u0E49\u0E40\u0E1B\u0E34\u0E14\u0E43\u0E2B\u0E49\u0E43\u0E0A\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E20\u0E32\u0E22\u0E43\u0E19\u0E17\u0E35\u0E48\u0E01\u0E33\u0E2B\u0E19\u0E14", net.ip);
    if (!api) {
      if (request.method !== "GET" && request.method !== "HEAD") throw new Err(405, "method");
      return await publicAsset(env, path === "/" ? "index.html" : path.slice(1), deps, url.origin, /^\d{4,12}$/.test(url.searchParams.get("v") || ""));
    }
    if (path === "/api/health") {
      if (url.searchParams.get("probe") !== "1") return json({ ok: true, now: bkk(deps.now()) });
      await need(request, env, deps, true);
      const out = { ok: true, ref: str(env.ASSET_REF) || (env.ASSETS ? "pages" : ""), network: net.mode, now: bkk(deps.now()), ai: env.LLM_API_URL ? "external" : env.AI && env.AI_MODEL ? "workers-ai" : "none", admins: str(env.ADMIN_CODES) ? "set" : "unset", sources: {} };
      for (const k of Object.keys(SOURCES(env))) {
        try {
          await table(env, k, deps);
          out.sources[k] = "ok";
        } catch (e) {
          out.sources[k] = e instanceof Err ? e.code : "internal";
        }
      }
      try {
        await env.DB.prepare("SELECT 1 AS x").first();
        out.db = "ok";
      } catch (e) {
        out.db = "error";
      }
      return json(out);
    }
    if (path === "/api/relay/enroll" && request.method === "POST") return await relayEnroll(request, env, deps);
    if (path === "/api/relay/confirm" && request.method === "POST") return await relayConfirm(request, env, deps);
    if (path === "/api/me") {
      const s = await session(request, env, deps);
      if (s) {
        s.role = await roleOf(env, s.staff);
        s.health = await healthOf(env, s.staff, s.role);
      }
      return s ? json({ ok: true, user: { name: s.name, unit: s.unit, role: s.role, health: s.health }, exp: s.exp }) : json({ ok: false, code: "no-session" }, 401);
    }
    const m = request.method;
    if (path === "/api/login" && m === "POST") return await login(request, env, deps, net);
    if (path === "/api/logout" && m === "POST") {
      sameOrigin(request);
      const tok = cookieOf(request);
      if (tok) await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(await sha(tok)).run();
      return json({ ok: true }, 200, { "set-cookie": setCookie("x", 0) });
    }
    if (path === "/api/data" && m === "GET") {
      const t0 = Date.now(), s = await need(request, env, deps), k = url.searchParams.get("dataset") || "";
      if (!Object.prototype.hasOwnProperty.call(BUILD, k)) throw new Err(400, "unknown-dataset");
      const t1 = Date.now();
      deps.tm = { src: 0, how: "", d1: 0, d1b: 0, d1s: 0, d1err: 0 };
      let rows = await BUILD[k](env, deps);
      if (k === "staff") rows = rows.map(PUBLIC_STAFF(env));
      if (!s.health) rows = generalRows(k, rows);
      const t2 = Date.now();
      const asOf = bkk((await memoOf(env, k, deps) || { at: deps.now() }).at), body = JSON.stringify({ ok: true, dataset: k, rows, asOf, role: s.role }), t3 = Date.now(), tm = deps.tm;
      const st = "auth;dur=" + (t1 - t0) + ", src;dur=" + tm.src + ';desc="' + (tm.how || "-") + '", d1;dur=' + tm.d1 + ';desc="batch=' + tm.d1b + " stmts=" + tm.d1s + (tm.d1err ? " err" : "") + '", build;dur=' + Math.max(0, t2 - t1 - tm.src - tm.d1) + ", ser;dur=" + (t3 - t2);
      return new Response(body, { status: 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...SEC, "server-timing": st } });
    }
    if (path === "/api/sources" && m === "GET") {
      if (!(await need(request, env, deps)).health) throw new Err(403, "forbidden");
      return json(await sourcesStatus(env, deps, url.searchParams.get("deep") === "1"));
    }
    if (path === "/api/notes" && m === "GET") {
      if (!(await need(request, env, deps)).health) throw new Err(403, "forbidden");
      return json({ ok: true, notes: await dataNotes(env, deps, url.origin) });
    }
    if (path === "/api/stats" && m === "GET") {
      const s = await need(request, env, deps), r = await liveStats(env, deps, url.searchParams.get("scope") || "all");
      return json(s.health ? { ...r, view: "health" } : generalStats(r));
    }
    if (path === "/api/img" && m === "GET") {
      const a = need(request, env, deps);
      a.catch(() => {
      });
      return await img(request, env, deps, a);
    }
    if (path === "/api/roster" && m === "GET") return await rosterGet(env, await need(request, env, deps));
    if (path === "/api/roster" && m === "POST") return await rosterWrite(request, env, deps, await need(request, env, deps, true));
    if (path === "/api/roster/log" && m === "GET") {
      await need(request, env, deps, true);
      return json({ ok: true, rows: (await env.DB.prepare("SELECT seq, at, by, action, id, before, after FROM roster_log ORDER BY seq DESC LIMIT 100").all()).results });
    }
    if (path === "/api/chat" && m === "POST") return await chat(request, env, deps, await need(request, env, deps));
    throw new Err(404, "not-found");
  } catch (e) {
    const status = e instanceof Err ? e.status : 500, code = e instanceof Err ? e.code : "internal", ref = deps.ref;
    if (!(e instanceof Err) || status >= 500) logErr("route-error", { path, status, ref, stage: e && e.stage }, e, env, deps);
    const shown = deps.health === false ? generalCode(code) : code, plain = shown !== code;
    return api ? json(path === "/api/chat" ? { status: "error", code: shown, ref: status >= 500 ? ref : void 0 } : { ok: false, code: shown, ref: status >= 500 ? ref : void 0, ...e instanceof Err && e.extra && !plain ? e.extra : {} }, status) : new Response("Error", { status, headers: SEC });
  }
}
var _coldIsolate = () => {
  memo.clear();
  inflight.clear();
};
var _coldImg = () => {
  knownImg.clear();
  savedImg.clear();
  imgSaveFailAt = -Infinity;
  relayMemo = null;
};
var _reset = () => {
  memo.clear();
  inflight.clear();
  knownImg.clear();
  savedImg.clear();
  imgSaveFailAt = -Infinity;
  privImg.clear();
  imgInflight.clear();
  relayMemo = null;
  lastDeep = null;
  cacheEpoch++;
  _stat.reads = {};
};
var SCHEMA = [
  "CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, staff TEXT NOT NULL, name TEXT, unit TEXT, role TEXT NOT NULL, created INTEGER NOT NULL, exp INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS attempts(k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS roster(id TEXT PRIMARY KEY, team TEXT NOT NULL, role TEXT NOT NULL, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, ord INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS roster_log(seq INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, by TEXT NOT NULL, action TEXT NOT NULL, id TEXT, before TEXT, after TEXT)",
  "CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS imgids(id TEXT PRIMARY KEY, at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS stats_lkg(k TEXT PRIMARY KEY, cfg TEXT NOT NULL, at INTEGER NOT NULL, frag TEXT NOT NULL)",
  // รอบ 14 (migration: worker/migrations/0002_stats_lkg.sql)
  "CREATE TABLE IF NOT EXISTS diag_log(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, ref TEXT, rev TEXT, ev TEXT NOT NULL, route TEXT, scope TEXT, part TEXT, stage TEXT, status INTEGER, code TEXT, type TEXT, cause TEXT, msg TEXT)",
  // รอบ 14.2 (migration 0003_diag_log.sql)
  "CREATE INDEX IF NOT EXISTS diag_log_ref ON diag_log(ref)"
];
var src_default = { fetch: (request, env, ctx) => handle(request, env, { fetch: (u, o) => fetch(u, o), now: () => Date.now(), cache: caches.default, waitUntil: ctx && ctx.waitUntil ? (p) => ctx.waitUntil(p) : null }) };
export {
  DIAG_MAX,
  DIAG_PER_REQ,
  Err,
  GVIZ_SRC,
  IMG_ROWS_PER_STMT,
  IMG_STMTS_PER_BATCH,
  IMG_W,
  LF_YEARS,
  LKG_MAX,
  PRIVATE_SRC,
  PROMPT_VER,
  RELAY_COLS,
  RELAY_OK,
  RELAY_OPTIONAL,
  RELAY_VERSION,
  SCHEMA,
  SOURCES,
  STATS_SCOPES,
  WORKER_REV,
  _coldImg,
  _coldIsolate,
  _plantInflight,
  _reset,
  _stat,
  awAggregate,
  awNotes,
  cctvAggregate,
  cctvDT,
  clientIp,
  dateOrder,
  src_default as default,
  generalStats,
  handle,
  ipNum,
  lfMerge,
  lfRecords,
  lfRef,
  lfResolve,
  logErr,
  network,
  normDT,
  parseCidrs,
  parseCsv,
  persons,
  ruenthaiSummary,
  splitNotes,
  studentMotoSummary
};
