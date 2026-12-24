/* ================= Staff in and out: daily times in My Attendance, and monthly PDF types for reports ================= */
const stfHm = t => t ? String(t).slice(0, 5) : "";
const stfMins = r => r?.in_time && r?.out_time ? Math.max(0, toMin(r.out_time) - toMin(r.in_time)) : 0;
const stfDur = m => m ? `${Math.floor(m / 60)}h ${pad(m % 60)}m` : "–";
const stfRemark = r => [isLate(r) ? "Late" : "", isEarly(r) ? "Left early" : "", r.in_time && !r.out_time && r.on_date < TODAY ? "No out punch" : ""].filter(Boolean).join(", ");

/* ---------- My Attendance: a day-by-day In / Out list under the calendar ---------- */
{ const base = VIEWS.faculty.myatt;
  const view = () => {
    const [a, b] = monthRange(monthOf()), dept = S.me.department_id, m = Object.fromEntries((S.data.myatt || []).map(r => [r.on_date, r]));
    const rows = saDays(a, b).filter(d => d <= TODAY).reverse().map(d => { const r = hdEff(m[d], d, dept), hol = !r && saHol(d, dept), day = `<td class="num"><b>${fmtShort(d)}</b> <span class="faint">${DOW3[dowOf(d)]}</span></td>`;
      if (!r) return `<tr>${day}<td>–</td><td>–</td><td>–</td><td>${hol ? badge(hol, "info") : `<span class="muted">No data</span>`}</td></tr>`;
      const note = stfRemark(r);
      return `<tr>${day}<td class="num">${fmtT(r.in_time)}</td><td class="num">${fmtT(r.out_time)}</td><td class="num">${stfDur(stfMins(r))}</td><td>${badge(SA_LABEL[r.status], SA_TONE[r.status])}${note ? `<div class="faint" style="font-size:.72rem">${esc(note)}</div>` : ""}</td></tr>`; });
    return base() + `<section class="card stack"><h3 style="margin:0">${icon("clock")} Daily in and out</h3>${table(["Date", "In", "Out", "Hours", "Status"], rows, "No days to show in this month.")}</section>`;
  };
  ["faculty", "hod", "office", "security", "admin"].forEach(r => { if (VIEWS[r]?.myatt) VIEWS[r].myatt = view; });
}

/* ---------- Reports: monthly PDF in several types ---------- */
const STF_TYPES = [["inout", "In and Out register", "Every staff, every day, with in time over out time."],
  ["person", "Staff-wise In and Out sheet", "One page for each person: date, in, out, hours and status."],
  ["summary", "Monthly summary", "Totals: present, absent, leave, late, left early, hours and %."],
  ["late", "Late and early-leaving list", "Only the days someone came late, left early or did not punch out."],
  ["register", "Attendance register", "P, A, OD, CL codes for every day."]];

{ const base = saReports;
  saReports = function () {
    const mo = S.ui.saRepMonth || TODAY.slice(0, 7), list = staffScope(), who = list.some(s => s.id === S.ui.srWho) ? S.ui.srWho : "";
    return base() + `<div class="card stack"><h3 style="margin:0">${icon("download")} Monthly PDF downloads</h3>
      <div class="row filter-row" style="align-items:flex-end;flex-wrap:wrap"><div class="field" style="max-width:190px"><label for="sr-pm">Month</label><input class="input" type="month" id="sr-pm" value="${mo}" max="${TODAY.slice(0, 7)}" data-ui="saRepMonth"></div>
      <div class="field" style="flex:1 1 220px;max-width:320px"><label for="sr-who">Staff</label><select class="input" id="sr-who" data-ui="srWho"><option value="">All staff (${list.length})</option>${list.map(s => `<option value="${s.id}" ${s.id === who ? "selected" : ""}>${esc(s.full_name)}${ecode(s.id) ? " · " + esc(ecode(s.id)) : ""}</option>`).join("")}</select></div></div>
      <div class="list">${STF_TYPES.map(([k, l, d]) => `<div class="row between" style="gap:10px;flex-wrap:nowrap"><div style="min-width:0"><b>${l}</b><div class="muted" style="font-size:.8rem">${d}</div></div><button class="btn btn-primary btn-sm" data-act="sr-pdf" data-kind="${k}" data-busy="Preparing…">${icon("download", "sm")} PDF</button></div>`).join("")}</div></div>`;
  };
}

