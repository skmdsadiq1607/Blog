# BlueInk — MERN Stack Blog Application

A simple, responsive, and production-ready **Blog Web Application** built with the **MERN Stack** (MongoDB Atlas, Express.js, React.js + Vite, Node.js). Designed to be easy to understand locally and easy to deploy from scratch on an **AWS EC2 Ubuntu** server using **PM2** and **Nginx** (no Docker or Kubernetes required).

**GitHub Repository:** https://github.com/skmdsadiq1607/Blog.git

> **Quick legend for this guide:**
> - **Local Terminal (Antigravity IDE on Your Laptop):** Open the `Blog` folder in Antigravity IDE, press ``Ctrl + ` `` (or **Terminal → New Terminal**). PowerShell opens automatically at `C:\Users\sadiq\OneDrive\Desktop\Blog`.
> - **EC2 Ubuntu Terminal (AWS Server):** The Ubuntu terminal inside that same Antigravity IDE PowerShell tab after connecting via **SSH** (prompt changes to `ubuntu@ip-...:~$`).

### Full Forms (Quick Reference)

| Short Form | Full Form | What it means in simple words |
|------------|-----------|-------------------------------|
| **MERN** | MongoDB, Express.js, React.js, Node.js | The 4 technologies powering this app |
| **AWS** | Amazon Web Services | Amazon's cloud platform where we rent a server |
| **EC2** | Elastic Compute Cloud | Our virtual Linux (Ubuntu) computer in the cloud |
| **AMI** | Amazon Machine Image | The OS template (we pick Ubuntu) |
| **LTS** | Long-Term Support | Stable version supported with updates for years |
| **RSA** | Rivest–Shamir–Adleman | Encryption type used for our `.pem` login key |
| **SSH** | Secure Shell | Secure way to control the EC2 server from PowerShell |
| **IP / IPv4** | Internet Protocol (version 4) | The numeric address of your server (e.g. `13.234.56.78`) |
| **HTTP / HTTPS** | HyperText Transfer Protocol (Secure) | Standard web traffic (Port 80 / encrypted Port 443) |
| **SSL** | Secure Sockets Layer | Certificate needed for `https://` padlock |
| **JWT** | JSON Web Token | Digital pass used to keep users logged in securely |
| **CRUD** | Create, Read, Update, Delete | The 4 basic actions for blog posts |
| **API** | Application Programming Interface | Backend URLs (`/api/...`) the frontend talks to |
| **CORS** | Cross-Origin Resource Sharing | Browser rule that controls which URLs can call the API |
| **PM2** | Process Manager 2 | Tool that keeps the Node.js backend running 24/7 |
| **Nginx** | Engine-X | Web server that serves React and forwards `/api/` to Node |
| **npm** | Node Package Manager | Tool used to install JavaScript libraries |
| **DNS / SRV** | Domain Name System / Service Record | How your app finds your MongoDB Atlas address |
| **URI** | Uniform Resource Identifier | Full connection link to MongoDB Atlas (`MONGO_URI`) |
| **SPA** | Single-Page Application | React app where one `index.html` handles all routes |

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

## Run the Project Locally (On Your Windows Laptop)

Make sure you have **Node.js (v18+)** and **npm** installed.

### Terminal 1 — Start the Backend
- **Where:** Local Windows Terminal (CMD or PowerShell)
- **Path:** `C:\Users\sadiq\OneDrive\Desktop\Blog\server`

```cmd
cd C:\Users\sadiq\OneDrive\Desktop\Blog\server
npm install
npm run dev
```
*(If `server\.env` does not exist yet, copy `server\.env.example` to `server\.env` and add your `MONGO_URI` and `JWT_SECRET`.)*

The backend API will run at `http://localhost:5000`. Verify at `http://localhost:5000/api/health`.

### Terminal 2 — Start the Frontend
Keep Terminal 1 running, and click the **`+`** button in the Antigravity IDE terminal panel to open a **second** terminal:
- **Where:** Local Windows Terminal (CMD or PowerShell)
- **Path:** `C:\Users\sadiq\OneDrive\Desktop\Blog\client`

```cmd
cd C:\Users\sadiq\OneDrive\Desktop\Blog\client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/api` requests to `http://localhost:5000`.

### Pushing Local Changes to GitHub (Whenever you edit code)
- **Where:** Local Windows Terminal (CMD or PowerShell)
- **Path:** `C:\Users\sadiq\OneDrive\Desktop\Blog`

