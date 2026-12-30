import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

export const ADMIN_EMAIL = "engineeringcampus.in@gmail.com";

export function isAdminUser(user) {
  if (!user || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
}

function formatDateTime(ts) {
  if (!ts) return "-";
  try {
    const d = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch (e) {
    return "-";
  }
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function injectAdminStyles() {
  if (document.getElementById("ecAdminPanelStyles")) return;
  const style = document.createElement("style");
  style.id = "ecAdminPanelStyles";
  style.textContent = `
    .ec-adm-tabs {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 8px;
      margin-bottom: 14px;
    }
    .ec-adm-tab {
      background: #F1F5F9;
      color: #0F294A;
      border: 1.5px solid #CBD5E1;
      border-radius: 10px;
      padding: 8px 11px;
      font-size: 12px;
      font-weight: 800;
      white-space: nowrap;
      cursor: pointer;
    }
    .ec-adm-tab.active {
      background: linear-gradient(135deg, #071F59, #0647B8);
      color: #FFFFFF;
      border-color: #0647B8;
    }
    .ec-adm-stats {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 14px;
    }
    .ec-adm-stat-card {
      background: #F8FAFC;
      border: 1.5px solid #CBD5E1;
      border-radius: 12px;
      padding: 12px;
    }
    .ec-adm-stat-num {
      font-size: 20px;
      font-weight: 900;
      color: #071F59;
    }
    .ec-adm-stat-lbl {
      font-size: 12px;
      font-weight: 700;
      color: #475569;
      margin-top: 2px;
    }
    .ec-adm-list-item {
      background: #FFFFFF;
      border: 1.5px solid #CBD5E1;
      border-radius: 12px;
      padding: 11px 12px;
      margin-bottom: 10px;
    }
    .ec-adm-item-title {
      font-size: 14px;
      font-weight: 800;
      color: #0F294A;
      margin-bottom: 4px;
    }
    .ec-adm-item-meta {
      font-size: 12px;
      color: #475569;
      line-height: 1.45;
    }
    .ec-adm-actions {
      display: flex;
      gap: 8px;
      margin-top: 8px;
    }
    .ec-adm-btn-sm {
      border: none;
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }
    .ec-adm-btn-edit {
      background: #E0F2FE;
      color: #071F59;
    }
    .ec-adm-btn-del {
      background: #FEE2E2;
      color: #B91C1C;
    }
    .ec-adm-input {
      width: 100%;
      border: 1.5px solid #CBD5E1;
      border-radius: 10px;
      padding: 9px 11px;
      font-size: 13.5px;
      color: #0F294A;
      background: #FFFFFF;
      margin-bottom: 9px;
    }
    .ec-adm-textarea {
      width: 100%;
      min-height: 70px;
      border: 1.5px solid #CBD5E1;
      border-radius: 10px;
      padding: 9px 11px;
      font-size: 13px;
      color: #0F294A;
      background: #FFFFFF;
      margin-bottom: 9px;
      resize: vertical;
    }
  `;
  document.head.appendChild(style);
}

export async function renderAdminPanel({ db, wrap, headerHtml, onClose }) {
  injectAdminStyles();

  let activeTab = "students";
  let students = [];
  let courses = [];
  let tests = [];
  let pyqs = [];
  let colleges = [];
  let ebooks = [];
  let editingCollegeId = null;

  async function loadAllData() {
    const [stSnap, coSnap, teSnap, pySnap, colSnap, ebSnap] = await Promise.all([
      getDocs(collection(db, "students")),
      getDocs(collection(db, "diploma_courses")),
      getDocs(collection(db, "test_series")),
      getDocs(collection(db, "pyq_papers")),
      getDocs(collection(db, "polytechnic_colleges")),
      getDocs(collection(db, "ebooks"))
    ]);

    students = stSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    courses = coSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    tests = teSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    pyqs = pySnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    colleges = colSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    ebooks = ebSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  function renderStudentsTab() {
    const totalEnrollments = students.reduce((acc, s) => {
      const list = Array.isArray(s.enrollments)
        ? s.enrollments.length
        : Array.isArray(s.myCourses)
        ? s.myCourses.length
        : 0;
      return acc + list;
    }, 0);

    const rowsHtml = students.length
      ? students
          .map((s) => {
            const enrollItems =
              Array.isArray(s.enrollments) && s.enrollments.length
                ? s.enrollments
                    .map(
                      (en) =>
                        `${escapeHtml(en.courseTitle || en.courseId || "Course")} (${formatDateTime(
                          en.enrolledAt
                        )})`
                    )
                    .join(", ")
                : Array.isArray(s.myCourses) && s.myCourses.length
                ? s.myCourses.map((c) => escapeHtml(c)).join(", ")
                : "None";

            return `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">${escapeHtml(s.name || "Student")}</div>
                <div class="ec-adm-item-meta">
                  Email: ${escapeHtml(s.email || "-")}<br>
                  Mobile: ${s.mobile ? "+91 " + escapeHtml(s.mobile) : "-"}<br>
                  Registered: ${formatDateTime(s.createdAt)}<br>
                  Last Login: ${formatDateTime(s.lastLoginAt)}<br>
                  Courses Enrolled: ${enrollItems}
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="ec-2d-box"><div class="ec-2d-v">No students found yet.</div></div>`;

    return `
      <div class="ec-adm-stats">
        <div class="ec-adm-stat-card">
          <div class="ec-adm-stat-num">${students.length}</div>
          <div class="ec-adm-stat-lbl">Total Students</div>
        </div>
        <div class="ec-adm-stat-card">
          <div class="ec-adm-stat-num">${totalEnrollments}</div>
          <div class="ec-adm-stat-lbl">Course Enrollments</div>
        </div>
      </div>
      ${rowsHtml}
    `;
  }

  function renderCoursesTab() {
    const listHtml = courses.length
      ? courses
          .map(
            (c) => `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">${escapeHtml(c.title || "Course")}</div>
                <div class="ec-adm-item-meta">
                  Branch: ${escapeHtml(c.branch || "-")} | Semester: ${escapeHtml(c.semester || "-")}<br>
                  Poster: ${escapeHtml(c.posterUrl || "-")}<br>
                  Thumbnail: ${escapeHtml(c.thumbnailUrl || "-")}<br>
                  Video: ${escapeHtml(c.videoUrl || "-")}<br>
                  PDF: ${escapeHtml(c.pdfUrl || "-")}
                </div>
                <div class="ec-adm-actions">
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-col="diploma_courses" data-id="${c.id}">Delete</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="ec-2d-box"><div class="ec-2d-v">No diploma courses added yet.</div></div>`;

    return `
      <div class="ec-2d-box">
        <div class="ec-adm-item-title">Add Diploma Course Content</div>
        <div id="admCourseStatus" class="auth-feedback"></div>
        <form id="admCourseForm">
          <input type="text" id="coBranch" class="ec-adm-input" placeholder="Branch (e.g., CSE, ECE, ME, CE, EE)" required>
          <input type="text" id="coSem" class="ec-adm-input" placeholder="Semester (e.g., 1st, 2nd, 3rd, 4th, 5th, 6th)" required>
          <input type="text" id="coTitle" class="ec-adm-input" placeholder="Topic / Course Title" required>
          <input type="url" id="coPoster" class="ec-adm-input" placeholder="Poster Image URL (optional)">
          <input type="url" id="coThumb" class="ec-adm-input" placeholder="Thumbnail Image URL (optional)">
          <input type="url" id="coVideo" class="ec-adm-input" placeholder="Video Lecture Link URL (optional)">
          <input type="url" id="coPdf" class="ec-adm-input" placeholder="PDF Notes Link URL (optional)">
          <button type="submit" class="ec-btn-primary" style="height:44px;font-size:14px;">Save Course Item</button>
        </form>
      </div>
      ${listHtml}
    `;
  }

  function renderTestsTab() {
    const listHtml = tests.length
      ? tests
          .map(
            (t) => `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">${escapeHtml(t.unitName || "Unit")} - ${escapeHtml(t.testTitle || "Test")}</div>
                <div class="ec-adm-item-meta">
                  Time: ${escapeHtml(String(t.durationMin || 10))} min | Answer: ${escapeHtml(t.correctAnswer || "-")}<br>
                  Q: ${escapeHtml(t.question || "-")}<br>
                  Explanation: ${escapeHtml(t.explanation || "-")}
                </div>
                <div class="ec-adm-actions">
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-unit="${t.id}">Edit Unit Name</button>
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-col="test_series" data-id="${t.id}">Delete</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="ec-2d-box"><div class="ec-2d-v">No test series items added yet.</div></div>`;

    return `
      <div class="ec-2d-box">
        <div class="ec-adm-item-title">Add Test Series Item</div>
        <div id="admTestStatus" class="auth-feedback"></div>
        <form id="admTestForm">
          <input type="text" id="teUnit" class="ec-adm-input" placeholder="Unit Name (e.g., Unit 1: Mechanics)" required>
          <input type="text" id="teTitle" class="ec-adm-input" placeholder="Test / Label Title" required>
          <input type="number" id="teTime" class="ec-adm-input" placeholder="Time in Minutes (e.g., 15)" min="1" required>
          <textarea id="teQuestion" class="ec-adm-textarea" placeholder="Question text" required></textarea>
          <input type="text" id="teOptions" class="ec-adm-input" placeholder="Options separated by | (e.g., A | B | C | D)" required>
          <input type="text" id="teAnswer" class="ec-adm-input" placeholder="Correct Answer" required>
          <textarea id="teExplain" class="ec-adm-textarea" placeholder="Explanation"></textarea>
          <button type="submit" class="ec-btn-primary" style="height:44px;font-size:14px;">Save Test Question</button>
        </form>
      </div>
      ${listHtml}
    `;
  }

  function renderPyqsTab() {
    const listHtml = pyqs.length
      ? pyqs
          .map(
            (p) => `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">${escapeHtml(p.title || "PYQ Paper")}</div>
                <div class="ec-adm-item-meta">
                  Branch/Sem: ${escapeHtml(p.branchSem || "-")}<br>
                  PDF Link: ${escapeHtml(p.pdfUrl || "-")}
                </div>
                <div class="ec-adm-actions">
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-pyq="${p.id}">Edit Title</button>
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-col="pyq_papers" data-id="${p.id}">Delete</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="ec-2d-box"><div class="ec-2d-v">No PYQ papers added yet.</div></div>`;

    return `
      <div class="ec-2d-box">
        <div class="ec-adm-item-title">Add New PYQ Paper</div>
        <div id="admPyqStatus" class="auth-feedback"></div>
        <form id="admPyqForm">
          <input type="text" id="pyTitle" class="ec-adm-input" placeholder="Title (e.g., 2025 Even Sem - New)" required>
          <input type="text" id="pyBranchSem" class="ec-adm-input" placeholder="Branch & Semester (e.g., Civil 3rd Sem)" required>
          <input type="url" id="pyPdf" class="ec-adm-input" placeholder="PYQ PDF Link URL" required>
          <button type="submit" class="ec-btn-primary" style="height:44px;font-size:14px;">Add PYQ</button>
        </form>
      </div>
      ${listHtml}
    `;
  }

  function renderCollegesTab() {
    const editingObj = editingCollegeId ? colleges.find((x) => x.id === editingCollegeId) : null;

    const listHtml = colleges.length
      ? colleges
          .map(
            (col) => `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">${escapeHtml(col.collegeName || "Polytechnic College")}</div>
                <div class="ec-adm-item-meta">
                  District: ${escapeHtml(col.district || "-")} | Code: ${escapeHtml(col.code || "-")}<br>
                  Details: ${escapeHtml(col.details || "-")}<br>
                  Link: ${escapeHtml(col.linkUrl || "-")}
                </div>
                <div class="ec-adm-actions">
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-col="${col.id}">Edit</button>
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-col="polytechnic_colleges" data-id="${col.id}">Delete</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="ec-2d-box"><div class="ec-2d-v">No colleges added in panel yet.</div></div>`;

    return `
      <div class="ec-2d-box">
        <div class="ec-adm-item-title">${
          editingObj
            ? "Edit Polytechnic College (G.P. Chhapra Format)"
            : "Add Polytechnic College (G.P. Chhapra Format)"
        }</div>
        <div id="admCollegeStatus" class="auth-feedback"></div>
        <form id="admCollegeForm">
          <input type="text" id="colName" class="ec-adm-input" placeholder="College Name (e.g., Government Polytechnic, Chhapra)" value="${escapeHtml(
            editingObj?.collegeName || ""
          )}" required>
          <input type="text" id="colDistrict" class="ec-adm-input" placeholder="District (e.g., Saran)" value="${escapeHtml(
            editingObj?.district || ""
          )}" required>
          <input type="text" id="colCode" class="ec-adm-input" placeholder="College Code (optional)" value="${escapeHtml(
            editingObj?.code || ""
          )}">
          <textarea id="colDetails" class="ec-adm-textarea" placeholder="College Details / Branches / Address (same format as G.P. Chhapra)" required>${escapeHtml(
            editingObj?.details || ""
          )}</textarea>
          <input type="url" id="colLink" class="ec-adm-input" placeholder="Official / Details Link URL (optional)" value="${escapeHtml(
            editingObj?.linkUrl || ""
          )}">
          <button type="submit" class="ec-btn-primary" style="height:44px;font-size:14px;">${
            editingObj ? "Update College" : "Add College"
          }</button>
          ${
            editingObj
              ? `<button type="button" id="colCancelEdit" class="ec-adm-btn-sm ec-adm-btn-edit" style="margin-top:8px;width:100%;padding:8px;">Cancel Edit</button>`
              : ""
          }
        </form>
      </div>
      ${listHtml}
    `;
  }

  function renderEbooksTab() {
    const listHtml = ebooks.length
      ? ebooks
          .map(
            (eb) => `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">${escapeHtml(eb.title || "E-Book")}</div>
                <div class="ec-adm-item-meta">
                  Action Type: ${escapeHtml(eb.actionType || "Enroll Now")} | Price: ${escapeHtml(
              eb.price || "Free"
            )}<br>
                  Poster: ${escapeHtml(eb.posterUrl || "-")}<br>
                  PDF Link: ${escapeHtml(eb.pdfUrl || "-")}<br>
                  QR Image: ${escapeHtml(eb.qrUrl || "-")}
                </div>
                <div class="ec-adm-actions">
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-col="ebooks" data-id="${eb.id}">Delete</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="ec-2d-box"><div class="ec-2d-v">No E-Books added yet.</div></div>`;

    return `
      <div class="ec-2d-box">
        <div class="ec-adm-item-title">Add New E-Book</div>
        <div id="admEbookStatus" class="auth-feedback"></div>
        <form id="admEbookForm">
          <input type="text" id="ebTitle" class="ec-adm-input" placeholder="E-Book Title" required>
          <input type="url" id="ebPoster" class="ec-adm-input" placeholder="Poster Image URL" required>
          <select id="ebActionType" class="ec-adm-input">
            <option value="Enroll Now">Enroll Now</option>
            <option value="Buy Now">Buy Now</option>
          </select>
          <input type="text" id="ebPrice" class="ec-adm-input" placeholder="Price (e.g., Free or ₹49)">
          <input type="url" id="ebQr" class="ec-adm-input" placeholder="UPI QR Image URL (required if Buy Now)">
          <input type="url" id="ebPdf" class="ec-adm-input" placeholder="E-Book PDF / Access Link URL" required>
          <button type="submit" class="ec-btn-primary" style="height:44px;font-size:14px;">Save E-Book</button>
        </form>
      </div>
      ${listHtml}
    `;
  }

  function renderView() {
    let tabBody = "";
    if (activeTab === "students") tabBody = renderStudentsTab();
    else if (activeTab === "courses") tabBody = renderCoursesTab();
    else if (activeTab === "tests") tabBody = renderTestsTab();
    else if (activeTab === "pyqs") tabBody = renderPyqsTab();
    else if (activeTab === "colleges") tabBody = renderCollegesTab();
    else if (activeTab === "ebooks") tabBody = renderEbooksTab();

    wrap.innerHTML = `
      ${headerHtml("Admin Panel")}
      <div class="ec-adm-tabs">
        <button type="button" class="ec-adm-tab ${activeTab === "students" ? "active" : ""}" data-tab="students">Students</button>
        <button type="button" class="ec-adm-tab ${activeTab === "courses" ? "active" : ""}" data-tab="courses">Diploma Courses</button>
        <button type="button" class="ec-adm-tab ${activeTab === "tests" ? "active" : ""}" data-tab="tests">Test Series</button>
        <button type="button" class="ec-adm-tab ${activeTab === "pyqs" ? "active" : ""}" data-tab="pyqs">PYQ Papers</button>
        <button type="button" class="ec-adm-tab ${activeTab === "colleges" ? "active" : ""}" data-tab="colleges">Colleges</button>
        <button type="button" class="ec-adm-tab ${activeTab === "ebooks" ? "active" : ""}" data-tab="ebooks">E-Books</button>
      </div>
      <div id="admTabContent">${tabBody}</div>
    `;

    wrap.querySelector("#ecSubpageRightBtn").onclick = onClose;

    wrap.querySelectorAll(".ec-adm-tab").forEach((btn) => {
      btn.onclick = () => {
        activeTab = btn.getAttribute("data-tab");
        editingCollegeId = null;
        renderView();
      };
    });

    wrap.querySelectorAll("[data-del-col]").forEach((btn) => {
      btn.onclick = async () => {
        const colName = btn.getAttribute("data-del-col");
        const docId = btn.getAttribute("data-id");
        if (!confirm("Delete this item?")) return;
        await deleteDoc(doc(db, colName, docId));
        await loadAllData();
        renderView();
      };
    });

    const courseForm = wrap.querySelector("#admCourseForm");
    if (courseForm) {
      courseForm.onsubmit = async (e) => {
        e.preventDefault();
        const st = wrap.querySelector("#admCourseStatus");
        try {
          await addDoc(collection(db, "diploma_courses"), {
            branch: wrap.querySelector("#coBranch").value.trim(),
            semester: wrap.querySelector("#coSem").value.trim(),
            title: wrap.querySelector("#coTitle").value.trim(),
            posterUrl: wrap.querySelector("#coPoster").value.trim(),
            thumbnailUrl: wrap.querySelector("#coThumb").value.trim(),
            videoUrl: wrap.querySelector("#coVideo").value.trim(),
            pdfUrl: wrap.querySelector("#coPdf").value.trim(),
            createdAt: serverTimestamp()
          });
          st.className = "auth-feedback success";
          st.textContent = "Diploma course item saved.";
          await loadAllData();
          renderView();
        } catch (err) {
          st.className = "auth-feedback error";
          st.textContent = "Could not save course item. Please check your connection.";
        }
      };
    }

    const testForm = wrap.querySelector("#admTestForm");
    if (testForm) {
      testForm.onsubmit = async (e) => {
        e.preventDefault();
        const st = wrap.querySelector("#admTestStatus");
        try {
          await addDoc(collection(db, "test_series"), {
            unitName: wrap.querySelector("#teUnit").value.trim(),
            testTitle: wrap.querySelector("#teTitle").value.trim(),
            durationMin: Number(wrap.querySelector("#teTime").value || 10),
            question: wrap.querySelector("#teQuestion").value.trim(),
            options: wrap
              .querySelector("#teOptions")
              .value.split("|")
              .map((x) => x.trim())
              .filter(Boolean),
            correctAnswer: wrap.querySelector("#teAnswer").value.trim(),
            explanation: wrap.querySelector("#teExplain").value.trim(),
            createdAt: serverTimestamp()
          });
          st.className = "auth-feedback success";
          st.textContent = "Test series item saved.";
          await loadAllData();
          renderView();
        } catch (err) {
          st.className = "auth-feedback error";
          st.textContent = "Could not save test item. Please check your connection.";
        }
      };
    }

    wrap.querySelectorAll("[data-edit-unit]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute("data-edit-unit");
        const item = tests.find((x) => x.id === id);
        const nextUnit = prompt("Enter updated Unit Name:", item?.unitName || "");
        if (!nextUnit || !nextUnit.trim()) return;
        await updateDoc(doc(db, "test_series", id), { unitName: nextUnit.trim() });
        await loadAllData();
        renderView();
      };
    });

    const pyqForm = wrap.querySelector("#admPyqForm");
    if (pyqForm) {
      pyqForm.onsubmit = async (e) => {
        e.preventDefault();
        const st = wrap.querySelector("#admPyqStatus");
        try {
          await addDoc(collection(db, "pyq_papers"), {
            title: wrap.querySelector("#pyTitle").value.trim(),
            branchSem: wrap.querySelector("#pyBranchSem").value.trim(),
            pdfUrl: wrap.querySelector("#pyPdf").value.trim(),
            createdAt: serverTimestamp()
          });
          st.className = "auth-feedback success";
          st.textContent = "PYQ paper added.";
          await loadAllData();
          renderView();
        } catch (err) {
          st.className = "auth-feedback error";
          st.textContent = "Could not add PYQ paper. Please check your connection.";
        }
      };
    }

    wrap.querySelectorAll("[data-edit-pyq]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute("data-edit-pyq");
        const item = pyqs.find((x) => x.id === id);
        const nextTitle = prompt("Enter updated PYQ title:", item?.title || "");
        if (!nextTitle || !nextTitle.trim()) return;
        await updateDoc(doc(db, "pyq_papers", id), { title: nextTitle.trim() });
        await loadAllData();
        renderView();
      };
    });

    const collegeForm = wrap.querySelector("#admCollegeForm");
    if (collegeForm) {
      collegeForm.onsubmit = async (e) => {
        e.preventDefault();
        const st = wrap.querySelector("#admCollegeStatus");
        const payload = {
          collegeName: wrap.querySelector("#colName").value.trim(),
          district: wrap.querySelector("#colDistrict").value.trim(),
          code: wrap.querySelector("#colCode").value.trim(),
          details: wrap.querySelector("#colDetails").value.trim(),
          linkUrl: wrap.querySelector("#colLink").value.trim(),
          updatedAt: serverTimestamp()
        };
        try {
          if (editingCollegeId) {
            await updateDoc(doc(db, "polytechnic_colleges", editingCollegeId), payload);
            editingCollegeId = null;
          } else {
            await addDoc(collection(db, "polytechnic_colleges"), {
              ...payload,
              createdAt: serverTimestamp()
            });
          }
          st.className = "auth-feedback success";
          st.textContent = "College details saved.";
          await loadAllData();
          renderView();
        } catch (err) {
          st.className = "auth-feedback error";
          st.textContent = "Could not save college details. Please check your connection.";
        }
      };
    }

    const cancelColBtn = wrap.querySelector("#colCancelEdit");
    if (cancelColBtn) {
      cancelColBtn.onclick = () => {
        editingCollegeId = null;
        renderView();
      };
    }

    wrap.querySelectorAll("[data-edit-col]").forEach((btn) => {
      btn.onclick = () => {
        editingCollegeId = btn.getAttribute("data-edit-col");
        renderView();
      };
    });

    const ebookForm = wrap.querySelector("#admEbookForm");
    if (ebookForm) {
      ebookForm.onsubmit = async (e) => {
        e.preventDefault();
        const st = wrap.querySelector("#admEbookStatus");
        try {
          await addDoc(collection(db, "ebooks"), {
            title: wrap.querySelector("#ebTitle").value.trim(),
            posterUrl: wrap.querySelector("#ebPoster").value.trim(),
            actionType: wrap.querySelector("#ebActionType").value,
            price: wrap.querySelector("#ebPrice").value.trim(),
            qrUrl: wrap.querySelector("#ebQr").value.trim(),
            pdfUrl: wrap.querySelector("#ebPdf").value.trim(),
            createdAt: serverTimestamp()
          });
          st.className = "auth-feedback success";
          st.textContent = "E-Book saved.";
          await loadAllData();
          renderView();
        } catch (err) {
          st.className = "auth-feedback error";
          st.textContent = "Could not save E-Book. Please check your connection.";
        }
      };
    }
  }

  wrap.innerHTML = `
    ${headerHtml("Admin Panel")}
    <div class="ec-2d-box"><div class="ec-2d-v">Loading admin data...</div></div>
  `;
  wrap.closest(".ec-subpage-overlay")?.classList.add("open");
  wrap.querySelector("#ecSubpageRightBtn").onclick = onClose;

  await loadAllData();
  renderView();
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