async function stfDoc(orientation) {
  if (!window.jspdf) await loadJs("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  if (!window.jspdf.jsPDF.API.autoTable) await loadJs("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js");
  return new window.jspdf.jsPDF({ orientation, format: "a4" });
}
const stfClean = x => String(x ?? "").replace(/[\u2013\u2014]/g, "-");
function stfHead(doc, title) {
  const mid = doc.internal.pageSize.getWidth() / 2;
  doc.setFontSize(12); doc.text(stfClean(S.settings?.college_name || "Tagore College of Arts and Science"), mid, 10, { align: "center" });
  doc.setFontSize(10); doc.text(stfClean(title), mid, 16, { align: "center" });
}
const stfTable = (doc, head, body, more = {}) => doc.autoTable({ startY: 20, margin: { left: 7, right: 7, top: 20, bottom: 10 }, theme: "grid", head: [head], body: body.map(r => r.map(stfClean)), styles: { fontSize: 8, cellPadding: 1.2, valign: "middle", lineWidth: .1 }, headStyles: { fillColor: [6, 36, 90] }, ...more });

async function stfPdf(kind) {
  const mo = S.ui.saRepMonth || TODAY.slice(0, 7), [a, b] = monthRange(mo), who = S.ui.srWho;
  let list = staffScope(); if (who && list.some(s => s.id === who)) list = list.filter(s => s.id === who);
  const recs = await saRange(a, b), m = idxRecs(recs), ids = new Set(list.map(s => s.id));
  if (!recs.some(r => ids.has(r.person_id))) return toast("No attendance has been recorded for that month.", "info");
  const [y, n] = mo.split("-").map(Number), month = new Date(y, n - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" }), days = saDays(a, b).filter(d => d <= TODAY);
  const rec = (s, d) => hdEff(m[s.id + "|" + d], d, s.department_id), recsOf = s => days.map(d => rec(s, d)).filter(Boolean);
  const [, label] = STF_TYPES.find(x => x[0] === kind), title = `${label} - ${month}`;
  const doc = await stfDoc(kind === "inout" || kind === "summary" ? "landscape" : "portrait");

  if (kind === "inout") {
    const head = ["Code", "Staff", ...days.map(d => `${+d.slice(8)}\n${DOW3[dowOf(d)].slice(0, 2)}`)];
    const body = list.map(s => [ecode(s.id), s.full_name, ...days.map(d => { const r = rec(s, d); if (!r) return saHol(d, s.department_id) ? "HL" : "";
      return r.in_time ? `${stfHm(r.in_time)}${isLate(r) ? "*" : ""}\n${stfHm(r.out_time) || "-"}` : SA_CODE[r.status]; })]);
    stfTable(doc, head, body, { margin: { left: 4, right: 4, top: 20, bottom: 12 }, styles: { fontSize: 4.8, cellPadding: .4, halign: "center", valign: "middle", lineWidth: .1 }, columnStyles: { 0: { cellWidth: 9 }, 1: { cellWidth: 28, halign: "left" } }, didDrawPage: () => { stfHead(doc, title); doc.setFontSize(7); doc.text("Top: in time   Bottom: out time (24-hour)   * Late   - No out punch   HL Holiday / Sunday", 4, doc.internal.pageSize.getHeight() - 5); } });
  } else if (kind === "person") {
    list.forEach((s, i) => {
      if (i) doc.addPage();
      const rs = recsOf(s), c = tally(rs), mins = rs.reduce((t, r) => t + stfMins(r), 0);
      stfHead(doc, title); doc.setFontSize(9); doc.text(stfClean(`${s.full_name}${ecode(s.id) ? "  (" + ecode(s.id) + ")" : ""}  -  ${deptName(s.department_id) || ""}`), 7, 23);
      stfTable(doc, ["Date", "Day", "In", "Out", "Hours", "Status", "Remarks"], days.map(d => { const r = rec(s, d); return r
        ? [fmtShort(d), DOW3[dowOf(d)], r.in_time ? fmtT(r.in_time) : "", r.out_time ? fmtT(r.out_time) : "", stfMins(r) ? stfDur(stfMins(r)) : "", SA_LABEL[r.status], stfRemark(r)]
        : [fmtShort(d), DOW3[dowOf(d)], "", "", "", saHol(d, s.department_id) || "No data", ""]; }), { startY: 26, styles: { fontSize: 7.5, cellPadding: .9, lineWidth: .1 } });
      doc.setFontSize(8); doc.text(`Present ${c.present}   Half day ${c.half}   Absent ${c.absent}   On duty ${c.od}   Leave ${c.cl + c.pl + c.leave}   Late ${c.late}   Total hours ${stfClean(stfDur(mins))}`, 7, doc.lastAutoTable.finalY + 6);
    });
  } else if (kind === "summary") {
    stfTable(doc, ["Code", "Staff", "Department", "Present", "Half day", "Absent", "On duty", "Leave", "Late", "Left early", "No out punch", "Total hours", "%"], list.map(s => { const rs = recsOf(s), c = tally(rs);
      return [ecode(s.id), s.full_name, deptName(s.department_id), c.present, c.half, c.absent, c.od, c.cl + c.pl + c.leave, c.late, rs.filter(isEarly).length, rs.filter(r => r.in_time && !r.out_time && r.on_date < TODAY).length, stfDur(rs.reduce((t, r) => t + stfMins(r), 0)), c.pct ?? ""]; }), { didDrawPage: () => stfHead(doc, title) });
  } else if (kind === "late") {
    const body = [];
    days.forEach(d => list.forEach(s => { const r = rec(s, d); if (r && stfRemark(r)) body.push([`${fmtShort(d)} ${DOW3[dowOf(d)]}`, ecode(s.id), s.full_name, r.in_time ? fmtT(r.in_time) : "", r.out_time ? fmtT(r.out_time) : "", stfRemark(r)]); }));
    if (!body.length) return toast("Nobody was late or left early in that month.", "info");
    stfTable(doc, ["Date", "Code", "Staff", "In", "Out", "Remarks"], body, { didDrawPage: () => stfHead(doc, title) });
  }
  doc.save(`staff-${kind === "person" ? "in-out-sheets" : kind === "inout" ? "in-out-register" : kind}-${mo}.pdf`);
  toast(`${label} downloaded`, "ok");
}
ACT["sr-pdf"] = async t => {
  /* the code register already exists; it uses the same month and department */
  if (t.dataset.kind === "register") { t.dataset.fmt = "pdf"; t.dataset.m = S.ui.saRepMonth || TODAY.slice(0, 7); t.dataset.kind = "monthly"; try { await ACT["sa-report"](t); } finally { t.dataset.kind = "register"; } return; }
  const done = await busyBtn(t);
  try { await stfPdf(t.dataset.kind); } catch (e) { toast(errMsg(e), "bad"); } finally { done(); }
};
