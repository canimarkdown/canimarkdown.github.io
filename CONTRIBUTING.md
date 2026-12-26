# Adding an answer

If you do not want to edit files, [send a test result](https://github.com/canimarkdown/canimarkdown.github.io/issues/new?template=test-result.yml) instead.

Each app has one file in `data/apps`. Each line in `features` is one cell in the table:

```json
"bold": { "support": "other", "write": "*text*", "proof": "faq" }
```

| Field | What to put |
| --- | --- |
| `support` | `yes` if the Markdown in the table works, `no` if it does not, `other` if the app uses different text |
| `write` | What to type instead. Only with `other` |
| `proof` | The name of a link in `proofs` at the top of the file |
| `note` | One short sentence, only if people need it |

The feature names are in `data/features.json`.

## Proof

Use the app's own help page if it covers the feature. If it does not, test it:

1. Type or paste the example from the feature's page into the app and send it.
2. Take a screenshot that shows the result. Hide names and private messages.
3. Put the screenshot in your pull request, and use the pull request link as the proof.

Leave the feature out if you are not sure. The table then shows a question mark.

## Adding an app

Copy a file in `data/apps`, change it, and name it after the app, such as `signal.json`. `kind` is `chat`, `notes` or `code`. `checked` is the date you tested it.

One tested app is one pull request. It does not need to cover every feature.

## Before you open the pull request

```sh
npm test
```

It tells you which line is wrong if something is missing. If you only edited a file on GitHub, the same check runs on your pull request.
