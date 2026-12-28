# Resume Analyzer
Needs Node.js 18 or newer.

    npm install
    cp .env.example .env   # add ANTHROPIC_API_KEY for real AI analysis
    npm run dev            # open http://localhost:5173

Production: `npm run build && npm start`, then open http://localhost:3001

Without a key the app runs in a labelled demo mode (keyword check only).
Scoring weights: technical 30, experience 25, keywords 20, education 10, ATS 10, soft skills 5.
PDF export supports Latin text only. Add rate limiting and authentication before hosting publicly.
