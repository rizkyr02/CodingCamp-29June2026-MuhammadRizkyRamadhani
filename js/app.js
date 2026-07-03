/**
 * TO-DO LIST LIFE DASHBOARD - Application Module
 * 
 * This module contains the complete application logic for the To-Do List Life Dashboard.
 * It is organized into functional modules that handle:
 * - Time display and greeting
 * - Task management (CRUD operations)
 * - Focus timer functionality
 * - Quick links management
 * - Theme system
 * - Local Storage persistence
 * 
 * Architecture: Module pattern with single responsibility principle
 * Dependencies: None (vanilla JavaScript)
 */

// ============================================================================
// 0. UTILITY FUNCTIONS - Helper functions for common operations
// ============================================================================

/**
 * Generates a unique identifier with a given prefix
 * @param {string} prefix - Prefix for the ID (e.g., 'task', 'link')
 * @returns {string} - Unique identifier
 */
function generateUniqueId(prefix) {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `${prefix}-${timestamp}${random}`;
}

/**
 * Gets the current hour (0-23)
 * @returns {number} - Current hour
 */
function getCurrentHour() {
  return new Date().getHours();
}

/**
 * Validates a URL format (basic validation)
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid
 */
function validateUrl(url) {
  if (typeof url !== 'string') {
    return false;
  }
  const trimmed = url.trim();
  return trimmed.includes('://') || trimmed.startsWith('www.');
}

/**
 * Trims leading and trailing whitespace from a string
 * @param {string} str - String to trim
 * @returns {string} - Trimmed string or empty string if not a string
 */
function trimString(str) {
  if (typeof str !== 'string') {
    return '';
  }
  return str.trim();
}

/**
 * Safely queries the DOM for a single element
 * @param {string} selector - CSS selector
 * @returns {Element|null} - Element or null if not found
 */
function querySelector(selector) {
  if (typeof selector !== 'string') {
    return null;
  }
  try {
    return document.querySelector(selector);
  } catch (error) {
    return null;
  }
}

/**
 * Safely queries the DOM for multiple elements
 * @param {string} selector - CSS selector
 * @returns {NodeList} - NodeList of elements (empty if none found)
 */
function querySelectorAll(selector) {
  if (typeof selector !== 'string') {
    return document.querySelectorAll('[data-nonexistent]'); // Returns empty NodeList
  }
  try {
    return document.querySelectorAll(selector);
  } catch (error) {
    return document.querySelectorAll('[data-nonexistent]'); // Returns empty NodeList
  }
}

// ============================================================================
// 1. STORAGE MODULE - Local Storage abstraction and persistence
// ============================================================================

const Storage = {
  /**
   * Attempts to save data to Local Storage with error handling
   * @param {string} key - Storage key
   * @param {*} data - Data to serialize and save
   * @returns {boolean} - True if successful, false otherwise
   */
  save: function(key, data) {
    try {
      const serialized = JSON.stringify(data);
      localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded:', error);
      } else if (error.name === 'SecurityError') {
        console.error('Storage access denied (private browsing?):', error);
      } else {
        console.error('Storage error:', error);
      }
      return false;
    }
  },

  /**
   * Attempts to load and parse data from Local Storage with error handling
   * @param {string} key - Storage key
   * @param {*} defaultValue - Default value if key not found or parse error
   * @returns {*} - Parsed data or default value
   */
  load: function(key, defaultValue) {
    try {
      const data = localStorage.getItem(key);
      if (data === null) {
        return defaultValue;
      }
      return JSON.parse(data);
    } catch (error) {
      console.error('Error loading data from storage:', error);
      return defaultValue;
    }
  },

  /**
   * Removes data from Local Storage
   * @param {string} key - Storage key
   */
  remove: function(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing data from storage:', error);
    }
  }
};

// ============================================================================
// 2. TIME DISPLAY MODULE - Current time and date formatting
// ============================================================================

