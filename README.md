# ActionBoard

ActionBoard is a modern, dynamic, and intuitive web application designed for comprehensive Task Management, Project Collaboration, and Team Organization. Built with cutting-edge technologies, it provides a premium user experience tailored for productivity.

## Features

- **Project Management**: Create, edit, and organize projects effortlessly. Add custom colors and visibility settings (Private/Team).
- **Task Management**: Assign tasks, set due dates, prioritize, and track task completion in a clean UI.
- **Team Collaboration**: Form teams, invite members, and manage roles seamlessly.
- **Robust Authentication**: Powered by [Better-Auth](https://better-auth.com/), featuring secure login, signup, and session management.
- **Email Verification & Password Reset**: Ensure account security with mandatory email verification and a seamless password recovery flow.
- **Global Search**: Quickly find any project, task, or team with a powerful, real-time search interface.
- **Responsive & Modern Design**: A glassmorphism-inspired UI with smooth animations, dark mode, and vibrant accents.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS & Shadcn UI
- **Database**: MongoDB Atlas (with Mongoose)
- **Authentication**: Better-Auth (MongoDB Adapter)
- **Email Service**: Nodemailer (via Google SMTP)

---

## Configuration & Setup Guide

To run this project locally, you must configure a few external services and environment variables.

### 1. Environment Variables

Create a `.env.local` file at the root of your project and populate it with the following values:

```env
# MongoDB Connection String
MONGODB_URI="mongodb+srv://<username>:<password>@cluster.mongodb.net/actionboard?retryWrites=true&w=majority"

# Better Auth Variables
BETTER_AUTH_SECRET="your_random_secret_string"
BETTER_AUTH_URL="http://localhost:3000"

# Email Configuration (Nodemailer)
GMAIL_USER="your-email@gmail.com"
SMTP_PASSWORD="your-google-app-password"
```

### 2. Setting up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create an account/sign in.
2. Create a new Cluster (the free tier works perfectly).
3. Under **Database Access**, create a new database user with a secure password.
4. Under **Network Access**, whitelist your IP address (or `0.0.0.0/0` for universal access during development).
5. Click **Connect** -> **Connect your application** and copy the connection string.
6. Replace `<username>` and `<password>` in the connection string and add it as your `MONGODB_URI` in `.env.local`.

### 3. Setting up Google App Passwords for Email (Nodemailer)

To enable the application to send Verification and Password Reset emails, you need to configure a Google App Password.

1. Go to your [Google Account Manage page](https://myaccount.google.com/).
2. Navigate to the **Security** tab on the left sidebar.
3. Ensure that **2-Step Verification** is turned ON.
4. Search for **App Passwords** in the top search bar (or find it under the 2-Step Verification settings).
5. Select an App (e.g., "Mail") and Device (e.g., "Other") and type a custom name like `ActionBoard`.
6. Click **Generate**.
7. Google will display a 16-character app password. Copy this password (without spaces).
8. Set `SMTP_PASSWORD="the-16-character-password"` in your `.env.local`.
9. Set `GMAIL_USER="your-email@gmail.com"` to the Google account email you just used.

### 4. Better Auth Setup

Better Auth requires a secret to encrypt cookies and the base URL of your application.

1. Generate a random secret (you can use `openssl rand -base64 32` in your terminal or just type a strong random string).
2. Set it as `BETTER_AUTH_SECRET` in `.env.local`.
3. Set `BETTER_AUTH_URL` to `http://localhost:3000` for local development.

---

## Running the Project

Once your `.env.local` is fully configured, run the following commands:

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Navigate to `http://localhost:3000` in your browser. You're ready to go!
