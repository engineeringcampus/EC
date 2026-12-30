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
import { LOGO_ASSET_PATH, createPrimaryButton } from "./components.js";
import { isAdminUser, renderAdminPanel } from "./admin-panel.js";

const WHATSAPP_URL =
  "https://whatsapp.com/channel/0029Vb7v3gu5q08cBnGgwW3Z";
const YOUTUBE_URL =
  "https://youtube.com/@engineeringcampus-biharpoly?si=KZWFF-xwI0ppm2bM";
const SESSION_FLAG_KEY = "ec_auth_session_active";
const CACHED_NAME_KEY = "ec_cached_first_name";

const KNOWN_COURSE_META = {
  "Civil Engg. - 1st Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/Picsart_26-12-19_11-31-20-138.png", link: "./civil-1st-sem.html", icon: "📐", sem: "1st Sem" },
  "Civil Engg. - 2nd Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000a2a8820a97d1939b9a612573.png", link: "./civil-2nd-sem.html", icon: "🧱", sem: "2nd Sem" },
  "Civil Engg. - 3rd Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_000000003e6c820a991265c815acefe8.png", link: "./civil-3rd-sem.html", icon: "🧭", sem: "3rd Sem" },
  "Civil Engg. - 4th Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000f2908210849f566c661c01c3.png", link: "./civil-4th-sem.html", icon: "🌉", sem: "4th Sem" },
  "Civil Engg. - 5th Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000ab44820a87638034f4cdc4c4.png", link: "./civil-5th-sem.html", icon: "🏗️", sem: "5th Sem" },
  "Civil Engg. - 6th Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000a1e88210b4f4c49be1c996c2.png", link: "./civil-6th-sem.html", icon: "🏛️", sem: "6th Sem" },
  "Electrical Engg. - 1st Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_0000000002fc820a8a3528ffda587eb4.png", link: "./elec-1st-sem.html", icon: "🔋", sem: "1st Sem" },
  "Electrical Engg. - 2nd Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_0000000096c882109120577732408c93.png", link: "./elec-2nd-sem.html", icon: "💡", sem: "2nd Sem" },
  "Mech. Engg. - 1st Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000d3f0820aa18336b4a4415560.png", link: "./mech-1st-sem.html", icon: "📏", sem: "1st Sem" },
  "Mech. Engg. - 2nd Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000e384820a96bef08a0bd62ffa.png", link: "./mech-2nd-sem.html", icon: "🔩", sem: "2nd Sem" },
  "Electronics Engg. - 1st Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000d4688210a43b45ff7d8ae2c0.png", link: "./ece-1st-sem.html", icon: "🔬", sem: "1st Sem" },
  "Electronics Engg. - 2nd Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_0000000080448210bb269aed35193655.png", link: "./ece-2nd-sem.html", icon: "🎛️", sem: "2nd Sem" },
  "Computer Science & Engg. - 1st Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000dca4820aac500c8d0ec5130b.png", link: "./cse-1st-sem.html", icon: "🖥️", sem: "1st Sem" },
  "Computer Science & Engg. - 2nd Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000130c8210a11bb0142b6b0f38.png", link: "./cse-2nd-sem.html", icon: "⌨️", sem: "2nd Sem" },
  "Automobile Engg. - 1st Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000a4e8820abd18bb703daf94e0.png", link: "./auto-1st-sem.html", icon: "🔧", sem: "1st Sem" },
  "Automobile Engg. - 2nd Sem": { img: "https://raw.githubusercontent.com/engineeringcampus/engineering-campus-images/8bfec6d95a9192efc9e46d6d34d002ce5d3b7ce5/file_00000000422c82108e88e3aa7f5cc13d.png", link: "./auto-2nd-sem.html", icon: "🛞", sem: "2nd Sem" }
};

const GRADIENT_STYLES = [
  "linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)",
  "linear-gradient(135deg, #0F766E 0%, #14B8A6 100%)",
  "linear-gradient(135deg, #B45309 0%, #F59E0B 100%)",
  "linear-gradient(135deg, #5B21B6 0%, #8B5CF6 100%)",
  "linear-gradient(135deg, #BE123C 0%, #F43F5E 100%)",
  "linear-gradient(135deg, #15803D 0%, #22C55E 100%)"
];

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
let profileLoadedOnce = false;

