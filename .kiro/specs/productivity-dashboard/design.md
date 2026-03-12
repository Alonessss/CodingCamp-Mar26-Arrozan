# Design Document: Productivity Dashboard

## Overview

The Productivity Dashboard is a single-page web application built with vanilla HTML, CSS, and JavaScript that provides users with essential productivity tools in a clean, minimalist interface. The application consists of four main components: a greeting display with real-time clock, a 25-minute Pomodoro focus timer, a to-do list manager, and a quick links organizer. All user data is persisted locally using the browser's Local Storage API, ensuring privacy and offline functionality.

The design emphasizes simplicity, performance, and maintainability by avoiding external dependencies and frameworks. The entire application runs client-side with no server requirements, making it easily deployable as a static site or browser extension.

## Architecture

### System Architecture

The application follows a component-based architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                         index.html                           │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │  Greeting   │  │ Focus Timer  │  │    Todo List     │   │
│  │  Display    │  │              │  │                  │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Quick Links                             │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                       app.js                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   Greeting   │  │    Timer     │  │   TodoList       │  │
│  │   Module     │  │    Module    │  │   Module         │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│  ┌──────────────┐  ┌──────────────────────────────────────┐│
│  │  QuickLinks  │  │      StorageManager                  ││
│  │   Module     │  │      (Local Storage Abstraction)     ││
│  └──────────────┘  └──────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
                ┌───────────────────────┐
                │  Browser Local Storage │
                └───────────────────────┘
```

### Module Responsibilities

**GreetingModule**: Manages time/date display and time-based greeting logic. Updates every second using `setInterval`.

**TimerModule**: Implements Pomodoro timer with start/stop/reset controls. Manages countdown state and UI updates.

**TodoListModule**: Handles task CRUD operations (create, read, update, delete), completion toggling, and persistence coordination with StorageManager.

**QuickLinksModule**: Manages link CRUD operations, URL validation, and persistence coordination with StorageManager.

**StorageManager**: Provides abstraction layer over Local Storage API with methods for saving/loading/deleting data. Handles JSON serialization/deserialization and error handling for storage operations.

### Data Flow

1. **Initialization**: On page load, each module initializes and requests data from StorageManager
2. **User Interaction**: User actions trigger module methods that update internal state
3. **UI Update**: Modules update their respective DOM elements to reflect state changes
4. **Persistence**: Modules call StorageManager to persist state changes to Local Storage
5. **Timer Updates**: GreetingModule and TimerModule use `setInterval` for periodic updates

## Components and Interfaces

### HTML Structure

The application uses semantic HTML5 with the following structure:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Productivity Dashboard</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <main class="dashboard">
    <!-- Greeting Section -->
    <section class="greeting-section">
      <h1 class="greeting-text"></h1>
      <div class="time-display"></div>
      <div class="date-display"></div>
    </section>

    <!-- Focus Timer Section -->
    <section class="timer-section">
      <h2>Focus Timer</h2>
      <div class="timer-display">25:00</div>
      <div class="timer-controls">
        <button class="btn-start">Start</button>
        <button class="btn-stop">Stop</button>
        <button class="btn-reset">Reset</button>
      </div>
    </section>

    <!-- Todo List Section -->
    <section class="todo-section">
      <h2>To-Do List</h2>
      <form class="todo-form">
        <input type="text" class="todo-input" placeholder="Add a new task...">
        <button type="submit" class="btn-add-task">Add</button>
      </form>
      <ul class="todo-list"></ul>
    </section>

    <!-- Quick Links Section -->
    <section class="links-section">
      <h2>Quick Links</h2>
      <form class="links-form">
        <input type="text" class="link-name-input" placeholder="Website name">
        <input type="url" class="link-url-input" placeholder="https://example.com">
        <button type="submit" class="btn-add-link">Add Link</button>
      </form>
      <div class="links-container"></div>
    </section>
  </main>

  <script src="js/app.js"></script>
</body>
</html>
```

### JavaScript Module Interfaces

#### StorageManager

```javascript
const StorageManager = {
  // Save data to Local Storage
  save(key, data) {
    // Serializes data to JSON and stores under key
    // Returns: boolean indicating success
  },
  
  // Load data from Local Storage
  load(key) {
    // Retrieves and deserializes data from key
    // Returns: parsed data or null if not found
  },
  
  // Remove data from Local Storage
  remove(key) {
    // Deletes data at key
    // Returns: boolean indicating success
  }
}
```

#### GreetingModule

