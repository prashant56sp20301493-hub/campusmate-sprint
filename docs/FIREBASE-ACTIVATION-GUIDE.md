# Campusmate — Live Firebase Activation Guide (Phase 7 Activated)

**Firebase Project ID:** `campusmate-sprint-2`  
**Realtime Database URL:** `https://campusmate-sprint-2-default-rtdb.asia-southeast1.firebasedatabase.app`  
**Plan:** Firebase Spark (Free Tier) — verified `billingEnabled: false` (**do not** upgrade to Blaze or activate paid storage).

> **Status:** `database.rules.json` is now **published** to `campusmate-sprint-2-default-rtdb`, initial Admin UID (`<ADMIN_UID>`) is provisioned (`claimRole=ADMIN`, `membershipStatus=STAFF`), original service account `firebase-adminsdk-fbsvc@campusmate-sprint-2.iam.gserviceaccount.com` is active with its 4 original IAM roles, and the temporary key has been revoked and deleted. See [PHASE-7-VERIFICATION.md](PHASE-7-VERIFICATION.md) for full details.

---

## Step 1: Verify Your Local `.env.local`
Confirm `C:\Users\Prash\Desktop\Campusmate\.env.local` contains all 7 non-empty `NEXT_PUBLIC_FIREBASE_*` keys for `campusmate-sprint-2` and **does not** set `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true` during normal usage. Keep `.env.local` untracked in Git.

## Step 2: Publish Reviewed Security Rules (`database.rules.json`)
Use **either** Option A (Firebase Console) or Option B (Firebase CLI):

### Option A — Firebase Console (No CLI Login Needed)
1. Open **Firebase Console** → select project **`campusmate-sprint-2`**.
2. Go to **Build → Realtime Database → Rules**.
3. Copy the entire JSON contents of [database.rules.json](file:///c:/Users/Prash/Desktop/Campusmate/database.rules.json).
4. Paste into the Firebase Console Rules editor and click **Publish**.

### Option B — Firebase CLI
```powershell
cd C:\Users\Prash\Desktop\Campusmate
$env:XDG_CONFIG_HOME = "$env:TEMP\cm-xdg"
New-Item -ItemType Directory -Path $env:XDG_CONFIG_HOME -Force | Out-Null
npx firebase login
npx firebase deploy --only database --project campusmate-sprint-2
```

### Verify Live Rules Are Active (Locked to Unauthenticated Access)
Run in PowerShell:
```powershell
Invoke-RestMethod "https://campusmate-sprint-2-default-rtdb.asia-southeast1.firebasedatabase.app/campus.json"
```
Expected result: HTTP **`401 Unauthorized` / `Permission denied`** (confirms root and institutional collections remain locked to unauthenticated users).

---

## Step 3: Provision the First Administrator Securely
Never grant `ADMIN` privileges through a public registration form or client code.

1. Open **Firebase Console → Build → Authentication → Users → Add user** and create your controlled administrator account (e.g., an email you actually control) with a strong password, **OR** sign up once through `/register` with **Controlled Demo Test Account** checked and copy the user's **User UID** from Firebase Console.
2. In **Firebase Console → Project Settings → Service Accounts**, click **Generate new private key** and save the JSON file **outside** the repository (e.g., `%USERPROFILE%\Downloads\campusmate-admin-key.json` — never copy into `C:\Users\Prash\Desktop\Campusmate` or commit to Git).
3. Run the trusted local admin provisioning script using `--no-save` (`firebase-admin` stays out of `package.json`):
   ```powershell
   cd C:\Users\Prash\Desktop\Campusmate
   $env:GOOGLE_APPLICATION_CREDENTIALS = "$env:USERPROFILE\Downloads\campusmate-admin-key.json"
   npx --yes -p firebase-admin node scripts/set-firebase-role.mjs <ADMIN_UID> ADMIN STAFF
   ```
   *(If `firebase-admin` is needed directly: `npm install --no-save firebase-admin`, run `node scripts/set-firebase-role.mjs <ADMIN_UID> ADMIN STAFF`, then delete the temporary `GOOGLE_APPLICATION_CREDENTIALS` file when finished.)*
4. Sign out and sign back in at `/login` so Firebase refreshes the `role: "ADMIN"` custom claim in the ID token.

---

## Step 4: Seed Synthetic Demonstration Data (Idempotent, Admin-Only)
1. Sign in as the provisioned **Administrator** at [http://localhost:3000/login](http://localhost:3000/login).
2. Navigate to **`/admin`** (**Admin Console**).
3. Click **Seed Synthetic Demo Data**.
4. Verify the confirmation notice (`Idempotent synthetic Sprint 2.0 campus & demo dataset seeded to RTDB.`) and confirm the **Accounts**, **Corrections (1)**, **Campus & Faculty**, and **Audit Logs** tabs populate.
5. *(Optional)* To test a controlled student demo account without sending email to invented college addresses:
   - Register via `/register` with **Controlled Demo Test Account** checked (creates `GUEST` / `PENDING_ENROLLMENT`).
   - Sign in as Admin at `/admin`, locate that user under **User Accounts & Membership Approvals**, and click **Approve Demo** (`role: "STUDENT"`, `membershipStatus: "DEMO_APPROVED"`).

---

## Step 5: Verify Live Authentication Providers in Firebase Console
1. **Authentication → Sign-in method:** Confirm **Email/Password** and **Google** are enabled.
2. **Authentication → Settings → Authorized domains:** Confirm `localhost` and `127.0.0.1` are listed (add your Vercel domain later in Phase 7/Deployment).
3. Test **Continue with Google** manually in your browser at `/login` and confirm an arbitrary Gmail account is assigned `GUEST` / `PENDING_ENROLLMENT` until institutional validation or Admin approval.
