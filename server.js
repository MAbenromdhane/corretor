require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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

if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server listening at http://localhost:${port}`);
    });
}

module.exports = app;
