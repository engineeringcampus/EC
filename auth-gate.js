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
import { AppRouter } from "./router.js";
import { LOGO_ASSET_PATH } from "./components.js";

const WHATSAPP_URL =
  "https://whatsapp.com/channel/0029Vb7v3gu5q08cBnGgwW3Z";
const YOUTUBE_URL =
  "https://youtube.com/@engineeringcampus-biharpoly?si=KZWFF-xwI0ppm2bM";
const SESSION_FLAG_KEY = "ec_auth_session_active";
const CACHED_NAME_KEY = "ec_cached_first_name";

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

let router = null;
let currentUser = null;
let currentProfile = null;
let splashRunning = false;
let splashCompleted = false;
let authStateReady = false;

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

function unhideMainApp() {
  document.documentElement.classList.remove("ec-pwa-booting");
}

function createGateContainer() {
  if (document.getElementById("ecGateOverlay")) return;
  const overlay = document.createElement("div");
  overlay.id = "ecGateOverlay";
  overlay.style.cssText =
    "display:none;position:fixed;inset:0;z-index:99995;background:#ffffff;overflow-y:auto;";
  overlay.innerHTML = `<div id="ecGateMount" class="ec-gate-viewport"></div>`;
  document.body.appendChild(overlay);
}

function ensureRouter(initialScreen = "splash", skipSplash = false) {
  createGateContainer();
  const overlay = document.getElementById("ecGateOverlay");
  const mount = document.getElementById("ecGateMount");
  overlay.style.display = "block";

  if (!router) {
    router = new AppRouter(mount, {
      splashDurationMs: 5200,
      onSplashComplete: () => {
        splashRunning = false;
        splashCompleted = true;
        if (currentUser) {
          closeGate();
        } else if (isStandalonePWA()) {
          router.navigate("welcome");
        }
      },
      onSignIn: async ({ email, password, rememberMe, feedback }) => {
        try {
          await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
          await signInWithEmailAndPassword(auth, email, password);
          feedback.className = "auth-feedback success";
          feedback.textContent = "Signed in successfully.";
          return true;
        } catch (err) {
          feedback.className = "auth-feedback error";
          feedback.textContent = err.message || "Invalid email or password.";
          return false;
        }
      },
      onSignUp: async ({ name, email, mobile, password, feedback }) => {
        try {
          await setPersistence(auth, browserLocalPersistence);
          const cred = await createUserWithEmailAndPassword(auth, email, password);
          await updateProfile(cred.user, { displayName: name });
          await setDoc(doc(db, "students", cred.user.uid), {
            uid: cred.user.uid,
            name,
            email,
            mobile,
            myCourses: [],
            createdAt: serverTimestamp()
          });
          feedback.className = "auth-feedback success";
          feedback.textContent = "Account created successfully.";
          return true;
        } catch (err) {
          feedback.className = "auth-feedback error";
          feedback.textContent = err.message || "Sign up failed.";
          return false;
        }
      },
      onForgotPassword: async (email, feedback) => {
        if (!email) {
          feedback.className = "auth-feedback error";
          feedback.textContent = "Enter your email address first to recover your password.";
          return;
        }
        try {
          await sendPasswordResetEmail(auth, email);
          feedback.className = "auth-feedback success";
          feedback.textContent = `Password recovery instructions sent to ${email}.`;
        } catch (err) {
          feedback.className = "auth-feedback error";
          feedback.textContent = err.message || "Unable to send password reset email.";
        }
      },
      onComplete: () => {
        closeGate();
      }
    });

    if (!skipSplash) {
      splashRunning = true;
      router.start({ skipSplash: false, initialScreen: "splash" });
    } else {
      splashCompleted = true;
      router.start({ skipSplash: true, initialScreen });
    }
  } else {
    router.navigate(initialScreen);
  }
}

function closeGate() {
  if (splashRunning) return;
  const overlay = document.getElementById("ecGateOverlay");
  if (overlay) overlay.style.display = "none";
  unhideMainApp();
}

