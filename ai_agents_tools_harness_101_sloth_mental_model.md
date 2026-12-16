# AI Agents, Tools & Harness 101 — The Lifetime Mental Model

> **Core Takeaway:** An **AI Agent** is the complete car driving itself; **Tools** are the wheels touching the road; the **Agent Harness** is the chassis, brakes, steering, and wiring keeping the engine from crashing.

---

## 1. What is an AI Agent? (The 4 Pillars)

An **AI Agent** is a software system that uses an AI model (like Gemini) as its reasoning engine to **perceive a goal, make a plan, use tools, and take actions** until the job is done.

* **Standard Chatbot (Brain in a jar):** You ask, *"Book me a flight to Delhi."* It says, *"Here are websites where you can book flights."* It only talks.
* **AI Agent (Brain with hands and eyes):** You say, *"Book me a flight to Delhi under ₹5,000."* It checks APIs, compares prices, prepares the booking, and asks for your final confirmation. It **does things**.

### The 4 Core Building Blocks of Every Agent
1. **The Brain (LLM):** The reasoning engine (e.g., Gemini, GPT, Claude) that reads context and decides what needs to happen next.
2. **Tools (The Hands):** Normal functions/APIs you write in code (e.g., Gmail API, Postgres queries, web search) that touch the real world.
3. **Memory (The Context):**
   * *Short-term:* Remembering what happened two steps ago in the current task.
   * *Long-term:* Remembering user preferences, past history, and database state across sessions.
4. **The Loop (Observe → Think → Act):** Instead of answering once and stopping, an agent runs in a cycle: **Observe the environment → Reason & decide → Stage/Execute action → Update state**.

| Feature | Basic AI / Chatbot | AI Agent |
| :--- | :--- | :--- |
| **Trigger** | Waits for every single prompt | Wakes up on events/goals and figures out the steps |
| **Action** | Generates text, code, or images | Calls APIs, updates databases, drafts/sends payloads |
| **Workflow** | Single turn (`Input` $\rightarrow$ `Output`) | Multi-step loop (`Observe` $\rightarrow$ `Think` $\rightarrow$ `Act`) |

---

## 2. The Real-Life Mental Movie: How Sloth Works (9:00 AM)

Picture **Sloth** as a real-life Executive Assistant sitting at your desk. You hand Sloth the keys to your inbox and set **one strict rule**:
> *"Read everything that comes in, prepare the paperwork, put it on my desk, and NEVER hit send until I sign off."*

While you are asleep or at the gym, **4 emails arrive** in your inbox:
1. A cafe owner (Prathmesh) asks: *"Can we hop on a call tomorrow at 4 PM to discuss the website?"*
2. An AWS billing receipt for ₹450.
3. A random LinkedIn newsletter.
4. A client says: *"Please send over the updated NDA by Friday."*

### Without an Agent
You open Gmail at 9:00 AM, read all 4 from scratch, think about what to do, type out replies, and manually archive the junk. That takes 30 minutes.

### With Sloth (Approve-First AI Agent)
Before you even open your laptop, Sloth runs its background loop:

1. **Sloth walks to the mailroom (`Gmail Sync`):** Picks up the 4 new envelopes and files them in a cabinet (`PostgreSQL Email table`).
2. **Sloth reads and prepares each one (`BullMQ Worker + Gemini`):**
   * **Envelope 1 (Cafe owner):** *"Hot lead asking a question. Bucket = `REQUIRES_REPLY`."* Sloth drafts a reply in your tone: *"Hey Prathmesh, tomorrow at 4 PM works great..."*
   * **Envelope 2 (AWS receipt):** *"Just a receipt. Bucket = `FYI`."* Sloth stamps `ARCHIVE` on it.
   * **Envelope 3 (Newsletter):** *"Junk. Bucket = `NOISE`."* Sloth puts it in the bulk-shredder pile (`ARCHIVE`).
   * **Envelope 4 (Client NDA):** *"No reply needed right now, just a deadline. Bucket = `ACTION_TASK`."* Sloth writes a sticky note: *"Send updated NDA — Due Friday."*
