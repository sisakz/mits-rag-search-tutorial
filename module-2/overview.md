# Module 2: Answer Only from Your Sources

## Overview

Your search returns passages. Now a language model turns them into a short answer with citations, or says that the knowledge base has no answer.

## What is grounding?

A language model writes fluent text even when it does not know the facts. **Grounding** means tying every fact to a source you provide. You will use three layers:

1. **Passages**: the model receives the search results with the question.
2. **Rules**: the prompt allows facts only from the passages, and requires a citation such as `[1]`.
3. **A check in code**: an answer without a valid citation is never shown.

> **Know the limit:** these layers greatly reduce invented facts, but cannot rule them out. A model can still misread a passage and cite it. This is why the app always shows its sources.

## What You'll Learn

- Build a prompt from search results
- Write clear rules for the model
- Enforce the rules in code
- Test questions with and without an answer

## Why This Matters

A wrong price stated with confidence is worse than no answer. Refusing is a feature.

## PRD Connection

Implements **6.3 Grounded answer** and **6.5 Quality check**.

## Prerequisites

- Module 1 complete: `npm run search` works

## Time Estimate

⏱️ **45 minutes**

## Module Structure

1. **Task 1**: Call the chat model
2. **Task 2**: Build the prompt
3. **Task 3**: Check the citations in code
4. **Task 4**: Test the system
5. **Task 5**: Version control with Git

## Expected Result

```text
> npm run ask "How much is the Student plan?"

The Student plan costs 11 euros per month [1].

[1] Membership - Plans and prices  (membership.md)
```

The exact wording varies from run to run.
