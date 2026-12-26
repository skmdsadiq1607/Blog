# BlueInk — MERN Stack Blog Application

A simple, responsive, and production-ready **Blog Web Application** built with the **MERN Stack** (MongoDB Atlas, Express.js, React.js + Vite, Node.js). Designed to be easy to understand locally and easy to deploy from scratch on an **AWS EC2 Ubuntu** server using **PM2** and **Nginx** (no Docker or Kubernetes required).

**GitHub Repository:** https://github.com/skmdsadiq1607/Blog.git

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
│   │   └── db.js            # MongoDB Atlas connection (with SRV DNS fallback)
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

## Run the Project Locally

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
   Fill in your `MONGO_URI` (from MongoDB Atlas) and a strong `JWT_SECRET`.
3. **Start the backend:**
   ```bash
   npm run dev
   ```
   The API runs on `http://localhost:5000`. Check `http://localhost:5000/api/health`.
4. **In a second terminal, install and start the frontend:**
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` in your browser. Vite automatically proxies `/api` requests to `http://localhost:5000`.

---

## Deploy on AWS EC2 Ubuntu (Complete From-Scratch Guide)

Follow these steps in exact order. No prior AWS experience needed.

### Step 1: Allow EC2 to Connect to MongoDB Atlas

Before starting the app on EC2, make sure MongoDB Atlas allows incoming connections from your EC2 server:

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and sign in.
2. Select your cluster project.
3. On the left menu, click **Network Access** (under Security).
4. Click **+ Add IP Address**.
5. For easy first-time setup, click **Allow Access from Anywhere** (this adds `0.0.0.0/0`), then click **Confirm**.
   - *Tip for better security later:* Once your EC2 instance is created in Step 2, you can replace `0.0.0.0/0` with your EC2 instance's **Public IPv4 address**.
6. Wait ~30 seconds until the status shows **Active**.

*(Make sure you also have your MongoDB connection string ready.)*

---

### Step 2: Launch an EC2 Instance in AWS

