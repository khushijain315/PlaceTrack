// Load saved data
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let dsa = JSON.parse(localStorage.getItem("dsa")) || [];
let applications = JSON.parse(localStorage.getItem("applications")) || [];
let skills = JSON.parse(localStorage.getItem("skills")) || [];

// Save data
function saveData() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("dsa", JSON.stringify(dsa));
    localStorage.setItem("applications", JSON.stringify(applications));
    localStorage.setItem("skills", JSON.stringify(skills));
}

// Navigation
function showSection(sectionId) {
    const selectedPage = document.getElementById(sectionId);

    if (!selectedPage) return;

    document.querySelectorAll(".page").forEach(page => {
        page.hidden = true;
        page.style.display = "none";
    });

    selectedPage.hidden = false;
    selectedPage.style.display = "block";

    document.querySelectorAll(".sidebar button").forEach(button => {
        button.classList.remove("active");

        if (button.getAttribute("onclick")?.includes("'" + sectionId + "'")) {
            button.classList.add("active");
        }
    });

    updateDashboard();
}
// Update dashboard
function updateDashboard() {
    document.getElementById("taskCount").textContent =
    tasks.filter(task => task.completed).length;
    document.getElementById("dsaCount").textContent = dsa.length;
    document.getElementById("appCount").textContent = applications.length;
    document.getElementById("skillCount").textContent = skills.length;

    drawCharts();
}

// Add task
document.getElementById("taskForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let name = document.getElementById("taskInput").value.trim();

    if (!name) return;

    tasks.push({ name: name, completed: false });

    saveData();
    displayTasks();
    updateDashboard();
    this.reset();
});

// Display tasks
function displayTasks() {
    const list = document.getElementById("taskList");
    list.innerHTML = "";

    tasks.forEach((task, index) => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.onchange = function() {
            tasks[index].completed = this.checked;
            saveData();
            displayTasks();
            updateDashboard();
        };

        const name = document.createElement("span");
        name.textContent = task.name;

        if (task.completed) {
            name.style.textDecoration = "line-through";
        }

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.onclick = function() {
            const newName = prompt("Edit your task:", task.name);

            if (newName && newName.trim()) {
                tasks[index].name = newName.trim();
                saveData();
                displayTasks();
                updateDashboard();
            }
        };

        li.append(checkbox, name, editBtn);

        li.appendChild(deleteButton(() => {
            tasks.splice(index, 1);
            displayTasks();
        }));

        list.appendChild(li);
    });
}

// Add DSA problem
document.getElementById("dsaForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let name = document.getElementById("problemName").value.trim();
    let difficulty = document.getElementById("difficulty").value;

    if (!name) return;

    dsa.push({ name, difficulty });

    saveData();
    displayDSA();
    updateDashboard();
    this.reset();
});

// Display DSA
function displayDSA() {
    let list = document.getElementById("dsaList");
    list.innerHTML = "";

    dsa.forEach((problem, index) => {
        let li = document.createElement("li");

        li.textContent = problem.name + " - " + problem.difficulty;

        li.appendChild(deleteButton(() => {
            dsa.splice(index, 1);
            displayDSA();
        }));

        list.appendChild(li);
    });
}

// Add application
document.getElementById("appForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let name = document.getElementById("companyName").value.trim();
    let status = document.getElementById("appStatus").value;

    if (!name) return;

    applications.push({ name, status });

    saveData();
    displayApplications();
    updateDashboard();
    this.reset();
});

// Display applications
function displayApplications() {
    const list = document.getElementById("appList");
    list.innerHTML = "";

    applications.forEach((app, index) => {
        const li = document.createElement("li");

        const name = document.createElement("span");
        name.textContent = app.name;

        const status = document.createElement("select");

        ["Applied", "Interview", "Selected", "Rejected"]
            .forEach(value => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = value;
                status.appendChild(option);
            });

        status.value = app.status;

        status.onchange = function() {
            applications[index].status = this.value;
            saveData();
            updateDashboard();
        };

        li.append(name, status);

        li.appendChild(deleteButton(() => {
            applications.splice(index, 1);
            displayApplications();
        }));

        list.appendChild(li);
    });
}

