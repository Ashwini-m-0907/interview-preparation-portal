// PrepReady - Dynamic Dashboard Greeting

document.addEventListener("DOMContentLoaded", () => {
    const welcomeGreeting = document.getElementById("welcomeGreeting");

    if (!welcomeGreeting) return;

    const currentHour = new Date().getHours();

    let greeting;

    if (currentHour < 12) {
        greeting = "Good morning!";
    } else if (currentHour < 17) {
        greeting = "Good afternoon!";
    } else {
        greeting = "Good evening!";
    }

    welcomeGreeting.textContent = `${greeting} Welcome to PrepReady!`;
});