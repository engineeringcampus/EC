import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

export const ADMIN_EMAIL = "engineeringcampus.in@gmail.com";

export function isAdminUser(user) {
  if (!user || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
}

function toDateObj(ts) {
  if (!ts) return null;
  try {
    const d = typeof ts?.toDate === "function" ? ts.toDate() : new Date(ts);
    return Number.isNaN(d.getTime()) ? null : d;
  } catch (e) {
    return null;
  }
}

function fmtDate(ts) {
  const d = toDateObj(ts);
  if (!d) return "-";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function fmtDayKey(ts) {
  const d = toDateObj(ts);
  if (!d) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isExpiringSoon(validUntilStr) {
  if (!validUntilStr) return false;
  const end = new Date(`${String(validUntilStr).trim()}T23:59:59`);
  if (Number.isNaN(end.getTime())) return false;
  const diffDays = (end.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 7;
}

function injectAdminStyles() {
  if (document.getElementById("ecAdminPanelStyles")) return;
  const style = document.createElement("style");
  style.id = "ecAdminPanelStyles";
  style.textContent = `
    .ec-adm-wrap {
      padding-bottom: 24px;
    }
    .ec-adm-kpi-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 14px;
    }
    .ec-adm-kpi {
      background: #F8FAFC;
      border: 1.5px solid #CBD5E1;
      border-radius: 14px;
      padding: 12px;
    }
    .ec-adm-kpi-num {
      font-size: 20px;
      font-weight: 900;
      color: #0F294A;
    }
    .ec-adm-kpi-lbl {
      font-size: 11.5px;
      font-weight: 800;
      color: #475569;
      margin-top: 2px;
    }
    .ec-adm-card {
      background: #FFFFFF;
      border: 1.5px solid #CBD5E1;
      border-radius: 14px;
      padding: 12px;
      margin-bottom: 14px;
      box-shadow: 0 3px 10px rgba(15, 41, 74, 0.05);
    }
    .ec-adm-card-title {
      font-size: 13.5px;
      font-weight: 900;
      color: #0F294A;
      margin-bottom: 8px;
    }
    .ec-adm-bar-row {
      display: grid;
      grid-template-columns: 84px 1fr 36px;
      align-items: center;
      gap: 8px;
      margin-bottom: 7px;
      font-size: 11.5px;
      font-weight: 800;
      color: #0F294A;
    }
    .ec-adm-bar-track {
      height: 12px;
      background: #E2E8F0;
      border-radius: 999px;
      overflow: hidden;
    }
    .ec-adm-bar-fill-enroll {
      height: 100%;
      background: linear-gradient(90deg, #1E40AF, #0EA5E9);
      border-radius: 999px;
    }
    .ec-adm-bar-fill-login {
      height: 100%;
      background: linear-gradient(90deg, #EA580C, #F59E0B);
      border-radius: 999px;
    }
    .ec-adm-bar-fill-course {
      height: 100%;
      background: linear-gradient(90deg, #047857, #10B981);
      border-radius: 999px;
    }
    .ec-adm-filter-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 10px;
    }
    .ec-adm-search {
      flex: 1;
      min-width: 180px;
      border: 1.5px solid #CBD5E1;
      border-radius: 10px;
      padding: 8px 10px;
      font-size: 12.5px;
      font-weight: 700;
      color: #0F294A;
    }
    .ec-adm-select {
      border: 1.5px solid #CBD5E1;
      border-radius: 10px;
      padding: 8px 10px;
      font-size: 12px;
      font-weight: 800;
      color: #0F294A;
      background: #FFFFFF;
    }
    .ec-adm-table-wrap {
      overflow-x: auto;
      border: 1.5px solid #CBD5E1;
      border-radius: 12px;
      background: #FFFFFF;
    }
    .ec-adm-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11.5px;
      min-width: 900px;
      text-align: left;
    }
    .ec-adm-table th {
      background: #0F294A;
      color: #FFFFFF;
      padding: 9px 7px;
      font-weight: 800;
      white-space: nowrap;
    }
    .ec-adm-table td {
      padding: 8px 7px;
      border-bottom: 1px solid #E2E8F0;
      vertical-align: top;
      color: #0F294A;
    }
    .ec-adm-pill {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 10.5px;
      font-weight: 800;
    }
    .ec-adm-pill-ok { background: #DCFCE7; color: #166534; }
    .ec-adm-pill-blk { background: #FEE2E2; color: #991B1B; }
    .ec-adm-btn {
      border: none;
      border-radius: 7px;
      padding: 4px 8px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }
    .ec-adm-btn-warn { background: #FEF3C7; color: #92400E; border: 1px solid #F59E0B; }
    .ec-adm-btn-ok { background: #DCFCE7; color: #166534; border: 1px solid #86EFAC; }
    .ec-adm-btn-del { background: #FEE2E2; color: #991B1B; border: 1px solid #FCA5A5; }
  `;
  document.head.appendChild(style);
}

function renderBarChart(items, fillClass, emptyText) {
  if (!items.length) {
    return `<div style="font-size:12px;color:#64748B;font-weight:700;">${emptyText}</div>`;
  }
  const maxVal = Math.max(1, ...items.map((x) => x.count));
  return items
    .slice(0, 8)
    .map((item) => {
      const pct = Math.max(6, Math.round((item.count / maxVal) * 100));
      return `
        <div class="ec-adm-bar-row">
          <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(item.label)}">${escapeHtml(item.label)}</div>
          <div class="ec-adm-bar-track">
            <div class="${fillClass}" style="width:${pct}%;"></div>
          </div>
          <div style="text-align:right;">${item.count}</div>
        </div>
      `;
    })
    .join("");
}

export async function renderAdminPanel({ db, wrap, headerHtml, onClose }) {
  injectAdminStyles();

  let students = [];
  let searchQuery = "";
  let statusFilter = "all";

  async function loadStudents() {
    const snap = await getDocs(collection(db, "students"));
    students = snap.docs.map((d) => ({ uid: d.id, ...(d.data() || {}) }));
  }

  function computeAnalytics() {
    let totalEnrollments = 0;
    let blockedCount = 0;
    let expiringSoonCount = 0;

    const enrollByDateMap = new Map();
    const loginByDateMap = new Map();
    const courseCountMap = new Map();

    students.forEach((st) => {
      if (st.blocked === true) blockedCount += 1;

      const loginDay = fmtDayKey(st.lastLoginAt);
      if (loginDay) {
        loginByDateMap.set(loginDay, (loginByDateMap.get(loginDay) || 0) + 1);
      }

      const enrolls = Array.isArray(st.enrollments) ? st.enrollments : [];
      enrolls.forEach((en) => {
        if (!en) return;
        totalEnrollments += 1;
        if (isExpiringSoon(en.validUntil)) expiringSoonCount += 1;

        const eDay = fmtDayKey(en.enrolledAt);
        if (eDay) {
          enrollByDateMap.set(eDay, (enrollByDateMap.get(eDay) || 0) + 1);
        }

        const cName = String(en.courseTitle || en.title || en.courseId || "Course").trim();
        courseCountMap.set(cName, (courseCountMap.get(cName) || 0) + 1);
      });
    });

    const enrollByDate = Array.from(enrollByDateMap.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([label, count]) => ({ label, count }));

    const loginByDate = Array.from(loginByDateMap.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([label, count]) => ({ label, count }));

    const topCourses = Array.from(courseCountMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([label, count]) => ({ label, count }));

    return {
      totalStudents: students.length,
      activeStudents: Math.max(0, students.length - blockedCount),
      blockedCount,
      totalEnrollments,
      expiringSoonCount,
      enrollByDate,
      loginByDate,
      topCourses
    };
  }

  function getFilteredStudents() {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((st) => {
      const isBlocked = st.blocked === true;
      const enrolls = Array.isArray(st.enrollments) ? st.enrollments : [];

      if (statusFilter === "blocked" && !isBlocked) return false;
      if (statusFilter === "active" && isBlocked) return false;
      if (statusFilter === "enrolled" && enrolls.length === 0) return false;

      if (!q) return true;
      const hay = [
        st.name || "",
        st.email || "",
        st.mobile || "",
        ...enrolls.map((e) => e.courseTitle || e.title || e.courseId || "")
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function draw() {
    const stats = computeAnalytics();
    const filtered = getFilteredStudents();

    const rowsHtml = filtered
      .map((st, i) => {
        const enrolls = Array.isArray(st.enrollments) ? st.enrollments : [];
        const enrollListHtml = enrolls.length
          ? enrolls
              .map((en) => {
                const cTitle = en.courseTitle || en.title || en.courseId || "Course";
                const eDate = fmtDate(en.enrolledAt);
                const vLabel = en.validUntilLabel || en.validUntil || "-";
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:7px;padding:4px 6px;">
                    <span>
                      <b>${escapeHtml(cTitle)}</b><br>
                      <small style="color:#475569;">Enrolled: ${eDate} • Valid: ${escapeHtml(vLabel)}</small>
                    </span>
                    <button type="button" class="ec-adm-btn ec-adm-btn-del" data-rem-uid="${escapeHtml(st.uid)}" data-rem-cid="${escapeHtml(en.courseId || "")}" data-rem-title="${escapeHtml(cTitle)}">Remove</button>
                  </div>
                `;
              })
              .join("")
          : `<span style="color:#64748B;font-weight:700;">No courses</span>`;

        const isBlocked = st.blocked === true;

        return `
          <tr>
            <td style="font-weight:800;">${i + 1}</td>
            <td style="font-weight:800;white-space:nowrap;">${escapeHtml(st.name || "-")}</td>
            <td style="white-space:nowrap;">${escapeHtml(st.email || "-")}</td>
            <td style="white-space:nowrap;">${st.mobile ? "+91 " + escapeHtml(st.mobile) : "-"}</td>
            <td style="white-space:nowrap;">${fmtDate(st.createdAt)}</td>
            <td style="white-space:nowrap;">${fmtDate(st.lastLoginAt)}</td>
            <td style="white-space:nowrap;">
              <span class="ec-adm-pill ${isBlocked ? "ec-adm-pill-blk" : "ec-adm-pill-ok"}">${isBlocked ? "Blocked" : "Active"}</span>
            </td>
            <td style="min-width:220px;">${enrollListHtml}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="ec-adm-btn ${isBlocked ? "ec-adm-btn-ok" : "ec-adm-btn-warn"}" data-blk-uid="${escapeHtml(st.uid)}" data-blk-next="${isBlocked ? "0" : "1"}" style="margin-right:4px;">${isBlocked ? "Unblock" : "Block"}</button>
              <button type="button" class="ec-adm-btn ec-adm-btn-del" data-del-uid="${escapeHtml(st.uid)}">Delete</button>
            </td>
          </tr>
        `;
      })
      .join("");

    wrap.innerHTML = `
      ${headerHtml("Admin Dashboard")}
      <div class="ec-adm-wrap">
        <div class="ec-adm-kpi-grid">
          <div class="ec-adm-kpi">
            <div class="ec-adm-kpi-num">${stats.totalStudents}</div>
            <div class="ec-adm-kpi-lbl">Total Registered Students</div>
          </div>
          <div class="ec-adm-kpi">
            <div class="ec-adm-kpi-num">${stats.totalEnrollments}</div>
            <div class="ec-adm-kpi-lbl">Total Course Enrollments</div>
          </div>
          <div class="ec-adm-kpi">
            <div class="ec-adm-kpi-num">${stats.activeStudents} Active / ${stats.blockedCount} Blocked</div>
            <div class="ec-adm-kpi-lbl">Student Account Status</div>
          </div>
          <div class="ec-adm-kpi">
            <div class="ec-adm-kpi-num">${stats.expiringSoonCount}</div>
            <div class="ec-adm-kpi-lbl">Expiring Within 7 Days</div>
          </div>
        </div>

        <div class="ec-adm-card">
          <div class="ec-adm-card-title">Date-wise Course Enrollments</div>
          ${renderBarChart(stats.enrollByDate, "ec-adm-bar-fill-enroll", "No enrollment dates recorded yet.")}
        </div>

        <div class="ec-adm-card">
          <div class="ec-adm-card-title">Most Enrolled Courses</div>
          ${renderBarChart(stats.topCourses, "ec-adm-bar-fill-course", "No course enrollments yet.")}
        </div>

        <div class="ec-adm-card">
          <div class="ec-adm-card-title">Date-wise Student Logins</div>
          ${renderBarChart(stats.loginByDate, "ec-adm-bar-fill-login", "No login dates recorded yet.")}
        </div>

        <div class="ec-adm-card">
          <div class="ec-adm-card-title">Students Sheet (${filtered.length})</div>
          <div class="ec-adm-filter-bar">
            <input type="text" id="admStudentSearch" class="ec-adm-search" placeholder="Search name, email, mobile, or course..." value="${escapeHtml(searchQuery)}">
            <select id="admStudentFilter" class="ec-adm-select">
              <option value="all" ${statusFilter === "all" ? "selected" : ""}>All Students</option>
              <option value="enrolled" ${statusFilter === "enrolled" ? "selected" : ""}>Enrolled Only</option>
              <option value="active" ${statusFilter === "active" ? "selected" : ""}>Active Only</option>
              <option value="blocked" ${statusFilter === "blocked" ? "selected" : ""}>Blocked Only</option>
            </select>
          </div>

          <div class="ec-adm-table-wrap">
            <table class="ec-adm-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Registered</th>
                  <th>Last Login</th>
                  <th>Status</th>
                  <th>Enrolled Courses</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml || `<tr><td colspan="9" style="padding:14px;text-align:center;color:#64748B;">No matching students.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    wrap.querySelector("#ecSubpageRightBtn").onclick = onClose;

    const searchInput = wrap.querySelector("#admStudentSearch");
    if (searchInput) {
      searchInput.oninput = (e) => {
        searchQuery = e.target.value;
        draw();
      };
    }

    const filterSelect = wrap.querySelector("#admStudentFilter");
    if (filterSelect) {
      filterSelect.onchange = (e) => {
        statusFilter = e.target.value;
        draw();
      };
    }

    wrap.querySelectorAll("[data-blk-uid]").forEach((btn) => {
      btn.onclick = async () => {
        const uid = btn.getAttribute("data-blk-uid");
        const nextBlocked = btn.getAttribute("data-blk-next") === "1";
        await setDoc(
          doc(db, "students", uid),
          { blocked: nextBlocked, updatedAt: serverTimestamp() },
          { merge: true }
        );
        await loadStudents();
        draw();
      };
    });

    wrap.querySelectorAll("[data-del-uid]").forEach((btn) => {
      btn.onclick = async () => {
        const uid = btn.getAttribute("data-del-uid");
        if (!confirm("Delete this student record permanently?")) return;
        await deleteDoc(doc(db, "students", uid));
        await loadStudents();
        draw();
      };
    });

    wrap.querySelectorAll("[data-rem-uid]").forEach((btn) => {
      btn.onclick = async () => {
        const uid = btn.getAttribute("data-rem-uid");
        const cid = btn.getAttribute("data-rem-cid");
        const cTitle = btn.getAttribute("data-rem-title");
        if (!confirm(`Remove "${cTitle}" from this student?`)) return;

        const ref = doc(db, "students", uid);
        const snap = await getDoc(ref);
        if (!snap.exists()) return;
        const d = snap.data() || {};

        const nextEnrolls = (Array.isArray(d.enrollments) ? d.enrollments : []).filter((e) => {
          if (!e) return false;
          if (cid && e.courseId === cid) return false;
          if (cTitle && (e.courseTitle === cTitle || e.title === cTitle)) return false;
          return true;
        });
        const nextMyCourses = nextEnrolls.map((e) => e.courseTitle || e.courseId);

        await setDoc(
          ref,
          { enrollments: nextEnrolls, myCourses: nextMyCourses, updatedAt: serverTimestamp() },
          { merge: true }
        );
        await loadStudents();
        draw();
      };
    });
  }

  wrap.innerHTML = `${headerHtml("Admin Dashboard")}<div class="ec-2d-box"><div class="ec-2d-v">Loading admin dashboard...</div></div>`;
  wrap.closest(".ec-subpage-overlay")?.classList.add("open");
  wrap.querySelector("#ecSubpageRightBtn").onclick = onClose;

  await loadStudents();
  draw();
}

export async function recordCourseEnrollment({ db, user, courseId, courseTitle }) {
  if (!user || !courseId) return false;
  const ref = doc(db, "students", user.uid);
  const existingSnap = await getDoc(ref);
  const data = existingSnap.exists() ? existingSnap.data() : {};
  const myCourses = Array.isArray(data.myCourses) ? [...data.myCourses] : [];
  const enrollments = Array.isArray(data.enrollments) ? [...data.enrollments] : [];
  const label = courseTitle || courseId;

  if (!myCourses.includes(label)) {
    myCourses.push(label);
  }
  const alreadyLogged = enrollments.some((x) => x.courseId === courseId);
  if (!alreadyLogged) {
    enrollments.push({
      courseId,
      courseTitle: label,
      enrolledAt: new Date().toISOString()
    });
  }

  await setDoc(
    ref,
    {
      myCourses,
      enrollments,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  return true;
}
