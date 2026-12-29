import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  updatePassword,
  deleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const LOGO_URL =
  "https://raw.githubusercontent.com/engineeringcampus/EC/cb56093c9e5d8909c688b96c1453a652a62e598b/icon-1254.png";
const WHATSAPP_URL =
  "https://whatsapp.com/channel/0029Vb7v3gu5q08cBnGgwW3Z";
const YOUTUBE_URL =
  "https://youtube.com/@engineeringcampus-biharpoly?si=KZWFF-xwI0ppm2bM";
const SESSION_FLAG_KEY = "ec_auth_session_active";
const CACHED_NAME_KEY = "ec_cached_first_name";
const SPLASH_SEEN_KEY = "ec_splash_shown_in_session";

const firebaseConfig = {
  apiKey: "AIzaSyA32ThUl3UGZ0-rdBJH8y9hHQTRY3BnDBs",
  authDomain: "engineering-campus-f5bf5.firebaseapp.com",
  projectId: "engineering-campus-f5bf5",
  storageBucket: "engineering-campus-f5bf5.firebasestorage.app",
  messagingSenderId: "1022148364600",
  appId: "1:1022148364600:web:37f6028a12be5a865c99cd",
  measurementId: "G-4NL3J9P8BN"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUser = null;
let currentProfile = null;
let splashStarted = false;
let splashDone = false;
let authChecked = false;

function isStandalonePWA() {
  return (
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true
  );
}

function getFirstName(fullName, email) {
  const clean = (fullName || "").trim();
  if (clean) return clean.split(/\s+/)[0];
  if (email && email.includes("@")) return email.split("@")[0];
  return "Student";
}

function setSessionCache(active, firstName) {
  try {
    if (active) {
      localStorage.setItem(SESSION_FLAG_KEY, "1");
      if (firstName) localStorage.setItem(CACHED_NAME_KEY, firstName);
    } else {
      localStorage.removeItem(SESSION_FLAG_KEY);
      localStorage.removeItem(CACHED_NAME_KEY);
    }
  } catch (e) {}
}

function getCachedSession() {
  try {
    return {
      active: localStorage.getItem(SESSION_FLAG_KEY) === "1",
      firstName: localStorage.getItem(CACHED_NAME_KEY) || "Student"
    };
  } catch (e) {
    return { active: false, firstName: "Student" };
  }
}

function hasSplashShownThisSession() {
  try {
    return sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
  } catch (e) {
    return false;
  }
}

function markSplashShownThisSession() {
  try {
    sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
  } catch (e) {}
}

function unhideApp() {
  document.documentElement.classList.remove("ec-pwa-booting");
}

function injectStyles() {
  if (document.getElementById("ecAuthGateStyles")) return;
  const style = document.createElement("style");
  style.id = "ecAuthGateStyles";
  style.textContent = `
    html, body { max-width: 100% !important; overflow-x: hidden !important; }

    /* Top White Bar Above Blue Box */
    .ec-top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #ffffff;
      padding: 6px 4px 8px 4px;
      margin-bottom: 4px;
      min-height: 36px;
    }
    .ec-hello-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .ec-hello-text {
      font-size: 16.5px;
      font-weight: 800;
      color: #0F294A;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ec-chrome-signin-btn {
      background: #0F294A;
      color: #FACC15;
      border: none;
      border-radius: 999px;
      padding: 5px 13px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }

    /* Decreasing 3-line Menu Icon */
    .ec-menu-btn {
      background: transparent;
      border: none;
      padding: 6px;
      cursor: pointer;
      display: inline-flex;
      flex-direction: column;
      align-items: flex-end;
      justify-content: center;
      gap: 4.5px;
      border-radius: 8px;
      flex-shrink: 0;
    }
    .ec-menu-btn:active { background: #f1f5f9; }
    .ec-m-line { height: 2.8px; border-radius: 99px; background: #0F294A; display: block; }
    .ec-m-l1 { width: 24px; }
    .ec-m-l2 { width: 17px; }
    .ec-m-l3 { width: 11px; }

    /* Side Drawer Menu (218079.png style) */
    .ec-drawer-bg {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(15, 41, 74, 0.55);
      z-index: 99995;
      opacity: 0;
      transition: opacity 0.25s ease;
    }
    .ec-drawer-bg.open { display: block; opacity: 1; }
    .ec-drawer {
      position: fixed;
      top: 0;
      right: -330px;
      width: 310px;
      max-width: 86vw;
      height: 100%;
      background: #ffffff;
      z-index: 99996;
      box-shadow: -8px 0 24px rgba(15, 41, 74, 0.24);
      padding: 18px 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: right 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      overflow-y: auto;
    }
    .ec-drawer.open { right: 0; }
    .ec-drawer-top {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding-bottom: 14px;
      margin-bottom: 12px;
      border-bottom: 1.5px solid #e2e8f0;
    }
    .ec-drawer-logo {
      width: 116px;
      height: 116px;
      object-fit: contain;
    }
    .ec-drawer-x {
      position: absolute;
      top: 0;
      right: 0;
      background: #eff6ff;
      border: none;
      border-radius: 10px;
      width: 34px;
      height: 34px;
      font-size: 16px;
      font-weight: 900;
      color: #0F294A;
      cursor: pointer;
    }
    .ec-drawer-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ec-drawer-item {
      width: 100%;
      background: transparent;
      border: none;
      padding: 11px 8px;
      text-align: left;
      font-size: 20px;
      font-weight: 900;
      color: #0F294A;
      border-radius: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .ec-drawer-item:active { background: #eff6ff; }
    .ec-drawer-ic-badge {
      width: 36px;
      height: 36px;
      border-radius: 11px;
      background: #eff6ff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 19px;
      flex-shrink: 0;
    }
    .ec-logout-pill {
      margin-top: 10px;
      background: linear-gradient(180deg, #EF4444 0%, #DC2626 100%) !important;
      color: #ffffff !important;
      border-radius: 16px !important;
      justify-content: center !important;
      padding: 13px 16px !important;
      font-size: 19px !important;
      box-shadow: 0 5px 0 #991B1B, 0 8px 16px rgba(220, 38, 38, 0.25);
    }
    .ec-drawer-connect {
      border-top: 1.5px solid #cbd5e1;
      padding-top: 14px;
      margin-top: 12px;
      text-align: center;
    }
    .ec-connect-pill-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 14px;
    }
    .ec-connect-line {
      height: 2px;
      flex: 1;
      background: #0F294A;
      border-radius: 99px;
    }
    .ec-connect-pill {
      background: #082B66;
      color: #ffffff;
      font-size: 14px;
      font-weight: 900;
      padding: 6px 16px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .ec-social-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 20px;
    }
    .ec-social-btn {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      box-shadow: 0 5px 12px rgba(15, 41, 74, 0.2);
    }

    /* Full Pages (My Courses, My Profile, Change Password) */
    .ec-fullpage {
      display: none;
      position: fixed;
      inset: 0;
      background: #f8fafc;
      z-index: 99997;
      overflow-y: auto;
      padding: 16px 16px 28px 16px;
    }
    .ec-fullpage.open { display: block; }
    .ec-fp-inner {
      max-width: 440px;
      margin: 0 auto;
      min-height: calc(100vh - 44px);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .ec-fp-top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 18px;
    }
    .ec-fp-3d-badge {
      flex: 1;
      background: linear-gradient(180deg, #1E40AF 0%, #0F294A 100%);
      color: #ffffff;
      border: 2px solid #FACC15;
      border-radius: 18px;
      padding: 11px 16px;
      font-size: 18px;
      font-weight: 900;
      text-align: center;
      box-shadow: 0 5px 0 #081c36, 0 8px 16px rgba(15, 41, 74, 0.25);
    }
    .ec-fp-back-btn {
      background: linear-gradient(180deg, #ffffff 0%, #e2e8f0 100%);
      color: #0F294A;
      border: 2px solid #0F294A;
      border-radius: 16px;
      padding: 11px 14px;
      font-size: 14px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 4px 0 #0F294A;
      white-space: nowrap;
    }
    .ec-fp-back-btn:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 #0F294A;
    }
    .ec-3d-box {
      background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
      border: 1.5px solid #cbd5e1;
      border-bottom: 4px solid #94a3b8;
      border-radius: 16px;
      padding: 14px 16px;
      margin-bottom: 12px;
      box-shadow: 0 6px 14px rgba(15, 41, 74, 0.08);
    }
    .ec-3d-k {
      font-size: 12px;
      font-weight: 800;
      color: #64748b;
      margin-bottom: 4px;
    }
    .ec-3d-v {
      font-size: 15.5px;
      font-weight: 900;
      color: #0F294A;
      word-break: break-word;
    }
    .ec-delete-btn {
      width: 100%;
      background: linear-gradient(180deg, #EF4444 0%, #B91C1C 100%);
      color: #ffffff;
      border: none;
      border-bottom: 4px solid #7f1d1d;
      border-radius: 16px;
      padding: 13px;
      font-size: 15.5px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(220, 38, 38, 0.28);
    }

    /* Confirm Modal for Delete Account */
    .ec-confirm-bg {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(15, 41, 74, 0.72);
      z-index: 99999;
      align-items: center;
      justify-content: center;
      padding: 18px;
    }
    .ec-confirm-bg.open { display: flex; }
    .ec-confirm-card {
      background: #ffffff;
      border-radius: 18px;
      width: 100%;
      max-width: 345px;
      padding: 20px 16px;
      text-align: center;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.3);
    }
    .ec-confirm-btns {
      display: flex;
      gap: 10px;
      margin-top: 16px;
    }
    .ec-btn-cancel {
      flex: 1;
      background: #e2e8f0;
      color: #0F294A;
      border: none;
      border-radius: 11px;
      padding: 11px;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
    }
    .ec-btn-delete {
      flex: 1;
      background: #DC2626;
      color: #ffffff;
      border: none;
      border-radius: 11px;
      padding: 11px;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
    }

    /* Splash Screen (217996.png look + smooth morph-like transition, static logo) */
    .ec-splash {
      position: fixed;
      inset: 0;
      z-index: 100000;
      display: none;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      background: #ffffff;
      overflow: hidden;
      opacity: 0;
      transform: scale(0.96);
      transition: opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1), transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ec-splash.show {
      display: flex;
      opacity: 1;
      transform: scale(1);
    }
    .ec-splash.morph-out {
      opacity: 0;
      transform: scale(1.09);
      pointer-events: none;
    }
    .ec-sp-top-stack {
      width: 100%;
      flex-shrink: 0;
      position: relative;
      line-height: 0;
    }
    .ec-sp-corner-book {
      position: absolute;
      top: 10px;
      right: 16px;
      width: 40px;
      height: 40px;
      z-index: 3;
    }
    .ec-sp-mid {
      flex: 1;
      width: 100%;
      max-width: 415px;
      padding: 2px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      background: linear-gradient(180deg, #F0F9FF 0%, #FFFFFF 65%, #EFF6FF 100%);
    }
    .ec-sp-logo {
      width: 190px;
      height: 190px;
      max-width: 54vw;
      max-height: 25vh;
      object-fit: contain;
      margin-bottom: 6px;
    }
    .ec-sp-hl-top {
      display: inline-block;
      background: #ffffff;
      color: #0F294A;
      font-size: 15px;
      font-weight: 900;
      font-style: italic;
      padding: 4px 16px;
      border-radius: 18px 18px 0 0;
      border: 1.5px solid #FACC15;
      border-bottom: none;
      margin-bottom: -3px;
    }
    .ec-sp-hl-main {
      display: inline-block;
      background: #FACC15;
      color: #082B66;
      font-size: 19px;
      font-weight: 900;
      font-style: italic;
      padding: 7px 20px;
      border-radius: 999px;
      border: 2px solid #082B66;
    }
    .ec-sp-sub {
      margin-top: 8px;
      font-size: 13.5px;
      font-weight: 900;
      font-style: italic;
      color: #0F294A;
    }

    /* Bottom Stack matching 217996.png */
    .ec-sp-bottom-stack {
      width: 100%;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
    }
    .ec-sp-blue-zone {
      background: linear-gradient(135deg, #082B66 0%, #0284C7 55%, #1E40AF 100%);
      padding: 18px 12px 14px 12px;
      border-top-left-radius: 44% 26px;
      border-top-right-radius: 44% 26px;
      text-align: center;
    }
    .ec-sp-eec-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      color: #ffffff;
      font-size: 12.5px;
      font-weight: 800;
      margin-bottom: 10px;
    }
    .ec-sp-hub-pill {
      display: block;
      width: calc(100% - 14px);
      margin: 0 auto;
      background: #ffffff;
      color: #082B66;
      border: 2.5px solid #1D4ED8;
      font-size: 13.5px;
      font-weight: 900;
      font-style: italic;
      padding: 7px 10px;
      border-radius: 999px;
      letter-spacing: 0.2px;
    }
    .ec-sp-yellow-band {
      height: 34px;
      width: 100%;
      background: linear-gradient(90deg, #FACC15 0%, #F59E0B 100%);
    }
    .ec-sp-white-band {
      height: 28px;
      width: 100%;
      background: #ffffff;
    }

    /* Auth Gate Screens */
    .ec-gate {
      position: fixed;
      inset: 0;
      z-index: 99990;
      display: none;
      background: #ffffff;
      overflow-y: auto;
      overflow-x: hidden;
    }
    .ec-gate.active { display: block; }
    .ec-screen {
      min-height: 100vh;
      width: 100%;
      max-width: 440px;
      margin: 0 auto;
      background: #ffffff;
      display: none;
      flex-direction: column;
      justify-content: space-between;
      overflow-x: hidden;
    }
    .ec-screen.active { display: flex; }

    /* Welcome (218064.png look) */
    .ec-w-top {
      position: relative;
      min-height: 62vh;
      background:
        radial-gradient(circle at 86% 14%, rgba(250, 204, 21, 0.28) 0%, transparent 40%),
        linear-gradient(155deg, #07224E 0%, #0B4DA2 52%, #0284C7 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px 14px 48px 14px;
      border-bottom-left-radius: 48% 42px;
      border-bottom-right-radius: 48% 42px;
      overflow: hidden;
    }
    .ec-w-top::before {
      content: "";
      position: absolute;
      top: -12px;
      left: -6%;
      right: -6%;
      height: 26px;
      background: #FACC15;
      border-bottom-left-radius: 50% 20px;
      border-bottom-right-radius: 50% 20px;
    }
    .ec-w-motif {
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0.2;
    }
    .ec-w-logo {
      position: relative;
      z-index: 2;
      width: 265px;
      max-width: 85vw;
      height: 265px;
      max-height: 44vh;
      object-fit: contain;
      filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.32));
    }
    .ec-w-bottom {
      flex: 1;
      padding: 12px 18px 18px 18px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      justify-content: flex-start;
      gap: 6px;
    }
    .ec-w-h1 {
      font-size: 22px;
      font-weight: 900;
      color: #082B66;
      margin: 0;
      line-height: 1.18;
    }
    .ec-w-underline {
      width: 140px;
      height: 3px;
      background: linear-gradient(90deg, transparent, #FACC15, transparent);
      border-radius: 99px;
      margin: 2px 0 4px 0;
    }
    .ec-w-p {
      font-size: 13px;
      color: #334155;
      line-height: 1.48;
      margin: 0 0 8px 0;
      max-width: 370px;
    }
    .ec-continue-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background: linear-gradient(180deg, #1E40AF 0%, #082B66 100%);
      color: #ffffff;
      border: 2px solid #FACC15;
      border-radius: 999px;
      padding: 11px 28px;
      font-size: 15.5px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(8, 43, 102, 0.28);
    }
    .ec-continue-arrow {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #FACC15;
      color: #082B66;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 14px;
    }

    /* Sign In (218077.png look) */
    .ec-si-top {
      position: relative;
      height: 32vh;
      min-height: 175px;
      background: linear-gradient(135deg, #07224E 0%, #0284C7 55%, #1D4ED8 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px 16px 36px 16px;
      border-bottom-right-radius: 46% 36px;
      flex-shrink: 0;
      overflow: hidden;
    }
    .ec-si-top::after {
      content: "";
      position: absolute;
      left: -6%;
      right: -6%;
      bottom: 0;
      height: 14px;
      background: #FACC15;
      border-top-left-radius: 50% 14px;
      border-top-right-radius: 50% 14px;
    }
    .ec-si-logo {
      position: relative;
      z-index: 2;
      width: 158px;
      height: 158px;
      max-height: 23vh;
      object-fit: contain;
      filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.3));
    }

    /* Sign Up (218078.png look) */
    .ec-su-top {
      position: relative;
      height: 23vh;
      min-height: 132px;
      background: linear-gradient(135deg, #07224E 0%, #0369A1 55%, #1E40AF 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px 16px 30px 16px;
      border-bottom-right-radius: 48% 32px;
      flex-shrink: 0;
      overflow: hidden;
    }
    .ec-su-top::after {
      content: "";
      position: absolute;
      left: -6%;
      right: -6%;
      bottom: 0;
      height: 12px;
      background: #FACC15;
      border-top-left-radius: 50% 12px;
      border-top-right-radius: 50% 12px;
    }
    .ec-su-logo {
      position: relative;
      z-index: 2;
      width: 122px;
      height: 122px;
      max-height: 16vh;
      object-fit: contain;
      filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.28));
    }

    .ec-form-body {
      flex: 1;
      padding: 10px 18px 14px 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .ec-form-title {
      font-size: 24px;
      font-weight: 900;
      color: #082B66;
      margin: 0 0 12px 0;
      display: inline-block;
      border-bottom: 3.5px solid #FACC15;
      padding-bottom: 3px;
    }
    .ec-field { margin-bottom: 10px; }
    .ec-label {
      display: block;
      font-size: 12.5px;
      font-weight: 800;
      color: #0F294A;
      margin-bottom: 4px;
    }
    .ec-input-box {
      position: relative;
      display: flex;
      align-items: center;
      border: 1.5px solid #93C5FD;
      border-radius: 12px;
      background: #ffffff;
      padding: 0 10px;
    }
    .ec-input-box:focus-within {
      border-color: #1E40AF;
    }
    .ec-input-prefix-ic {
      color: #1E40AF;
      font-size: 14px;
      margin-right: 8px;
      user-select: none;
    }
    .ec-input {
      width: 100%;
      padding: 10px 28px 10px 2px;
      border: none;
      font-size: 13.5px;
      color: #0F294A;
      background: transparent;
      outline: none;
    }
    .ec-phone-row {
      display: flex;
      align-items: center;
      border: 1.5px solid #93C5FD;
      border-radius: 12px;
      background: #ffffff;
      overflow: hidden;
    }
    .ec-phone-prefix {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 10px 10px;
      background: #F1F5F9;
      color: #0F294A;
      font-size: 13px;
      font-weight: 800;
      user-select: none;
      border-right: 1px solid #CBD5E1;
    }
    .ec-phone-input {
      flex: 1;
      border: none;
      background: transparent;
      padding: 10px 12px;
      font-size: 13.5px;
      color: #0F294A;
      outline: none;
    }
    .ec-eye-btn {
      position: absolute;
      right: 8px;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 14px;
      color: #334155;
    }
    .ec-row-between {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12.5px;
      margin: 8px 0 14px 0;
    }
    .ec-remember {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 800;
      color: #0F294A;
      cursor: pointer;
    }
    .ec-link-btn {
      background: none;
      border: none;
      color: #1D4ED8;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
      padding: 0;
    }
    .ec-submit-btn {
      width: 100%;
      background: linear-gradient(180deg, #1D4ED8 0%, #082B66 100%);
      color: #ffffff;
      border: 2px solid #FACC15;
      border-radius: 999px;
      padding: 11px 16px;
      font-size: 15.5px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 6px 14px rgba(8, 43, 102, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }
    .ec-submit-circle {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #ffffff;
      color: #082B66;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 900;
    }
    .ec-bottom-switch {
      text-align: center;
      font-size: 13px;
      color: #0F294A;
      font-weight: 700;
      padding-top: 12px;
      margin-top: auto;
    }
    .ec-bottom-switch button {
      background: none;
      border: none;
      color: #1D4ED8;
      font-weight: 900;
      font-size: 13px;
      text-decoration: underline;
      cursor: pointer;
    }
    .ec-alert {
      display: none;
      font-size: 12px;
      font-weight: 700;
      padding: 8px 10px;
      border-radius: 10px;
      margin-bottom: 10px;
    }
    .ec-alert.err { display: block; background: #FEF2F2; color: #B91C1C; border: 1px solid #FECACA; }
    .ec-alert.ok { display: block; background: #F0FDF4; color: #15803D; border: 1px solid #BBF7D0; }
  `;
  document.head.appendChild(style);
}

function buildDOM() {
  if (document.getElementById("ecAuthGateRoot")) return;
  const root = document.createElement("div");
  root.id = "ecAuthGateRoot";

  const cached = getCachedSession();

  root.innerHTML = `
    <!-- Top White Bar Above Blue Box -->
    <div class="ec-top-bar" id="ecTopBar">
      <div class="ec-hello-wrap">
        <span class="ec-hello-text" id="ecHelloLabel">${cached.active ? "Hello, " + cached.firstName : ""}</span>
        <button type="button" class="ec-chrome-signin-btn" id="ecChromeSignInBtn" style="display:none;">Sign in</button>
      </div>
      <button type="button" class="ec-menu-btn" id="ecMenuBtn" aria-label="Menu">
        <span class="ec-m-line ec-m-l1"></span>
        <span class="ec-m-line ec-m-l2"></span>
        <span class="ec-m-line ec-m-l3"></span>
      </button>
    </div>

    <!-- Drawer Backdrop & Menu (218079.png style) -->
    <div class="ec-drawer-bg" id="ecDrawerBg"></div>
    <aside class="ec-drawer" id="ecDrawer">
      <div>
        <div class="ec-drawer-top">
          <img src="${LOGO_URL}" alt="EC Logo" class="ec-drawer-logo">
          <button type="button" class="ec-drawer-x" id="ecDrawerX">✕</button>
        </div>

        <div class="ec-drawer-list">
          <button type="button" class="ec-drawer-item" data-nav="home">
            <span class="ec-drawer-ic-badge">🏠</span>
            <span>Home</span>
          </button>
          <button type="button" class="ec-drawer-item" data-nav="my-courses">
            <span class="ec-drawer-ic-badge">🎓</span>
            <span>My Courses</span>
          </button>
          <button type="button" class="ec-drawer-item" data-nav="profile">
            <span class="ec-drawer-ic-badge">👤</span>
            <span>My Profile</span>
          </button>
          <button type="button" class="ec-drawer-item" data-nav="change-password">
            <span class="ec-drawer-ic-badge">🔐</span>
            <span>Change Password</span>
          </button>
          <button type="button" class="ec-drawer-item ec-logout-pill" data-nav="logout">
            <span>⏻</span>
            <span>Logout</span>
          </button>
        </div>
      </div>

      <div class="ec-drawer-connect">
        <div class="ec-connect-pill-wrap">
          <span class="ec-connect-line"></span>
          <span class="ec-connect-pill">Connect with us</span>
          <span class="ec-connect-line"></span>
        </div>
        <div class="ec-social-row">
          <a href="${WHATSAPP_URL}" target="_blank" rel="noopener noreferrer" class="ec-social-btn" style="background:#25D366;" aria-label="WhatsApp">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#FFFFFF">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.3c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.2-1.8-.1-.4-.1-1-.3-1.8-.7-3.2-1.4-5.2-4.6-5.4-4.8-.2-.2-1.3-1.7-1.3-3.2 0-1.5.8-2.3 1.1-2.6.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.5.3.6.9 2.2 1 2.4.1.2.1.3 0 .5-.1.2-.2.3-.3.5-.2.2-.4.4-.5.5-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.8.8 2.1 1 .3.1.5.2.6.4.1.2.1.9-.1 1.5z"/>
            </svg>
          </a>
          <a href="${YOUTUBE_URL}" target="_blank" rel="noopener noreferrer" class="ec-social-btn" style="background:#FF0000;" aria-label="YouTube">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#FFFFFF">
              <path d="M21.6 7.2a3 3 0 0 0-2.1-2.1C17.6 4.6 12 4.6 12 4.6s-5.6 0-7.5.5A3 3 0 0 0 2.4 7.2 31.3 31.3 0 0 0 2 12a31.3 31.3 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 7.5.5 7.5.5s5.6 0 7.5-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 22 12a31.3 31.3 0 0 0-.4-4.8zM10 15.2V8.8l5.8 3.2-5.8 3.2z"/>
            </svg>
          </a>
        </div>
      </div>
    </aside>

    <!-- Full-Screen Subpage Container (My Courses / My Profile / Change Password) -->
    <div class="ec-fullpage" id="ecFullpage">
      <div class="ec-fp-inner" id="ecFullpageInner"></div>
    </div>

    <!-- Confirm Modal for Delete Account -->
    <div class="ec-confirm-bg" id="ecConfirmBg">
      <div class="ec-confirm-card">
        <div style="font-size:17px;font-weight:900;color:#0F294A;margin-bottom:8px;">Are you sure you want to delete your account?</div>
        <div style="font-size:13px;color:#475569;line-height:1.5;">Your account and profile data will be removed. You will need to sign up again to use this account.</div>
        <div class="ec-confirm-btns">
          <button type="button" class="ec-btn-cancel" id="ecCancelDeleteBtn">Cancel</button>
          <button type="button" class="ec-btn-delete" id="ecConfirmDeleteBtn">Delete</button>
        </div>
      </div>
    </div>

    <!-- Splash Screen (217996.png look) -->
    <div class="ec-splash" id="ecSplash">
      <div class="ec-sp-top-stack">
        <svg style="width:100%;height:78px;display:block;" viewBox="0 0 1440 210" preserveAspectRatio="none">
          <path fill="#082B66" d="M0,0 L1440,0 L1440,130 Q1080,195 720,120 T0,150 Z"></path>
          <path fill="#0EA5E9" d="M0,115 Q380,175 780,105 T1440,125 L1440,158 Q1060,205 680,135 T0,165 Z"></path>
          <path fill="#FACC15" d="M0,140 Q440,80 880,145 T1440,112 L1440,134 Q980,185 540,126 T0,158 Z"></path>
          <path fill="#F0F9FF" d="M0,155 Q480,110 960,160 T1440,135 L1440,210 L0,210 Z"></path>
        </svg>
        <div class="ec-sp-corner-book">
          <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 5.5C2 4.7 2.7 4 3.5 4H9c1.7 0 3 1.3 3 3v12c0-1.1-.9-2-2-2H3.5c-.8 0-1.5-.7-1.5-1.5v-10z"/>
            <path d="M22 5.5c0-.8-.7-1.5-1.5-1.5H15c-1.7 0-3 1.3-3 3v12c0-1.1.9-2 2-2h6.5c.8 0 1.5-.7 1.5-1.5v-10z"/>
          </svg>
        </div>
      </div>

      <div class="ec-sp-mid">
        <img src="${LOGO_URL}" alt="Engineering Campus Logo" class="ec-sp-logo">
        <div>
          <span class="ec-sp-hl-top">Everything You Need for</span><br>
          <span class="ec-sp-hl-main">Your Polytechnic Journey.</span>
        </div>
        <div class="ec-sp-sub">Learn, Prepare and Move Towards Success.</div>
      </div>

      <div class="ec-sp-bottom-stack">
        <div class="ec-sp-blue-zone">
          <div class="ec-sp-eec-row">
            <span>📘 Education</span>
            <span>|</span>
            <span>📋 Exams</span>
            <span>|</span>
            <span>💼 Career</span>
          </div>
          <span class="ec-sp-hub-pill">Your Complete Polytechnic Hub</span>
        </div>
        <div class="ec-sp-yellow-band"></div>
        <div class="ec-sp-white-band"></div>
      </div>
    </div>

    <!-- Auth Gate Screens (Welcome -> Sign In -> Sign Up) -->
    <div class="ec-gate" id="ecGate">
      <!-- 1. Welcome (218064.png look) -->
      <section class="ec-screen active" id="ecWelcomeScreen">
        <div class="ec-w-top">
          <svg class="ec-w-motif" viewBox="0 0 400 500" preserveAspectRatio="none">
            <path d="M65 50 L45 125 M65 50 L85 125 M50 100 L80 100" stroke="#FFFFFF" stroke-width="5" fill="none"/>
            <circle cx="330" cy="82" r="28" stroke="#FFFFFF" stroke-width="6" fill="none"/>
            <path d="M40 315 C40 285 95 285 95 315 L95 335 L40 335 Z" stroke="#FFFFFF" stroke-width="5" fill="none"/>
            <rect x="255" y="255" width="38" height="125" rx="4" stroke="#FFFFFF" stroke-width="5" fill="none"/>
            <rect x="302" y="220" width="44" height="160" rx="4" stroke="#FFFFFF" stroke-width="5" fill="none"/>
          </svg>
          <img src="${LOGO_URL}" alt="EC Logo" class="ec-w-logo">
        </div>

        <div class="ec-w-bottom">
          <h1 class="ec-w-h1">Welcome to<br>Engineering Campus</h1>
          <div class="ec-w-underline"></div>
          <p class="ec-w-p">
            Explore study resources, prepare for exams, access diploma attendance, stay updated with career opportunities and enjoy essential student services in one place.
          </p>
          <button type="button" class="ec-continue-btn" id="ecContinueBtn">
            <span>Continue</span>
            <span class="ec-continue-arrow">→</span>
          </button>
        </div>
      </section>

      <!-- 2. Sign In (218077.png look) -->
      <section class="ec-screen" id="ecSignInScreen">
        <div class="ec-si-top">
          <img src="${LOGO_URL}" alt="EC Logo" class="ec-si-logo">
        </div>
        <div class="ec-form-body">
          <div>
            <h2 class="ec-form-title">Sign in</h2>
            <div class="ec-alert" id="ecSignInAlert"></div>

            <form id="ecSignInForm">
              <div class="ec-field">
                <label class="ec-label" for="ecLoginEmail">Email</label>
                <div class="ec-input-box">
                  <span class="ec-input-prefix-ic">✉️</span>
                  <input type="email" id="ecLoginEmail" class="ec-input" placeholder="Enter your email" required>
                </div>
              </div>

              <div class="ec-field">
                <label class="ec-label" for="ecLoginPass">Password</label>
                <div class="ec-input-box">
                  <span class="ec-input-prefix-ic">🔒</span>
                  <input type="password" id="ecLoginPass" class="ec-input" placeholder="Enter your password" required>
                  <button type="button" class="ec-eye-btn" data-target="ecLoginPass">👁️</button>
                </div>
              </div>

              <div class="ec-row-between">
                <label class="ec-remember">
                  <input type="checkbox" id="ecRememberMe" checked>
                  <span>Remember Me</span>
                </label>
                <button type="button" class="ec-link-btn" id="ecForgotBtn">Forgot Password</button>
              </div>

              <button type="submit" class="ec-submit-btn" id="ecSignInSubmit">
                <span>Sign in</span>
                <span class="ec-submit-circle">→</span>
              </button>
            </form>
          </div>

          <div class="ec-bottom-switch">
            Don't have an account? <button type="button" id="ecGoSignUpBtn">Sign up</button>
          </div>
        </div>
      </section>

      <!-- 3. Sign Up (218078.png look) -->
      <section class="ec-screen" id="ecSignUpScreen">
        <div class="ec-su-top">
          <img src="${LOGO_URL}" alt="EC Logo" class="ec-su-logo">
        </div>
        <div class="ec-form-body">
          <div>
            <h2 class="ec-form-title">Sign up</h2>
            <div class="ec-alert" id="ecSignUpAlert"></div>

            <form id="ecSignUpForm">
              <div class="ec-field">
                <label class="ec-label" for="ecRegName">Name</label>
                <div class="ec-input-box">
                  <span class="ec-input-prefix-ic">👤</span>
                  <input type="text" id="ecRegName" class="ec-input" placeholder="Enter your full name" required>
                </div>
              </div>

              <div class="ec-field">
                <label class="ec-label" for="ecRegEmail">Email</label>
                <div class="ec-input-box">
                  <span class="ec-input-prefix-ic">✉️</span>
                  <input type="email" id="ecRegEmail" class="ec-input" placeholder="Enter your email" required>
                </div>
              </div>

              <div class="ec-field">
                <label class="ec-label" for="ecRegMobile">Mobile Number</label>
                <div class="ec-phone-row">
                  <span class="ec-phone-prefix">🇮🇳 +91</span>
                  <input type="tel" id="ecRegMobile" class="ec-phone-input" placeholder="Enter your mobile number" pattern="[0-9]{10}" maxlength="10" required>
                </div>
              </div>

              <div class="ec-field">
                <label class="ec-label" for="ecRegPass">Create Password</label>
                <div class="ec-input-box">
                  <span class="ec-input-prefix-ic">🔒</span>
                  <input type="password" id="ecRegPass" class="ec-input" placeholder="Enter your password" minlength="6" required>
                  <button type="button" class="ec-eye-btn" data-target="ecRegPass">👁️</button>
                </div>
              </div>

              <div class="ec-field">
                <label class="ec-label" for="ecRegConfirm">Confirm Password</label>
                <div class="ec-input-box">
                  <span class="ec-input-prefix-ic">🔒</span>
                  <input type="password" id="ecRegConfirm" class="ec-input" placeholder="Enter confirm password" minlength="6" required>
                  <button type="button" class="ec-eye-btn" data-target="ecRegConfirm">👁️</button>
                </div>
              </div>

              <button type="submit" class="ec-submit-btn" id="ecSignUpSubmit">
                <span>Sign up</span>
                <span class="ec-submit-circle">›</span>
              </button>
            </form>
          </div>

          <div class="ec-bottom-switch">
            Already have an account? <button type="button" id="ecGoSignInBtn">Sign in</button>
          </div>
        </div>
      </section>
    </div>
  `;

  const appHeader = document.querySelector(".app-header");
  const topBar = root.querySelector("#ecTopBar");
  if (appHeader && appHeader.parentNode) {
    appHeader.parentNode.insertBefore(topBar, appHeader);
  }
  document.body.appendChild(root);
}

function showAuthScreen(id) {
  ["ecWelcomeScreen", "ecSignInScreen", "ecSignUpScreen"].forEach((s) => {
    const el = document.getElementById(s);
    if (el) el.classList.toggle("active", s === id);
  });
}

function setAlert(id, type, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = "ec-alert " + type;
  el.textContent = msg;
}

function clearAlerts() {
  ["ecSignInAlert", "ecSignUpAlert"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.className = "ec-alert";
      el.textContent = "";
    }
  });
}

