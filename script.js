// DOM elements
const taskInput = document.getElementById("taskInput");
const taskDueDate = document.getElementById("taskDueDate");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const totalTasksSpan =
    document.getElementById("totalTasks");
const completedTasksSpan = document.getElementById(
    "completedTasks"
);

// Task array to store all tasks
let tasks = [];
let currentlyEditingId = null;

// Initialize the app
function init() {
    // Set minimum datetime to current time
    const now = new Date();
    taskDueDate.min = now.toISOString().slice(0, 16);

    loadTasks();
    renderTasks();
    updateStats();

    // Start countdown timer
    setInterval(updateCountdowns, 1000);

    // Event listeners
    addBtn.addEventListener("click", handleAddOrUpdate);
    taskInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            handleAddOrUpdate();
        }
    });
}

// Load tasks from localStorage
function loadTasks() {
    const storedTasks = localStorage.getItem("todoTasks");
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem(
        "todoTasks",
        JSON.stringify(tasks)
    );
}

// Handle both adding and updating tasks
function handleAddOrUpdate() {
    if (currentlyEditingId) {
        updateTask(currentlyEditingId);
    } else {
        addTask();
    }
}

// Calculate time remaining
function getTimeRemaining(dueDate) {
    const now = new Date();
    const due = new Date(dueDate);
    const diff = due - now;

    if (diff <= 0) {
        return { overdue: true, text: "Overdue!" };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
        (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    const minutes = Math.floor(
        (diff % (1000 * 60 * 60)) / (1000 * 60)
    );
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (days > 0) {
        return {
            overdue: false,
            text: `${days}d ${hours}h left`,
        };
    } else if (hours > 0) {
        return {
            overdue: false,
            text: `${hours}h ${minutes}m left`,
        };
    } else {
        return {
            overdue: false,
            text: `${minutes}m ${seconds}s left`,
        };
    }
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

// Update all countdown timers
function updateCountdowns() {
    const timeElements = document.querySelectorAll(
        ".time-remaining"
    );
    timeElements.forEach((element) => {
        const dueDate = element.getAttribute("data-due");
        const timeRemaining = getTimeRemaining(dueDate);

        element.textContent = timeRemaining.text;
        if (timeRemaining.overdue) {
            element.className =
                "time-remaining text-danger small";
        } else {
            element.className =
                "time-remaining text-warning small";
        }
    });
}

// Add a new task
function addTask() {
    const taskText = taskInput.value.trim();
    const dueDateValue = taskDueDate.value;

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    if (dueDateValue === "") {
        alert("Please set a due date and time!");
        return;
    }

    const now = new Date();
    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        dueDate: dueDateValue,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    updateStats();

    // Clear inputs
    taskInput.value = "";
    taskDueDate.value = "";
    taskInput.focus();
}

// Update an existing task
function updateTask(id) {
    const taskText = taskInput.value.trim();
    const dueDateValue = taskDueDate.value;

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    if (dueDateValue === "") {
        alert("Please set a due date and time!");
        return;
    }

    tasks = tasks.map((task) => {
        if (task.id === id) {
            return {
                ...task,
                text: taskText,
                dueDate: dueDateValue,
                updatedAt: new Date().toISOString(),
            };
        }
        return task;
    });

    saveTasks();
    renderTasks();
    updateStats();

    // Reset editing state
    resetEditingState();
}

// Start editing a task
function startEditing(id) {
    const task = tasks.find((task) => task.id === id);
    if (task) {
        taskInput.value = task.text;
        taskDueDate.value = task.dueDate;
        taskInput.focus();
        currentlyEditingId = id;
        addBtn.textContent = "Update Task";
        addBtn.classList.remove("btn-primary");
        addBtn.classList.add("btn-success");
        taskInput.placeholder = "Edit your task...";
    }
}

// Reset editing state
function resetEditingState() {
    currentlyEditingId = null;
    taskInput.value = "";
    taskDueDate.value = "";
    addBtn.textContent = "Add Task";
    addBtn.classList.remove("btn-success");
    addBtn.classList.add("btn-primary");
    taskInput.placeholder = "Enter a new task...";

    // Reset due date min to current time
    const now = new Date();
    taskDueDate.min = now.toISOString().slice(0, 16);
}

// Toggle task completion status
function toggleTask(id) {
    tasks = tasks.map((task) => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed,
                updatedAt: new Date().toISOString(),
            };
        }
        return task;
    });

    saveTasks();
    renderTasks();
    updateStats();
}

// Delete a task
function deleteTask(id) {
    if (
        confirm(
            "Are you sure you want to delete this task?"
        )
    ) {
        tasks = tasks.filter((task) => task.id !== id);
        saveTasks();
        renderTasks();
        updateStats();

        // If we're deleting the task we're currently editing, cancel editing
        if (currentlyEditingId === id) {
            resetEditingState();
        }
    }
}

