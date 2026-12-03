# PROJECT-Q
### A Document Q&A Based AI Platform

PROJECT-Q is a AI based Document Question and Answer platform. Currently running gpt-oss-20b from Groq API.

## Technology Stack

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- Multer
- pdf-parse

**AI TOOLS**
- ChatGPT

**AI**
- Groq API
- Model: `openai/gpt-oss-20b`

## How I Split the PDFs

The uploaded PDF documents are processed page by page. Text is extracted from each page and divided into smaller chunks before being passed to the AI model.

| Parameter | Value |
|---|---:|
| Chunk size | 1200 characters |
| Overlap | 200 characters |
| Processing method | Page by page |

### Why did I choose this approach?

- **Chunk size (1200):** Manageable and preserves enough context for answering questions.
- **Overlap (200):** Retains some context between consecutive chunks.
- **Page-by-page processing:** Keeps the original page number associated with every chunk, allowing the application to provide source references.

Each chunk stores:
- Extracted text
- Original PDF filename
- Original page number


## Installation and Setup

### Prerequisites

- Node.js
- npm
- Groq API key

### 1. Clone the repository

```bash
git clone https://github.com/aparatham/project_Q.git 
cd project_Q
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
PORT=your_port
```

Get an API key from [Groq Console](https://console.groq.com/).

### 4. Start the application

```bash
npm start
```

Open the application at:

```text
http://localhost:${PORT}
```

## Testing

The application was tested using the provided energy report PDF documents.

The following questions were used to evaluate document-based question answering:

1. What was the total energy consumption of the building in Q3 2026?
2. Which system used the most energy, and what was its share?
3. When was Chiller 2 serviced?
4. What is the capacity of the building's solar panels?
5. What was the total energy cost for Q4 2026?

Screenshots of the questions and their corresponding answers are included below.

### Question 1

<img width="914" height="516" alt="image" src="https://github.com/user-attachments/assets/689ed439-e8d6-4917-a511-db0aa4bf6579" />


### Question 2

<img width="920" height="321" alt="image" src="https://github.com/user-attachments/assets/678e8e1d-61d7-477f-a78b-379263006e8f" />


### Question 3

<img width="895" height="146" alt="image" src="https://github.com/user-attachments/assets/61c9746c-5d0e-4a5f-b979-710ed5448706" />


### Question 4

<img width="900" height="176" alt="image" src="https://github.com/user-attachments/assets/e3c90b6c-fba3-451d-a4c0-9b6cdd4fd3a9" />


### Question 5

<img width="949" height="255" alt="image" src="https://github.com/user-attachments/assets/9e566b85-1e67-4d0e-a45a-bfb7aede3fe7" />


## Deployment

The application is deployed using Render.

**Live:** https://project-q-5h0k.onrender.com