function isEnrollmentExpired(validUntilStr) {
  if (!validUntilStr) return false;
  const end = new Date(`${String(validUntilStr).trim()}T23:59:59`);
  if (Number.isNaN(end.getTime())) return false;
  return Date.now() > end.getTime();
}

function formatValidUntilText(validUntilStr, customLabel) {
  if (customLabel && String(customLabel).trim()) return String(customLabel).trim();
  if (!validUntilStr) return "31 May 2027";
  const dt = new Date(`${String(validUntilStr).trim()}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return String(validUntilStr).trim();
  return dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function extractSemBadge(title, fallbackSem) {
  if (fallbackSem) return `SBTE BIHAR • ${String(fallbackSem).toUpperCase()}`;
  const m = String(title || "").match(/(\d+(?:st|nd|rd|th)\s*Sem)/i);
  return m ? `SBTE BIHAR • ${m[1].toUpperCase()}` : "SBTE BIHAR";
}

function getActiveEnrollments(profile) {
  const enrollments = Array.isArray(profile?.enrollments) ? profile.enrollments : [];
  const myCourses = Array.isArray(profile?.myCourses) ? profile.myCourses : [];
  const activeMap = new Map();

  enrollments.forEach((en) => {
    if (!en || typeof en !== "object") return;
    if (isEnrollmentExpired(en.validUntil)) return;
    const title = (en.courseTitle || en.title || en.courseId || "").trim();
    if (!title) return;
    const known = KNOWN_COURSE_META[title] || {};
    activeMap.set(title, {
      courseId: en.courseId || title,
      title,
      link: en.link || known.link || "./diploma-courses.html",
      img: en.img || known.img || "",
      icon: en.icon || known.icon || "📘",
      sem: en.sem || known.sem || "",
      validUntil: en.validUntil || "2027-05-31",
      validUntilLabel: formatValidUntilText(en.validUntil, en.validUntilLabel),
      enrolledAt: en.enrolledAt || ""
    });
  });

  myCourses.forEach((c) => {
    const title = typeof c === "string" ? c.trim() : ((c?.courseTitle || c?.title || "").trim());
    if (!title || activeMap.has(title)) return;
    const known = KNOWN_COURSE_META[title] || {};
    activeMap.set(title, {
      courseId: (typeof c === "object" && c?.courseId) || title,
      title,
      link: (typeof c === "object" && c?.link) || known.link || "./diploma-courses.html",
      img: (typeof c === "object" && c?.img) || known.img || "",
      icon: (typeof c === "object" && c?.icon) || known.icon || "📘",
      sem: (typeof c === "object" && c?.sem) || known.sem || "",
      validUntil: (typeof c === "object" && c?.validUntil) || "2027-05-31",
      validUntilLabel: formatValidUntilText(c?.validUntil, c?.validUntilLabel),
      enrolledAt: (typeof c === "object" && c?.enrolledAt) || ""
    });
  });

  return Array.from(activeMap.values());
}

function toFriendlyError(err, fallbackMsg) {
  const code = (err && err.code) || "";
  const raw = ((err && err.message) || "").toLowerCase();

  if (code.includes("network") || raw.includes("network") || !navigator.onLine) {
    return "No internet connection. Please check your mobile data or Wi-Fi and try again.";
  }
  if (
    code.includes("invalid-credential") ||
    code.includes("wrong-password") ||
    code.includes("user-not-found") ||
    code.includes("invalid-email")
  ) {
    return "Invalid email or password. Please check and try again.";
  }
  if (code.includes("email-already-in-use")) {
    return "This email is already registered. Please sign in instead.";
  }
  if (code.includes("weak-password")) {
    return "Please choose a stronger password (at least 6 characters).";
  }
  if (code.includes("too-many-requests")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (code.includes("requires-recent-login")) {
    return "Please enter your current password to confirm this action.";
  }
  return fallbackMsg || "Something went wrong. Please try again.";
}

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

function closeGate() {
  const overlay = document.getElementById("ecGateOverlay");
  if (overlay) overlay.style.display = "none";
  unhideMainApp();
}

function ensureRouter(initialScreen = "welcome") {
  createGateContainer();
  const overlay = document.getElementById("ecGateOverlay");
  const mount = document.getElementById("ecGateMount");
  overlay.style.display = "block";

  if (!router) {
    router = new AppRouter(mount, {
      onSignIn: async ({ email, password, rememberMe, feedback }) => {
        try {
          await setPersistence(
            auth,
            rememberMe ? browserLocalPersistence : browserSessionPersistence
          );
          const cred = await signInWithEmailAndPassword(auth, email, password);
          const studentRef = doc(db, "students", cred.user.uid);
          const existingSnap = await getDoc(studentRef);
          if (existingSnap.exists() && existingSnap.data()?.blocked === true) {
            await signOut(auth);
            setSessionCache(false, "");
            feedback.className = "auth-feedback error";
            feedback.textContent = "Your account has been blocked by the admin. Please contact support.";
            return false;
          }

          await setDoc(
            studentRef,
            {
              uid: cred.user.uid,
              email: cred.user.email || email,
              lastLoginAt: serverTimestamp()
            },
            { merge: true }
          );
          const quickName = getFirstName(cred.user.displayName || "", cred.user.email);
          setSessionCache(true, quickName);
          updateHeaderUI(cred.user, {
            name: cred.user.displayName || "",
            email: cred.user.email || ""
          });
          feedback.className = "auth-feedback success";
          feedback.textContent = "Signed in successfully.";
          setTimeout(() => {
            closeGate();
          }, 250);
          return true;
        } catch (err) {
          feedback.className = "auth-feedback error";
          feedback.textContent = toFriendlyError(err, "Unable to sign in. Please try again.");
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
            blocked: false,
            myCourses: [],
            enrollments: [],
            createdAt: serverTimestamp(),
            lastLoginAt: serverTimestamp()
          });
          const quickName = getFirstName(name, email);
          setSessionCache(true, quickName);
          updateHeaderUI(cred.user, { name, email, mobile });
          feedback.className = "auth-feedback success";
          feedback.textContent = "Account created successfully.";
          setTimeout(() => {
            closeGate();
          }, 250);
          return true;
        } catch (err) {
          feedback.className = "auth-feedback error";
          feedback.textContent = toFriendlyError(err, "Unable to create account. Please try again.");
          return false;
        }
      },
      onForgotPassword: async (email, feedback) => {
        if (!email) {
          feedback.className = "auth-feedback error";
          feedback.textContent = "Please enter your email address first.";
          return;
        }
        try {
          await sendPasswordResetEmail(auth, email);
          feedback.className = "auth-feedback success";
          feedback.textContent = `Recovery instructions sent to ${email}. Please check your inbox or spam folder.`;
        } catch (err) {
          feedback.className = "auth-feedback error";
          feedback.textContent = toFriendlyError(err, "Unable to process password recovery right now.");
        }
      },
      onComplete: () => {
        closeGate();
      }
    });

    router.start({ initialScreen });
  } else {
    router.navigate(initialScreen);
  }
}

function updateDrawerGreeting() {
  const el = document.getElementById("ecDrawerWelcomeText");
  if (!el) return;
  if (currentUser) {
    const name = (currentProfile && currentProfile.name) || currentUser.displayName || "";
    el.textContent = `Welcome, ${getFirstName(name, currentUser.email)}`;
  } else {
    el.textContent = "Welcome, Student";
  }
}

function buildTopStripAndMenu() {
  if (document.getElementById("ecTopStrip")) return;
  const cached = getCachedSession();

  const strip = document.createElement("div");
  strip.id = "ecTopStrip";
  strip.className = "ec-top-strip";
  strip.innerHTML = `
    <div class="ec-top-left">
      <button type="button" class="ec-menu-trigger" id="ecMenuTriggerBtn" aria-label="Open menu">
        <span></span><span></span><span></span>
      </button>
      <span class="ec-hello-label" id="ecHelloLabel">${cached.active ? "Hello, " + cached.firstName : ""}</span>
    </div>
    <div class="ec-top-right">
      <button type="button" class="ec-chrome-signin" id="ecChromeSignInBtn" style="display:none;">
        <span>Sign in</span>
        <span>&#8594;</span>
      </button>
    </div>
  `;

  const backdrop = document.createElement("div");
  backdrop.id = "ecMenuBackdrop";
  backdrop.className = "ec-menu-backdrop";

  const panel = document.createElement("aside");
  panel.id = "ecMenuPanel";
  panel.className = "ec-menu-panel";
  panel.innerHTML = `
    <div>
      <div style="position:relative;display:flex;align-items:center;justify-content:center;padding-bottom:8px;">
        <img src="${LOGO_ASSET_PATH}" alt="Logo" style="width:128px;height:128px;object-fit:contain;border-radius:50%;">
        <button type="button" id="ecMenuCloseBtn" style="position:absolute;top:0;right:0;background:#eff6ff;border:none;border-radius:10px;width:34px;height:34px;font-size:16px;font-weight:900;color:#0F294A;cursor:pointer;">✕</button>
      </div>

      <div class="ec-drawer-welcome" id="ecDrawerWelcomeText">
        ${cached.active ? "Welcome, " + cached.firstName : "Welcome, Student"}
      </div>

      <button type="button" class="ec-menu-btn-row" data-act="home">🏠 <span>Home</span></button>
      <button type="button" class="ec-menu-btn-row" data-act="courses">🎓 <span>My Courses</span></button>
      <button type="button" class="ec-menu-btn-row" data-act="profile">👤 <span>My Profile</span></button>
      <button type="button" class="ec-menu-btn-row" data-act="password">🔒 <span>Change Password</span></button>
      <button type="button" class="ec-menu-btn-row" id="ecAdminMenuBtn" data-act="admin" style="display:none;">🛡️ <span>Admin Panel</span></button>
    </div>

    <div>
      <div style="border-top:1.5px solid #e2e8f0;padding-top:12px;margin-bottom:14px;">
        <div style="font-size:14px;font-weight:900;color:#0F294A;margin-bottom:10px;">Connect with us</div>
        <div style="display:flex;align-items:center;gap:14px;">
          <a href="${WHATSAPP_URL}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" style="width:44px;height:44px;border-radius:50%;background:#25D366;display:inline-flex;align-items:center;justify-content:center;">
            <svg width="23" height="23" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.3c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.2-1.8-.1-.4-.1-1-.3-1.8-.7-3.2-1.4-5.2-4.6-5.4-4.8-.2-.2-1.3-1.7-1.3-3.2 0-1.5.8-2.3 1.1-2.6.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.5.3.6.9 2.2 1 2.4.1.2.1.3 0 .5-.1.2-.2.3-.3.5-.2.2-.4.4-.5.5-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.8.8 2.1 1 .3.1.5.2.6.4.1.2.1.9-.1 1.5z"/></svg>
          </a>
          <a href="${YOUTUBE_URL}" target="_blank" rel="noopener noreferrer" aria-label="YouTube" style="width:44px;height:44px;border-radius:50%;background:#FF0000;display:inline-flex;align-items:center;justify-content:center;">
            <svg width="23" height="23" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M21.6 7.2a3 3 0 0 0-2.1-2.1C17.6 4.6 12 4.6 12 4.6s-5.6 0-7.5.5A3 3 0 0 0 2.4 7.2 31.3 31.3 0 0 0 2 12a31.3 31.3 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 7.5.5 7.5.5s5.6 0 7.5-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 22 12a31.3 31.3 0 0 0-.4-4.8zM10 15.2V8.8l5.8 3.2-5.8 3.2z"/></svg>
          </a>
        </div>
      </div>

      <button type="button" data-act="logout" style="width:100%;background:#DC2626;color:#FFFFFF;border:none;border-radius:12px;padding:12px 16px;font-size:17px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;">
        <span>&#8618;|</span>
        <span>Logout</span>
      </button>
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
    updateDrawerGreeting();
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
    ensureRouter("signin");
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
      } else if (act === "admin") {
        if (!currentUser || !isAdminUser(currentUser)) return;
        await renderAdminPanel({
          db,
          wrap: document.getElementById("ecSubpageWrap"),
          headerHtml: subpageHeaderHtml,
          onClose: closeSubpage
        });
      } else if (act === "logout") {
        subpage.classList.remove("open");
        setSessionCache(false, "");
        await signOut(auth);
        if (isStandalonePWA()) {
          ensureRouter("signin");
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

async function fetchAndSyncStudentProfile(uid) {
  try {
    const snap = await getDoc(doc(db, "students", uid));
    const rawProfile = snap.exists()
      ? snap.data()
      : {
          uid,
          name: currentUser?.displayName || "",
          email: currentUser?.email || "",
          myCourses: [],
          enrollments: []
        };

    if (rawProfile.blocked === true) {
      await signOut(auth);
      setSessionCache(false, "");
      currentUser = null;
      currentProfile = null;
      updateHeaderUI(null, null);
      ensureRouter("signin");
      return null;
    }

    const activeList = getActiveEnrollments(rawProfile);
    const activeTitles = activeList.map((x) => x.title);
    currentProfile = {
      ...rawProfile,
      enrollments: activeList.map((x) => ({
        courseId: x.courseId,
        courseTitle: x.title,
        link: x.link,
        img: x.img,
        icon: x.icon,
        sem: x.sem,
        validUntil: x.validUntil,
        validUntilLabel: x.validUntilLabel,
        enrolledAt: x.enrolledAt
      })),
      myCourses: activeTitles
    };
    profileLoadedOnce = true;

    if (snap.exists() && Array.isArray(rawProfile.myCourses) && rawProfile.myCourses.length !== activeTitles.length) {
      await setDoc(
        doc(db, "students", uid),
        { myCourses: activeTitles, enrollments: currentProfile.enrollments },
        { merge: true }
      ).catch(() => {});
    }
    return currentProfile;
  } catch (e) {
    return currentProfile;
  }
}

async function openSubpage(type) {
  const subpage = document.getElementById("ecSubpageOverlay");
  const wrap = document.getElementById("ecSubpageWrap");
  if (!subpage || !wrap) return;

  if (!currentUser) {
    wrap.innerHTML = `
      ${subpageHeaderHtml("Account")}
      <div class="ec-2d-box">
        <div class="ec-2d-v" style="font-weight:600;color:#475569;margin-bottom:12px;">Please sign in to view this page.</div>
        ${createPrimaryButton({ label: "Sign in", id: "ecSubSignInBtn" })}
      </div>
    `;
    subpage.classList.add("open");
    document.getElementById("ecSubpageRightBtn").onclick = closeSubpage;
    document.getElementById("ecSubSignInBtn").onclick = () => {
      closeSubpage();
      ensureRouter("signin");
    };
    return;
  }

  if (type === "courses") {
    subpage.classList.add("open");
    if (!profileLoadedOnce) {
      wrap.innerHTML = `
        ${subpageHeaderHtml("My Courses")}
        <div class="ec-2d-box"><div class="ec-2d-v" style="font-weight:700;color:#1E40AF;">Loading your courses...</div></div>
      `;
      document.getElementById("ecSubpageRightBtn").onclick = closeSubpage;
      await fetchAndSyncStudentProfile(currentUser.uid);
    }

    const items = getActiveEnrollments(currentProfile);
    wrap.innerHTML = `
      ${subpageHeaderHtml("My Courses")}
      ${
        items.length
          ? items.map((c, idx) => {
              const grad = GRADIENT_STYLES[idx % GRADIENT_STYLES.length];
              const badge = extractSemBadge(c.title, c.sem);
              const mediaHtml = c.img
                ? `<div style="width:100%;aspect-ratio:16/9;overflow:hidden;background:#0F294A;"><img src="${c.img}" alt="${c.title}" style="width:100%;height:100%;object-fit:fill;display:block;"></div>`
                : `<div style="width:100%;aspect-ratio:16/9;background:${grad};display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ffffff;">
                     <div style="width:92px;height:92px;border-radius:22px;background:rgba(255,255,255,0.22);border:2.5px solid rgba(255,255,255,0.5);display:flex;align-items:center;justify-content:center;font-size:50px;margin-bottom:10px;box-shadow:0 8px 20px rgba(0,0,0,0.2);">${c.icon || "📘"}</div>
                     <div style="background:rgba(0,0,0,0.3);color:#FACC15;font-size:11px;font-weight:800;padding:4px 14px;border-radius:20px;letter-spacing:0.4px;text-transform:uppercase;">${badge}</div>
                   </div>`;

              return `
                <a href="${c.link}" style="display:block;text-decoration:none;background:#ffffff;border:1.5px solid #cbd5e1;border-radius:18px;overflow:hidden;margin-bottom:14px;box-shadow:0 6px 16px rgba(15,41,74,0.1);">
                  ${mediaHtml}
                  <div style="padding:14px 16px 8px 16px;font-size:16px;font-weight:900;color:#0F294A;">${c.title}</div>
                  <div style="margin:0 14px 8px 14px;padding:6px 10px;border-radius:8px;background:#F0FDF4;border:1px solid #86EFAC;color:#166534;font-size:12px;font-weight:800;text-align:center;">Valid until ${c.validUntilLabel}</div>
                  <div style="padding:0 14px 14px 14px;">
                    <div style="width:100%;padding:12px 16px;border-radius:12px;background:${grad};color:#ffffff;font-size:15px;font-weight:900;text-align:center;box-shadow:0 4px 10px rgba(15,41,74,0.16);">View Courses</div>
                  </div>
                </a>
              `;
            }).join("")
          : `<div class="ec-2d-box"><div class="ec-2d-v" style="font-weight:600;color:#475569;">No active courses enrolled.</div></div>`
      }
    `;
    document.getElementById("ecSubpageRightBtn").onclick = closeSubpage;
    return;
  }

  if (type === "profile") {
    const p = currentProfile || {};
    wrap.innerHTML = `
      ${subpageHeaderHtml("My Profile")}
      <div class="ec-2d-box"><div class="ec-2d-k">Name</div><div class="ec-2d-v">${p.name || currentUser.displayName || "-"}</div></div>
      <div class="ec-2d-box"><div class="ec-2d-k">Email</div><div class="ec-2d-v">${p.email || currentUser.email || "-"}</div></div>
      <div class="ec-2d-box"><div class="ec-2d-k">Mobile Number</div><div class="ec-2d-v">${p.mobile ? "+91 " + p.mobile : "-"}</div></div>
      <div class="ec-2d-box"><div class="ec-2d-k">Password</div><div class="ec-2d-v">••••••••</div></div>
      <div id="ecDeleteStatus" class="auth-feedback"></div>
      <div style="margin-top:20px;">
        <button type="button" id="ecDeleteAccountTrigger" style="width:100%;background:#DC2626;color:#FFFFFF;border:none;border-radius:12px;padding:12px;font-size:15px;font-weight:800;cursor:pointer;">Delete Account</button>
      </div>
    `;
    subpage.classList.add("open");
    document.getElementById("ecSubpageRightBtn").onclick = closeSubpage;

    document.getElementById("ecDeleteAccountTrigger").onclick = async () => {
      const statusEl = document.getElementById("ecDeleteStatus");
      if (!confirm("Are you sure you want to delete your account?")) return;
      const uid = currentUser.uid;
      try {
        await deleteUser(currentUser);
        await deleteDoc(doc(db, "students", uid)).catch(() => {});
        currentUser = null;
        currentProfile = null;
        setSessionCache(false, "");
        closeSubpage();
        updateHeaderUI(null, null);
        if (isStandalonePWA()) ensureRouter("signin");
      } catch (err) {
        statusEl.className = "auth-feedback error";
        statusEl.textContent = toFriendlyError(err, "Could not delete account. Please try again.");
      }
    };
    return;
  }

  if (type === "password") {
    wrap.innerHTML = `
      ${subpageHeaderHtml("Change Password")}
      <div id="ecPwdStatus" class="auth-feedback"></div>
      <form id="ecPwdForm">
        <div class="ec-2d-box"><label class="ec-field-label" for="ecOldPass">Old Password</label><div class="ec-input-shell"><input type="password" id="ecOldPass" class="ec-input-control" placeholder="Enter old password" required></div></div>
        <div class="ec-2d-box"><label class="ec-field-label" for="ecNewPass">New Password</label><div class="ec-input-shell"><input type="password" id="ecNewPass" class="ec-input-control" placeholder="Enter new password" minlength="6" required></div></div>
        <div class="ec-2d-box"><label class="ec-field-label" for="ecConfirmPass">Confirm Password</label><div class="ec-input-shell"><input type="password" id="ecConfirmPass" class="ec-input-control" placeholder="Enter confirm password" minlength="6" required></div></div>
        ${createPrimaryButton({ label: "Change Password", id: "ecPwdSubmitBtn", type: "submit", withArrow: false })}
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
        statusEl.textContent = toFriendlyError(err, "Could not change password. Please try again.");
      }
    };
  }
}

window.ecOpenSubpage = openSubpage;

window.ecIsCourseEnrolled = function (courseKey) {
  if (!currentProfile || !courseKey) return false;
  return getActiveEnrollments(currentProfile).some((e) => e.courseId === courseKey || e.title === courseKey);
};

window.ecEnrollCourse = async function ({ courseId, courseTitle, link = "", img = "", icon = "📘", sem = "", validUntil = "2027-05-31", validUntilLabel = "31 May 2027" }) {
  if (!currentUser) {
    ensureRouter("signin");
    return false;
  }
  const studentRef = doc(db, "students", currentUser.uid);
  const snap = await getDoc(studentRef);
  const d = snap.exists() ? (snap.data() || {}) : {};
  const existingEnrolls = Array.isArray(d.enrollments) ? d.enrollments.filter((e) => e && !isEnrollmentExpired(e.validUntil)) : [];
  const filteredEnrolls = existingEnrolls.filter((e) => e.courseId !== courseId && e.courseTitle !== courseTitle);

  filteredEnrolls.push({
    courseId,
    courseTitle,
    link,
    img,
    icon,
    sem,
    validUntil,
    validUntilLabel: formatValidUntilText(validUntil, validUntilLabel),
    enrolledAt: new Date().toISOString()
  });
  const nextMyCourses = filteredEnrolls.map((e) => e.courseTitle || e.courseId);

  await setDoc(
    studentRef,
    { enrollments: filteredEnrolls, myCourses: nextMyCourses, updatedAt: serverTimestamp() },
    { merge: true }
  );

  currentProfile = { ...(currentProfile || {}), enrollments: filteredEnrolls, myCourses: nextMyCourses };
  profileLoadedOnce = true;
  return true;
};

function updateHeaderUI(user, profile) {
  const helloEl = document.getElementById("ecHelloLabel");
  const chromeBtn = document.getElementById("ecChromeSignInBtn");
  const adminBtn = document.getElementById("ecAdminMenuBtn");

  if (adminBtn) adminBtn.style.display = user && isAdminUser(user) ? "flex" : "none";

  if (user) {
    const name = (profile && profile.name) || user.displayName || "";
    const firstName = getFirstName(name, user.email);
    setSessionCache(true, firstName);
    if (helloEl) helloEl.textContent = `Hello, ${firstName}`;
    if (chromeBtn) chromeBtn.style.display = "none";
  } else {
    setSessionCache(false, "");
    if (helloEl) helloEl.textContent = "";
    if (chromeBtn) chromeBtn.style.display = isStandalonePWA() ? "none" : "inline-flex";
  }
  updateDrawerGreeting();
}

buildTopStripAndMenu();

if (isStandalonePWA()) {
  if (!getCachedSession().active) ensureRouter("welcome");
  else unhideMainApp();
} else {
  unhideMainApp();
}

onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  profileLoadedOnce = false;

  if (user) {
    const quickName = getFirstName(user.displayName || "", user.email);
    setSessionCache(true, quickName);
    updateHeaderUI(user, { name: user.displayName || "", email: user.email || "" });
    closeGate();

    const loaded = await fetchAndSyncStudentProfile(user.uid);
    if (loaded) updateHeaderUI(user, loaded);
  } else {
    currentProfile = null;
    updateHeaderUI(null, null);
    if (!isStandalonePWA()) {
      unhideMainApp();
      return;
    }
    ensureRouter("welcome");
  }
});