```cmd
cd C:\Users\sadiq\OneDrive\Desktop\Blog
git add .
git commit -m "Describe your change"
git push origin main
```

---

## Deploy on AWS EC2 Ubuntu (Complete From-Scratch Guide)

Follow these steps in exact order. No prior AWS experience needed.

### Step 1: Allow EC2 to Connect to MongoDB Atlas (In Your Browser)

*Why: By default, MongoDB Atlas blocks unknown servers for security. Whitelisting lets our EC2 server read and save blog data.*

Before starting the app on EC2, make sure MongoDB Atlas allows incoming connections from your EC2 server:

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and sign in.
2. Select your cluster project.
3. On the left menu, click **Network Access** (under Security).
4. Click **+ Add IP Address**.
5. For easy first-time setup, click **Allow Access from Anywhere** (this adds `0.0.0.0/0`), then click **Confirm**.
   - *Tip for better security later:* Once your EC2 instance is created in Step 2, you can replace `0.0.0.0/0` with your EC2 instance's **Public IPv4 address**.
6. Wait ~30 seconds until the status shows **Active**.

---

### Step 2: Launch an EC2 Instance in AWS (In Your Browser)

*Why: This rents a free-tier virtual Ubuntu computer on AWS (Amazon Web Services) that stays online 24/7 to host our blog.*