const TimeDisplay = {
  /**
   * Formats date object to 24-hour HH:MM format
   * @param {Date} date - Date object to format
   * @returns {string} - Formatted time string "HH:MM"
   */
  formatTime: function(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  },

  /**
   * Formats date object to readable format
   * @param {Date} date - Date object to format
   * @returns {string} - Formatted date string "Day, Month Date, Year"
   */
  formatDate: function(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  },

  /**
   * Updates the time and date display in the DOM
   */
  updateDisplay: function() {
    const now = new Date();
    const timeElement = document.getElementById('currentTime');
    const dateElement = document.getElementById('currentDate');
    
    if (timeElement) {
      timeElement.textContent = this.formatTime(now);
    }
    if (dateElement) {
      dateElement.textContent = this.formatDate(now);
    }

    Greeting.update();
  },

  /**
   * Initializes time display and sets up update interval (every minute)
   */
  init: function() {
    this.updateDisplay();
    // Update time display every minute
    setInterval(() => this.updateDisplay(), 60000);
  }
};

// ============================================================================
// 3. GREETING MODULE - Time-based greeting system
// ============================================================================

const Greeting = {
  /**
   * Determines greeting based on current hour
   * @param {number} hour - Hour (0-23)
   * @returns {string} - Greeting text
   */
  getGreeting: function(hour) {
    if (hour >= 5 && hour < 12) {
      return 'Good Morning';
    } else if (hour >= 12 && hour < 17) {
      return 'Good Afternoon';
    } else if (hour >= 17 && hour < 21) {
      return 'Good Evening';
    } else {
      return 'Good Night';
    }
  },

  /**
   * Updates greeting display with optional user name
   */
  update: function() {
    const hour = new Date().getHours();
    const greeting = this.getGreeting(hour);
    const preferences = Storage.load('userPreferences', {});
    const name = preferences.userName ? ` ${preferences.userName}` : '';
    
    const greetingElement = document.getElementById('greetingText');
    if (greetingElement) {
      greetingElement.textContent = greeting + ',' + name;
    }
  },

  /**
   * Saves user name to preferences
   * @param {string} name - User's name
   */
  setName: function(name) {
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      // Don't save empty names
      return;
    }

    const preferences = Storage.load('userPreferences', {});
    preferences.userName = trimmedName;
    preferences.lastUpdated = Date.now();
    Storage.save('userPreferences', preferences);
    this.update();
  },

  /**
   * Initializes greeting system with event listeners
   */
  init: function() {
    const saveNameBtn = document.getElementById('saveNameBtn');
    const userNameInput = document.getElementById('userName');
    
    // Load saved name and populate input
    const preferences = Storage.load('userPreferences', {});
    if (preferences.userName) {
      userNameInput.value = preferences.userName;
    }

    // Handle save name button
    if (saveNameBtn) {
      saveNameBtn.addEventListener('click', () => {
        this.setName(userNameInput.value);
      });
    }

    // Handle Enter key in name input
    if (userNameInput) {
      userNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.setName(userNameInput.value);
        }
      });
    }

    this.update();
  }
};

// ============================================================================
// 4. TASK MANAGER MODULE - To-Do list CRUD operations
// ============================================================================

