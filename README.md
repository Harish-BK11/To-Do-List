# ZenTask — Premium Modern To-Do List Application

ZenTask is a fully responsive, feature-rich, and visually stunning productivity manager web application built using **HTML, CSS, and Vanilla JavaScript**. Designed with modern glassmorphism aesthetics, dynamic mesh gradients, smooth micro-animations, and full-featured utility capabilities, ZenTask offers a premium-tier user experience.

---

## 🌟 Key Features

### 📋 Task Management
- **Task CRUD**: Add new tasks, edit descriptions inline by double-clicking, and delete items.
- **Task Actions**: Star/favorite important tasks, duplicate existing tasks, copy task text to clipboard, and pin tasks to keep them anchored at the top of your list.
- **Bulk Actions**: Delete all tasks with a safety confirmation modal or clear completed tasks immediately.

### 🏷️ Categories & Priorities
- **Categorization**: Sort tasks into **Personal**, **Work**, **Study**, **Shopping**, **Health**, and **Others** categories, each equipped with its own distinct colored neon status indicator.
- **Priorities**: Assign **Low**, **Medium**, or **High** priority levels to quickly recognize urgent actions.

### 📅 Due Dates & Overdue Highlights
- Select custom due dates and times.
- Real-time remaining time trackers (e.g. `2d left`, `3h left`, `Due now`).
- Overdue tasks automatically shift to alert-red borders and badge statuses.

### 🔍 Advanced Search, Filters & Sorting
- **Live Search**: Instant keyword filtering as you type.
- **Multi-parameter Filters**: Combine Category, Priority, and Completion Status filters.
- **Complex Sorting**: Sort by **Newest First**, **Oldest First**, **Alphabetical (A-Z)**, **Due Date**, or **Priority Level**.

### 📊 Statistics Dashboard
- Instant calculations tracking **Total Tasks**, **Completed Tasks**, **Pending Tasks**, and **Overdue Tasks**.
- Animated **Circular Radial Progress Chart** and **Linear Progress Indicators** representing task completion rates.
- Category distribution summary items with count metrics.

### 🛠️ Extensibility & Convenience
- **Data Persistence**: Local Storage preserves tasks, active filters, sort metrics, and preferences through page reloads.
- **Backup & Portability**: Export tasks to a formatted JSON file or import previously saved backup JSON structures.
- **Interactive Celebration**: Canvas-confetti bursts trigger upon 100% completion of all tasks.
- **Keyboard Shortcuts**: Comprehensive keyboard shortcuts for super-users (Ctrl+N, Ctrl+/, Alt+C, Escape, etc.).

---

## 🎨 Visual Aesthetics & UX
- **Glassmorphic Cards**: Utilizes translucent white/dark cards with frosted backdrop blurs (`backdrop-filter`) and light outlines.
- **Theme Engine**: Seamless toggle between deep cyber-dark mode and paper-light mode.
- **Animated Orbs**: Softly floating blur gradient spheres in the background creating depth.
- **Responsiveness**: Mobile-first grid layouts adjusting beautifully from 320px mobile viewports up to large desktop screens.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl` + `I` or `Ctrl` + `N` | Focus Task Input Box |
| `Ctrl` + `/` | Focus Live Search Box |
| `Ctrl` + `T` | Toggle Light/Dark Mode |
| `Alt` + `C` | Clear Completed Tasks |
| `Alt` + `H` or `?` | Show Shortcuts Helper Modal |
| `Esc` | Close Active Modals / Cancel inline editing |
| `Enter` | Save task creation / Save inline text edit |
| *Double-Click text* | Enter inline editing mode |

---

## 🛠️ Technologies Used
- **Structure**: Semantic HTML5 (fully compliant with `aria` accessibility controls)
- **Styling**: Vanilla CSS3 (Custom Variables, Flexbox, Grid, keyframe animations)
- **Programming**: ES6+ JavaScript (Modern event listeners, dynamic DOM nodes, Local Storage, JSON Serialization, FileReader APIs)
- **Assets**: 
  - [Google Fonts](https://fonts.google.com/) (Poppins & Inter)
  - [Font Awesome Icons](https://fontawesome.com/) (Version 6.x)
  - [Canvas Confetti](https://github.com/catdad/canvas-confetti) (CDN Library with native JS fallback)

---

## 📂 Folder Structure

```text
ToDo-App/
├── index.html                  # Main application markup
├── style.css                   # Glassmorphic themes and layout definitions
├── script.js                   # Application state logic and event systems
├── README.md                   # Documentation guide
└── assets/
    └── images/
        └── empty_state.svg     # SVG illustration for empty states
```

---

## 🚀 Installation & Usage

No complex setup, build tools, or packages are needed. Since the application uses standard web specifications, you can run it instantly:

1. **Clone or Download** the folder structure into your local environment.
2. Open `index.html` directly in any modern browser (Chrome, Safari, Firefox, Edge, etc.) by double-clicking it.
3. Start organizing your day!

---

## 🔮 Future Improvements
- **Sub-Tasks Checklist**: Allow breaking down larger items into sub-tasks.
- **Recurring Tasks**: Set items to reset daily, weekly, or monthly.
- **Audio Cues**: Add soft modern audio cues for task completions.
- **Custom Categories**: Let users create custom categories with custom colors.
