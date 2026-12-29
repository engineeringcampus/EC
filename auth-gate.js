import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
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
import { AppRouter } from "./router.js";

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

let router = null;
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

function hasSplashShown() {
  try {
    return sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
  } catch (e) {
    return false;
  }
}

function markSplashShown() {
  try {
    sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
  } catch (e) {}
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

function openGate(screenName = "welcome", skipSplash = false) {
  createGateContainer();
  const overlay = document.getElementById("ecGateOverlay");
  const mount = document.getElementById("ecGateMount");
  overlay.style.display = "block";

  if (!router) {
    router = new AppRouter(mount, {
      splashDurationMs: 2200,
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

    const shouldSkip = skipSplash || hasSplashShown();
    if (!shouldSkip) markSplashShown();
    router.start({ skipSplash: shouldSkip, initialScreen: screenName });
  } else {
    router.navigate(screenName);
  }
}

function closeGate() {
  const overlay = document.getElementById("ecGateOverlay");
  if (overlay) overlay.style.display = "none";
  unhideMainApp();
}

function updateHeaderGreeting(user, profileData) {
  const titleEl = document.getElementById("mainGreetingTitle");
  const signInBtn = document.getElementById("chromeSignInBtn");
  const pillEl = document.getElementById("headerUserPill");
  const signOutBtn = document.getElementById("headerSignOutBtn");

  if (user) {
    const fullName = (profileData && profileData.name) || user.displayName || "";
    const firstName = getFirstName(fullName, user.email);
    setSessionCache(true, firstName);
    if (titleEl) titleEl.textContent = `Hello, ${firstName} 👋`;
    if (signInBtn) signInBtn.style.display = "none";
    if (pillEl) {
      pillEl.textContent = `Hello, ${firstName}`;
      pillEl.style.display = "inline-block";
    }
    if (signOutBtn) signOutBtn.style.display = "inline-block";
  } else {
    if (titleEl) titleEl.textContent = "Welcome to Engineering Campus 👋";
    if (signInBtn) signInBtn.style.display = isStandalonePWA() ? "none" : "inline-block";
    if (pillEl) pillEl.style.display = "none";
    if (signOutBtn) signOutBtn.style.display = "none";
  }
}

window.openChromeSignIn = function () {
  openGate("signin", true);
};

window.signOutStudent = async function () {
  setSessionCache(false, "");
  await signOut(auth);
  if (isStandalonePWA()) {
    openGate("signin", true);
  }
};

// Apply cached session immediately to avoid splash flash on already-logged-in PWA
const cached = getCachedSession();
if (cached.active) {
  const titleEl = document.getElementById("mainGreetingTitle");
  if (titleEl) titleEl.textContent = `Hello, ${cached.firstName} 👋`;
  unhideMainApp();
} else if (isStandalonePWA() && !hasSplashShown()) {
  openGate("splash", false);
}

onAuthStateChanged(auth, async (user) => {
  authChecked = true;
  if (user) {
    let profile = null;
    try {
      const snap = await getDoc(doc(db, "students", user.uid));
      if (snap.exists()) profile = snap.data();
    } catch (e) {}
    updateHeaderGreeting(user, profile);
    closeGate();
  } else {
    setSessionCache(false, "");
    updateHeaderGreeting(null, null);
    if (!isStandalonePWA()) {
      unhideMainApp();
      return;
    }
    if (authChecked) {
      const alreadySawSplash = hasSplashShown();
      if (!alreadySawSplash) markSplashShown();
      openGate(alreadySawSplash ? "welcome" : "splash", alreadySawSplash);
    }
  }
});
