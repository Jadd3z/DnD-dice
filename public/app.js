import {micromark} from 'https://esm.sh/micromark@3?bundle';

let userId = localStorage.getItem('dnd_userid');
if (!userId) {
    userId = `adventurer-${crypto.randomUUID()}`;
    localStorage.setItem('dnd_userid', userId);
}

const sendBtn = document.getElementById('sendBtn');
const userInput = document.getElementById('userInput');
const messagesDiv = document.getElementById('messages');

sendBtn.addEventListener('click', async () => {
    const prompt = userInput.value;
    if (!prompt) return;


    messagesDiv.innerHTML += `<div class="user-msg"><b>You:</b> ${prompt}</div>`;
    userInput.value = '';


    messagesDiv.scrollTop = messagesDiv.scrollHeight;

    try {

        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({prompt: prompt, userId: userId})
        });

        const data = await response.json();


        const htmlMessage = micromark(data.message || "The ancient texts are silent...");


        let toolsHtml = '';
        if (data.toolsUsed && data.toolsUsed.length > 0) {
            toolsHtml = data.toolsUsed.map(tool => `<span class="tool-tag"> ${tool}</span>`).join('');
        }

        messagesDiv.innerHTML += `
            <div class="ai-msg">
                <div style="margin-bottom: 8px;">${toolsHtml}</div>
                <div>${htmlMessage}</div>
            </div>
        `;


        messagesDiv.scrollTop = messagesDiv.scrollHeight;

    } catch (error) {
        messagesDiv.innerHTML += `<div class="ai-msg"><i>A magical interference disrupted the connection...</i></div>`;
    }
});

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendBtn.click();
});