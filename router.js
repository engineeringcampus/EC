import {
  renderWelcomeScreen,
  renderSignInScreen,
  renderSignUpScreen
} from "./screens.js";

export class AppRouter {
  constructor(
    rootElement,
    {
      onSignIn,
      onSignUp,
      onForgotPassword,
      onComplete
    } = {}
  ) {
    this.root = rootElement;
    this.callbacks = { onSignIn, onSignUp, onForgotPassword, onComplete };
    this.screens = {
      welcome: document.createElement("section"),
      signin: document.createElement("section"),
      signup: document.createElement("section")
    };
    this._mountScreens();
  }

  _mountScreens() {
    this.root.innerHTML = "";
    Object.values(this.screens).forEach((el) => this.root.appendChild(el));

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
    const valid = routeName === "splash" ? "welcome" : routeName;
    Object.entries(this.screens).forEach(([key, el]) => {
      el.classList.toggle("active", key === valid);
    });
  }

  start({ initialScreen = "welcome" } = {}) {
    this.navigate(initialScreen === "splash" ? "welcome" : initialScreen);
  }
}
