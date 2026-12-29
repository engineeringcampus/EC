import { createBrandLogo, createPrimaryButton, createInputField, ICONS } from "./components.js";

export function renderSplashScreen(container) {
  container.className = "screen splash-screen";
  container.innerHTML = `
    <div class="splash-top-waves">
      <svg viewBox="0 0 430 122" width="100%" height="100%" preserveAspectRatio="none">
        <path d="M0,0 L430,0 L430,74 Q325,112 215,68 T0,84 Z" fill="#071F59"/>
        <path d="M0,56 Q115,104 235,58 T430,66 L430,92 Q315,118 205,78 T0,98 Z" fill="#0647B8"/>
        <path d="M0,74 Q140,36 275,78 T430,52 L430,72 Q290,102 150,68 T0,90 Z" fill="#087BEE"/>
        <path d="M0,86 Q155,50 300,86 T430,64 L430,80 Q285,105 140,78 T0,98 Z" fill="#00BDF2"/>
        <path d="M0,96 Q165,64 310,96 T430,78 L430,92 Q295,114 150,88 T0,106 Z" fill="#FFD000"/>
      </svg>
      <div style="position:absolute;top:14px;right:16px;filter:drop-shadow(0 0 8px rgba(255,208,0,0.88));">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 5.5C2 4.7 2.7 4 3.5 4H9c1.7 0 3 1.3 3 3v12c0-1.1-.9-2-2-2H3.5c-.8 0-1.5-.7-1.5-1.5v-10z"/>
          <path d="M22 5.5c0-.8-.7-1.5-1.5-1.5H15c-1.7 0-3 1.3-3 3v12c0-1.1.9-2 2-2h6.5c.8 0 1.5-.7 1.5-1.5v-10z"/>
        </svg>
      </div>
    </div>

    <div class="splash-center">
      ${createBrandLogo({ size: 174, glow: true })}
      <div class="splash-title-prefix">Everything You Need for</div>
      <div class="splash-journey-box">Your Polytechnic Journey</div>
      <div class="splash-tagline">Learn, Prepare and Move Towards Success</div>
    </div>

    <div class="splash-bottom-section">
      <svg class="splash-bottom-waves-bg" viewBox="0 0 430 175" preserveAspectRatio="none">
        <path d="M0,26 Q115,0 230,28 T430,18 L430,175 L0,175 Z" fill="#FFD000"/>
        <path d="M0,38 Q125,10 245,40 T430,28 L430,175 L0,175 Z" fill="#00BDF2"/>
        <path d="M0,50 Q135,20 260,52 T430,38 L430,175 L0,175 Z" fill="#087BEE"/>
        <path d="M0,62 Q145,32 275,64 T430,48 L430,175 L0,175 Z" fill="#0647B8"/>
        <path d="M0,74 Q160,44 290,74 T430,58 L430,175 L0,175 Z" fill="#071F59"/>
      </svg>

      <div class="splash-bottom-content">
        <div class="splash-branches">
          <div class="splash-branch-item">
            <span>⚡</span>
            <span>Electrical</span>
          </div>
          <div class="splash-branch-item">
            <span>🏗️</span>
            <span>Civil</span>
          </div>
          <div class="splash-branch-item">
            <span>⚙️</span>
            <span>Mechanical</span>
          </div>
          <div class="splash-branch-item">
            <span>💻</span>
            <span>Computer</span>
          </div>
        </div>

        <div class="splash-hub-box">Your Complete Polytechnic Hub</div>
      </div>
    </div>
  `;
}

