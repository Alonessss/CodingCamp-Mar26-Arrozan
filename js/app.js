// Productivity Dashboard Application

// ============================================================================
// StorageManager Module
// ============================================================================
// Provides an abstraction layer over Local Storage API with error handling
// for JSON serialization/deserialization and storage operations.

const StorageManager = (() => {
  // Check if Local Storage is available
  const isStorageAvailable = () => {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      console.error('Local Storage is not available:', e);
      return false;
    }
  };

  /**
   * Saves data to Local Storage under the specified key
   * @param {string} key - Storage key
   * @param {*} data - Data to store (will be JSON serialized)
   * @returns {boolean} - True if save was successful, false otherwise
   */
  const save = (key, data) => {
    if (!isStorageAvailable()) {
      console.error('Cannot save: Local Storage is not available');
      return false;
    }

    try {
      const serializedData = JSON.stringify(data);
      localStorage.setItem(key, serializedData);
      return true;
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded. Unable to save data for key:', key);
      } else {
        console.error('Error saving data to Local Storage:', e);
      }
      return false;
    }
  };

  /**
   * Loads data from Local Storage for the specified key
   * @param {string} key - Storage key
   * @returns {*} - Parsed data or null if not found or error occurred
   */
  const load = (key) => {
    if (!isStorageAvailable()) {
      console.error('Cannot load: Local Storage is not available');
      return null;
    }

    try {
      const serializedData = localStorage.getItem(key);
      
      // Return null if key doesn't exist
      if (serializedData === null) {
        return null;
      }

      // Parse and return the data
      return JSON.parse(serializedData);
    } catch (e) {
      console.error('Error loading data from Local Storage for key:', key, e);
      // Return null if data is corrupted or parsing fails
      return null;
    }
  };

  /**
   * Removes data from Local Storage for the specified key
   * @param {string} key - Storage key
   * @returns {boolean} - True if removal was successful, false otherwise
   */
  const remove = (key) => {
    if (!isStorageAvailable()) {
      console.error('Cannot remove: Local Storage is not available');
      return false;
    }

    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('Error removing data from Local Storage:', e);
      return false;
    }
  };

  // Public API
  return {
    save,
    load,
    remove
  };
})();

// ============================================================================
// ThemeModule
// ============================================================================
// Manages light/dark theme toggle with Local Storage persistence

const ThemeModule = (() => {
  const STORAGE_KEY = 'productivity-dashboard-theme';
  let themeToggleButton;
  let themeIcon;

  /**
   * Gets the current theme from Local Storage or system preference
   * @returns {string} - 'light' or 'dark'
   */
  const getCurrentTheme = () => {
    // Check Local Storage first
    const savedTheme = StorageManager.load(STORAGE_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }

    // Fall back to system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }

    return 'light';
  };

  /**
   * Applies the theme to the document
   * @param {string} theme - 'light' or 'dark'
   */
  const applyTheme = (theme) => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
      if (themeIcon) {
        themeIcon.textContent = '☀️';
      }
    } else {
      document.body.classList.remove('dark');
      if (themeIcon) {
        themeIcon.textContent = '🌙';
      }
    }

    // Save to Local Storage
    StorageManager.save(STORAGE_KEY, theme);
  };

  /**
   * Toggles between light and dark theme
   */
  const toggleTheme = () => {
    const currentTheme = document.body.classList.contains('dark') ? 'dark' : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
  };

  /**
   * Initializes the theme module
   */
  const init = () => {
    // Get DOM element references
    themeToggleButton = document.querySelector('.theme-toggle');
    themeIcon = document.querySelector('.theme-icon');

    if (!themeToggleButton) {
      console.error('ThemeModule: Theme toggle button not found');
      return;
    }

    // Apply saved or default theme
    const theme = getCurrentTheme();
    applyTheme(theme);

    // Set up event listener
    themeToggleButton.addEventListener('click', toggleTheme);
  };

  // Public API
  return {
    init,
    toggleTheme,
    getCurrentTheme
  };
})();

// ============================================================================
// GreetingModule
// ============================================================================
// Manages time/date display and time-based greeting logic.
// Updates every second using setInterval.

