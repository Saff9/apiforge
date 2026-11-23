# APIForge

**Production-Ready FastAPI Backend Foundation**

APIForge is a modern, secure, and scalable backend boilerplate built with FastAPI, SQLAlchemy 2.0, and Redis. It provides enterprise-grade authentication, rate limiting, and database management out of the box.

## 🚀 Features

- **Async Database**: SQLAlchemy 2.0 with async PostgreSQL/SQLite support
- **Database Migrations**: Alembic for safe schema versioning
- **Secure Authentication**: JWT-based auth with bcrypt password hashing
- **Token Rotation**: Access + Refresh tokens for seamless user sessions
- **Rate Limiting**: Redis-backed sliding window protection against brute force
- **Dependency Injection**: Clean, testable architecture using FastAPI's `Depends`
- **Containerization**: Docker Compose for consistent deployment
- **Modern Python**: Type hints, Pydantic V2, Python 3.12+

## 🛠️ Tech Stack

- **Framework**: FastAPI
- **Database**: PostgreSQL (production) / SQLite (development)
- **ORM**: SQLAlchemy 2.0 (async)
- **Migrations**: Alembic
- **Cache/Rate Limiting**: Redis
- **Authentication**: JWT (python-jose) + bcrypt
- **Validation**: Pydantic V2
- **Package Manager**: uv
- **Containerization**: Docker & Docker Compose

## 📋 Prerequisites

- Python 3.12+
- uv (Python package manager)
- Docker & Docker Compose (optional, for containerized setup)
- PostgreSQL (optional, SQLite works for development)
- Redis (local or cloud )

## 🚀 Quick Start

### Option 1: Local Development (SQLite + Local Redis)

1. **Clone the repository**
   ```bash
   git clone <repo url>
   cd apiforge

   ```


2. **Install dependencies**
``` bash
uv sync
```

3. **Configure environment**
 *Create a .env file*

4. **Run database migrations**
``` bash
    uv run alembic upgrade head
```

5. **Start the server**
``` bash
     uv run uvicorn app.main:app --reload
```
