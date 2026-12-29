document.addEventListener("DOMContentLoaded", () => {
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
});