```javascript
const GreetingModule = {
  // Initialize greeting display
  init() {
    // Sets up DOM references and starts clock interval
  },
  
  // Update time and date display
  updateDisplay() {
    // Gets current time, formats it, updates DOM
    // Determines and displays appropriate greeting
  },
  
  // Get time-based greeting
  getGreeting(hour) {
    // Returns: "Good Morning", "Good Afternoon", or "Good Evening"
  }
}
```

#### TimerModule

```javascript
const TimerModule = {
  // Timer state
  state: {
    totalSeconds: 1500,  // 25 minutes in seconds
    remainingSeconds: 1500,
    isRunning: false,
    intervalId: null
  },
  
  // Initialize timer
  init() {
    // Sets up DOM references and event listeners
  },
  
  // Start timer countdown
  start() {
    // Begins countdown using setInterval
  },
  
  // Stop/pause timer
  stop() {
    // Pauses countdown, preserves remaining time
  },
  
  // Reset timer to 25:00
  reset() {
    // Stops countdown and resets to initial state
  },
  
  // Update timer display
  updateDisplay() {
    // Formats remainingSeconds as MM:SS and updates DOM
  },
  
  // Countdown tick (called every second)
  tick() {
    // Decrements remainingSeconds, updates display, checks for completion
  }
}
```

#### TodoListModule

```javascript
const TodoListModule = {
  // Task array
  tasks: [],
  
  // Initialize todo list
  init() {
    // Loads tasks from storage, sets up event listeners, renders list
  },
  
  // Add new task
  addTask(text) {
    // Creates task object, adds to array, saves to storage, renders
    // Returns: task object or null if text is empty
  },
  
  // Toggle task completion
  toggleTask(taskId) {
    // Finds task, toggles completed status, saves, re-renders
  },
  
  // Edit task text
  editTask(taskId, newText) {
    // Finds task, updates text if not empty, saves, re-renders
  },
  
  // Delete task
  deleteTask(taskId) {
    // Removes task from array, saves, re-renders
  },
  
  // Render task list to DOM
  render() {
    // Clears list, creates DOM elements for each task
  },
  
  // Load tasks from storage
  loadTasks() {
    // Retrieves tasks from StorageManager
  },
  
  // Save tasks to storage
  saveTasks() {
    // Persists tasks array via StorageManager
  }
}
```

#### QuickLinksModule

```javascript
const QuickLinksModule = {
  // Links array
  links: [],
  
  // Initialize quick links
  init() {
    // Loads links from storage, sets up event listeners, renders links
  },
  
  // Add new link
  addLink(name, url) {
    // Validates inputs, creates link object, adds to array, saves, renders
    // Returns: link object or null if validation fails
  },
  
  // Delete link
  deleteLink(linkId) {
    // Removes link from array, saves, re-renders
  },
  
  // Open link in new tab
  openLink(url) {
    // Opens URL in new browser tab
  },
  
  // Render links to DOM
  render() {
    // Clears container, creates button elements for each link
  },
  
  // Load links from storage
  loadLinks() {
    // Retrieves links from StorageManager
  },
  
  // Save links to storage
  saveLinks() {
    // Persists links array via StorageManager
  }
}
```

### CSS Architecture

Single `styles.css` file organized in sections:

1. **CSS Reset/Base Styles**: Normalize browser defaults
2. **Layout**: Dashboard grid/flexbox structure, responsive breakpoints
3. **Typography**: Font families, sizes, weights, line heights
4. **Components**: Styles for each module (greeting, timer, todo, links)
5. **Interactive Elements**: Button styles, form inputs, hover/focus states
6. **Utility Classes**: Helper classes for common patterns

Design approach:
- Mobile-first responsive design
- CSS Grid for main layout, Flexbox for component internals
- CSS custom properties (variables) for colors, spacing, typography
- BEM-like naming convention for clarity

## Data Models

### Task Object

```javascript
{
  id: string,           // Unique identifier (timestamp-based)
  text: string,         // Task description
  completed: boolean,   // Completion status
  createdAt: number     // Timestamp of creation
}
```

### Link Object

```javascript
{
  id: string,           // Unique identifier (timestamp-based)
  name: string,         // Display name for the link
  url: string,          // Full URL including protocol
  createdAt: number     // Timestamp of creation
}
```

### Local Storage Keys

- `productivity-dashboard-tasks`: Array of Task objects
- `productivity-dashboard-links`: Array of Link objects

### Data Validation Rules

**Task Text**:
- Must not be empty string
- Must not be only whitespace
- Trimmed before storage

**Link Name**:
- Must not be empty string
- Must not be only whitespace
- Trimmed before storage

