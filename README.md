# 🍽️ Restaurant AI Recommender

An intelligent, AI-powered restaurant discovery and recommendation engine that delivers personalized dining suggestions based on user taste profiles, dietary constraints, budget, mood, and location.

---

## ✨ Features

- 🧠 **Personalized AI Matchmaking**: Context-aware restaurant recommendations tailored to cuisine preferences, ambiance, dietary restrictions, and budget.
- 📍 **Location-Based Discovery**: Explore top-rated restaurants, hidden gems, and trending spots nearby.
- ⭐ **Semantic & Sentiment Review Analysis**: Synthesizes customer reviews and ratings to highlight signatures, vibes, and must-try dishes.
- 💬 **Interactive Dining Assistant**: Conversational chat interface to ask questions like *"Where can I get authentic wood-fired pizza with outdoor seating?"*
- 📊 **Dynamic Filtering & Sorting**: Filter by dietary tags (vegan, gluten-free, halal, kosher), price tier, rating, and distance.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React / Next.js / TypeScript / Tailwind CSS
- **Backend / API**: Node.js / Python (FastAPI / Express)
- **AI / LLM Integration**: Google Gemini API for natural language queries & smart suggestions
- **Database / Cache**: PostgreSQL / Supabase / Redis for search indexing & user profiles

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.0.0 or higher) or [Python](https://www.python.org/) (v3.10+)
- Git installed on your system
- API Keys for AI & Maps services (e.g., Google Gemini API, Google Maps Platform)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<username>/restaurant-ai-recommender.git
   cd restaurant-ai-recommender
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or for python backend:
   pip install -r requirements.txt
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in your API credentials:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   NEXT_PUBLIC_MAPS_API_KEY=your_maps_api_key_here
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```text
restaurant-ai-recommender/
├── src/
│   ├── components/       # Reusable UI components (cards, filters, search bar)
│   ├── pages/            # Application routes & screens
│   ├── lib/              # API clients & recommendation logic
│   ├── styles/           # CSS & design tokens
│   └── types/            # TypeScript interfaces & data models
├── public/               # Static assets & icons
├── .gitignore            # Ignored files and directories
├── package.json          # Node project dependencies & scripts
└── README.md             # Project documentation
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
