
const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const convoBox = document.getElementById('convoBox');
const fileInput = document.getElementById('fileInput');
const uploadedFiles = document.getElementById('uploadedFiles');
const newChatBtn = document.getElementById('newChatBtn');
const chatHistory = document.getElementById('chatHistory');

let currentChatId = null;



async function loadChatHistory() {
    try {
        const response = await fetch('/api/chats');
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error('Could not load chat history');
        }

        chatHistory.innerHTML = '';

        data.chats.forEach(chat => {
            const chatItem = document.createElement('button');

            chatItem.classList.add('chat-history-item');
            chatItem.textContent = chat.title;

            if (chat.id === currentChatId) {
                chatItem.classList.add('selected');
            }

            chatItem.addEventListener('click', () => {
                loadChat(chat.id);
            });

            chatHistory.appendChild(chatItem);
        });

    } catch (error) {
        console.error('Chat history error:', error);
    }
}



async function loadChat(chatId) {
    try {
        const response = await fetch(`/api/chats/${chatId}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Could not load chat');
        }

        const chat = data.chat;

        currentChatId = chat.id;

        // Clear
        convoBox.innerHTML = '';
        uploadedFiles.innerHTML = '';
        userInput.value = '';
        fileInput.value = '';


        chat.messages.forEach(message => {
            const messageElement = document.createElement('div');

            if (message.role === 'user') {
                messageElement.classList.add('user-message');
                messageElement.textContent = message.content;
            } else {
                messageElement.classList.add('ai-message');
                messageElement.innerHTML = DOMPurify.sanitize(
                    marked.parse(message.content, { gfm: true })
                );
            }

            convoBox.appendChild(messageElement);
        });


        chat.files.forEach(filename => {
            const fileItem = document.createElement('div');

            fileItem.classList.add('uploaded-file');
            fileItem.textContent = `📄 ${filename}`;

            uploadedFiles.appendChild(fileItem);
        });

        convoBox.classList.toggle(
            'active',
            chat.messages.length > 0
        );

        convoBox.scrollTop = convoBox.scrollHeight;

        await loadChatHistory();

    } catch (error) {
        console.error('Could not open chat:', error);
        alert(error.message);
    }
}


// ASK
chatForm.addEventListener('submit', async function(event) {
    event.preventDefault();

    const message = userInput.value.trim();

    if (message === "") return;

    if (!currentChatId) {
        alert("Please create a new chat first.");
        return;
    }

    userInput.value = "";
    convoBox.classList.add("active");

    const userMessage = document.createElement('div');
    userMessage.classList.add('user-message');
    userMessage.textContent = message;
    convoBox.appendChild(userMessage);

    convoBox.scrollTop = convoBox.scrollHeight;

    let answerText;

    try {
        const response = await fetch('/api/ask', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chatId: currentChatId,
                question: message
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Question request failed.");
        }

        answerText = data.answer || "No answer returned.";

    } catch (error) {
        console.error('Ask failed:', error);
        answerText = `Error: ${error.message}`;
    }

    const aiMessage = document.createElement('div');
    aiMessage.classList.add('ai-message');

    aiMessage.innerHTML = DOMPurify.sanitize(
        marked.parse(answerText, { gfm: true })
    );

    convoBox.appendChild(aiMessage);
    convoBox.scrollTop = convoBox.scrollHeight;


    await loadChatHistory();
});


// UPLOAD PDF
fileInput.addEventListener('change', async function() {

    const files = fileInput.files;

    if (files.length === 0) return;

    if (!currentChatId) {
        alert("Please create a new chat first.");
        fileInput.value = '';
        return;
    }

    const formData = new FormData();

    formData.append('chatId', currentChatId);

    for (const file of files) {
        formData.append('files', file);
    }

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || data.message || 'Upload failed');
        }

        uploadedFiles.innerHTML = '';

        data.files.forEach(filename => {
            const fileItem = document.createElement('div');

            fileItem.classList.add('uploaded-file');
            fileItem.textContent = `📄 ${filename}`;

            uploadedFiles.appendChild(fileItem);
        });

        console.log("Upload successful:", data);

        // Refresh sidebar
        await loadChatHistory();

    } catch (error) {
        console.error('Upload failed:', error);
        alert(error.message);
    }

    fileInput.value = '';
});


// NEW CHAT
newChatBtn.addEventListener('click', async function() {

    try {
        const response = await fetch('/api/chats', {
            method: 'POST'
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Could not create chat.");
        }

        currentChatId = data.chat.id;

        // Reset
        convoBox.innerHTML = '';
        uploadedFiles.innerHTML = '';
        userInput.value = '';
        fileInput.value = '';

        convoBox.classList.remove('active');

 
        await loadChatHistory();

        console.log("New chat created:", currentChatId);

    } catch (error) {
        console.error('New chat failed:', error);
        alert(error.message);
    }
});



loadChatHistory();
