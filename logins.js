/* ================= Student logins: sign in with a register number, first passwords by class ================= */
/* A value without "@" is a register number. The server returns the login email only when the password is right. */
{ const o = FORM.signin;
  FORM.signin = async (v, btn) => {
    const id = String(v.email || "").trim();
    if (id.includes("@") || v.website) return o({ ...v, email: id }, btn);
    if (lockCheck()) return;
    const done = await busyBtn(btn); S.ui.loginError = ""; S.ui.lastEmail = id;
    try {
      const email = await q(sb.rpc("login_email_for_register", { p_register: id, p_password: v.password }));
      if (!email) { done(); lockFail(); return loginMsg("The register number or password is incorrect."); }
      done(); await o({ ...v, email }, btn); S.ui.lastEmail = id;
    } catch (e) { done(); loginMsg(/too many wrong tries/i.test(e.message || "") ? e.message : errMsg(e)); }
  };
}
/* Easy to type on a phone: no look-alike letters */
const lgPassword = () => Array.from(crypto.getRandomValues(new Uint32Array(8)), n => "abcdefghjkmnpqrstuvwxyz23456789"[n % 31]).join("");
ACT["stu-logins"] = () => {
  const secs = [...L.sections].sort((a, b) => sectionLabel(a.id).localeCompare(sectionLabel(b.id)));
  openModal({ title: "Student logins", body: `<div class="stack"><p class="muted" style="margin:0">Creates a first password for each student in one class who has no login yet, and downloads the list to print. Students sign in with their register number and must then choose their own password.</p>
    <div class="field"><label for="lg-sec">Class</label><select class="input" id="lg-sec">${secs.map(s => `<option value="${s.id}">${esc(sectionLabel(s.id))}</option>`).join("")}</select></div></div>`,
    foot: `<button class="btn btn-primary" data-act="stu-logins-go">Create and download</button>` });
};
ACT["stu-logins-go"] = async b => {
  const sec = $("#lg-sec")?.value; if (!sec || S.me.role !== "admin") return; const done = await busyBtn(b);
  try {
    if (!XL_OK()) throw new Error("The Excel tool has not loaded. Check the internet connection and try again.");
    const rows = await q(sb.from("student_profiles").select("person_id,register_no,status,person:people!student_profiles_person_id_fkey(full_name,auth_user_id,is_active)").eq("section_id", sec).order("register_no"));
    const todo = rows.filter(r => { const p = one(r.person); return r.status === "Active" && p?.is_active && !p.auth_user_id && r.register_no; });
    if (!todo.length) { done(); return toast("Every active student in this class already has a login.", "bad"); }
    const items = todo.map(r => ({ person_id: r.person_id, password: lgPassword(), reg: r.register_no, name: one(r.person).full_name }));
    const res = await setPasswords(items), ok = items.filter(x => res.find(y => y.person_id === x.person_id)?.ok);
    if (!ok.length) throw new Error(res.find(y => !y.ok)?.error || "No logins could be created.");
    saveXlsx(`student-logins-${TODAY}.xlsx`, [["Register No.", "Name", "Class", "First password"], ...ok.map(x => [x.reg, x.name, sectionLabel(sec), x.password])], "logins");
    closeModal(); toast(`${ok.length} login${ok.length > 1 ? "s" : ""} created${ok.length < items.length ? `, ${items.length - ok.length} failed` : ""}. Keep the downloaded list safe.`); await refresh();
  } catch (e) { done(); toast(e.message || errMsg(e), "bad"); }
};
{ const v = VIEWS.admin.students; if (v) VIEWS.admin.students = (...a) => `<button type="button" class="card res-entry lg-entry" data-act="stu-logins"><span><b>Student logins</b><br><span class="muted">Create first passwords, one class at a time</span></span>${icon("right")}</button>` + v(...a); }
if (S.booted && S.me?.role === "admin" && S.route === "students") rerender();
