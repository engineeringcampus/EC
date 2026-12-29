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
      splashDurationMs = 2200,
      onSignIn,
      onSignUp,
      onForgotPassword,
      onComplete
    } = {}
  ) {
    this.root = rootElement;
    this.splashDurationMs = splashDurationMs;
    this.callbacks = { onSignIn, onSignUp, onForgotPassword, onComplete };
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
    Object.entries(this.screens).forEach(([key, el]) => {
      el.classList.toggle("active", key === routeName);
    });
  }

  start({ skipSplash = false, initialScreen = "splash" } = {}) {
    if (skipSplash) {
      this.navigate(initialScreen === "splash" ? "welcome" : initialScreen);
      return;
    }
    this.navigate("splash");
    setTimeout(() => {
      if (this.screens.splash.classList.contains("active")) {
        this.navigate("welcome");
      }
    }, this.splashDurationMs);
  }
}