const GreetingModule = (() => {
  let greetingTextElement;
  let timeDisplayElement;
  let dateDisplayElement;
  let intervalId = null;

  /**
   * Determines the appropriate greeting based on the hour of day
   * @param {number} hour - Hour in 24-hour format (0-23)
   * @returns {string} - "Good Morning", "Good Afternoon", or "Good Evening"
   */
  const getGreeting = (hour) => {
    if (hour >= 5 && hour <= 11) {
      return 'Good Morning';
    } else if (hour >= 12 && hour <= 16) {
      return 'Good Afternoon';
    } else {
      return 'Good Evening';
    }
  };

  /**
   * Formats time in 12-hour format with AM/PM
   * @param {Date} date - Date object
   * @returns {string} - Formatted time string (e.g., "3:45 PM")
   */
  const formatTime = (date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    // Convert to 12-hour format
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    
    // Pad minutes and seconds with leading zeros
    const minutesStr = minutes.toString().padStart(2, '0');
    const secondsStr = seconds.toString().padStart(2, '0');
    
    return `${hours}:${minutesStr}:${secondsStr} ${ampm}`;
  };

  /**
   * Formats date with day of week, month, and day
   * @param {Date} date - Date object
   * @returns {string} - Formatted date string (e.g., "Monday, January 15")
   */
  const formatDate = (date) => {
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayOfWeek = daysOfWeek[date.getDay()];
    const month = months[date.getMonth()];
    const day = date.getDate();
    
    return `${dayOfWeek}, ${month} ${day}`;
  };

  /**
   * Updates the greeting, time, and date display
   */
  const updateDisplay = () => {
    const now = new Date();
    const hour = now.getHours();
    
    // Update greeting
    const greeting = getGreeting(hour);
    if (greetingTextElement) {
      greetingTextElement.textContent = greeting;
    }
    
    // Update time
    const timeStr = formatTime(now);
    if (timeDisplayElement) {
      timeDisplayElement.textContent = timeStr;
    }
    
    // Update date
    const dateStr = formatDate(now);
    if (dateDisplayElement) {
      dateDisplayElement.textContent = dateStr;
    }
  };

  /**
   * Initializes the greeting module
   * Sets up DOM references and starts the clock interval
   */
  const init = () => {
    // Get DOM element references
    greetingTextElement = document.querySelector('.greeting-text');
    timeDisplayElement = document.querySelector('.time-display');
    dateDisplayElement = document.querySelector('.date-display');
    
    // Check if elements exist
    if (!greetingTextElement || !timeDisplayElement || !dateDisplayElement) {
      console.error('GreetingModule: Required DOM elements not found');
      return;
    }
    
    // Initial display update
    updateDisplay();
    
    // Set up interval to update every second
    intervalId = setInterval(updateDisplay, 1000);
  };

  // Public API
  return {
    init,
    updateDisplay,
    getGreeting
  };
})();

// ============================================================================
// TimerModule
// ============================================================================
// Manages Pomodoro timer functionality with customizable duration.
// Provides start, stop, and reset controls with MM:SS display format.

