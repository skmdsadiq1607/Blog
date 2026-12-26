# BlueInk — MERN Stack Blog Application

A simple, responsive, and production-ready **Blog Web Application** built with the **MERN Stack** (MongoDB Atlas, Express.js, React.js + Vite, Node.js). Designed to be easy to understand locally and straightforward to deploy on an **AWS EC2 Ubuntu** instance using **PM2** and **Nginx** (no Docker or Kubernetes required).

---

## Features

- **Home Page**: Displays all published blog posts with title, description, author, date, and cover image, plus search.
- **User Authentication**: Register, login, logout, JWT-protected routes, and secure password hashing with `bcryptjs`.
- **Full Blog CRUD**: Create, read, edit, and delete blog posts. Users can only edit or delete their **own** posts (enforced on both frontend and backend).
- **Dashboard**: View all posts created by the logged-in user with quick View, Edit, and Delete actions.
- **Clean Responsive UI**: White background with blue accent colors, built with simple modern CSS.

---

## Project Structure

```text
Blog/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Axios instance & error helper
│   │   ├── components/      # Navbar, BlogCard, ProtectedRoute
│   │   ├── context/         # AuthContext (JWT session state)
│   │   ├── pages/           # Home, PostDetail, Login, Register, Dashboard, PostForm
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js       # Proxies /api to localhost:5000 in dev
├── server/                  # Node.js + Express backend
│   ├── config/
│   │   └── db.js            # MongoDB Atlas connection
│   ├── controllers/         # Auth & Post request handlers
│   ├── middleware/          # JWT authentication middleware
│   ├── models/              # Mongoose User & Post schemas
│   ├── routes/              # /api/auth & /api/posts routes
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── nginx/
│   └── blog.conf            # Nginx config for serving React & proxying /api
├── .gitignore
└── README.md
```

---

## 1. Run the Project Locally

Make sure you have **Node.js (v18+)** and **npm** installed.

1. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```
2. **Create `server/.env`** by copying `server/.env.example`:
   ```bash
   cp .env.example .env
   ```
   Fill in your `MONGO_URI` (from Step 2 below) and a strong `JWT_SECRET`.
3. **Start the backend:**
   ```bash
   npm run dev
   ```
   The API runs on `http://localhost:5000`. Verify at `http://localhost:5000/api/health`.
4. **In a second terminal, install and start the frontend:**
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` in your browser. Vite automatically proxies `/api` requests to `http://localhost:5000`.

---

## 2. Configure MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free account.
2. Create a new **M0 Free** cluster.
3. Under **Database Access**, create a database user with a username and strong password.
4. Under **Network Access**, click **Add IP Address**:
   - For local testing, add your current IP (or `0.0.0.0/0` for easy testing from both local and EC2).
   - For better security on EC2, replace `0.0.0.0/0` with your EC2 instance's **Public IPv4 address**.
5. Click **Connect** → **Drivers** → copy the connection string.
6. Replace `<username>`, `<password>`, and append the database name (`mern_blog`):
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/mern_blog?retryWrites=true&w=majority
   ```
   Paste this into `server/.env` as `MONGO_URI`.

---

## 3. Push the Project to GitHub

1. Initialize Git (if not already initialized) from the project root:
   ```bash
   git init
   git add .
   git commit -m "Initial MERN blog app"
   ```
   *(Your `.env` files and `node_modules/` are already excluded by `.gitignore`.)*
2. Create a new empty repository on [GitHub](https://github.com/new) (e.g., `mern-blog`).
3. Link and push:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/mern-blog.git
   git push -u origin main
   ```

---

## 4. Clone the Project on AWS EC2 Ubuntu

1. Launch an **Ubuntu 22.04 or 24.04 LTS** EC2 instance (e.g., `t2.micro` or `t3.micro`).
2. In the EC2 **Security Group** inbound rules, allow:
   - **SSH (Port 22)** — from your IP
   - **HTTP (Port 80)** — from anywhere (`0.0.0.0/0`)
   - *(Optional)* **HTTPS (Port 443)** — if you add SSL later
