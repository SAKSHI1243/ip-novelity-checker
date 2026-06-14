# 🔍 IP Novelty Checker

A lightweight AI-powered tool that checks the novelty of your invention idea — built with React and Claude AI.

---

## 📌 What This Project Does

IP Novelty Checker takes a plain English description of your invention and instantly returns:

- A **novelty score (0–100)** telling you how original your idea is
- A **risk level** — High, Moderate, or Low novelty
- A list of **similar existing patents** with similarity scores
- A **Claude AI analysis** explaining which prior patents overlap and why
- **Suggestions** on how to differentiate your invention from existing IP

This tool is designed for inventors, students, and researchers who want a quick first-pass novelty check before investing in a full patent search.

---

## 🔄 How It Works

```
User enters invention description (text)
        │
        ▼
Claude AI searches for similar patents and prior art
        │
        ▼
Novelty score calculated (0–100) based on similarity
        │
        ▼
Top matching patents displayed as cards with similarity %
        │
        ▼
AI explanation of overlaps + suggestions to differentiate
```

**Scoring Breakdown:**
| Score | Risk Level | Meaning |
|-------|------------|---------|
| 70–100 | 🟢 High Novelty | Idea appears original — worth exploring further |
| 40–69 | 🟡 Moderate Novelty | Some similar patents exist — may need differentiation |
| 0–39 | 🔴 Low Novelty | Strong prior art exists — significant overlap found |

---

## ⚠️ API Key Required

> **The project works perfectly. The only requirement to run it is an Anthropic API key.**

### How to get your FREE API key (comes with $5 free credits):

1. Go to [https://console.anthropic.com](https://console.anthropic.com)
2. Sign up for a free account
3. Navigate to **API Keys → Create Key**
4. Copy your key (it starts with `sk-ant-...`)
5. Paste it into the app when prompted

That's it — the app will work immediately with your key.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React (single JSX file) |
| AI Model | Claude AI via Anthropic API |
| Styling | Inline CSS with CSS variables |
| Hosting | Claude.ai Artifact |

> **Note:** This is a simplified single-file React implementation. It uses Claude AI directly for patent analysis — no separate patent database, embedding model, or vector store required.

---

## 🚀 Running the Project

Open the artifact link directly in your browser. Paste your API key and start using it.

---

## 💡 Sample Ideas to Try

- *"A foldable smartphone screen that uses micro-hinge arrays to prevent cracking at the fold point"*
- *"A solar panel coating that self-cleans using hydrophobic nanoparticles activated by UV light"*
- *"A smart water bottle that tracks hydration using bioimpedance sensors and alerts via vibration"*

---

## 📄 License

This project is for personal and educational use.