const TimerModule = (() => {
  // Storage key for timer duration preference
  const STORAGE_KEY = 'productivity-dashboard-timer-duration';
  
  // Timer state
  const state = {
    totalSeconds: 1500,      // Default 25 minutes in seconds
    remainingSeconds: 1500,  // Current countdown value
    isRunning: false,        // Whether timer is actively counting
    intervalId: null         // Reference to setInterval for cleanup
  };

  // DOM element references
  let timerDisplayElement;
  let startButton;
  let stopButton;
  let resetButton;
  let durationSelect;
  let progressCircle;

  /**
   * Formats seconds as MM:SS
   * @param {number} seconds - Total seconds to format
   * @returns {string} - Formatted time string (e.g., "25:00", "05:30")
   */
  const formatTime = (seconds) => {
    // Ensure non-negative value
    const safeSeconds = Math.max(0, seconds);
    
    const minutes = Math.floor(safeSeconds / 60);
    const secs = safeSeconds % 60;
    
    // Pad with leading zeros
    const minutesStr = minutes.toString().padStart(2, '0');
    const secondsStr = secs.toString().padStart(2, '0');
    
    return `${minutesStr}:${secondsStr}`;
  };

  /**
   * Updates the circular progress ring
   */
  const updateProgressRing = () => {
    if (!progressCircle) {
      return;
    }

    // Calculate progress percentage
    const progress = state.remainingSeconds / state.totalSeconds;
    
    // SVG circle circumference: 2 * PI * radius = 2 * 3.14159 * 90 = 565.48
    const circumference = 565.48;
    const offset = circumference * (1 - progress);
    
    // Update stroke-dashoffset to animate the circle
    progressCircle.style.strokeDashoffset = offset;
  };

  /**
   * Updates the timer display with current remaining time
   */
  const updateDisplay = () => {
    if (timerDisplayElement) {
      const timeStr = formatTime(state.remainingSeconds);
      timerDisplayElement.textContent = timeStr;
    }
    
    // Update progress ring
    updateProgressRing();
  };

  /**
   * Sets the timer duration
   * @param {number} seconds - Duration in seconds
   */
  const setDuration = (seconds) => {
    // Only allow changing duration when timer is not running
    if (state.isRunning) {
      return false;
    }

    state.totalSeconds = seconds;
    state.remainingSeconds = seconds;
    
    // Save preference to Local Storage
    StorageManager.save(STORAGE_KEY, seconds);
    
    // Update display
    updateDisplay();
    
    return true;
  };

  /**
   * Loads saved timer duration preference
   * @returns {number} - Duration in seconds
   */
  const loadDuration = () => {
    const savedDuration = StorageManager.load(STORAGE_KEY);
    
    // Validate saved duration
    if (typeof savedDuration === 'number' && savedDuration > 0) {
      return savedDuration;
    }
    
    // Default to 25 minutes
    return 1500;
  };

  /**
   * Decrements timer by one second and handles completion
   */
  const tick = () => {
    // Decrement remaining time
    state.remainingSeconds--;
    
    // Prevent negative values
    if (state.remainingSeconds < 0) {
      state.remainingSeconds = 0;
    }
    
    // Update display
    updateDisplay();
    
    // Check for completion
    if (state.remainingSeconds === 0) {
      stop();
    }
  };

  /**
   * Starts the timer countdown
   */
  const start = () => {
    // Prevent multiple intervals
    if (state.isRunning) {
      return;
    }
    
    // Don't start if already at 0
    if (state.remainingSeconds === 0) {
      return;
    }
    
    // Mark as running
    state.isRunning = true;
    
    // Start interval (tick every 1000ms = 1 second)
    state.intervalId = setInterval(tick, 1000);
  };

  /**
   * Stops/pauses the timer at current time
   */
  const stop = () => {
    // Clear interval if it exists
    if (state.intervalId !== null) {
      clearInterval(state.intervalId);
      state.intervalId = null;
    }
    
    // Mark as not running
    state.isRunning = false;
  };

  /**
   * Resets timer to initial state and stops countdown
   */
  const reset = () => {
    // Stop the timer
    stop();
    
    // Reset to initial time
    state.remainingSeconds = state.totalSeconds;
    
    // Update display
    updateDisplay();
  };

  /**
   * Handles duration selector change
   */
  const handleDurationChange = () => {
    if (!durationSelect) {
      return;
    }

    const newDuration = parseInt(durationSelect.value, 10);
    
    if (setDuration(newDuration)) {
      // Duration changed successfully
    } else {
      // Timer is running, revert select to current duration
      durationSelect.value = state.totalSeconds.toString();
    }
  };

  /**
   * Initializes the timer module
   * Sets up DOM references and event listeners
   */
  const init = () => {
    // Get DOM element references
    timerDisplayElement = document.querySelector('.timer-display');
    startButton = document.querySelector('.btn-start');
    stopButton = document.querySelector('.btn-stop');
    resetButton = document.querySelector('.btn-reset');
    durationSelect = document.querySelector('.timer-duration-select');
    progressCircle = document.querySelector('.timer-circle-progress');
    
    // Check if elements exist
    if (!timerDisplayElement || !startButton || !stopButton || !resetButton) {
      console.error('TimerModule: Required DOM elements not found');
      return;
    }
    
    // Load saved duration preference
    const savedDuration = loadDuration();
    setDuration(savedDuration);
    
    // Set duration selector to saved value
    if (durationSelect) {
      durationSelect.value = savedDuration.toString();
      durationSelect.addEventListener('change', handleDurationChange);
    }
    
    // Set up event listeners
    startButton.addEventListener('click', start);
    stopButton.addEventListener('click', stop);
    resetButton.addEventListener('click', reset);
    
    // Initial display update
    updateDisplay();
  };

  // Public API
  return {
    init,
    start,
    stop,
    reset,
    setDuration,
    updateDisplay,
    tick,
    formatTime,
    // Expose state for testing purposes
    getState: () => ({ ...state })
  };
})();

