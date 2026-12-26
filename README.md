# Can I Markdown

Clean up text from ChatGPT or Claude before you paste it into another app.

AI tools write bold as `**text**`. WhatsApp and Slack want `*text*`, so the extra stars stay in your message. Paste the message at [canimarkdown.github.io](https://canimarkdown.github.io), pick the app, and copy the fixed version.

The site also has a table of 22 Markdown features in 17 apps. Every answer links to its proof.

## Add an answer

A question mark in the table means nobody has tested that feature in that app. To add one, edit one line in one file in `data/apps`. [CONTRIBUTING.md](CONTRIBUTING.md) shows how.

## Run it

You need Node.js 22 or newer.

```sh
npm install
npm start
```

Then open http://localhost:4173.

## Where things are

| Path | What it is |
| --- | --- |
| `data/apps/` | One file for each app |
| `data/features.json` | The Markdown features in the table |
| `src/build.js` | Writes the site to `dist` |
| `src/fix-message.js` | Rewrites a message for one app |
| `src/find-features.js` | Finds the Markdown features in a text, using [marked](https://github.com/markedjs/marked) |

## AI help

I built this with Claude's help. Every answer in the table needs a link to the app's own docs or a screenshot, whoever adds it.

## Licence

The code and data use the [MIT licence](LICENSE). The Atkinson Hyperlegible fonts use the [SIL Open Font Licence](src/fonts/LICENSE).
