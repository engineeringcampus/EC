import {
  renderSplashScreen,
  renderWelcomeScreen,
  renderSignInScreen,
  renderSignUpScreen
} from "./screens.js";

export class AppRouter {
  constructor(
    rootElement,
    {
      splashDurationMs = 3200,
      onSplashComplete,
      onSignIn,
      onSignUp,
      onForgotPassword,
      onComplete
    } = {}
  ) {
    this.root = rootElement;
    this.splashDurationMs = splashDurationMs;
    this.callbacks = { onSplashComplete, onSignIn, onSignUp, onForgotPassword, onComplete };
    this.splashTimer = null;
    this.screens = {
      splash: document.createElement("section"),
      welcome: document.createElement("section"),
      signin: document.createElement("section"),
      signup: document.createElement("section")
    };
    this._mountScreens();
  }

  _mountScreens() {
    this.root.innerHTML = "";
    Object.values(this.screens).forEach((el) => this.root.appendChild(el));

    renderSplashScreen(this.screens.splash);

    renderWelcomeScreen(this.screens.welcome, {
      onContinue: () => this.navigate("signin")
    });

    renderSignInScreen(this.screens.signin, {
      onSignIn: async (payload) => {
        if (this.callbacks.onSignIn) {
          const ok = await this.callbacks.onSignIn(payload);
          if (ok && this.callbacks.onComplete) this.callbacks.onComplete();
        }
      },
      onGoSignUp: () => this.navigate("signup"),
      onForgotPassword: async (email, feedbackEl) => {
        if (this.callbacks.onForgotPassword) {
          await this.callbacks.onForgotPassword(email, feedbackEl);
        }
      }
    });

    renderSignUpScreen(this.screens.signup, {
      onSignUp: async (payload) => {
        if (this.callbacks.onSignUp) {
          const ok = await this.callbacks.onSignUp(payload);
          if (ok && this.callbacks.onComplete) this.callbacks.onComplete();
        }
      },
      onGoSignIn: () => this.navigate("signin")
    });
  }

  navigate(routeName) {
    if (routeName !== "splash" && this.splashTimer) {
      clearTimeout(this.splashTimer);
      this.splashTimer = null;
    }
    Object.entries(this.screens).forEach(([key, el]) => {
      el.classList.toggle("active", key === routeName);
    });
  }

  start({ skipSplash = false, initialScreen = "splash" } = {}) {
    if (this.splashTimer) {
      clearTimeout(this.splashTimer);
      this.splashTimer = null;
    }

    if (skipSplash) {
      this.navigate(initialScreen === "splash" ? "welcome" : initialScreen);
      return;
    }

    this.navigate("splash");
    this.splashTimer = setTimeout(() => {
      this.splashTimer = null;
      if (this.callbacks.onSplashComplete) {
        this.callbacks.onSplashComplete();
      } else if (this.screens.splash.classList.contains("active")) {
        this.navigate("welcome");
      }
    }, this.splashDurationMs);
  }
}