3. **Sloth puts 4 clean folders on your desk (`The Triage Feed`):**
   You open Sloth at 9:05 AM. You don't read 4 messy emails—you see 4 neat cards with Sloth's prepared actions already attached:
   * Click **Archive All** on noise $\rightarrow$ Sloth runs to Gmail and archives them.
   * Click **Add Task** on the NDA $\rightarrow$ Sloth pins the sticky note to your Tasks board.
   * Open the drawer on the cafe owner's email, tweak one word, and click **Approve & Send** $\rightarrow$ Sloth sends it in the exact same Gmail thread (`threadId`, `In-Reply-To`, `References`).

---

## 3. Why Sloth Is Different From a "Normal App" or "Chatbot"

| What you might confuse it with | How it works | How Sloth actually works |
| :--- | :--- | :--- |
| **Normal Code (`If/Else` rules)** | *"If sender contains `@aws.com`, move to folder."* Breaks the second a human writes something unexpected. | **Reads meaning:** Understands that *"Can we talk tomorrow?"* needs a reply while *"Here is your receipt"* does not—even for a brand-new sender. |
| **ChatGPT / Chatbot** | Sits idle until you copy-paste an email into a chat box and ask, *"Write a reply to this."* | **Wakes up on its own:** Runs in the background via BullMQ/Redis without prompting, decides the action, and pre-builds the result. |
| **Fully Autonomous Agent (Scary)** | Reads the email and **immediately sends** the reply without asking you. One hallucination costs you a client. | **Approve-First Agent (HITL):** Does all the reading, thinking, and drafting autonomously, then **stops at the 1-yard line** for your 1-click approval. |

---

## 4. Do We Have to Give the Agent Tools?

**Yes — 100%.** An LLM (like Gemini) is **only a text-in, text-out brain**. By itself, it has zero access to Gmail, Postgres, or the internet.

1. **You write the "hands":** Normal TypeScript functions that call the Gmail API or write to Prisma.
2. **You give those capabilities to the LLM:** Either via function/tool definitions or structured JSON action schemas.
3. **The LLM decides** *which* action fits and *what* payload to prepare, and **your code executes it**.

---

## 5. What is an Agent Harness? (Agents vs. Harness)

An **Agent Harness** is the surrounding runtime software—the plumbing, guardrails, queues, state management, and safety gates—that wraps around an LLM brain and its tools so the agent works reliably in production.

> **Mental Equation:** `AI Agent = Brain (LLM) + Tools (Hands) + Harness (The System Around Them)`

### Agents vs. Harness (In Short)
* **AI Agent:** The **entire working system** (Brain + Tools + Harness) that achieves a goal for the user (*Sloth as a product*).
* **Agent Harness:** Just the **engineering wrapper/plumbing** you write around the LLM so it doesn't fail, hallucinate, or go rogue (*your BullMQ workers, Postgres state, Zod schemas, and Approval Drawer*).

### How Everything Maps Inside Your Sloth Codebase

| Layer | Role | Concrete Implementation in Sloth |
| :--- | :--- | :--- |
| **The Brain** | Reasoning & classification | Gemini (`gemini-3.5-flash-lite`) reading threads and outputting structured decisions |
| **The Tools** | Touching the outside world | Gmail API (`messages.send`, `messages.modify`) & Prisma DB writes (`task.create`) |
| **The Harness** | Reliability, state & control | • **Orchestration:** BullMQ + Redis workers, job retries, concurrency control<br>• **State & Memory:** Postgres (`Email`, `EmailAnalysis`, history watermarks)<br>• **Guardrails:** Zod validation enforcing strict buckets (`REQUIRES_REPLY`, `ACTION_TASK`, `FYI`, `NOISE`)<br>• **Human Gate:** Holding staged actions in the Triage Feed until 1-click approval<br>• **Recovery:** Catching `TOKEN_EXPIRED` and surfacing the reconnect banner |

---

## 6. The One-Line Formula to Remember Forever

Whenever you build any AI project or brainstorm a new product idea, picture this 3-box pipe:

$$\text{Trigger (Event)} \longrightarrow \text{LLM Brain (Decides \& Prepares)} \longrightarrow \text{Code Hands (Executes API)}$$

* In a **chatbot**, there are no **Code Hands**—it just prints text to the screen.
* In **Sloth**, the **Trigger** is a new Gmail message, the **LLM Brain** outputs structured JSON (`bucket`, `summary`, `reasoning`, `draft`), the **Harness** validates and stages it safely in Postgres, and the **Code Hands** call the Gmail API the moment you click approve.