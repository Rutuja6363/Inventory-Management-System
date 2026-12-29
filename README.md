# Inventory Management System (IMS)

A full-stack Inventory Management System built using **Django REST Framework and React**. This application helps businesses manage products, sales, purchases, stock levels, and business reports through a modern and user-friendly dashboard.

## Key Features

### 1. Authentication & User Roles
- Secure JWT-based authentication.
- Admin and Staff roles.
- Role-based access control.

### 2. Dashboard
- Today's sales revenue.
- Today's bills and purchases.
- Low-stock product monitoring.
- Last 7 days sales overview.

### 3. Product Management
- Add, view, edit, and search products.
- Manage product prices and stock.
- Admin-only product deletion.

### 4. Sales Management
- Generate sales bills.
- Store customer details.
- Automatically reduce stock after sales.

### 5. Purchase Management
- Record product purchases.
- Automatically update stock after purchases.

### 6. Reports & Analytics
- Admin-only reports section.
- Date-based filtering.
- Sales summaries.
- Product sales information.
- CSV report export.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML5, CSS3, Bootstrap |
| Backend | Python, Django, Django REST Framework |
| Authentication | Simple JWT |
| API Communication | Axios |
| Database | SQLite |
| Build Tool | Vite |

## Project Structure

```text
Inventory-Management-System/
│
├── ims_backend/
│   ├── core/
│   ├── inventory/
│   ├── manage.py
│   └── requirements.txt
│
├── ims_frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Rutuja6363/Inventory-Management-System.git

cd Inventory-Management-System
```

### 2. Backend Setup

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment:

```bash
venv\Scripts\activate
```

Navigate to the backend folder:

```bash
cd ims_backend
```

Install dependencies:

```bash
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

Backend URL: http://127.0.0.1:8000/

### 3. Frontend Setup

Open a new terminal and navigate to the frontend folder:

```bash
cd Inventory-Management-System/ims_frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Frontend URL: http://localhost:5173/

## User Roles

| Features | Admin | Staff |
|---|---|---|
| Dashboard | Yes | Yes |
| View Products | Yes | Yes |
| Add Products | Yes | No |
| Edit Products | Yes | No |
| Delete Products | Yes | No |
| Sales Management | Yes | Yes |
| Purchase Management | Yes | Yes |
| Reports & Analytics | Yes | No |

## Security

- JWT-based authentication.
- Role-based API permissions.
- Environment variables for sensitive configuration.
- `.env`, virtual environments, databases, and generated files excluded from Git.

## Future Enhancements

- Advanced inventory analytics.
- Improved reporting and visualization.
- Additional inventory management features.

## Author

**Rutuja Bhondave**

Full Stack Development Project

---

If you find this project useful, feel free to explore the repository!

## Application Screenshots

### 1. Dashboard
![Dashboard](screenshots/dashboard.png)

### 2. Products Management
![Products](screenshots/products.png)

### 3. Sales Management
![Sales](screenshots/sales.png)

### 4. Purchase Management
![Purchases](screenshots/purchase.png)

### 5. Reports & Analytics
![Reports](screenshots/reports.png)