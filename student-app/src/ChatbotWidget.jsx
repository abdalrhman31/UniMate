import React, { useState, useEffect } from 'react';

export default function ChatbotWidget({ contextData, userToken }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: `Hello ${contextData?.studentName || 'Student'}! 👋 I am your UniMate AI assistant. I have direct access to your courses, instructors, buildings, and campus news. How can I help you today?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // استقبال طلبات التلخيص التلقائية عند الضغط على زر "Ask AI to Summarize" من تبويب الإيميل
  useEffect(() => {
    const handleAskAiEvent = (event) => {
      setIsOpen(true);
      const query = event.detail;
      handleSendMessage(query);
    };

    window.addEventListener('unimate:ask-ai', handleAskAiEvent);
    return () => window.removeEventListener('unimate:ask-ai', handleAskAiEvent);
  }, [contextData]);

  const handleSendMessage = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    // إضافة رسالة المستخدم إلى الواجهة ومسح خانة الإدخال
    const userMsg = { sender: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');

    setIsLoading(true);

    try {

let marketplaceItems = null;

if (userToken) {
  try {
    const marketplaceResponse = await fetch(
      'http://localhost:5000/api/marketplace',
      {
        headers: {
          Authorization: `Bearer ${userToken}`
        }
      }
    );

    if (marketplaceResponse.ok) {
      const marketplaceData = await marketplaceResponse.json();

      marketplaceItems = (marketplaceData.listings || [])
        .filter(item => item.status === 'Available')
        .slice(0, 50)
        .map(item => ({
          title: item.title,
          description: item.description,
          category: item.category,
          listing_type: item.listing_type,
          price: item.price,
          item_condition: item.item_condition,
          status: item.status
        }));
    }
  } catch (error) {
    console.error('Could not load marketplace items:', error);
  }
}
const siteFeatures = Array.from(
  document.querySelectorAll('button.nav-link')
).map(button => {
  const copy = button.cloneNode(true);

  copy.querySelectorAll('[aria-hidden="true"]').forEach(
    element => element.remove()
  );

  return {
    name: copy.textContent.replace(/\s+/g, ' ').trim(),
    description: button.getAttribute('data-chatbot-description') || ''
  };
}).filter(feature => feature.name);

const asksForAllFeatures =
  /\b(features?|sections?)\b/i.test(query) &&
  /\b(all|available|list|show|every|what|which)\b/i.test(query);

if (asksForAllFeatures) {
  const featureNames = [
    ...new Set(siteFeatures.map(feature => feature.name))
  ];

  const reply = featureNames.length
    ? `Here are all the UniMate features:\n\n${
        featureNames.map((name, index) =>
          `${index + 1}. ${name}`
        ).join('\n')
      }`
    : 'No features were found in the menu.';

  setMessages(prev => [
    ...prev,
    { sender: 'bot', text: reply }
  ]);

  return;
}
const getWords = (text) =>
  String(text || '').toLowerCase().match(/[a-z]{4,}/g) || [];

const questionWords = getWords(query);

const matchingFeature = siteFeatures
  .filter(feature => feature.description)
  .map(feature => {
    const nameWords = getWords(feature.name);
    const infoWords = new Set(
      getWords(feature.name + ' ' + feature.description)
    );

    const nameMatch = questionWords.some(word =>
      nameWords.includes(word)
    );

    const score = questionWords.filter(word =>
      infoWords.has(word)
    ).length;

    return { feature, nameMatch, score };
  })
  .filter(result => result.nameMatch && result.score >= 2)
  .sort((a, b) => b.score - a.score)[0];

const isHelpQuestion =
  /\b(how|where|report|submit|use)\b/i.test(query);

if (isHelpQuestion && matchingFeature) {
  const feature = matchingFeature.feature;

  const reply =
    `You can use "${feature.name}" in UniMate.\n\n` +
    feature.description;

  setMessages(prev => [
    ...prev,
    { sender: 'bot', text: reply }
  ]);

  return;
}

      // إرسال السؤال والسياق إلى السيرفر
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },

body: JSON.stringify({
  message: query,

contextData: {
  ...(contextData || {}),
  marketplace: marketplaceItems,
  siteFeatures: siteFeatures
},

  history: messages
  .slice(1)
    .filter(m => m.sender === 'user' || m.sender === 'bot')
    .slice(-8)
    .map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      text: m.text
    }))
}),

      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const data = await response.json();
      const botReply = data.reply || data.response || data.message || "I didn't receive a response from the server.";

      setMessages((prev) => [...prev, { sender: 'bot', text: String(botReply).replace(/\*\*/g, '') }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: '⚠️ Unable to connect to UniMate server. Please ensure the backend is running on port 5000.'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };
  const isArabicText = (text) => /[\u0600-\u06FF]/.test(text);
  return (
    <>
      {/* الدائرة العائمة الصغيرة في الزاوية */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open AI Assistant"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#003366',
          color: '#ffffff',
          border: 'none',
          boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
          fontSize: '24px',
          cursor: 'pointer',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'transform 0.2s ease',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
        onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        💬
      </button>

      {/* نافذة المحادثة */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '90px',
            right: '24px',
            width: '340px',
            height: '460px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 9999,
            border: '1px solid #e2e8f0',
            fontFamily: 'inherit'
          }}
        >
          {/* Header */}
          <div style={{ backgroundColor: '#003366', color: '#fff', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18px' }}>🤖</span>
              <strong>UniMate AI Assistant</strong>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: '#fff', fontSize: '18px', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>

          {/* Messages Container */}
          <div style={{ flex: 1, padding: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                dir={isArabicText(m.text) ? 'rtl' : 'ltr'}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor: m.sender === 'user' ? '#003366' : '#f1f5f9',
                  color: m.sender === 'user' ? '#fff' : '#1e293b',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  maxWidth: '88%',
                  fontSize: '0.95rem',
                  lineHeight: '1.8',
                  whiteSpace: 'pre-wrap',
                  textAlign: isArabicText(m.text) ? 'right' : 'left',
                  overflowWrap: 'break-word',
                  unicodeBidi: 'plaintext',
                }}
              >
                {m.text}
              </div>
            ))}
            {isLoading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: '#f1f5f9',
                  color: '#64748b',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  fontStyle: 'italic'
                }}
              >
                Thinking... ⏳
              </div>
            )}
          </div>

          {/* Input & Action Footer */}
          <div style={{ padding: '10px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '6px' }}>
            <input
              type="text"
              value={input}
              placeholder="Ask about courses, doctors, news..."
              disabled={isLoading}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                fontSize: '0.85rem',
                outline: 'none'
              }}
            />
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleSendMessage()}
              style={{
                backgroundColor: isLoading ? '#94a3b8' : '#003366',
                color: '#fff',
                border: 'none',
                padding: '0 14px',
                borderRadius: '6px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                transition: 'background-color 0.2s'
              }}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}