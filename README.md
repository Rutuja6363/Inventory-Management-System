# Inventory Management System (IMS)

A web-based Inventory Management System built using Django REST Framework and React. This application helps manage products, sales, purchases, stock levels, and business reports through an intuitive dashboard.

## Features

### Authentication and Roles
- Secure JWT-based authentication.
- Admin and Staff roles.
- Role-based access control.

### Dashboard
- Today's sales revenue.
- Today's bills.
- Today's purchases.
- Low-stock product monitoring.
- Last 7 days sales overview.

### Product Management
- Add, view, edit, and search products.
- Admin-only product deletion.
- Stock and price management.

### Sales Management
- Generate sales bills.
- Customer details.
- Automatic stock reduction after sales.

### Purchase Management
- Record product purchases.
- Automatic stock updates after purchases.

### Reports
- Admin-only reports section.
- Date-based filtering.
- Sales and business summaries.
- Product sales information.
- CSV export.

## Technology Stack

**Frontend**
- React
- JavaScript
- HTML5
- CSS3
- Bootstrap
- Axios
- Vite

**Backend**
- Python
- Django
- Django REST Framework
- Simple JWT

**Database**
- SQLite

## Project Structure

```text
ims_project/
│
├── ims_backend/
│   ├── core/
│   ├── inventory/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env
│
├── ims_frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ims_project
```

### 2. Backend Setup

```bash
python -m venv venv
venv\Scripts\activate

cd ims_backend
pip install -r requirements.txt
```

Create a `.env` file inside the `ims_backend` folder:

```env
DJANGO_SECRET_KEY=your_secret_key_here
```

Run database migrations:

```bash
python manage.py migrate
```

Create an admin account:

```bash
python manage.py createsuperuser
```

Start the backend server:

```bash
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal:

```bash
cd ims_project/ims_frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173/`

## User Roles

| Feature | Admin | Staff |
|---|---|---|
| Dashboard | Yes | Yes |
| View Products | Yes | Yes |
| Add Products | Yes | No |
| Edit Products | Yes | No |
| Delete Products | Yes | No |
| Sales | Yes | Yes |
| Purchases | Yes | Yes |
| Reports | Yes | No |

## Security Notes

- JWT authentication is used for API access.
- Backend permissions enforce role-based restrictions.
- Environment variables are used to store the Django secret key.
- Sensitive files and local databases are excluded from Git.

## Future Enhancements

- Advanced inventory analytics.
- Improved reporting and visualization.
- Additional inventory management features.

## Author

Developed as a Full Stack Development Project.