// ============================================================================
// TodoListModule
// ============================================================================
// Manages task CRUD operations (create, read, update, delete), completion
// toggling, and persistence coordination with StorageManager.

const TodoListModule = (() => {
  // Storage key for tasks
  const STORAGE_KEY = 'productivity-dashboard-tasks';
  
  // Task array
  let tasks = [];
  
  // DOM element references
  let todoForm;
  let todoInput;
  let todoList;
  let duplicateWarning;
  let draggedElement = null;

  /**
   * Generates a unique ID using timestamp-based approach
   * @returns {string} - Unique identifier
   */
  const generateId = () => {
    return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  /**
   * Validates task text input
   * @param {string} text - Text to validate
   * @returns {boolean} - True if valid, false otherwise
   */
  const isValidText = (text) => {
    return typeof text === 'string' && text.trim().length > 0;
  };

  /**
   * Normalizes text for duplicate comparison
   * Converts to lowercase and removes extra spaces
   * @param {string} text - Text to normalize
   * @returns {string} - Normalized text
   */
  const normalizeText = (text) => {
    return text.trim().toLowerCase().replace(/\s+/g, ' ');
  };

  /**
   * Checks if a task with similar text already exists
   * @param {string} text - Text to check
   * @returns {boolean} - True if duplicate exists
   */
  const isDuplicate = (text) => {
    const normalizedText = normalizeText(text);
    return tasks.some(task => normalizeText(task.text) === normalizedText);
  };

  /**
   * Shows duplicate warning message
   */
  const showDuplicateWarning = () => {
    if (!duplicateWarning) {
      return;
    }

    duplicateWarning.style.display = 'block';
    
    // Hide after 3 seconds
    setTimeout(() => {
      duplicateWarning.style.display = 'none';
    }, 3000);
  };

  /**
   * Loads tasks from Local Storage
   * @returns {Array} - Array of task objects
   */
  const loadTasks = () => {
    const loadedTasks = StorageManager.load(STORAGE_KEY);
    
    // Return empty array if no tasks or loading failed
    if (!loadedTasks || !Array.isArray(loadedTasks)) {
      return [];
    }
    
    return loadedTasks;
  };

  /**
   * Saves tasks to Local Storage
   * @returns {boolean} - True if save was successful
   */
  const saveTasks = () => {
    return StorageManager.save(STORAGE_KEY, tasks);
  };

  /**
   * Adds a new task to the list
   * @param {string} text - Task description
   * @returns {Object|null} - Created task object or null if invalid
   */
  const addTask = (text) => {
    // Validate input
    if (!isValidText(text)) {
      return null;
    }
    
    // Check for duplicates
    if (isDuplicate(text)) {
      showDuplicateWarning();
      return null;
    }
    
    // Create task object
    const task = {
      id: generateId(),
      text: text.trim(),
      completed: false,
      createdAt: Date.now()
    };
    
    // Add to tasks array
    tasks.push(task);
    
    // Save to storage
    saveTasks();
    
    // Re-render list
    render();
    
    return task;
  };

  /**
   * Toggles task completion status
   * @param {string} taskId - ID of task to toggle
   * @returns {boolean} - True if task was found and toggled
   */
  const toggleTask = (taskId) => {
    // Find task by ID
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) {
      return false;
    }
    
    // Toggle completion status
    task.completed = !task.completed;
    
    // Save to storage
    saveTasks();
    
    // Re-render list
    render();
    
    return true;
  };

  /**
   * Edits task text
   * @param {string} taskId - ID of task to edit
   * @param {string} newText - New text for the task
   * @returns {boolean} - True if task was found and updated
   */
  const editTask = (taskId, newText) => {
    // Validate new text
    if (!isValidText(newText)) {
      return false;
    }
    
    // Find task by ID
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) {
      return false;
    }
    
    // Update text
    task.text = newText.trim();
    
    // Save to storage
    saveTasks();
    
    // Re-render list
    render();
    
    return true;
  };

  /**
   * Deletes a task from the list
   * @param {string} taskId - ID of task to delete
   * @returns {boolean} - True if task was found and deleted
   */
  const deleteTask = (taskId) => {
    // Find task index
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
      return false;
    }
    
    // Remove task from array
    tasks.splice(taskIndex, 1);
    
    // Save to storage
    saveTasks();
    
    // Re-render list
    render();
    
    return true;
  };

  /**
   * Creates a DOM element for a task
   * @param {Object} task - Task object
   * @returns {HTMLElement} - List item element
   */
  const createTaskElement = (task) => {
    // Create list item
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.taskId = task.id;
    li.draggable = true;
    
    // Add completed class if task is completed
    if (task.completed) {
      li.classList.add('completed');
    }
    
    // Add drag event listeners
    li.addEventListener('dragstart', handleDragStart);
    li.addEventListener('dragend', handleDragEnd);
    li.addEventListener('dragover', handleDragOver);
    li.addEventListener('drop', handleDrop);
    li.addEventListener('dragenter', handleDragEnter);
    li.addEventListener('dragleave', handleDragLeave);
    
    // Create checkbox for completion toggle
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
      toggleTask(task.id);
    });
    
    // Create text span
    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = task.text;
    
    // Create edit button
    const editButton = document.createElement('button');
    editButton.className = 'btn-edit-task';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => {
      handleEditClick(task.id, textSpan);
    });
    
    // Create delete button
    const deleteButton = document.createElement('button');
    deleteButton.className = 'btn-delete-task';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => {
      deleteTask(task.id);
    });
    
    // Assemble the list item
    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(editButton);
    li.appendChild(deleteButton);
    
    return li;
  };

  /**
   * Handles drag start event
   * @param {DragEvent} e - Drag event
   */
  const handleDragStart = (e) => {
    draggedElement = e.currentTarget;
    e.currentTarget.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.currentTarget.innerHTML);
  };

  /**
   * Handles drag end event
   * @param {DragEvent} e - Drag event
   */
  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('dragging');
    
    // Remove drag-over class from all items
    const items = document.querySelectorAll('.todo-item');
    items.forEach(item => item.classList.remove('drag-over'));
    
    draggedElement = null;
  };

  /**
   * Handles drag over event
   * @param {DragEvent} e - Drag event
   */
  const handleDragOver = (e) => {
    if (e.preventDefault) {
      e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    return false;
  };

  /**
   * Handles drag enter event
   * @param {DragEvent} e - Drag event
   */
  const handleDragEnter = (e) => {
    if (e.currentTarget !== draggedElement) {
      e.currentTarget.classList.add('drag-over');
    }
  };

  /**
   * Handles drag leave event
   * @param {DragEvent} e - Drag event
   */
  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('drag-over');
  };

  /**
   * Handles drop event
   * @param {DragEvent} e - Drag event
   */
  const handleDrop = (e) => {
    if (e.stopPropagation) {
      e.stopPropagation();
    }
    
    e.currentTarget.classList.remove('drag-over');
    
    if (draggedElement !== e.currentTarget) {
      // Get the task IDs
      const draggedId = draggedElement.dataset.taskId;
      const targetId = e.currentTarget.dataset.taskId;
      
      // Find the indices in the tasks array
      const draggedIndex = tasks.findIndex(t => t.id === draggedId);
      const targetIndex = tasks.findIndex(t => t.id === targetId);
      
      if (draggedIndex !== -1 && targetIndex !== -1) {
        // Reorder the tasks array
        const [draggedTask] = tasks.splice(draggedIndex, 1);
        tasks.splice(targetIndex, 0, draggedTask);
        
        // Save to storage
        saveTasks();
        
        // Re-render the list
        render();
      }
    }
    
    return false;
  };

  /**
   * Handles edit button click - converts text to editable input
   * @param {string} taskId - ID of task to edit
   * @param {HTMLElement} textSpan - Text span element to replace
   */
  const handleEditClick = (taskId, textSpan) => {
    // Find the task
    const task = tasks.find(t => t.id === taskId);
    if (!task) {
      return;
    }
    
    // Create input field with current text
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'todo-edit-input';
    input.value = task.text;
    
    // Handle save on Enter or blur
    const saveEdit = () => {
      const newText = input.value;
      if (editTask(taskId, newText)) {
        // Edit successful, render will replace the input
      } else {
        // Edit failed (empty text), restore original span
        input.replaceWith(textSpan);
      }
    };
    
    input.addEventListener('blur', saveEdit);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        saveEdit();
      }
    });
    
    // Replace span with input and focus
    textSpan.replaceWith(input);
    input.focus();
    input.select();
  };

  /**
   * Renders the task list to the DOM
   */
  const render = () => {
    // Check if list element exists
    if (!todoList) {
      console.error('TodoListModule: Todo list element not found');
      return;
    }
    
    // Clear existing list
    todoList.innerHTML = '';
    
    // Create and append task elements
    tasks.forEach(task => {
      const taskElement = createTaskElement(task);
      todoList.appendChild(taskElement);
    });
  };

  /**
   * Handles form submission for adding new tasks
   * @param {Event} e - Form submit event
   */
  const handleFormSubmit = (e) => {
    e.preventDefault();
    
    // Get input value
    const text = todoInput.value;
    
    // Add task
    const task = addTask(text);
    
    // Clear input if task was added successfully
    if (task) {
      todoInput.value = '';
    }
  };

  /**
   * Initializes the todo list module
   * Loads tasks from storage, sets up event listeners, renders list
   */
  const init = () => {
    // Get DOM element references
    todoForm = document.querySelector('.todo-form');
    todoInput = document.querySelector('.todo-input');
    todoList = document.querySelector('.todo-list');
    duplicateWarning = document.querySelector('.duplicate-warning');
    
    // Check if elements exist
    if (!todoForm || !todoInput || !todoList) {
      console.error('TodoListModule: Required DOM elements not found');
      return;
    }
    
    // Load tasks from storage
    tasks = loadTasks();
    
    // Set up form submit listener
    todoForm.addEventListener('submit', handleFormSubmit);
    
    // Initial render
    render();
  };

  // Public API
  return {
    init,
    addTask,
    toggleTask,
    editTask,
    deleteTask,
    render,
    loadTasks,
    saveTasks,
    // Expose tasks for testing purposes
    getTasks: () => [...tasks],
    setTasks: (newTasks) => { tasks = newTasks; }
  };
})();

