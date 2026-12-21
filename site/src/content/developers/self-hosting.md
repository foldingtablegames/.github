---
title: Self-hosting
summary: Run your own room server and web app with Docker Compose and Caddy.
order: 50
group: Host
---
One container runs the game server and serves the web app; [Caddy](https://caddyserver.com/) in front of it handles HTTPS (Let's Encrypt) and WebSockets. Everything players need is on one address, such as `https://cards.example.com`.

On a CapRover server, use [Deploying with CapRover](caprover.html) instead: a one-click app template and notes on CI deployment.

## With a public IP and port forwarding
1. Point a DNS record (`cards.example.com`) at your public IP.
2. Forward ports 80 and 443 on your router to the machine.
3. On the machine, with Docker and Compose v2:

```sh
git clone https://github.com/foldingtablegames/cards.git
cd cards/deploy
cp .env.example .env   # then set FTG_DOMAIN
docker compose up -d --build
```

4. Open `https://cards.example.com`. `https://cards.example.com/api/health` should answer `{"ok":true,...}`.

Update with `git pull && docker compose up -d --build`.

## Without opening ports
If you'd rather not forward ports, skip Caddy and let a tunnel (Cloudflare Tunnel or Tailscale Funnel) provide HTTPS:

```sh
docker compose -f compose.tunnel.yaml up -d --build
```

Point the tunnel at `http://localhost:8080`. Both pass WebSockets through. The two setups use separate data volumes, so pick one.

## The web app
The image serves the built web app itself, so the one address is all players need: there is no separate static site to host. To point the app at a server other than its own origin (for example when developing the app locally), build it with `--dart-define=FTG_SERVER=https://your-server.example.com`; the server allows requests from other origins.

## Data and backups
Usernames, accounts, ratings and high scores live in one file, `/data/ftg.json`, in the `ftg-data` volume. Back up `secret.key` next to it too: it keys the recovery-email hashes.

```sh
docker compose cp ftg:/data/ftg.json ./ftg-backup.json
```

Games in progress are kept in memory, so restarting the server ends any open tables (ratings already earned are saved).

## Computer play styles in poker
Computer players in Texas Hold'em each take a play style: how tight, aggressive, bluff-happy or risk-taking they are. The styles live in a plain text file, `/data/play-styles.conf`, which the server writes with the built-in styles the first time it starts. Open it to read what each attribute means (every value goes from 0 to 1, and 0.5 is the sensible default), change a style, add your own, or change the order computer seats take them in under `[table]`.

The server reads the file again when it changes, so edits apply to the next game without a restart; problems are logged and anything unreadable falls back to the defaults. Set `FTG_PLAY_STYLES` to keep the file somewhere else. Games against the computer in the web app use the same styles.

```sh
docker compose cp ftg:/data/play-styles.conf ./play-styles.conf
# edit, then copy it back
docker compose cp ./play-styles.conf ftg:/data/play-styles.conf
```

## Optional accounts
Passkeys work over HTTPS with no setup. On a public server, pin their domain with `FTG_RP_ID` (the Compose file sets it to `FTG_DOMAIN`): passkeys are tied to it, and other origins are refused.

Recovery emails stay off unless you set `FTG_APP_URL` (the web app's address, used in sign-in links) and SMTP: `FTG_SMTP_HOST`, `FTG_SMTP_PORT` (587), `FTG_SMTP_USER`, `FTG_SMTP_PASS`, `FTG_SMTP_FROM`. The design is in [plans/accounts.md](https://github.com/foldingtablegames/cards/blob/main/plans/accounts.md) in the cards repository.

If your server is open to the public, publish a privacy policy. The project's own [privacy policy](../privacy.html) describes exactly what the server stores, so it is a good starting point.

## Upgrading from the cardhouse names
Before v0.2.0 the data file was `cardhouse.json`, the Compose service and volume were `cardhouse` and `cardhouse-data`, and the settings were `CARDHOUSE_*`. On first start the server copies an old `cardhouse.json` to `ftg.json` (the old file stays as a backup), and until v0.3.0 it still reads `CARDHOUSE_*` settings with a warning.

Rename `CARDHOUSE_DOMAIN` to `FTG_DOMAIN` in `deploy/.env`. Compose makes a new, empty `ftg-data` volume, so copy the old data across once before starting the new service:

```sh
docker run --rm -v deploy_cardhouse-data:/from -v deploy_ftg-data:/to \
  mirror.gcr.io/library/debian:stable-slim cp -a /from/. /to/
```
