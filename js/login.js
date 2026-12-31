document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const togglePassword = document.getElementById("togglePassword");
  const rememberMe = document.getElementById("rememberMe");
  const forgotPassword = document.getElementById("forgotPassword");
  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");
  const loginMessage = document.getElementById("loginMessage");
  const demoEmail = "student@example.com";
  const demoPassword = "PrepReady123";

  togglePassword.addEventListener("click", () => {
    const isPasswordHidden = passwordInput.type === "password";
    passwordInput.type = isPasswordHidden ? "text" : "password";
    togglePassword.textContent = isPasswordHidden ? "Hide" : "Show";
    togglePassword.setAttribute(
      "aria-label",
      isPasswordHidden ? "Hide password" : "Show password"
    );
  });

  function clearMessages() {
    emailError.textContent = "";
    passwordError.textContent = "";
    loginMessage.textContent = "";
  }

  emailInput.addEventListener("input", clearMessages);
  passwordInput.addEventListener("input", clearMessages);

  forgotPassword.addEventListener("click", () => {
    loginMessage.textContent =
      "Password reset is not available in this demo. Please contact the administrator.";
    loginMessage.style.color = "#6857e8";
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearMessages();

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

    if (!isValid) return;

    if (email !== demoEmail || password !== demoPassword) {
      loginMessage.textContent = "Invalid email or password. Please try again.";
      loginMessage.style.color = "#dc2626";
      return;
    }

    sessionStorage.setItem("prepReadyLoggedIn", "true");
    if (rememberMe.checked) {
      localStorage.setItem("prepReadyRemembered", "true");
    } else {
      localStorage.removeItem("prepReadyRemembered");
    }

    loginMessage.textContent = "Login successful! Redirecting...";
    loginMessage.style.color = "green";
    window.setTimeout(() => {
      window.location.href = "index.html";
    }, 700);
  });
});
