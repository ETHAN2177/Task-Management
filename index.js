import { tasks } from "./taskData.js";

const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const totalTask = document.getElementById("taskCount");
const filterButton = document.querySelector(".task-filters");
const submitButtonText = document.getElementById("submitButton");
const editCancel = document.getElementById("cancelEdit");

let editingId = null;
let action = "all";

//------------------------Local Storage----------------------------//
function loadTasks() {
  const savedTasks = localStorage.getItem("tasks");

  if (savedTasks !== null) {
    try {
      const parsedTasks = JSON.parse(savedTasks);

      if (Array.isArray(parsedTasks)) {
        tasks.splice(0, tasks.length, ...parsedTasks);
      }
    } catch (error) {
      console.error("Unable to load saved tasks:", error);
    }
  }
}
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
//---------------------------------End------------------------------------//
//-------------------------------Render Task Data-------------------------//
function renderTask(tasks) {
  const showTask = tasks.map(
    ({ title, priority, status, id }) => `
     <div class="task-item">
         <div class="task-info">
             <h3>${title}</h3>
             <div class="task-meta">
                 <span class="priority">${priority}</span>
                 <span class="task-status ${status}">${status}</span>
             </div>
         </div>
         <div class="task-actions">
             <button class="toggle-btn" data-id="${id}">
                 ${status === "pending" ? "Complete" : "Pending"}
             </button>

             <button class="edit-btn" data-id="${id}">
                 Edit
             </button>

             <button class="delete-btn" data-id="${id}">
                 Delete
             </button>
         </div>
     </div>
   `,
  );

  taskList.innerHTML = showTask.join("");
  totalTask.textContent = `${tasks.length} tasks`;
}
//*****************************************End*************************************//

//----------------------Render Current Filtered View---------------------//
function renderCurrentView() {
  let result = [...tasks];

  if (action !== "all") {
    result = result.filter((task) => task.status === action);
  }

  renderTask(result);
}
//*****************************************End*************************************//

//----------------------Submit Button and Edit Button Logic--------------------------------//
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const rawName = taskTitle.value.trim();

  if (!rawName) return;

  const refineTitleName = rawName
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

  if (editingId !== null) {
    const index = tasks.findIndex((i) => i.id === editingId);

    if (index !== -1) {
      tasks[index] = {
        ...tasks[index],
        title: refineTitleName,
        priority: taskPriority.value,
      };

      submitButtonText.textContent = "Add Task";
      taskTitle.value = "";
      taskPriority.value = "low";
      editingId = null;
      editCancel.hidden = true;
      saveTasks();
    }
  } else {
    let id;

    do {
      id = Math.floor(Math.random() * 100) + 1;
    } while (tasks.some((i) => i.id === id));

    const priorityState = taskPriority.value;

    tasks.unshift({
      id: id,
      title: refineTitleName,
      priority: priorityState,
      status: "pending",
    });
    saveTasks();
    taskPriority.value = "low";
    taskTitle.value = "";
  }

  renderCurrentView();
});
//********************************************End*************************************//

//---------------------------Catch Data From Buttons------------------//
taskList.addEventListener("click", function (event) {
  const button = event.target.closest(".toggle-btn");
  const editButton = event.target.closest(".edit-btn");
  const deleteButton = event.target.closest(".delete-btn");

  if (button) {
    const actionId = Number(button.dataset.id);
    const findtask = tasks.find((i) => i.id === actionId);

    if (findtask) {
      findtask.status = findtask.status === "pending" ? "completed" : "pending";
      saveTasks();
    }
  }

  if (editButton) {
    const idToEdit = Number(editButton.dataset.id);
    editingId = idToEdit;

    const findTask = tasks.find((i) => i.id === idToEdit);

    if (findTask) {
      taskPriority.value = findTask.priority;
      taskTitle.value = findTask.title;
      submitButtonText.textContent = "Submit Change";
      editCancel.hidden = false;
    }
  }

  if (deleteButton) {
    const idToDelete = Number(deleteButton.dataset.id);
    const index = tasks.findIndex((i) => i.id === idToDelete);

    if (index !== -1) {
      tasks.splice(index, 1);
      saveTasks();
    }

    if (editingId === idToDelete) {
      editingId = null;
      taskTitle.value = "";
      taskPriority.value = "low";
      submitButtonText.textContent = "Add Task";
      editCancel.hidden = true;
    }
  }

  renderCurrentView();
});
//*********************************End************************************//

//=================================Filter function===================================//
function applyAllFilter(selectedAction) {
  action = selectedAction;

  const buttons = {
    all: `
      <button class="filter-btn active" data-filter="all">All</button>
      <button class="filter-btn" data-filter="pending">Pending</button>
      <button class="filter-btn" data-filter="completed">Completed</button>
    `,

    pending: `
      <button class="filter-btn" data-filter="all">All</button>
      <button class="filter-btn active" data-filter="pending">Pending</button>
      <button class="filter-btn" data-filter="completed">Completed</button>
    `,

    completed: `
      <button class="filter-btn" data-filter="all">All</button>
      <button class="filter-btn" data-filter="pending">Pending</button>
      <button class="filter-btn active" data-filter="completed">Completed</button>
    `,
  };

  filterButton.innerHTML = buttons[action];
  renderCurrentView();
}

filterButton.addEventListener("click", function (event) {
  const button = event.target.closest(".filter-btn");

  if (!button) return;

  action = button.dataset.filter;
  applyAllFilter(action);
});
//------------------------------------------End-----------------------------------------//

//----------------------------------------Cancel Edit------------------------------------//
editCancel.addEventListener("click", function () {
  editCancel.hidden = true;
  taskTitle.value = "";
  taskPriority.value = "low";
  submitButtonText.textContent = "Add Task";
  editingId = null;
});
//**************************************************************************************//
loadTasks();
renderCurrentView();
