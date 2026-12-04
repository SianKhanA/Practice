# Practice Lab

A six-month ML and data science workspace with 182 daily sessions, 26 Python exercises, and a research guide. The first 14 sessions follow the original two-week learning plan. The first month uses small experiments to revisit existing ML projects. Later exercises cover NLP, LLMs, document retrieval, and evaluation.

The interface includes starter code, hints, expected outputs, and reference solutions. Run the Python code in your own notebook or terminal. Each exercise lists its dependencies. Most references use the Python standard library or scikit-learn, and the tokenizer and language model exercises also have optional live modes.

## Develop locally

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

The hosted Site saves daily progress, journals, and weekly exercise records to Cloudflare D1 under the signed-in ChatGPT user ID. Daily exercise progress is keyed by the chosen exercise so switching exercises does not overwrite the earlier journal. Preview sessions without an account save changes in browser storage. To test signed-in persistence in a local environment, use the starter’s development sign-in and apply the generated migrations to the local D1 binding.

The exercise catalog and research prompts are in `app/curriculum/`. The worker build is generated with `npm run build`.
