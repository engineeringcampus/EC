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

// Default Diploma Courses structure (pre-existing flow so nothing looks empty or missing)
const DEFAULT_DIPLOMA_FLOW = {
  branches: [
    { id: "ce", name: "Civil Engineering", subtitle: "SBTE Bihar Diploma", active: true },
    { id: "me", name: "Mechanical Engineering", subtitle: "SBTE Bihar Diploma", active: true },
    { id: "ee", name: "Electrical Engineering", subtitle: "SBTE Bihar Diploma", active: true },
    { id: "cse", name: "Computer Science & Engineering", subtitle: "SBTE Bihar Diploma", active: true },
    { id: "ece", name: "Electronics Engineering", subtitle: "SBTE Bihar Diploma", active: true },
    { id: "auto", name: "Automobile Engineering", subtitle: "SBTE Bihar Diploma", active: true }
  ],
  commonSemCards: [
    { id: "sem1_all", title: "First Sem All Subject", subtitle: "1st Sem All Subjects", active: true },
    { id: "sem2_all", title: "Second Sem All Subject", subtitle: "2nd Sem All Subjects", active: true }
  ],
  semesters: {
    "ce-1st": {
      branchId: "ce",
      semester: "1st Semester",
      headerTitle: "Civil Engineering • 1st Semester",
      headerSub: "SBTE Bihar • Complete Study Kit",
      syllabusTitle: "Civil Engineering 1st Semester Official Syllabus",
      syllabusPdfUrl: "",
      subjects: [
        { id: "math1", name: "Basic Engineering Mathematics" },
        { id: "chem_a", name: "Applied Chemistry - A" },
        { id: "eng_comm", name: "Communication Skills (English)" },
        { id: "fme", name: "Fundamentals of Mechanical Engineering" }
      ]
    },
    "sem1_all-1st": {
      branchId: "sem1_all",
      semester: "1st Semester",
      headerTitle: "1st Sem All Subjects",
      headerSub: "SBTE Bihar • Complete Study Kit",
      syllabusTitle: "1st Semester Official Syllabus",
      syllabusPdfUrl: "",
      subjects: [
        { id: "math1", name: "Basic Engg. Mathematics" },
        { id: "chem_a", name: "Applied Chemistry - A" },
        { id: "chem_b", name: "Applied Chemistry - B" },
        { id: "phy_b", name: "Applied Physics - B" },
        { id: "ai_intro", name: "Introduction to Artificial Intelligence" }
      ]
    }
  },
  sections: ["Unit-Wise Study Material", "PYQ Papers", "Important Questions", "Test Series"],
  units: [
    {
      id: "unit_1_0",
      subjectId: "math1",
      unitTitle: "Unit - 1.0: Algebra",
      topics: [
        {
          id: "t_1_1",
          title: "1.1 Concept and properties of determinant",
          posterUrl: "",
          thumbnailUrl: "",
          videoUrl: "",
          pdfUrl: ""
        },
        {
          id: "t_1_2",
          title: "1.2 Solutions of simultaneous equations by Cramer's rule",
          posterUrl: "",
          thumbnailUrl: "",
          videoUrl: "",
          pdfUrl: ""
        }
      ],
      pyqs: [
        { id: "pyq_2025_odd", title: "Basic Engg. Mathematics PYQ 2025 (Odd)", pdfUrl: "" },
        { id: "pyq_2024_odd", title: "Basic Engg. Mathematics PYQ 2024 (Odd)", pdfUrl: "" }
      ],
      importantQuestions: [
        { id: "imp_all", scope: "All Units", title: "Basic Engineering Mathematics All Units Important Questions", pdfUrl: "" },
        { id: "imp_u1", scope: "Unit-Wise", title: "Unit - 1.0: Algebra", pdfUrl: "" }
      ],
      testSeries: [
        {
          id: "ts_u1",
          scope: "Unit-Wise",
          unitName: "Unit - 1.0: Algebra",
          durationMin: 15,
          question: "Value of determinant of a 2x2 identity matrix is?",
          options: ["0", "1", "2", "-1"],
          correctAnswer: "1",
          explanation: "Identity matrix has 1 on main diagonal and 0 elsewhere, so determinant is 1."
        }
      ]
    },
    {
      id: "unit_2_0",
      subjectId: "math1",
      unitTitle: "Unit - 2.0: Differential Calculus",
      topics: [],
      pyqs: [],
      importantQuestions: [{ id: "imp_u2", scope: "Unit-Wise", title: "Unit - 2.0: Differential Calculus", pdfUrl: "" }],
      testSeries: [{ id: "ts_u2", scope: "Unit-Wise", unitName: "Unit - 2.0: Differential Calculus", durationMin: 15, question: "", options: [], correctAnswer: "", explanation: "" }]
    },
    {
      id: "unit_3_0",
      subjectId: "math1",
      unitTitle: "Unit - 3.0: Application of Differential Calculus",
      topics: [],
      pyqs: [],
      importantQuestions: [{ id: "imp_u3", scope: "Unit-Wise", title: "Unit - 3.0: Application of Differential Calculus", pdfUrl: "" }],
      testSeries: [{ id: "ts_u3", scope: "Unit-Wise", unitName: "Unit - 3.0: Application of Differential Calculus", durationMin: 15, question: "", options: [], correctAnswer: "", explanation: "" }]
    },
    {
      id: "unit_4_0",
      subjectId: "math1",
      unitTitle: "Unit - 4.0: Co-ordinate Geometry",
      topics: [],
      pyqs: [],
      importantQuestions: [{ id: "imp_u4", scope: "Unit-Wise", title: "Unit - 4.0: Co-ordinate Geometry", pdfUrl: "" }],
      testSeries: [{ id: "ts_u4", scope: "Unit-Wise", unitName: "Unit - 4.0: Co-ordinate Geometry", durationMin: 15, question: "", options: [], correctAnswer: "", explanation: "" }]
    },
    {
      id: "unit_5_0",
      subjectId: "math1",
      unitTitle: "Unit - 5.0: Probability and Statistics",
      topics: [],
      pyqs: [],
      importantQuestions: [{ id: "imp_u5", scope: "Unit-Wise", title: "Unit - 5.0: Probability and Statistics", pdfUrl: "" }],
      testSeries: [{ id: "ts_u5", scope: "Unit-Wise", unitName: "Unit - 5.0: Probability and Statistics", durationMin: 15, question: "", options: [], correctAnswer: "", explanation: "" }]
    }
  ]
};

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