export function renderWelcomeScreen(container, { onContinue }) {
  container.className = "screen welcome-screen";
  container.innerHTML = `
    <div class="welcome-top">
      <div class="welcome-top-accent"></div>

      <svg class="welcome-decor-svg" viewBox="0 0 430 480" preserveAspectRatio="none">
        <!-- Gear Icon -->
        <circle cx="72" cy="86" r="24" stroke="#FFFFFF" stroke-width="3" fill="none"/>
        <circle cx="72" cy="86" r="9" stroke="#FFD000" stroke-width="2.5" fill="none"/>
        <!-- Bulb / Electrical Icon -->
        <circle cx="358" cy="88" r="22" stroke="#00BDF2" stroke-width="3" fill="none"/>
        <path d="M350 112 H366" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
        <!-- Drafting Scale / Ruler Icon -->
        <rect x="44" y="340" width="96" height="22" rx="4" transform="rotate(-18 44 340)" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <!-- Circuit / Code Bracket Icon -->
        <path d="M318 332 L302 348 L318 364 M352 332 L368 348 L352 364" stroke="#FFD000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </svg>

      <div style="position:relative;z-index:2;">
        ${createBrandLogo({ size: 222, glow: true })}
      </div>

      <svg class="welcome-bottom-wave" viewBox="0 0 430 54" preserveAspectRatio="none">
        <path d="M0,18 Q125,44 255,16 T430,24 L430,54 L0,54 Z" fill="#00BDF2" opacity="0.35"/>
        <path d="M0,30 Q140,52 275,28 T430,36 L430,54 L0,54 Z" fill="#FFD000" opacity="0.82"/>
      </svg>
    </div>

    <div class="welcome-bottom">
      <h1 class="welcome-heading">Welcome to Engineering Campus</h1>
      <p class="welcome-desc">
        Explore study resources, prepare for exams, access diploma attendance, stay updated with career opportunities and enjoy essential student services in one place.
      </p>
      ${createPrimaryButton({ label: "Continue", id: "welcomeContinueBtn" })}
    </div>
  `;

  container.querySelector("#welcomeContinueBtn").addEventListener("click", onContinue);
}

export function renderSignInScreen(container, { onSignIn, onGoSignUp, onForgotPassword }) {
  container.className = "screen signin-screen";
  container.innerHTML = `
    <div class="auth-header-signin">
      <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" viewBox="0 0 430 230" preserveAspectRatio="none">
        <path d="M0,0 L430,0 L430,170 Q300,220 180,165 T0,185 Z" fill="#071F59" opacity="0.45"/>
        <path d="M0,145 Q120,190 245,144 T430,158 L430,230 L0,230 Z" fill="#00BDF2" opacity="0.28"/>
        <path d="M0,174 Q145,138 285,176 T430,156 L430,230 L0,230 Z" fill="#FFD000" opacity="0.85"/>
      </svg>

      <div style="position:relative;z-index:2;">
        ${createBrandLogo({ size: 152, glow: true })}
      </div>
    </div>

    <div class="auth-form-section">
      <h2 class="auth-title">Sign in</h2>

      <div id="signinFeedback" class="auth-feedback"></div>

      <form id="signinForm" novalidate>
        ${createInputField({
          id: "signinEmail",
          label: "Email",
          type: "email",
          placeholder: "Enter your email",
          iconSvg: ICONS.mail
        })}

        ${createInputField({
          id: "signinPassword",
          label: "Password",
          type: "password",
          placeholder: "Enter your password",
          iconSvg: ICONS.lock,
          withToggle: true
        })}

        <div class="auth-meta-row">
          <label class="remember-wrap">
            <input type="checkbox" id="rememberMeCheckbox" checked>
            <span>Remember Me</span>
          </label>
          <button type="button" id="forgotPasswordBtn" class="forgot-link-btn">Forgot Password</button>
        </div>

        ${createPrimaryButton({ label: "Sign in", id: "signinSubmitBtn", type: "submit" })}
      </form>

      <div class="auth-bottom-link">
        Don't have an account?
        <button type="button" id="goSignUpBtn" class="auth-inline-action">Sign up</button>
      </div>
    </div>
  `;

  const feedback = container.querySelector("#signinFeedback");

  container.querySelectorAll(".ec-eye-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = container.querySelector(`#${btn.dataset.toggleTarget}`);
      if (input) input.type = input.type === "password" ? "text" : "password";
    });
  });

  container.querySelector("#signinForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = container.querySelector("#signinEmail").value.trim();
    const password = container.querySelector("#signinPassword").value;
    const rememberMe = container.querySelector("#rememberMeCheckbox").checked;

    if (!email || !password) {
      feedback.className = "auth-feedback error";
      feedback.textContent = "Please enter both email and password.";
      return;
    }

    await onSignIn({ email, password, rememberMe, feedback });
  });

  container.querySelector("#forgotPasswordBtn").addEventListener("click", async () => {
    const email = container.querySelector("#signinEmail").value.trim();
    await onForgotPassword(email, feedback);
  });

  container.querySelector("#goSignUpBtn").addEventListener("click", onGoSignUp);
}

