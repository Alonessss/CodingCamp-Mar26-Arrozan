# Technology Stack

## Core Technologies

- **HTML5**: Semantic markup for structure
- **CSS3**: Styling with custom properties (CSS variables), Grid, and Flexbox
- **Vanilla JavaScript**: No frameworks or external dependencies
- **Local Storage API**: Client-side data persistence

## Architecture Pattern

Component-based architecture with five modules:
- `GreetingModule`: Time/date display and greetings
- `TimerModule`: Pomodoro timer functionality
- `TodoListModule`: Task management
- `QuickLinksModule`: Link management
- `StorageManager`: Local Storage abstraction layer

## Project Structure

```
/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # Single stylesheet
└── js/
    └── app.js          # Single JavaScript file with all modules
```

## Testing Stack

- **Unit Testing**: Jest, Vitest, or Mocha
- **Property-Based Testing**: fast-check library (minimum 100 iterations per property)
- **Browser Testing**: Manual testing in Chrome, Firefox, Edge, Safari
- **DOM Testing**: JSDOM or similar for headless testing

## Common Commands

Since this is a vanilla JavaScript project with no build system:

- **Development**: Open `index.html` directly in a browser or use a simple HTTP server
- **Testing**: `npm test` or `vitest --run` (if test framework is configured)
- **Linting**: `eslint js/` (if ESLint is configured)

No build, compile, or bundling steps required.

## Design Principles

- Mobile-first responsive design
- Zero external dependencies (no npm packages in production code)
- Single CSS file for maintainability
- Single JavaScript file with module pattern
- BEM-like naming convention for CSS classes
- Minimum 14px font size for readability
- WCAG-compliant color contrast ratios
