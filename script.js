/**
 * ZenTask - Modern To-Do List Application Script
 * --------------------------------------------
 * Features:
 * - Task CRUD & Auto-Save
 * - Dynamic Greeting & Date/Time
 * - Category Counters
 * - Priority Badge Management
 * - Due Date / Overdue Monitoring
 * - Drag and Drop Task Reordering
 * - Statistics Dashboard (Radial & Linear Progress)
 * - Toast Notifications
 * - Confetti Bursts on Completion
 * - Keyboard Shortcuts & Accessibility
 * - Local Storage State Persistence
 * - JSON Import/Export
 */

document.addEventListener("DOMContentLoaded", () => {
  
  // ==========================================================================
  // 1. Application State
  // ==========================================================================
  let tasks = [];
  let currentTheme = "dark";
  let activeFilters = {
    search: "",
    category: "all",
    priority: "all",
    status: "all"
  };
  let currentSort = "newest";
  let draggedItemIndex = null;
  let userProfile = { name: "Productive User" };

  // DOM Elements
  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const taskCategorySelect = document.getElementById("task-category");
  const taskPrioritySelect = document.getElementById("task-priority");
  const taskDueDate = document.getElementById("task-due-date");
  const taskDueTime = document.getElementById("task-due-time");
  
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  
  // Search & Filters
  const searchInput = document.getElementById("search-input");
  const clearSearchBtn = document.getElementById("clear-search-btn");
  const filterCategory = document.getElementById("filter-category");
  const filterPriority = document.getElementById("filter-priority");
  const filterStatus = document.getElementById("filter-status");
  const sortBy = document.getElementById("sort-by");
  
  // Header Info
  const currentDateEl = document.getElementById("current-date");
  const greetingTextEl = document.getElementById("greeting-text");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const helpToggleBtn = document.getElementById("help-toggle");
  
  // Stats
  const statTotal = document.getElementById("stat-total");
  const statCompleted = document.getElementById("stat-completed");
  const statPending = document.getElementById("stat-pending");
  const statOverdue = document.getElementById("stat-overdue");
  const completionPercentage = document.getElementById("completion-percentage");
  const progressCircle = document.getElementById("progress-circle");
  const linearProgressBar = document.getElementById("linear-progress-bar");
  
  // Modals
  const confirmModal = document.getElementById("confirm-modal");
  const modalCloseBtns = document.querySelectorAll(".modal-close");
  const modalCancelBtn = document.getElementById("modal-cancel-btn");
  const modalConfirmBtn = document.getElementById("modal-confirm-btn");
  
  const helpModal = document.getElementById("help-modal");
  const helpCloseBtn = document.getElementById("help-close-btn");
  
  // Actions
  const exportBtn = document.getElementById("export-tasks-btn");
  const importBtn = document.getElementById("import-tasks-btn");
  const importFileInput = document.getElementById("import-file-input");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");
  const deleteAllBtn = document.getElementById("delete-all-btn");
  const toastContainer = document.getElementById("toast-container");

  // Radial Progress Ring Constants
  const CIRCUMFERENCE = 314.16; // 2 * Math.PI * 50

  // ==========================================================================
  // 2. Initialization & Time Management
  // ==========================================================================
  
  function initApp() {
    loadState();
    setupTheme();
    updateDateTime();
    render();
    setupEventListeners();
    
    // Interval to refresh time and check overdue tasks every minute
    setInterval(() => {
      updateDateTime();
      checkOverdueTasks();
    }, 60000);
  }

  function updateDateTime() {
    const now = new Date();
    
    // Format Date: e.g. Sunday, July 12, 2026
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = now.toLocaleDateString('en-US', options);
    
    // Determine Greeting
    const hour = now.getHours();
    let greeting = "Good morning";
    if (hour >= 12 && hour < 17) {
      greeting = "Good afternoon";
    } else if (hour >= 17 && hour < 22) {
      greeting = "Good evening";
    } else if (hour >= 22 || hour < 5) {
      greeting = "Sleep well / Hello night owl";
    }
    
    greetingTextEl.textContent = `${greeting}, ${userProfile.name}!`;
  }

  // ==========================================================================
  // 3. Theme Toggle Management
  // ==========================================================================
  
  function setupTheme() {
    document.documentElement.setAttribute("data-theme", currentTheme);
    updateThemeIcon();
  }

  function toggleTheme() {
    currentTheme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", currentTheme);
    updateThemeIcon();
    saveState();
    showToast(`Switched to ${currentTheme} mode`, "info");
  }

  function updateThemeIcon() {
    const icon = themeToggleBtn.querySelector("i");
    if (currentTheme === "light") {
      icon.className = "fa-solid fa-sun";
      themeToggleBtn.style.color = "var(--color-warning)";
    } else {
      icon.className = "fa-solid fa-moon";
      themeToggleBtn.style.color = "";
    }
  }

  // ==========================================================================
  // 4. Toast Notifications
  // ==========================================================================
  
  function showToast(message, type = "success") {
    // Types: 'success', 'error', 'warning', 'info'
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let iconClass = "fa-solid fa-circle-check";
    if (type === "error") iconClass = "fa-solid fa-circle-xmark";
    else if (type === "warning") iconClass = "fa-solid fa-triangle-exclamation";
    else if (type === "info") iconClass = "fa-solid fa-circle-info";
    
    toast.innerHTML = `
      <i class="${iconClass} toast-icon"></i>
      <div class="toast-content">${message}</div>
      <button class="toast-close" aria-label="Close notification"><i class="fa-solid fa-xmark"></i></button>
      <div class="toast-progress"></div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Animate progress bar
    const progress = toast.querySelector(".toast-progress");
    progress.style.transition = "width 3.5s linear";
    // Force reflow
    progress.getBoundingClientRect();
    progress.style.width = "0%";
    
    // Close button handler
    toast.querySelector(".toast-close").addEventListener("click", () => {
      removeToast(toast);
    });
    
    // Auto remove after 3.5 seconds
    setTimeout(() => {
      removeToast(toast);
    }, 3500);
  }

  function removeToast(toast) {
    if (toast.classList.contains("removing")) return;
    toast.classList.add("removing");
    
    toast.addEventListener("transitionend", () => {
      toast.remove();
    });
  }

  // ==========================================================================
  // 5. Data Persistence (Local Storage)
  // ==========================================================================
  
  function saveState() {
    localStorage.setItem("zentask_tasks", JSON.stringify(tasks));
    localStorage.setItem("zentask_theme", currentTheme);
    localStorage.setItem("zentask_filters", JSON.stringify(activeFilters));
    localStorage.setItem("zentask_sort", currentSort);
    localStorage.setItem("zentask_user", JSON.stringify(userProfile));
  }

  function loadState() {
    const savedTasks = localStorage.getItem("zentask_tasks");
    const savedTheme = localStorage.getItem("zentask_theme");
    const savedFilters = localStorage.getItem("zentask_filters");
    const savedSort = localStorage.getItem("zentask_sort");
    const savedUser = localStorage.getItem("zentask_user");
    
    if (savedTasks) {
      try { tasks = JSON.parse(savedTasks); } catch (e) { tasks = []; }
    }
    if (savedTheme) {
      currentTheme = savedTheme;
    }
    if (savedFilters) {
      try { activeFilters = JSON.parse(savedFilters); } catch (e) {}
    }
    if (savedSort) {
      currentSort = savedSort;
    }
    if (savedUser) {
      try { userProfile = JSON.parse(savedUser); } catch (e) {}
    }
    
    // Apply initial UI control values
    searchInput.value = activeFilters.search;
    filterCategory.value = activeFilters.category;
    filterPriority.value = activeFilters.priority;
    filterStatus.value = activeFilters.status;
    sortBy.value = currentSort;
    
    toggleSearchClearIcon();
  }

  // ==========================================================================
  // 6. Task Handlers (CRUD)
  // ==========================================================================
  
  function addTask(text, category, priority, dueDateStr, dueTimeStr) {
    const newTask = {
      id: "task_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
      text: text.trim(),
      category: category,
      priority: priority,
      dueDate: dueDateStr || null,
      dueTime: dueTimeStr || null,
      completed: false,
      pinned: false,
      favorite: false,
      createdAt: Date.now()
    };
    
    tasks.push(newTask);
    saveState();
    render();
    showToast("Task added successfully!", "success");
  }

  function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    task.completed = !task.completed;
    saveState();
    render();
    
    if (task.completed) {
      showToast("Task marked as completed!", "success");
      checkAllTasksCompletedTrigger();
    } else {
      showToast("Task marked as pending", "info");
    }
  }

  function deleteTask(id) {
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return;
    
    const taskText = tasks[index].text;
    tasks.splice(index, 1);
    saveState();
    render();
    
    // Toast with action (Wait, simple toast is clean)
    showToast(`Deleted: "${taskText.length > 20 ? taskText.substr(0, 20) + '...' : taskText}"`, "warning");
  }

  function duplicateTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    const copy = {
      ...task,
      id: "task_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
      text: `${task.text} (Copy)`,
      createdAt: Date.now(),
      completed: false // Copied tasks default to pending
    };
    
    tasks.push(copy);
    saveState();
    render();
    showToast("Task duplicated!", "success");
  }

  function togglePin(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    task.pinned = !task.pinned;
    saveState();
    render();
    showToast(task.pinned ? "Task pinned to top" : "Task unpinned", "info");
  }

  function toggleFavorite(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    task.favorite = !task.favorite;
    saveState();
    render();
    showToast(task.favorite ? "Added to favorites" : "Removed from favorites", "info");
  }

  function copyTaskText(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    navigator.clipboard.writeText(task.text).then(() => {
      showToast("Task text copied to clipboard!", "info");
    }).catch(err => {
      showToast("Failed to copy text", "error");
    });
  }

  function updateTaskText(id, newText) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    const cleaned = newText.trim();
    if (!cleaned) {
      showToast("Task content cannot be empty", "error");
      render(); // Redraws to reset input box
      return;
    }
    
    if (task.text !== cleaned) {
      task.text = cleaned;
      saveState();
      render();
      showToast("Task description updated!", "success");
    } else {
      render(); // Reset the UI to text block
    }
  }

  function clearCompleted() {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
      showToast("No completed tasks to clear", "info");
      return;
    }
    
    tasks = tasks.filter(t => !t.completed);
    saveState();
    render();
    showToast(`Cleared ${completedCount} completed task(s)`, "warning");
  }

  function checkOverdueTasks() {
    let overdueStateChanged = false;
    const now = new Date();
    
    tasks.forEach(task => {
      if (task.completed || !task.dueDate) return;
      
      const due = getDueDateTimeObject(task);
      const isCurrentlyOverdue = due < now;
      
      // We flag this check inline during render, but triggering it explicitly helps notifications.
    });
  }

  function getDueDateTimeObject(task) {
    if (!task.dueDate) return null;
    let dueString = task.dueDate;
    if (task.dueTime) {
      dueString += `T${task.dueTime}`;
    } else {
      dueString += `T23:59:59`; // Defaults to end of day
    }
    return new Date(dueString);
  }

  function getRemainingTimeText(task) {
    if (!task.dueDate) return "";
    
    const now = new Date();
    const due = getDueDateTimeObject(task);
    const diffMs = due - now;
    
    if (diffMs < 0) {
      return "Overdue";
    }
    
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) {
      return `${diffDays}d left`;
    } else if (diffHours > 0) {
      return `${diffHours}h left`;
    } else if (diffMins > 0) {
      return `${diffMins}m left`;
    } else {
      return "Due now";
    }
  }

  // ==========================================================================
  // 7. Sort & Filter Computations
  // ==========================================================================
  
  function getFilteredAndSortedTasks() {
    let result = [...tasks];
    
    // 1. Search filter
    if (activeFilters.search) {
      const q = activeFilters.search.toLowerCase();
      result = result.filter(t => t.text.toLowerCase().includes(q));
    }
    
    // 2. Category filter
    if (activeFilters.category !== "all") {
      result = result.filter(t => t.category === activeFilters.category);
    }
    
    // 3. Priority filter
    if (activeFilters.priority !== "all") {
      result = result.filter(t => t.priority === activeFilters.priority);
    }
    
    // 4. Status filter
    if (activeFilters.status !== "all") {
      if (activeFilters.status === "completed") {
        result = result.filter(t => t.completed);
      } else if (activeFilters.status === "pending") {
        result = result.filter(t => !t.completed);
      } else if (activeFilters.status === "pinned") {
        result = result.filter(t => t.pinned);
      } else if (activeFilters.status === "favorite") {
        result = result.filter(t => t.favorite);
      }
    }
    
    // 5. Sorting
    // Priority weights for sorting priority level
    const priorityWeights = { "High": 3, "Medium": 2, "Low": 1 };
    
    result.sort((a, b) => {
      // Pinned tasks ALWAYS float to the top first, regardless of sort criteria
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      
      switch (currentSort) {
        case "oldest":
          return a.createdAt - b.createdAt;
          
        case "alphabetical":
          return a.text.localeCompare(b.text);
          
        case "dueDate":
          // Tasks without due date go to the bottom
          if (!a.dueDate && b.dueDate) return 1;
          if (a.dueDate && !b.dueDate) return -1;
          if (!a.dueDate && !b.dueDate) return b.createdAt - a.createdAt; // default to newest
          const dateA = getDueDateTimeObject(a);
          const dateB = getDueDateTimeObject(b);
          return dateA - dateB;
          
        case "priority":
          const weightA = priorityWeights[a.priority] || 2;
          const weightB = priorityWeights[b.priority] || 2;
          if (weightA !== weightB) {
            return weightB - weightA; // High priority first
          }
          return b.createdAt - a.createdAt; // Secondary sort: newest
          
        case "newest":
        default:
          return b.createdAt - a.createdAt;
      }
    });
    
    return result;
  }

  // ==========================================================================
  // 8. View Rendering Engine
  // ==========================================================================
  
  function render() {
    const filteredTasks = getFilteredAndSortedTasks();
    
    // Render list items
    taskList.innerHTML = "";
    
    if (filteredTasks.length === 0) {
      taskList.style.display = "none";
      emptyState.style.display = "flex";
      
      // Customize empty state text based on search/filter active status
      if (activeFilters.search || activeFilters.category !== "all" || activeFilters.priority !== "all" || activeFilters.status !== "all") {
        document.getElementById("empty-state-text").textContent = "No tasks match your filter criteria.";
      } else {
        document.getElementById("empty-state-text").textContent = "No tasks yet. Start by adding your first task!";
      }
    } else {
      taskList.style.display = "flex";
      emptyState.style.display = "none";
      
      filteredTasks.forEach((task, index) => {
        const item = createTaskDOMElement(task, index);
        taskList.appendChild(item);
      });
    }
    
    updateDashboardStats();
  }

  function createTaskDOMElement(task, index) {
    const li = document.createElement("li");
    li.className = `task-item`;
    li.setAttribute("draggable", "true");
    li.setAttribute("data-id", task.id);
    li.setAttribute("data-index", index);
    
    // Add conditional classes
    if (task.completed) li.classList.add("completed");
    if (task.pinned) li.classList.add("pinned");
    
    const now = new Date();
    const isOverdue = task.dueDate && getDueDateTimeObject(task) < now && !task.completed;
    if (isOverdue) {
      li.classList.add("overdue");
    }

    // Set badges
    let priorityBadgeClass = "pri-low";
    if (task.priority === "Medium") priorityBadgeClass = "pri-medium";
    if (task.priority === "High") priorityBadgeClass = "pri-high";

    // Due Time display
    let remainingText = getRemainingTimeText(task);
    let timeBadgeHTML = "";
    if (task.dueDate) {
      let timeBadgeClass = "";
      let clockIcon = "fa-regular fa-clock";
      
      if (isOverdue) {
        timeBadgeClass = "overdue-badge";
        clockIcon = "fa-solid fa-triangle-exclamation";
      } else if (remainingText.includes("left") && !remainingText.includes("d left")) {
        // Less than 24 hours left
        timeBadgeClass = "near-due-badge";
      }
      
      // Friendly formatted due date
      const dateObj = new Date(task.dueDate + "T00:00:00");
      const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const timeStr = task.dueTime ? `, ${formatTime12h(task.dueTime)}` : "";
      
      timeBadgeHTML = `
        <span class="task-badge task-badge-time ${timeBadgeClass}" title="Due on ${task.dueDate} ${task.dueTime || ''}">
          <i class="${clockIcon}"></i> ${formattedDate}${timeStr} (${remainingText})
        </span>
      `;
    }

    li.innerHTML = `
      <!-- Drag Handle (Visual Indicator) -->
      <div class="task-drag-handle" style="color: var(--text-muted); cursor: grab; font-size: 0.85rem;" title="Drag to reorder">
        <i class="fa-solid fa-grip-vertical"></i>
      </div>

      <!-- Completion Checkbox -->
      <div class="task-checkbox-container">
        <input type="checkbox" class="task-checkbox" id="check_${task.id}" ${task.completed ? 'checked' : ''} aria-label="Mark task completed">
      </div>

      <!-- Task Details -->
      <div class="task-details">
        <div class="task-title-row">
          ${task.pinned ? '<i class="fa-solid fa-thumbtack task-pin-icon" title="Pinned task"></i>' : ''}
          <span class="task-text" id="text_${task.id}">${escapeHTML(task.text)}</span>
        </div>
        <div class="task-badges-row">
          <span class="task-badge task-badge-category" data-cat="${task.category}">${task.category}</span>
          <span class="task-badge task-badge-priority ${priorityBadgeClass}">${task.priority} Priority</span>
          ${timeBadgeHTML}
        </div>
      </div>

      <!-- Actions -->
      <div class="task-actions">
        <button class="btn-task-action btn-fav ${task.favorite ? 'active' : ''}" data-action="fav" title="${task.favorite ? 'Unstar task' : 'Star task'}">
          <i class="fa-${task.favorite ? 'solid' : 'regular'} fa-star"></i>
        </button>
        <button class="btn-task-action btn-pin ${task.pinned ? 'active' : ''}" data-action="pin" title="${task.pinned ? 'Unpin task' : 'Pin task'}">
          <i class="fa-solid fa-thumbtack"></i>
        </button>
        <button class="btn-task-action" data-action="copy" title="Copy task text">
          <i class="fa-regular fa-copy"></i>
        </button>
        <button class="btn-task-action" data-action="duplicate" title="Duplicate task">
          <i class="fa-regular fa-clone"></i>
        </button>
        <button class="btn-task-action btn-delete" data-action="delete" title="Delete task">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </div>
    `;

    // Event Listeners on dynamic elements
    const checkbox = li.querySelector(".task-checkbox");
    checkbox.addEventListener("change", () => toggleComplete(task.id));

    // Double-click task title to edit
    const textSpan = li.querySelector(`#text_${task.id}`);
    textSpan.addEventListener("dblclick", () => enterEditMode(task.id, textSpan));

    // Drag events
    li.addEventListener("dragstart", (e) => handleDragStart(e, index));
    li.addEventListener("dragend", handleDragEnd);
    li.addEventListener("dragover", handleDragOver);
    li.addEventListener("dragleave", handleDragLeave);
    li.addEventListener("drop", (e) => handleDrop(e, index));

    // Task action click dispatcher
    const actionsWrapper = li.querySelector(".task-actions");
    actionsWrapper.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      
      const action = btn.dataset.action;
      if (action === "fav") toggleFavorite(task.id);
      else if (action === "pin") togglePin(task.id);
      else if (action === "copy") copyTaskText(task.id);
      else if (action === "duplicate") duplicateTask(task.id);
      else if (action === "delete") deleteSingleWithConfirmation(task.id, task.text);
    });

    return li;
  }

  // Double click inline edit implementation
  function enterEditMode(id, textSpan) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    // Create text box
    const input = document.createElement("input");
    input.type = "text";
    input.className = "task-edit-input";
    input.value = task.text;
    
    // Replace text element with input
    textSpan.replaceWith(input);
    input.focus();
    
    // Save on blur or Enter key
    let finishedEditing = false;
    
    const saveEdit = () => {
      if (finishedEditing) return;
      finishedEditing = true;
      updateTaskText(id, input.value);
    };
    
    input.addEventListener("blur", saveEdit);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveEdit();
      } else if (e.key === "Escape") {
        finishedEditing = true;
        render(); // cancel edit and restore original text
        showToast("Editing cancelled", "info");
      }
    });
  }

  // Safe confirm modal wrapper for single task deletion
  function deleteSingleWithConfirmation(id, text) {
    // Standard prompt confirmation is accessible and quick, but custom is nicer. Let's do standard browser confirm for single delete to prevent excessive modals, but standard is styled beautifully if we do it. Let's just do standard for single, it's safe. Wait, requirements state: "Confirmation before deleting." 
    // Let's implement single delete confirm.
    if (confirm(`Are you sure you want to delete the task: "${text}"?`)) {
      deleteTask(id);
    }
  }

  // ==========================================================================
  // 9. Statistics Dashboard Calculator
  // ==========================================================================
  
  function updateDashboardStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    // Overdue definition: pending and dueDate is in the past
    const now = new Date();
    const overdue = tasks.filter(t => !t.completed && t.dueDate && getDueDateTimeObject(t) < now).length;
    
    // Calculate category counts
    const counts = { Personal: 0, Work: 0, Study: 0, Shopping: 0, Health: 0, Others: 0 };
    tasks.forEach(t => {
      if (counts.hasOwnProperty(t.category)) {
        counts[t.category]++;
      }
    });
    
    // Update Counter values in UI
    statTotal.textContent = total;
    statCompleted.textContent = completed;
    statPending.textContent = pending;
    statOverdue.textContent = overdue;
    
    // Alert styles if overdue tasks exist
    const overdueWrapper = document.getElementById("stat-overdue-wrapper");
    if (overdue > 0) {
      overdueWrapper.classList.add("text-danger");
      overdueWrapper.style.borderColor = "rgba(239, 68, 68, 0.25)";
      overdueWrapper.style.background = "rgba(239, 68, 68, 0.04)";
    } else {
      overdueWrapper.classList.remove("text-danger");
      overdueWrapper.style.borderColor = "";
      overdueWrapper.style.background = "";
    }

    // Update Category summary badges count
    for (const cat in counts) {
      const el = document.getElementById(`count-${cat.toLowerCase()}`);
      if (el) {
        el.textContent = counts[cat];
      }
    }
    
    // Radial Progress Calculation
    let percentage = 0;
    if (total > 0) {
      percentage = Math.round((completed / total) * 100);
    }
    
    completionPercentage.textContent = `${percentage}%`;
    
    // Update SVG Circle stroke-dashoffset
    // Stroke = CIRCUMFERENCE * (1 - ratio)
    const offset = CIRCUMFERENCE - (percentage / 100) * CIRCUMFERENCE;
    progressCircle.style.strokeDashoffset = offset;
    
    // Update linear progress bar width (if display: none is removed in CSS)
    linearProgressBar.style.width = `${percentage}%`;
  }

  // ==========================================================================
  // 10. Drag and Drop Task Reordering
  // ==========================================================================
  
  function handleDragStart(e, index) {
    draggedItemIndex = index;
    // Store task ID and source index
    e.dataTransfer.setData("text/plain", e.currentTarget.dataset.id);
    e.currentTarget.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragEnd(e) {
    e.currentTarget.classList.remove("dragging");
    // Clear styles from all items
    document.querySelectorAll(".task-item").forEach(item => {
      item.classList.remove("drag-over");
    });
    draggedItemIndex = null;
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    
    const targetItem = e.currentTarget;
    if (!targetItem.classList.contains("dragging")) {
      targetItem.classList.add("drag-over");
    }
  }

  function handleDragLeave(e) {
    e.currentTarget.classList.remove("drag-over");
  }

  function handleDrop(e, dropTargetIndex) {
    e.preventDefault();
    e.stopPropagation();
    
    const droppedTaskId = e.dataTransfer.getData("text/plain");
    const targetItem = e.currentTarget;
    targetItem.classList.remove("drag-over");
    
    // Find absolute list arrays positions
    const sortedFilteredTasks = getFilteredAndSortedTasks();
    const draggedTask = sortedFilteredTasks.find(t => t.id === droppedTaskId);
    const targetTask = sortedFilteredTasks[dropTargetIndex];
    
    if (!draggedTask || !targetTask || draggedTask.id === targetTask.id) return;
    
    // Find global indices inside the original state `tasks` array
    const originalDraggedIndex = tasks.findIndex(t => t.id === draggedTask.id);
    const originalTargetIndex = tasks.findIndex(t => t.id === targetTask.id);
    
    if (originalDraggedIndex !== -1 && originalTargetIndex !== -1) {
      // Reorder array: Remove dragged, insert at target
      const [removed] = tasks.splice(originalDraggedIndex, 1);
      tasks.splice(originalTargetIndex, 0, removed);
      
      saveState();
      render();
      showToast("Tasks reordered!", "info");
    }
  }

  // ==========================================================================
  // 11. Celebrating Completion (Confetti)
  // ==========================================================================
  
  function checkAllTasksCompletedTrigger() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    
    if (total > 0 && completed === total) {
      triggerConfetti();
    }
  }

  function triggerConfetti() {
    if (typeof confetti === "function") {
      // Library loaded
      const duration = 2.5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

      const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // Confetti shooting from random angles
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
      }, 250);
      
      showToast("✨ All tasks completed! Great job! ✨", "success");
    } else {
      // Simple custom CSS animation fallback
      createCssConfetti();
    }
  }

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createCssConfetti() {
    showToast("🎉 All tasks completed! Dynamic achievement unlocked! 🎉", "success");
    
    // Spawn 30 falling emojis/dots
    for (let i = 0; i < 40; i++) {
      const p = document.createElement("div");
      p.innerText = ["🎉", "✨", "⭐", "🦄", "🎯", "👏"][Math.floor(Math.random() * 6)];
      p.style.position = "fixed";
      p.style.left = `${Math.random() * 100}vw`;
      p.style.top = `-20px`;
      p.style.fontSize = `${randomInRange(16, 32)}px`;
      p.style.zIndex = "99999";
      p.style.pointerEvents = "none";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      
      // Fall styling animation
      const duration = randomInRange(2, 4);
      p.style.transition = `transform ${duration}s linear, top ${duration}s linear, opacity ${duration}s ease`;
      
      document.body.appendChild(p);
      
      // Force layout
      p.getBoundingClientRect();
      
      p.style.top = "105vh";
      p.style.transform = `rotate(${Math.random() * 720}deg) translateX(${randomInRange(-100, 100)}px)`;
      p.style.opacity = "0.2";
      
      setTimeout(() => {
        p.remove();
      }, duration * 1000);
    }
  }

  // ==========================================================================
  // 12. Import/Export tasks
  // ==========================================================================
  
  function exportTasks() {
    if (tasks.length === 0) {
      showToast("No tasks to export", "warning");
      return;
    }
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `zentask_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    
    showToast("Tasks backup JSON downloaded!", "success");
  }

  function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
      try {
        const imported = JSON.parse(event.target.result);
        
        if (!Array.isArray(imported)) {
          throw new Error("Invalid format. Root must be a JSON array.");
        }
        
        // Simple schema validation helper
        const validated = imported.map(item => {
          if (!item.text) throw new Error("Missing task title text.");
          return {
            id: item.id || "task_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
            text: String(item.text).trim(),
            category: ["Personal", "Work", "Study", "Shopping", "Health", "Others"].includes(item.category) ? item.category : "Others",
            priority: ["Low", "Medium", "High"].includes(item.priority) ? item.priority : "Medium",
            dueDate: item.dueDate || null,
            dueTime: item.dueTime || null,
            completed: !!item.completed,
            pinned: !!item.pinned,
            favorite: !!item.favorite,
            createdAt: Number(item.createdAt) || Date.now()
          };
        });
        
        if (validated.length === 0) {
          showToast("Import file contains no tasks", "warning");
          return;
        }
        
        // Append or replace? Let's prompt user or just merge. Let's merge.
        tasks = [...tasks, ...validated];
        saveState();
        render();
        showToast(`Imported ${validated.length} tasks successfully!`, "success");
        
        // Reset file input value
        importFileInput.value = "";
      } catch (err) {
        showToast(`Import failed: ${err.message}`, "error");
      }
    };
    reader.readAsText(file);
  }

  // ==========================================================================
  // 13. Event Listeners Setup
  // ==========================================================================
  
  function setupEventListeners() {
    // 1. Task submission form
    taskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const val = taskInput.value.trim();
      if (!val) {
        showToast("Task text cannot be empty", "error");
        return;
      }
      
      addTask(
        val,
        taskCategorySelect.value,
        taskPrioritySelect.value,
        taskDueDate.value,
        taskDueTime.value
      );
      
      // Clear form inputs
      taskInput.value = "";
      taskDueDate.value = "";
      taskDueTime.value = "";
      taskCategorySelect.value = "Others";
      taskPrioritySelect.value = "Medium";
      
      // Keep input focused for rapid additions
      taskInput.focus();
    });

    // 2. Filter changes
    filterCategory.addEventListener("change", (e) => {
      activeFilters.category = e.target.value;
      saveState();
      render();
    });

    filterPriority.addEventListener("change", (e) => {
      activeFilters.priority = e.target.value;
      saveState();
      render();
    });

    filterStatus.addEventListener("change", (e) => {
      activeFilters.status = e.target.value;
      saveState();
      render();
    });

    sortBy.addEventListener("change", (e) => {
      currentSort = e.target.value;
      saveState();
      render();
    });

    // 3. Search events
    searchInput.addEventListener("input", (e) => {
      activeFilters.search = e.target.value;
      toggleSearchClearIcon();
      saveState();
      render();
    });

    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      activeFilters.search = "";
      toggleSearchClearIcon();
      searchInput.focus();
      saveState();
      render();
    });

    // 4. Header buttons
    themeToggleBtn.addEventListener("click", toggleTheme);
    helpToggleBtn.addEventListener("click", () => openModal(helpModal));

    // 5. Utility button actions
    exportBtn.addEventListener("click", exportTasks);
    importBtn.addEventListener("click", () => importFileInput.click());
    importFileInput.addEventListener("change", handleImport);
    clearCompletedBtn.addEventListener("click", clearCompleted);
    
    // Delete All Confirmation Modal trigger
    deleteAllBtn.addEventListener("click", () => {
      if (tasks.length === 0) {
        showToast("No tasks available to delete", "info");
        return;
      }
      openModal(confirmModal);
    });

    // Modal Button actions
    modalCancelBtn.addEventListener("click", () => closeModal(confirmModal));
    modalConfirmBtn.addEventListener("click", () => {
      tasks = [];
      saveState();
      render();
      closeModal(confirmModal);
      showToast("All tasks have been deleted.", "warning");
    });

    // Help close
    helpCloseBtn.addEventListener("click", () => closeModal(helpModal));

    // Close any modal on clicking close (X) buttons
    modalCloseBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        const modal = e.target.closest(".modal-overlay");
        closeModal(modal);
      });
    });

    // Close modal when clicking on background overlay
    window.addEventListener("click", (e) => {
      if (e.target.classList.contains("modal-overlay")) {
        closeModal(e.target);
      }
    });

    // Click handler for Sidebar Category summary filters
    document.getElementById("category-summary-list").addEventListener("click", (e) => {
      const item = e.target.closest(".cat-summary-item");
      if (!item) return;
      
      const cat = item.dataset.category;
      
      // Toggle category filter
      if (filterCategory.value === cat) {
        filterCategory.value = "all";
        activeFilters.category = "all";
      } else {
        filterCategory.value = cat;
        activeFilters.category = cat;
      }
      
      saveState();
      render();
      
      // Animated micro scroll to workspace filters bar if on mobile
      if (window.innerWidth <= 1024) {
        document.querySelector(".list-controls-card").scrollIntoView({ behavior: 'smooth' });
      }
    });

    // Keyboard Shortcuts Listener
    window.addEventListener("keydown", handleKeyboardShortcuts);
  }

  // Toggle Search input clear icon visibility
  function toggleSearchClearIcon() {
    if (searchInput.value) {
      clearSearchBtn.style.display = "block";
    } else {
      clearSearchBtn.style.display = "none";
    }
  }

  // ==========================================================================
  // 14. Keyboard Shortcuts & Modals Handler
  // ==========================================================================
  
  function handleKeyboardShortcuts(e) {
    // Esc closes modals
    if (e.key === "Escape") {
      const activeModal = document.querySelector(".modal-overlay.active");
      if (activeModal) {
        closeModal(activeModal);
        e.preventDefault();
      }
      return;
    }

    // Capture Ctrl modifications
    if (e.ctrlKey) {
      switch (e.key.toLowerCase()) {
        case "i":
        case "n":
          // Ctrl+I or Ctrl+N: Focus task title input box
          e.preventDefault();
          taskInput.focus();
          break;
        case "/":
          // Ctrl+/: Focus search input
          e.preventDefault();
          searchInput.focus();
          break;
        case "t":
          // Ctrl+T: Switch themes
          e.preventDefault();
          toggleTheme();
          break;
      }
    }

    // Capture Alt modifications
    if (e.altKey) {
      switch (e.key.toLowerCase()) {
        case "c":
          // Alt+C: Clear completed
          e.preventDefault();
          clearCompleted();
          break;
        case "h":
          // Alt+H: Open Shortcuts Help
          e.preventDefault();
          openModal(helpModal);
          break;
      }
    }

    // Capture single ? key, but only when not inside typing elements
    if (e.key === "?" && !isTyping(e)) {
      e.preventDefault();
      openModal(helpModal);
    }
  }

  function isTyping(e) {
    const active = document.activeElement;
    if (!active) return false;
    
    const tagName = active.tagName.toLowerCase();
    const type = active.type ? active.type.toLowerCase() : "";
    
    return tagName === "input" || tagName === "textarea" || tagName === "select";
  }

  function openModal(modal) {
    modal.classList.add("active");
    // Accessibility focus management
    modal.setAttribute("aria-hidden", "false");
    const firstBtn = modal.querySelector("button, input, select");
    if (firstBtn) firstBtn.focus();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
  }

  // ==========================================================================
  // 15. Helper / Sanitizer Utilities
  // ==========================================================================
  
  function escapeHTML(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatTime12h(time24) {
    if (!time24) return "";
    const [hoursStr, minutesStr] = time24.split(":");
    const hours = parseInt(hoursStr, 10);
    const ampm = hours >= 12 ? "PM" : "AM";
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutesStr} ${ampm}`;
  }

  // Run initialization
  initApp();
});
