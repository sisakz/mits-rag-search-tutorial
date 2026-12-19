# Module 3: Build the Search Page

## Overview

You will put a simple page on top of your RAG system: one search field, one answer, and the passages behind it. Then you will replace the sample documents with your own.

## How do the parts connect?

```text
Browser  -- question -->  Express server  -->  vector database and model
         <-- answer, sources --
```

The browser never talks to the model directly. If it did, anyone opening the page could read your API key.

## What You'll Learn

- Offer the RAG system through one API endpoint
- Keep the API key on the server
- Show loading, error and "not found" states
- Show model output safely

## Why This Matters

The sources turn an AI answer into something the reader can check. The page makes that one click away.

## PRD Connection

Implements **6.4 Search page** and **7 Non-Functional Requirements**.

## Prerequisites

- Module 2 complete: `npm run check` passes
- Basic HTML, CSS and `fetch`

## Time Estimate

⏱️ **45 minutes**

## Module Structure

1. **Task 1**: Create the page
2. **Task 2**: Serve the page
3. **Task 3**: Add the API endpoint
4. **Task 4**: Connect the page
5. **Task 5**: Use your own documents
6. **Task 6**: Version control with Git

## Expected Result

At `http://localhost:3000` you ask a question in your own words. The answer appears with numbered citations, and each source opens to show the original passage.
