# Practice Lab

A six-month ML and data science workspace with 26 weekly Python exercises, a progress journal, and a parallel research guide. The first month uses small experiments to revisit existing ML projects. Later exercises cover NLP, LLMs, document retrieval, and evaluation.

The interface includes starter code, hints, expected outputs, and reference solutions. Run the Python code in your own notebook or terminal. Each exercise lists its dependencies. Most references use the Python standard library or scikit-learn, and the tokenizer and language model exercises also have optional live modes.

## Develop locally

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

The hosted Site saves week records to Cloudflare D1 under the signed-in ChatGPT user ID. Preview sessions without an account save changes in browser storage. To test signed-in persistence in a local environment, use the starter’s development sign-in and apply the generated migration to the local D1 binding.

The exercise catalog and research prompts are in `app/curriculum/`. The worker build is generated with `npm run build`.
