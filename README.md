# Late Tracker

Tracks who arrives late, the fines, and the money the team spends on eating together.
Plain HTML/CSS/JavaScript, no build step. Data in Firebase, hosted on GitHub Pages.

- `js/rules.js`: all fine rules (start times, $2 first fine, +$0.50 per 30 minutes, the same fine added each unpaid working day)
- `js/app.js`: screens and actions
- `js/store.js`: reading and saving data
- `js/config.js`: Firebase settings and the owner's UID
- `firestore.rules`: anyone can view, only the owner can edit (paste into Firebase > Firestore > Rules)
- `fonts/`: Urbanist and Kantumruy Pro (OFL)

Team data is never stored in this repo, only in Firebase.
