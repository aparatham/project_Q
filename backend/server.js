
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { parsePDF } from './parser.js';
import { randomUUID } from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config();

const conversations = new Map();
const app = express();

app.use((req, res, next) => {
    console.log("Incoming request:", req.method, req.url);
    next();
});

app.get('/api/health', (req, res) => {
    res.json({ status: "Backend is alive!" });
});

app.use(cors({
    origin: [
        'http://127.0.0.1:3000',
        'http://localhost:3000',
        'http://127.0.0.1:4123',
        'http://localhost:4123'
    ]
}));

app.use(express.json());

app.use(express.static(path.join(__dirname, '..', 'frontend')));

const PORT = process.env.PORT || 3000;

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        files: 3,
        fileSize: 10 * 1024 * 1024
    }
});

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});


// CREATE NEW CHAT
app.post('/api/chats', (req, res) => {
    const id = randomUUID();

    const conversation = {
        id,
        title: "New Chat",
        messages: [],
        documentChunks: [],
        files: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
    };

    conversations.set(id, conversation);

    res.json({
        success: true,
        chat: conversation
    });
});


//CHAT HISTORY
app.get('/api/chats', (req, res) => {
    const chats = Array.from(conversations.values())
        .map(chat => ({
            id: chat.id,
            title: chat.title,
            createdAt: chat.createdAt,
            updatedAt: chat.updatedAt
        }))
        .sort((a, b) => b.updatedAt - a.updatedAt);

    res.json({
        success: true,
        chats
    });
});


app.get('/api/chats/:id', (req, res) => {
    const conversation = conversations.get(req.params.id);

    if (!conversation) {
        return res.status(404).json({
            success: false,
            error: "Chat not found."
        });
    }

    res.json({
        success: true,
        chat: {
            id: conversation.id,
            title: conversation.title,
            messages: conversation.messages,
            files: conversation.files,
            createdAt: conversation.createdAt,
            updatedAt: conversation.updatedAt
        }
    });
});


// ASK QUESTION
app.post('/api/ask', async (req, res) => {

    const { chatId, question } = req.body;

    if (!chatId || !question || typeof question !== 'string') {
        return res.status(400).json({
            success: false,
            error: "Missing chatId or question."
        });
    }

    const conversation = conversations.get(chatId);

    if (!conversation) {
        return res.status(404).json({
            success: false,
            error: "Chat not found."
        });
    }

    const documentChunks = conversation.documentChunks;

    if (documentChunks.length === 0) {
        return res.json({
            success: false,
            answer: "Please upload a PDF before asking questions."
        });
    }

    const context = documentChunks.map(chunk => {
        return `
Filename: ${chunk.filename}
Page: ${chunk.pagenum}
Content:
${chunk.text}
`;
    }).join('\n\n');

    try {
        const completion = await groq.chat.completions.create({
            model: 'openai/gpt-oss-20b',
            messages: [
                {
                    role: 'system',
                    content: `
You are a document question-answering assistant.

Use ONLY the information provided in the uploaded documents.

RULES:
1. Never invent facts, values, or assumptions.
2. You may perform mathematical calculations using values found in the documents.
3. Show the calculation steps for computed answers.
4. Preserve units and convert units when necessary.
5. Cite the filename and page number for every source value.
6. If required information is missing, clearly state that the documents
   do not contain enough information to answer.
7. Never use outside knowledge to fill missing values.
8. Distinguish between directly stated values and calculated values.
`
                },
                {
                    role: 'user',
                    content: `
DOCUMENT CONTEXT:
${context}

QUESTION:
${question}
`
                }
            ]
        });

        const answer = completion.choices[0].message.content;

        conversation.messages.push(
            { role: 'user', content: question },
            { role: 'assistant', content: answer }
        );

        if (conversation.title === "New Chat") {
            conversation.title = question.slice(0, 40);
        }

        conversation.updatedAt = Date.now();

        res.json({
            success: true,
            answer
        });

    } catch (error) {
        console.error('Groq error:', error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});


// UPLOAD PDF
app.post('/api/upload', upload.array('files', 3), async (req, res) => {

    if (!req.files || req.files.length === 0) {
        return res.status(400).json({
            success: false,
            message: "No PDF files uploaded"
        });
    }

    const chatId = req.body.chatId;
    const conversation = conversations.get(chatId);

    if (!conversation) {
        return res.status(404).json({
            success: false,
            error: "Chat not found."
        });
    }

    try {
        const allChunks = [];

        for (const file of req.files) {

            if (path.extname(file.originalname).toLowerCase() !== '.pdf') {
                return res.status(400).json({
                    success: false,
                    error: `${file.originalname} is not a PDF file.`
                });
            }

            const chunks = await parsePDF(
                file.buffer,
                file.originalname
            );

            allChunks.push(...chunks);
        }

        conversation.documentChunks.push(...allChunks);

        conversation.files.push(
            ...req.files.map(file => file.originalname)
        );

        conversation.updatedAt = Date.now();

        console.log(
            `Stored ${allChunks.length} chunks in chat ${chatId}`
        );

        res.json({
            success: true,
            message: "PDFs processed",
            totalChunks: allChunks.length,
            files: req.files.map(file => file.originalname)
        });

    } catch (error) {
        console.error('Upload/parse error:', error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// UNKNOWN
app.use('/api', (req, res) => {
    res.status(404).json({
        success: false,
        error: `No such route: ${req.method} ${req.originalUrl}`
    });
});


// ERROR HANDLER
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);

    res.status(err.status || 500).json({
        success: false,
        error: err.message
    });
});


// START
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Open: http://127.0.0.1:${PORT}`);
    console.log(`Health: http://127.0.0.1:${PORT}/api/health`);
});