// Add skill
document.getElementById("skillForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let name = document.getElementById("skillName").value.trim();
    let level = document.getElementById("skillLevel").value;

    if (!name) return;

    skills.push({ name, level });

    saveData();
    displaySkills();
    updateDashboard();
    this.reset();
});

// Display skills
function displaySkills() {
    let list = document.getElementById("skillList");
    list.innerHTML = "";

    skills.forEach((skill, index) => {
        let li = document.createElement("li");

        li.textContent = skill.name + " - " + skill.level;

        li.appendChild(deleteButton(() => {
            skills.splice(index, 1);
            displaySkills();
        }));

        list.appendChild(li);
    });
}

// Common delete button
function deleteButton(callback) {
    let button = document.createElement("button");

    button.textContent = "Delete";
    button.className = "delete-btn";

    button.onclick = function() {
        if (confirm("Are you sure you want to delete this?")) {
            callback();
            saveData();
            updateDashboard();
        }
    };

    return button;
}

// Draw analytics charts
function drawCharts() {
    let difficultyCounts = [
        dsa.filter(p => p.difficulty.toLowerCase() === "easy").length,
        dsa.filter(p => p.difficulty.toLowerCase() === "medium").length,
        dsa.filter(p => p.difficulty.toLowerCase() === "hard").length
    ];

    let statusCounts = [
        applications.filter(a =>
            a.status.toLowerCase() === "applied").length,
        applications.filter(a =>
            a.status.toLowerCase() === "interview").length,
        applications.filter(a =>
            a.status.toLowerCase() === "selected").length,
        applications.filter(a =>
            a.status.toLowerCase() === "rejected").length
    ];

    drawBarChart(
        "dsaChart",
        ["Easy", "Medium", "Hard"],
        difficultyCounts
    );

    drawBarChart(
        "appChart",
        ["Applied", "Interview", "Selected", "Rejected"],
        statusCounts
    );
}

// Bar chart using HTML Canvas
function drawBarChart(id, labels, values) {
    const canvas = document.getElementById(id);
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    canvas.width = 400;
    canvas.height = 240;

    ctx.clearRect(0, 0, 400, 240);
    ctx.textAlign = "center";

    // Show a message when there is no data
    if (values.every(value => value === 0)) {
        ctx.fillStyle = "#64748b";
        ctx.font = "16px Arial";

        ctx.fillText("No data yet", 200, 105);

        ctx.font = "13px Arial";
        ctx.fillText("Add entries to see your progress", 200, 130);

        return;
    }

    const max = Math.max(...values, 1);
    const slotWidth = 360 / labels.length;
    const barWidth = 45;
    const baseY = 195;

    const colors = [
        "#6366f1",
        "#22c55e",
        "#f59e0b",
        "#ef4444"
    ];

    values.forEach((value, i) => {
        const height = (value / max) * 145;
        const x = 20 + i * slotWidth +
                  (slotWidth - barWidth) / 2;
        const y = baseY - height;

        ctx.fillStyle = colors[i];
        ctx.fillRect(x, y, barWidth, height);

        ctx.fillStyle = "#475569";
        ctx.font = "14px Arial";

        ctx.fillText(value, x + barWidth / 2, y - 8);
        ctx.fillText(labels[i], x + barWidth / 2, baseY + 22);
    });
}

