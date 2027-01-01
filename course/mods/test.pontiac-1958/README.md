# 1958 Pontiac Bonneville Test Car Fixture

Development and verification fixture for LibreCorsa. This folder sits outside `public/` so it is never copied into production static exports (`out/`), the deployed site, the desktop launcher seed or App Store builds.

## Loading in development

Start the dev server (`npm run dev`) and open the game with:

```text
/play?car=mod:test.pontiac-1958/bonneville-58
```

In development (`NODE_ENV === "development"`), `next.config.ts` serves mod packages under `test-content/` at `/mods/<package-id>/...` and exposes them at `/mods/_dev.json`, which `src/lib/mods/mod-loader.ts` reads alongside any local packages in `public/mods/`.

## Verification

Run the headless verification suite without any hosted files:

```bash
npx tsx scripts/verify/verify-test-car.ts
```

## Changes made for MELEC Racing (1 January 2027)

`cars/bonneville-58/physics.json` was changed to make the car easier to drive: about twice the original tyre grip, a
lower centre of gravity, firmer springs and dampers, a rear anti-roll bar, stronger brakes and quicker keyboard
steering. The braking guide follows the new grip. It is no longer the real car's handling.