export function renderSignUpScreen(container, { onSignUp, onGoSignIn }) {
  container.className = "screen signup-screen";
  container.innerHTML = `
    <div class="auth-header-signup">
      <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" viewBox="0 0 430 185" preserveAspectRatio="none">
        <path d="M0,126 Q125,166 250,122 T430,136 L430,185 L0,185 Z" fill="#00BDF2" opacity="0.3"/>
        <path d="M0,146 Q145,112 285,148 T430,130 L430,185 L0,185 Z" fill="#FFD000" opacity="0.88"/>
        <path d="M0,162 Q160,140 310,164 T430,152 L430,185 L0,185 Z" fill="#FFFFFF"/>
      </svg>

      <div style="position:relative;z-index:2;">
        ${createBrandLogo({ size: 124, glow: true })}
      </div>
    </div>

    <div class="auth-form-section">
      <h2 class="auth-title">Sign up</h2>

      <div id="signupFeedback" class="auth-feedback"></div>

      <form id="signupForm" novalidate>
        ${createInputField({
          id: "signupName",
          label: "Name",
          type: "text",
          placeholder: "Enter your full name",
          iconSvg: ICONS.user
        })}

        ${createInputField({
          id: "signupEmail",
          label: "Email",
          type: "email",
          placeholder: "Enter your email",
          iconSvg: ICONS.mail
        })}

        ${createInputField({
          id: "signupMobile",
          label: "Mobile Number",
          type: "tel",
          placeholder: "Enter your mobile number",
          prefixBadge: `${ICONS.indiaFlag} +91`
        })}

        ${createInputField({
          id: "signupPassword",
          label: "Create Password",
          type: "password",
          placeholder: "Enter your password",
          iconSvg: ICONS.lock,
          withToggle: true
        })}

        ${createInputField({
          id: "signupConfirmPassword",
          label: "Confirm Password",
          type: "password",
          placeholder: "Enter confirm password",
          iconSvg: ICONS.lock,
          withToggle: true
        })}

        ${createPrimaryButton({ label: "Sign up", id: "signupSubmitBtn", type: "submit" })}
      </form>

      <div class="auth-bottom-link">
        Already have an account?
        <button type="button" id="goSignInBtn" class="auth-inline-action">Sign in</button>
      </div>
    </div>
  `;

  const feedback = container.querySelector("#signupFeedback");

  container.querySelectorAll(".ec-eye-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = container.querySelector(`#${btn.dataset.toggleTarget}`);
      if (input) input.type = input.type === "password" ? "text" : "password";
    });
  });

  container.querySelector("#signupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = container.querySelector("#signupName").value.trim();
    const email = container.querySelector("#signupEmail").value.trim();
    const mobile = container.querySelector("#signupMobile").value.trim();
    const password = container.querySelector("#signupPassword").value;
    const confirmPassword = container.querySelector("#signupConfirmPassword").value;

    if (!name || !email || !mobile || !password || !confirmPassword) {
      feedback.className = "auth-feedback error";
      feedback.textContent = "Please fill in all required fields.";
      return;
    }

    if (password !== confirmPassword) {
      feedback.className = "auth-feedback error";
      feedback.textContent = "Password and Confirm Password do not match.";
      return;
    }

    await onSignUp({ name, email, mobile, password, feedback });
  });

  container.querySelector("#goSignInBtn").addEventListener("click", onGoSignIn);
}
