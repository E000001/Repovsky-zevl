# Společná hra na Cloudflare
Jeden Worker vydává soubory z `web/` a předává zprávy mezi hráči (`/ws`). Nejvýš 10 hráčů na jeden kód party. Nic se neukládá ani nenahrává.

## Napojení na GitHub (bez příkazové řádky)
Cloudflare → Workers & Pages → Create → Import a repository → tento repozitář.
- Název projektu: `repovsky-zevl` (musí sedět s `server/wrangler.toml`)
- Build command: `npm ci && npm run build`
- Deploy command: `npx wrangler@4.177.0 deploy -c server/wrangler.toml`
- Po prvním nasazení: Settings → Variables and Secrets → přidat Secret `PARTY` = kód party (malá písmena, číslice a pomlčky, 8 až 40 znaků, nedá se uhodnout). Víc part odděl čárkou.

Pozvánka: `https://adresa/#parta=kód`. Změna `PARTY` starý odkaz zneplatní.

## Zkouška u sebe
    echo 'PARTY=zkusebni-parta-1' > server/.dev.vars
    npm run build && npx wrangler@4.177.0 dev -c server/wrangler.toml --port 8799
    node tests/server.mjs ws://127.0.0.1:8799/ws zkusebni-parta-1    # potřebuje balíček ws
    node tests/server_hra.cjs http://127.0.0.1:8799 zkusebni-parta-1
