javascript
// PrepReady - Student Profile

document.addEventListener("DOMContentLoaded", () => {
    const editButton = document.getElementById("editProfileButton");

    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profileCourse = document.getElementById("profileCourse");
    const profileGoal = document.getElementById("profileGoal");
    const profileAvatar = document.getElementById("profileAvatar");

    const completionPercentage = document.getElementById("completionPercentage");
    const completionProgress = document.getElementById("completionProgress");
    const completionMessage = document.getElementById("completionMessage");

    if (!editButton) return;

    // Load saved profile
    const savedProfile = JSON.parse(
        localStorage.getItem("prepReadyProfile") || "{}"
    );

    // Calculate profile completion
    function updateCompletion(profile) {
        const fields = [
            profile.name,
            profile.email,
            profile.course,
            profile.goal
        ];

        const completedFields = fields.filter(
            field => typeof field === "string" && field.trim() !== ""
        ).length;

        const percentage = (completedFields / fields.length) * 100;

        completionPercentage.textContent = percentage + "%";
        completionProgress.style.width = percentage + "%";

        if (percentage === 100) {
            completionMessage.textContent = "Excellent! Your profile is complete.";
        } else {
            completionMessage.textContent =
                `You have completed ${completedFields} out of 4 profile details.`;
        }
    }

    function updateProfile(profile) {
        const name = profile.name || "Student Name";

        profileName.textContent = name;
        profileEmail.textContent =
            profile.email || "student@example.com";

        profileCourse.textContent =
            "Course: " + (profile.course || "Not specified");

        profileGoal.textContent =
            "Career Goal: " + (profile.goal || "Not specified");

        profileAvatar.textContent = name.charAt(0).toUpperCase();

        updateCompletion(profile);
    }

    // Display saved profile
    updateProfile(savedProfile);

    // Edit profile
    editButton.addEventListener("click", () => {
        const currentName = profileName.textContent;
        const currentEmail = profileEmail.textContent;
        const currentCourse = profileCourse.textContent.replace("Course: ", "");
        const currentGoal = profileGoal.textContent.replace("Career Goal: ", "");

        const name = prompt("Enter your name:", currentName);
        if (name === null) return;

        const email = prompt("Enter your email:", currentEmail);
        if (email === null) return;

        const course = prompt("Enter your course:", currentCourse);
        if (course === null) return;

        const goal = prompt("Enter your career goal:", currentGoal);
        if (goal === null) return;

        if (!name.trim() || !email.trim()) {
            alert("Name and email cannot be empty.");
            return;
        }

        const profile = {
            name: name.trim(),
            email: email.trim(),
            course: course.trim(),
            goal: goal.trim()
        };

        localStorage.setItem(
            "prepReadyProfile",
            JSON.stringify(profile)
        );

        updateProfile(profile);

        alert("Profile updated successfully!");
    });
});