function finishSplashAndOpenGate() {
  splashDone = true;
  markSplashShownThisSession();
  const splash = document.getElementById("ecSplash");
  const gate = document.getElementById("ecGate");
  if (!splash) return;

  splash.classList.add("morph-out");
  setTimeout(() => {
    splash.classList.remove("show", "morph-out");
    unhideApp();
    if (!currentUser && isStandalonePWA()) {
      showAuthScreen("ecWelcomeScreen");
      gate.classList.add("active");
    }
  }, 820);
}

function startSplashIfNeeded() {
  if (!isStandalonePWA() || splashStarted) return;
  const cached = getCachedSession();
  if (cached.active || hasSplashShownThisSession()) {
    splashDone = true;
    unhideApp();
    return;
  }

  splashStarted = true;
  const splash = document.getElementById("ecSplash");
  if (!splash) return;
  splash.classList.remove("morph-out");
  splash.classList.add("show");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      splash.style.opacity = "1";
      splash.style.transform = "scale(1)";
    });
  });

  setTimeout(() => {
    finishSplashAndOpenGate();
  }, 2200);
}

function syncUIWithAuthState() {
  const gate = document.getElementById("ecGate");
  const helloEl = document.getElementById("ecHelloLabel");
  const chromeBtn = document.getElementById("ecChromeSignInBtn");

  if (currentUser) {
    const name = (currentProfile && currentProfile.name) || currentUser.displayName || "";
    const firstName = getFirstName(name, currentUser.email);
    setSessionCache(true, firstName);
    helloEl.textContent = "Hello, " + firstName;
    chromeBtn.style.display = "none";
    gate.classList.remove("active");
    unhideApp();
    if (splashDone) {
      const splash = document.getElementById("ecSplash");
      if (splash) splash.classList.remove("show", "morph-out");
    }
    return;
  }

  if (authChecked) {
    setSessionCache(false, "");
    helloEl.textContent = "";
    chromeBtn.style.display = isStandalonePWA() ? "none" : "inline-block";

    if (!isStandalonePWA()) {
      unhideApp();
      return;
    }

    if (splashDone || hasSplashShownThisSession()) {
      splashDone = true;
      unhideApp();
      showAuthScreen("ecWelcomeScreen");
      gate.classList.add("active");
    }
  }
}

