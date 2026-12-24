/* ================= Pay slips: monthly Excel upload by the office, each person downloads only their own =================
   The database only returns a person's own rows unless they are admin or principal. */
const PS_INFO = [["staff_id", "Staff ID", ["staffid", "empcode", "appstaffid"]], ["emp_no", "Employee Number", ["employeenumber", "employeeno", "empno", "employeeid"]],
  ["name", "Name", ["name", "staffname", "employeename"]], ["designation", "Designation", ["designation"]], ["function", "Function", ["function"]], ["location", "Location", ["location"]],
  ["bank_ac", "Bank Account", ["bankaccount", "bankaccountnumber", "accountnumber", "accountno", "bankaccountno"]], ["bank", "Bank Name", ["bankname", "bank"]], ["doj", "Date of Joining", ["dateofjoining", "doj", "joiningdate"]],
  ["pan", "PAN", ["pan", "pannumber", "incometaxnumber"]], ["uan", "UAN", ["uan", "uannumber", "universalaccountnumber"]], ["pf", "PF Account Number", ["pfaccountnumber", "pfnumber", "pfno", "pfaccountno"]],
  ["esi_no", "ESI Number", ["esinumber", "esino"]], ["pran", "PRAN", ["pran", "praccountnumber", "praccountnumberpran"]], ["present", "Days Present", ["dayspresent", "present", "presentdays"]]];
