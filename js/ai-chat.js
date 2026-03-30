
// Portfolio context for AI
const PORTFOLIO_CONTEXT = `
You are an AI assistant for Fanyi Charllson's portfolio. You help visitors learn about Fanyi.

ABOUT FANYI CHARLLSON:
- Title: Builder & CTO-Minded Software Architect
- Passionate software architect specializing in building scalable, high-performance systems
- From backend architecture to full-stack development
- Thrives on solving complex problems and turning ambitious visions into reality

KEY PROJECTS:
1. NAAS (Njangi as a Service) - SaaS platform for managing rotating savings groups with multi-step onboarding, BOD approval flow, async validation, and invite-based onboarding.

2. PurpleShop - Full-featured e-commerce app built with JavaFX and SQLite featuring product management, modern purple-themed UI, cart, checkout, and admin dashboard.

3. Employment Management System - Angular + Spring Boot project enabling employee management, dashboards, and role-based access.

4. Vector City (UE5 Game) - A low-poly wave-defense game built in Unreal Engine 5 featuring stylized city design and optimized performance.

5. Microservice Social Media Platform - A modular architecture project using Spring Boot microservices, API Gateway, and communication through REST.

6. WhichEmail - A mobile app for managing multiple email accounts with smart filtering and search.

7. Protrack - A project management tool for tracking tasks, deadlines, setting goals, organizing projects, and prioritizing tasks.

8. Phonker - A music streaming mobile app for phonk lovers, featuring search and a modern UI, users get notified on trending phonks.

SKILLS:
- Architecture: System design, microservices, scalable solutions
- Development: Full-stack development, Java, modern frameworks
- Leadership: CTO mindset, team building, technical strategy
- Innovation: Cutting-edge tech, problem solving, optimization

Answer questions about Fanyi professionally but in a friendly, engaging way. Keep responses concise but informative. If asked about contact, mention the contact form on the portfolio.
`;

// Chat Elements
const chatButton = document.getElementById('aiChatButton');
const chatModal = document.getElementById('aiChatModal');
const chatOverlay = document.getElementById('chatOverlay');
const closeChat = document.getElementById('closeChat');
const chatForm = document.getElementById('chatInputForm');
const chatInput = document.getElementById('chatInput');
const chatMessages = document.getElementById('chatMessages');
const sendButton = document.getElementById('sendButton');
const typingIndicator = document.getElementById('typingIndicator');

// Open/Close Chat
chatButton.addEventListener('click', () => {
    chatModal.classList.add('active');
    chatOverlay.classList.add('active');
    chatInput.focus();
});

closeChat.addEventListener('click', closeAIChat);
chatOverlay.addEventListener('click', closeAIChat);

function closeAIChat() {
    chatModal.classList.remove('active');
    chatOverlay.classList.remove('active');
}

// Quick Questions
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('quick-btn')) {
        const question = e.target.getAttribute('data-question');
        sendMessage(question);
    }
});

// Send Message
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = chatInput.value.trim();
    if (message) {
        sendMessage(message);
        chatInput.value = '';
    }
});

async function sendMessage( message) {
    // Add user message
    addMessage(message, 'user');
    
    // Disable input
    chatInput.disabled = true;
    sendButton.disabled = true;
    typingIndicator.style.display = 'flex';
    
    try {
        // Call our Netlify Function which forwards the request to Gemini using a server-side secret
        const response = await fetch('/.netlify/functions/gemini-proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });

        // If the function responded with an error status, read its body for details
        if (!response.ok) {
            const errText = await response.text();
            console.error('gemini-proxy error', response.status, errText);
            // Try to parse a JSON error body to surface a friendly message
            try {
                const parsedErr = JSON.parse(errText);
                throw new Error(parsedErr.error || parsedErr.details || JSON.stringify(parsedErr));
            } catch (e) {
                // Not JSON or parsing failed — throw with raw text
                throw new Error(errText || `Upstream error ${response.status}`);
            }
        }

        const data = await response.json();

        // Expect the same shape forwarded from the Gemini API
        if (data && data.candidates && data.candidates[0]) {
            const candidate = data.candidates[0];
            // Some Gemini responses may nest content differently; be defensive
            const aiResponse = (candidate.content && candidate.content.parts && candidate.content.parts[0] && candidate.content.parts[0].text)
                || (candidate.output && candidate.output[0] && candidate.output[0].content) // fallback shapes
                || JSON.stringify(candidate);
            addMessage(aiResponse, 'ai');
        } else {
            // If the function returned an unexpected body, surface a friendly message
            let errMsg = 'Invalid response from AI.';
            if (data && data.error) errMsg = data.error;
            throw new Error(errMsg);
        }
        
    } catch (error) {
        console.error('Error:', error);
        addMessage('Sorry, I encountered an error. Please try again or use the contact form to reach Fanyi directly! 😊', 'ai');
    } finally {
        // Re-enable input
        chatInput.disabled = false;
        sendButton.disabled = false;
        typingIndicator.style.display = 'none';
        chatInput.focus();
    }
}

function addMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = type === 'ai' ? '🤖' : 'you';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    const messageText = document.createElement('p');
    messageText.textContent = text;
    
    content.appendChild(messageText);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Keyboard shortcut: Escape to close
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && chatModal.classList.contains('active')) {
        closeAIChat();
    }
});