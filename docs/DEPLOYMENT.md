# Deployment

Production setup and operations for CareerSync AI.

| Component | Platform | Source |
| --- | --- | --- |
| Client | Vercel | `client/` |
| API | Render web service | `server/` |
| Database | MongoDB Atlas | |

Set the components up in this order: database, API, client. The API and the client each need the other's URL, so CORS is configured last.

## Prerequisites

- Accounts on MongoDB Atlas, Render and Vercel, with GitHub access to the repository
- A Google Gemini API key
- Node.js 24

Keep production credentials in the hosting dashboards or a password manager. `.env` files are ignored by Git and must not be committed.

## 1. Database

Use a separate database and database user for production.

1. In Atlas, create a database user with a generated password and the `readWrite` privilege on the production database only.
2. Copy the driver connection string and add the database name before the query string:

   ```text
   mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
   ```

URL-encode any special characters in the password. If the database name is missing, MongoDB uses `test`.

Collections and indexes are created when the API first connects.

## 2. API

Create a Render web service from the repository:

| Setting | Value |
| --- | --- |
| Runtime | Node |
| Branch | `main` |
| Region | Closest to the Atlas cluster |
| Root directory | `server` |
| Build command | `npm ci` |
| Start command | `node src/server.js` |
| Health check path | `/api/health` |

Set the environment variables:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Production connection string |
| `JWT_SECRET` | New random value, not shared with other environments |
| `CLIENT_ORIGINS` | Client URL. Use a placeholder such as `https://example.vercel.app` until step 4 |
| `GEMINI_API_KEY` | Gemini API key |
| `GEMINI_MODEL` | Optional, defaults to `gemini-3.5-flash-lite` |
| `JWT_EXPIRES_IN` | Optional, defaults to `7d` |

Render provides `PORT`. Generate `JWT_SECRET` with:

```shell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Network access

Atlas rejects connections from addresses that are not on its access list.

1. In Render, open the service and copy the ranges under **Connect > Outbound**.
2. Add each range to the Atlas IP access list.
3. Remove `0.0.0.0/0` if it is present.

Render shares outbound ranges between customers in a region, so the allowlist does not replace a strong database password.

The API retries the connection every 10 seconds. A successful start logs:

```text
API listening on port 10000 (production)
MongoDB connected (database: <database>)
Database indexes are ready
```

## 3. Client

Import the repository into Vercel:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Root directory | `client` |
| `VITE_API_URL` | API URL, starting with `https://` |

Keep the default build settings. `VITE_API_URL` is compiled into the bundle, so changing it requires a new deployment.

The content security policy in `client/vercel.json` allows API requests to `*.onrender.com`. If the API uses a custom domain, add it to `connect-src`.

## 4. CORS

Set `CLIENT_ORIGINS` on Render to the exact production URL of the client, without a path or trailing slash. Separate multiple origins with commas.

Vercel preview deployments use their own URLs. They cannot call the API unless those origins are added.

## 5. Administrator account

Register through the deployed client, then run the script against the production database. The prompt keeps the connection string out of the shell history:

```powershell
$env:MONGODB_URI = Read-Host 'Production MongoDB URI'
npm --prefix server run admin -- you@example.com
Remove-Item Env:MONGODB_URI
```

The machine running the script must be on the Atlas access list.

## Verification

Check the API status and the CORS header, using the deployed URLs:

```powershell
$api = 'https://<api-host>'
$client = 'https://<client-host>'
Invoke-RestMethod "$api/api/health" | ConvertTo-Json
(Invoke-WebRequest "$api/api/health" -UseBasicParsing -Headers @{ Origin = $client }).Headers['Access-Control-Allow-Origin']
```

The first command should report `"database": "connected"`. The second should print the client URL.

Release checklist:

- [ ] Reloading a nested route such as `/login` does not return a 404
- [ ] Registration, login and logout work
- [ ] `/dashboard` redirects to the login page when logged out
- [ ] Resume upload extracts the correct text
- [ ] Resume analysis, ATS check, job match and skill gap roadmap complete
- [ ] Application status changes persist after a reload
- [ ] Data persists after restarting the API
- [ ] One account cannot open another account's records
- [ ] The layout works on a phone
- [ ] The browser console and the Render logs show no errors

## Operations

**Releases.** Render deploys when `server/` changes on `main`. Vercel deploys on every push to `main`. Render switches traffic to a new version only after it passes the health check.

**Rollback.** Use **Rollback** in Render or **Instant Rollback** in Vercel.

**Rotating secrets.** Replace the credential at its source, update it in Render and let the service redeploy. Changing `JWT_SECRET` ends every active session.

**Free tier.** Render suspends a free service after 15 minutes without traffic. The next request takes up to a minute while it starts.

## Troubleshooting

| Symptom | Cause |
| --- | --- |
| `The server cannot start` in the Render logs | A variable is missing or invalid. The following lines name it |
| `MongoDB connection failed`, or `database` is not `connected` | Outbound ranges are missing from the access list, or the credentials are wrong |
| Connected to a database named `test` | `MONGODB_URI` has no database name |
| The client cannot reach the API, but `/api/health` responds | `CLIENT_ORIGINS` does not match the client URL exactly |
| The Vercel build fails with `Set VITE_API_URL` | The variable is missing or does not start with `https://` |
| "AI analysis is not set up correctly" | `GEMINI_API_KEY` or `GEMINI_MODEL` is invalid |
| "The AI service has reached its usage limit" | The Gemini quota is used up |

## References

- Render: [health checks](https://render.com/docs/health-checks), [outbound IP addresses](https://render.com/docs/outbound-ip-addresses), [free instances](https://render.com/docs/free)
- Vercel: [Vite](https://vercel.com/docs/frameworks/frontend/vite), [monorepos](https://vercel.com/docs/monorepos)
- MongoDB Atlas: [database users](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/), [IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