const PS_EARN = [["BASIC", ["basic", "basicpay"]], ["GRADE PAY", ["gradepay", "gp"]], ["DEARNESS ALLOWANCE", ["dearnessallowance", "da"]], ["HOUSE RENT ALLOWANCE", ["houserentallowance", "hra"]], ["OTHER ALLOWANCE", ["otherallowance", "otherallowances"]]];
const PS_DED = [["EPF", ["epf", "pf"]], ["ESI", ["esi"]], ["PROFESSIONAL TAX", ["professionaltax", "ptax", "pt"]], ["TDS", ["tds", "incometax"]], ["LOSS OF PAY", ["lossofpay", "lop"]], ["OTHER DEDUCTION", ["otherdeduction", "otherdeductions"]]];
const PS_SKIP = ["sno", "slno", "serialnumber", "totalearnings", "totaldeductions", "grosssalary", "gross"], PS_NET = ["netamount", "netpay", "netsalary"];
const PS_MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const psMonthName = m => `${PS_FULL[+m.slice(5, 7) - 1]}-${m.slice(0, 4)}`;
const psAmt = n => Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const psNum = v => { const s = String(v ?? "").replace(/[,₹\s]/g, ""); return s === "" || s === "-" ? 0 : Number(s); };
const psSum = a => Math.round(a.reduce((t, x) => t + x[1], 0) * 100) / 100;
const psNet = d => Math.round((psSum(d.earnings) - psSum(d.deductions)) * 100) / 100;
const psDate = v => v instanceof Date ? `${pad(v.getDate())}-${PS_MON[v.getMonth()]}-${v.getFullYear()}` : String(v ?? "").trim();
function psWords(n) {
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = x => x < 20 ? a[x] : (b[Math.floor(x / 10)] + " " + a[x % 10]).trim();
  const go = x => { let s = []; for (const [v, l] of [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"], [100, "Hundred"]]) if (x >= v) { s.push(go(Math.floor(x / v)), l); x %= v; } if (x) s.push(two(x)); return s.join(" "); };
  const r = Math.floor(n), p = Math.round((n - r) * 100);
  return `INR ${go(r) || "Zero"}${p ? " and " + two(p) + " Paise" : ""} Only`;
}

/* ---------- PDF: positions follow the college's printed pay slip ---------- */
async function psImage(draw, w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; await draw(c.getContext("2d")); return c.toDataURL("image/png"); }
async function psDoc(rows) {
  if (!window.jspdf) await loadJs("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  const logo = await psImage(x => new Promise((ok, no) => { const i = new Image(); i.onload = () => { x.fillStyle = "#fff"; x.fillRect(0, 0, 300, 300); x.drawImage(i, 0, 0, 300, 300); ok(); }; i.onerror = no; i.src = LOGO; }), 300, 300);
  const rupee = await psImage(x => { x.font = "bold 52px sans-serif"; x.textBaseline = "middle"; x.textAlign = "center"; x.fillText("₹", 24, 34); }, 48, 64);
  const doc = new window.jspdf.jsPDF({ format: "a4", unit: "pt" });
  rows.forEach((row, n) => { if (n) doc.addPage(); psPage(doc, row, logo, rupee); });
  return doc;
}
function psPage(doc, row, logo, rupee) {
  const d = row.data, k = 595.28 / 1080, X = x => x * k, Y = y => (y - 300) * k;
  const text = (s, x, y, { size = 9.6, bold = false, align = "left", max = 0 } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal"); let z = size; doc.setFontSize(z); s = String(s ?? "");
    while (max && z > 5 && doc.getTextWidth(s) > X(max)) doc.setFontSize(z -= 0.25);
    doc.text(s, X(x), Y(y), { align, baseline: "middle" });
  };
  const line = (x1, y1, x2, y2) => doc.line(X(x1), Y(y1), X(x2), Y(y2));
  doc.setLineWidth(0.6); doc.setDrawColor(20);
  doc.addImage(logo, "PNG", X(88), Y(330), X(82), X(82));
  text("TAGORE COLLEGE OF ARTS AND SCIENCE", 496, 348, { size: 12.2, bold: true, align: "center" });
  text("NO 7 CLC WORKS ROAD NEW COLONY", 480, 374, { size: 10, align: "center" });
  text("CHROMEPET, CHENNAI", 485, 399, { size: 10, align: "center" }); line(389, 411, 600, 411);
  text("Pay Slip", 493, 438, { size: 12.2, bold: true, align: "center" });
  text("for " + psMonthName(row.month), 488, 460, { bold: true, size: 9, align: "center" });
  text(d.name, 494, 506, { size: 11.6, bold: true, align: "center", max: 800 });
  line(65, 529, 926, 529);
  const bank = [d.bank_ac, d.bank].filter(Boolean).join(", ");
  [["Employee Number", d.emp_no], ["Function", d.function], ["Designation", d.designation], ["Location", d.location], ["Bank Details", bank], ["Date of joining", d.doj]]
    .forEach(([l, v], i) => { const y = 546 + i * 23.5; text(l, 69, y); text(":", 259, y); text(v, 272, y, { max: 215 }); });
  [["Income Tax Number (PAN)", d.pan], ["Universal Account Number (UAN)", d.uan], ["PF account number", d.pf], ["ESI Number", d.esi_no], ["PR Account Number (PRAN)", d.pran]]
    .forEach(([l, v], i) => { const y = 546 + i * 23.5; text(l, 499, y, { max: 185 }); text(":", 689, y); text(v, 702, y, { max: 222 }); });
  line(65, 674, 926, 674);
  [697, 724, 769].forEach(y => line(65, y, 495, y)); [65, 392, 495].forEach(x => line(x, 697, x, 769));
  text("Attendance Details", 69, 712, { bold: true }); text("Value", 440, 712, { bold: true, align: "center" });
  text("PRESENT", 69, 739); if (d.present !== "" && d.present != null) text(`${d.present} Days`, 486, 739, { align: "right" });
  const rows = Math.max(5, d.earnings.length, d.deductions.length), top = 810, end = 797 + rows * 23.5, tot = end + 26, net = tot + 28;
  [796, end, tot].forEach(y => line(65, y, 926, y)); line(65, 769, 926, 769);
  [65, 289, 392].forEach(x => line(x, 769, x, net)); [496, 719, 822, 926].forEach(x => line(x, 769, x, net)); line(65, net - 2, 496, net - 2); line(496, net, 926, net);
  const headY = 783;
  text("Earnings", 69, headY, { bold: true }); text("Amount", 370, headY, { bold: true, align: "right" }); text("Gross Salary", 396, headY, { bold: true, max: 92 });
  text("Deductions", 499, headY, { bold: true }); text("Amount", 800, headY, { bold: true, align: "right" }); text("Gross Salary", 826, headY, { bold: true, max: 92 });
  d.earnings.forEach(([l, v], i) => { const y = top + i * 23.5; text(l, 69, y, { max: 214 }); text(psAmt(v), 377, y, { align: "right" }); text(psAmt(v), 481, y, { align: "right" }); });
  d.deductions.forEach(([l, v], i) => { const y = top + i * 23.5; text(l, 499, y, { max: 214 }); text(psAmt(v), 809, y, { align: "right" }); text(psAmt(v), 913, y, { align: "right" }); });
  const e = psSum(d.earnings), dd = psSum(d.deductions), nt = psNet(d), ty = end + 14, ny = tot + 14;
  text("Total Earnings", 69, ty, { bold: true }); text(psAmt(e), 377, ty, { bold: true, align: "right" }); text(psAmt(e), 481, ty, { bold: true, align: "right" });
  text("Total Deductions", 499, ty, { bold: true }); text(psAmt(dd), 809, ty, { bold: true, align: "right" }); text(psAmt(dd), 913, ty, { bold: true, align: "right" });
  text("Net Amount", 499, ny, { bold: true });
  [[722, 809], [825, 913]].forEach(([a, b]) => { doc.addImage(rupee, "PNG", X(a), Y(ny - 10), X(14), X(19)); text(psAmt(nt), b, ny, { bold: true, align: "right", max: 72 }); });
  text("Amount (in words):", 69, net + 16, { size: 8 }); text(psWords(nt), 69, net + 37, { size: 9, max: 860 });
  text("This is a Computer Generated Pay Slip", 473, net + 81, { align: "center" });
}
async function psDownload(rows, name) { (await psDoc(rows)).save(name); }
const psFile = r => `Payslip ${psMonthName(r.month)} ${String(r.data.name).replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim()}.pdf`;

/* ---------- Data ---------- */
const psIsAdmin = () => S.me?.role === "admin";
const psMonth = () => (S.ui.psMonth ||= TODAY.slice(0, 7));
async function psLoad() {
  S.data.psMine = await q(sb.from("payslips").select("*").eq("person_id", S.me.id).order("month", { ascending: false }));
  if (!psIsAdmin()) return;
  const [all, people, prof, used] = await Promise.all([
    q(sb.from("payslips").select("*").eq("month", psMonth() + "-01")),
    q(sb.from("people").select("id,full_name,role,is_active").neq("role", "student").order("full_name")),
    q(sb.from("faculty_profiles").select("person_id,employee_id,designation")),
    q(sb.from("payslips").select("person_id,emp_no"))]);
  const fp = Object.fromEntries(prof.map(p => [p.person_id, p]));
  S.data.psAll = all;
  S.data.psStaff = people.filter(p => p.is_active).map(p => ({ ...p, staff_id: fp[p.id]?.employee_id || "", designation: fp[p.id]?.designation || "" }));
  S.data.psUsed = Object.fromEntries(used.filter(u => u.emp_no).map(u => [normKey(u.emp_no), u.person_id]));
}

/* ---------- Excel ---------- */
function psTemplate() {
  if (!XL_OK()) throw new Error("The Excel tool did not load. Check the internet connection and reload.");
  const head = [...PS_INFO.map(x => x[1]), ...PS_EARN.map(x => x[0]), ...PS_DED.map(x => x[0]), "Net Amount"];
  const last = Object.fromEntries((S.data.psAll || []).map(r => [r.person_id, r]));
  saveXlsx(`Payslip sheet ${psMonthName(psMonth() + "-01")}.xlsx`, [head, ...S.data.psStaff.map(p => {
    const d = last[p.id]?.data, amt = l => [...(d?.earnings || []), ...(d?.deductions || [])].find(x => x[0] === l)?.[1] ?? "";
    return [...PS_INFO.map(([k]) => d?.[k] ?? (k === "staff_id" ? p.staff_id : k === "name" ? p.full_name : k === "designation" ? p.designation : "")), ...PS_EARN.map(x => amt(x[0])), ...PS_DED.map(x => amt(x[0])), ""];
  })], "Pay slips");
}
async function psRead(file) {
  if (!XL_OK()) throw new Error("The Excel tool did not load. Check the internet connection and reload.");
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
  const aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: "" });
  const hi = aoa.findIndex(r => r.some(c => PS_EARN[0][1].includes(normKey(c))));
  if (hi < 0) throw new Error("No header row with a BASIC column was found. Please use the Excel template.");
  const head = aoa[hi].map(normKey), col = al => head.findIndex(h => al.includes(h));
  const known = [...PS_INFO.flatMap(x => x[2]), ...PS_EARN.flatMap(x => x[1]), ...PS_DED.flatMap(x => x[1]), ...PS_SKIP, ...PS_NET];
  const extra = aoa[hi].filter((h, i) => head[i] && !known.includes(head[i]) && aoa.slice(hi + 1).some(r => psNum(r[i]) > 0));
  if (extra.length) throw new Error(`These columns have amounts but are not recognised: ${extra.join(", ")}. Rename them to match the template.`);
  const byStaff = Object.fromEntries(S.data.psStaff.filter(p => p.staff_id).map(p => [normKey(p.staff_id), p.id]));
  return aoa.slice(hi + 1).map((line, n) => {
    const data = {}, problems = [];
    PS_INFO.forEach(([k, , al]) => { const i = col(al); data[k] = i < 0 ? "" : k === "doj" ? psDate(line[i]) : String(line[i] ?? "").trim(); });
    const money = list => list.map(([l, al]) => { const i = col(al); if (i < 0) return null; const v = psNum(line[i]); if (!Number.isFinite(v) || v < 0) { problems.push(`${l} is not a valid amount`); return null; } return v ? [l, v] : null; }).filter(Boolean);
    data.earnings = money(PS_EARN); data.deductions = money(PS_DED);
    if (!data.earnings.length) return null;
    const ni = col(PS_NET); if (ni >= 0 && String(line[ni]).trim() !== "" && Math.abs(psNum(line[ni]) - psNet(data)) > 1) problems.push(`Net Amount in the sheet does not match ${psAmt(psNet(data))}`);
    if (psNet(data) < 0) problems.push("Deductions are more than earnings");
    const person = byStaff[normKey(data.staff_id)] || S.data.psUsed[normKey(data.emp_no)] || "";
    return { n: hi + n + 2, data, problems, person };
  }).filter(Boolean);
}

/* ---------- Pages ---------- */
function psMineCard() {
  const rows = (S.data.psMine || []).map(r => `<div class="row between" style="gap:10px;flex-wrap:nowrap"><div style="min-width:0"><b>${psMonthName(r.month)}</b><div class="muted" style="font-size:.8rem">Net ₹${psAmt(psNet(r.data))}</div></div>
    <div class="row" style="flex-wrap:nowrap"><button class="btn btn-ghost" data-act="ps-view" data-id="${r.id}">View</button><button class="btn btn-primary" data-act="ps-pdf" data-id="${r.id}">${icon("download")} PDF</button></div></div>`);
  return `<section class="card stack"><h3 style="margin:0">${icon("wallet")} My pay slips</h3>${rows.length ? `<div class="list">${rows.join("")}</div>` : empty("No pay slip has been published for you yet.", "wallet")}</section>`;
}
function psPreview() {
  const p = S.ui.psPrev; if (!p) return "";
  const count = p.rows.filter(r => r.person && !r.problems.length).length;
  const opts = sel => `<option value="">Choose the staff member</option>` + S.data.psStaff.map(s => `<option value="${s.id}" ${s.id === sel ? "selected" : ""}>${esc(s.full_name)}${s.staff_id ? ` (${esc(s.staff_id)})` : ""}</option>`).join("");
  return `<div class="alert ${count === p.rows.length ? "" : "warn"}">${icon("info")}<div><p><b>${count} of ${p.rows.length}</b> rows are ready for ${psMonthName(p.month + "-01")}. Check each name before publishing.</p></div></div>
    ${table(["Row", "Name in sheet", "Staff account", "Net", "Check"], p.rows.map((r, i) => `<tr><td class="num">${r.n}</td><td>${esc(r.data.name || r.data.emp_no)}</td><td><select class="input" data-psrow="${i}" style="min-width:200px">${opts(r.person)}</select></td><td class="num">${psAmt(psNet(r.data))}</td><td>${r.problems.length ? badge(r.problems.join("; "), "bad") : r.person ? badge("Ready", "ok") : badge("Not matched", "warn")}</td></tr>`))}
    <div class="row"><button class="btn btn-primary" data-act="ps-publish" ${count ? "" : "disabled"}>${icon("upload")} Publish ${count} pay slip${count === 1 ? "" : "s"}</button><button class="btn btn-ghost" data-act="ps-cancel">Cancel</button></div>`;
}
function psView() {
  if (!psIsAdmin()) return pageHead("Pay Slips", "Your monthly salary slips. Only you and the administration can see them.") + psMineCard();
  const staff = Object.fromEntries(S.data.psStaff.map(p => [p.id, p.full_name]));
  const done = (S.data.psAll || []).map(r => `<tr><td>${esc(staff[r.person_id] || r.data.name)}</td><td class="num">${psAmt(psNet(r.data))}</td><td><div class="row" style="flex-wrap:nowrap"><button class="btn btn-ghost" data-act="ps-pdf" data-id="${r.id}">${icon("download")} PDF</button><button class="btn btn-ghost" data-act="ps-del" data-id="${r.id}">Delete</button></div></td></tr>`);
  return pageHead("Pay Slips", "Upload one Excel sheet for the month. Each staff member sees only their own slip.") +
    `<section class="card stack"><div class="row" style="align-items:flex-end;flex-wrap:wrap"><div class="field" style="max-width:200px"><label for="ps-m">Salary month</label><input class="input" type="month" id="ps-m" data-ui="psMonth" data-reload="1" value="${psMonth()}"></div>
      <button class="btn btn-ghost" data-act="ps-template">${icon("download")} Excel template</button></div>
      <div class="field"><label for="ps-file">Upload the filled Excel sheet</label><input class="input" type="file" id="ps-file" accept=".xlsx,.xls,.csv"></div>${psPreview()}</section>
    <section class="card stack"><div class="row between"><h3 style="margin:0">${icon("wallet")} Published for ${psMonthName(psMonth() + "-01")}</h3>${done.length ? `<button class="btn btn-ghost" data-act="ps-all">${icon("download")} All in one PDF</button>` : ""}</div>${table(["Staff", "Net", ""], done, "Nothing published for this month.")}</section>` + psMineCard();
}
const psFind = id => [...(S.data.psMine || []), ...(S.data.psAll || [])].find(r => r.id === id);
ACT["ps-pdf"] = async t => { const r = psFind(t.dataset.id); if (!r) return; try { await psDownload([r], psFile(r)); toast("Pay slip PDF created"); } catch (e) { toast(errMsg(e), "bad"); } };
ACT["ps-all"] = async () => { try { await psDownload(S.data.psAll, `Payslips ${psMonthName(psMonth() + "-01")}.pdf`); } catch (e) { toast(errMsg(e), "bad"); } };
ACT["ps-view"] = t => { const r = psFind(t.dataset.id); if (!r) return; const d = r.data;
  const list = (title, a, total) => `<h3 style="margin:14px 0 4px">${title}</h3>${[...a, ["Total", total]].map(([l, v], i) => `<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap;${i === a.length ? "font-weight:700" : ""}"><span>${esc(l)}</span><span class="num">${psAmt(v)}</span></div>`).join("")}`;
  openModal({ title: `Pay slip · ${psMonthName(r.month)}`, body: `<p><b>${esc(d.name)}</b><br><span class="muted">${esc([d.emp_no, d.designation].filter(Boolean).join(" · "))}</span></p>${list("Earnings", d.earnings, psSum(d.earnings))}${list("Deductions", d.deductions, psSum(d.deductions))}<p style="font-size:1.1rem"><b>Net ₹${psAmt(psNet(d))}</b><br><span class="muted" style="font-size:.85rem">${psWords(psNet(d))}</span></p>`, foot: `<button class="btn btn-primary" data-act="ps-pdf" data-id="${r.id}">${icon("download")} Download PDF</button>` });
};
ACT["ps-template"] = () => { try { psTemplate(); } catch (e) { toast(errMsg(e), "bad"); } };
ACT["ps-cancel"] = () => { S.ui.psPrev = null; rerender(); };
ACT["ps-del"] = t => confirmBox("Delete this pay slip?", "The staff member will no longer see it.", "Delete", async () => { try { await q(sb.from("payslips").delete().eq("id", t.dataset.id)); toast("Pay slip deleted"); refresh(); } catch (e) { toast(errMsg(e), "bad"); } });
ACT["ps-publish"] = async t => {
  const p = S.ui.psPrev; if (!p) return;
  const ready = p.rows.filter(r => r.person && !r.problems.length);
  if (new Set(ready.map(r => r.person)).size !== ready.length) return toast("The same staff member is chosen on two rows. Please correct it.", "bad");
  const done = await busyBtn(t);
  try {
    await q(sb.from("payslips").upsert(ready.map(r => ({ person_id: r.person, month: p.month + "-01", emp_no: r.data.emp_no || null, uploaded_by: S.me.id, updated_at: new Date().toISOString(),
      data: { ...r.data, name: r.data.name || S.data.psStaff.find(s => s.id === r.person).full_name } })), { onConflict: "person_id,month" }));
    S.ui.psPrev = null; toast(`${ready.length} pay slip${ready.length === 1 ? "" : "s"} published`); await refresh();
  } catch (e) { done(); toast(errMsg(e), "bad"); }
};
document.addEventListener("change", async e => {
  const el = e.target;
  if (el.id === "ps-m") S.ui.psPrev = null;
  if (el.dataset?.psrow !== undefined && S.ui.psPrev) { S.ui.psPrev.rows[+el.dataset.psrow].person = el.value; rerender(); }
  if (el.id === "ps-file" && el.files[0]) {
    try { const rows = await psRead(el.files[0]); if (!rows.length) throw new Error("No rows with amounts were found in the sheet."); S.ui.psPrev = { month: psMonth(), rows }; }
    catch (x) { S.ui.psPrev = null; toast(errMsg(x), "bad"); }
    rerender();
  }
});

/* ---------- Menu ---------- */
const PS_PAGE = ["payslips", "Pay Slips", "wallet"];
function psNav(role) {
  const groups = NAV[role]; if (!groups || groups.some(g => g[1].some(x => x[0] === "payslips"))) return;
  const g = groups.find(x => x[1].some(y => y[0] === "myatt")) || (role === "admin" && groups.find(x => x[1].some(y => y[0] === "staff"))) || groups[0];
  g[1].push(PS_PAGE);
}
["admin", "faculty", "hod", "office", "security"].forEach(r => { LOAD[r].payslips = psLoad; VIEWS[r].payslips = psView; psNav(r); });
{ const _on = officeNav; officeNav = () => { _on(); psNav("office"); }; }
if (typeof BK_TABLES !== "undefined") BK_TABLES.splice(BK_TABLES.indexOf("faculty_profiles") + 1, 0, "payslips");
if (S.booted && S.me) { if (S.me.role === "office") psNav("office"); rerender(); }
