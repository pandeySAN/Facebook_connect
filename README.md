# ConnectCore – A Minimal Social Networking Platform

A lightweight, modern social networking application built with **React (Vite)**, **Supabase**, **TailwindCSS**, and **TypeScript**.
Users can authenticate, create posts, like/comment, manage friends, and edit profiles.

---

## 🚀 Features

### 🔐 Authentication

* Email + password login/signup
* Protected routes
* User profiles stored in Supabase

### 🏠 Feed

* Create posts
* Like/unlike posts
* Comment in real-time
* Clean, modern UI

### 👤 User Profiles

* View any user's profile
* Update your own name, bio, and contact info
* View all posts by the profile owner

### 👥 Friend System

* Send friend requests
* Accept or reject requests
* View all friends
* Remove friends

### 🎨 Modern UI/UX

* TailwindCSS
* ShadCN UI components
* Lucide icons
* Fully responsive design

---

## 🛠️ Tech Stack

| Category   | Technology                |
| ---------- | ------------------------- |
| Frontend   | React, Vite, TypeScript   |
| Backend    | Supabase (Auth, Database) |
| Styling    | TailwindCSS, ShadCN UI    |
| Routing    | React Router DOM          |
| Async/Data | React Query               |
| Icons      | Lucide-react              |
| Utils      | clsx, tailwind-merge      |

---

## 📂 Folder Structure

```
connect-core/
│── src/
│   ├── components/
│   ├── pages/
│   ├── lib/
│   ├── integrations/supabase/
│   └── App.tsx
│
├── index.html
├── package.json
├── tailwind.config.ts
├── vite.config.ts
└── README.md
```

---

## ⚙️ Getting Started

### 1️⃣ Clone the repository

```bash
git clone https://github.com/your-username/connect-core.git
cd connect-core
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Environment variables

Create a `.env` file:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_public_anon_key
```

### 4️⃣ Start development server

```bash
npm run dev -- --port 5173
```

Visit your app at:

> **[http://localhost:5173](http://localhost:5173)**

---

## 🧱 Supabase Schema (Required Tables)

### `profiles`

* id (uuid)
* name
* bio
* contact_info
* profile_photo
* is_private

### `posts`

* id (uuid)
* user_id
* content
* created_at

### `likes`

* id (uuid)
* post_id
* user_id

### `comments`

* id (uuid)
* post_id
* user_id
* content

### `friends`

* id (uuid)
* user_id
* friend_id
* status

---

## 🚀 Deployment (Vercel)

Add a `vercel.json`:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

Deploy:

```bash
npm run build
vercel deploy
```

---

## 🤝 Contributing

Feel free to open issues or submit pull requests.

---

## 📄 License

MIT License