function buildTopStripAndMenu() {
  if (document.getElementById("ecTopStrip")) return;
  const cached = getCachedSession();

  const strip = document.createElement("div");
  strip.id = "ecTopStrip";
  strip.className = "ec-top-strip";
  strip.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;">
      <span class="ec-hello-label" id="ecHelloLabel">${cached.active ? "Hello, " + cached.firstName : ""}</span>
      <button type="button" class="ec-chrome-signin" id="ecChromeSignInBtn" style="display:none;">Sign in</button>
    </div>
    <button type="button" class="ec-menu-trigger" id="ecMenuTriggerBtn" aria-label="Open menu">
      <span></span><span></span><span></span>
    </button>
  `;

  const backdrop = document.createElement("div");
  backdrop.id = "ecMenuBackdrop";
  backdrop.className = "ec-menu-backdrop";

  const panel = document.createElement("aside");
  panel.id = "ecMenuPanel";
  panel.className = "ec-menu-panel";
  panel.innerHTML = `
    <div>
      <div style="position:relative;display:flex;align-items:center;justify-content:center;padding-bottom:14px;margin-bottom:12px;border-bottom:1.5px solid #e2e8f0;">
        <img src="${LOGO_ASSET_PATH}" alt="Logo" style="width:108px;height:108px;object-fit:contain;border-radius:50%;">
        <button type="button" id="ecMenuCloseBtn" style="position:absolute;top:0;right:0;background:#eff6ff;border:none;border-radius:10px;width:34px;height:34px;font-size:16px;font-weight:900;color:#0F294A;cursor:pointer;">✕</button>
      </div>

      <button type="button" class="ec-menu-btn-row" data-act="home">🏠 <span>Home</span></button>
      <button type="button" class="ec-menu-btn-row" data-act="courses">🎓 <span>My Courses</span></button>
      <button type="button" class="ec-menu-btn-row" data-act="profile">👤 <span>My Profile</span></button>
      <button type="button" class="ec-menu-btn-row" data-act="password">🔒 <span>Change Password</span></button>

      <button type="button" data-act="logout" style="width:100%;margin-top:12px;background:linear-gradient(90deg,#DC2626,#EF4444);color:#FFFFFF;border:none;border-radius:14px;padding:13px 16px;font-size:18px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 6px 14px rgba(220,38,38,0.28);">
        <span>↪|</span>
        <span>Logout</span>
      </button>
    </div>

    <div style="border-top:1.5px solid #cbd5e1;padding-top:14px;margin-top:12px;text-align:center;">
      <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:14px;">
        <span style="height:2px;flex:1;background:#0F294A;"></span>
        <span style="background:#082B66;color:#FFFFFF;font-size:14px;font-weight:900;padding:6px 16px;border-radius:999px;">Connect with us</span>
        <span style="height:2px;flex:1;background:#0F294A;"></span>
      </div>
      <div style="display:flex;align-items:center;justify-content:center;gap:20px;">
        <a href="${WHATSAPP_URL}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" style="width:50px;height:50px;border-radius:50%;background:#25D366;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 5px 12px rgba(37,211,102,0.3);">
          <svg width="25" height="25" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.3c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.2-1.8-.1-.4-.1-1-.3-1.8-.7-3.2-1.4-5.2-4.6-5.4-4.8-.2-.2-1.3-1.7-1.3-3.2 0-1.5.8-2.3 1.1-2.6.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.5.3.6.9 2.2 1 2.4.1.2.1.3 0 .5-.1.2-.2.3-.3.5-.2.2-.4.4-.5.5-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.8.8 2.1 1 .3.1.5.2.6.4.1.2.1.9-.1 1.5z"/></svg>
        </a>
        <a href="${YOUTUBE_URL}" target="_blank" rel="noopener noreferrer" aria-label="YouTube" style="width:50px;height:50px;border-radius:50%;background:#FF0000;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 5px 12px rgba(255,0,0,0.3);">
          <svg width="25" height="25" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M21.6 7.2a3 3 0 0 0-2.1-2.1C17.6 4.6 12 4.6 12 4.6s-5.6 0-7.5.5A3 3 0 0 0 2.4 7.2 31.3 31.3 0 0 0 2 12a31.3 31.3 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 7.5.5 7.5.5s5.6 0 7.5-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 22 12a31.3 31.3 0 0 0-.4-4.8zM10 15.2V8.8l5.8 3.2-5.8 3.2z"/></svg>
        </a>
      </div>
    </div>
  `;

  const subpage = document.createElement("div");
  subpage.id = "ecSubpageOverlay";
  subpage.className = "ec-subpage-overlay";
  subpage.innerHTML = `<div id="ecSubpageWrap" class="ec-subpage-wrap"></div>`;

  const appHeader = document.querySelector(".app-header");
  if (appHeader && appHeader.parentNode) {
    appHeader.parentNode.insertBefore(strip, appHeader);
  } else {
    document.body.prepend(strip);
  }
  document.body.appendChild(backdrop);
  document.body.appendChild(panel);
  document.body.appendChild(subpage);

  const openMenu = () => {
    backdrop.classList.add("open");
    panel.classList.add("open");
  };
  const closeMenu = () => {
    backdrop.classList.remove("open");
    panel.classList.remove("open");
  };

  document.getElementById("ecMenuTriggerBtn").addEventListener("click", openMenu);
  document.getElementById("ecMenuCloseBtn").addEventListener("click", closeMenu);
  backdrop.addEventListener("click", closeMenu);

  document.getElementById("ecChromeSignInBtn").addEventListener("click", () => {
    ensureRouter("signin", true);
  });

  panel.querySelectorAll("[data-act]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const act = btn.getAttribute("data-act");
      closeMenu();
      if (act === "home") {
        subpage.classList.remove("open");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (act === "courses") {
        openSubpage("courses");
      } else if (act === "profile") {
        openSubpage("profile");
      } else if (act === "password") {
        openSubpage("password");
      } else if (act === "logout") {
        subpage.classList.remove("open");
        setSessionCache(false, "");
        await signOut(auth);
        if (isStandalonePWA()) {
          splashCompleted = true;
          ensureRouter("signin", true);
        }
      }
    });
  });
}

function closeSubpage() {
  const subpage = document.getElementById("ecSubpageOverlay");
  if (subpage) subpage.classList.remove("open");
}

function subpageHeaderHtml(title) {
  return `
    <div class="ec-3d-blue-bar">
      <div class="ec-3d-bar-title">${title}</div>
      <button type="button" class="ec-right-home-btn" id="ecSubpageRightBtn">Home</button>
    </div>
  `;
}

function openSubpage(type) {
  const subpage = document.getElementById("ecSubpageOverlay");
  const wrap = document.getElementById("ecSubpageWrap");
  if (!subpage || !wrap) return;

  if (!currentUser) {
    wrap.innerHTML = `
      ${subpageHeaderHtml("Account")}
      <div class="ec-plain-row">
        <div class="ec-plain-v" style="font-weight:600;color:#475569;margin-bottom:12px;">Please sign in to view this page.</div>
        <button type="button" class="ec-btn-primary" id="ecSubSignInBtn">
          <span>Sign in</span>
          <span class="ec-btn-arrow-circle">&#8594;</span>
        </button>
      </div>
    `;
    subpage.classList.add("open");
    document.getElementById("ecSubpageRightBtn").onclick = closeSubpage;
    document.getElementById("ecSubSignInBtn").onclick = () => {
      closeSubpage();
      ensureRouter("signin", true);
    };
    return;
  }

  if (type === "courses") {
    const list = currentProfile && Array.isArray(currentProfile.myCourses) ? currentProfile.myCourses : [];
    wrap.innerHTML = `
      ${subpageHeaderHtml("My Courses")}
      ${
        list.length
          ? list.map((c) => `<div class="ec-plain-row"><div class="ec-plain-v">${c}</div></div>`).join("")
          : `<div class="ec-plain-row"><div class="ec-plain-v" style="font-weight:600;color:#475569;">No courses enrolled yet.</div></div>`
      }
    `;
    subpage.classList.add("open");
    document.getElementById("ecSubpageRightBtn").onclick = closeSubpage;
    return;
  }

  if (type === "profile") {
    const p = currentProfile || {};
    wrap.innerHTML = `
      ${subpageHeaderHtml("My Profile")}
      <div class="ec-plain-row">
        <div class="ec-plain-k">Name</div>
        <div class="ec-plain-v">${p.name || currentUser.displayName || "-"}</div>
      </div>
      <div class="ec-plain-row">
        <div class="ec-plain-k">Email</div>
        <div class="ec-plain-v">${p.email || currentUser.email || "-"}</div>
      </div>
      <div class="ec-plain-row">
        <div class="ec-plain-k">Mobile Number</div>
        <div class="ec-plain-v">${p.mobile ? "+91 " + p.mobile : "-"}</div>
      </div>
      <div class="ec-plain-row">
        <div class="ec-plain-k">Password</div>
        <div class="ec-plain-v">••••••••</div>
      </div>
      <div id="ecDeleteStatus" class="auth-feedback"></div>
      <div style="margin-top:20px;">
        <button type="button" id="ecDeleteAccountTrigger" style="width:100%;background:#DC2626;color:#FFFFFF;border:none;border-radius:12px;padding:12px;font-size:15px;font-weight:800;cursor:pointer;">Delete Account</button>
      </div>
    `;
    subpage.classList.add("open");
    document.getElementById("ecSubpageRightBtn").onclick = closeSubpage;

    document.getElementById("ecDeleteAccountTrigger").onclick = async () => {
      const statusEl = document.getElementById("ecDeleteStatus");
      const ok = confirm("Are you sure you want to delete your account?");
      if (!ok) return;

      const uid = currentUser.uid;
      try {
        await deleteUser(currentUser);
        try { await deleteDoc(doc(db, "students", uid)); } catch (e) {}
        currentUser = null;
        currentProfile = null;
        setSessionCache(false, "");
        closeSubpage();
        updateHeaderUI(null, null);
        if (isStandalonePWA()) {
          splashCompleted = true;
          ensureRouter("signin", true);
        }
      } catch (err) {
        if (err && err.code === "auth/requires-recent-login") {
          const pwd = prompt("Enter your current password to confirm account deletion:");
          if (pwd) {
            try {
              const cred = EmailAuthProvider.credential(currentUser.email, pwd);
              await reauthenticateWithCredential(currentUser, cred);
              await deleteUser(currentUser);
              try { await deleteDoc(doc(db, "students", uid)); } catch (e) {}
              currentUser = null;
              currentProfile = null;
              setSessionCache(false, "");
              closeSubpage();
              updateHeaderUI(null, null);
              if (isStandalonePWA()) {
                splashCompleted = true;
                ensureRouter("signin", true);
              }
              return;
            } catch (reErr) {
              statusEl.className = "auth-feedback error";
              statusEl.textContent = reErr.message || "Re-authentication failed.";
              return;
            }
          }
        }
        statusEl.className = "auth-feedback error";
        statusEl.textContent = err.message || "Could not delete account.";
      }
    };
    return;
  }

  if (type === "password") {
    wrap.innerHTML = `
      ${subpageHeaderHtml("Change Password")}
      <div id="ecPwdStatus" class="auth-feedback"></div>
      <form id="ecPwdForm">
        <div class="ec-field-group">
          <label class="ec-field-label" for="ecOldPass">Old Password</label>
          <div class="ec-input-shell">
            <input type="password" id="ecOldPass" class="ec-input-control" placeholder="Enter old password" required>
          </div>
        </div>
        <div class="ec-field-group">
          <label class="ec-field-label" for="ecNewPass">New Password</label>
          <div class="ec-input-shell">
            <input type="password" id="ecNewPass" class="ec-input-control" placeholder="Enter new password" minlength="6" required>
          </div>
        </div>
        <div class="ec-field-group">
          <label class="ec-field-label" for="ecConfirmPass">Confirm Password</label>
          <div class="ec-input-shell">
            <input type="password" id="ecConfirmPass" class="ec-input-control" placeholder="Enter confirm password" minlength="6" required>
          </div>
        </div>
        ${createPrimaryButton({ label: "Change Password", id: "ecPwdSubmitBtn", type: "submit" })}
      </form>
    `;
    subpage.classList.add("open");
    document.getElementById("ecSubpageRightBtn").onclick = closeSubpage;

    document.getElementById("ecPwdForm").onsubmit = async (e) => {
      e.preventDefault();
      const oldP = document.getElementById("ecOldPass").value;
      const newP = document.getElementById("ecNewPass").value;
      const confP = document.getElementById("ecConfirmPass").value;
      const statusEl = document.getElementById("ecPwdStatus");

      if (newP !== confP) {
        statusEl.className = "auth-feedback error";
        statusEl.textContent = "New password and confirm password do not match.";
        return;
      }

      try {
        const cred = EmailAuthProvider.credential(currentUser.email, oldP);
        await reauthenticateWithCredential(currentUser, cred);
        await updatePassword(currentUser, newP);
        statusEl.className = "auth-feedback success";
        statusEl.textContent = "Password changed successfully.";
        document.getElementById("ecPwdForm").reset();
      } catch (err) {
        statusEl.className = "auth-feedback error";
        statusEl.textContent = err.message || "Could not change password.";
      }
    };
  }
}

window.ecOpenSubpage = openSubpage;

function updateHeaderUI(user, profile) {
  const helloEl = document.getElementById("ecHelloLabel");
  const chromeBtn = document.getElementById("ecChromeSignInBtn");

  if (user) {
    const name = (profile && profile.name) || user.displayName || "";
    const firstName = getFirstName(name, user.email);
    setSessionCache(true, firstName);
    if (helloEl) helloEl.textContent = `Hello, ${firstName}`;
    if (chromeBtn) chromeBtn.style.display = "none";
  } else {
    setSessionCache(false, "");
    if (helloEl) helloEl.textContent = "";
    if (chromeBtn) chromeBtn.style.display = isStandalonePWA() ? "none" : "inline-block";
  }
}

buildTopStripAndMenu();

if (isStandalonePWA()) {
  ensureRouter("splash", false);
} else {
  unhideMainApp();
}

onAuthStateChanged(auth, async (user) => {
  authStateReady = true;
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
    updateHeaderUI(user, currentProfile);
    if (!splashRunning) {
      closeGate();
    }
  } else {
    currentProfile = null;
    updateHeaderUI(null, null);
    if (!isStandalonePWA()) {
      unhideMainApp();
      return;
    }
    if (splashCompleted && authStateReady) {
      ensureRouter("welcome", true);
    }
  }
});