function cloneDefaultFlow() {
  return JSON.parse(JSON.stringify(DEFAULT_DIPLOMA_FLOW));
}

// Parse single or multiple questions pasted in one block:
// Format per question:
// Q: Question text
// A) Option 1
// B) Option 2
// C) Option 3
// D) Option 4
// Ans: B
// Exp: Explanation text
// Time: 15
// Separate multiple questions with ---
export function parseQuestionBlock(rawText, defaultUnitName = "", defaultTime = 15) {
  const blocks = String(rawText || "")
    .split(/\n\s*---+\s*\n/g)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let question = "";
    const options = [];
    let answer = "";
    let explanation = "";
    let durationMin = Number(defaultTime) || 15;
    let unitName = defaultUnitName;

    for (const line of lines) {
      if (/^q\s*[:.)-]/i.test(line)) {
        question = line.replace(/^q\s*[:.)-]\s*/i, "").trim();
      } else if (/^[a-d]\s*[:.)-]/i.test(line)) {
        options.push(line.replace(/^[a-d]\s*[:.)-]\s*/i, "").trim());
      } else if (/^(ans|answer|correct)\s*[:=-]/i.test(line)) {
        const rawAns = line.replace(/^(ans|answer|correct)\s*[:=-]\s*/i, "").trim();
        const letterMap = { a: 0, b: 1, c: 2, d: 3 };
        const low = rawAns.toLowerCase();
        if (low in letterMap && options[letterMap[low]]) {
          answer = options[letterMap[low]];
        } else {
          answer = rawAns;
        }
      } else if (/^(exp|explanation)\s*[:=-]/i.test(line)) {
        explanation = line.replace(/^(exp|explanation)\s*[:=-]\s*/i, "").trim();
      } else if (/^(time|duration|min)\s*[:=-]/i.test(line)) {
        const parsedTime = parseInt(line.replace(/^(time|duration|min)\s*[:=-]\s*/i, ""), 10);
        if (!Number.isNaN(parsedTime) && parsedTime > 0) durationMin = parsedTime;
      } else if (/^unit\s*[:=-]/i.test(line)) {
        unitName = line.replace(/^unit\s*[:=-]\s*/i, "").trim();
      } else if (!question) {
        question = line;
      }
    }

    return {
      id: `q_${Date.now()}_${idx}_${Math.floor(Math.random() * 1000)}`,
      unitName,
      durationMin,
      question,
      options,
      correctAnswer: answer,
      explanation
    };
  });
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
      flex-wrap: wrap;
      gap: 7px;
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
    .ec-adm-btn-add {
      background: #DCFCE7;
      color: #166534;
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
      min-height: 76px;
      border: 1.5px solid #CBD5E1;
      border-radius: 10px;
      padding: 9px 11px;
      font-size: 13px;
      color: #0F294A;
      background: #FFFFFF;
      margin-bottom: 9px;
      resize: vertical;
    }
    .ec-adm-subhead {
      font-size: 13px;
      font-weight: 900;
      color: #0647B8;
      margin: 12px 0 8px 0;
    }
  `;
  document.head.appendChild(style);
}

export async function renderAdminPanel({ db, wrap, headerHtml, onClose }) {
  injectAdminStyles();

  let activeTab = "courses";
  let students = [];
  let diplomaFlow = cloneDefaultFlow();
  let selectedSemKey = Object.keys(diplomaFlow.semesters)[0] || "ce-1st";
  let selectedSubjectId =
    diplomaFlow.semesters[selectedSemKey]?.subjects?.[0]?.id || "math1";
  let selectedUnitId =
    diplomaFlow.units.find((u) => u.subjectId === selectedSubjectId)?.id ||
    diplomaFlow.units[0]?.id ||
    "unit_1_0";

  let pyqs = [];
  let colleges = [];
  let ebooks = [];
  let editingCollegeId = null;

  async function saveDiplomaFlow(statusEl, msg = "Saved to Diploma Courses.") {
    await setDoc(
      doc(db, "app_config", "diploma_courses_flow"),
      {
        flow: diplomaFlow,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
    if (statusEl) {
      statusEl.className = "auth-feedback success";
      statusEl.textContent = msg;
    }
  }

  async function loadAllData() {
    const [stSnap, flowSnap, pySnap, colSnap, ebSnap] = await Promise.all([
      getDocs(collection(db, "students")),
      getDoc(doc(db, "app_config", "diploma_courses_flow")),
      getDocs(collection(db, "pyq_papers")),
      getDocs(collection(db, "polytechnic_colleges")),
      getDocs(collection(db, "ebooks"))
    ]);

    students = stSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    if (flowSnap.exists() && flowSnap.data() && flowSnap.data().flow) {
      const saved = flowSnap.data().flow;
      diplomaFlow = {
        ...cloneDefaultFlow(),
        ...saved,
        branches: Array.isArray(saved.branches) && saved.branches.length ? saved.branches : cloneDefaultFlow().branches,
        commonSemCards:
          Array.isArray(saved.commonSemCards) && saved.commonSemCards.length
            ? saved.commonSemCards
            : cloneDefaultFlow().commonSemCards,
        semesters: saved.semesters && Object.keys(saved.semesters).length ? saved.semesters : cloneDefaultFlow().semesters,
        units: Array.isArray(saved.units) && saved.units.length ? saved.units : cloneDefaultFlow().units
      };
    } else {
      diplomaFlow = cloneDefaultFlow();
    }

    if (!diplomaFlow.semesters[selectedSemKey]) {
      selectedSemKey = Object.keys(diplomaFlow.semesters)[0] || "ce-1st";
    }
    const semObj = diplomaFlow.semesters[selectedSemKey];
    if (!semObj?.subjects?.some((s) => s.id === selectedSubjectId)) {
      selectedSubjectId = semObj?.subjects?.[0]?.id || "";
    }
    const subUnits = diplomaFlow.units.filter((u) => u.subjectId === selectedSubjectId);
    if (!subUnits.some((u) => u.id === selectedUnitId)) {
      selectedUnitId = subUnits[0]?.id || diplomaFlow.units[0]?.id || "";
    }

    pyqs = pySnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    colleges = colSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    ebooks = ebSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  function renderDiplomaCoursesTab() {
    const semEntries = Object.entries(diplomaFlow.semesters || {});
    const currentSem = diplomaFlow.semesters[selectedSemKey] || {
      headerTitle: "",
      headerSub: "",
      syllabusTitle: "",
      syllabusPdfUrl: "",
      subjects: []
    };
    const subjectsList = Array.isArray(currentSem.subjects) ? currentSem.subjects : [];
    const currentSubject = subjectsList.find((s) => s.id === selectedSubjectId) || subjectsList[0] || null;
    const activeSubId = currentSubject ? currentSubject.id : selectedSubjectId;

    const subjectUnits = diplomaFlow.units.filter((u) => u.subjectId === activeSubId);
    const activeUnit =
      subjectUnits.find((u) => u.id === selectedUnitId) || subjectUnits[0] || null;

    const branchesHtml = diplomaFlow.branches
      .map(
        (b, idx) => `
          <div class="ec-adm-list-item">
            <div class="ec-adm-item-title">${escapeHtml(b.name)}</div>
            <div class="ec-adm-item-meta">ID: ${escapeHtml(b.id)} | Subtitle: ${escapeHtml(b.subtitle || "-")}</div>
            <div class="ec-adm-actions">
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-branch="${idx}">Edit</button>
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-branch="${idx}">Delete</button>
            </div>
          </div>
        `
      )
      .join("");

    const commonSemHtml = diplomaFlow.commonSemCards
      .map(
        (c, idx) => `
          <div class="ec-adm-list-item">
            <div class="ec-adm-item-title">${escapeHtml(c.title)}</div>
            <div class="ec-adm-item-meta">Subtitle: ${escapeHtml(c.subtitle || "-")}</div>
            <div class="ec-adm-actions">
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-common-sem="${idx}">Edit</button>
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-common-sem="${idx}">Delete</button>
            </div>
          </div>
        `
      )
      .join("");

    const subjectsHtml = subjectsList
      .map(
        (sub) => `
          <div class="ec-adm-list-item">
            <div class="ec-adm-item-title">${escapeHtml(sub.name)}</div>
            <div class="ec-adm-item-meta">Subject ID: ${escapeHtml(sub.id)}</div>
            <div class="ec-adm-actions">
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-add" data-select-sub="${sub.id}">Open Subject</button>
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-sub="${sub.id}">Edit Name</button>
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-sub="${sub.id}">Delete</button>
            </div>
          </div>
        `
      )
      .join("");

    const unitsHtml = subjectUnits
      .map(
        (u) => `
          <div class="ec-adm-list-item">
            <div class="ec-adm-item-title">${escapeHtml(u.unitTitle)}</div>
            <div class="ec-adm-item-meta">
              Topics: ${(u.topics || []).length} | PYQs: ${(u.pyqs || []).length} | Imp Qs: ${(u.importantQuestions || []).length} | Test Qs: ${(u.testSeries || []).length}
            </div>
            <div class="ec-adm-actions">
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-add" data-select-unit="${u.id}">Manage Unit</button>
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-unit-title="${u.id}">Edit Unit</button>
              <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-unit="${u.id}">Delete</button>
            </div>
          </div>
        `
      )
      .join("");

    const topicsHtml = activeUnit && Array.isArray(activeUnit.topics) && activeUnit.topics.length
      ? activeUnit.topics
          .map(
            (t, idx) => `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">${escapeHtml(t.title)}</div>
                <div class="ec-adm-item-meta">
                  Poster: ${escapeHtml(t.posterUrl || "-")} | Thumb: ${escapeHtml(t.thumbnailUrl || "-")}<br>
                  Video: ${escapeHtml(t.videoUrl || "-")} | PDF: ${escapeHtml(t.pdfUrl || "-")}
                </div>
                <div class="ec-adm-actions">
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-topic="${idx}">Edit Topic</button>
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-topic="${idx}">Delete</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="ec-adm-item-meta" style="margin-bottom:8px;">No topics in this unit yet.</div>`;

    const unitPyqsHtml = activeUnit && Array.isArray(activeUnit.pyqs) && activeUnit.pyqs.length
      ? activeUnit.pyqs
          .map(
            (p, idx) => `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">${escapeHtml(p.title)}</div>
                <div class="ec-adm-item-meta">PDF: ${escapeHtml(p.pdfUrl || "-")}</div>
                <div class="ec-adm-actions">
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-u-pyq="${idx}">Edit</button>
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-u-pyq="${idx}">Delete</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="ec-adm-item-meta" style="margin-bottom:8px;">No unit PYQs yet.</div>`;

    const unitImpHtml = activeUnit && Array.isArray(activeUnit.importantQuestions) && activeUnit.importantQuestions.length
      ? activeUnit.importantQuestions
          .map(
            (iq, idx) => `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">[${escapeHtml(iq.scope || "Unit-Wise")}] ${escapeHtml(iq.title)}</div>
                <div class="ec-adm-item-meta">PDF: ${escapeHtml(iq.pdfUrl || "-")}</div>
                <div class="ec-adm-actions">
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-u-imp="${idx}">Edit</button>
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-u-imp="${idx}">Delete</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="ec-adm-item-meta" style="margin-bottom:8px;">No important question PDFs yet.</div>`;

    const unitTestsHtml = activeUnit && Array.isArray(activeUnit.testSeries) && activeUnit.testSeries.length
      ? activeUnit.testSeries
          .map(
            (ts, idx) => `
              <div class="ec-adm-list-item">
                <div class="ec-adm-item-title">Unit: ${escapeHtml(ts.unitName || activeUnit.unitTitle)} (${escapeHtml(String(ts.durationMin || 15))}m)</div>
                <div class="ec-adm-item-meta">
                  Q: ${escapeHtml(ts.question || "-")}<br>
                  Options: ${escapeHtml((ts.options || []).join(" | ") || "-")}<br>
                  Ans: ${escapeHtml(ts.correctAnswer || "-")} | Exp: ${escapeHtml(ts.explanation || "-")}
                </div>
                <div class="ec-adm-actions">
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-edit" data-edit-u-test="${idx}">Edit Question / Unit</button>
                  <button type="button" class="ec-adm-btn-sm ec-adm-btn-del" data-del-u-test="${idx}">Delete</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="ec-adm-item-meta" style="margin-bottom:8px;">No test questions in this unit yet.</div>`;

    return `
      <div id="admFlowStatus" class="auth-feedback"></div>

      <!-- 1. Branches & 1st/2nd Sem Cards -->
      <div class="ec-2d-box">
        <div class="ec-adm-item-title">Branches &amp; Sem Cards</div>
        <form id="admAddBranchForm">
          <input type="text" id="newBranchName" class="ec-adm-input" placeholder="New Branch Name (e.g., Civil Engineering)" required>
          <input type="text" id="newBranchSub" class="ec-adm-input" placeholder="Subtitle (e.g., SBTE Bihar Diploma)">
          <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;">+ Add Branch</button>
        </form>
        <div class="ec-adm-subhead">Existing Branches</div>
        ${branchesHtml}

        <form id="admAddCommonSemForm" style="margin-top:10px;">
          <input type="text" id="newCommonSemTitle" class="ec-adm-input" placeholder="New Sem Card (e.g., First Sem All Subject)" required>
          <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;">+ Add Sem Card</button>
        </form>
        <div class="ec-adm-subhead">Existing 1st &amp; 2nd Sem Cards</div>
        ${commonSemHtml}
      </div>

      <!-- 2. Semester Header, Official Syllabus & Subjects -->
      <div class="ec-2d-box">
        <div class="ec-adm-item-title">Semester Header, Syllabus &amp; Subjects</div>
        <label class="ec-field-label" for="admSemSelect">Select Semester View</label>
        <select id="admSemSelect" class="ec-adm-input">
          ${semEntries
            .map(
              ([k, v]) =>
                `<option value="${escapeHtml(k)}" ${k === selectedSemKey ? "selected" : ""}>${escapeHtml(
                  v.headerTitle || k
                )}</option>`
            )
            .join("")}
        </select>

        <form id="admSemMetaForm">
          <input type="text" id="semHeaderTitle" class="ec-adm-input" placeholder="Header Title" value="${escapeHtml(
            currentSem.headerTitle || ""
          )}" required>
          <input type="text" id="semHeaderSub" class="ec-adm-input" placeholder="Header Subtext" value="${escapeHtml(
            currentSem.headerSub || ""
          )}">
          <input type="text" id="semSyllabusTitle" class="ec-adm-input" placeholder="Official Syllabus Title" value="${escapeHtml(
            currentSem.syllabusTitle || ""
          )}">
          <input type="url" id="semSyllabusPdf" class="ec-adm-input" placeholder="Official Syllabus PDF Link URL" value="${escapeHtml(
            currentSem.syllabusPdfUrl || ""
          )}">
          <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;">Save Semester &amp; Syllabus</button>
        </form>

        <form id="admAddSubjectForm" style="margin-top:12px;">
          <input type="text" id="newSubjectName" class="ec-adm-input" placeholder="Add Subject (e.g., Basic Engineering Mathematics)" required>
          <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;">+ Add Subject</button>
        </form>

        <div class="ec-adm-subhead">Subjects in Selected Semester</div>
        ${subjectsHtml || `<div class="ec-adm-item-meta">No subjects yet.</div>`}
      </div>

      <!-- 3. Subject Sections, Units, Topics, PYQs, Imp Qs & Test Series -->
      <div class="ec-2d-box">
        <div class="ec-adm-item-title">Subject Units &amp; Study Sections (${escapeHtml(
          currentSubject?.name || "Select Subject"
        )})</div>

        <label class="ec-field-label" for="admUnitSelect">Select Unit</label>
        <select id="admUnitSelect" class="ec-adm-input">
          ${
            subjectUnits.length
              ? subjectUnits
                  .map(
                    (u) =>
                      `<option value="${escapeHtml(u.id)}" ${
                        activeUnit && u.id === activeUnit.id ? "selected" : ""
                      }>${escapeHtml(u.unitTitle)}</option>`
                  )
                  .join("")
              : `<option value="">No unit available</option>`
          }
        </select>

        <form id="admAddUnitForm">
          <input type="text" id="newUnitTitle" class="ec-adm-input" placeholder="Add Unit (e.g., Unit - 1.0: Algebra)" required>
          <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;">+ Add Unit</button>
        </form>

        <div class="ec-adm-subhead">Units List</div>
        ${unitsHtml}

        ${
          activeUnit
            ? `
          <div class="ec-adm-subhead">Unit-Wise Study Material (Poster, Thumbnail, Video, PDF)</div>
          <form id="admAddTopicForm">
            <input type="text" id="tpTitle" class="ec-adm-input" placeholder="Topic Title (e.g., 1.1 Concept and properties of determinant)" required>
            <input type="url" id="tpPoster" class="ec-adm-input" placeholder="Poster Image URL (optional)">
            <input type="url" id="tpThumb" class="ec-adm-input" placeholder="Thumbnail Image URL (optional)">
            <input type="url" id="tpVideo" class="ec-adm-input" placeholder="Watch Video Link URL (optional)">
            <input type="url" id="tpPdf" class="ec-adm-input" placeholder="View PDF Link URL (optional)">
            <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;">+ Add Topic</button>
          </form>
          ${topicsHtml}

          <div class="ec-adm-subhead">PYQ Papers (Add &amp; Edit Title/PDF)</div>
          <form id="admAddUnitPyqForm">
            <input type="text" id="uPyqTitle" class="ec-adm-input" placeholder="PYQ Title (e.g., Basic Engg. Mathematics PYQ 2025 (Odd))" required>
            <input type="url" id="uPyqPdf" class="ec-adm-input" placeholder="PYQ PDF Link URL" required>
            <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;">+ Add PYQ</button>
          </form>
          ${unitPyqsHtml}

          <div class="ec-adm-subhead">Important Questions (All Units / Unit-Wise)</div>
          <form id="admAddUnitImpForm">
            <select id="uImpScope" class="ec-adm-input">
              <option value="Unit-Wise">Unit-Wise</option>
              <option value="All Units">All Units</option>
            </select>
            <input type="text" id="uImpTitle" class="ec-adm-input" placeholder="Important Questions Title" required>
            <input type="url" id="uImpPdf" class="ec-adm-input" placeholder="Important Questions PDF Link URL" required>
            <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;">+ Add Important Question PDF</button>
          </form>
          ${unitImpHtml}

          <div class="ec-adm-subhead">Test Series — Paste Full Question (1 or Multiple with ---)</div>
          <form id="admAddBulkTestForm">
            <input type="text" id="bulkTestUnit" class="ec-adm-input" placeholder="Unit Name (editable anytime)" value="${escapeHtml(
              activeUnit.unitTitle
            )}" required>
            <input type="number" id="bulkTestTime" class="ec-adm-input" placeholder="Time in Minutes (e.g., 15)" value="15" min="1" required>
            <textarea id="bulkTestBlock" class="ec-adm-textarea" style="min-height:130px;" placeholder="Q: Question text&#10;A) Option 1&#10;B) Option 2&#10;C) Option 3&#10;D) Option 4&#10;Ans: B&#10;Exp: Explanation text&#10;---&#10;Q: Next question..." required></textarea>
            <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;">+ Add Question(s) Now</button>
          </form>
          ${unitTestsHtml}
        `
            : ""
        }
      </div>
    `;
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

  function bindDiplomaEvents(flowStatusEl) {
    const semSelect = wrap.querySelector("#admSemSelect");
    if (semSelect) {
      semSelect.onchange = () => {
        selectedSemKey = semSelect.value;
        const semObj = diplomaFlow.semesters[selectedSemKey];
        selectedSubjectId = semObj?.subjects?.[0]?.id || "";
        const subUnits = diplomaFlow.units.filter((u) => u.subjectId === selectedSubjectId);
        selectedUnitId = subUnits[0]?.id || "";
        renderView();
      };
    }

    const unitSelect = wrap.querySelector("#admUnitSelect");
    if (unitSelect) {
      unitSelect.onchange = () => {
        selectedUnitId = unitSelect.value;
        renderView();
      };
    }

    const addBranchForm = wrap.querySelector("#admAddBranchForm");
    if (addBranchForm) {
      addBranchForm.onsubmit = async (e) => {
        e.preventDefault();
        const name = wrap.querySelector("#newBranchName").value.trim();
        const subtitle = wrap.querySelector("#newBranchSub").value.trim() || "SBTE Bihar Diploma";
        const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_" + Date.now().toString().slice(-3);
        diplomaFlow.branches.push({ id, name, subtitle, active: true });
        diplomaFlow.semesters[`${id}-1st`] = {
          branchId: id,
          semester: "1st Semester",
          headerTitle: `${name} • 1st Semester`,
          headerSub: subtitle,
          syllabusTitle: `${name} 1st Semester Official Syllabus`,
          syllabusPdfUrl: "",
          subjects: []
        };
        await saveDiplomaFlow(flowStatusEl, "Branch added.");
        renderView();
      };
    }

    wrap.querySelectorAll("[data-edit-branch]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-edit-branch"));
        const item = diplomaFlow.branches[idx];
        if (!item) return;
        const nextName = prompt("Edit Branch Name:", item.name);
        if (!nextName || !nextName.trim()) return;
        item.name = nextName.trim();
        await saveDiplomaFlow(flowStatusEl, "Branch updated.");
        renderView();
      };
    });

    wrap.querySelectorAll("[data-del-branch]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-del-branch"));
        if (!confirm("Delete this branch?")) return;
        diplomaFlow.branches.splice(idx, 1);
        await saveDiplomaFlow(flowStatusEl, "Branch deleted.");
        renderView();
      };
    });

    const addCommonSemForm = wrap.querySelector("#admAddCommonSemForm");
    if (addCommonSemForm) {
      addCommonSemForm.onsubmit = async (e) => {
        e.preventDefault();
        const title = wrap.querySelector("#newCommonSemTitle").value.trim();
        const id = "sem_" + Date.now().toString().slice(-4);
        diplomaFlow.commonSemCards.push({ id, title, subtitle: title, active: true });
        diplomaFlow.semesters[id] = {
          branchId: id,
          semester: title,
          headerTitle: title,
          headerSub: "SBTE Bihar • Complete Study Kit",
          syllabusTitle: `${title} Official Syllabus`,
          syllabusPdfUrl: "",
          subjects: []
        };
        await saveDiplomaFlow(flowStatusEl, "Semester card added.");
        renderView();
      };
    }

    wrap.querySelectorAll("[data-edit-common-sem]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-edit-common-sem"));
        const item = diplomaFlow.commonSemCards[idx];
        if (!item) return;
        const nextTitle = prompt("Edit Semester Card Title:", item.title);
        if (!nextTitle || !nextTitle.trim()) return;
        item.title = nextTitle.trim();
        await saveDiplomaFlow(flowStatusEl, "Semester card updated.");
        renderView();
      };
    });

    wrap.querySelectorAll("[data-del-common-sem]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-del-common-sem"));
        if (!confirm("Delete this semester card?")) return;
        diplomaFlow.commonSemCards.splice(idx, 1);
        await saveDiplomaFlow(flowStatusEl, "Semester card deleted.");
        renderView();
      };
    });

    const semMetaForm = wrap.querySelector("#admSemMetaForm");
    if (semMetaForm && diplomaFlow.semesters[selectedSemKey]) {
      semMetaForm.onsubmit = async (e) => {
        e.preventDefault();
        diplomaFlow.semesters[selectedSemKey].headerTitle = wrap.querySelector("#semHeaderTitle").value.trim();
        diplomaFlow.semesters[selectedSemKey].headerSub = wrap.querySelector("#semHeaderSub").value.trim();
        diplomaFlow.semesters[selectedSemKey].syllabusTitle = wrap.querySelector("#semSyllabusTitle").value.trim();
        diplomaFlow.semesters[selectedSemKey].syllabusPdfUrl = wrap.querySelector("#semSyllabusPdf").value.trim();
        await saveDiplomaFlow(flowStatusEl, "Semester & Syllabus saved.");
        renderView();
      };
    }

    const addSubjectForm = wrap.querySelector("#admAddSubjectForm");
    if (addSubjectForm && diplomaFlow.semesters[selectedSemKey]) {
      addSubjectForm.onsubmit = async (e) => {
        e.preventDefault();
        const name = wrap.querySelector("#newSubjectName").value.trim();
        const subId = "sub_" + Date.now().toString().slice(-5);
        diplomaFlow.semesters[selectedSemKey].subjects = diplomaFlow.semesters[selectedSemKey].subjects || [];
        diplomaFlow.semesters[selectedSemKey].subjects.push({ id: subId, name });
        selectedSubjectId = subId;
        await saveDiplomaFlow(flowStatusEl, "Subject added.");
        renderView();
      };
    }

    wrap.querySelectorAll("[data-select-sub]").forEach((btn) => {
      btn.onclick = () => {
        selectedSubjectId = btn.getAttribute("data-select-sub");
        const subUnits = diplomaFlow.units.filter((u) => u.subjectId === selectedSubjectId);
        selectedUnitId = subUnits[0]?.id || "";
        renderView();
      };
    });

    wrap.querySelectorAll("[data-edit-sub]").forEach((btn) => {
      btn.onclick = async () => {
        const subId = btn.getAttribute("data-edit-sub");
        const subs = diplomaFlow.semesters[selectedSemKey]?.subjects || [];
        const target = subs.find((s) => s.id === subId);
        if (!target) return;
        const nextName = prompt("Edit Subject Name:", target.name);
        if (!nextName || !nextName.trim()) return;
        target.name = nextName.trim();
        await saveDiplomaFlow(flowStatusEl, "Subject name updated.");
        renderView();
      };
    });

    wrap.querySelectorAll("[data-del-sub]").forEach((btn) => {
      btn.onclick = async () => {
        const subId = btn.getAttribute("data-del-sub");
        if (!confirm("Delete this subject?")) return;
        const semObj = diplomaFlow.semesters[selectedSemKey];
        if (semObj && Array.isArray(semObj.subjects)) {
          semObj.subjects = semObj.subjects.filter((s) => s.id !== subId);
        }
        await saveDiplomaFlow(flowStatusEl, "Subject deleted.");
        renderView();
      };
    });

    const addUnitForm = wrap.querySelector("#admAddUnitForm");
    if (addUnitForm) {
      addUnitForm.onsubmit = async (e) => {
        e.preventDefault();
        const unitTitle = wrap.querySelector("#newUnitTitle").value.trim();
        const uId = "unit_" + Date.now().toString().slice(-5);
        diplomaFlow.units.push({
          id: uId,
          subjectId: selectedSubjectId,
          unitTitle,
          topics: [],
          pyqs: [],
          importantQuestions: [],
          testSeries: []
        });
        selectedUnitId = uId;
        await saveDiplomaFlow(flowStatusEl, "Unit added.");
        renderView();
      };
    }

    wrap.querySelectorAll("[data-select-unit]").forEach((btn) => {
      btn.onclick = () => {
        selectedUnitId = btn.getAttribute("data-select-unit");
        renderView();
      };
    });

    wrap.querySelectorAll("[data-edit-unit-title]").forEach((btn) => {
      btn.onclick = async () => {
        const uId = btn.getAttribute("data-edit-unit-title");
        const uObj = diplomaFlow.units.find((u) => u.id === uId);
        if (!uObj) return;
        const nextTitle = prompt("Edit Unit Title:", uObj.unitTitle);
        if (!nextTitle || !nextTitle.trim()) return;
        uObj.unitTitle = nextTitle.trim();
        await saveDiplomaFlow(flowStatusEl, "Unit title updated.");
        renderView();
      };
    });

    wrap.querySelectorAll("[data-del-unit]").forEach((btn) => {
      btn.onclick = async () => {
        const uId = btn.getAttribute("data-del-unit");
        if (!confirm("Delete this unit?")) return;
        diplomaFlow.units = diplomaFlow.units.filter((u) => u.id !== uId);
        await saveDiplomaFlow(flowStatusEl, "Unit deleted.");
        renderView();
      };
    });

    const activeUnit = diplomaFlow.units.find((u) => u.id === selectedUnitId);
    if (!activeUnit) return;

    const addTopicForm = wrap.querySelector("#admAddTopicForm");
    if (addTopicForm) {
      addTopicForm.onsubmit = async (e) => {
        e.preventDefault();
        activeUnit.topics = activeUnit.topics || [];
        activeUnit.topics.push({
          id: "tp_" + Date.now().toString().slice(-5),
          title: wrap.querySelector("#tpTitle").value.trim(),
          posterUrl: wrap.querySelector("#tpPoster").value.trim(),
          thumbnailUrl: wrap.querySelector("#tpThumb").value.trim(),
          videoUrl: wrap.querySelector("#tpVideo").value.trim(),
          pdfUrl: wrap.querySelector("#tpPdf").value.trim()
        });
        await saveDiplomaFlow(flowStatusEl, "Topic added.");
        renderView();
      };
    }

    wrap.querySelectorAll("[data-edit-topic]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-edit-topic"));
        const tp = activeUnit.topics?.[idx];
        if (!tp) return;
        const title = prompt("Topic Title:", tp.title) ?? tp.title;
        const videoUrl = prompt("Video URL:", tp.videoUrl || "") ?? tp.videoUrl;
        const pdfUrl = prompt("PDF URL:", tp.pdfUrl || "") ?? tp.pdfUrl;
        const posterUrl = prompt("Poster URL:", tp.posterUrl || "") ?? tp.posterUrl;
        const thumbnailUrl = prompt("Thumbnail URL:", tp.thumbnailUrl || "") ?? tp.thumbnailUrl;
        activeUnit.topics[idx] = { ...tp, title: title.trim(), videoUrl: videoUrl.trim(), pdfUrl: pdfUrl.trim(), posterUrl: posterUrl.trim(), thumbnailUrl: thumbnailUrl.trim() };
        await saveDiplomaFlow(flowStatusEl, "Topic updated.");
        renderView();
      };
    });

    wrap.querySelectorAll("[data-del-topic]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-del-topic"));
        activeUnit.topics.splice(idx, 1);
        await saveDiplomaFlow(flowStatusEl, "Topic deleted.");
        renderView();
      };
    });

    const addUnitPyqForm = wrap.querySelector("#admAddUnitPyqForm");
    if (addUnitPyqForm) {
      addUnitPyqForm.onsubmit = async (e) => {
        e.preventDefault();
        activeUnit.pyqs = activeUnit.pyqs || [];
        activeUnit.pyqs.push({
          id: "upyq_" + Date.now().toString().slice(-5),
          title: wrap.querySelector("#uPyqTitle").value.trim(),
          pdfUrl: wrap.querySelector("#uPyqPdf").value.trim()
        });
        await saveDiplomaFlow(flowStatusEl, "Unit PYQ added.");
        renderView();
      };
    }

    wrap.querySelectorAll("[data-edit-u-pyq]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-edit-u-pyq"));
        const p = activeUnit.pyqs?.[idx];
        if (!p) return;
        const title = prompt("PYQ Title:", p.title) ?? p.title;
        const pdfUrl = prompt("PYQ PDF URL:", p.pdfUrl || "") ?? p.pdfUrl;
        activeUnit.pyqs[idx] = { ...p, title: title.trim(), pdfUrl: pdfUrl.trim() };
        await saveDiplomaFlow(flowStatusEl, "PYQ updated.");
        renderView();
      };
    });

    wrap.querySelectorAll("[data-del-u-pyq]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-del-u-pyq"));
        activeUnit.pyqs.splice(idx, 1);
        await saveDiplomaFlow(flowStatusEl, "PYQ deleted.");
        renderView();
      };
    });

    const addUnitImpForm = wrap.querySelector("#admAddUnitImpForm");
    if (addUnitImpForm) {
      addUnitImpForm.onsubmit = async (e) => {
        e.preventDefault();
        activeUnit.importantQuestions = activeUnit.importantQuestions || [];
        activeUnit.importantQuestions.push({
          id: "uimp_" + Date.now().toString().slice(-5),
          scope: wrap.querySelector("#uImpScope").value,
          title: wrap.querySelector("#uImpTitle").value.trim(),
          pdfUrl: wrap.querySelector("#uImpPdf").value.trim()
        });
        await saveDiplomaFlow(flowStatusEl, "Important Question PDF added.");
        renderView();
      };
    }

    wrap.querySelectorAll("[data-edit-u-imp]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-edit-u-imp"));
        const iq = activeUnit.importantQuestions?.[idx];
        if (!iq) return;
        const title = prompt("Important Question Title:", iq.title) ?? iq.title;
        const pdfUrl = prompt("PDF URL:", iq.pdfUrl || "") ?? iq.pdfUrl;
        activeUnit.importantQuestions[idx] = { ...iq, title: title.trim(), pdfUrl: pdfUrl.trim() };
        await saveDiplomaFlow(flowStatusEl, "Important Question updated.");
        renderView();
      };
    });

    wrap.querySelectorAll("[data-del-u-imp]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-del-u-imp"));
        activeUnit.importantQuestions.splice(idx, 1);
        await saveDiplomaFlow(flowStatusEl, "Important Question deleted.");
        renderView();
      };
    });

    const addBulkTestForm = wrap.querySelector("#admAddBulkTestForm");
    if (addBulkTestForm) {
      addBulkTestForm.onsubmit = async (e) => {
        e.preventDefault();
        const uName = wrap.querySelector("#bulkTestUnit").value.trim() || activeUnit.unitTitle;
        const mins = Number(wrap.querySelector("#bulkTestTime").value || 15);
        const rawBlock = wrap.querySelector("#bulkTestBlock").value;
        const parsed = parseQuestionBlock(rawBlock, uName, mins);
        if (!parsed.length) return;
        activeUnit.testSeries = activeUnit.testSeries || [];
        activeUnit.testSeries.push(...parsed);
        await saveDiplomaFlow(flowStatusEl, `${parsed.length} question(s) added to Test Series.`);
        renderView();
      };
    }

    wrap.querySelectorAll("[data-edit-u-test]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-edit-u-test"));
        const ts = activeUnit.testSeries?.[idx];
        if (!ts) return;
        const unitName = prompt("Unit Name:", ts.unitName || activeUnit.unitTitle) ?? ts.unitName;
        const durationMin = Number(prompt("Time (minutes):", ts.durationMin || 15) ?? ts.durationMin) || 15;
        const question = prompt("Question:", ts.question || "") ?? ts.question;
        const optionsStr = prompt("Options (separated by |):", (ts.options || []).join(" | ")) ?? "";
        const correctAnswer = prompt("Correct Answer:", ts.correctAnswer || "") ?? ts.correctAnswer;
        const explanation = prompt("Explanation:", ts.explanation || "") ?? ts.explanation;
        activeUnit.testSeries[idx] = {
          ...ts,
          unitName: unitName.trim(),
          durationMin,
          question: question.trim(),
          options: optionsStr.split("|").map((x) => x.trim()).filter(Boolean),
          correctAnswer: correctAnswer.trim(),
          explanation: explanation.trim()
        };
        await saveDiplomaFlow(flowStatusEl, "Test question updated.");
        renderView();
      };
    });

    wrap.querySelectorAll("[data-del-u-test]").forEach((btn) => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute("data-del-u-test"));
        activeUnit.testSeries.splice(idx, 1);
        await saveDiplomaFlow(flowStatusEl, "Test question deleted.");
        renderView();
      };
    }
  }

  function renderView() {
    let tabBody = "";
    if (activeTab === "courses") tabBody = renderDiplomaCoursesTab();
    else if (activeTab === "students") tabBody = renderStudentsTab();
    else if (activeTab === "pyqs") tabBody = renderPyqsTab();
    else if (activeTab === "colleges") tabBody = renderCollegesTab();
    else if (activeTab === "ebooks") tabBody = renderEbooksTab();

    wrap.innerHTML = `
      ${headerHtml("Admin Panel")}
      <div class="ec-adm-tabs">
        <button type="button" class="ec-adm-tab ${activeTab === "courses" ? "active" : ""}" data-tab="courses">Diploma Courses</button>
        <button type="button" class="ec-adm-tab ${activeTab === "students" ? "active" : ""}" data-tab="students">Students</button>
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

    if (activeTab === "courses") {
      bindDiplomaEvents(wrap.querySelector("#admFlowStatus"));
    }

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