**Link URL**:
- Must not be empty string
- Must be valid URL format (checked via URL constructor or regex)
- Must include protocol (http:// or https://)
- If protocol missing, prepend "https://"


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Greeting determination based on time of day

*For any* hour value (0-23), the greeting function should return "Good Morning" for hours 5-11, "Good Afternoon" for hours 12-16, and "Good Evening" for hours 17-4.

**Validates: Requirements 2.1, 2.2, 2.3**

### Property 2: Timer reset returns to initial state

*For any* timer state (running or stopped, at any remaining time), calling reset should return the timer to 25:00 (1500 seconds) and set isRunning to false.

**Validates: Requirements 3.6**

### Property 3: Task creation with valid input

*For any* non-empty, non-whitespace string, calling addTask should create a task object with that text (trimmed), completed status of false, and a unique ID.

**Validates: Requirements 4.1, 4.2**

### Property 4: Task creation persists to storage

*For any* valid task text, after creating a task, loading tasks from Local Storage should include a task with that text.

**Validates: Requirements 4.3**

### Property 5: Empty task input rejection

*For any* string composed entirely of whitespace (including empty string), calling addTask should not create a task, and the task list length should remain unchanged.

**Validates: Requirements 4.4**

### Property 6: Task completion toggle is idempotent

*For any* task, toggling completion status twice should return the task to its original completion state.

**Validates: Requirements 5.1**

### Property 7: Completed tasks have visual indicator

*For any* task with completed status true, the rendered DOM element should include a class or style indicating completion (e.g., "completed" class or strikethrough style).

**Validates: Requirements 5.2**

### Property 8: Task completion changes persist

*For any* task, after toggling its completion status, loading tasks from Local Storage should reflect the new completion status.

**Validates: Requirements 5.3**

### Property 9: Task edit mode displays current text

*For any* task, when entering edit mode, the editable input field should contain the task's current text value.

**Validates: Requirements 6.1**

### Property 10: Task edit with valid input updates text

*For any* task and any non-empty, non-whitespace new text, calling editTask should update the task's text to the new value (trimmed).

**Validates: Requirements 6.2**

### Property 11: Task edits persist to storage

*For any* task, after editing its text with valid input, loading tasks from Local Storage should reflect the new text.

**Validates: Requirements 6.3**

### Property 12: Empty edit input rejection

*For any* task and any string composed entirely of whitespace, calling editTask should not update the task's text, and the original text should remain unchanged.

**Validates: Requirements 6.4**

### Property 13: Task deletion removes from list

*For any* task in the task list, calling deleteTask with that task's ID should result in the task no longer appearing in the tasks array.

**Validates: Requirements 7.1**

### Property 14: Task deletion removes from storage

*For any* task, after deleting it, loading tasks from Local Storage should not include that task.

**Validates: Requirements 7.2**

### Property 15: Task persistence round-trip

*For any* array of valid tasks, saving to Local Storage then loading should produce an equivalent array with the same tasks (same IDs, text, and completion status).

**Validates: Requirements 8.1, 8.2**

### Property 16: Link creation with valid input

*For any* non-empty, non-whitespace name and valid URL string, calling addLink should create a link object with that name (trimmed), URL, and a unique ID.

**Validates: Requirements 9.1, 9.2**

### Property 17: Link creation persists to storage

*For any* valid link name and URL, after creating a link, loading links from Local Storage should include a link with that name and URL.

**Validates: Requirements 9.3**

### Property 18: Empty link input rejection

*For any* link creation attempt where name is whitespace-only or URL is whitespace-only, calling addLink should not create a link, and the links list length should remain unchanged.

**Validates: Requirements 9.4**

### Property 19: Link click opens correct URL

*For any* link with a valid URL, clicking the link button should trigger opening that exact URL in a new tab (verified by checking window.open was called with correct parameters).

**Validates: Requirements 10.1**

### Property 20: Link deletion removes from list

*For any* link in the links list, calling deleteLink with that link's ID should result in the link no longer appearing in the links array.

**Validates: Requirements 11.1**

### Property 21: Link deletion removes from storage

*For any* link, after deleting it, loading links from Local Storage should not include that link.

**Validates: Requirements 11.2**

### Property 22: Link persistence round-trip

*For any* array of valid links, saving to Local Storage then loading should produce an equivalent array with the same links (same IDs, names, and URLs).

**Validates: Requirements 12.1, 12.2**

### Property 23: Storage Manager serialization round-trip

*For any* valid JavaScript object or array, calling StorageManager.save then StorageManager.load with the same key should return an equivalent data structure.

**Validates: General data persistence correctness**

## Error Handling

### Local Storage Errors

**Quota Exceeded**: 
- Catch `QuotaExceededError` when saving data
- Display user-friendly error message: "Storage limit reached. Please delete some items."
- Prevent data loss by maintaining in-memory state even if save fails

**Storage Unavailable**:
- Check for Local Storage availability on initialization using try-catch
- If unavailable (private browsing, disabled), display warning message
- Gracefully degrade: application functions but data won't persist across sessions

**Corrupted Data**:
- Wrap JSON.parse in try-catch when loading data
- If parsing fails, log error and return empty array/default state
- Don't crash the application; allow user to start fresh

### Input Validation Errors

**Invalid Task Text**:
- Trim input before validation
- Reject empty strings and whitespace-only strings
- Provide visual feedback (e.g., shake animation, error message)

**Invalid URL**:
- Use URL constructor to validate URL format
- Catch exceptions for malformed URLs
- If protocol missing, prepend "https://"
- Provide clear error message: "Please enter a valid URL"

### Timer Edge Cases

**Timer at Zero**:
- Stop countdown when reaching 0:00
- Prevent negative time values
- Disable start button when at 0:00 (require reset first)

**Multiple Start Clicks**:
- Check if timer is already running before starting
- Prevent multiple intervals from being created
- Clear existing interval before creating new one

### DOM Manipulation Errors

**Missing Elements**:
- Check for null before manipulating DOM elements
- Log errors if expected elements are missing
- Fail gracefully without crashing the application

**Event Listener Cleanup**:
- Remove event listeners when deleting tasks/links
- Prevent memory leaks from orphaned listeners
- Use event delegation where appropriate to minimize listeners

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining unit tests for specific examples and edge cases with property-based tests for universal correctness guarantees. This ensures both concrete behavior validation and comprehensive input coverage.

### Unit Testing

**Purpose**: Verify specific examples, edge cases, and integration points

**Focus Areas**:
- Initial state verification (timer at 25:00, empty lists on first load)
- Edge cases (timer reaching 0:00, empty storage, whitespace inputs)
- Specific time-based greeting examples (5 AM → "Good Morning", 5 PM → "Good Evening")
- Error conditions (storage unavailable, invalid URLs, corrupted JSON)
- DOM manipulation (elements created/removed correctly)
- Event handling (button clicks trigger correct actions)

**Testing Approach**:
- Use a lightweight testing framework (e.g., Jest, Vitest, or Mocha)
- Mock Local Storage API for isolated testing
- Mock Date object for time-dependent tests
- Use JSDOM or similar for DOM testing without browser
- Test each module independently with mocked dependencies

**Example Unit Tests**:
```javascript
// Greeting module
test('displays "Good Morning" at 8 AM', () => {
  const greeting = GreetingModule.getGreeting(8);
  expect(greeting).toBe('Good Morning');
});

// Timer module
test('timer initializes to 25:00', () => {
  TimerModule.init();
  expect(TimerModule.state.remainingSeconds).toBe(1500);
});

// Todo module with empty input
test('rejects empty task input', () => {
  const initialLength = TodoListModule.tasks.length;
  TodoListModule.addTask('   ');
  expect(TodoListModule.tasks.length).toBe(initialLength);
});

// Storage error handling
test('handles corrupted JSON in storage', () => {
  localStorage.setItem('productivity-dashboard-tasks', 'invalid json');
  const tasks = TodoListModule.loadTasks();
  expect(tasks).toEqual([]);
});
```

### Property-Based Testing

**Purpose**: Verify universal properties hold across all possible inputs through randomized testing

**Library**: Use `fast-check` for JavaScript property-based testing

**Configuration**: Minimum 100 iterations per property test to ensure thorough randomized coverage

**Property Test Structure**:
```javascript
// Each test references its design document property
// Tag format: Feature: productivity-dashboard, Property N: [property text]

fc.assert(
  fc.property(
    // Generators for random inputs
    fc.string(),
    (input) => {
      // Test the property
      // Return true if property holds
    }
  ),
  { numRuns: 100 }
);
```

**Generators Needed**:
- `validTaskText`: Non-empty, non-whitespace strings
- `whitespaceString`: Strings composed only of whitespace
- `validUrl`: Properly formatted URLs with protocols
- `hour`: Integers 0-23 for time testing
- `taskObject`: Valid task objects with id, text, completed, createdAt
- `linkObject`: Valid link objects with id, name, url, createdAt

**Example Property Tests**:

```javascript
// Property 1: Greeting determination
// Feature: productivity-dashboard, Property 1: For any hour value (0-23), 
// the greeting function should return correct greeting based on time ranges
test('greeting determination property', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 23 }),
      (hour) => {
        const greeting = GreetingModule.getGreeting(hour);
        if (hour >= 5 && hour <= 11) {
          return greeting === 'Good Morning';
        } else if (hour >= 12 && hour <= 16) {
          return greeting === 'Good Afternoon';
        } else {
          return greeting === 'Good Evening';
        }
      }
    ),
    { numRuns: 100 }
  );
});

// Property 5: Empty task input rejection
// Feature: productivity-dashboard, Property 5: For any whitespace-only string,
// addTask should not create a task
test('empty task rejection property', () => {
  fc.assert(
    fc.property(
      fc.string().filter(s => s.trim() === ''),
      (whitespaceStr) => {
        const initialLength = TodoListModule.tasks.length;
        TodoListModule.addTask(whitespaceStr);
        return TodoListModule.tasks.length === initialLength;
      }
    ),
    { numRuns: 100 }
  );
});

// Property 15: Task persistence round-trip
// Feature: productivity-dashboard, Property 15: For any array of valid tasks,
// saving then loading should produce equivalent array
test('task persistence round-trip property', () => {
  fc.assert(
    fc.property(
      fc.array(fc.record({
        id: fc.string(),
        text: fc.string().filter(s => s.trim().length > 0),
        completed: fc.boolean(),
        createdAt: fc.integer()
      })),
      (tasks) => {
        StorageManager.save('test-tasks', tasks);
        const loaded = StorageManager.load('test-tasks');
        return JSON.stringify(tasks) === JSON.stringify(loaded);
      }
    ),
    { numRuns: 100 }
  );
});

// Property 6: Task completion toggle idempotence
// Feature: productivity-dashboard, Property 6: For any task,
// toggling completion twice returns to original state
test('task completion toggle idempotence property', () => {
  fc.assert(
    fc.property(
      fc.record({
        id: fc.string(),
        text: fc.string(),
        completed: fc.boolean(),
        createdAt: fc.integer()
      }),
      (task) => {
        TodoListModule.tasks = [task];
        const originalStatus = task.completed;
        TodoListModule.toggleTask(task.id);
        TodoListModule.toggleTask(task.id);
        return TodoListModule.tasks[0].completed === originalStatus;
      }
    ),
    { numRuns: 100 }
  );
});

// Property 23: Storage Manager serialization round-trip
// Feature: productivity-dashboard, Property 23: For any valid object,
// save then load should return equivalent structure
test('storage serialization round-trip property', () => {
  fc.assert(
    fc.property(
      fc.anything(),
      (data) => {
        try {
          StorageManager.save('test-key', data);
          const loaded = StorageManager.load('test-key');
          return JSON.stringify(data) === JSON.stringify(loaded);
        } catch (e) {
          // If data is not JSON-serializable, that's expected
          return true;
        }
      }
    ),
    { numRuns: 100 }
  );
});
```

### Integration Testing

**Browser Testing**:
- Manual testing in Chrome, Firefox, Edge, Safari
- Verify Local Storage persistence across browser sessions
- Test responsive design at different viewport sizes
- Verify accessibility with keyboard navigation

**End-to-End Scenarios**:
- Complete user workflow: add tasks → complete tasks → add links → close/reopen browser → verify persistence
- Timer workflow: start → pause → resume → reset
- Error scenarios: fill storage quota, disable Local Storage, corrupt data

### Test Organization

```
tests/
├── unit/
│   ├── greeting.test.js
│   ├── timer.test.js
│   ├── todo.test.js
│   ├── links.test.js
│   └── storage.test.js
├── property/
│   ├── greeting.property.test.js
│   ├── timer.property.test.js
│   ├── todo.property.test.js
│   ├── links.property.test.js
│   └── storage.property.test.js
└── integration/
    └── e2e.test.js
```

### Testing Balance

- Unit tests focus on specific examples and edge cases (approximately 30-40 tests)
- Property tests verify universal correctness (23 property tests as defined)
- Avoid excessive unit tests for scenarios covered by property tests
- Property tests handle comprehensive input coverage through randomization
- Unit tests complement by testing integration points and specific error conditions

### Continuous Testing

- Run tests on every code change during development
- Use watch mode for rapid feedback
- Ensure all tests pass before considering feature complete
- Maintain test coverage above 80% for core logic modules
