# 🚀 AI Smart Complaint Management App (Frontend)

A production-grade React Native frontend for a university/office complaint management system. This app features role-based access, a modern "Soft UI" design, and simulated AI capabilities.

## 📱 App Overview

This project is a fully structured mobile application frontend. It includes complex navigation flows, state management, and reusable components.

### 👥 User Roles
1.  **Student**: Can create complaints, view history, and receive replies.
2.  **Admin**: Can manage all complaints, filter by priority, update status, and generate AI-suggested replies.

### 🧠 AI Features (Simulated)
*   **Auto-Category Detection**: Automatically classifies complaints into Academic, IT Support, Hostel, Finance, or Administration.
*   **Priority Detection**: Suggests priority (Low, Medium, High, Critical) based on keywords in the description.
*   **AI Reply Suggestion**: Generates professional responses based on the complaint category for admins.

---

## 🔐 Login Credentials (Dummy)

Use these credentials to explore the different roles:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@uni.edu` | `password123` |
| **Admin** | `admin@uni.edu` | `password123` |

---

## 📂 Folder Structure

```text
src/
 ├── components/       # Reusable components (ComplaintCard, StatusBadge, etc.)
 ├── context/          # State management (AuthContext, ComplaintContext)
 ├── navigation/       # Navigation logic (Stack & Bottom Tabs)
 ├── screens/          # Application screens
 │    ├── auth/        # Login & Register
 │    ├── student/     # Student Dashboard & Complaint Submission
 │    └── admin/       # Admin Dashboard & Reply Management
 ├── theme/            # Design system (Colors, Typography, Shadows)
 ├── utils/            # Dummy data and Mock logic
 └── App.js            # Entry point
```

## 🛠️ Features Implemented

*   ✅ **Modern UI/UX**: Glassmorphism and Soft UI aesthetic.
*   ✅ **Role-Based Navigation**: Separate dashboards for students and admins.
*   ✅ **Interactive Dashboards**: Statistical overview for both roles.
*   ✅ **Real-time Simulation**: Complaints added in-app persist during the session.
*   ✅ **AI-Powered Logic**: Category and Priority detection simulation.
*   ✅ **Filtering**: Admin can filter complaints by status.

## 🚀 Getting Started

1.  Navigate to the `MyApp` directory.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the application:
    ```bash
    npx react-native start
    ```
4.  Run on your preferred platform:
    ```bash
    npx react-native run-android  # For Android
    npx react-native run-ios      # For iOS
    ```

---

**Developed with ❤️ as an Advanced Coding Prototype.**