// Export tasks to JSON file
function exportTasks() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], {
        type: "application/json",
    });

    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download =
        "todo-tasks-" +
        new Date().toISOString().slice(0, 10) +
        ".json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Import tasks from JSON file
function importTasks(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const importedTasks = JSON.parse(
                e.target.result
            );

            // Validate the imported data
            if (!Array.isArray(importedTasks)) {
                throw new Error(
                    "Invalid file format: Expected an array of tasks"
                );
            }

            // Check if we should merge or replace
            if (tasks.length > 0) {
                const shouldMerge = confirm(
                    "Do you want to merge the imported tasks with your current tasks?\n\n" +
                        'Click "OK" to merge, or "Cancel" to replace all current tasks.'
                );

                if (shouldMerge) {
                    // Merge tasks, avoiding duplicates by ID
                    const existingIds = new Set(
                        tasks.map((task) => task.id)
                    );
                    const newTasks = importedTasks.filter(
                        (task) => !existingIds.has(task.id)
                    );
                    tasks = [...tasks, ...newTasks];
                } else {
                    // Replace all tasks
                    tasks = importedTasks;
                }
            } else {
                // No existing tasks, just import
                tasks = importedTasks;
            }

            saveTasks();
            renderTasks();
            updateStats();
            alert("Tasks imported successfully!");
        } catch (error) {
            alert(
                "Error importing tasks: " + error.message
            );
        }
    };

    reader.readAsText(file);

    // Reset the file input
    event.target.value = "";
}

// Render all tasks
function renderTasks() {
    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="text-center py-4">
                <i class="bi bi-clipboard-x display-1 text-muted"></i>
                <h3 class="mt-3 text-muted">No tasks yet</h3>
                <p class="text-muted">Add a task above to get started!</p>
            </div>
        `;
        return;
    }

    taskList.innerHTML = "";

    tasks.forEach((task) => {
        const timeRemaining = getTimeRemaining(
            task.dueDate
        );
        const taskItem = document.createElement("li");
        taskItem.className = `mb-3 ${
            task.completed
                ? "bg-light text-muted"
                : "bg-white"
        } border rounded`;

        taskItem.innerHTML = `
            <div class="p-3">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div class="flex-grow-1 me-3">
                        <div class="d-flex align-items-center">
                            <span class="${
                                task.completed
                                    ? "text-decoration-line-through text-muted"
                                    : "fs-6"
                            } me-2">${task.text}</span>
                            ${
                                task.completed
                                    ? '<span class="badge bg-success">Completed</span>'
                                    : ""
                            }
                        </div>
                        <div class="mt-2">
                            <small class="text-muted">
                                <i class="bi bi-calendar-event me-1"></i>
                                Due: ${formatDate(
                                    task.dueDate
                                )}
                            </small>
                            <br>
                            <small class="${
                                timeRemaining.overdue
                                    ? "text-danger"
                                    : "text-warning"
                            }">
                                <i class="bi bi-clock me-1"></i>
                                <span class="time-remaining" data-due="${
                                    task.dueDate
                                }">${
            timeRemaining.text
        }</span>
                            </small>
                        </div>
                    </div>
                    <div>
                        <button class="btn ${
                            task.completed
                                ? "btn-warning"
                                : "btn-success"
                        } btn-sm me-1">
                            ${
                                task.completed
                                    ? "Undo"
                                    : "Complete"
                            }
                        </button>
                        <button class="btn btn-info btn-sm me-1">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-danger btn-sm">Delete</button>
                    </div>
                </div>
            </div>
        `;

        // Add event listeners to buttons
        const completeBtn = taskItem.querySelector(
            ".btn-success, .btn-warning"
        );
        const editBtn = taskItem.querySelector(".btn-info");
        const deleteBtn =
            taskItem.querySelector(".btn-danger");

        completeBtn.addEventListener("click", () =>
            toggleTask(task.id)
        );
        editBtn.addEventListener("click", () =>
            startEditing(task.id)
        );
        deleteBtn.addEventListener("click", () =>
            deleteTask(task.id)
        );

        taskList.appendChild(taskItem);
    });
}

// Update task statistics
function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(
        (task) => task.completed
    ).length;

    totalTasksSpan.textContent = `Total: ${totalTasks} task${
        totalTasks !== 1 ? "s" : ""
    }`;
    completedTasksSpan.textContent = `Completed: ${completedTasks}`;
}

// Initialize the app when the DOM is loaded
document.addEventListener("DOMContentLoaded", init);

// Add event listeners for import/export buttons
document.addEventListener("DOMContentLoaded", function () {
    document
        .getElementById("exportBtn")
        .addEventListener("click", exportTasks);
    document
        .getElementById("importBtn")
        .addEventListener("click", function () {
            document.getElementById("importFile").click();
        });
    document
        .getElementById("importFile")
        .addEventListener("change", importTasks);
});
