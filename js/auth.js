feature/pr-11-auth-theme
﻿document.addEventListener("DOMContentLoaded", () => {
  const loginLink = document.getElementById("loginLink");
  const logoutButton = document.getElementById("logoutButton");

  const isLoggedIn =
    sessionStorage.getItem("prepReadyLoggedIn") === "true" ||
    localStorage.getItem("prepReadyRemembered") === "true";

  if (isLoggedIn) {
    sessionStorage.setItem("prepReadyLoggedIn", "true");

    if (loginLink) loginLink.hidden = true;
    if (logoutButton) logoutButton.hidden = false;
  } else {
    if (loginLink) loginLink.hidden = false;
    if (logoutButton) logoutButton.hidden = true;
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      sessionStorage.removeItem("prepReadyLoggedIn");
      localStorage.removeItem("prepReadyRemembered");
      window.location.href = "login.html";
    });
  }
});

﻿// PrepReady demo logout functionality

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        // Clear the current login session
        sessionStorage.removeItem("prepReadyLoggedIn");

        // Clear Remember Me preference
        localStorage.removeItem("prepReadyRemembered");

        // Redirect to login page
        window.location.href = "login.html";
    });
}
 main
