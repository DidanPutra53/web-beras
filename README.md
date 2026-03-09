# Web Beras

![Next.js](https://img.shields.io/badge/NEXT.JS-15-black?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/REACT-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TAILWINDCSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MONGODB-8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/EXPRESS-4-000000?style=for-the-badge&logo=express&logoColor=white)
![Docker](https://img.shields.io/badge/DOCKER-READY-2496ED?style=for-the-badge&logo=docker&logoColor=white)


A web-based inventory management and price monitoring system for rice commodities. Web Beras replaces manual record-keeping with an interactive dashboard that visualizes historical and real-time price trends, while providing full CRUD operations for stock and pricing data.

The application follows a **microservices architecture** — the frontend and backend are fully decoupled, containerized with Docker, and deployed via a CI/CD pipeline using GitHub Actions and Portainer.

---

## Key Features

- **Interactive Dashboard** — Visualize rice price trends (60L and 1L metrics) through Recharts-powered charts for quick data analysis.
- **Inventory Management** — Full CRUD operations for rice stock and pricing with an efficient, responsive interface.
- **Rice Category Management** — Centralized master data for rice types and categories.
- **Price Calculator** — Built-in tool for rice price calculations.
- **Multilingual Support (i18n)** — URL-based locale routing with English (default) and Indonesian (`/id-ID`) support.
- **Dark Mode** — Toggleable dark theme for comfortable viewing.
- **Role-Based Access Control** — Admin and user roles with protected routes and features.
- **Security Hardened API** — JWT authentication, rate limiting, Helmet headers, XSS protection, HPP, and MongoDB query sanitization.
- **CI/CD Pipeline** — Automated builds and deployments to Portainer via GitHub Container Registry (GHCR).

---

## Tech Stack

| Layer          | Technologies                                                                    |
| :------------- | :------------------------------------------------------------------------------ |
| **Frontend**   | Next.js 15, React 19, Redux Toolkit, Tailwind CSS, Shadcn UI, Recharts, Sonner |
| **Backend**    | Express.js, MongoDB (Mongoose), JWT, Bcrypt                                     |
| **Testing**    | Jest, React Testing Library, Supertest                                          |
| **DevOps**     | Docker, Docker Compose, GitHub Actions, GitHub Container Registry, Portainer    |
| **Security**   | Helmet, express-rate-limit, HPP, express-mongo-sanitize, xss-clean              |

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [MongoDB](https://www.mongodb.com/) (local instance or Atlas)
- [Docker](https://www.docker.com/) (optional, for containerized deployment)

---

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/DidanPutra53/web-beras.git
cd web-beras
```

### 2. Using Docker (Recommended)

```bash
docker-compose up -d
```

Once all containers are running, the application will be available at `http://localhost:3003`.

### 3. Manual Setup (Without Docker)

**Backend:**

```bash
cd backend
npm install
# Create your config/config.env file from the provided template
npm run dev
```

**Frontend:**

```bash
cd web-beras-app
npm install
npm run dev
```

The frontend dev server starts on `http://localhost:3000`.

---

## API Endpoints

All API routes are prefixed with `/api/v1`.

### Authentication

| Method | Endpoint                | Access    | Description             |
| :----- | :---------------------- | :-------- | :---------------------- |
| POST   | `/login`                | Public    | User login              |
| GET    | `/logout`               | Auth      | User logout             |
| GET    | `/profile`              | Auth      | Get current user        |
| PUT    | `/password/update`      | Auth      | Update password         |
| POST   | `/admin/register`       | Admin     | Register a new user     |
| GET    | `/admin/users`          | Admin     | List all users          |
| GET    | `/admin/user/:id`       | Admin     | Get user details        |
| PUT    | `/admin/user/:id`       | Admin     | Update user             |
| DELETE | `/admin/user/:id`       | Admin     | Delete user             |

### Rice Products

| Method | Endpoint                | Access    | Description             |
| :----- | :---------------------- | :-------- | :---------------------- |
| GET    | `/allberas`             | Public    | List all rice products  |
| GET    | `/beras/:id`            | Auth      | Get rice product detail |
| POST   | `/admin/createberas`    | Admin     | Create rice product     |
| PUT    | `/admin/beras/:id`      | Admin     | Update rice product     |
| DELETE | `/admin/beras/:id`      | Admin     | Delete rice product     |

### Rice Types

| Method | Endpoint                    | Access | Description          |
| :----- | :-------------------------- | :----- | :------------------- |
| GET    | `/jenisberas`               | Public | List all rice types  |
| GET    | `/admin/jenisberas/:id`     | Admin  | Get rice type detail |
| POST   | `/admin/createjenisberas`   | Admin  | Create rice type     |
| DELETE | `/admin/jenisberas/:id`     | Admin  | Delete rice type     |

---

## Project Structure

```
web-beras/
├── backend/             # Express.js API server
├── web-beras-app/       # Next.js frontend application
├── docker-compose.yml   # Multi-container orchestration
└── .github/             # CI/CD workflow definitions
```

---

## License

This project is licensed under the **ISC License**. Free to use and modify for personal or educational purposes.

Developed and maintained by **[Didan Putra](https://github.com/DidanPutra53)**.
