🏷️ Productr – Product Management System

A full-stack product management system with OTP-based authentication and secure product handling. Built using React, Node.js, Express, MongoDB, and Tailwind CSS.


✨ Key Features

🔐 OTP-based Signup & Login (JWT secured)

🛡️ Protected Routes & Authorization

📦 Product CRUD (Create, Read, Update, Delete)

🖼️ Multiple Image Uploads (Cloudinary)

📊 Publish / Unpublish Products

🏷️ Categories, Pricing & Stock Management

🎨 Modern, Responsive UI with Tailwind

⚡ Fast frontend using Vite


-> User Experience

🎨 Modern UI/UX - Beautiful interface with Tailwind CSS
📱 Fully Responsive - Works seamlessly on mobile, tablet, and desktop
🔍 SEO Optimized - Meta tags and semantic HTML
⚡ Fast Performance - Vite for lightning-fast development
🎯 User-Friendly - Intuitive navigation and clear feedback
🌐 Landing Page - Attractive landing page for new visitors

🚀 Tech Stack

Frontend: React 18, Vite, Tailwind CSS, Axios
Backend: Node.js, Express.js, MongoDB, JWT, Multer, Cloudinary

📁 Project Structure
productr-app/
├── client/                 # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # Context API
│   │   ├── services/      # API calls
│   │   ├── routes/        # Route configuration
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/                # Backend (Node.js + Express)
    ├── config/            # Database & Cloudinary config
    ├── models/            # MongoDB schemas
    ├── controllers/       # Business logic
    ├── routes/            # API routes
    ├── middlewares/       # Auth & error handling
    ├── utils/             # Helper functions
    ├── uploads/           # Temporary file storage
    ├── server.js
    └── package.json
🛠️ Installation & Setup
Prerequisites

Node.js (v16 or higher)
MongoDB (local or Atlas)



🔒 Security Features---->>>
JWT token authentication
Password-less OTP login
Protected routes
Input validation
File type validation
CORS configuration

📁 Project Structure
productr-app/
client/    → React frontend  
server/    → Node + Express backend  

🛠️ Setup
git clone <repo-url>
cd productr-app

Backend
cd server
npm install
npm run dev

Frontend
cd client
npm install
npm run dev


Create .env in both client and server



👨‍💻 Author
Your Name -Ankit Kumar Singhal
🤝 Contributing
Contributions, issues, and feature requests are welcome!

Made with ❤️ BY ANKIT KUMAR SINGHAL