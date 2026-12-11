# Using Git and GitHub in VS Code

This guide covers the one-time setup, then the everyday "save my changes and
send them live" routine. Deployment is automatic once changes reach GitHub:
Render redeploys the backend and Vercel redeploys the frontend.

---

## 1. One-time setup

1. Install **Git** from https://git-scm.com (default options are fine).
2. Open this project folder in VS Code: **File → Open Folder → docsign**.
3. Open the **Source Control** panel: the branch icon in the left bar
   (or `Ctrl+Shift+G`, `Cmd+Shift+G` on Mac).
4. Sign in to GitHub: **Accounts icon (bottom left) → Sign in with GitHub**.
   Approve it in the browser.

---

## 2. Connect this folder to GitHub (first time only)

This folder is already a git repository with commits. You only need to link it
to a GitHub repo:

1. On https://github.com click **New** and create a repo named `docsign`.
   Leave "Add a README" **unchecked** and keep it **empty**.
2. In VS Code open the Terminal (**Terminal → New Terminal**) and run:

   ```
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/docsign.git
   ```

3. In the Source Control panel click **Publish Branch** (or **Push** if shown).
   Choose "Publish to GitHub" if asked. Your code is now on GitHub.

Replace `YOUR-USERNAME` with your GitHub username.

If you already have an older `docsign` repo on GitHub with history, skip
step 1, and run `git remote add origin <that repo URL>` then
`git pull --rebase origin main` and `git push`. Ask for help if this step
reports conflicts.

---

## 3. Everyday routine: saving and sending your changes

1. Edit files and press **Ctrl+S** (save).
2. Open **Source Control** (`Ctrl+Shift+G`). Changed files are listed.
3. Hover a file and click **+** to stage it, or click **+** next to
   "Changes" to stage everything.
4. Type a short description in the message box, e.g. `Fix login button`.
5. Click **Commit** (the check mark).
6. Click **Sync Changes** (the arrows icon). This pushes to GitHub.

That's it. Render and Vercel pick up the new code automatically within a few
minutes. Check progress on each site's dashboard under **Deployments**.

Tips:
- Sync also pulls. If you edit on another computer, sync there first.
- To look at what you changed before committing, click a file in
  Source Control. It opens a side-by-side diff.
- To throw away a change to one file, right-click it → **Discard Changes**.
  This cannot be undone.

---

## 4. Things that are NOT code changes

- **Environment variables** (Render or Vercel dashboard) do not go through git.
  After changing one, click **Manual Deploy** on Render. On Vercel, redeploy
  from the Deployments tab. The frontend reads `REACT_APP_API_URL` at build
  time, so it needs a redeploy after any change.
- **Never commit `.env` files.** They're in `.gitignore`. Secrets belong only in
  the Render and Vercel dashboards.

---

## 5. Common problems

| You see | Fix |
|---|---|
| "Push rejected / fetch first" | Click **Sync Changes** again (it pulls first). If conflicts appear, ask for help before forcing anything. |
| "Author identity unknown" | Terminal: `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`, then commit again. |
| Changes not on the live site | Check the Deployments tab on Render or Vercel. A failed build shows the error log. |
| Committed something by mistake (not pushed) | Terminal: `git reset --soft HEAD~1`. Your files stay as they are. |
