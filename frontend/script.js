const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const convoBox = document.getElementById('convoBox');
const fileInput = document.getElementById('fileInput');
const uploadedFiles = document.getElementById('uploadedFiles');




chatForm.addEventListener('submit', async function(event){
    event.preventDefault();
    
    const message = userInput.value.trim();

    if(message=="") return;
    
    userInput.value = "";
    convoBox.scrollTop = convoBox.scrollHeight;
    convoBox.classList.add("active");

    const userMessage = document.createElement('div');
    userMessage.classList.add('user-message');
    userMessage.textContent = message;
    convoBox.appendChild(userMessage);

    let answerText;
    try {
        const response = await fetch('/api/ask', {
            method:'POST',
            headers:{
                'Content-Type':'application/json'
            },
            body: JSON.stringify({question: message})
        });

        const raw = await response.text();
        let data;
        try {
            data = JSON.parse(raw);
        } catch {
            throw new Error(`Server returned ${response.status} (not JSON).`);
        }
        console.log(data);

        answerText = data.answer || (data.error ? `Error: ${data.error}` : 'No answer returned.');
    } catch (error) {
        console.error('Ask failed:', error);
        answerText = `Error: ${error.message}`;
    }

    const aiMessage = document.createElement('div');
    aiMessage.classList.add('ai-message');
    aiMessage.innerHTML = DOMPurify.sanitize(
        marked.parse(answerText, {gfm: true})
    );
    convoBox.appendChild(aiMessage);

    convoBox.scrollTop = convoBox.scrollHeight;

    

    

});

fileInput.addEventListener('change', async function() {

    const files = fileInput.files;

    if (files.length === 0) return;

    const formData = new FormData();

    for (const file of files) {
        formData.append('files', file);
    }

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.error || data.message || 'Upload failed');
            return;
        }

        if (data.success) {
    uploadedFiles.innerHTML = '';

    data.files.forEach(filename => {
        const fileItem = document.createElement('div');
        fileItem.classList.add('uploaded-file');
        fileItem.textContent = `📄 ${filename}`;
        uploadedFiles.appendChild(fileItem);
    });
}

        console.log(data);

    } catch (error) {
        console.error('Upload failed:', error);
    }
});