// ============================================================================
// QuickLinksModule
// ============================================================================
// Manages link CRUD operations, URL validation, and persistence coordination
// with StorageManager.

const QuickLinksModule = (() => {
  // Storage key for links
  const STORAGE_KEY = 'productivity-dashboard-links';

  // Links array
  let links = [];

  // DOM element references
  let linksForm;
  let linkNameInput;
  let linkUrlInput;
  let linksContainer;

  /**
   * Generates a unique ID using timestamp-based approach
   * @returns {string} - Unique identifier
   */
  const generateId = () => {
    return `link-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  /**
   * Validates text input (name)
   * @param {string} text - Text to validate
   * @returns {boolean} - True if valid, false otherwise
   */
  const isValidText = (text) => {
    return typeof text === 'string' && text.trim().length > 0;
  };

  /**
   * Validates and normalizes URL
   * @param {string} url - URL to validate
   * @returns {string|null} - Normalized URL with protocol or null if invalid
   */
  const validateAndNormalizeUrl = (url) => {
    // Check if URL is non-empty and not just whitespace
    if (!isValidText(url)) {
      return null;
    }

    const trimmedUrl = url.trim();

    // Check if URL already has a protocol
    const hasProtocol = /^https?:\/\//i.test(trimmedUrl);

    // Prepend https:// if no protocol
    const fullUrl = hasProtocol ? trimmedUrl : `https://${trimmedUrl}`;

    // Validate URL format using URL constructor
    try {
      new URL(fullUrl);
      return fullUrl;
    } catch (e) {
      console.error('Invalid URL format:', url);
      return null;
    }
  };

  /**
   * Loads links from Local Storage
   * @returns {Array} - Array of link objects
   */
  const loadLinks = () => {
    const loadedLinks = StorageManager.load(STORAGE_KEY);

    // Return empty array if no links or loading failed
    if (!loadedLinks || !Array.isArray(loadedLinks)) {
      return [];
    }

    return loadedLinks;
  };

  /**
   * Saves links to Local Storage
   * @returns {boolean} - True if save was successful
   */
  const saveLinks = () => {
    return StorageManager.save(STORAGE_KEY, links);
  };

  /**
   * Adds a new link to the list
   * @param {string} name - Display name for the link
   * @param {string} url - URL to save
   * @returns {Object|null} - Created link object or null if invalid
   */
  const addLink = (name, url) => {
    // Validate name
    if (!isValidText(name)) {
      return null;
    }

    // Validate and normalize URL
    const normalizedUrl = validateAndNormalizeUrl(url);
    if (!normalizedUrl) {
      return null;
    }

    // Create link object
    const link = {
      id: generateId(),
      name: name.trim(),
      url: normalizedUrl,
      createdAt: Date.now()
    };

    // Add to links array
    links.push(link);

    // Save to storage
    saveLinks();

    // Re-render links
    render();

    return link;
  };

  /**
   * Deletes a link from the list
   * @param {string} linkId - ID of link to delete
   * @returns {boolean} - True if link was found and deleted
   */
  const deleteLink = (linkId) => {
    // Find link index
    const linkIndex = links.findIndex(l => l.id === linkId);

    if (linkIndex === -1) {
      return false;
    }

    // Remove link from array
    links.splice(linkIndex, 1);

    // Save to storage
    saveLinks();

    // Re-render links
    render();

    return true;
  };

  /**
   * Opens a link in a new browser tab
   * @param {string} url - URL to open
   */
  const openLink = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  /**
   * Creates a DOM element for a link button
   * @param {Object} link - Link object
   * @returns {HTMLElement} - Link button container element
   */
  const createLinkElement = (link) => {
    // Create container div
    const container = document.createElement('div');
    container.className = 'link-item';
    container.dataset.linkId = link.id;

    // Create link button
    const button = document.createElement('button');
    button.className = 'link-button';
    button.textContent = link.name;
    button.addEventListener('click', () => {
      openLink(link.url);
    });

    // Create delete button
    const deleteButton = document.createElement('button');
    deleteButton.className = 'btn-delete-link';
    deleteButton.textContent = '×';
    deleteButton.title = 'Delete link';
    deleteButton.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent triggering link open
      deleteLink(link.id);
    });

    // Assemble the container
    container.appendChild(button);
    container.appendChild(deleteButton);

    return container;
  };

  /**
   * Renders the links to the DOM
   */
  const render = () => {
    // Check if container element exists
    if (!linksContainer) {
      console.error('QuickLinksModule: Links container element not found');
      return;
    }

    // Clear existing links
    linksContainer.innerHTML = '';

    // Create and append link elements
    links.forEach(link => {
      const linkElement = createLinkElement(link);
      linksContainer.appendChild(linkElement);
    });
  };

  /**
   * Handles form submission for adding new links
   * @param {Event} e - Form submit event
   */
  const handleFormSubmit = (e) => {
    e.preventDefault();

    // Get input values
    const name = linkNameInput.value;
    const url = linkUrlInput.value;

    // Add link
    const link = addLink(name, url);

    // Clear inputs if link was added successfully
    if (link) {
      linkNameInput.value = '';
      linkUrlInput.value = '';
    }
  };

  /**
   * Initializes the quick links module
   * Loads links from storage, sets up event listeners, renders links
   */
  const init = () => {
    // Get DOM element references
    linksForm = document.querySelector('.links-form');
    linkNameInput = document.querySelector('.link-name-input');
    linkUrlInput = document.querySelector('.link-url-input');
    linksContainer = document.querySelector('.links-container');

    // Check if elements exist
    if (!linksForm || !linkNameInput || !linkUrlInput || !linksContainer) {
      console.error('QuickLinksModule: Required DOM elements not found');
      return;
    }

    // Load links from storage
    links = loadLinks();

    // Set up form submit listener
    linksForm.addEventListener('submit', handleFormSubmit);

    // Initial render
    render();
  };

  // Public API
  return {
    init,
    addLink,
    deleteLink,
    openLink,
    render,
    loadLinks,
    saveLinks,
    // Expose links for testing purposes
    getLinks: () => [...links],
    setLinks: (newLinks) => { links = newLinks; }
  };
})();

