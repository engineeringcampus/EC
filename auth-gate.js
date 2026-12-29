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
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const LOGO_URL =
  "https://raw.githubusercontent.com/engineeringcampus/EC/69d52e936e1788ed24da5ce2e8287bbaea6f3027/icon-1254.png";
const WHATSAPP_URL =
  "https://whatsapp.com/channel/0029Vb7v3gu5q08cBnGgwW3Z";
const YOUTUBE_URL =
  "https://youtube.com/@engineeringcampus-biharpoly?si=KZWFF-xwI0ppm2bM";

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
let splashHandled = false;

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

function injectStyles() {
  if (document.getElementById("ecAuthGateStyles")) return;
  const style = document.createElement("style");
  style.id = "ecAuthGateStyles";
  style.textContent = `
    .ec-top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #ffffff;
      padding: 6px 6px 8px 6px;
      margin-bottom: 4px;
      min-height: 36px;
    }
    .ec-hello-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ec-hello-text {
      font-size: 16px;
      font-weight: 800;
      color: #0F294A;
      letter-spacing: 0.1px;
    }
    .ec-chrome-signin-btn {
      background: #0F294A;
      color: #FACC15;
      border: none;
      border-radius: 999px;
      padding: 5px 13px;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .ec-menu-btn {
      background: transparent;
      border: none;
      padding: 6px;
      cursor: pointer;
      display: inline-flex;
      flex-direction: column;
      align-items: flex-end;
      justify-content: center;
      gap: 4px;
      border-radius: 8px;
    }
    .ec-menu-btn:active { background: #f1f5f9; }
    .ec-menu-line {
      height: 2.6px;
      border-radius: 99px;
      background: #0F294A;
      display: block;
    }
    .ec-menu-line.l1 { width: 22px; }
    .ec-menu-line.l2 { width: 16px; }
    .ec-menu-line.l3 { width: 10px; }

    /* Drawer Menu */
    .ec-drawer-backdrop {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(15, 41, 74, 0.55);
      z-index: 99995;
      opacity: 0;
      transition: opacity 0.25s ease;
    }
    .ec-drawer-backdrop.open { display: block; opacity: 1; }
    .ec-drawer {
      position: fixed;
      top: 0;
      right: -290px;
      width: 276px;
      max-width: 82vw;
      height: 100%;
      background: #ffffff;
      z-index: 99996;
      box-shadow: -8px 0 24px rgba(15, 41, 74, 0.22);
      padding: 20px 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: right 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      overflow-y: auto;
    }
    .ec-drawer.open { right: 0; }
    .ec-drawer-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
      margin-bottom: 10px;
    }
    .ec-drawer-title { font-size: 15px; font-weight: 900; color: #0F294A; }
    .ec-drawer-close {
      background: #f1f5f9;
      border: none;
      border-radius: 8px;
      width: 28px;
      height: 28px;
      font-weight: 800;
      color: #0F294A;
      cursor: pointer;
    }
    .ec-drawer-item {
      width: 100%;
      background: transparent;
      border: none;
      padding: 11px 10px;
      text-align: left;
      font-size: 13.5px;
      font-weight: 800;
      color: #0F294A;
      border-radius: 10px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ec-drawer-item:hover { background: #eff6ff; }
    .ec-drawer-connect {
      border-top: 1px solid #e2e8f0;
      padding-top: 12px;
      margin-top: 8px;
    }
    .ec-connect-label {
      font-size: 12px;
      font-weight: 800;
      color: #475569;
      margin-bottom: 10px;
    }
    .ec-connect-icons {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .ec-social-link {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      color: #ffffff;
      font-weight: 900;
      font-size: 12px;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
    }
    .ec-social-wa { background: #22C55E; }
    .ec-social-yt { background: #EF4444; }

    /* Info / Profile / Change Password Modal */
    .ec-submodal-bg {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(15, 41, 74, 0.7);
      z-index: 99998;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .ec-submodal-bg.open { display: flex; }
    .ec-submodal-card {
      background: #ffffff;
      border-radius: 18px;
      width: 100%;
      max-width: 360px;
      padding: 20px 18px;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.28);
    }
    .ec-submodal-title {
      font-size: 17px;
      font-weight: 900;
      color: #0F294A;
      margin-bottom: 12px;
    }

    /* Splash Screen */
    .ec-splash {
      position: fixed;
      inset: 0;
      z-index: 100000;
      display: none;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(180deg, #E8F2FC 0%, #FFFFFF 52%, #DCEBFF 100%);
      overflow: hidden;
      opacity: 1;
      transform: translateY(0) scale(1);
      transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ec-splash.active { display: flex; }
    .ec-splash.exit-anim {
      opacity: 0;
      transform: translateY(-22px) scale(1.05);
      pointer-events: none;
    }
    .ec-sp-logo {
      width: 158px;
      height: 158px;
      object-fit: contain;
      animation: ecLogoFloat 2.2s ease-in-out infinite;
      filter: drop-shadow(0 10px 22px rgba(15, 41, 74, 0.22));
    }
    @keyframes ecLogoFloat {
      0%, 100% { transform: scale(1) translateY(0); }
      50% { transform: scale(1.05) translateY(-5px); }
    }
    .ec-sp-pill-top {
      display: inline-block;
      background: #ffffff;
      color: #0F294A;
      font-size: 14.5px;
      font-weight: 800;
      font-style: italic;
      padding: 4px 16px;
      border-radius: 18px 18px 0 0;
      border: 1.5px solid #FACC15;
      border-bottom: none;
      margin-bottom: -3px;
    }
    .ec-sp-pill-main {
      display: inline-block;
      background: linear-gradient(90deg, #0B4DA2, #1D4ED8);
      color: #ffffff;
      font-size: 18.5px;
      font-weight: 900;
      font-style: italic;
      padding: 8px 20px;
      border-radius: 999px;
      border-bottom: 3px solid #FACC15;
    }
    .ec-sp-feats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      width: 100%;
      max-width: 360px;
      margin-top: 14px;
      text-align: center;
    }
    .ec-sp-feat-ic {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      margin: 0 auto 5px auto;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-size: 19px;
    }
    .ec-sp-feat-lbl {
      font-size: 11px;
      font-weight: 800;
      color: #0F294A;
    }

    /* Auth Gate Container */
    .ec-gate {
      position: fixed;
      inset: 0;
      z-index: 99990;
      display: none;
      background: #ffffff;
      overflow-y: auto;
    }
    .ec-gate.active { display: block; }
    .ec-screen {
      min-height: 100vh;
      max-width: 440px;
      margin: 0 auto;
      background: #ffffff;
      display: none;
      flex-direction: column;
      justify-content: space-between;
    }
    .ec-screen.active { display: flex; }

    /* Welcome Top (~70% colorful curved area) */
    .ec-welcome-top {
      position: relative;
      min-height: 68vh;
      background: linear-gradient(145deg, #0F294A 0%, #0284C7 48%, #7C3AED 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 28px 20px 68px 20px;
      border-bottom-left-radius: 46% 52px;
      border-bottom-right-radius: 46% 52px;
      overflow: hidden;
    }
    .ec-welcome-top::before {
      content: "";
      position: absolute;
      width: 240px;
      height: 240px;
      border-radius: 50%;
      background: rgba(250, 204, 21, 0.22);
      top: -50px;
      right: -50px;
    }
    .ec-welcome-logo {
      position: relative;
      z-index: 2;
      width: 215px;
      max-width: 72vw;
      height: 215px;
      max-height: 72vw;
      object-fit: contain;
      filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.28));
    }
    .ec-welcome-bottom {
      flex: 1;
      padding: 14px 22px 24px 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .ec-welcome-h1 {
      font-size: 24px;
      font-weight: 900;
      color: #0F294A;
      margin: 0 0 8px 0;
      white-space: nowrap;
    }
    .ec-welcome-p {
      font-size: 13px;
      color: #475569;
      line-height: 1.55;
      margin: 0 0 18px 0;
    }
    .ec-continue-wrap {
      display: flex;
      justify-content: flex-end;
    }
    .ec-continue-btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: linear-gradient(135deg, #0F294A 0%, #1E40AF 100%);
      color: #ffffff;
      border: none;
      border-radius: 999px;
      padding: 11px 22px;
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(30, 64, 175, 0.28);
    }
    .ec-continue-arrow {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: #FACC15;
      color: #0F294A;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
    }

    /* Sign In Top (~42% colorful curved area, different gradient) */
    .ec-signin-top {
      position: relative;
      height: 36vh;
      min-height: 195px;
      background: linear-gradient(135deg, #1E1B4B 0%, #BE185D 55%, #F59E0B 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px 20px 44px 20px;
      border-bottom-left-radius: 50% 42px;
      border-bottom-right-radius: 50% 42px;
      flex-shrink: 0;
    }
    .ec-signin-logo {
      width: 122px;
      height: 122px;
      object-fit: contain;
      filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.28));
    }

    /* Sign Up Top (distinct colorful curved area) */
    .ec-signup-top {
      position: relative;
      height: 26vh;
      min-height: 145px;
      background: linear-gradient(135deg, #064E3B 0%, #0284C7 55%, #38BDF8 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px 20px 36px 20px;
      border-bottom-left-radius: 52% 38px;
      border-bottom-right-radius: 52% 38px;
      flex-shrink: 0;
    }
    .ec-signup-logo {
      width: 96px;
      height: 96px;
      object-fit: contain;
      filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.25));
    }

    .ec-form-shell {
      flex: 1;
      padding: 10px 22px 16px 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .ec-form-heading {
      font-size: 24px;
      font-weight: 900;
      color: #0F294A;
      margin: 0 0 12px 0;
      display: inline-block;
      border-bottom: 3px solid #FACC15;
      padding-bottom: 3px;
    }
    .ec-field { margin-bottom: 11px; }
    .ec-label {
      display: block;
      font-size: 12px;
      font-weight: 800;
      color: #0F294A;
      margin-bottom: 4px;
    }
    .ec-input-box {
      position: relative;
      display: flex;
      align-items: center;
    }
    .ec-input {
      width: 100%;
      padding: 10px 36px 10px 12px;
      border: 1.5px solid #CBD5E1;
      border-radius: 11px;
      font-size: 13.5px;
      color: #0F294A;
      background: #F8FAFC;
      outline: none;
    }
    .ec-input:focus {
      border-color: #1E40AF;
      background: #ffffff;
    }
    .ec-phone-row {
      display: flex;
      align-items: center;
      border: 1.5px solid #CBD5E1;
      border-radius: 11px;
      background: #F8FAFC;
      overflow: hidden;
    }
    .ec-phone-prefix {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 10px 10px;
      background: #E2E8F0;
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
      right: 10px;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 14px;
    }
    .ec-row-between {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      margin: 6px 0 14px 0;
    }
    .ec-remember {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 700;
      color: #334155;
      cursor: pointer;
    }
    .ec-link-btn {
      background: none;
      border: none;
      color: #1E40AF;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      padding: 0;
    }
    .ec-submit-btn {
      width: 100%;
      background: linear-gradient(135deg, #0F294A 0%, #1E40AF 100%);
      color: #ffffff;
      border: none;
      border-radius: 12px;
      padding: 12px;
      font-size: 14.5px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 6px 14px rgba(15, 41, 74, 0.2);
    }
    .ec-bottom-switch {
      text-align: center;
      font-size: 12.5px;
      color: #475569;
      font-weight: 600;
      padding-top: 12px;
      margin-top: auto;
    }
    .ec-bottom-switch button {
      background: none;
      border: none;
      color: #1E40AF;
      font-weight: 800;
      font-size: 12.5px;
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

  root.innerHTML = `
    <!-- Top White Bar (Above Blue Box) -->
    <div class="ec-top-bar" id="ecTopBar">
      <div class="ec-hello-wrap">
        <span class="ec-hello-text" id="ecHelloLabel"></span>
        <button type="button" class="ec-chrome-signin-btn" id="ecChromeSignInBtn" style="display:none;">Sign in</button>
      </div>
      <button type="button" class="ec-menu-btn" id="ecMenuBtn" aria-label="Menu">
        <span class="ec-menu-line l1"></span>
        <span class="ec-menu-line l2"></span>
        <span class="ec-menu-line l3"></span>
      </button>
    </div>

    <!-- Drawer Backdrop & Menu -->
    <div class="ec-drawer-backdrop" id="ecDrawerBackdrop"></div>
    <aside class="ec-drawer" id="ecDrawer">
      <div>
        <div class="ec-drawer-head">
          <span class="ec-drawer-title">Menu</span>
          <button type="button" class="ec-drawer-close" id="ecDrawerClose">✕</button>
        </div>
        <button type="button" class="ec-drawer-item" data-nav="home">🏠 <span>Home</span></button>
        <button type="button" class="ec-drawer-item" data-nav="my-courses">🎓 <span>My Courses</span></button>
        <button type="button" class="ec-drawer-item" data-nav="profile">👤 <span>My Profile</span></button>
        <button type="button" class="ec-drawer-item" data-nav="change-password">🔑 <span>Change Password</span></button>
        <button type="button" class="ec-drawer-item" data-nav="logout">🚪 <span>Logout</span></button>
      </div>

      <div class="ec-drawer-connect">
        <div class="ec-connect-label">Connect with us</div>
        <div class="ec-connect-icons">
          <a href="${WHATSAPP_URL}" target="_blank" rel="noopener noreferrer" class="ec-social-link ec-social-wa" aria-label="WhatsApp">WA</a>
          <a href="${YOUTUBE_URL}" target="_blank" rel="noopener noreferrer" class="ec-social-link ec-social-yt" aria-label="YouTube">YT</a>
        </div>
      </div>
    </aside>

    <!-- Submodal for My Courses / My Profile / Change Password -->
    <div class="ec-submodal-bg" id="ecSubmodalBg">
      <div class="ec-submodal-card" id="ecSubmodalCard"></div>
    </div>

    <!-- Splash Screen (Standalone PWA) -->
    <div class="ec-splash" id="ecSplash">
      <svg style="width:100%;height:78px;display:block;" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path fill="#082B66" d="M0,0 L1440,0 L1440,120 Q1080,190 720,115 T0,140 Z"></path>
        <path fill="#0EA5E9" d="M0,110 Q380,175 780,100 T1440,115 L1440,145 Q1060,200 680,130 T0,155 Z" opacity="0.9"></path>
        <path fill="#FACC15" d="M0,130 Q440,70 880,140 T1440,105 L1440,130 Q980,180 540,118 T0,150 Z"></path>
      </svg>

      <div style="padding:0 18px;text-align:center;max-width:400px;">
        <img src="${LOGO_URL}" alt="EC Logo" class="ec-sp-logo">
        <div style="margin-top:10px;">
          <span class="ec-sp-pill-top">Everything You Need for</span><br>
          <span class="ec-sp-pill-main">Your Polytechnic Journey.</span>
        </div>
        <div style="margin-top:10px;font-size:13px;font-weight:800;font-style:italic;color:#0F294A;">
          Learn, Prepare and Move Toward Success.
        </div>
        <div class="ec-sp-feats">
          <div>
            <div class="ec-sp-feat-ic" style="background:#2563EB;">📖</div>
            <div class="ec-sp-feat-lbl">Education</div>
          </div>
          <div>
            <div class="ec-sp-feat-ic" style="background:#16A34A;">📋</div>
            <div class="ec-sp-feat-lbl">Exams</div>
          </div>
          <div>
            <div class="ec-sp-feat-ic" style="background:#EA580C;">💼</div>
            <div class="ec-sp-feat-lbl">Career</div>
          </div>
        </div>
      </div>

      <div style="width:100%;background:#082B66;text-align:center;">
        <svg style="width:100%;height:44px;display:block;background:#DCEBFF;" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path fill="#FACC15" d="M0,45 Q360,5 760,60 T1440,35 L1440,120 L0,120 Z"></path>
          <path fill="#082B66" d="M0,75 Q480,30 960,82 T1440,60 L1440,120 L0,120 Z"></path>
        </svg>
        <div style="padding:4px 14px 14px 14px;">
          <span style="display:inline-block;background:#FACC15;color:#082B66;font-size:11.5px;font-weight:900;padding:5px 18px;border-radius:999px;">
            Your Complete Polytechnic Hub
          </span>
        </div>
      </div>
    </div>

    <!-- Auth Gate Screens (Welcome -> Sign In -> Sign Up) -->
    <div class="ec-gate" id="ecGate">
      <!-- 1. Welcome (~70% colorful curved top, only logo, no text under logo) -->
      <section class="ec-screen active" id="ecWelcomeScreen">
        <div class="ec-welcome-top">
          <img src="${LOGO_URL}" alt="EC Logo" class="ec-welcome-logo">
        </div>
        <div class="ec-welcome-bottom">
          <div>
            <h1 class="ec-welcome-h1">Welcome to Engineering Campus</h1>
            <p class="ec-welcome-p">
              Explore study resources, prepare for exams, access diploma attendance, stay updated with career opportunities and enjoy essential student services in one place.
            </p>
          </div>
          <div class="ec-continue-wrap">
            <button type="button" class="ec-continue-btn" id="ecContinueBtn">
              <span>Continue</span>
              <span class="ec-continue-arrow">→</span>
            </button>
          </div>
        </div>
      </section>

      <!-- 2. Sign In (~40% colorful curved top, different color, only logo, no text under logo) -->
      <section class="ec-screen" id="ecSignInScreen">
        <div class="ec-signin-top">
          <img src="${LOGO_URL}" alt="EC Logo" class="ec-signin-logo">
        </div>
        <div class="ec-form-shell">
          <div>
            <h2 class="ec-form-heading">Sign in</h2>
            <div class="ec-alert" id="ecSignInAlert"></div>

            <form id="ecSignInForm">
              <div class="ec-field">
                <label class="ec-label" for="ecLoginEmail">Email</label>
                <div class="ec-input-box">
                  <input type="email" id="ecLoginEmail" class="ec-input" placeholder="Enter your email" required>
                </div>
              </div>

              <div class="ec-field">
                <label class="ec-label" for="ecLoginPass">Password</label>
                <div class="ec-input-box">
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

              <button type="submit" class="ec-submit-btn" id="ecSignInSubmit">Sign in</button>
            </form>
          </div>

          <div class="ec-bottom-switch">
            Don't have an account? <button type="button" id="ecGoSignUpBtn">Sign up</button>
          </div>
        </div>
      </section>

      <!-- 3. Sign Up (distinct colorful curved top, only logo, no text under logo) -->
      <section class="ec-screen" id="ecSignUpScreen">
        <div class="ec-signup-top">
          <img src="${LOGO_URL}" alt="EC Logo" class="ec-signup-logo">
        </div>
        <div class="ec-form-shell">
          <div>
            <h2 class="ec-form-heading">Sign up</h2>
            <div class="ec-alert" id="ecSignUpAlert"></div>

            <form id="ecSignUpForm">
              <div class="ec-field">
                <label class="ec-label" for="ecRegName">Name</label>
                <div class="ec-input-box">
                  <input type="text" id="ecRegName" class="ec-input" placeholder="Enter your full name" required>
                </div>
              </div>

              <div class="ec-field">
                <label class="ec-label" for="ecRegEmail">Email</label>
                <div class="ec-input-box">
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
                  <input type="password" id="ecRegPass" class="ec-input" placeholder="Enter your password" minlength="6" required>
                  <button type="button" class="ec-eye-btn" data-target="ecRegPass">👁️</button>
                </div>
              </div>

              <div class="ec-field">
                <label class="ec-label" for="ecRegConfirm">Confirm Password</label>
                <div class="ec-input-box">
                  <input type="password" id="ecRegConfirm" class="ec-input" placeholder="Enter confirm password" minlength="6" required>
                  <button type="button" class="ec-eye-btn" data-target="ecRegConfirm">👁️</button>
                </div>
              </div>

              <button type="submit" class="ec-submit-btn" id="ecSignUpSubmit">Sign up</button>
            </form>
          </div>

          <div class="ec-bottom-switch">
            Already have an account? <button type="button" id="ecGoSignInBtn">Sign in</button>
          </div>
        </div>
      </section>
    </div>
  `;

  // Place top bar right above existing .app-header if present
  const appHeader = document.querySelector(".app-header");
  const topBar = root.querySelector("#ecTopBar");
  if (appHeader && appHeader.parentNode) {
    appHeader.parentNode.insertBefore(topBar, appHeader);
  }
  document.body.appendChild(root);
}

function addMyCoursesToBottomNav() {
  const nav = document.querySelector(".box-nav");
  if (!nav || document.getElementById("ecNavMyCourses")) return;

  const item = document.createElement("div");
  item.className = "box-nav-item";
  item.id = "ecNavMyCourses";
  item.innerHTML = `
    <div class="box-nav-svg">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <rect x="1" y="1" width="22" height="22" rx="7" fill="#0EA5E9"/>
        <path d="M5 9.5L12 6L19 9.5L12 13L5 9.5Z" fill="#FFFFFF"/>
        <path d="M8 11.8V15.5C8 16.8 9.8 18 12 18C14.2 18 16 16.8 16 15.5V11.8L12 13.8L8 11.8Z" fill="#FACC15"/>
      </svg>
    </div>
    <span>My Courses</span>
  `;
  item.addEventListener("click", () => openSubmodal("my-courses"));
  nav.appendChild(item);
}

function showScreen(screenId) {
  ["ecWelcomeScreen", "ecSignInScreen", "ecSignUpScreen"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("active", id === screenId);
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

function hideSplashSmoothly(afterHide) {
  const splash = document.getElementById("ecSplash");
  if (!splash || !splash.classList.contains("active")) {
    if (afterHide) afterHide();
    return;
  }
  splash.classList.add("exit-anim");
  setTimeout(() => {
    splash.classList.remove("active", "exit-anim");
    if (afterHide) afterHide();
  }, 560);
}

function applyGateState(user) {
  const splash = document.getElementById("ecSplash");
  const gate = document.getElementById("ecGate");
  const helloEl = document.getElementById("ecHelloLabel");
  const chromeBtn = document.getElementById("ecChromeSignInBtn");

  if (user) {
    const name = (currentProfile && currentProfile.name) || user.displayName || "";
    const firstName = getFirstName(name, user.email);
    helloEl.textContent = "Hello, " + firstName;
    chromeBtn.style.display = "none";
    gate.classList.remove("active");
    if (splash.classList.contains("active")) {
      hideSplashSmoothly();
    }
    return;
  }

  helloEl.textContent = "";
  chromeBtn.style.display = isStandalonePWA() ? "none" : "inline-block";

  if (!isStandalonePWA()) {
    splash.classList.remove("active");
    return;
  }

  if (!splashHandled) {
    splashHandled = true;
    splash.classList.remove("exit-anim");
    splash.classList.add("active");
    setTimeout(() => {
      hideSplashSmoothly(() => {
        if (!auth.currentUser) {
          showScreen("ecWelcomeScreen");
          gate.classList.add("active");
        }
      });
    }, 2000);
  } else {
    showScreen("ecWelcomeScreen");
    gate.classList.add("active");
  }
}

function openDrawer() {
  document.getElementById("ecDrawerBackdrop").classList.add("open");
  document.getElementById("ecDrawer").classList.add("open");
}

function closeDrawer() {
  document.getElementById("ecDrawerBackdrop").classList.remove("open");
  document.getElementById("ecDrawer").classList.remove("open");
}

function closeSubmodal() {
  document.getElementById("ecSubmodalBg").classList.remove("open");
}

function openSubmodal(type) {
  closeDrawer();
  const bg = document.getElementById("ecSubmodalBg");
  const card = document.getElementById("ecSubmodalCard");

  if (!currentUser) {
    card.innerHTML = `
      <div class="ec-submodal-title">Sign in Required</div>
      <p style="font-size:13px;color:#475569;margin-bottom:14px;">Please sign in to view your profile, courses, or account settings.</p>
      <button type="button" class="ec-submit-btn" id="ecModalSignInNow">Sign in</button>
      <button type="button" class="ec-link-btn" style="display:block;margin:10px auto 0;" id="ecModalCancel">Close</button>
    `;
    bg.classList.add("open");
    document.getElementById("ecModalSignInNow").onclick = () => {
      closeSubmodal();
      clearAlerts();
      showScreen("ecSignInScreen");
      document.getElementById("ecGate").classList.add("active");
    };
    document.getElementById("ecModalCancel").onclick = closeSubmodal;
    return;
  }

  if (type === "my-courses") {
    const courses = (currentProfile && Array.isArray(currentProfile.myCourses)) ? currentProfile.myCourses : [];
    card.innerHTML = `
      <div class="ec-submodal-title">My Courses</div>
      ${
        courses.length
          ? `<ul style="padding-left:18px;font-size:13px;color:#0F294A;margin-bottom:14px;">${courses.map((c) => `<li style="margin-bottom:6px;font-weight:700;">${c}</li>`).join("")}</ul>`
          : `<p style="font-size:13px;color:#475569;margin-bottom:14px;">You have not enrolled in any course yet.</p>`
      }
      <button type="button" class="ec-submit-btn" id="ecModalCloseBtn">Close</button>
    `;
    bg.classList.add("open");
    document.getElementById("ecModalCloseBtn").onclick = closeSubmodal;
    return;
  }

  if (type === "profile") {
    const p = currentProfile || {};
    card.innerHTML = `
      <div class="ec-submodal-title">My Profile</div>
      <div style="font-size:13px;color:#0F294A;line-height:1.8;margin-bottom:14px;">
        <div><strong>Name:</strong> ${p.name || currentUser.displayName || "Student"}</div>
        <div><strong>Email:</strong> ${p.email || currentUser.email || "-"}</div>
        <div><strong>Mobile:</strong> ${p.mobile ? "+91 " + p.mobile : "-"}</div>
      </div>
      <button type="button" class="ec-submit-btn" id="ecModalCloseBtn">Close</button>
    `;
    bg.classList.add("open");
    document.getElementById("ecModalCloseBtn").onclick = closeSubmodal;
    return;
  }

  if (type === "change-password") {
    card.innerHTML = `
      <div class="ec-submodal-title">Change Password</div>
      <div class="ec-alert" id="ecPwdModalAlert"></div>
      <form id="ecChangePwdForm">
        <div class="ec-field">
          <label class="ec-label" for="ecCurrentPwd">Current Password</label>
          <input type="password" id="ecCurrentPwd" class="ec-input" placeholder="Enter current password" required>
        </div>
        <div class="ec-field">
          <label class="ec-label" for="ecNewPwd">New Password</label>
          <input type="password" id="ecNewPwd" class="ec-input" placeholder="Enter new password" minlength="6" required>
        </div>
        <button type="submit" class="ec-submit-btn" id="ecSavePwdBtn">Update Password</button>
        <button type="button" class="ec-link-btn" style="display:block;margin:10px auto 0;" id="ecModalCancel">Cancel</button>
      </form>
    `;
    bg.classList.add("open");
    document.getElementById("ecModalCancel").onclick = closeSubmodal;
    document.getElementById("ecChangePwdForm").onsubmit = async (e) => {
      e.preventDefault();
      const curPwd = document.getElementById("ecCurrentPwd").value;
      const newPwd = document.getElementById("ecNewPwd").value;
      const alertEl = document.getElementById("ecPwdModalAlert");
      try {
        const cred = EmailAuthProvider.credential(currentUser.email, curPwd);
        await reauthenticateWithCredential(currentUser, cred);
        await updatePassword(currentUser, newPwd);
        alertEl.className = "ec-alert ok";
        alertEl.textContent = "Password updated successfully.";
        setTimeout(closeSubmodal, 1000);
      } catch (err) {
        alertEl.className = "ec-alert err";
        alertEl.textContent = err.message || "Could not update password.";
      }
    };
  }
}

function bindEvents() {
  document.getElementById("ecContinueBtn").addEventListener("click", () => {
    clearAlerts();
    showScreen("ecSignInScreen");
  });

  document.getElementById("ecGoSignUpBtn").addEventListener("click", () => {
    clearAlerts();
    showScreen("ecSignUpScreen");
  });

  document.getElementById("ecGoSignInBtn").addEventListener("click", () => {
    clearAlerts();
    showScreen("ecSignInScreen");
  });

  document.getElementById("ecChromeSignInBtn").addEventListener("click", () => {
    clearAlerts();
    showScreen("ecSignInScreen");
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
  document.getElementById("ecDrawerClose").addEventListener("click", closeDrawer);
  document.getElementById("ecDrawerBackdrop").addEventListener("click", closeDrawer);

  document.getElementById("ecSubmodalBg").addEventListener("click", (e) => {
    if (e.target.id === "ecSubmodalBg") closeSubmodal();
  });

  document.querySelectorAll(".ec-drawer-item").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const action = btn.getAttribute("data-nav");
      if (action === "home") {
        closeDrawer();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "my-courses") {
        openSubmodal("my-courses");
      } else if (action === "profile") {
        openSubmodal("profile");
      } else if (action === "change-password") {
        openSubmodal("change-password");
      } else if (action === "logout") {
        closeDrawer();
        await signOut(auth);
        if (isStandalonePWA()) {
          showScreen("ecSignInScreen");
          document.getElementById("ecGate").classList.add("active");
        }
      }
    });
  });

  document.getElementById("ecSignInForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlerts();
    const email = document.getElementById("ecLoginEmail").value.trim();
    const password = document.getElementById("ecLoginPass").value;
    const remember = document.getElementById("ecRememberMe").checked;
    const btn = document.getElementById("ecSignInSubmit");

    btn.disabled = true;
    btn.textContent = "Signing in...";
    try {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setAlert("ecSignInAlert", "err", err.message || "Invalid email or password.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Sign in";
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
    btn.textContent = "Registering...";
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
      btn.textContent = "Sign up";
    }
  });
}

injectStyles();
buildDOM();
addMyCoursesToBottomNav();
bindEvents();

onAuthStateChanged(auth, async (user) => {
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
  applyGateState(user);
});
