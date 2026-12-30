import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { ADMIN_EMAIL, parseQuestionBlock } from "./admin-panel.js";

const firebaseConfig = {
  apiKey: "AIzaSyA32ThUl3UGZ0-rdBJH8y9hHQTRY3BnDBs",
  authDomain: "engineering-campus-f5bf5.firebaseapp.com",
  projectId: "engineering-campus-f5bf5",
  storageBucket: "engineering-campus-f5bf5.firebasestorage.app",
  messagingSenderId: "1022148364600",
  appId: "1:1022148364600:web:37f6028a12be5a865c99cd",
  measurementId: "G-4NL3J9P8BN"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let activeUser = null;

export function isCurrentUserAdmin() {
  if (!activeUser || !activeUser.email) return false;
  return activeUser.email.trim().toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
}

export function onAdminStatusChange(cb) {
  onAuthStateChanged(auth, (user) => {
    activeUser = user || null;
    if (typeof cb === "function") cb(isCurrentUserAdmin(), activeUser);
  });
}

export async function loadSavedDiplomaFlow() {
  try {
    const snap = await getDoc(doc(db, "app_config", "diploma_courses_flow"));
    return snap.exists() && snap.data()?.flow ? snap.data().flow : null;
  } catch (e) {
    return null;
  }
}

export async function saveUpdatedDiplomaFlow(flow) {
  await setDoc(
    doc(db, "app_config", "diploma_courses_flow"),
    {
      flow,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

function injectInlineModalStyles() {
  if (document.getElementById("ecInlineModalStyle")) return;
  const style = document.createElement("style");
  style.id = "ecInlineModalStyle";
  style.textContent = `
    .ec-inline-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: none;
      border-radius: 8px;
      padding: 5px 9px;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
      z-index: 5;
    }
    .ec-inline-add {
      background: #DCFCE7;
      color: #166534;
      border: 1px solid #86EFAC;
    }
    .ec-inline-edit {
      background: #E0F2FE;
      color: #071F59;
      border: 1px solid #93C5FD;
    }
    .ec-inline-modal-bg {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(7, 31, 89, 0.65);
      z-index: 99998;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .ec-inline-modal-bg.open {
      display: flex;
    }
    .ec-inline-modal-card {
      width: 100%;
      max-width: 390px;
      max-height: 88vh;
      overflow-y: auto;
      background: #FFFFFF;
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 12px 30px rgba(7, 31, 89, 0.3);
    }
    .ec-inline-modal-title {
      font-size: 16px;
      font-weight: 900;
      color: #071F59;
      margin-bottom: 12px;
    }
    .ec-inline-field {
      margin-bottom: 10px;
    }
    .ec-inline-field label {
      display: block;
      font-size: 12px;
      font-weight: 800;
      color: #0F294A;
      margin-bottom: 4px;
    }
    .ec-inline-field input,
    .ec-inline-field textarea,
    .ec-inline-field select {
      width: 100%;
      border: 1.5px solid #CBD5E1;
      border-radius: 10px;
      padding: 8px 10px;
      font-size: 13px;
      color: #0F294A;
      background: #FFFFFF;
    }
    .ec-inline-field textarea {
      min-height: 85px;
      resize: vertical;
    }
    .ec-inline-modal-foot {
      display: flex;
      gap: 8px;
      margin-top: 12px;
    }
  `;
  document.head.appendChild(style);
}

export function openInlineEditorModal({ title, fields = [], onSave }) {
  injectInlineModalStyles();

  let bg = document.getElementById("ecInlineModalBg");
  if (!bg) {
    bg = document.createElement("div");
    bg.id = "ecInlineModalBg";
    bg.className = "ec-inline-modal-bg";
    bg.innerHTML = `<div class="ec-inline-modal-card" id="ecInlineModalCard"></div>`;
    document.body.appendChild(bg);
  }

  const card = document.getElementById("ecInlineModalCard");
  card.innerHTML = `
    <div class="ec-inline-modal-title">${title}</div>
    <form id="ecInlineModalForm">
      ${fields
        .map((f) => {
          if (f.type === "textarea") {
            return `
              <div class="ec-inline-field">
                <label for="${f.id}">${f.label}</label>
                <textarea id="${f.id}" placeholder="${f.placeholder || ""}">${f.value || ""}</textarea>
              </div>
            `;
          }
          if (f.type === "select") {
            return `
              <div class="ec-inline-field">
                <label for="${f.id}">${f.label}</label>
                <select id="${f.id}">
                  ${(f.options || [])
                    .map(
                      (opt) =>
                        `<option value="${opt.value}" ${opt.value === f.value ? "selected" : ""}>${opt.label}</option>`
                    )
                    .join("")}
                </select>
              </div>
            `;
          }
          return `
            <div class="ec-inline-field">
              <label for="${f.id}">${f.label}</label>
              <input type="${f.type || "text"}" id="${f.id}" value="${f.value || ""}" placeholder="${f.placeholder || ""}" ${
                f.required ? "required" : ""
              }>
            </div>
          `;
        })
        .join("")}
      <div class="ec-inline-modal-foot">
        <button type="submit" class="ec-btn-primary" style="height:40px;font-size:13.5px;flex:1;">Save</button>
        <button type="button" id="ecInlineCancelBtn" class="ec-inline-btn ec-inline-edit" style="padding:0 14px;">Cancel</button>
      </div>
    </form>
  `;

  bg.classList.add("open");

  const closeModal = () => bg.classList.remove("open");
  card.querySelector("#ecInlineCancelBtn").onclick = closeModal;

  card.querySelector("#ecInlineModalForm").onsubmit = async (e) => {
    e.preventDefault();
    const values = {};
    for (const f of fields) {
      const el = card.querySelector(`#${f.id}`);
      values[f.id] = el ? el.value : "";
    }
    if (typeof onSave === "function") {
      await onSave(values);
    }
    closeModal();
  };
}

export { parseQuestionBlock };
