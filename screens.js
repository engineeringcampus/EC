import { createBrandLogo, createPrimaryButton, createInputField, ICONS } from "./components.js";

export function renderWelcomeScreen(container, { onContinue }) {
  container.className = "screen welcome-screen";
  container.innerHTML = `
    <div class="welcome-top">
      <div class="welcome-top-accent"></div>

      <svg class="welcome-decor-svg" viewBox="0 0 430 480" preserveAspectRatio="none">
        <!-- Computer Icon -->
        <rect x="34" y="54" width="54" height="36" rx="5" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <path d="M52 90 L48 98 H74 L70 90" stroke="#00BDF2" stroke-width="2.5" fill="none"/>

        <!-- Theodolite Icon -->
        <rect x="342" y="52" width="32" height="24" rx="4" stroke="#FFD000" stroke-width="2.5" fill="none"/>
        <path d="M358 76 V104 M358 88 L342 104 M358 88 L374 104" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>

        <!-- House Icon -->
        <path d="M40 338 L68 314 L96 338 V372 H40 Z" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <rect x="61" y="348" width="14" height="24" stroke="#FFD000" stroke-width="2" fill="none"/>

        <!-- Car Icon -->
        <path d="M178 364 H252 L244 342 H186 Z" stroke="#00BDF2" stroke-width="2.5" fill="none"/>
        <circle cx="194" cy="368" r="6" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <circle cx="236" cy="368" r="6" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>

        <!-- Electrical Pole Icon -->
        <path d="M358 312 V374 M338 328 H378 M344 342 H372" stroke="#FFD000" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      </svg>

      <div style="position:relative;z-index:2;">
        ${createBrandLogo({ size: 242, glow: true })}
      </div>

      <svg class="welcome-bottom-wave" viewBox="0 0 430 54" preserveAspectRatio="none">
        <path d="M0,18 Q125,44 255,16 T430,24 L430,54 L0,54 Z" fill="#00BDF2" opacity="0.38"/>
        <path d="M0,30 Q140,52 275,28 T430,36 L430,54 L0,54 Z" fill="#FFD000" opacity="0.88"/>
      </svg>
    </div>

    <div class="welcome-bottom">
      <div class="welcome-copy-row">
        <div class="welcome-copy-col">
          <h1 class="welcome-heading">Welcome to Engineering Campus</h1>
          <p class="welcome-desc">
            Explore study resources, prepare for exams, access diploma attendance, stay updated with career opportunities and enjoy essential student services in one place.
          </p>
        </div>
        <div class="welcome-side-btn-wrap">
          ${createPrimaryButton({ label: "Continue", id: "welcomeContinueBtn", compact: true })}
        </div>
      </div>
    </div>
  `;

  container.querySelector("#welcomeContinueBtn").addEventListener("click", onContinue);
}

export function renderSignInScreen(container, { onSignIn, onGoSignUp, onForgotPassword }) {
  container.className = "screen signin-screen";
  container.innerHTML = `
    <div class="auth-header-signin">
      <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" viewBox="0 0 430 276" preserveAspectRatio="none">
        <path d="M0,0 L430,0 L430,210 Q300,262 180,204 T0,224 Z" fill="#071F59" opacity="0.45"/>
        <path d="M0,180 Q120,228 245,178 T430,192 L430,276 L0,276 Z" fill="#00BDF2" opacity="0.28"/>
        <path d="M0,212 Q145,174 285,214 T430,192 L430,276 L0,276 Z" fill="#FFD000" opacity="0.88"/>
      </svg>

      <div style="position:relative;z-index:2;">
        ${createBrandLogo({ size: 176, glow: true })}
      </div>
    </div>

    <div class="auth-form-section">
      <h2 class="auth-title">Sign in</h2>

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

        <div id="signinFeedback" class="auth-feedback"></div>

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
      <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" viewBox="0 0 430 222" preserveAspectRatio="none">
        <path d="M0,156 Q125,198 250,152 T430,168 L430,222 L0,222 Z" fill="#00BDF2" opacity="0.32"/>
        <path d="M0,178 Q145,142 285,180 T430,160 L430,222 L0,222 Z" fill="#FFD000" opacity="0.9"/>
        <path d="M0,196 Q160,172 310,198 T430,184 L430,222 L0,222 Z" fill="#FFFFFF"/>
      </svg>

      <div style="position:relative;z-index:2;">
        ${createBrandLogo({ size: 146, glow: true })}
      </div>
    </div>

    <div class="auth-form-section">
      <h2 class="auth-title">Sign up</h2>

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

        <div id="signupFeedback" class="auth-feedback"></div>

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
