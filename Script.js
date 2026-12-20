/* =========================
   1. LOAD SAVED TASKS
========================= */

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Support older tasks created in the previous version
tasks = tasks.map(task => ({
    ...task,
    priority: task.priority || "Medium",
    dueDate: task.dueDate || "",
    status: task.status || "Pending"
}));

let currentView = "all";


/* =========================
   2. GET HTML ELEMENTS
========================= */

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");

const searchInput = document.getElementById("searchInput");
const filterInput = document.getElementById("filterInput");

const emptyMessage = document.getElementById("emptyMessage");
const themeToggle = document.getElementById("themeToggle");


/* =========================
   3. SAVE TASKS
========================= */

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


/* =========================
   4. UPDATE STATISTICS
========================= */

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const pending = tasks.filter(
        task => task.status === "Pending"
    ).length;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("completedTasks").textContent = completed;

    // Calculate completion percentage
    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressText").textContent =
        percentage + "% completed";

    document.getElementById("progressBar").style.width =
        percentage + "%";
}


/* =========================
   5. FORMAT DUE DATE
========================= */

function formatDate(dateString) {

    if (!dateString) {
        return "No deadline";
    }

    const [year, month, day] = dateString.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


/* =========================
   6. DISPLAY TASKS
========================= */

function displayTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedPriority = filterInput.value;

    // Apply navigation, search and priority filters
    const filteredTasks = tasks.filter(task => {

        const matchesSearch = task.name
            .toLowerCase()
            .includes(searchText);

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        const matchesView =
            currentView === "all" ||
            task.status === (
                currentView === "pending"
                    ? "Pending"
                    : "Completed"
            );

        return matchesSearch && matchesPriority && matchesView;
    });

    // Show message if no tasks match
    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    // Create each task card
    filteredTasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";

        if (task.status === "Completed") {
            card.classList.add("completed-task");
        }

        // Task name
        const title = document.createElement("h3");
        title.textContent = task.name;

        // Task details
        const details = document.createElement("div");
        details.className = "task-details";

        // Priority badge
        const priority = document.createElement("span");
        priority.className =
            "priority-badge priority-" + task.priority.toLowerCase();

        priority.textContent = task.priority + " Priority";

        // Status badge
        const status = document.createElement("span");
        status.className = "task-status";
        status.textContent = task.status;

        // Due date
        const dueDate = document.createElement("span");
        dueDate.className = "due-date";
        dueDate.textContent = formatDate(task.dueDate);

        details.appendChild(priority);
        details.appendChild(status);
        details.appendChild(dueDate);

        // Complete / Pending button
        const statusButton = document.createElement("button");

        statusButton.textContent =
            task.status === "Completed"
                ? "Mark Pending"
                : "Complete";

        statusButton.addEventListener("click", () => {

            task.status =
                task.status === "Completed"
                    ? "Pending"
                    : "Completed";

            displayTasks();
        });

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {

            tasks = tasks.filter(
                item => item.id !== task.id
            );

            displayTasks();
        });

        // Add everything to the card
        card.appendChild(title);
        card.appendChild(details);
        card.appendChild(statusButton);
        card.appendChild(deleteButton);

        taskList.appendChild(card);
    });

    updateStats();
    saveTasks();
}


/* =========================
   7. ADD NEW TASK
========================= */

function addTask() {

    const taskName = taskInput.value.trim();

    const taskPriority = priorityInput.value;

    const taskDueDate = dueDateInput.value;

    if (taskName === "") {
        alert("Please enter a task!");
        taskInput.focus();
        return;
    }

    // Create a new task
    const newTask = {
        id: Date.now(),
        name: taskName,
        status: "Pending",
        priority: taskPriority,
        dueDate: taskDueDate
    };

    tasks.push(newTask);

    // Clear input fields
    taskInput.value = "";
    priorityInput.value = "Medium";
    dueDateInput.value = "";

    // Show updated task list
    displayTasks();
}


/* =========================
   8. ADD TASK BUTTON
========================= */

addTaskBtn.addEventListener("click", addTask);


// Add task using Enter key
taskInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        addTask();
    }
});


/* =========================
   9. SEARCH TASKS
========================= */

searchInput.addEventListener("input", () => {
    displayTasks();
});


/* =========================
   10. FILTER BY PRIORITY
========================= */

filterInput.addEventListener("change", () => {
    displayTasks();
});


/* =========================
   11. SIDEBAR NAVIGATION
========================= */

const navigationLinks = document.querySelectorAll(
    ".sidebar nav a"
);

navigationLinks.forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        currentView = link.dataset.view;

        // Update active navigation link
        navigationLinks.forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

        // Update section heading
        const heading = document.getElementById("taskHeading");

        if (currentView === "pending") {
            heading.textContent = "Pending Tasks";
        } else if (currentView === "completed") {
            heading.textContent = "Completed Tasks";
        } else {
            heading.textContent = "My Tasks";
        }

        displayTasks();
    });
});


/* =========================
   12. DARK MODE
========================= */

function updateThemeButton() {

    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
}


// Load saved theme preference
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
}

updateThemeButton();


// Switch theme when clicked
themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(
        "theme",
        isDark ? "dark" : "light"
    );

    updateThemeButton();
});


/* =========================
   13. INITIAL DISPLAY
========================= */

displayTasks();
