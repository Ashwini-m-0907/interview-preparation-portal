// PrepReady demo logout functionality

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
