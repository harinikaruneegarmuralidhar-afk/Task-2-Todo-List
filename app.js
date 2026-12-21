
/* ========================================
   TASKFLOW - INTERACTIVE TO-DO LIST
   Main JavaScript
======================================== */

// Get HTML elements
const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const count = document.getElementById("count");
const emptyMessage = document.getElementById("empty-message");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");

// Application state
let tasks = loadTasks();
let currentFilter = "all";


// ========================================
// 1. LOAD TASKS FROM LOCAL STORAGE
// ========================================

function loadTasks() {
    try {
        const storedTasks = localStorage.getItem("tasks");

        if (!storedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(storedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        return parsedTasks.filter(task =>
            task &&
            Number.isSafeInteger(task.id) &&
            typeof task.text === "string" &&
            typeof task.done === "boolean"
        );

    } catch (error) {
        console.error("Unable to load tasks:", error);
        return [];
    }
}


// ========================================
// 2. SAVE TASKS TO LOCAL STORAGE
// ========================================

function saveTasks() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (error) {
        console.error("Unable to save tasks:", error);
        alert("Unable to save tasks. Please check browser storage.");
    }
}


// ========================================
// 3. RENDER TASKS
// ========================================

function render() {

    list.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        if (currentFilter === "active") {
            return !task.done;
        }

        if (currentFilter === "done") {
            return task.done;
        }

        return true;
    });


    filteredTasks.forEach(task => {

        const li = document.createElement("li");

        li.dataset.id = task.id;
        li.className = task.done ? "done" : "";


        // Task text
        const label = document.createElement("span");

        label.textContent = task.text;


        // Complete / Undo button
        const toggleBtn = document.createElement("button");

        toggleBtn.type = "button";
        toggleBtn.textContent = task.done ? "Undo" : "Done";
        toggleBtn.dataset.action = "toggle";

        toggleBtn.setAttribute(
            "aria-label",
            `${task.done ? "Mark active" : "Mark complete"}: ${task.text}`
        );


        // Delete button
        const deleteBtn = document.createElement("button");

        deleteBtn.type = "button";
        deleteBtn.textContent = "Delete";
        deleteBtn.dataset.action = "delete";

        deleteBtn.setAttribute(
            "aria-label",
            `Delete task: ${task.text}`
        );


        // Add elements
        li.append(label, toggleBtn, deleteBtn);

        list.appendChild(li);

    });


    // Remaining task counter
    const remainingTasks = tasks.filter(task => !task.done).length;

    count.textContent = `${remainingTasks} ${remainingTasks === 1 ? "task" : "tasks"} left`;


    // Empty message
    if (filteredTasks.length === 0) {

        emptyMessage.hidden = false;

        if (tasks.length === 0) {
            emptyMessage.textContent = "No tasks yet. Add your first task!";
        } else if (currentFilter === "active") {
            emptyMessage.textContent = "No active tasks available.";
        } else if (currentFilter === "done") {
            emptyMessage.textContent = "No completed tasks yet.";
        }

    } else {

        emptyMessage.hidden = true;

    }


    // Clear completed button state
    clearCompletedBtn.disabled = !tasks.some(task => task.done);

}


// ========================================
// 4. ADD NEW TASK
// ========================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = input.value.trim();

    // Reject empty tasks
    if (!taskText) {
        input.focus();
        return;
    }

    // Create unique task ID
    let newId = Date.now();

    while (tasks.some(task => task.id === newId)) {
        newId++;
    }

    // Create new task
    const newTask = {
        id: newId,
        text: taskText,
        done: false
    };

    tasks.push(newTask);

    // Reset input
    input.value = "";

    currentFilter = "all";
    updateFilterButtons();

    saveTasks();
    render();

    input.focus();

});


// ========================================
// 5. COMPLETE AND DELETE TASKS
// EVENT DELEGATION
// ========================================

list.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button || !list.contains(button)) {
        return;
    }

    const li = button.closest("li");

    if (!li) {
        return;
    }

    const id = Number(li.dataset.id);

    const task = tasks.find(item => item.id === id);

    if (!task) {
        return;
    }


    // Complete / Undo task
    if (button.dataset.action === "toggle") {

        task.done = !task.done;

    }


    // Delete task
    else if (button.dataset.action === "delete") {

        tasks = tasks.filter(item => item.id !== id);

    }


    saveTasks();
    render();

});


// ========================================
// 6. FILTER TASKS
// ALL / ACTIVE / DONE
// ========================================

function updateFilterButtons() {

    filterButtons.forEach(button => {

        const isActive = button.dataset.filter === currentFilter;

        button.classList.toggle("active", isActive);

        button.setAttribute("aria-pressed", String(isActive));

    });

}


filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        updateFilterButtons();

        render();

    });

});


// ========================================
// 7. CLEAR COMPLETED TASKS
// ========================================

clearCompletedBtn.addEventListener("click", function() {

    tasks = tasks.filter(task => !task.done);

    saveTasks();

    render();

});


// ========================================
// 8. INITIALIZE APPLICATION
// ========================================

updateFilterButtons();

render();
