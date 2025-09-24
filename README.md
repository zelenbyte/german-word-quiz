# 🌐 German Word Quiz

A fun, interactive English ↔ German vocabulary quiz built with Angular 20+, Bootstrap 5+, and modern Angular features like standalone components, signals, and lazy-loaded routes.
Players can register, log in, and test their vocabulary knowledge in either direction, tracking their progress as they go.

## ✨ Features

- ⚡ Modern Angular 20+ with Standalone Components – no NgModule required.
- 🔑 Authentication (login & register) with protected routes.
- 🖼️ Profile Photos – stored per user using localStorage.
- 🧩 Two Quiz Modes:
  - German → English
  - English → German
- 🎯 Progress Tracking – see your score and review results after each quiz.
- 💡 Responsive UI – powered by Bootstrap 5+ for seamless desktop & mobile experience.
- 🎨 Smooth animations for a playful learning vibe.
- 🛡️ Guards (AuthGuard & GuestGuard) to control access to protected pages.


## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v22+ recommended)
- [Angular CLI](https://angular.io/cli) (v20+)

### Installation
```bash
# Clone the repository
git clone https://github.com/zelenbyte/german-word-quiz.git
cd german-word-quiz

# Install dependencies
npm install
```

### Development Server
```bash
ng serve
```
Then open [http://localhost:4200](http://localhost:4200) in your browser.

### Build for Production
```bash
ng build
```
The production-ready files will be in the `dist/` folder.

## 🛡️ Authentication & Guards

- **AuthGuard** – protects quiz & account settings pages; redirects unauthenticated users to login with a custom message.
- **GuestGuard** – prevents logged-in users from accessing login/register pages.

## ⚙️ Tech Stack

| 🛠️ Technology | 🌟 Purpose                                                      |
|---------------|------------------------------------------------------------------|
| **Angular 20.3.0**  | Frontend framework with **signals**, powerful routing, and standalone components |
| **Bootstrap 5.3.8** | Modern, responsive UI styling for desktop & mobile layouts  |
| **TypeScript 5.9.2**| Strongly-typed JavaScript for safer and more maintainable code |
| **LocalStorage**    | Stores profile photos and user session data in the browser |

## 🧪 Running Tests

The project includes basic unit tests for components and services.
```bash
ng test
```

## 📜 License

MIT License © 2025 Zelenbaba Damjan

## 💡 Future Improvements

- ✅ Add multiplayer mode or leaderboards.
- ✅ Integrate real APIs for more diverse word sets.
- ✅ Dark mode support.


## 🌟 Support

If you like this project, **star this repository** ⭐ and share it with friends learning German!
