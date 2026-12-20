let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateStats() {
    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => task.status === "Pending").length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.status === "Completed").length;
}

function displayTasks() {
    taskList.innerHTML = "";

    tasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-card";

        const title = document.createElement("h3");
        title.textContent = task.name;

        const status = document.createElement("span");
        status.textContent = task.status;

        const statusButton = document.createElement("button");
        statusButton.textContent =
            task.status === "Completed" ? "Mark Pending" : "Complete";

        statusButton.addEventListener("click", () => {
            task.status =
                task.status === "Completed" ? "Pending" : "Completed";

            displayTasks();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter(item => item.id !== task.id);
            displayTasks();
        });

        card.appendChild(title);
        card.appendChild(status);
        card.appendChild(statusButton);
        card.appendChild(deleteButton);

        taskList.appendChild(card);
    });

    updateStats();
    saveTasks();
}

function addTask() {
    const taskName = taskInput.value.trim();

    if (taskName === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        id: Date.now(),
        name: taskName,
        status: "Pending"
    });

    taskInput.value = "";
    displayTasks();
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTask();
    }
});

displayTasks();


