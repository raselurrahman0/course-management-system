# Mini LMS (Course Management System)

## Features
- JWT register, login, logout; protected routes; student and instructor roles
- Course and lesson CRUD (owner only), paginated list, title search
- Enrollment without duplicates, lesson completion, progress bar, video embed

## Tech stack
Django, DRF, SimpleJWT, PostgreSQL (SQLite locally), React, Vite, Axios

## Setup
Backend:

    cd backend
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    python manage.py migrate
    python manage.py createsuperuser
    python manage.py runserver

Frontend (second terminal):

    cd frontend
    npm install
    npm run dev

## Live links
- Frontend: https://rasel-lms-frontend.onrender.com
- Backend API: https://rasel-lms-api.onrender.com/api/courses/
- Django admin: https://rasel-lms-api.onrender.com/admin/
