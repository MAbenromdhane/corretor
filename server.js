require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const port = process.env.PORT || 3000;

// Allow requests from the Vercel frontend (and localhost for dev)
const allowedOrigins = [
    process.env.FRONTEND_URL || '*',
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps, curl, Postman)
        if (!origin) return callback(null, true);
        // Allow all origins — tighten this after you know your Vercel URL
        return callback(null, true);
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Health check endpoint
app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'Text Corrector API is running.' });
});

app.post('/api/correct', async (req, res) => {
    try {
        const { text, language } = req.body;

        if (!text || !language) {
            return res.status(400).json({ error: 'Text and language are required.' });
        }

        const prompt = `Fix grammatical, spelling, and punctuation errors in the following ${language} text. Do not rewrite the text unnecessarily. Preserve the exact original meaning, tone, and structure. Provide ONLY the corrected text without any extra explanation, conversational text, or markdown formatting.\n\nText:\n${text}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const correctedText = response.text.trim();
        res.json({ correctedText });

    } catch (error) {
        console.error('Error in /api/correct:', error);
        res.status(500).json({ error: 'An error occurred during text correction.' });
    }
});

// Start the server — Render requires the app to listen on process.env.PORT
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});

module.exports = app;
