 feature/pr-11-auth-theme
﻿document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");

  if (!themeToggle) return;

  const savedTheme = localStorage.getItem("prepReadyTheme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
  }

  updateButton();

  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    const currentTheme = document.body.classList.contains("dark-mode")
      ? "dark"
      : "light";

    localStorage.setItem("prepReadyTheme", currentTheme);
    updateButton();
  });

  function updateButton() {
    const isDark = document.body.classList.contains("dark-mode");
    themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }
});

// PrepReady - Dark Mode Toggle

document.addEventListener("DOMContentLoaded", () => {
    const themeToggle = document.getElementById("themeToggle");

    if (!themeToggle) return;

    // Load saved theme preference
    const savedTheme = localStorage.getItem("prepReadyTheme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    updateButton();

    // Switch between light and dark themes
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");

        const currentTheme = document.body.classList.contains("dark-mode")
            ? "dark"
            : "light";

        localStorage.setItem("prepReadyTheme", currentTheme);

        updateButton();
    });

    function updateButton() {
        const isDarkMode = document.body.classList.contains("dark-mode");

        themeToggle.textContent = isDarkMode
            ? "☀️ Light Mode"
            : "🌙 Dark Mode";

        themeToggle.setAttribute(
            "aria-label",
            isDarkMode ? "Switch to light mode" : "Switch to dark mode"
        );
    }
});
main
