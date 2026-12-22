# Module 3 Playbook Submission — Service Request Portal

**Name:** Melissa Gallegos
**Live URL:** https://vbc-m3-starter-3jgt.netlify.app
**Repo:** https://github.com/Meligallegos2026/vbc-m3-starter

## What I built

I built the behind-the-scenes part of a service request app for Morrowlane's Workplace Coordinators. They can submit a request, update its status and see everything in one table. The app shows totals for open and urgent work, rejects incomplete entries and exports the list to a spreadsheet. Requests are stored in an online database, so they stay saved.

## Debug Log

**Symptom:** On my laptop, new requests saved normally. On my live Netlify site, a valid request showed "Could not save the request. Please try again." and the browser console showed a 500 error at /api/requests.

**What I asked Claude:**

>I submitted a valid request on my live Netlify site. I expected it to save and stay in the table after a refresh, like it does on my laptop. Instead, the page said "Could not save the request. Please try again." with a 500 at /api/requests. The Netlify log says: "POST /api/requests failed: Error: EROFS: read-only file system, open '/var/task/data/seed-requests.csv'". Explain the root cause in plain language. Don't change anything yet.


**Root cause:** My app saved requests by writing to a CSV file inside the project. On Netlify, the app can read that file but can't change it. The Netlify log confirmed this: "EROFS: read-only file system, open '/var/task/data/seed-requests.csv'".

**Fix:** I created a Supabase database, imported the 22 original requests and had Claude switch the app from the CSV file to the database. I added the database address and secret key to Netlify, then redeployed.

**Verification:** I submitted the same request that had failed. It showed "Request submitted." and was still there after I refreshed the live site. I also found it in Supabase as request 23.

## Test pass results

| # | Check | What I did | Result | Fix made |
|---|---|---|---|---|
| 1 | Valid entry | Submitted a request on the live site and refreshed | Failed at first with a 500 error. Passed after the fix: it stayed after a refresh | Moved storage from the CSV file to Supabase |
| 2 | Empty form | Clicked Submit with every field blank | Pass: it named all four required fields and saved nothing | None needed |
| 3 | Duplicate-ish | Submitted the same request twice | Both saved. The app has no duplicate check | None. Listed as a limitation |
| 4 | Absurd values | Submitted "!!!12345" and "The building is on the moon" | It saved. The app checks that fields are filled in, not whether they make sense | None. Listed as a limitation |
| 5 | Hand-checked tile math | Counted 6 New + 6 In Progress | Pass: 12, matching the Open requests tile | None needed |

## Known limitations

- There is no login, so anyone with the link can add requests or change a status.
- It doesn't warn about duplicate requests.
- It can't tell whether a name or description is realistic.
- Requests can't be edited or deleted in the app. Only the status can change.

## Assessment

AI moved fastest when I gave it clear instructions. The README described exactly what each endpoint should do, and Claude built them without changing the front end. The page went from dashes and an empty table to real data in one step. This was my first time working on a back end, so that surprised me.

My almost-right moment was the CSV export. It had the right number of rows and columns, and everything looked fine. When I opened it in Excel and clicked into one description, a dash showed up as "‚Äî". The data was correct, but Excel was misreading the file. Claude added a small marker to the export, and I downloaded it again to make sure the dash was fixed.

Saving requests taught me the same lesson. It worked on my laptop but failed on my live site with a 500 error. The Netlify log showed a read-only file system, which meant the app couldn't write to its data file. Moving the data to Supabase fixed it. I found both problems by using the app myself, not by assuming it worked.

Next time, I would tell AI at the start where the app will run and ask what might work on my laptop but break online. I would also keep working in small steps, share the exact error message, and ask for an explanation before any changes.
