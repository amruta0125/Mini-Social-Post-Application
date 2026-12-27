# Mini Social Post Application

Full-stack project for a Full Stack Internship Assignment.

> **Status:** Initial project structure scaffolded. Application functionality, database collections, and deployment are not yet implemented.

## Tech Stack

- **Frontend:** React.js with Vite
- **Backend:** Node.js and Express.js
- **Database:** MongoDB with Mongoose
- **Styling:** React Bootstrap and custom CSS (no Tailwind CSS)

## Project Structure

```text
.
├── .gitignore
├── README.md
├── frontend/
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       │   └── custom.css
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
└── backend/
    ├── .env.example
    ├── .gitignore
    ├── package.json
    └── src/
        ├── config/
        │   └── db.js
        ├── controllers/
        ├── middleware/
        ├── models/
        ├── routes/
        ├── utils/
        ├── app.js
        └── server.js
```

## Setup (After Approval)

Dependencies and environment variables will be configured in each folder independently:

- **Frontend:** `frontend/` (`npm install`, then `npm run dev`)
- **Backend:** `backend/` (`npm install`, then `npm run dev`)