function openDrawer() {
  document.getElementById("ecDrawerBg").classList.add("open");
  document.getElementById("ecDrawer").classList.add("open");
}

function closeDrawer() {
  document.getElementById("ecDrawerBg").classList.remove("open");
  document.getElementById("ecDrawer").classList.remove("open");
}

function closeFullpage() {
  document.getElementById("ecFullpage").classList.remove("open");
}

function closeDeleteConfirm() {
  document.getElementById("ecConfirmBg").classList.remove("open");
}

function renderSubpageHeader(titleText) {
  return `
    <div class="ec-fp-top-bar">
      <div class="ec-fp-3d-badge">${titleText}</div>
      <button type="button" class="ec-fp-back-btn" id="ecFpBack">← Back</button>
    </div>
  `;
}

function openFullpage(pageType) {
  closeDrawer();
  const page = document.getElementById("ecFullpage");
  const inner = document.getElementById("ecFullpageInner");

  if (!currentUser) {
    inner.innerHTML = `
      <div>
        ${renderSubpageHeader("Account")}
        <div class="ec-3d-box">
          <div class="ec-3d-v" style="font-size:14px;color:#475569;margin-bottom:14px;">Please sign in to access this section.</div>
          <button type="button" class="ec-submit-btn" id="ecFpSignInNow">Sign in</button>
        </div>
      </div>
      <div></div>
    `;
    page.classList.add("open");
    document.getElementById("ecFpBack").onclick = closeFullpage;
    document.getElementById("ecFpSignInNow").onclick = () => {
      closeFullpage();
      clearAlerts();
      showAuthScreen("ecSignInScreen");
      document.getElementById("ecGate").classList.add("active");
    };
    return;
  }

  if (pageType === "my-courses") {
    const courses = currentProfile && Array.isArray(currentProfile.myCourses) ? currentProfile.myCourses : [];
    inner.innerHTML = `
      <div>
        ${renderSubpageHeader("My Courses")}
        ${
          courses.length
            ? courses
                .map((c) => `<div class="ec-3d-box"><div class="ec-3d-v">🎓 ${c}</div></div>`)
                .join("")
            : `<div class="ec-3d-box"><div class="ec-3d-v" style="font-size:14px;color:#475569;">No enrolled courses yet.</div></div>`
        }
      </div>
      <div></div>
    `;
    page.classList.add("open");
    document.getElementById("ecFpBack").onclick = closeFullpage;
    return;
  }

  if (pageType === "profile") {
    const p = currentProfile || {};
    inner.innerHTML = `
      <div>
        ${renderSubpageHeader("My Profile")}

        <div class="ec-3d-box">
          <div class="ec-3d-k">Name</div>
          <div class="ec-3d-v">${p.name || currentUser.displayName || "-"}</div>
        </div>

        <div class="ec-3d-box">
          <div class="ec-3d-k">Email</div>
          <div class="ec-3d-v">${p.email || currentUser.email || "-"}</div>
        </div>

        <div class="ec-3d-box">
          <div class="ec-3d-k">Mobile Number</div>
          <div class="ec-3d-v">${p.mobile ? "+91 " + p.mobile : "-"}</div>
        </div>

        <div class="ec-3d-box">
          <div class="ec-3d-k">Password</div>
          <div class="ec-3d-v">••••••••</div>
        </div>

        <div class="ec-alert" id="ecProfileAlert"></div>
      </div>

      <div style="padding-top:16px;">
        <button type="button" class="ec-delete-btn" id="ecOpenDeleteConfirmBtn">Delete Account</button>
      </div>
    `;
    page.classList.add("open");
    document.getElementById("ecFpBack").onclick = closeFullpage;
    document.getElementById("ecOpenDeleteConfirmBtn").onclick = () => {
      document.getElementById("ecConfirmBg").classList.add("open");
    };
    return;
  }

  if (pageType === "change-password") {
    inner.innerHTML = `
      <div>
        ${renderSubpageHeader("Change Password")}

        <div class="ec-alert" id="ecPwdPageAlert"></div>

        <form id="ecPwdPageForm">
          <div class="ec-3d-box">
            <label class="ec-label" for="ecOldPwdInput">Old Password</label>
            <input type="password" id="ecOldPwdInput" class="ec-phone-input" placeholder="Enter old password" required>
          </div>

          <div class="ec-3d-box">
            <label class="ec-label" for="ecNewPwdInput">New Password</label>
            <input type="password" id="ecNewPwdInput" class="ec-phone-input" placeholder="Enter new password" minlength="6" required>
          </div>

          <div class="ec-3d-box">
            <label class="ec-label" for="ecConfirmPwdInput">Confirm Password</label>
            <input type="password" id="ecConfirmPwdInput" class="ec-phone-input" placeholder="Enter confirm password" minlength="6" required>
          </div>

          <button type="submit" class="ec-submit-btn" id="ecSavePwdPageBtn">Change Password</button>
        </form>
      </div>
      <div></div>
    `;
    page.classList.add("open");
    document.getElementById("ecFpBack").onclick = closeFullpage;

    document.getElementById("ecPwdPageForm").onsubmit = async (e) => {
      e.preventDefault();
      const oldPwd = document.getElementById("ecOldPwdInput").value;
      const newPwd = document.getElementById("ecNewPwdInput").value;
      const confPwd = document.getElementById("ecConfirmPwdInput").value;
      const alertEl = document.getElementById("ecPwdPageAlert");

      if (newPwd !== confPwd) {
        alertEl.className = "ec-alert err";
        alertEl.textContent = "New password and confirm password do not match.";
        return;
      }

      try {
        const cred = EmailAuthProvider.credential(currentUser.email, oldPwd);
        await reauthenticateWithCredential(currentUser, cred);
        await updatePassword(currentUser, newPwd);
        alertEl.className = "ec-alert ok";
        alertEl.textContent = "Password changed successfully.";
        document.getElementById("ecPwdPageForm").reset();
      } catch (err) {
        alertEl.className = "ec-alert err";
        alertEl.textContent = err.message || "Unable to change password.";
      }
    };
  }
}