const TaskManager = {
  // In-memory state for tasks
  tasks: [],

  /**
   * Validates task schema
   * @param {Object} task - Task object to validate
   * @returns {boolean} - True if valid
   */
  validateTask: function(task) {
    // Check required properties
    if (typeof task.id !== 'string' || !task.id) {
      return false;
    }
    if (typeof task.description !== 'string' || !task.description.trim()) {
      return false;
    }
    if (typeof task.completed !== 'boolean') {
      return false;
    }
    if (typeof task.createdAt !== 'number' || task.createdAt <= 0) {
      return false;
    }
    if (typeof task.updatedAt !== 'number' || task.updatedAt <= 0) {
      return false;
    }
    return true;
  },

  /**
   * Loads tasks from Local Storage and validates structure
   * Defaults to empty array if corrupted or invalid
   * @returns {Array} - Array of validated task objects
   */
  loadTasks: function() {
    try {
      const stored = Storage.load('tasks', null);
      
      // If no data exists, return empty array
      if (stored === null) {
        this.tasks = [];
        return this.tasks;
      }

      // Ensure it's an array
      if (!Array.isArray(stored)) {
        console.warn('Tasks data is not an array, initializing empty');
        this.tasks = [];
        Storage.save('tasks', this.tasks);
        return this.tasks;
      }

      // Validate each task in the array
      const validTasks = stored.filter(task => this.validateTask(task));
      
      // If any tasks were invalid, log warning and save corrected data
      if (validTasks.length !== stored.length) {
        console.warn(`Removed ${stored.length - validTasks.length} corrupted tasks from storage`);
        Storage.save('tasks', validTasks);
      }

      this.tasks = validTasks;
      return this.tasks;
    } catch (error) {
      console.error('Error loading tasks from storage:', error);
      this.tasks = [];
      return this.tasks;
    }
  },

  /**
   * Saves tasks to Local Storage with error handling
   * @returns {boolean} - True if successful, false otherwise
   */
  saveTasks: function() {
    try {
      return Storage.save('tasks', this.tasks);
    } catch (error) {
      console.error('Error saving tasks to storage:', error);
      return false;
    }
  },

  /**
   * Initializes tasks on page load
   * Retrieves from Local Storage and validates
   */
  initializeTasks: function() {
    this.loadTasks();
    console.log(`Tasks initialized: ${this.tasks.length} task(s) loaded`);
  },

  /**
   * Generates a unique task ID
   * @returns {string} - Unique task ID
   */
  generateId: function() {
    return generateUniqueId('task');
  },

  /**
   * Adds a new task to the task list
   * @param {string} description - Task description
   * @returns {boolean} - True if successful
   */
  addTask: function(description) {
    const trimmed = description.trim();
    if (trimmed.length === 0) {
      console.warn('Cannot add empty task');
      return false;
    }

    const newTask = {
      id: this.generateId(),
      description: trimmed,
      completed: false,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    this.tasks.push(newTask);
    this.saveTasks();
    return true;
  },

  /**
   * Retrieves all tasks from in-memory state
   * @returns {Array} - Array of task objects
   */
  getTasks: function() {
    return this.tasks;
  },

  /**
   * Toggles completion status of a task
   * @param {string} taskId - Task ID
   */
  toggleTaskCompletion: function(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    
    if (task) {
      task.completed = !task.completed;
      task.updatedAt = Date.now();
      this.saveTasks();
    }
  },

  /**
   * Updates task description
   * @param {string} taskId - Task ID
   * @param {string} newDescription - New description
   */
  editTask: function(taskId, newDescription) {
    const trimmed = newDescription.trim();
    if (trimmed.length === 0) {
      return false;
    }

    const task = this.tasks.find(t => t.id === taskId);
    
    if (task) {
      task.description = trimmed;
      task.updatedAt = Date.now();
      this.saveTasks();
      return true;
    }
    return false;
  },

  /**
   * Deletes a task
   * @param {string} taskId - Task ID
   */
  deleteTask: function(taskId) {
    this.tasks = this.tasks.filter(t => t.id !== taskId);
    this.saveTasks();
  }
};

// ============================================================================
// 5. TASK RENDERER MODULE - DOM rendering for tasks
// ============================================================================

const TaskRenderer = {
  /**
   * Renders all tasks in the task list
   */
  render: function() {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;

    const tasks = TaskManager.getTasks();
    taskList.innerHTML = '';

    if (tasks.length === 0) {
      taskList.innerHTML = '<li class="task-list__empty">No tasks yet. Add one to get started!</li>';
      return;
    }

    tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item';
      li.dataset.taskId = task.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-item__checkbox';
      checkbox.checked = task.completed;
      checkbox.addEventListener('change', () => {
        TaskManager.toggleTaskCompletion(task.id);
        this.render();
      });

      const textSpan = document.createElement('span');
      textSpan.className = `task-item__text ${task.completed ? 'completed' : ''}`;
      textSpan.textContent = task.description;
      textSpan.addEventListener('click', () => {
        this.startEdit(task);
      });

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'task-item__actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'task-item__btn task-item__btn--edit';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        this.startEdit(task);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'task-item__btn task-item__btn--delete';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => {
        TaskManager.deleteTask(task.id);
        this.render();
      });

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(checkbox);
      li.appendChild(textSpan);
      li.appendChild(actionsDiv);

      taskList.appendChild(li);
    });
  },

  /**
   * Starts editing a task
   * @param {Object} task - Task object
   */
  startEdit: function(task) {
    const li = document.querySelector(`[data-task-id="${task.id}"]`);
    if (!li) return;

    const textSpan = li.querySelector('.task-item__text');
    const actionsDiv = li.querySelector('.task-item__actions');

    // Create input field
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'task-item__input';
    input.value = task.description;

    // Create action buttons
    const saveBtn = document.createElement('button');
    saveBtn.className = 'task-item__btn task-item__btn--save';
    saveBtn.textContent = 'Save';
    saveBtn.addEventListener('click', () => {
      const newDescription = input.value;
      if (TaskManager.editTask(task.id, newDescription)) {
        this.render();
      }
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'task-item__btn task-item__btn--cancel';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => {
      this.render();
    });

    // Replace text and actions
    textSpan.replaceWith(input);
    actionsDiv.innerHTML = '';
    actionsDiv.appendChild(saveBtn);
    actionsDiv.appendChild(cancelBtn);

    input.focus();
    input.select();

    // Handle Enter/Escape keys
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        saveBtn.click();
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        cancelBtn.click();
      }
    });
  },

  /**
   * Initializes task rendering and event listeners
   */
  init: function() {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');

    this.render();

    // Handle add task button
    if (addTaskBtn) {
      addTaskBtn.addEventListener('click', () => {
        const description = taskInput.value;
        if (TaskManager.addTask(description)) {
          taskInput.value = '';
          this.render();
        } else {
          // Show error feedback
          taskInput.style.borderColor = 'var(--error)';
          setTimeout(() => {
            taskInput.style.borderColor = '';
          }, 2000);
        }
      });
    }

    // Handle Enter key in task input
    if (taskInput) {
      taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          addTaskBtn.click();
        }
      });
    }
  }
};