// ============================================================================
// ============================================================================
// Application Initialization
// ============================================================================

/**
 * Checks if Local Storage is available
 * @returns {boolean} - True if Local Storage is available and functional
 */
const checkLocalStorageAvailability = () => {
  try {
    const testKey = '__storage_availability_test__';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    console.error('Local Storage is not available:', e);
    return false;
  }
};

/**
 * Displays a warning message to the user about Local Storage unavailability
 */
const displayStorageWarning = () => {
  // Create warning element
  const warning = document.createElement('div');
  warning.className = 'storage-warning';
  warning.setAttribute('role', 'alert');
  warning.innerHTML = `
    <strong>Warning:</strong> Local Storage is not available.
    Your data will not be saved between sessions.
    This may occur in private browsing mode or if storage is disabled.
  `;

  // Insert at the top of the dashboard
  const dashboard = document.querySelector('.dashboard');
  if (dashboard) {
    dashboard.insertBefore(warning, dashboard.firstChild);
  } else {
    // Fallback: insert at top of body
    document.body.insertBefore(warning, document.body.firstChild);
  }
};

/**
 * Sets up global error handlers to catch runtime errors
 */
const setupGlobalErrorHandlers = () => {
  // Handle uncaught errors
  window.addEventListener('error', (event) => {
    console.error('Global error caught:', {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      error: event.error
    });

    // Prevent default browser error handling
    // but allow the application to continue running
    event.preventDefault();
  });

  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', {
      reason: event.reason,
      promise: event.promise
    });

    // Prevent default browser error handling
    event.preventDefault();
  });
};

