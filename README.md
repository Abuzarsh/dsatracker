# LoopDSA

An independent, empty-by-default personal DSA tracker using HTML, CSS, JavaScript and localStorage. All artwork and examples are bundled. No package installation, API keys, build step or backend required.

## Start locally

1. Extract the entire ZIP. Keep the folders together.
2. Try opening index.html in a modern browser. Browser rules for local files vary. For reliable persistence use the static server option below.
3. In VS Code open the DSA-Tracker folder and choose **Open with Live Server** on index.html. Alternatively, open a terminal inside DSA-Tracker and run the following with Python 3 installed.

    python -m http.server 8188 --bind 127.0.0.1

On Windows you can use py instead of python. Visit http://127.0.0.1:8188/ and bookmark that exact address. Stop the server with Ctrl+C. It only serves files.

## Use the tracker

- Choose **Add problem**. Enter a unique title per platform, optionally paste an HTTP or HTTPS URL, select topic, difficulty, priority and status, then save. Set Solved to record a solve today or choose a past date. Marking Unsolved clears the solve date. Revisiting retains a previous solve date. Use the title to open details and access review, scheduling and deletion.
- Use **All Problems** to search, filter, sort, bookmark or switch views. **DSA Topics** includes 25 built-in categories. Renaming a custom topic updates saved references. Reassign associated problems and remove topic targets before deleting it.
- **Revision** shows due, late, upcoming and completed reviews. A new solve schedules a review one day after solving. Mark revised records the local time, notes and confidence. Each later gap (3, 7, 15, 30 days by default) starts from the actual review date. The final review ends the cycle. Schedule lets you move, pause or restart without losing history. Reminders only appear inside the app.
- **C++ Solutions** lets you add multiple named approaches to a saved problem. Record complexity, dry runs and notes. Expand an approach to preview, copy, edit or download it. The editor stores source text and never executes it. Eight standalone examples are included. Compile separately with a C++17 compiler if desired.
- Set daily solves, weekly solves, daily reviews, cumulative topic goals and custom intervals in **Settings**. Save profile and interval changes before editing individual topic targets. **Daily Goals** shows progress.
- **Consistency** counts one solve per problem, grouped by local calendar date. Weeks start Monday. A current streak can end yesterday until today is over. Revision-only days do not extend it. Hover over a heatmap square for counts. Monthly consistency uses elapsed days. The rolling average includes inactive days. Deleting records also removes their activity.

## Protect your progress

Settings → Export JSON saves the complete version 1 backup. Import JSON validates the file and asks before replacing all data. Export CSV is for spreadsheets only. Reset requires confirmation. Keep backups private, especially when adding personal notes or source code.

The browser stores one unencrypted record under loopDSA.v1 per origin and browser profile. Domains, protocols and ports have separate storage. Changing a local file path can also change storage. Switching devices or hosting locations requires JSON export and import. Clearing site data or leaving private mode can erase progress. Browser quotas vary. If a save fails, export your existing records and free space. If local data is corrupted, export the raw record before resetting or importing a known good backup. Reload stale tabs before editing. There is no cloud sync or scheduled email.

## Publish static files

- **GitHub Pages** — Create a repository. Upload the contents of DSA-Tracker with index.html at the root. Commit to main. In Settings → Pages select Deploy from a branch, main and /(root). Save and open the site address after deployment.
- **Netlify** — Drag the extracted DSA-Tracker folder into the manual deploy area. For Git deployment use the folder containing index.html as the publish directory and leave the build command empty.
- **Vercel** — Import the repository, select Other as the framework, choose the directory containing index.html as root, disable the build command and serve the project root.

The deployed files are public on public hosting. Never commit personal backups. Each visitor starts with separate local data.

## Source guide

- index.html contains the shared shell. Hash navigation keeps all eight views on the same document.
- css/style.css includes theme variables, components and responsive rules.
- assets/ridge.svg contains the dashboard illustration. Inline SVG icons live in js/utils.js.
- js/app.js handles routing, theme and navigation. js/storage.js handles defaults, validation and persistence. js/utils.js provides shared controls.
- js/dashboard.js computes activity, goals and dashboard views. js/problems.js handles problems and topics. js/revision.js manages review history and scheduling.
- js/settings.js manages preferences and backups. js/solutions.js manages code editing and previews. js/examples.js embeds local copies of the examples for offline access.
- solutions/ contains C++ files grouped under arrays, searching, sorting and recursion. Keep js/examples.js in sync if modifying them.
- .gitignore excludes local editor and build artifacts.
