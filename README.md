# NexWallet

Wallet EVM non-custodial (React + Vite + ethers + WalletConnect).

## Commandes

- `npm run dev`: lance en local
- `npm run lint`: lint
- `npm run build`: build standard
- `npm run build:secure`: build + SRI + controles securite
- `npm run security:check`: controles securite source
- `npm run audit:deps`: audit npm (prod deps)

## Android APK

Le projet est configure avec Capacitor Android.

- Sync Android: `npm run android:sync`
- Ouvrir Android Studio: `npm run android:open`
- Build APK debug locale: `npm run android:apk:debug`

APK genere localement:
- `android/app/build/outputs/apk/debug/app-debug.apk`

## APK telechargeable via Chrome

Workflow GitHub Actions ajoute:
- `.github/workflows/android-apk.yml`

Usage:
1. Push sur `main`/`master` (ou lance `workflow_dispatch`).
2. Ouvre l'onglet Actions de ton repo GitHub.
3. Ouvre le run `Android APK`.
4. Telecharge l'artifact `nexwallet-debug-apk`.
5. Depuis Chrome Android, ouvre le `.apk` et installe.

## Securite implementee (1 a 5)

1. CSP stricte:
- Source de verite: `security/csp.mjs`
- Headers Netlify/static: `public/_headers`
- Headers Vercel: `vercel.json`

2. Pas de scripts tiers non maitrises:
- `scripts/security-check.mjs` bloque les `<script src="https://...">` dans `index.html`

3. HTTPS + HSTS:
- Header `Strict-Transport-Security` dans `public/_headers` et `vercel.json`

4. Build immutable + integrity:
- Vite genere des assets hashes
- `scripts/add-sri.mjs` ajoute `integrity` (sha384) + `crossorigin` dans `dist/index.html`

5. Audit dependances:
- `npm run audit:deps`

## Notes prod importantes

- Le header CSP inclut `style-src 'unsafe-inline'` car l'UI utilise encore des styles inline React.
- Si tu veux supprimer `unsafe-inline`, il faut migrer les styles inline vers des classes CSS.
- HSTS ne fonctionne qu'en HTTPS.
