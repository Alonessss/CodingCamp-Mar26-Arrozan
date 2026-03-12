# Project Structure

## Directory Organization

```
/
├── .git/                           # Git repository
├── .kiro/                          # Kiro configuration and specs
│   ├── specs/                      # Feature specifications
│   │   └── productivity-dashboard/ # Current feature spec
│   │       ├── .config.kiro        # Spec configuration
│   │       ├── requirements.md     # Requirements document
│   │       ├── design.md           # Design document
│   │       └── tasks.md            # Implementation tasks
│   └── steering/                   # AI assistant guidance documents
│       ├── product.md              # Product overview
│       ├── tech.md                 # Technology stack
│       └── structure.md            # This file
├── css/                            # Stylesheets
│   └── styles.css                  # Main stylesheet
├── js/                             # JavaScript modules
│   └── app.js                      # Main application file
├── tests/                          # Test files (if configured)
│   ├── unit/                       # Unit tests
│   ├── property/                   # Property-based tests
│   └── integration/                # Integration tests
├── index.html                      # Main HTML entry point
└── README.md                       # Project documentation
```

## File Naming Conventions

- HTML: `index.html` (single file)
- CSS: `styles.css` (single file)
- JavaScript: `app.js` (single file with module pattern)
- Tests: `*.test.js` or `*.spec.js`
- Spec files: Use kebab-case (e.g., `productivity-dashboard`)

## Module Organization in app.js

The single JavaScript file contains five modules in this order:

1. `StorageManager` - Local Storage abstraction (no dependencies)
2. `GreetingModule` - Time/date display (depends on StorageManager)
3. `TimerModule` - Pomodoro timer (depends on StorageManager)
4. `TodoListModule` - Task management (depends on StorageManager)
5. `QuickLinksModule` - Link management (depends on StorageManager)
6. Initialization code - Runs on DOMContentLoaded

## CSS Organization in styles.css

The single stylesheet is organized in sections:

1. CSS Reset/Base Styles
2. CSS Custom Properties (variables)
3. Layout (Grid/Flexbox)
4. Typography
5. Component Styles (greeting, timer, todo, links)
6. Interactive Elements (buttons, forms, inputs)
7. Utility Classes
8. Responsive Media Queries

## Data Storage Keys

Local Storage uses namespaced keys:
- `productivity-dashboard-tasks`: Array of task objects
- `productivity-dashboard-links`: Array of link objects

## Spec-Driven Development

This project follows spec-driven development methodology:
- Requirements define what the system should do
- Design documents the technical approach
- Tasks break down implementation into steps
- Property-based tests validate correctness properties
- Unit tests verify specific examples and edge cases
