/* ================= Library: counter, catalogue, members, loans, journals, question papers, AutoLib import ================= */

/* ---------- Reading an AutoLib (MySQL dump) backup. Only the tables and columns listed here are read;
   passwords, birth dates, addresses, phone numbers and e-mail addresses are never picked up. ---------- */
const ALIB_COLS = {
  book_mas: ["Access_No", "Title", "Author_Name", "Call_No", "Edition", "Language", "Year_Pub", "Pages", "ISBN", "Bprice", "Location", "Availability", "Sub_Code", "Pub_Code", "Dept_Code", "Document", "received_date"],
  member_mas: ["Member_Code", "Member_Name", "Dept_Code", "Course_Code", "Group_Code"],
  issue_mas: ["member_Code", "Access_No", "Issue_Date", "Due_Date", "Doc_Type"],
  issue_history: ["member_Code", "Access_No", "Issue_Date", "Due_Date", "Return_Date", "Fine_Amount", "Doc_Type"],
  missing_mas: ["access_no", "doc_type", "status"],
  journal_mas: ["Jnl_Code", "Jnl_Name", "ISSN", "Frequency", "Sub_Code", "Dept_Code", "Pub_Code", "Language", "Jnl_Type"],
  question_bank: ["QB_COde", "University", "Sub_Name", "Sub_Code", "Dept", "Course", "Year", "Month", "Semester"],
  department_mas: ["Dept_Code", "Dept_Name"], course_mas: ["Course_Code", "Course_Name", "Course_Major"],
  group_mas: ["Group_Code", "Group_Name"], subject_mas: ["Sub_code", "Sub_Name"], sup_pub_mas: ["SP_Code", "SP_Name"],
};
function alibTuples(s, from, cb) {
  const ESC = { n: "\n", r: "\r", t: "\t", 0: "" };
  let i = from, row = null;
  for (; i < s.length; i++) {
    const c = s[i];
    if (!row) { if (c === "(") row = []; else if (c === ";") return; continue; }
    if (c === "'") {
      let v = "", j = i + 1;
      for (; j < s.length; j++) { const d = s[j]; if (d === "\\") { const e = s[++j]; v += e in ESC ? ESC[e] : e; } else if (d === "'") { if (s[j + 1] === "'") { v += "'"; j++; } else break; } else v += d; }
      row.push(v); i = j;
    } else if (c === ")") { cb(row); row = null; }
    else if (c !== "," && c !== " ") { let j = i; while (j < s.length && s[j] !== "," && s[j] !== ")") j++; const v = s.slice(i, j).trim(); row.push(v === "NULL" ? null : v); i = j - 1; }
  }
}
function alibTables(text) {
  const out = {};
  for (const [name, want] of Object.entries(ALIB_COLS)) {
    out[name] = [];
    const def = text.indexOf("CREATE TABLE `" + name + "` ("); if (def < 0) continue;
    const block = text.slice(def, text.indexOf("\n)", def)), cols = [...block.matchAll(/^\s+`([^`]+)`/gm)].map(m => m[1].toLowerCase());
    const pick = want.map(w => [w.toLowerCase(), cols.indexOf(w.toLowerCase())]), head = "INSERT INTO `" + name + "` VALUES";
    for (let at = text.indexOf(head); at >= 0; at = text.indexOf(head, at + head.length))
      alibTuples(text, at + head.length, r => out[name].push(Object.fromEntries(pick.map(([k, i]) => [k, i < 0 ? null : r[i]]))));
  }
  return out;
}
function alibConvert(text) {
  const T = alibTables(text);
  if (!T.book_mas.length) throw new Error("This does not look like an AutoLib backup: no books were found in it.");
  const tx = v => { const s = String(v ?? "").replace(/\s+/g, " ").trim(); return s && s.toUpperCase() !== "NIL" ? s : null; };
  const code = v => String(v ?? "").trim().toUpperCase();
  const dt = v => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(v || ""); if (!m || +m[1] < 1990 || +m[2] < 1 || +m[2] > 12 || +m[3] < 1) return null; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCDate() === +m[3] ? m[0] : null; };
  const plus = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const map = (rows, k, f) => new Map(rows.map(r => [String(r[k]), f(r)]));
  const dept = map(T.department_mas, "dept_code", r => tx(r.dept_name)), subj = map(T.subject_mas, "sub_code", r => tx(r.sub_name)), pub = map(T.sup_pub_mas, "sp_code", r => tx(r.sp_name));
  const course = map(T.course_mas, "course_code", r => [...new Set([tx(r.course_name), tx(r.course_major)].filter(Boolean))].join(" ") || null), grp = map(T.group_mas, "group_code", r => tx(r.group_name));
  const isBook = v => !v || code(v) === "BOOK";
  const missing = new Set(T.missing_mas.filter(r => isBook(r.doc_type) && /MISS|LOST/i.test(r.status || "")).map(r => code(r.access_no)));
  const books = new Map();
  for (const r of T.book_mas) {
    const no = code(r.access_no); if (!no || !isBook(r.document)) continue;
    books.set(no, { accession_no: no, title: tx(r.title) || "(no title)", author: tx(r.author_name), call_no: tx(r.call_no), edition: tx(r.edition), language: tx(r.language), pub_year: tx(r.year_pub), pages: tx(r.pages), isbn: tx(r.isbn), price: Number(r.bprice) > 0 ? Number(r.bprice) : null, shelf: tx(r.location), subject: subj.get(String(r.sub_code)) || null, category: subj.get(String(r.sub_code)) || null, publisher: pub.get(String(r.pub_code)) || null, department: dept.get(String(r.dept_code)) || null, added_on: dt(r.received_date), copies: 1, status: missing.has(no) || /LOST|MISS/i.test(r.availability || "") ? "missing" : "available" });
  }
  const members = new Map();
  for (const r of T.member_mas) { const c = code(r.member_code); if (c) members.set(c, { member_code: c, name: tx(r.member_name) || c, department: dept.get(String(r.dept_code)) || null, course: course.get(String(r.course_code)) || null, category: grp.get(String(r.group_code)) || null }); }
  const loans = new Map(); let skipped = 0;
  const loan = (r, returned) => {
    const c = code(r.member_code), no = code(r.access_no), on = dt(r.issue_date);
    if (!isBook(r.doc_type)) return;
    if (!c || !on || !books.has(no)) { skipped++; return; }
    if (!members.has(c)) members.set(c, { member_code: c, name: c, department: null, course: null, category: null });
    const key = c + "|" + no + "|" + on;
    loans.set(key, { legacy_key: key, member_code: c, accession_no: no, issued_on: on, due_on: dt(r.due_date) || plus(on, 14), returned_on: returned, fine: Math.max(0, Number(r.fine_amount) || 0) });
  };
  for (const r of T.issue_history) { const back = dt(r.return_date); if (back) loan(r, back); }
  /* one copy can be with only one person: keep the latest open loan for each book */
  const open = new Map();
  for (const r of T.issue_mas) { const no = code(r.access_no), on = dt(r.issue_date); if (on && (!open.has(no) || on > dt(open.get(no).issue_date))) open.set(no, r); }
  for (const r of open.values()) { loan(r, null); const b = books.get(code(r.access_no)); if (b && b.status !== "missing") b.status = "issued"; }
  const journals = new Map();
  for (const r of T.journal_mas) if (tx(r.jnl_name)) journals.set(String(r.jnl_code), { code: String(r.jnl_code), name: tx(r.jnl_name), issn: tx(r.issn), frequency: tx(r.frequency), language: tx(r.language), publisher: pub.get(String(r.pub_code)) || null, subject: subj.get(String(r.sub_code)) || null, department: dept.get(String(r.dept_code)) || null, kind: tx(r.jnl_type) });
  const qpapers = new Map();
  for (const r of T.question_bank) if (r.qb_code != null) qpapers.set(String(r.qb_code), { code: String(r.qb_code), subject: tx(r.sub_name), subject_code: tx(r.sub_code), department: dept.get(String(r.dept)) || tx(r.dept), course: course.get(String(r.course)) || tx(r.course), year: tx(r.year), month: tx(r.month), semester: tx(r.semester), university: tx(r.university) });
  return { books: [...books.values()], members: [...members.values()], loans: [...loans.values()], journals: [...journals.values()], qpapers: [...qpapers.values()], skipped };
}

/* ---------- Data ---------- */
const LIB_PAGE = 25, LIB_LIMIT = { staff: 5, other: 2 };
const libMg = () => canManage("library"), libSee = () => canView("library");
const libClean = s => String(s || "").replace(/[,()"'\\%*]/g, " ").trim();
const libQ = () => (S.ui.lib ||= { q: {}, page: {} });
const libCount = async (t, f) => { let r = sb.from(t).select("*", { count: "exact", head: true }); if (f) r = f(r); const { count, error } = await r; if (error) throw error; return count || 0; };
const libPaged = async (t, sel, page, order, asc, f) => { let r = sb.from(t).select(sel, { count: "exact" }); if (f) r = f(r); const { data, count, error } = await r.order(order, { ascending: asc }).range(page * LIB_PAGE, page * LIB_PAGE + LIB_PAGE - 1); if (error) throw error; return { rows: data, count: count || 0 }; };
const libOr = (cols, s) => cols.map(c => `${c}.ilike.%${s}%`).join(",");
const LOAN_SEL = "*, book:library_books(title,accession_no), member:library_members(member_code,name,department,course,category), who:people!library_issues_borrower_id_fkey(full_name)";
const libWho = x => x.member?.name || x.who?.full_name || "";
const libTabs = () => libSee()
  ? [...(libMg() ? [["counter", "Issue / Return"]] : []), ["books", "Books"], ["loans", "Loans"], ["members", "Members"], ["journals", "Journals"], ["papers", "Question papers"], ...(libMg() ? [["import", "Import AutoLib"]] : [])]
  : [["books", "Books"], ["mine", "My books"], ["journals", "Journals"], ["papers", "Question papers"]];
const libTab = () => { const t = libTabs(); return t.some(x => x[0] === S.ui.libTab) ? S.ui.libTab : t[0][0]; };

FETCH.lib = async () => {
  const st = libQ(), tab = libTab(), s = libClean(st.q[tab]), page = st.page[tab] || 0, d = { tab };
  if (libSee()) {
    const [all, out, miss, late] = await Promise.all([libCount("library_books"), libCount("library_books", r => r.eq("status", "issued")), libCount("library_books", r => r.eq("status", "missing")), libCount("library_issues", r => r.is("returned_on", null).lt("due_on", TODAY))]);
    d.stats = { all, out, miss, late };
  }
  if (tab === "books") {
    const f = st.status || "";
    d.list = await libPaged("library_books", "*", page, "title", true, r => { if (f) r = r.eq("status", f); return s ? r.or(libOr(["title", "author", "accession_no", "call_no", "subject", "isbn"], s)) : r; });
  } else if (tab === "members") {
    d.list = await libPaged("library_members", "*", page, "member_code", true, r => s ? r.or(libOr(["member_code", "name", "department", "course"], s)) : r);
  } else if (tab === "journals") {
    d.list = await libPaged("library_journals", "*", page, "name", true, r => s ? r.or(libOr(["name", "subject", "department", "issn"], s)) : r);
  } else if (tab === "papers") {
    d.list = await libPaged("library_qpapers", "*", page, "year", false, r => s ? r.or(libOr(["subject", "subject_code", "department", "course", "year"], s)) : r);
  } else if (tab === "loans") {
    const f = st.loan || "out";
    let ids = null;
    if (s) {
      const [m, b] = await Promise.all([q(sb.from("library_members").select("member_code").or(libOr(["member_code", "name"], s)).limit(100)), q(sb.from("library_books").select("id").or(libOr(["accession_no", "title"], s)).limit(100))]);
      ids = [...(m.length ? [`member_code.in.(${m.map(x => `"${x.member_code}"`).join(",")})`] : []), ...(b.length ? [`book_id.in.(${b.map(x => x.id).join(",")})`] : [])];
    }
    d.list = ids && !ids.length ? { rows: [], count: 0 } : await libPaged("library_issues", LOAN_SEL, page, f === "back" || f === "all" ? "issued_on" : "due_on", f === "late", r => {
      if (f === "out") r = r.is("returned_on", null); else if (f === "late") r = r.is("returned_on", null).lt("due_on", TODAY); else if (f === "back") r = r.not("returned_on", "is", null);
      return ids ? r.or(ids.join(",")) : r; });
  } else if (tab === "mine") {
    const mem = await q(sb.from("library_members").select("member_code").eq("person_id", S.me.id));
    const f = [`borrower_id.eq.${S.me.id}`, ...(mem.length ? [`member_code.in.(${mem.map(x => `"${x.member_code}"`).join(",")})`] : [])];
    d.mine = await q(sb.from("library_issues").select("*, book:library_books(title,accession_no)").or(f.join(",")).order("issued_on", { ascending: false }).limit(100));
  } else if (tab === "counter" && st.acc) {
    const b = await q(sb.from("library_books").select("*").eq("accession_no", st.acc));
    d.book = b[0] || null;
    if (d.book) d.loan = (await q(sb.from("library_issues").select(LOAN_SEL).eq("book_id", d.book.id).is("returned_on", null).limit(1)))[0];
  }
  return d;
};
const libReload = async () => { await refresh(); };

/* ---------- Views ---------- */
const libSearch = (tab, ph) => `<form data-form="libsearch" novalidate class="row" style="gap:8px;flex-wrap:nowrap;flex:1;max-width:420px"><input type="hidden" name="tab" value="${tab}"><input class="input" name="s" value="${esc(libQ().q[tab] || "")}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" style="min-width:0"><button class="btn btn-ghost" type="submit">${icon("search", "sm")} Search</button></form>`;
const libPager = (tab, n) => { const p = libQ().page[tab] || 0, last = Math.max(0, Math.ceil(n / LIB_PAGE) - 1); return `<div class="row between"><span class="faint">${n.toLocaleString("en-IN")} found${n > LIB_PAGE ? ` · page ${p + 1} of ${last + 1}` : ""}</span>${n > LIB_PAGE ? `<div class="row" style="gap:6px"><button class="btn btn-ghost btn-sm" data-act="lib-page" data-tab="${tab}" data-v="${p - 1}" ${p ? "" : "disabled"}>Previous</button><button class="btn btn-ghost btn-sm" data-act="lib-page" data-tab="${tab}" data-v="${p + 1}" ${p < last ? "" : "disabled"}>Next</button></div>` : ""}</div>`; };
const libStatus = s => s === "missing" ? badge("Missing", "bad") : s === "issued" ? badge("Issued", "warn") : badge("Available", "ok");
const libLoanState = x => x.returned_on ? badge("Returned " + fmtDate(x.returned_on), "ok") + (Number(x.fine) ? `<div class="faint" style="font-size:.72rem">Fine ${inr(x.fine)}</div>` : "") : x.due_on < TODAY ? badge(`Overdue ${daysLate(x.due_on)}d`, "bad") : badge("On loan", "info");
const libChips = (key, items, cur) => `<div class="row" style="gap:6px;flex-wrap:wrap">${items.map(([v, l]) => `<button class="btn btn-sm ${v === cur ? "btn-primary" : "btn-ghost"}" data-act="lib-filter" data-k="${key}" data-v="${v}">${l}</button>`).join("")}</div>`;

function libCounter(d) {
  const st = libQ(), b = d.book, x = d.loan;
  let card = "";
  if (st.acc && !b) card = `<div class="alert warn">${icon("alert")}<div><p>No book has accession number <b>${esc(st.acc)}</b>.</p></div></div>`;
  else if (b) {
    const info = `<div class="row between"><div><h3 style="margin:0">${esc(b.title)}</h3><span class="muted">${esc([b.author, b.call_no, b.shelf].filter(Boolean).join(" · "))}</span><div class="mono faint">${esc(b.accession_no)}</div></div>${libStatus(b.status)}</div>`;
    if (x) { const late = daysLate(x.due_on); card = `<section class="card stack">${info}<p style="margin:0">With <b>${esc(libWho(x))}</b> <span class="mono">${esc(x.member_code || "")}</span><br><span class="muted">Issued ${fmtDate(x.issued_on)} · due ${fmtDate(x.due_on)}${late ? ` · ${late} days late` : ""}</span></p><div class="row" style="gap:8px"><button class="btn btn-primary" data-act="lib-return" data-id="${x.id}">Take back</button><button class="btn btn-ghost" data-act="lib-renew" data-id="${x.id}">Renew 14 days</button></div></section>`; }
    else if (b.status === "missing") card = `<section class="card stack">${info}<div class="row"><button class="btn btn-ghost" data-act="lib-found" data-id="${b.id}">Book found: mark available</button></div></section>`;
    else card = `<section class="card stack">${info}<form data-form="libgive" novalidate class="form-grid"><input type="hidden" name="book_id" value="${b.id}">${fld({ n: "member", l: "Member code (roll number or staff code)", req: true })}${fld({ n: "due_on", l: "Due on", type: "date", req: true, val: plusDays(TODAY, 14) })}<div class="field full"><button class="btn btn-primary" type="submit" data-busy="Issuing…">Issue book</button></div></form></section>`;
  }
  return `<form data-form="libacc" novalidate class="row" style="gap:8px;flex-wrap:nowrap;max-width:460px"><input class="input" name="acc" value="${esc(st.acc || "")}" placeholder="Accession number (type or scan)" aria-label="Accession number" autocomplete="off" style="min-width:0"><button class="btn btn-primary" type="submit">Find book</button></form>${card}`;
}
const libView2 = () => {
  const d = S.data.lib || {}, tab = libTab(), mg = libMg(), st = libQ();
  if (d.tab && d.tab !== tab) return pageHead("Library", "Loading…");
  const head = pageHead("Library", libSee() ? "Issue and return books, search the catalogue and follow overdue loans." : "Search the library and see the books you have borrowed.",
    mg ? `<button class="btn btn-ghost" data-act="lib-member">${icon("users", "sm")} Add member</button><button class="btn btn-primary" data-act="lib-book">${icon("plus", "sm")} Add book</button>` : "");
  const n = v => Number(v || 0).toLocaleString("en-IN"), s = d.stats;
  const stats = s ? `<div class="grid g4">${stat("Books", n(s.all), "", "book", "")}${stat("Issued", n(s.out), "", "right", "")}${stat("Overdue", n(s.late), "", "alert", s.late ? "warn" : "ok")}${stat("Missing", n(s.miss), "", "alert", s.miss ? "warn" : "ok")}</div>` : "";
  const list = d.list || { rows: [], count: 0 };
  let body = "";
  if (tab === "counter") body = libCounter(d);
  else if (tab === "books") body = `<div class="row between" style="gap:8px">${libSearch("books", "Title, author, number, call no, subject")}${libChips("status", [["", "All"], ["available", "Available"], ["issued", "Issued"], ["missing", "Missing"]], st.status || "")}</div>
    ${table(["No.", "Title", "Subject · Call no.", "Status", ""], list.rows.map(b => `<tr><td class="mono">${esc(b.accession_no)}</td><td><b>${esc(b.title)}</b><div class="faint" style="font-size:.74rem">${esc([b.author, b.publisher, b.pub_year].filter(Boolean).join(" · "))}</div></td><td>${esc([b.subject || b.category, b.call_no, b.shelf].filter(Boolean).join(" · "))}</td><td>${libStatus(b.status)}</td><td class="r">${mg ? `<div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn btn-primary btn-sm" data-act="lib-pick" data-v="${esc(b.accession_no)}">${b.status === "issued" ? "Return" : "Issue"}</button><button class="btn btn-ghost btn-sm" data-act="lib-book" data-id="${b.id}">Edit</button><button class="btn btn-ghost btn-sm" data-act="lib-del" data-id="${b.id}" aria-label="Delete">${icon("trash", "sm")}</button></div>` : ""}</td></tr>`), "No books found.")}${libPager("books", list.count)}`;
  else if (tab === "loans") { const f = st.loan || "out";
    body = `<div class="row between" style="gap:8px">${libSearch("loans", "Book number, title, member code or name")}${libChips("loan", [["out", "On loan"], ["late", "Overdue"], ["back", "Returned"], ["all", "All"]], f)}<button class="btn btn-ghost btn-sm" data-act="lib-xlsx">${icon("download", "sm")} Overdue list (Excel)</button></div>
    ${table(["Book", "Member", "Issued", "Due", "Status", ""], list.rows.map(x => `<tr><td><b>${esc(x.book?.title || "")}</b><div class="faint mono" style="font-size:.74rem">${esc(x.book?.accession_no || "")}</div></td><td>${esc(libWho(x))}<div class="faint mono" style="font-size:.74rem">${esc(x.member_code || "")}</div></td><td class="num">${fmtDate(x.issued_on)}</td><td class="num">${fmtDate(x.due_on)}</td><td>${libLoanState(x)}</td><td class="r">${mg && !x.returned_on ? `<button class="btn btn-primary btn-sm" data-act="lib-pick" data-v="${esc(x.book?.accession_no || "")}">Return / Renew</button>` : ""}</td></tr>`), "Nothing here.")}${libPager("loans", list.count)}`; }
  else if (tab === "members") body = `${libSearch("members", "Member code, name, department")}${table(["Code", "Name", "Department · Course", "Type", ""], list.rows.map(m => `<tr><td class="mono">${esc(m.member_code)}</td><td><b>${esc(m.name)}</b></td><td>${esc([m.department, m.course].filter(Boolean).join(" · "))}</td><td>${esc(m.category || "")}</td><td class="r">${mg ? `<button class="btn btn-ghost btn-sm" data-act="lib-member" data-id="${esc(m.member_code)}">Edit</button>` : ""}</td></tr>`), "No members found.")}${libPager("members", list.count)}`;
  else if (tab === "journals") body = `${libSearch("journals", "Journal, subject, department")}${table(["Journal", "Frequency", "Department · Subject", "ISSN"], list.rows.map(j => `<tr><td><b>${esc(j.name)}</b><div class="faint" style="font-size:.74rem">${esc([j.publisher, j.language].filter(Boolean).join(" · "))}</div></td><td>${esc(j.frequency || "")}</td><td>${esc([j.department, j.subject].filter(Boolean).join(" · "))}</td><td class="mono">${esc(j.issn || "")}</td></tr>`), "No journals found.")}${libPager("journals", list.count)}`;
  else if (tab === "papers") body = `${libSearch("papers", "Subject, subject code, course, year")}${table(["Subject", "Code", "Course", "Exam"], list.rows.map(p => `<tr><td><b>${esc(p.subject || "")}</b><div class="faint" style="font-size:.74rem">${esc(p.university || "")}</div></td><td class="mono">${esc(p.subject_code || "")}</td><td>${esc([p.course, p.department].filter(Boolean).join(" · "))}</td><td>${esc([p.month, p.year].filter(Boolean).join(" "))}</td></tr>`), "No question papers found.")}${libPager("papers", list.count)}`;
  else if (tab === "mine") body = table(["Book", "Issued", "Due", "Status"], (d.mine || []).map(x => `<tr><td><b>${esc(x.book?.title || "")}</b><div class="faint mono" style="font-size:.74rem">${esc(x.book?.accession_no || "")}</div></td><td class="num">${fmtDate(x.issued_on)}</td><td class="num">${fmtDate(x.due_on)}</td><td>${libLoanState(x)}</td></tr>`), "You have not borrowed any books.");
  else if (tab === "import") body = `<p style="margin:0">Choose the backup file from AutoLib (<b>.sql</b>). It is read on this device and only books, members, loans, journals and question paper details are saved. Passwords, birth dates, addresses and phone numbers are not read.</p>
    <form data-form="libimport" novalidate class="stack"><input class="input" type="file" id="lib-file" accept=".sql" aria-label="AutoLib backup file"><label class="check"><input type="checkbox" name="replace"> <span>Also update records that were imported before (overwrites changes made here to those records)</span></label><div class="row"><button class="btn btn-primary" type="submit" data-busy="Importing…">${icon("upload", "sm")} Import</button></div><p id="lib-progress" class="muted" style="margin:0"></p></form>`;
  return `${head}${stats}<section class="card stack">${tabs("libTab", libTabs(), tab)}${body}</section>`;
};

/* ---------- Actions ---------- */
{ const o = ACT.ui; ACT.ui = async (t, e) => { o(t, e); if (t.dataset.k === "libTab") await libReload(); }; }
FORM.libsearch = async v => { const st = libQ(); st.q[v.tab] = v.s || ""; st.page[v.tab] = 0; await libReload(); };
FORM.libacc = async v => { libQ().acc = String(v.acc || "").trim().toUpperCase(); await libReload(); document.querySelector('[data-form="libgive"] [name="member"]')?.focus(); };
ACT["lib-page"] = async t => { libQ().page[t.dataset.tab] = Math.max(0, Number(t.dataset.v)); await libReload(); };
ACT["lib-filter"] = async t => { const st = libQ(); st[t.dataset.k] = t.dataset.v; st.page = {}; await libReload(); };
ACT["lib-pick"] = async t => { libQ().acc = t.dataset.v; S.ui.libTab = "counter"; await libReload(); };
FORM.libgive = async (v, btn) => {
  const c = String(v.member || "").trim().toUpperCase();
  if (v.due_on < TODAY) throw new Error("The due date cannot be in the past.");
  const done = await busyBtn(btn);
  try {
    const m = (await q(sb.from("library_members").select("*").eq("member_code", c)))[0];
    if (!m) throw new Error(`No library member has the code ${c}. Add them with "Add member".`);
    const have = await libCount("library_issues", r => r.eq("member_code", c).is("returned_on", null)), max = /staff/i.test(m.category || "") ? LIB_LIMIT.staff : LIB_LIMIT.other;
    if (have >= max) throw new Error(`${m.name} already has ${have} book${have > 1 ? "s" : ""}. The limit is ${max}.`);
    await q(sb.from("library_issues").insert({ book_id: v.book_id, member_code: c, borrower_id: m.person_id, issued_on: TODAY, due_on: v.due_on }));
    toast(`Issued to ${m.name}`, "ok");
  } finally { done(); }
  await libReload();
};
ACT["lib-return"] = t => { const x = S.data.lib?.loan; if (!x || x.id !== t.dataset.id) return; const late = daysLate(x.due_on), fine = late * LIB_FINE_PER_DAY;
  openModal({ title: "Take back book", body: `<form id="lr-form" data-form="libreturn" novalidate class="stack"><input type="hidden" name="id" value="${x.id}">
    <p style="margin:0"><b>${esc(x.book?.title || "")}</b><br><span class="muted">${esc(libWho(x))} · due ${fmtDate(x.due_on)}${late ? ` · ${late} days late` : ""}</span></p>
    ${fld({ n: "fine", l: "Fine (₹)", type: "number", val: fine, hint: `Worked out at ₹${LIB_FINE_PER_DAY} per day late. Change it if needed.`, attrs: 'min="0" step="0.5"' })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="lr-form" data-busy="Saving…">Mark returned</button>` }); };
FORM.libreturn = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.from("library_issues").update({ returned_on: TODAY, fine: Math.max(0, Number(v.fine) || 0) }).eq("id", v.id)); } finally { done(); } closeModal(); toast("Returned", "ok"); await libReload(); };
ACT["lib-renew"] = async t => { const x = S.data.lib?.loan; if (!x || x.id !== t.dataset.id) return;
  if (x.due_on < TODAY) return toast("This book is overdue. Take it back and collect the fine first.", "bad");
  try { await q(sb.from("library_issues").update({ due_on: plusDays(x.due_on, 14), renewals: (x.renewals || 0) + 1 }).eq("id", x.id)); toast("Renewed for 14 days", "ok"); await libReload(); } catch (e) { toast(errMsg(e), "bad"); } };
ACT["lib-found"] = async t => { try { await q(sb.from("library_books").update({ status: "available" }).eq("id", t.dataset.id)); toast("Marked available", "ok"); await libReload(); } catch (e) { toast(errMsg(e), "bad"); } };

const LIB_BOOK_FIELDS = [["accession_no", "Accession number", true], ["title", "Title", true], ["author", "Author"], ["publisher", "Publisher"], ["pub_year", "Year"], ["edition", "Edition"], ["call_no", "Call number"], ["subject", "Subject"], ["department", "Department"], ["isbn", "ISBN"], ["shelf", "Shelf"], ["language", "Language"]];
ACT["lib-book"] = t => { const b = t.dataset.id ? (S.data.lib?.list?.rows || []).find(x => x.id === t.dataset.id) || {} : {};
  openModal({ title: b.id ? "Edit book" : "Add book", wide: true, body: `<form id="lb-form" data-form="libbook" novalidate class="form-grid"><input type="hidden" name="id" value="${b.id || ""}">${LIB_BOOK_FIELDS.map(([n, l, req]) => fld({ n, l, req: !!req, val: b[n] || "" })).join("")}${fld({ n: "price", l: "Price (₹)", type: "number", val: b.price ?? "", attrs: 'min="0" step="0.01"' })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="lb-form" data-busy="Saving…">Save</button>` }); };
FORM.libbook = async (v, btn) => {
  const row = Object.fromEntries(LIB_BOOK_FIELDS.map(([n]) => [n, String(v[n] || "").trim() || null]));
  row.accession_no = row.accession_no?.toUpperCase(); row.price = v.price === "" || v.price == null ? null : Number(v.price);
  const done = await busyBtn(btn);
  try { await q(v.id ? sb.from("library_books").update(row).eq("id", v.id) : sb.from("library_books").insert(row)); }
  catch (e) { if (/duplicate|unique/i.test(errMsg(e))) throw new Error("That accession number is already used."); throw e; } finally { done(); }
  closeModal(); toast("Book saved", "ok"); await libReload();
};
ACT["lib-del"] = t => { const b = (S.data.lib?.list?.rows || []).find(x => x.id === t.dataset.id); if (!b) return;
  confirmBox(`Delete “${esc(b.title)}”?`, "Its loan history is deleted with it.", "Delete", async () => { await q(sb.from("library_books").delete().eq("id", b.id)); toast("Book deleted", "info"); await libReload(); }, true); };
ACT["lib-member"] = t => { const m = t.dataset.id ? (S.data.lib?.list?.rows || []).find(x => x.member_code === t.dataset.id) || {} : {};
  openModal({ title: m.member_code ? "Edit member" : "Add member", body: `<form id="lm-form" data-form="libmember" novalidate class="stack"><input type="hidden" name="old" value="${esc(m.member_code || "")}">${fld({ n: "member_code", l: "Member code (roll number or staff code)", req: true, val: m.member_code || "" })}${fld({ n: "name", l: "Name", req: true, val: m.name || "" })}${fld({ n: "department", l: "Department", val: m.department || "" })}${fld({ n: "course", l: "Course", val: m.course || "" })}${fld({ n: "category", l: "Type", val: m.category || "STUDENT", opts: [...new Set(["STUDENT", "STAFF", m.category].filter(Boolean))].map(x => [x, x]) })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="lm-form" data-busy="Saving…">Save</button>` }); };
FORM.libmember = async (v, btn) => {
  const row = { member_code: v.member_code.trim().toUpperCase(), name: v.name.trim(), department: v.department || null, course: v.course || null, category: v.category || null };
  const done = await busyBtn(btn);
  try { await q(v.old ? sb.from("library_members").update(row).eq("member_code", v.old) : sb.from("library_members").insert(row)); }
  catch (e) { if (/duplicate|unique/i.test(errMsg(e))) throw new Error("That member code is already used."); throw e; } finally { done(); }
  closeModal(); toast("Member saved", "ok"); await libReload();
};
ACT["lib-xlsx"] = async () => {
  if (!window.XLSX) return toast("The Excel tool has not loaded. Check the internet connection.", "bad");
  try {
    const rows = await fetchAll(() => sb.from("library_issues").select(LOAN_SEL).is("returned_on", null).lt("due_on", TODAY).order("due_on").order("id"));
    if (!rows.length) return toast("There are no overdue books.", "info");
    const aoa = [["Accession no", "Title", "Member code", "Name", "Department", "Issued", "Due", "Days late", "Fine (₹)"], ...rows.map(x => [x.book?.accession_no, x.book?.title, x.member_code || "", libWho(x), x.member?.department || "", x.issued_on, x.due_on, daysLate(x.due_on), daysLate(x.due_on) * LIB_FINE_PER_DAY])];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa.map(r => r.map(xlSafe))), "Overdue"); XLSX.writeFile(wb, `Library overdue ${TODAY}.xlsx`);
  } catch (e) { toast(errMsg(e), "bad"); }
};
FORM.libimport = async (v, btn) => {
  const file = document.getElementById("lib-file")?.files?.[0]; if (!file) throw new Error("Choose the AutoLib backup file first.");
  const done = await busyBtn(btn), say = m => { const el = document.getElementById("lib-progress"); if (el) el.textContent = m; };
  const keep = !v.replace;
  const send = async (table, rows, key, label) => { for (let i = 0; i < rows.length; i += 500) { say(`Saving ${label}: ${Math.min(i + 500, rows.length).toLocaleString("en-IN")} of ${rows.length.toLocaleString("en-IN")}…`); await q(sb.from(table).upsert(rows.slice(i, i + 500), { onConflict: key, ignoreDuplicates: keep })); } };
  try {
    say("Reading the file…");
    const d = alibConvert(await file.text());
    await send("library_books", d.books, "accession_no", "books");
    await send("library_members", d.members, "member_code", "members");
    await send("library_journals", d.journals, "code", "journals");
    await send("library_qpapers", d.qpapers, "code", "question papers");
    say("Matching loans to books…");
    const ids = new Map((await fetchAll(() => sb.from("library_books").select("id,accession_no").order("id"))).map(b => [b.accession_no, b.id]));
    await send("library_issues", d.loans.map(({ accession_no, ...x }) => ({ ...x, book_id: ids.get(accession_no) })).filter(x => x.book_id), "legacy_key", "loans");
    say(`Done. ${d.books.length.toLocaleString("en-IN")} books, ${d.members.length.toLocaleString("en-IN")} members and ${d.loans.length.toLocaleString("en-IN")} loans.${d.skipped ? ` ${d.skipped} old loan lines had no matching book or date and were left out.` : ""}`);
    toast("AutoLib import finished", "ok");
  } catch (e) { say("Import stopped: " + errMsg(e) + " You can press Import again; records already saved are not repeated."); throw e; }
  finally { done(); }
};

/* ---------- Put the new library in place for every role ---------- */
["admin", "office", "faculty", "hod", "student"].forEach(r => { if (LOAD[r]) { LOAD[r].library = () => need(["lib"]); VIEWS[r].library = libView2; } });
BK_TABLES.splice(BK_TABLES.indexOf("library_issues"), 0, "library_members");
BK_TABLES.push("library_journals", "library_qpapers");
BK_PK.library_members = "member_code";
