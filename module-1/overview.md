# Module 1: Make Your Documents Searchable

## Overview

Harbor Lane Makerspace has six documents about prices, opening hours and machines. You will make them searchable **by meaning**, and query them from the terminal.

## What is RAG?

**Retrieval-Augmented Generation** means: first find the relevant passages in your own documents, then let a language model write an answer from them.

```text
Once:           documents -> chunks -> vectors -> vector database
Each question:  question  -> vector -> closest chunks -> language model -> answer
```

This module covers everything up to "closest chunks".

- A **chunk** is a short piece of a document, here one section.
- An **embedding** is a list of numbers (a vector) that represents the meaning of a text. Texts with similar meaning get similar vectors.
- A **vector database** stores these vectors and quickly finds the closest ones.

## What You'll Learn

- Configure a cloud or a local model
- Split documents into chunks
- Turn text into embeddings
- Store and search vectors with LanceDB

## Why This Matters

The language model will only see what the search finds. If the right passage is missing, no prompt can fix the answer.

## PRD Connection

Implements **5 Tech Stack**, **6.1 Ingestion** and **6.2 Retrieval**.

## Prerequisites

- Node.js 22 or newer, a code editor and Git
- Basic JavaScript: modules, `async`/`await`, arrays
- One of the two model options:

| | A: Google Gemini | B: Ollama |
| --- | --- | --- |
| Runs | In the cloud | On your computer |
| Setup | API key, a few minutes | About 7 GB to download |
| Cost | Free tier with request limits, or pay as you go | Free |
| Choose it if | You want to start quickly | Your documents must not leave your computer |

Not sure? Choose **A**. You can switch later without changing code.

## Time Estimate

⏱️ **60-75 minutes** (plus model downloads for option B)

## Module Structure

1. **Task 1**: Create the project
2. **Task 2**: Choose your model
3. **Task 3**: Split the documents into chunks
4. **Task 4**: Turn text into vectors
5. **Task 5**: Build and search the index
6. **Task 6**: Version control with Git

## Expected Result

`npm run search` lists the four passages closest to your question, even if you use different words than the document.
