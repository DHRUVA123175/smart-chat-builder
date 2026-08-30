# Smart Chat Builder

Build a full-stack SaaS application called "SupportMind AI" — an AI-powered customer support chatbot builder that businesses can use to deploy custom support agents on their websites.

== CORE FEATURES ==

1. ONBOARDING FLOW

   - Multi-step signup: business name, industry, primary use case (support, sales, FAQ)

   - Upload knowledge base: paste text, upload PDF/URL, or connect a website URL for crawling

   - Chatbot name + avatar customization (color, tone: friendly/professional/concise)

2. CHATBOT BUILDER (main dashboard)

   - Visual flow editor with drag-and-drop nodes: "User says X → Bot replies Y"

   - Fallback node: "If AI unsure → escalate to human / send email"

   - System prompt editor: define bot personality, rules, what it can/can't say

   - Test panel: live chat preview on the right side of the screen

3. AI ENGINE

   - Use OpenAI GPT-4o via API

   - RAG pattern: user's uploaded docs are chunked and stored, retrieved on each query

   - Conversation memory: last 10 messages stored in session

   - Confidence scoring: if model is below 0.7 confidence, trigger fallback

4. DEPLOYMENT

   - Auto-generate embeddable <script> tag per chatbot

   - Copy-paste snippet with preview of how it looks on a webpage

   - Toggle chatbot live/offline from dashboard

5. ANALYTICS DASHBOARD

   - Total conversations, avg session length, top unanswered questions

   - Escalation rate (% sent to human)

   - Line chart: conversations per day (last 30 days)

6. PRICING / SUBSCRIPTION TIERS (UI only, no real payments needed)

   - Starter: 1 chatbot, 500 conversations/month — $29/mo

   - Pro: 5 chatbots, 5000 conversations — $79/mo

   - Agency: unlimited — $199/mo

   - Upgrade modal with feature comparison table

== TECH STACK ==

- Frontend: React + Tailwind CSS

- Backend: Python + FastAPI (REST layer) + LangGraph (agentic orchestration)

  • Each deployed chatbot = its own compiled LangGraph agent

  • StateGraph with nodes: retrieve → generate → confidence_check → respond (or fallback)

  • Conditional edge: if confidence < 0.7 → escalation node

  • Conversation memory = LangGraph MemorySaver (last 10 messages in checkpointer state)

  • RAG retrieval node uses text-embedding-3-small + Chroma/pgvector

  • Human-in-the-loop edge for escalation handoff

- Database: PostgreSQL (users, chatbots, conversations, knowledge chunks)

- Auth: Clerk or Supabase Auth

- AI: OpenAI API (GPT-4o + text-embedding-3-small for RAG)

- File storage: Supabase Storage or AWS S3 for PDF uploads

== UI/UX ==

- Dark sidebar nav: Dashboard, Chatbots, Analytics, Billing, Settings

- Clean SaaS aesthetic: white cards, subtle shadows, indigo/violet accent color

- Mobile responsive

- Empty state illustrations when no chatbot created yet

- Toast notifications for all save/delete/publish actions

== DO NOT BUILD ==

- Actual payment processing (show UI only)

- Real website crawler (mock it — accept URL, show "crawling..." then success)

- Multi-user teams (single user per account is fine for MVP)

Start with the landing page + auth + dashboard skeleton first, then build features one by one.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/fb8791da-7f6d-496f-895c-cddb0e2c7bd8).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