// ============================================================================
// 6. FOCUS TIMER MODULE - Pomodoro-style timer functionality
// ============================================================================

const FocusTimer = {
  state: {
    sessionDuration: 1500, // 25 minutes in seconds
    timeRemaining: 1500,
    isRunning: false,
    intervalId: null
  },

  /**
   * Formats seconds to MM:SS format
   * @param {number} seconds - Total seconds
   * @returns {string} - Formatted time string
   */
  formatTime: function(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  },

  /**
   * Alias for formatTime - formats seconds to MM:SS format
   * @param {number} seconds - Total seconds
   * @returns {string} - Formatted time string "MM:SS"
   */
  formatTimer: function(seconds) {
    return this.formatTime(seconds);
  },

  /**
   * Updates the timer display in the DOM
   */
  updateDisplay: function() {
    const timerDisplay = document.getElementById('timerDisplay');
    if (timerDisplay) {
      timerDisplay.textContent = this.formatTime(this.state.timeRemaining);
    }
  },

  /**
   * Starts the countdown timer
   */
  startTimer: function() {
    if (this.state.isRunning) return;

    this.state.isRunning = true;
    this.updateButtons();

    this.state.intervalId = setInterval(() => {
      this.state.timeRemaining--;

      if (this.state.timeRemaining <= 0) {
        this.timerComplete();
      } else {
        this.updateDisplay();
      }
    }, 1000);
  },

  /**
   * Pauses the timer
   */
  pauseTimer: function() {
    if (!this.state.isRunning) return;

    this.state.isRunning = false;
    clearInterval(this.state.intervalId);
    this.state.intervalId = null;
    this.updateButtons();
    this.updateDisplay();
  },

  /**
   * Resets the timer to session duration
   */
  resetTimer: function() {
    this.pauseTimer();
    this.state.timeRemaining = this.state.sessionDuration;
    this.updateDisplay();
  },

  /**
   * Called when timer reaches zero
   */
  timerComplete: function() {
    this.pauseTimer();
    this.state.timeRemaining = this.state.sessionDuration;
    this.updateDisplay();
    alert('Focus session complete! Great work!');
  },

  /**
   * Updates button states based on timer state
   */
  updateButtons: function() {
    const startBtn = document.getElementById('startTimerBtn');
    const pauseBtn = document.getElementById('pauseTimerBtn');

    if (this.state.isRunning) {
      startBtn.disabled = true;
      pauseBtn.disabled = false;
    } else {
      startBtn.disabled = false;
      pauseBtn.disabled = true;
    }
  },

  /**
   * Sets session duration from user input
   * @param {number} minutes - Duration in minutes
   */
  setSessionDuration: function(minutes) {
    const duration = Math.max(1, Math.min(60, parseInt(minutes) || 25));
    this.state.sessionDuration = duration * 60;

    // Update preferences
    const preferences = Storage.load('userPreferences', {});
    preferences.timerDuration = duration;
    preferences.lastUpdated = Date.now();
    Storage.save('userPreferences', preferences);

    // If timer is not running, update display immediately
    if (!this.state.isRunning) {
      this.state.timeRemaining = this.state.sessionDuration;
      this.updateDisplay();
    }
  },

  /**
   * Initializes focus timer and event listeners
   */
  init: function() {
    // Load saved duration from preferences
    const preferences = Storage.load('userPreferences', {});
    if (preferences.timerDuration) {
      this.state.sessionDuration = preferences.timerDuration * 60;
      this.state.timeRemaining = this.state.sessionDuration;
    }

    this.updateDisplay();
    this.updateButtons();

    const startBtn = document.getElementById('startTimerBtn');
    const pauseBtn = document.getElementById('pauseTimerBtn');
    const resetBtn = document.getElementById('resetTimerBtn');
    const durationInput = document.getElementById('timerDuration');
    const saveDurationBtn = document.getElementById('saveDurationBtn');

    if (startBtn) {
      startBtn.addEventListener('click', () => this.startTimer());
    }

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => this.pauseTimer());
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetTimer());
    }

    if (saveDurationBtn) {
      saveDurationBtn.addEventListener('click', () => {
        this.setSessionDuration(durationInput.value);
      });
    }

    if (durationInput) {
      durationInput.value = this.state.sessionDuration / 60;
      durationInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          saveDurationBtn.click();
        }
      });
    }
  }
};

