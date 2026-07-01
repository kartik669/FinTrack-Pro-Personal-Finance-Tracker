# FinTrack Pro 📊

FinTrack Pro is a premium, client-side personal finance tracker designed to help you monitor, manage, and optimize your transactions in real-time. Built using modern semantic HTML, clean CSS styling with dark mode support, and dynamic vanilla JavaScript, it provides a gorgeous, responsive, and functional interface for personal budgeting.

## Features ✨

- **Financial Dashboard**: View your current balance, total income, total expense, and transaction count at a glance.
- **Dynamic Charting**: Built-in cash flow analysis visualization powered by **Chart.js**.
- **Transaction History**: Add, edit, delete, and search transactions with type-based filtering (Income/Expense).
- **Theme Preferences**: Toggle between beautiful light and dark modes instantly.
- **Settings configuration**: Customize your profile name and preferred currency display (USD, EUR, GBP, INR, JPY).
- **Route Guarding & Authentication**: A local, client-side authentication guard system to protect views and secure access.

## Tech Stack 🛠️

- **Markup**: HTML5 (Semantic Structure)
- **Styling**: Vanilla CSS (including Custom HSL properties, custom dark theme variables, and glassmorphism elements)
- **Scripting**: Vanilla JavaScript (ES6+)
- **Icons**: Font Awesome 6.4.0
- **Fonts**: Google Fonts (Inter)
- **Charts**: Chart.js (CDN-delivered)

## Getting Started 🚀

To run this project locally:

1. Clone this repository:
   ```bash
   git clone https://github.com/kartik669/FinTrack-Pro-Personal-Finance-Tracker.git
   ```
2. Open `login.html` or `index.html` directly in any modern web browser, or run a local development server using tools like VS Code Live Server.

## Project Structure 📁

- `index.html`: The main dashboard page of the app.
- `login.html`: The user authentication login page.
- `register.html`: The new account creation registration page.
- `styles.css`: The styling system containing custom CSS animations, color schemes, and layout configs.
- `auth.js`: Logic for managing local session authorization, user registration, and authentication route guard checks.
- `script.js`: Main dashboard business logic handling transaction CRUD, data persistence, and Chart.js rendering.
- `.gitignore`: Configured to exclude system files and temporary environment configs.