3. Connect to your instance via SSH:
   ```bash
   ssh -i your-key.pem ubuntu@<EC2_PUBLIC_IP>
   ```
4. Update packages and install Git:
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y git curl
   ```
5. Clone your repository into `/home/ubuntu/mern-blog`:
   ```bash
   cd /home/ubuntu
   git clone https://github.com/<your-username>/mern-blog.git
   cd mern-blog
   ```

---

## 5. Install Required Dependencies

1. **Install Node.js (v20 LTS):**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   node -v && npm -v
   ```
2. **Install PM2 globally:**
   ```bash
   sudo npm install -g pm2
   ```
3. **Install Nginx:**
   ```bash
   sudo apt install -y nginx
   ```
4. **Install backend & frontend dependencies:**
   ```bash
   cd /home/ubuntu/mern-blog/server && npm install --omit=dev
   cd /home/ubuntu/mern-blog/client && npm install
   ```

---

## 6. Configure Environment Variables

Create the production `.env` file for the backend:

```bash
cd /home/ubuntu/mern-blog/server
cp .env.example .env
nano .env
```

Update the values:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/mern_blog?retryWrites=true&w=majority
JWT_SECRET=your_very_long_random_production_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://<EC2_PUBLIC_IP>
```

Save and exit (`Ctrl + O`, `Enter`, `Ctrl + X`).

> **Note:** You do **not** need a `client/.env` file when using Nginx! The frontend calls `/api`, which Nginx automatically forwards to `http://127.0.0.1:5000`.

---

## 7. Build the Frontend

```bash
cd /home/ubuntu/mern-blog/client
npm run build
```

This creates the production static files inside `/home/ubuntu/mern-blog/client/dist`.

---

## 8. Start the Backend Using PM2

```bash
cd /home/ubuntu/mern-blog/server
pm2 start server.js --name mern-blog-api
pm2 save
pm2 startup
```

Run the exact command printed by `pm2 startup` so the backend automatically restarts if the server reboots.

Useful PM2 commands:
```bash
pm2 status
pm2 logs mern-blog-api
pm2 restart mern-blog-api
```

Quick check that the API is running:
```bash
curl http://127.0.0.1:5000/api/health
```

---

## 9. Configure Nginx

1. Copy the provided Nginx config:
   ```bash
   sudo cp /home/ubuntu/mern-blog/nginx/blog.conf /etc/nginx/sites-available/mern-blog
   ```
2. Enable it and disable the default Nginx site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/mern-blog /etc/nginx/sites-enabled/mern-blog
   sudo rm -f /etc/nginx/sites-enabled/default
   ```
3. Ensure Nginx can read files inside `/home/ubuntu/mern-blog/client/dist`:
   ```bash
   chmod o+x /home/ubuntu
   ```
4. Test the configuration and restart Nginx:
   ```bash
   sudo nginx -t
   sudo systemctl restart nginx
   sudo systemctl enable nginx
   ```

*(If you cloned the repo to a different directory, update the `root` path inside `/etc/nginx/sites-available/mern-blog`.)*

---

## 10. Access the Application

Open your browser and visit:

```text
http://<EC2_PUBLIC_IP>
```

You should see the **BlueInk Blog** home page. Register a new account, log in, and create your first blog post!

To verify the API through Nginx:
```text
http://<EC2_PUBLIC_IP>/api/health
```

---

## API Endpoints Reference

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Log in and receive JWT |
| `GET` | `/api/auth/me` | Protected | Get logged-in user profile |
| `GET` | `/api/posts` | Public | List all posts (optional `?search=`) |
| `GET` | `/api/posts/my-posts` | Protected | List posts by logged-in user |
| `GET` | `/api/posts/:id` | Public | Get a single post |
| `POST` | `/api/posts` | Protected | Create a new post |
| `PUT` | `/api/posts/:id` | Protected | Update a post (author only) |
| `DELETE` | `/api/posts/:id` | Protected | Delete a post (author only) |
