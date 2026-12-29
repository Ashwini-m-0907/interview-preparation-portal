 feature/pr-11-auth-theme
﻿document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");

  const demoEmail = "student@example.com";
  const demoPassword = "PrepReady123";

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const rememberMe = document.getElementById("rememberMe").checked;

    if (email === demoEmail && password === demoPassword) {
      sessionStorage.setItem("prepReadyLoggedIn", "true");

      if (rememberMe) {
        localStorage.setItem("prepReadyRemembered", "true");
      } else {
        localStorage.removeItem("prepReadyRemembered");
      }

      window.location.href = "index.html";
    } else {
      loginError.textContent = "Invalid email or password. Please try again.";
    }
  });

﻿const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const rememberMe = document.getElementById("rememberMe");
const forgotPassword = document.getElementById("forgotPassword");

const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const loginMessage = document.getElementById("loginMessage");

// Demo credentials only. Do not use hardcoded credentials in production.
const DEMO_EMAIL = "student@example.com";
const DEMO_PASSWORD = "PrepReady123";

// Show or hide password
togglePassword.addEventListener("click", () => {
    const isPasswordHidden = passwordInput.type === "password";

    passwordInput.type = isPasswordHidden ? "text" : "password";
    togglePassword.textContent = isPasswordHidden ? "Hide" : "Show";
    togglePassword.setAttribute(
        "aria-label",
        isPasswordHidden ? "Hide password" : "Show password"
    );
});

// Clear validation messages while typing
emailInput.addEventListener("input", () => {
    emailError.textContent = "";
    loginMessage.textContent = "";
});

passwordInput.addEventListener("input", () => {
    passwordError.textContent = "";
    loginMessage.textContent = "";
});

// Forgot password demo message
forgotPassword.addEventListener("click", () => {
    loginMessage.textContent =
        "Password reset is not available in this demo. Please contact the administrator.";
    loginMessage.style.color = "#6857e8";
});

// Login form submission
loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    emailError.textContent = "";
    passwordError.textContent = "";
    loginMessage.textContent = "";

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    let isValid = true;

    if (!email) {
        emailError.textContent = "Email address is required.";
        isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailError.textContent = "Please enter a valid email address.";
        isValid = false;
    }

    if (!password) {
        passwordError.textContent = "Password is required.";
        isValid = false;
    }

    if (!isValid) {
        return;
    }

    if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
        sessionStorage.setItem("prepReadyLoggedIn", "true");

        if (rememberMe.checked) {
            localStorage.setItem("prepReadyRemembered", "true");
        } else {
            localStorage.removeItem("prepReadyRemembered");
        }

        loginMessage.textContent = "Login successful! Redirecting...";
        loginMessage.style.color = "green";

        setTimeout(() => {
            window.location.href = "index.html";
        }, 700);
    } else {
        loginMessage.textContent =
            "Invalid email or password. Please try again.";
        loginMessage.style.color = "#dc2626";
    }
 main
});
