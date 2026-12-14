# Weephole API

The public read API of [Weephole](https://weephole.run) at **`https://weephole.run/v1`**: project cards with their
Weephole score, the list of released checks, token pages and markets, published reviews, badges and share images.
Weephole runs on Robinhood Chain, and its token routes read Robinhood Chain, Elysium, Base, Ethereum, Arbitrum, BNB Chain
and HyperEVM.

Every route here is a `GET`, needs no key and answers JSON unless it serves an image. Errors answer
`{ "error": { "code": "...", "message": "..." } }` with a 4xx status, for example `not_found` with 404. Times are ISO
8601 in UTC.

## Examples (no dependencies)

```bash
sh examples/curl.sh https://github.com/Uniswap/v4-core       # curl: lookup, card, latest checks, share image
node examples/card.mjs https://github.com/Uniswap/v4-core    # Node 18+: one card as plain lines
python3 examples/checks.py tokens                            # Python 3.8+: the latest checks of one tab
```

```
V4 Core: Weephole score 78/100 GOOD
  Security: 78 (30% of the score)
  Repo history: 86 (10% of the score)
  Builder check: 70 (10% of the score)
  What holds it back: Activity 7 of 25 · Contract source not verified · 52 open low findings
```

## Cards

| Route | Returns |
| :--- | :--- |
| `GET /v1/projects/lookup?input=…` | The card of a GitHub repository, a website or a contract address: `{ "slug", "project" }`, both `null` when it has no card yet |
| `GET /v1/cards/:slug` | The project's public card (below) |
| `GET /v1/cards/:slug/votes` | `{ "agree", "disagree", "mine" }`: how readers rated the latest read |
| `GET /v1/badge/:slug.svg` | The README badge of a verified project: its Security score, band and scan date |
| `GET /card/:slug/share.png` | The card's share image, 1600 x 900 PNG |
| `GET /v1/cover/:slug.jpg` · `GET /v1/logo/:slug.png` | The project site's start page as the scanner saw it, and its icon |

The badge goes in a README like this:

```md
[![Weephole score](https://weephole.run/v1/badge/<slug>.svg)](https://weephole.run/card/<slug>)
```

### A card

`GET /v1/cards/v4-core` answers, shortened:

```json
{
  "slug": "v4-core",
  "scanId": "0fc64942-…",
  "card": {
    "project": "V4 Core",
    "state": "none",
    "scannedAt": "2026-11-30T05:24:54.781Z",
    "scoring": "2026-11-28",
    "overall": {
      "score": 78,
      "word": "GOOD",
      "parts": [
        { "key": "security", "score": 78, "weight": 30 },
        { "key": "repoHistory", "score": 86, "weight": 10 },
        { "key": "builder", "score": 70, "weight": 10 }
      ],
      "holdsBack": ["Activity 7 of 25", "Contract source not verified", "52 open low findings"],
      "gate": null
    },
    "security": { "score": 78, "band": "MINOR", "exposure": 90, "hygiene": 66, "gaps": [ … ] },
    "repoHistory": { "score": 86, "band": "ESTABLISHED", "createdAt": 1636050142, "gaps": [ … ] },
    "builder": { "score": 70, "band": "ACTIVE BUILDER", "parts": { … }, "gaps": [ … ] },
    "holders": null,
    "counts": { "critical": 0, "high": 0, "medium": 0, "low": 52, "info": 0 },
    "categories": [ … ],
    "coverage": { "bps": 5385, "read": "Read 193 files and 1 contract; older history in part" },
    "contracts": { "read": 1, "sourceVerified": 0, "control": { "key": 0, "multisig": 0, "timelock": 0, "none": 1 }, "sell": "not_tested", "chains": ["Robinhood Chain"] },
    "flags": { "good": ["Repository 5.1 years old", … ], "bad": ["Contract source not verified", … ] }
  },
  "tokens": [{ "chain": "robinhood", "address": "0x…", "path": "/token/robinhood/0x…" }]
}
```

| Field | Meaning |
| :--- | :--- |
| `card.overall` | The Weephole score: `score`, `word`, each part that applies with its `score` and `weight`, the items that cost the most points (`holdsBack`) and the limit that set the number, if one did (`gate`) |
| `card.security` | Security: half `exposure` (open confirmed findings) and half `hygiene` (practices verified), its band and what it misses |
| `card.reality` | The Reality check of the project's site, when it was read: `status`, `score`, `word`, `headline` |
| `card.repoHistory` · `card.builder` · `card.holders` | The other parts, when they apply |
| `card.counts` · `card.categories` | Open findings by severity, and their kinds |
| `card.coverage` | How much of the project was read, in basis points, and in words |
| `card.state` | `held` while the verified owner sees a live finding first, with no score shown; `none` for most cards |
| `health` | Site health, when the site was measured: `score` with `performance`, `links`, `share` |
| `cover` · `tokens` | The cover image path, and the token pages of the project's contracts |
| `releaseLock` | When the verified owner registered the site's release: `state` (`match` or `changed`), `lockedAt`, and `since` for a change |

`word` is `STRONG` (85 and up), `GOOD` (70), `FAIR` (50), `WEAK` (30) or `LOW`, or `PARTIAL READ` when less than half
of the project was read. `gate` is `weakest`, `critical`, `high`, `coverage`, `reality`, `holders` or `new_repo`. The
[docs](https://github.com/weephole/docs) explain every part, weight and limit.

## Lists

| Route | Returns |
| :--- | :--- |
| `GET /v1/checks` | Released cards and finished token reads: `items` with `slug`, `project`, `group`, `href`, `score`, `word`, `security`, `parts`, `line` (what holds it back) and `scannedAt`, plus `counts` per kind |
| `GET /v1/tokens/new` | New tokens as their first pool opens, newest first: `chains` (the chains followed, Robinhood Chain first) and `items` with `token`, `chain`, `chainId`, `name`, `symbol`, `source` (`v2`, `v3` or `v4` for a Uniswap pair or pool), `holders` and, once checked, `score` and `word`, plus the feed's `health` |
| `GET /v1/tokens/digest` | Today's new tokens that read GOOD or better, with a ready-made text |
| `GET /v1/trending` | Tokens by the last hour's dollar volume on the chains in `chains` (Robinhood Chain first): `items` with `chain`, `address`, `href`, `volumeUsd1h`, `trades1h`, `change1h`, `word` (`RISING`, `STEADY`, `FALLING`) and `check` (the Weephole score and word, when read) |

`/v1/checks` takes `tab` (`latest`, `tokens`, `sites`, `repos`, `posts`, `highest`, `most`), `sort` (`latest`,
`highest`, `lowest`, `most`), `word`, `kind` (`repo`, `site`, `contract`, `profile`), `q` (search) and `limit` (up to
50). `/v1/tokens/new` takes `word`. `/v1/trending` takes `read=1` (read tokens only), `word=good`, `rising=1` and
`limit` (up to 30). Volumes are sums over the swaps Weephole reads itself; prices in HYPE use the HYPE/USD price of
`WeepholeFeed`.

## Tokens

| Route | Returns |
| :--- | :--- |
| `GET /v1/tokens/:chain/:address` | A token page: chain, explorer link, the latest read with its state (the sell on a fork with each owner power proven on it, and the score of the project the token belongs to), and the project card that includes the token |
| `GET /v1/tokens/:chain/:address/market` | The token's market from Weephole's own reads of its chain's swaps: price in its quote and in USD, change over 5 minutes, 1 hour and 24 hours, the last hour's volume and trades |

`:chain` is `robinhood`, `elysium`, `base`, `ethereum`, `arbitrum`, `bsc`, `hyperevm` or `solana`; `:address` is lowercase
hex, or for `solana` a base58 mint or program address as written. A
number that is not on record is `null`.

## Reviews

A project's verified owner can publish a Token, Project or Protocol Review (see
[Reviews](https://github.com/weephole/docs/blob/main/reviews.md)). A published review is public:

| Route | Returns |
| :--- | :--- |
| `GET /v1/reviews/:id/public` | The published review (below) |
| `GET /v1/badge/review/:id.svg` | Its README badge: the package and the date of the latest read |

`:id` is the id at the end of the review page's address, `https://weephole.run/review/<id>`. A review that is not
published answers `not_found` with 404. The badge goes in a README like this:

```md
[![Weephole Review](https://weephole.run/v1/badge/review/<id>.svg)](https://weephole.run/review/<id>)
```

### A review

| Field | Meaning |
| :--- | :--- |
| `id` · `slug` · `project` | The review's id, and the project with the slug of its card |
| `package` | `key` (`token`, `project` or `protocol`) and `name` (`Token Review`, `Project Review` or `Protocol Review`) |
| `parts` | What the package reads: `contracts`, and for Project and Protocol Review also `repo` and `site` |
| `firstReadAt` · `latestReadAt` · `reads` | When the first and the latest read finished, and how many reads finished |
| `result` | The latest read: `score` (Security), `band`, `overall` (the Weephole score), `counts` (open findings by severity) and `coverage` (how much was read, in words). `null` while the latest read is held for its owner |
| `fixed` | Findings of the first read that the latest read no longer finds, by severity |
| `contracts` | Each contract read: `address`, `chainName`, `name`, `verified`, `nsloc`, `analysers`, `control` (`key`, `multisig`, `timelock`, `contract` or `none`), `proxy` with its admin, `sell` (the sell on a fork, for a token), `findings` by severity, `source` (where the verified source was found, the compiler and a digest of the files) and `sameAsOrder` (whether the latest read read the source the order fixed) |
| `practices` | Each practice read, with its `part`, its `text` and whether it is `met` |
| `attestation` | The latest read's record in `WeepholeRegistry`: `chainId` (4663, Robinhood Chain), `id`, `tx` and an `explorer` link on that chain, or `null` |
| `scope` | What the order fixed: the contracts with their code hash, implementation and source, the repository and `repoCommit`, the site and the nSLOC |
| `breakdown` | The scope file by file: the files counted, by folder with their nSLOC, and every file left out with `why` (`library`, `test`, `mock`, `script` or `generated`) |
| `commits` | The repository commit each read read, with when it finished |

## Account and service

| Route | Returns |
| :--- | :--- |
| `GET /v1/quota` | The caller's new scans today: `{ "pro", "limit", "left", "resetsAt" }`. Free scans count per address and come back at 00:00 UTC |
| `GET /v1/health` | `{ "ok": true, "queueDepth", "lastScanFinishedAt", "checkedAt", … }` |
| `GET /v1/burns/quote` | What a burn of the Weephole coin is worth now: `{ "chainId", "coin", "dead", "decimals", "usdPerCoin", "scan": { "usd", "amount" }, "pro": { "usd", "amount", "days" }, "tolerance", "block" }` |
| `POST /v1/burns` | Signed in: `{ "tx", "use": "pro" }` counts a burn from your wallet as Pro time, and answers `{ "tx", "use", "usd", "days", "proUntil" }`; `{ "tx", "use": "scans" }` counts it as stored scans, one for each dollar, and answers `{ "tx", "use", "usd", "credits" }` |
| `GET /v1/promo` | The launch offer: `{ "open", "usd", "days", "chainId", "to", "amountWei", "taken" }`, `amountWei` being `usd` in ETH now |
| `POST /v1/promo` | Signed in: `{ "tx" }` counts an ETH payment from your wallet to `to`, and answers `{ "tx", "usd", "days", "proUntil" }` |

A burn and a payment are valued at the block they were mined in, and each transaction counts once.

## Related

[docs](https://github.com/weephole/docs) (how the score works) · [interfaces](https://github.com/weephole/interfaces)
(ABIs and addresses) · [verify](https://github.com/weephole/verify) (checks the deployment and the API from your machine)

## License

MIT
