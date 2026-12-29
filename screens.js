import { createBrandLogo, createPrimaryButton, createInputField, ICONS } from "./components.js";

export function renderSplashScreen(container) {
  container.className = "screen splash-screen";
  container.innerHTML = `
    <div class="splash-top-waves">
      <svg viewBox="0 0 430 120" width="100%" height="100%" preserveAspectRatio="none">
        <path d="M0,0 L430,0 L430,74 Q325,112 215,68 T0,84 Z" fill="#071F59"/>
        <path d="M0,56 Q115,104 235,58 T430,66 L430,92 Q315,118 205,78 T0,98 Z" fill="#0647B8"/>
        <path d="M0,74 Q140,36 275,78 T430,52 L430,72 Q290,102 150,68 T0,90 Z" fill="#00BDF2"/>
        <path d="M0,88 Q155,52 300,88 T430,66 L430,80 Q285,105 140,78 T0,98 Z" fill="#FFD000"/>
      </svg>
      <div style="position:absolute;top:14px;right:16px;filter:drop-shadow(0 0 8px rgba(255,208,0,0.85));">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 5.5C2 4.7 2.7 4 3.5 4H9c1.7 0 3 1.3 3 3v12c0-1.1-.9-2-2-2H3.5c-.8 0-1.5-.7-1.5-1.5v-10z"/>
          <path d="M22 5.5c0-.8-.7-1.5-1.5-1.5H15c-1.7 0-3 1.3-3 3v12c0-1.1.9-2 2-2h6.5c.8 0 1.5-.7 1.5-1.5v-10z"/>
        </svg>
      </div>
    </div>

    <div class="splash-dots-pattern"></div>

    <div class="splash-center">
      ${createBrandLogo({ size: 168, glow: true })}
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
        <div class="splash-pillars">
          <div class="splash-pillar-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 10L12 5 2 10l10 5 10-5z"/>
              <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>
            </svg>
            <span>Education</span>
          </div>

          <div class="splash-pillar-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
              <rect x="8" y="2" width="8" height="4" rx="1"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
            <span>Exams</span>
          </div>

          <div class="splash-pillar-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2"/>
              <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
            </svg>
            <span>Career</span>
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

      <svg class="welcome-decor-svg" viewBox="0 0 430 440" preserveAspectRatio="none">
        <path d="M0,335 Q120,295 235,342 T430,320 L430,440 L0,440 Z" fill="#00BDF2"/>
        <path d="M0,355 Q130,318 245,362 T430,342 L430,440 L0,440 Z" fill="#FFD000"/>
        <circle cx="365" cy="78" r="34" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <path d="M44 82 L132 82 M88 38 L88 126" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="34" y="255" width="38" height="82" rx="4" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <rect x="78" y="220" width="44" height="117" rx="4" stroke="#FFFFFF" stroke-width="2" fill="none"/>
      </svg>

      <div style="position:relative;z-index:2;">
        ${createBrandLogo({ size: 215, glow: true })}
      </div>
    </div>

    <div class="welcome-bottom">
      <div>
        <h1 class="welcome-heading">Welcome to Engineering Campus</h1>
        <p class="welcome-desc">
          Explore study resources, prepare for exams, access diploma attendance, stay updated with career opportunities and enjoy essential student services in one place.
        </p>
      </div>

      ${createPrimaryButton({ label: "Continue", id: "welcomeContinueBtn" })}
    </div>
  `;

  container.querySelector("#welcomeContinueBtn").addEventListener("click", onContinue);
}

export function renderSignInScreen(container, { onSignIn, onGoSignUp, onForgotPassword }) {
  container.className = "screen signin-screen";
  container.innerHTML = `
    <div class="auth-header-signin">
      <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" viewBox="0 0 430 235" preserveAspectRatio="none">
        <path d="M0,0 L430,0 L430,175 Q300,225 180,170 T0,190 Z" fill="#071F59" opacity="0.45"/>
        <path d="M0,150 Q120,195 245,148 T430,162 L430,235 L0,235 Z" fill="#00BDF2" opacity="0.26"/>
        <path d="M0,178 Q145,142 285,180 T430,160 L430,235 L0,235 Z" fill="#FFD000" opacity="0.82"/>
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
      <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" viewBox="0 0 430 195" preserveAspectRatio="none">
        <path d="M0,132 Q125,172 250,128 T430,142 L430,195 L0,195 Z" fill="#00BDF2" opacity="0.3"/>
        <path d="M0,152 Q145,118 285,154 T430,136 L430,195 L0,195 Z" fill="#FFD000" opacity="0.85"/>
        <path d="M0,168 Q160,146 310,170 T430,158 L430,195 L0,195 Z" fill="#FFFFFF"/>
      </svg>

      <div style="position:relative;z-index:2;">
        ${createBrandLogo({ size: 126, glow: true })}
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
