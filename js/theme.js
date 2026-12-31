document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");
  if (!themeToggle) return;

  if (localStorage.getItem("prepReadyTheme") === "dark") {
    document.body.classList.add("dark-mode");
  }

  function updateButton() {
    const isDark = document.body.classList.contains("dark-mode");
    themeToggle.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  updateButton();
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem(
      "prepReadyTheme",
      document.body.classList.contains("dark-mode") ? "dark" : "light"
    );
    updateButton();
  });
});