1. Log in to the [AWS Management Console](https://console.aws.amazon.com/).
2. In the top search bar, type **EC2** and open it.
3. *(Optional)* In the top-right corner, select the AWS region closest to you (for example: `Asia Pacific (Mumbai) ap-south-1` or `US East (N. Virginia) us-east-1`).
4. Click the orange **Launch instance** button.
5. Fill in the form as follows:
   - **Name:** `Blog`
   - **Application and OS Images (AMI):** Click **Ubuntu**, then keep the default **Ubuntu Server 24.04 LTS** (or 22.04 LTS) — make sure it says **Free tier eligible**.
   - **Architecture:** `64-bit (x86)`
   - **Instance type:** `t2.micro` or `t3.micro` (choose whichever says **Free tier eligible**).
   - **Key pair (login):**
     - Click **Create new key pair**.
     - Key pair name: `Blog`
     - Key pair type: **RSA**
     - Private key file format: **`.pem`**
     - Click **Create key pair**. A file named `Blog.pem` will download to your computer. **Save it safely** inside `C:\Users\sadiq\OneDrive\Desktop\Blog\Blog.pem` *(already excluded by `.gitignore`, so it will never be pushed to GitHub)*.
   - **Network settings (Firewall / Security Group):**
     - Keep **Create security group** selected.
     - Check **Allow SSH traffic from** → leave as `Anywhere (0.0.0.0/0)` (or choose `My IP`).
     - Check **Allow HTTP traffic from the internet** ✅ *(VERY IMPORTANT — this opens Port 80 so users can view your website in a browser!)*
     - *(Optional)* Check **Allow HTTPS traffic from the internet** if you plan to add SSL later.
   - **Configure storage:** Leave the default (`8 GiB gp3`).
6. On the right side summary panel, click **Launch instance**.
7. Click **View all instances**.
8. Wait 1–2 minutes until **Instance state** says **Running** and **Status check** says **2/2 checks passed** (or **3/3 checks passed**).
9. Click on your instance (`Blog`) and copy the **Public IPv4 address** (for example: `13.234.56.78`).

#### Quick Check: Required EC2 Ports (Security Group Inbound Rules)

Before moving on, double-check that your instance's **Security Group** allows these inbound ports (**Instances → `Blog` → Security tab → click the Security Group link → Inbound rules**):

| Type | Port | Source | Why it's needed |
|------|------|--------|-----------------|
| **SSH** | `22` | `0.0.0.0/0` *(or My IP)* | Lets you connect from Antigravity IDE PowerShell |
| **HTTP** | `80` | `0.0.0.0/0` | Lets anyone open your blog at `http://<EC2_PUBLIC_IP>` |
| **HTTPS** *(optional)* | `443` | `0.0.0.0/0` | Only needed if you add SSL later |

> **Why don't we open Port `5000`?** Your backend runs privately on `127.0.0.1:5000`. **Nginx** receives traffic on Port `80` and forwards `/api/` requests to Port `5000` internally — this is cleaner and more secure.
>
> *(If you forgot to check HTTP during launch, click **Edit inbound rules → Add rule**, pick **HTTP**, Port **80**, Source **Anywhere-IPv4 (`0.0.0.0/0`)**, and click **Save rules**.)*

> **Important:** Whenever you see `<EC2_PUBLIC_IP>` below, replace it with your actual Public IPv4 address (without `<` or `>`).

---

### Step 3: Connect to Your EC2 Instance (Using Antigravity IDE PowerShell Terminal)

*Why: SSH (Secure Shell) logs you into the Ubuntu server remotely so you can install packages and run your app.*

- **Where:** Local Windows PowerShell in **Antigravity IDE** (press ``Ctrl + ` ``)
- **Path:** `C:\Users\sadiq\OneDrive\Desktop\Blog`

```powershell
cd C:\Users\sadiq\OneDrive\Desktop\Blog
ssh -i "C:\Users\sadiq\OneDrive\Desktop\Blog\Blog.pem" ubuntu@<EC2_PUBLIC_IP>
```
1. When asked `Are you sure you want to continue connecting (yes/no)?`, type `yes` and press **Enter**.
2. Once connected, your prompt changes from `PS C:\...>` to `ubuntu@ip-172-31-xx-xx:~$`. That means you are now inside your **EC2 Ubuntu Terminal** at path `/home/ubuntu`.

*(If PowerShell shows `WARNING: UNPROTECTED PRIVATE KEY FILE` / `Permissions are too open`, run these 2 lines in **Local Windows PowerShell** first, then retry the `ssh` command:)*
```powershell
icacls "C:\Users\sadiq\OneDrive\Desktop\Blog\Blog.pem" /inheritance:r
icacls "C:\Users\sadiq\OneDrive\Desktop\Blog\Blog.pem" /grant:r "$($env:USERNAME):(R)"
```

> **From Step 4 to Step 10, run EVERY command inside the EC2 Ubuntu Terminal (`ubuntu@ip-...:~$`) — NOT your Windows PowerShell!**

---

### Step 4: Update Ubuntu and Install Git, Node.js, PM2, and Nginx

*Why: A brand-new Ubuntu server is empty. Git downloads our code, Node.js runs the backend, PM2 keeps it running 24/7, and Nginx serves the website to visitors.*

- **Where:** EC2 Ubuntu Terminal
- **Path:** `/home/ubuntu` (any path works)

1. **Update Ubuntu system packages and install Git, curl, Nginx:**
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y git curl nginx
   ```
2. **Install Node.js (v20 LTS):**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   ```
3. **Verify Node.js and npm:**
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

*Why: This downloads your entire `Blog` project code from GitHub onto the EC2 server.*

- **Where:** EC2 Ubuntu Terminal
- **Path:** `/home/ubuntu`

```bash
cd /home/ubuntu
git clone https://github.com/skmdsadiq1607/Blog.git
cd /home/ubuntu/Blog
ls
```
You should see: `README.md  client  nginx  server`

---

### Step 6: Install Backend & Frontend Dependencies

*Why: GitHub does not store `node_modules/`. This installs the libraries both apps need (`--omit=dev` skips dev-only tools like `nodemon` on the server).*

- **Where:** EC2 Ubuntu Terminal
- **Path:** `/home/ubuntu/Blog/server` (then `/home/ubuntu/Blog/client`)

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

*Why: Secret values like your MongoDB password and `JWT_SECRET` are ignored by GitHub (`.gitignore`), so we add them directly on the server.*

- **Where:** EC2 Ubuntu Terminal
- **Path:** `/home/ubuntu/Blog/server`

1. Go to the `server` folder and open `nano`:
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
   *(Tip: To generate a random `JWT_SECRET` in the EC2 Ubuntu Terminal, run: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)*
3. **Save and exit `nano`:**
   - Press `Ctrl + O`
   - Press `Enter`
   - Press `Ctrl + X`

> **Note:** You do **not** need a `client/.env` file! The frontend sends API requests to `/api`, and Nginx forwards them automatically to `http://127.0.0.1:5000`.

---

### Step 8: Build the React Frontend

*Why: Browsers cannot run raw `.jsx` source files. `npm run build` bundles them into fast static HTML/CSS/JS files inside `client/dist/`.*

- **Where:** EC2 Ubuntu Terminal
- **Path:** `/home/ubuntu/Blog/client`

```bash
cd /home/ubuntu/Blog/client
npm run build
ls /home/ubuntu/Blog/client/dist
```
You should see `index.html` and an `assets` folder.

---

### Step 9: Start the Backend with PM2

*Why: If you ran `node server.js` directly, the backend would stop the moment you closed your terminal. PM2 (Process Manager 2) keeps it running in the background and restarts it if it crashes or the server reboots.*

- **Where:** EC2 Ubuntu Terminal
- **Path:** `/home/ubuntu/Blog/server`

```bash
cd /home/ubuntu/Blog/server
pm2 start server.js --name Blog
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
*(If it doesn't say `status: ok`, run `pm2 logs Blog` to see the exact error.)*

**Make PM2 auto-start when EC2 reboots:**
```bash
pm2 save
pm2 startup
```
PM2 will print a long command starting with `sudo env PATH=...`. **Copy and paste that exact command into the EC2 Ubuntu Terminal and press Enter.**

---

### Step 10: Configure Nginx

*Why: Nginx listens on public Port `80`, serves your built React app from `client/dist`, and forwards `/api/` requests internally to your Node.js backend on Port `5000`.*

- **Where:** EC2 Ubuntu Terminal
- **Path:** Any path (we use full paths below)

1. Copy the Nginx config file from this repository:
   ```bash
   sudo cp /home/ubuntu/Blog/nginx/blog.conf /etc/nginx/sites-available/Blog
   ```
2. Enable it and remove the default Ubuntu welcome site:
   ```bash
   sudo ln -sf /etc/nginx/sites-available/Blog /etc/nginx/sites-enabled/Blog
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

### Step 11: Open Your Live Blog (In Your Browser)

Open a web browser on your laptop or phone and go to:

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

## How to Update the App Later (After Editing Code on Your Laptop)

1. **First, push from your Local Windows Terminal**
   - **Path:** `C:\Users\sadiq\OneDrive\Desktop\Blog`
   ```cmd
   cd C:\Users\sadiq\OneDrive\Desktop\Blog
   git add .
   git commit -m "Describe your update"
   git push origin main
   ```

2. **Then, pull and rebuild in your EC2 Ubuntu Terminal**
   - **Path:** `/home/ubuntu/Blog`
   ```bash
   cd /home/ubuntu/Blog
   git pull origin main

   # Update backend
   cd /home/ubuntu/Blog/server
   npm install --omit=dev
   pm2 restart Blog

   # Rebuild frontend
   cd /home/ubuntu/Blog/client
   npm install
   npm run build

   # Reload Nginx (only needed if nginx/blog.conf changed)
   sudo systemctl reload nginx
   ```

---

## Troubleshooting (Common Beginner Issues)

All commands below should be run in your **EC2 Ubuntu Terminal**.

| Problem | How to Fix |
|---------|------------|
| **Browser says "Site can't be reached" / times out** | 1. Make sure you are using `http://` (not `https://`).<br>2. In AWS Console → EC2 → **Security** → your **Security Group**, verify **Inbound rules** has **HTTP (Port 80)** from `0.0.0.0/0`.<br>3. In EC2 Ubuntu Terminal, check Nginx: `sudo systemctl status nginx`. |
| **502 Bad Gateway** | Your backend isn't running. Run `pm2 status` and `pm2 logs Blog`. Check `/home/ubuntu/Blog/server/.env` values (`MONGO_URI` and `JWT_SECRET`). |
| **500 Internal Server Error or blank white page** | Run `chmod o+x /home/ubuntu` and confirm `/home/ubuntu/Blog/client/dist/index.html` exists. Inspect logs: `sudo tail -n 30 /var/log/nginx/error.log`. |
| **CORS error when logging in or creating posts** | Make sure `CLIENT_URL` in `/home/ubuntu/Blog/server/.env` matches `http://<EC2_PUBLIC_IP>` (no trailing slash), then run `pm2 restart Blog`. |
| **MongoDB connection failed** | In MongoDB Atlas → **Network Access**, make sure `0.0.0.0/0` (or your EC2 Public IP) is added and **Active**. Also check the username/password in `MONGO_URI`. |
| **Need to restart or inspect backend** | `pm2 status` — check status<br>`pm2 logs Blog` — view live logs<br>`pm2 restart Blog` — restart after editing `.env` |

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