// ============================================================================
// 7. QUICK LINKS MANAGER MODULE - Link CRUD operations
// ============================================================================

const LinkManager = {
  /**
   * Generates a unique link ID
   * @returns {string} - Unique link ID
   */
  generateId: function() {
    return generateUniqueId('link');
  },

  /**
   * Validates URL format (basic validation)
   * @param {string} url - URL to validate
   * @returns {boolean} - True if valid
   */
  validateUrl: function(url) {
    return validateUrl(url);
  },

  /**
   * Adds a new quick link
   * @param {string} title - Link title
   * @param {string} url - Link URL
   * @returns {boolean} - True if successful
   */
  addLink: function(title, url) {
    const trimmedTitle = title.trim();
    const trimmedUrl = url.trim();

    if (trimmedTitle.length === 0) {
      console.warn('Link title cannot be empty');
      return false;
    }

    if (!this.validateUrl(trimmedUrl)) {
      console.warn('Invalid URL format');
      return false;
    }

    const links = this.getLinks();
    const newLink = {
      id: this.generateId(),
      title: trimmedTitle,
      url: trimmedUrl,
      createdAt: Date.now()
    };

    links.push(newLink);
    Storage.save('quickLinks', links);
    return true;
  },

  /**
   * Retrieves all quick links from storage
   * @returns {Array} - Array of link objects
   */
  getLinks: function() {
    return Storage.load('quickLinks', []);
  },

  /**
   * Deletes a quick link
   * @param {string} linkId - Link ID
   */
  deleteLink: function(linkId) {
    const links = this.getLinks();
    const filtered = links.filter(l => l.id !== linkId);
    Storage.save('quickLinks', filtered);
  }
};

