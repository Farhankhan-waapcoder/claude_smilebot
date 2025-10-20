// SaaS Chatbot Widget Loader
(function() {
  // Get the script tag that loaded this file
  const script = document.currentScript || document.querySelector('script[data-bot-token]');
  const botToken = script.getAttribute('data-bot-token');
  const apiUrl = script.getAttribute('data-api-url') || 'http://localhost:5000';

  if (!botToken) {
    console.error('SaaS Chatbot: Bot token is required. Add data-bot-token attribute to the script tag.');
    return;
  }

  // Create widget container
  const container = document.createElement('div');
  container.id = 'saas-chatbot-widget';
  document.body.appendChild(container);

  // Load React widget (this would be the compiled bundle in production)
  // For now, this is a placeholder that shows how to embed
  console.log('SaaS Chatbot Widget loaded with token:', botToken);

  // Simple chat widget implementation
  let isOpen = false;
  let sessionId = null;
  const messages = [];

  const styles = `
    #chatbot-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    }
    .chatbot-button {
      width: 64px;
      height: 64px;
      background: #9333ea;
      border: none;
      border-radius: 50%;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }
    .chatbot-button:hover {
      background: #7e22ce;
    }
    .chatbot-window {
      width: 384px;
      height: 600px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
      display: flex;
      flex-direction: column;
      border: 1px solid #e5e7eb;
    }
    .chatbot-header {
      background: #9333ea;
      color: white;
      padding: 16px;
      border-radius: 12px 12px 0 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .chatbot-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      background: #f9fafb;
    }
    .chatbot-input-area {
      padding: 16px;
      border-top: 1px solid #e5e7eb;
      display: flex;
      gap: 8px;
    }
    .chatbot-input {
      flex: 1;
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      outline: none;
    }
    .chatbot-send {
      padding: 8px 16px;
      background: #9333ea;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
    }
    .message {
      margin-bottom: 12px;
      display: flex;
    }
    .message-user {
      justify-content: flex-end;
    }
    .message-content {
      max-width: 80%;
      padding: 8px 12px;
      border-radius: 8px;
    }
    .message-user .message-content {
      background: #9333ea;
      color: white;
    }
    .message-bot .message-content {
      background: white;
      border: 1px solid #e5e7eb;
    }
  `;

  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);

  const chatbotHTML = `
    <div id="chatbot-container">
      <button class="chatbot-button" id="chatbot-toggle">
        <svg width="32" height="32" fill="white" viewBox="0 0 24 24">
          <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <div class="chatbot-window" id="chatbot-window" style="display: none;">
        <div class="chatbot-header">
          <div>
            <strong>Chat Support</strong>
          </div>
          <button id="chatbot-close" style="background: none; border: none; color: white; cursor: pointer;">✕</button>
        </div>
        <div class="chatbot-messages" id="chatbot-messages"></div>
        <div class="chatbot-input-area">
          <input type="text" class="chatbot-input" id="chatbot-input" placeholder="Type your message..." />
          <button class="chatbot-send" id="chatbot-send">Send</button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = chatbotHTML;

  // Event handlers
  document.getElementById('chatbot-toggle').addEventListener('click', () => {
    isOpen = !isOpen;
    document.getElementById('chatbot-window').style.display = isOpen ? 'flex' : 'none';
    document.getElementById('chatbot-toggle').style.display = isOpen ? 'none' : 'flex';

    if (isOpen && messages.length === 0) {
      addMessage('Hello! How can I help you today?', 'bot');
    }
  });

  document.getElementById('chatbot-close').addEventListener('click', () => {
    isOpen = false;
    document.getElementById('chatbot-window').style.display = 'none';
    document.getElementById('chatbot-toggle').style.display = 'flex';
  });

  document.getElementById('chatbot-send').addEventListener('click', sendMessage);
  document.getElementById('chatbot-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${sender}`;
    messageDiv.innerHTML = `<div class="message-content">${text}</div>`;
    document.getElementById('chatbot-messages').appendChild(messageDiv);
    document.getElementById('chatbot-messages').scrollTop = document.getElementById('chatbot-messages').scrollHeight;
  }

  async function sendMessage() {
    const input = document.getElementById('chatbot-input');
    const message = input.value.trim();
    if (!message) return;

    addMessage(message, 'user');
    input.value = '';

    try {
      const response = await fetch(`${apiUrl}/api/public/bot/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Bot-Token': botToken,
        },
        body: JSON.stringify({ message, sessionId }),
      });

      const data = await response.json();
      if (data.success) {
        addMessage(data.data.reply, 'bot');
        if (data.data.sessionId) sessionId = data.data.sessionId;
      } else {
        addMessage('Sorry, I encountered an error.', 'bot');
      }
    } catch (error) {
      console.error('Chat error:', error);
      addMessage('Sorry, I encountered an error.', 'bot');
    }
  }
})();
