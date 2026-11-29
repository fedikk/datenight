# DateNight 🐼 — Setup

You need two free things: a **Firebase project** (for the real-time sync) and a **GitHub repo** (for hosting). About 10 minutes.

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com> and click **Create a project** (or **Add project**).
2. Name it (e.g. `datenight`), click **Continue**, turn **Google Analytics off**, click **Create project**.
3. In the left menu open **Build → Realtime Database** and click **Create Database**.
4. Pick a location close to you (e.g. `europe-west1`), click **Next**, choose **Start in test mode**, click **Enable**.
5. Open the **Rules** tab and paste the rules below, then **Publish** (test-mode rules expire after 30 days; these don't):

```json
{
  "rules": {
    "rooms": {
      ".read": true,
      ".write": true
    },
    "couple": {
      ".read": true,
      ".write": true
    }
  }
}
```

The room code is the only "password". That's fine for a two-person game, but don't store anything secret in it. `couple` holds what outlives a room: your love notes and all-time game records.

## 2. Copy your web config

1. Click the gear icon ⚙️ next to **Project Overview → Project settings**.
2. Under **Your apps**, click the web icon **`</>`**, give it a nickname, **don't** tick Hosting, click **Register app**.
3. Copy the values from the `firebaseConfig` object it shows.
4. Open `js/config.js` in this repo and replace every `REPLACE...` value with yours. Make sure `databaseURL` is there. If it's missing, copy it from the top of the Realtime Database page.

## 3. Publish on GitHub Pages

1. Create a new repository on GitHub (e.g. `datenight`).
2. Push this folder:
   ```bash
   git remote add origin https://github.com/<your-username>/datenight.git
   git push -u origin master
   ```
3. On GitHub, open the repo's **Settings → Pages**. Under **Build and deployment**, set **Source: Deploy from a branch**, **Branch: master**, folder **/ (root)**, then **Save**.
4. After a minute your site is live at `https://<your-username>.github.io/datenight/`.

## 4. Play

1. Open the site, type your name, click **Create Room 💕**.
2. Send the 4-digit code to your partner. They type their name and the code, then click **Join Room 🎮**.
3. Pick a game and have fun!

## Running locally

ES modules don't load from `file://`, so serve the folder:

```bash
python -m http.server 8000     # then open http://localhost:8000
```

To run the logic tests: `npm test` (needs Node.js).
