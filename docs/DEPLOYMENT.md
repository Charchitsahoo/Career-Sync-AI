# Deployment guide

The database runs on MongoDB Atlas, the backend on Render and the frontend on Vercel. Follow the steps in order: each one needs something from the step before.

Keep a private note for these values while you work. Never put them in a file inside the project.

| Value | You get it in |
| --- | --- |
| Production database address | Step 2 |
| Production `JWT_SECRET` | Step 3 |
| Render address | Step 3 |
| Vercel address | Step 5 |

## 1. Push the code to GitHub

```powershell
git status
git add -A
git commit -m "Phase 9: production readiness"
git push
```

`git status` must not list a `.env` file.

## 2. Prepare MongoDB Atlas

Production gets its own database and its own user, so testing on your computer can never touch real accounts.

1. Open [cloud.mongodb.com](https://cloud.mongodb.com) and choose your project.
2. In the sidebar, under **Security**, open **Database & Network Access**. On the **Database Users** tab, select **Add New Database User**.
3. Choose **Password**, enter the name `careersync-prod`, and select **Autogenerate Secure Password**. Copy the password. If it contains anything other than letters and numbers, generate another one, because symbols break the address in step 7.
4. Open **Specific Privileges** and add `readWrite` on the database `careersync_production`. Leave the collection empty. Then delete the default entry under **Built-in Role**, so this user can reach only this database.
5. Select **Add User**.
6. Open **Clusters**, select **Connect**, then **Drivers**, and copy the connection string.
7. Put in the new user and password, and add the database name before the `?`:

   ```text
   mongodb+srv://careersync-prod:PASSWORD@YOUR-CLUSTER.mongodb.net/careersync_production?retryWrites=true&w=majority
   ```

The database, its collections and its indexes are created automatically when the server first connects.

## 3. Create the Render web service

1. Open [dashboard.render.com](https://dashboard.render.com) and sign in with GitHub.
2. Select **New**, then **Web Service**.
3. Connect GitHub if asked, and choose the `Career-Sync-AI` repository. You can give Render access to only this repository.
4. Fill in the form:

   | Field | Value |
   | --- | --- |
   | Name | `careersync-api` (or any free name) |
   | Language | Node |
   | Branch | `main` |
   | Region | The one closest to your Atlas cluster |
   | Root Directory | `server` |
   | Build Command | `npm ci` |
   | Start Command | `node src/server.js` |
   | Compute plan | Free |

5. Create a new login secret on your computer. Do not reuse the one in `server\.env`:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

6. Add the environment variables:

   | Name | Value |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | The address from step 2 |
   | `JWT_SECRET` | The value you just created |
   | `JWT_EXPIRES_IN` | `7d` |
   | `CLIENT_ORIGINS` | `https://careersync-ai.vercel.app` for now. Step 6 corrects it |
   | `GEMINI_API_KEY` | Your Gemini key |
   | `GEMINI_MODEL` | `gemini-3.5-flash-lite` |

   Do not add `PORT`. Render sets it.

7. Under **Advanced**, set **Health Check Path** to `/api/health`.
8. Select **Deploy web service** and watch the log. It should reach `API listening on port 10000 (production)`.
9. Copy the address at the top of the page, such as `https://careersync-api.onrender.com`.

A line such as `MongoDB connection failed` is expected now, because Atlas does not know this server yet.

## 4. Let Render reach the database

1. In Render, open the service, select **Connect** at the top right, then the **Outbound** tab. Copy the IP ranges.
2. In Atlas, open **Database & Network Access**, then **IP Access List** under **Network Access**. Select **Add IP Address**, enter one range with a comment such as `Render`, and select **Confirm**. Repeat for each range.
3. If the list contains `0.0.0.0/0`, delete that entry. It lets every computer in the world try your database password. Keep your own address, so the project still works on your computer.
4. Wait a minute. The server tries again every 10 seconds, and the Render log should show:

   ```text
   MongoDB connected (database: careersync_production)
   Database indexes are ready
   ```

   If the database name is `test`, the name is missing from `MONGODB_URI`.

Render shares these ranges between its customers in the same region, so the strong database password still matters.

Check the health address, with your own name in it:

```powershell
Invoke-RestMethod https://careersync-api.onrender.com/api/health | ConvertTo-Json
```

You should see `"status": "ok"` and `"database": "connected"`. The first call can take a minute if the server was asleep.

## 5. Create the Vercel project

1. Open [vercel.com/new](https://vercel.com/new), sign in with GitHub, and import `Career-Sync-AI`.
2. Set **Root Directory** to `client`.
3. Check that **Framework Preset** says **Vite**. Leave the build settings as they are.
4. Under **Environment Variables**, add:

   | Name | Value |
   | --- | --- |
   | `VITE_API_URL` | Your Render address, such as `https://careersync-api.onrender.com` |

5. Select **Deploy**.
6. Open the project and copy the address under **Domains**, such as `https://career-sync-ai.vercel.app`.

The address is built into the site. If you change `VITE_API_URL` later, redeploy the project. If your API uses its own domain instead of `onrender.com`, also add it to `connect-src` in `client/vercel.json`.

## 6. Allow the frontend to call the backend

1. In Render, open **Environment** and set `CLIENT_ORIGINS` to the exact Vercel address, without a path.
2. Save, and let Render deploy again.
3. Check it, with your own addresses:

   ```powershell
   (Invoke-WebRequest https://careersync-api.onrender.com/api/health -UseBasicParsing -Headers @{ Origin = 'https://career-sync-ai.vercel.app' }).Headers['Access-Control-Allow-Origin']
   ```

   It must print your Vercel address.

Vercel also makes a separate address for every branch and pull request. Those are not on the list, so logging in works only on the main address.

## 7. Make yourself an administrator

Register on the live site first. Then run this on your computer. It asks for the production address, so the password does not end up in your command history:

```powershell
$env:MONGODB_URI = Read-Host 'Production MongoDB address'
npm --prefix server run admin -- you@example.com
Remove-Item Env:MONGODB_URI
```

Log out and in again to see **Manage Jobs**.

## 8. Check the live site

- [ ] The landing page loads, and refreshing `/login` does not give a 404
- [ ] You can register, log out and log in
- [ ] `/dashboard` sends you to the login page when you are logged out
- [ ] A resume uploads, and its text looks right
- [ ] The resume analysis finishes
- [ ] An ATS check finishes
- [ ] A job you added appears, and its match is shown
- [ ] A skill gap analysis and its roadmap finish
- [ ] An application moves on the board, and stays there after a refresh
- [ ] On the **Deploys** page in Render, choose **Manual Deploy**, then **Restart service**. Your data is still there
- [ ] A second account sees none of the first account's data
- [ ] The site works on your phone
- [ ] The browser console (F12) and the Render log show no errors
- [ ] In the browser's Network tab, no answer contains a key or a password hash

Then put both addresses at the top of `README.md`.

## Later updates

Every push to `main` deploys by itself: Render when `server/` changes, Vercel when the project changes. If a new version fails its health check, Render keeps the old one running. To go back, use **Rollback** in Render, or **Instant Rollback** in Vercel.

To replace a leaked secret, change it where it was created, update it in Render, and let the service restart. A new `JWT_SECRET` logs everyone out.

## Problems and fixes

| What you see | Likely cause |
| --- | --- |
| `The server cannot start` in the Render log | A variable is missing. The next lines name it |
| `database` is not `connected` | The Render ranges are missing in Atlas, or the user or password is wrong |
| The site says it cannot reach the server, but the health address works | `CLIENT_ORIGINS` is not exactly your Vercel address |
| The Vercel build says `Set VITE_API_URL` | The variable is missing, or does not start with `https://` |
| "The server is waking up" on the first visit | Normal on the free plan after 15 quiet minutes |
| "AI analysis is not set up correctly" | `GEMINI_API_KEY` or `GEMINI_MODEL` is wrong |
| "The AI service has reached its usage limit" | The free Gemini quota is used up. Wait, or use a paid key |
| Everyone is suddenly logged out | `JWT_SECRET` was changed |

## Official documentation

- Render: [Node versions](https://render.com/docs/node-version), [free services](https://render.com/docs/free), [health checks](https://render.com/docs/health-checks), [outbound addresses](https://render.com/docs/outbound-ip-addresses), [troubleshooting](https://render.com/docs/troubleshooting-deploys)
- Vercel: [Vite projects](https://vercel.com/docs/frameworks/frontend/vite), [root directory](https://vercel.com/docs/monorepos)
- MongoDB Atlas: [database users](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/), [IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/), [free cluster limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/)