/**
 * Initializes all application modules in the correct dependency order
 */
const initializeModules = () => {
  try {
    // StorageManager is already initialized as a singleton
    // No explicit init needed as it's stateless

    // Initialize ThemeModule first (no dependencies)
    ThemeModule.init();

    // Initialize GreetingModule (depends on StorageManager)
    GreetingModule.init();

    // Initialize TimerModule (depends on StorageManager)
    TimerModule.init();

    // Initialize TodoListModule (depends on StorageManager)
    TodoListModule.init();

    // Initialize QuickLinksModule (depends on StorageManager)
    QuickLinksModule.init();

    console.log('All modules initialized successfully');
  } catch (error) {
    console.error('Error during module initialization:', error);
    // Application will continue to run with whatever modules succeeded
  }
};

/**
 * Main application initialization
 * Runs when DOM is fully loaded
 */
const initializeApp = () => {
  // Set up global error handlers first
  setupGlobalErrorHandlers();

  // Check Local Storage availability
  const storageAvailable = checkLocalStorageAvailability();

  // Display warning if storage is unavailable
  if (!storageAvailable) {
    displayStorageWarning();
  }

  // Initialize all modules regardless of storage availability
  // (modules will function but data won't persist if storage unavailable)
  initializeModules();
};

// Wait for DOM to be fully loaded before initializing
document.addEventListener('DOMContentLoaded', initializeApp);


