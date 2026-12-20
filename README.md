# StudySprint

StudySprint is a responsive student study-planning and progress-tracking web app. It is built with React, TypeScript, and Vite, and stores study records in the browser using localStorage (no account or login required).

## Features

- Student onboarding, subject setup, weekly goal, and exam date
- Add, edit, archive, and restore subjects
- Study planner with session overlap checks
- Study-entry logging with duration and confidence rating
- Searchable and filterable study history with edit and delete
- Dashboard with rolling seven-day study totals, goal progress, and streaks
- Calendar-week and rolling-seven-day analytics
- Smart inactivity and weekly-target alerts with an on/off setting
- Focus timer, demo data, and workspace settings

## Requirements

- Node.js 20.19+ or 22.12+
- npm
## Tools and Libraries Used

### Core Technologies
- React 18.3.1 — User interface development
- TypeScript 5.9.3 — Type-safe JavaScript
- Vite 7.3.8 — Development server and production build
- CSS — Application styling

### Libraries
- React DOM 18.3.1 — DOM rendering
- Lucide React 0.446.0 — Icons
- Supabase JS 2.120.1 — Supabase client library

### Development and Build Tools
- ESLint 9.39.5 — Code quality and linting
- TypeScript ESLint 8.76.0 — TypeScript linting
- ESLint React Hooks 5.2.0 — React Hooks rules
- ESLint React Refresh 0.4.26 — React refresh linting
- Vite React Plugin 5.2.0 — React integration
- Tailwind CSS 3.4.19 — Utility-first CSS framework
- PostCSS 8.5.35 — CSS processing
- Autoprefixer 10.7.1 — CSS vendor prefixes
- @types/react 18.3.33 and @types/react-dom 18.3.7 — Type definitions
- @eslint/js 9.39.5 — ESLint JavaScript configuration

### Data Storage
- Browser LocalStorage — Local persistence of study data

*Note: These are the dependencies listed in the project's package.json. Their presence does not necessarily mean every library is actively used in the application.*
## AI Tools and Development Disclosure

StudySprint was developed with the assistance of AI-powered development tools.

**AI tools used:**
- **Bolt.new:** AI-assisted application generation, code creation and interface development.
- **ChatGPT (OpenAI):** Feature planning, requirement analysis, code assistance, debugging, troubleshooting and documentation.

**How AI was used:**
- Translating project requirements into application features.
- Generating and refining React and TypeScript code.
- Designing and improving the user interface.
- Identifying and resolving technical issues.
- Reviewing functionality against the project requirements.

The developer guided the development process, reviewed the generated implementation, performed local testing and made project decisions.

AI tools were used as development assistants, and their contribution is disclosed transparently.



## Data and privacy

Study records are saved in the browser's localStorage on the device and browser where the app is used. There is no login or cloud database configured. Clearing browser site data can remove locally stored study records. Demo data is optional and can be enabled from the app.


