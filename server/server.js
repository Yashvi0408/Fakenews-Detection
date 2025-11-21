const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// 1. CHANGE PORT TO 3000 (Safer on Windows)
const PORT = 3000;

// 2. MEMORY STORAGE
const localHistory = [];

// 3. API KEY (Replace with yours if .env fails)
const GEMINI_KEY = process.env.GEMINI_API_KEY || "AIzaSyAcDYRZS1AEK_DRumUCNYnw2KtGIZyrKpg";
const genAI = new GoogleGenerativeAI(GEMINI_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

app.post('/api/analyze', async(req, res) => {
    console.log("Received request:", req.body.text); // Debug log
    const { text } = req.body;

    try {
        const prompt = `Analyze this news text: "${text}". Determine if it is likely Real or Fake. Return valid JSON strictly in this format: { "isFake": boolean, "confidence": number_0_to_100, "reason": "short explanation" }`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textResponse = response.text();
        const jsonStr = textResponse.replace(/```json|```/g, '').trim();
        const analysis = JSON.parse(jsonStr);

        localHistory.unshift({...analysis, text: text.substring(0, 100), date: new Date() });
        res.json(analysis);
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ error: "Analysis Failed" });
    }
});

app.get('/api/history', (req, res) => res.json(localHistory));

// 4. FORCE SERVER TO STAY OPEN
app.listen(PORT, () => {
    console.log(`🚀 SERVER IS RUNNING ON PORT ${PORT}`);
    console.log("Minimise this window, DO NOT CLOSE IT.");
});

// 5. PREVENT CRASHES
setInterval(() => {}, 1000); // Keep process alive hack