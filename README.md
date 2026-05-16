# HRMS Portal — Frontend

React app for the HRMS portal. The logged-in UI is the **MG Works** shell (sidebar, top bar, dark/light theme). MUI + Tailwind for components; API calls go to `/api/...`.

**Start the backend first** — this repo doesn't run Mongo or Express on its own.

## Run locally

```bash
npm install
npm start
```

App opens at [http://localhost:3000](http://localhost:3000). Login is at `/login`.

Dev proxy in `package.json` forwards `/api` to `http://localhost:5555`, so you don't need a `.env` for basic local work. Backend README is in `HRMS-PORTAL-Backend`.

## Login

Same page for admin, HR, manager, and employee. What you see after login depends on `role` on the employee record in Mongo.

If you ran backend `npm run seed` with synthetic data, try the emails printed in the terminal — password is often **`password123`**.

## Build

```bash
npm run build
```

Output is `build/`. For production you need the browser to reach the API somehow (Netlify redirect to your Render URL, nginx proxy, etc.). The dev proxy only exists during `npm start`.

## UI map (common routes)

- `/EmployeeDashboard` — home
- `/profile` — your details; org chart tab for admin/HR/manager
- `/AttendancePortal` — check-in + calendar
- `/ApplyForLeave`, `/submit-reimbursement`, `/my-reimbursements`
- `/employees`, `/create-employee` — HR/admin (manager gets list, not create)
- `/workspace/settings` — theme, link to change password

Everything else is in `src/App.js`. Layout code is under `src/mgworks/`.

## Roles (roughly)

- **employee** — own stuff (attendance, leave, profile, expenses)
- **manager** — above + team list, approvals, org view for their tree
- **admin / hr** — employee CRUD, holidays, all reimbursements, full org chart

Sidebar hides links you shouldn't have; some older routes still exist but MG Works nav is what you see day to day.

## Deploy

Backend on Render + MongoDB Atlas, frontend on Netlify is the usual free setup. Point Netlify `/api/*` at the Render service and set `ALLOWED_ORIGINS` on the backend to your Netlify domain.

## Notes

- Typo in folder name (`Frontened`) — renaming would break clones/paths, leaving it.
- Chat/notifications use Socket.io to the same host as the API in prod — proxy `/socket.io` too if you split frontend/backend hosts.

MG Works HRMS — frontend by Manas Gupta.