window.ecOpenSubpage = openFullpage;

function bindEvents() {
  document.getElementById("ecContinueBtn").addEventListener("click", () => {
    clearAlerts();
    showAuthScreen("ecSignInScreen");
  });

  document.getElementById("ecGoSignUpBtn").addEventListener("click", () => {
    clearAlerts();
    showAuthScreen("ecSignUpScreen");
  });

  document.getElementById("ecGoSignInBtn").addEventListener("click", () => {
    clearAlerts();
    showAuthScreen("ecSignInScreen");
  });

  document.getElementById("ecChromeSignInBtn").addEventListener("click", () => {
    clearAlerts();
    showAuthScreen("ecSignInScreen");
    document.getElementById("ecGate").classList.add("active");
  });

  document.querySelectorAll(".ec-eye-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.getAttribute("data-target"));
      if (!target) return;
      if (target.type === "password") {
        target.type = "text";
        btn.textContent = "🙈";
      } else {
        target.type = "password";
        btn.textContent = "👁️";
      }
    });
  });

  document.getElementById("ecMenuBtn").addEventListener("click", openDrawer);
  document.getElementById("ecDrawerX").addEventListener("click", closeDrawer);
  document.getElementById("ecDrawerBg").addEventListener("click", closeDrawer);

  document.querySelectorAll(".ec-drawer-item").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const nav = btn.getAttribute("data-nav");
      if (nav === "home") {
        closeDrawer();
        closeFullpage();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (nav === "my-courses") {
        openFullpage("my-courses");
      } else if (nav === "profile") {
        openFullpage("profile");
      } else if (nav === "change-password") {
        openFullpage("change-password");
      } else if (nav === "logout") {
        closeDrawer();
        closeFullpage();
        setSessionCache(false, "");
        await signOut(auth);
        if (isStandalonePWA()) {
          showAuthScreen("ecSignInScreen");
          document.getElementById("ecGate").classList.add("active");
        }
      }
    });
  });

  document.getElementById("ecCancelDeleteBtn").addEventListener("click", closeDeleteConfirm);
  document.getElementById("ecConfirmBg").addEventListener("click", (e) => {
    if (e.target.id === "ecConfirmBg") closeDeleteConfirm();
  });

  document.getElementById("ecConfirmDeleteBtn").addEventListener("click", async () => {
    closeDeleteConfirm();
    const alertEl = document.getElementById("ecProfileAlert");
    if (!currentUser) return;

    const uid = currentUser.uid;
    try {
      await deleteUser(currentUser);
      try {
        await deleteDoc(doc(db, "students", uid));
      } catch (e) {}
      currentUser = null;
      currentProfile = null;
      setSessionCache(false, "");
      closeFullpage();
      syncUIWithAuthState();
      if (isStandalonePWA()) {
        showAuthScreen("ecSignInScreen");
        document.getElementById("ecGate").classList.add("active");
      }
    } catch (err) {
      if (err && err.code === "auth/requires-recent-login") {
        const enteredPwd = prompt("Security check: Please enter your current password to delete account.");
        if (enteredPwd) {
          try {
            const cred = EmailAuthProvider.credential(currentUser.email, enteredPwd);
            await reauthenticateWithCredential(currentUser, cred);
            await deleteUser(currentUser);
            try {
              await deleteDoc(doc(db, "students", uid));
            } catch (e) {}
            currentUser = null;
            currentProfile = null;
            setSessionCache(false, "");
            closeFullpage();
            syncUIWithAuthState();
            if (isStandalonePWA()) {
              showAuthScreen("ecSignInScreen");
              document.getElementById("ecGate").classList.add("active");
            }
            return;
          } catch (reErr) {
            if (alertEl) {
              alertEl.className = "ec-alert err";
              alertEl.textContent = reErr.message || "Re-authentication failed.";
            }
            return;
          }
        }
      }
      if (alertEl) {
        alertEl.className = "ec-alert err";
        alertEl.textContent = err.message || "Could not delete account.";
      }
    }
  });

  document.getElementById("ecSignInForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlerts();
    const email = document.getElementById("ecLoginEmail").value.trim();
    const password = document.getElementById("ecLoginPass").value;
    const remember = document.getElementById("ecRememberMe").checked;
    const btn = document.getElementById("ecSignInSubmit");

    btn.disabled = true;
    try {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setAlert("ecSignInAlert", "err", err.message || "Invalid email or password.");
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("ecForgotBtn").addEventListener("click", async () => {
    clearAlerts();
    const email = document.getElementById("ecLoginEmail").value.trim();
    if (!email) {
      setAlert("ecSignInAlert", "err", "Enter your email first, then click Forgot Password.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setAlert("ecSignInAlert", "ok", "Password reset link sent to your email.");
    } catch (err) {
      setAlert("ecSignInAlert", "err", err.message || "Unable to send reset link.");
    }
  });

  document.getElementById("ecSignUpForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlerts();
    const name = document.getElementById("ecRegName").value.trim();
    const email = document.getElementById("ecRegEmail").value.trim();
    const mobile = document.getElementById("ecRegMobile").value.trim();
    const pass = document.getElementById("ecRegPass").value;
    const confirm = document.getElementById("ecRegConfirm").value;
    const btn = document.getElementById("ecSignUpSubmit");

    if (pass !== confirm) {
      setAlert("ecSignUpAlert", "err", "Password and Confirm Password do not match.");
      return;
    }

    btn.disabled = true;
    try {
      await setPersistence(auth, browserLocalPersistence);
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(cred.user, { displayName: name });
      await setDoc(doc(db, "students", cred.user.uid), {
        uid: cred.user.uid,
        name,
        email,
        mobile,
        myCourses: [],
        createdAt: serverTimestamp()
      });
    } catch (err) {
      setAlert("ecSignUpAlert", "err", err.message || "Sign up failed.");
    } finally {
      btn.disabled = false;
    }
  });
}

injectStyles();
buildDOM();
bindEvents();
startSplashIfNeeded();

onAuthStateChanged(auth, async (user) => {
  authChecked = true;
  currentUser = user;
  if (user) {
    try {
      const snap = await getDoc(doc(db, "students", user.uid));
      currentProfile = snap.exists()
        ? snap.data()
        : { uid: user.uid, name: user.displayName || "", email: user.email || "", myCourses: [] };
    } catch (e) {
      currentProfile = { uid: user.uid, name: user.displayName || "", email: user.email || "", myCourses: [] };
    }
  } else {
    currentProfile = null;
  }
  syncUIWithAuthState();
});
