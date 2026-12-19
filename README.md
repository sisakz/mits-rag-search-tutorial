# MITS RAG Search Mini Course

![MITS RAG Search Mini Course](./assets/images/course-cover-image.webp)

> Your documents in, cited answers out: build a working RAG prototype in about 3 hours.

**Powered by the [Marketable IT Skills (MITS)](https://github.com/marketable-it-skills) initiative**

---

## 📚 Overview

Harbor Lane Makerspace answers the same questions every day, although everything is written down in six documents. You will build a search page where visitors ask in their own words and get a short answer **based only on those documents**, together with the original passages. If the documents have no answer, the system says so.

Finally, you replace the sample documents with your own.

### Who This Course Is For

- Participants aged 18 or over who know basic JavaScript and Node.js
- Anyone who wants to understand RAG by building it, without AI background or frameworks

## 🎯 What You'll Learn

- ✅ Split documents into chunks and turn them into embeddings
- ✅ Search by meaning with a vector database
- ✅ Limit a language model to your own sources, and check its citations in code
- ✅ Test questions that must be answered, and questions that must be refused
- ✅ Swap the model without changing code

## 📋 Prerequisites

- Node.js 22 or newer, Git and a code editor
- One model option. You choose in Module 1 and can switch later:

| | A: Google Gemini (default) | B: Ollama |
| --- | --- | --- |
| Runs | In the cloud | On your computer |
| Needs | API key, age 18+ | About 7 GB of disk, 16 GB of memory recommended |
| Cost | Free tier with limits, or pay as you go (well under one dollar for the course) | Free |
| Your documents | Are sent to Google | Stay on your computer |

Optional **mixed use**: one provider writes the answers, another makes the embeddings, for example Claude with Gemini. Module 1 shows how.

## 📖 Modules

| Module | Title | Time | Result |
| --- | --- | --- | --- |
| [1](./module-1/overview.md) | Make Your Documents Searchable | 60-75 min | Search by meaning in the terminal |
| [2](./module-2/overview.md) | Answer Only from Your Sources | 45 min | Cited answers, or a refusal |
| [3](./module-3/overview.md) | Build the Search Page | 45 min | The finished prototype in the browser |

## 🚀 Getting Started

Read the [Module 1 overview](./module-1/overview.md), then follow the [workshop](./module-1/workshop.md). Each `solution/` folder holds the finished state of its module.

To see the final result first:

```bash
cd module-3/solution
npm install
cp .env.example .env
```

Add your API key to `.env` (or switch to the Ollama lines), then:

```bash
npm run ingest
npm start
```

## 🛠️ Technologies

- **[LanceDB](https://docs.lancedb.com)**: vector database in a local folder
- **[openai](https://github.com/openai/openai-node)**: client for any OpenAI-compatible model provider
- **[Express 5](https://expressjs.com)**: web server
- **[Gemini API](https://ai.google.dev/gemini-api/docs/openai)** or **[Ollama](https://docs.ollama.com/api/openai-compatibility)**: models

## 📝 License

This project is part of the Marketable IT Skills initiative.

## 💬 Support

For questions or problems, please open an issue in this repository.