// Initialize website
displayTasks();
displayDSA();
displayApplications();
displaySkills();
updateDashboard();
showSection("dashboard");
updateReadiness();
// GitHub API Integration
document.getElementById("githubForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const username = document.getElementById("githubUsername").value.trim();
    const result = document.getElementById("githubResult");

    result.textContent = "Loading GitHub profile...";

    try {
        const response = await fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}`
        );

        if (!response.ok) {
            throw new Error("GitHub user not found or API limit reached.");
        }

        const user = await response.json();

        result.innerHTML = "";

        const card = document.createElement("div");
        card.className = "dashboard-panel";

        const image = document.createElement("img");
        image.src = user.avatar_url;
        image.width = 100;
        image.style.borderRadius = "50%";

        const name = document.createElement("h2");
        name.textContent = user.name || user.login;

        const bio = document.createElement("p");
        bio.textContent = user.bio || "No bio available";

        const repos = document.createElement("p");
        repos.textContent = "Public Repositories: " + user.public_repos;

        const followers = document.createElement("p");
        followers.textContent = "Followers: " + user.followers;

        const following = document.createElement("p");
        following.textContent = "Following: " + user.following;

        const profileLink = document.createElement("a");

profileLink.href = user.html_url;
profileLink.textContent = "View GitHub Profile ↗";
profileLink.target = "_blank";
profileLink.rel = "noopener noreferrer";
profileLink.className = "github-link";

card.append(
    image, name, bio, repos, followers, following, profileLink
);
        result.appendChild(card);

    } catch (error) {
        result.textContent = error.message;
    }
});
// Update Placement Readiness

function updateReadiness() {

    const totalTasks = tasks.length;

    const completedTasks =
        tasks.filter(task => task.completed).length;

    const totalDSA = dsa.length;
    const totalSkills = skills.length;

    // Basic preparation score
    let taskScore = totalTasks > 0
        ? (completedTasks / totalTasks) * 40
        : 0;

    let dsaScore = Math.min(totalDSA / 50, 1) * 30;

    let skillScore = Math.min(totalSkills / 10, 1) * 30;

    let readiness = Math.round(
        taskScore + dsaScore + skillScore
    );

    document.getElementById("readinessProgress")
        .style.width = readiness + "%";

    document.getElementById("readinessText")
        .textContent = readiness + "%";
}
// Load Student Profile

let studentProfile = JSON.parse(
    localStorage.getItem("studentProfile")
) || {
    name: "Student Name",
    email: "",
    college: "College Name",
    degree: "B.Tech",
    department: "Computer Science Engineering",
    year: "2027"
};


// Display Student Profile

function displayProfile() {

    document.getElementById("studentName").textContent =
        studentProfile.name;

    document.getElementById("studentDepartment").textContent =
        studentProfile.degree + " | " +
        studentProfile.department;

    document.getElementById("studentCollege").textContent =
        studentProfile.college;

    document.getElementById("studentYear").textContent =
        "Graduation Year: " + studentProfile.year;

    document.getElementById("profileAvatar").textContent =
        studentProfile.name.charAt(0).toUpperCase();

}


// Open Edit Profile

document.getElementById("editProfileBtn")
.addEventListener("click", function() {

    document.getElementById("profileFormPanel").hidden = false;

    document.getElementById("profileName").value =
        studentProfile.name;

    document.getElementById("profileEmail").value =
        studentProfile.email;

    document.getElementById("profileCollege").value =
        studentProfile.college;

    document.getElementById("profileDegree").value =
        studentProfile.degree;

    document.getElementById("profileDepartment").value =
        studentProfile.department;

    document.getElementById("profileYear").value =
        studentProfile.year;

});


// Save Updated Profile

document.getElementById("profileForm")
.addEventListener("submit", function(e) {

    e.preventDefault();

    studentProfile = {

        name: document.getElementById("profileName").value.trim(),

        email: document.getElementById("profileEmail").value.trim(),

        college: document.getElementById("profileCollege").value.trim(),

        degree: document.getElementById("profileDegree").value.trim(),

        department: document.getElementById("profileDepartment").value,

        year: document.getElementById("profileYear").value

    };

    localStorage.setItem(
        "studentProfile",
        JSON.stringify(studentProfile)
    );

    displayProfile();

    document.getElementById("profileFormPanel").hidden = true;

    alert("Profile updated successfully!");

});


// Cancel Editing

document.getElementById("cancelProfileBtn")
.addEventListener("click", function() {

    document.getElementById("profileFormPanel").hidden = true;

});


// Initialize Profile

displayProfile();