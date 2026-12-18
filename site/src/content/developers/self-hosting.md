---
title: Self-hosting
summary: Run your own room server with Docker Compose and Caddy.
order: 50
---
One container runs the game server and serves the web app; [Caddy](https://caddyserver.com/) in front of it handles HTTPS (Let's Encrypt) and WebSockets. Everything players need is on one address, such as `https://cards.example.com`.

## With a public IP and port forwarding
1. Point a DNS record (`cards.example.com`) at your public IP.
2. Forward ports 80 and 443 on your router to the machine.
3. On the machine, with Docker and Compose v2:

```sh
git clone https://github.com/foldingtablegames/cards.git
cd cards/deploy
cp .env.example .env   # then set CARDHOUSE_DOMAIN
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

The image serves the built web app itself, so the one address is all
players need — there is no separate static site to host. To point the app
at a server other than its own origin (for example when developing the app
locally), build it with
`--dart-define=CARDHOUSE_SERVER=https://your-server.example.com`; the
server allows requests from other origins. On a CapRover server, see
[Deploying with CapRover](https://docs.foldingtable.cards/caprover.html).

## Optional accounts
Passkeys work over HTTPS with no setup. On a public server, pin their domain with `CARDHOUSE_RP_ID` (the Compose file sets it to `CARDHOUSE_DOMAIN`): passkeys are tied to it, and other origins are refused.

Recovery emails stay off unless you set `CARDHOUSE_APP_URL` (the web app's address, used in sign-in links) and SMTP: `CARDHOUSE_SMTP_HOST`, `CARDHOUSE_SMTP_PORT` (587), `CARDHOUSE_SMTP_USER`, `CARDHOUSE_SMTP_PASS`, `CARDHOUSE_SMTP_FROM`. See [docs/accounts.md](https://github.com/foldingtablegames/cards/blob/main/docs/accounts.md).

If your server is open to the public, publish a privacy policy. The project's own [privacy policy](../privacy.html) describes exactly what the server stores, so it is a good starting point.

## Backups
Usernames, accounts, ratings and high scores live in one file in the `cardhouse-data` volume. Back up `secret.key` next to it too: it keys the recovery-email hashes.

```sh
docker compose cp cardhouse:/data/cardhouse.json ./cardhouse-backup.json
```