1. Log in to the [AWS Management Console](https://console.aws.amazon.com/).
2. In the top search bar, type **EC2** and open it.
3. *(Optional)* In the top-right corner, select the AWS region closest to you (for example: `Asia Pacific (Mumbai) ap-south-1` or `US East (N. Virginia) us-east-1`).
4. Click the orange **Launch instance** button.
5. Fill in the form as follows:
   - **Name:** `mern-blog`
   - **Application and OS Images (AMI):** Click **Ubuntu**, then keep the default **Ubuntu Server 24.04 LTS** (or 22.04 LTS) — make sure it says **Free tier eligible**.
   - **Architecture:** `64-bit (x86)`
   - **Instance type:** `t2.micro` or `t3.micro` (choose whichever says **Free tier eligible**).
   - **Key pair (login):**
     - Click **Create new key pair**.
     - Key pair name: `mern-blog-key`
     - Key pair type: **RSA**
     - Private key file format: **`.pem`**
     - Click **Create key pair**. A file named `mern-blog-key.pem` will download to your computer. **Save it safely** (for example, inside `C:\Users\<YourName>\Downloads\`).
   - **Network settings (Firewall / Security Group):**
     - Keep **Create security group** selected.
     - Check **Allow SSH traffic from** → leave as `Anywhere (0.0.0.0/0)` (or choose `My IP`).
     - Check **Allow HTTP traffic from the internet** ✅ *(VERY IMPORTANT — this opens Port 80 so users can view your website in a browser!)*
     - *(Optional)* Check **Allow HTTPS traffic from the internet** if you plan to add SSL later.
   - **Configure storage:** Leave the default (`8 GiB gp3`).
6. On the right side summary panel, click **Launch instance**.
7. Click **View all instances**.
8. Wait 1–2 minutes until **Instance state** says **Running** and **Status check** says **2/2 checks passed** (or **3/3 checks passed**).
9. Click on your instance (`mern-blog`) and copy the **Public IPv4 address** (for example: `13.234.56.78`). You will use this in the next steps.

> **Important:** Whenever you see `<EC2_PUBLIC_IP>` below, replace it with your actual Public IPv4 address (without `<` or `>`).

---

### Step 3: Connect to Your EC2 Instance

You have **two easy options**. Option A is the fastest if you are completely new.

#### Option A: Connect right in your browser (Easiest!)
1. In the AWS EC2 **Instances** list, select your `mern-blog` instance.
2. Click the **Connect** button at the top.
3. Stay on the **EC2 Instance Connect** tab.
4. Click the orange **Connect** button.
5. A black terminal window will open in your browser. You are now inside your Ubuntu server!

#### Option B: Connect from Windows PowerShell (SSH)
1. Open **PowerShell** on your Windows computer.
2. Run (replace `<EC2_PUBLIC_IP>` with your instance's Public IP):
   ```powershell
   ssh -i "$env:USERPROFILE\Downloads\mern-blog-key.pem" ubuntu@<EC2_PUBLIC_IP>
   ```
3. When asked `Are you sure you want to continue connecting (yes/no)?`, type `yes` and press **Enter**.
4. You should now see a prompt like `ubuntu@ip-172-31-xx-xx:~$`.

---

### Step 4: Update Ubuntu and Install Git, Node.js, PM2, and Nginx

Copy and paste these commands into the EC2 terminal **one block at a time**.

1. **Update Ubuntu system packages:**
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y git curl nginx
   ```
2. **Install Node.js (v20 LTS):**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   ```
3. **Verify Node.js and npm are installed:**
   ```bash
   node -v
   npm -v
   ```
   You should see version numbers like `v20.x.x` and `10.x.x`.
4. **Install PM2 globally** (keeps your backend running 24/7 in the background):
   ```bash
   sudo npm install -g pm2
   pm2 -v
   ```

---

### Step 5: Clone Your GitHub Repository

```bash
cd /home/ubuntu
git clone https://github.com/skmdsadiq1607/Blog.git
cd Blog
```

Check the folders exist:
```bash
ls
```
You should see: `README.md  client  nginx  server`

---

### Step 6: Install Backend & Frontend Dependencies

1. **Install backend packages:**
   ```bash
   cd /home/ubuntu/Blog/server
   npm install --omit=dev
   ```
2. **Install frontend packages:**
   ```bash
   cd /home/ubuntu/Blog/client
   npm install
   ```

---

### Step 7: Create the Backend `.env` File

1. Go to the `server` folder and create `.env`:
   ```bash
   cd /home/ubuntu/Blog/server
   nano .env
   ```
2. Paste the following (replace the placeholders with your real MongoDB Atlas URL, a long random secret, and your EC2 Public IP):
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@blog.ilrbal0.mongodb.net/mern_blog?retryWrites=true&w=majority
   JWT_SECRET=replace_this_with_a_long_random_secret_string_at_least_32_chars
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://<EC2_PUBLIC_IP>
   ```
   *(Tip: You can generate a random `JWT_SECRET` right inside EC2 by running `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.)*
3. **Save and exit `nano`:**
   - Press `Ctrl + O`
   - Press `Enter`
   - Press `Ctrl + X`

> **Note:** You do **not** need a `client/.env` file! The frontend sends API requests to `/api`, and Nginx forwards them automatically to `http://127.0.0.1:5000`.

---

### Step 8: Build the React Frontend

```bash
cd /home/ubuntu/Blog/client
npm run build
```

When it finishes, verify the `dist` folder was created:
```bash
ls /home/ubuntu/Blog/client/dist
```
You should see `index.html` and an `assets` folder.

---

### Step 9: Start the Backend with PM2

```bash
cd /home/ubuntu/Blog/server
pm2 start server.js --name mern-blog-api
```

Check that it is **online**:
```bash
pm2 status
```

Test that the backend API and MongoDB Atlas are connected:
```bash
curl http://127.0.0.1:5000/api/health
```
Expected response:
```json
{"status":"ok","message":"MERN Blog API is running"}
```

*(If it doesn't say `status: ok`, run `pm2 logs mern-blog-api` to see the exact error.)*

**Make PM2 auto-start when EC2 reboots:**
```bash
pm2 save
pm2 startup
```
PM2 will print a long command starting with `sudo env PATH=...`. **Copy and paste that exact command into the terminal and press Enter.**

---

### Step 10: Configure Nginx

1. Copy the Nginx config file from this repository:
   ```bash
   sudo cp /home/ubuntu/Blog/nginx/blog.conf /etc/nginx/sites-available/mern-blog
   ```
2. Enable it and remove the default Ubuntu welcome site:
   ```bash
   sudo ln -sf /etc/nginx/sites-available/mern-blog /etc/nginx/sites-enabled/mern-blog
   sudo rm -f /etc/nginx/sites-enabled/default
   ```
3. Give Nginx permission to enter `/home/ubuntu` so it can serve your React files:
   ```bash
   chmod o+x /home/ubuntu
   ```
4. Test the Nginx config for syntax errors:
   ```bash
   sudo nginx -t
   ```
   You should see: `syntax is ok` and `test is successful`.
5. Restart and enable Nginx:
   ```bash
   sudo systemctl restart nginx
   sudo systemctl enable nginx
   ```

---

### Step 11: Open Your Live Blog!

Open a web browser and go to:

```text
http://<EC2_PUBLIC_IP>
```

*(Use **`http://`**, NOT `https://`, since SSL is not configured yet.)*

You should see the **BlueInk Blog** home page! Test:
1. Click **Register** and create an account.
2. Click **+ Write Post** and publish a blog post.
3. Visit **Home** to see your post live.
4. Visit **Dashboard** to edit or delete your post.
5. Check the API through Nginx at `http://<EC2_PUBLIC_IP>/api/health`.

---

## How to Update the App Later (After Pushing New Changes)

Whenever you push new changes to GitHub from your laptop, SSH into EC2 and run:

```bash
cd /home/ubuntu/Blog
git pull origin main

# Update backend
cd server
npm install --omit=dev
pm2 restart mern-blog-api

# Rebuild frontend
cd ../client
npm install
npm run build

# Reload Nginx (only needed if nginx/blog.conf changed)
sudo systemctl reload nginx
```

---

## Troubleshooting (Common Beginner Issues)

| Problem | How to Fix |
|---------|------------|
| **Browser says "Site can't be reached" / times out** | 1. Make sure you are using `http://` (not `https://`).<br>2. In AWS Console → EC2 → **Security** → your **Security Group**, verify **Inbound rules** has **HTTP (Port 80)** from `0.0.0.0/0`.<br>3. On EC2, check Nginx is running: `sudo systemctl status nginx`. |
| **502 Bad Gateway** | Your backend isn't running. Run `pm2 status` and `pm2 logs mern-blog-api`. Check your `server/.env` values (`MONGO_URI` and `JWT_SECRET`). |
| **500 Internal Server Error or blank white page** | Check `chmod o+x /home/ubuntu` was run, and confirm `/home/ubuntu/Blog/client/dist/index.html` exists. Inspect logs with `sudo tail -n 30 /var/log/nginx/error.log`. |
| **CORS error when logging in or creating posts** | Make sure `CLIENT_URL` in `server/.env` matches `http://<EC2_PUBLIC_IP>` (no trailing slash), then run `pm2 restart mern-blog-api`. |
| **MongoDB connection failed** | In MongoDB Atlas → **Network Access**, make sure `0.0.0.0/0` (or your EC2 Public IP) is added and **Active**. Also check the username/password in `MONGO_URI`. |
| **Cannot stop or check backend** | Useful PM2 commands:<br>`pm2 status` — check status<br>`pm2 logs mern-blog-api` — view live logs<br>`pm2 restart mern-blog-api` — restart after editing `.env` |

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