/**
 * Renders all quick links (wrapper function for LinkRenderer.render)
 * Alias for LinkRenderer.render() to match task requirements
 */
function renderQuickLinks() {
  return LinkRenderer.render();
}

// ============================================================================
// 8. LINK RENDERER MODULE - DOM rendering for quick links
// ============================================================================

const LinkRenderer = {
  /**
   * Renders all quick links
   */
  render: function() {
    const container = document.getElementById('quickLinksList');
    if (!container) return;

    const links = LinkManager.getLinks();
    container.innerHTML = '';

    if (links.length === 0) {
      return; // Empty state: show nothing
    }

    links.forEach(link => {
      const button = document.createElement('button');
      button.className = 'quick-link-btn';
      button.dataset.linkId = link.id;

      const linkElement = document.createElement('a');
      linkElement.href = link.url;
      linkElement.target = '_blank';
      linkElement.rel = 'noopener noreferrer';
      linkElement.className = 'quick-link-btn__link';
      linkElement.textContent = link.title;
      linkElement.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'quick-link-btn__delete';
      deleteBtn.textContent = '×';
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        LinkManager.deleteLink(link.id);
        this.render();
      });

      button.appendChild(linkElement);
      button.appendChild(deleteBtn);

      container.appendChild(button);
    });
  },

  /**
   * Initializes link rendering and event listeners
   */
  init: function() {
    const linkTitleInput = document.getElementById('linkTitle');
    const linkUrlInput = document.getElementById('linkUrl');
    const addLinkBtn = document.getElementById('addLinkBtn');

    this.render();

    if (addLinkBtn) {
      addLinkBtn.addEventListener('click', () => {
        const title = linkTitleInput.value;
        const url = linkUrlInput.value;

        if (LinkManager.addLink(title, url)) {
          linkTitleInput.value = '';
          linkUrlInput.value = '';
          this.render();
        } else {
          // Show error feedback
          linkTitleInput.style.borderColor = 'var(--error)';
          linkUrlInput.style.borderColor = 'var(--error)';
          setTimeout(() => {
            linkTitleInput.style.borderColor = '';
            linkUrlInput.style.borderColor = '';
          }, 2000);
        }
      });
    }
  }
};

// ============================================================================
// 9. THEME MANAGER MODULE - Light/Dark theme system
// ============================================================================

const ThemeManager = {
  /**
   * Applies a theme to the document
   * @param {string} themeName - Theme name ('light' or 'dark')
   */
  setTheme: function(themeName) {
    const validTheme = themeName === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', validTheme);

    // Save preference
    const preferences = Storage.load('userPreferences', {});
    preferences.theme = validTheme;
    preferences.lastUpdated = Date.now();
    Storage.save('userPreferences', preferences);

    this.updateToggleIcon();
  },

  /**
   * Toggles between light and dark themes
   */
  toggleTheme: function() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = current === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  },

  /**
   * Updates the theme toggle button icon
   */
  updateToggleIcon: function() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const toggleBtn = document.querySelector('.theme-toggle__icon');
    if (toggleBtn) {
      toggleBtn.textContent = current === 'light' ? '🌙' : '☀️';
    }
  },

  /**
   * Initializes theme system
   */
  init: function() {
    // Load saved theme preference
    const preferences = Storage.load('userPreferences', {});
    const savedTheme = preferences.theme || 'light';
    this.setTheme(savedTheme);

    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => this.toggleTheme());
    }
  }
};

// ============================================================================
// 10. APPLICATION INITIALIZATION
// ============================================================================

const App = {
  /**
   * Initializes all modules and starts the application
   */
  init: function() {
    // Initialize task system first to load persisted data
    TaskManager.initializeTasks();
    
    // Initialize all other modules
    TimeDisplay.init();
    Greeting.init();
    ThemeManager.init();
    TaskRenderer.init();
    LinkRenderer.init();
    FocusTimer.init();

    console.log('To-Do List Life Dashboard initialized');
  }
};

// ============================================================================
// 11. ENTRY POINT - Start application when DOM is ready
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
