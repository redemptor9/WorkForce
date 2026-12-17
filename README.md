# WorkForce

Smart workforce management: scheduling, time and attendance, leave, and the
intelligence layer that tells managers what to do next.

This branch is the first UI pass. Every screen runs on mock data for the
healthcare template (Ward 4B at a Nairobi hospital) so the product can be
reviewed before the data model and API are built.

## Stack

- Laravel 13 with Inertia 3 and React 19 (Laravel React starter kit)
- shadcn/ui on **Base UI** (`base-nova` style, RTL-aware classes)
- Tailwind CSS 4, Wayfinder for typed routes
- Fortify auth with passkeys and two-factor, from the starter kit

## Run it

```bash
composer setup          # install, .env, key, migrate, npm install, build
php artisan db:seed     # creates test@example.com / password
composer dev            # Laravel, queue and Vite together
```

Sign in, then use **Viewing as** in the top bar to switch between the eight
built-in roles. Navigation, data scope and what you can act on change with
the role.

## What is in this pass

| Screen            | What it shows                                                                                                                                                                                                                                                                                                                                              |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard         | Cover today, open shifts, live labour cost against budget, clock-in exceptions, AI suggestions with "why", live attendance, approvals, weekly cover against the census forecast. Employees and contractors get a "My day" view with clock-in, pay estimate, open shifts to claim and announcements.                                                        |
| Schedule          | Week roster with drag-and-drop (drop on a filled cell to swap), add shifts from empty cells, live labour cost, coverage rows driven by nurse-to-patient ratios, rule checks (11 h rest, max 3 nights in a row, expired licences, shifts during leave, weekly hours), ranked "find cover", auto-fill of gaps, and publish with blocking rules and override. |
| Time & attendance | Live clock-ins matched to the roster (late, no-show, flagged punch review), timesheets with an exceptions-only view, bulk approve and period lock.                                                                                                                                                                                                         |
| Leave             | Requests with cover impact before approval, suggested approval order when two requests clash, team calendar with public holidays, balances and a request form.                                                                                                                                                                                             |
| People            | Directory with licence expiry and a wellbeing indicator.                                                                                                                                                                                                                                                                                                   |

`Ask anything` (⌘K) shows the conversational assistant with canned answers.

## Where things live

- `app/Workforce/Demo/HealthcareDemo.php`: all mock data. Swap for models later.
- `app/Workforce/Role.php`: the eight roles and the modules each can open.
- `app/Http/Controllers/Workforce/WorkforceController.php`: scopes data per role.
- `resources/js/lib/roster.ts`: coverage, cost, rule checks and cover ranking.
- `resources/js/components/ui`: shadcn components generated for Base UI.
- `resources/js/components/workforce`, `resources/js/pages`: product screens.

Add more shadcn components with `npx shadcn@latest add <name>`; `components.json`
is set to the `base-nova` style.
