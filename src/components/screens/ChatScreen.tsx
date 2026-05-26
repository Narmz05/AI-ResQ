'use client';
import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScreenId } from '@/app/page';
import BottomNav from '@/components/BottomNav';

interface Props {
  onNavigate: (screen: ScreenId) => void;
  triggerSOS: () => void;
}

const BOT_RESPONSES: Record<string, Record<string, string>> = {
  en: {
    emergency: "🆘 Call 112 immediately! If you can't speak, use the SOS button. Stay calm, move to safety if possible.",
    unsafe: "I hear you 💙 First — can you move to a safer place? If in immediate danger, trigger SOS now.",
    legal: "You have the right to remain silent, the right to an attorney. For assault, file an FIR at any police station.",
    firstaid: "🏥 Quick First Aid:\n• Bleeding: Firm pressure\n• Burns: Cool running water\n• Choking: 5 back blows",
    hospital: "📍 Searching nearby hospitals...\n\n🏥 City General Hospital — 0.8 km\n🏥 Apollo Clinic — 1.2 km",
    ai: "🧠 ResQ uses a CNN deep learning model trained on distress audio. It classifies audio locally.",
    default: "I'm here to help 💙 I can assist with emergencies, legal rights, first aid, or finding nearby help."
  },
  hi: {
    emergency: "🆘 तुरंत 112 पर कॉल करें! यदि आप बोल नहीं सकते हैं, तो SOS बटन का उपयोग करें। शांत रहें और सुरक्षित स्थान पर जाएं।",
    unsafe: "मैं समझ रहा हूँ 💙 क्या आप सुरक्षित स्थान पर जा सकते हैं? जरूरत पड़ने पर SOS दबाएं।",
    legal: "आपको चुप रहने और वकील रखने का अधिकार है। किसी भी पुलिस स्टेशन में FIR दर्ज करें।",
    firstaid: "🏥 प्राथमिक उपचार:\n• रक्तस्राव: दबाव डालें\n• जलन: ठंडा पानी डालें\n• दम घुटना: पीठ थपथपाएं",
    hospital: "📍 आस-पास के अस्पताल:\n\n🏥 सिटी जनरल — 0.8 किमी\n🏥 अपोलो — 1.2 किमी",
    ai: "🧠 ResQ डिस्ट्रेस ऑडियो पर प्रशिक्षित CNN मॉडल का उपयोग करता है। यह डिवाइस पर ही ऑडियो को प्रोसेस करता है।",
    default: "मैं यहाँ मदद के लिए हूँ 💙 आपातकाल, कानूनी अधिकार, या प्राथमिक उपचार के बारे में पूछें।"
  },
  ta: {
    emergency: "🆘 உடனடியாக 112-ஐ அழைக்கவும்! பேச முடியாவிட்டால், SOS பட்டனை பயன்படுத்தவும்.",
    unsafe: "நான் கேட்கிறேன் 💙 நீங்கள் பாதுகாப்பான இடத்திற்கு செல்ல முடியுமா? தேவைப்பட்டால் SOS ஐ அழுத்தவும்.",
    legal: "உங்களுக்கு அமைதியாக இருக்கவும், வழக்கறிஞரை அணுகவும் உரிமை உண்டு.",
    firstaid: "🏥 முதல் உதவி:\n• இரத்தப்போக்கு: அழுத்தம் கொடுக்கவும்\n• தீக்காயம்: குளிர்ந்த நீர்",
    hospital: "📍 அருகில் உள்ள மருத்துவமனைகள்:\n\n🏥 சிட்டி ஜெனரல் — 0.8 கி.மீ\n🏥 அப்போலோ — 1.2 கி.மீ",
    ai: "🧠 40 MFCC அம்சங்களுடன் CNN மாடல். போனில் மட்டுமே இயங்கும், ஆடியோ கசிவதில்லை.",
    default: "நான் உதவ இங்கே இருக்கிறேன் 💙 அவசரநிலைகள், சட்ட உரிமைகள் பற்றி கேளுங்கள்."
  }
};

function getBotReply(msg: string, lang: string): string {
  const m = msg.toLowerCase();
  const responses = BOT_RESPONSES[lang] || BOT_RESPONSES.en;
  if (m.includes('emergency') || m.includes('help') || m.includes('sos') || m.includes('मदद') || m.includes('உதவி')) return responses.emergency;
  if (m.includes('unsafe') || m.includes('scared') || m.includes('danger') || m.includes('डर') || m.includes('பயம்')) return responses.unsafe;
  if (m.includes('legal') || m.includes('rights') || m.includes('fir') || m.includes('कानून') || m.includes('சட்டம்')) return responses.legal;
  if (m.includes('first aid') || m.includes('bleed') || m.includes('hurt') || m.includes('चोट')) return responses.firstaid;
  if (m.includes('hospital') || m.includes('ambulance') || m.includes('अस्पताल') || m.includes('மருத்துவமனை')) return responses.hospital;
  if (m.includes('ai') || m.includes('detection') || m.includes('cnn')) return responses.ai;
  return responses.default;
}

interface ChatMsg { id: string; text: string; sender: 'user' | 'bot'; time: string; }

export default function ChatScreen({ onNavigate, triggerSOS }: Props) {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<ChatMsg[]>([
    { id: '1', text: t('chatIntro', { defaultValue: "Hi! I'm your ResQ AI assistant 👋 How can I help?" }), sender: 'bot', time: t('now') },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, isTyping]);

  const sendMessage = (text?: string) => {
    const msgText = text || input.trim();
    if (!msgText) return;
    setInput('');
    setShowQuickReplies(false);

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { id: Date.now().toString(), text: msgText, sender: 'user', time: now }]);
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const reply = getBotReply(msgText, i18n.language);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: reply, sender: 'bot', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }, 900 + Math.random() * 700);
  };

  return (
    <div className="screen" style={{ background: 'var(--black)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="bg-layer" />

      {/* Header */}
      <div className="chat-header">
        <div className="back-btn" onClick={() => onNavigate('dashboard')}>←</div>
        <div className="chat-avatar">🤖</div>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontFamily: "'Montserrat'", fontWeight: 700, fontSize: '.9rem' }}>{t('resqAssistant')}</h3>
          <p style={{ fontSize: '.7rem', color: '#4ade80', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, background: '#4ade80', borderRadius: '50%', display: 'inline-block', animation: 'blink 1.5s infinite' }} />
            {t('onlineEmergencyAi')}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages" ref={messagesRef} style={{ flex: 1 }}>
        {messages.map(msg => (
          <div key={msg.id} className={`msg ${msg.sender}`}>
            {msg.sender === 'bot' && <div className="msg-avatar bot">🤖</div>}
            <div>
              <div className="msg-bubble" dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br>') }} />
              <div className="msg-time">{msg.time}</div>
            </div>
            {msg.sender === 'user' && <div className="msg-avatar user-av">👤</div>}
          </div>
        ))}
        {isTyping && (
          <div className="msg bot" style={{ padding: 0 }}>
            <div className="msg-avatar bot">🤖</div>
            <div className="typing-dots"><span /><span /><span /></div>
          </div>
        )}
      </div>

      {/* Quick Replies */}
      {showQuickReplies && (
        <div className="quick-replies">
          {i18n.language === 'en' && <>
            <div className="quick-reply" onClick={() => sendMessage('🆘 Emergency')}>🆘 Emergency</div>
            <div className="quick-reply" onClick={() => sendMessage('⚖️ Legal Rights')}>⚖️ Legal Rights</div>
            <div className="quick-reply" onClick={() => sendMessage('😰 I Feel Unsafe')}>😰 I Feel Unsafe</div>
          </>}
          {i18n.language === 'hi' && <>
            <div className="quick-reply" onClick={() => sendMessage('🆘 आपातकाल')}>🆘 आपातकाल</div>
            <div className="quick-reply" onClick={() => sendMessage('⚖️ कानूनी अधिकार')}>⚖️ कानूनी अधिकार</div>
            <div className="quick-reply" onClick={() => sendMessage('😰 मुझे डर लग रहा है')}>😰 डर लग रहा है</div>
          </>}
          {i18n.language === 'ta' && <>
            <div className="quick-reply" onClick={() => sendMessage('🆘 அவசரநிலை')}>🆘 அவசரநிலை</div>
            <div className="quick-reply" onClick={() => sendMessage('⚖️ சட்ட உரிமைகள்')}>⚖️ சட்ட உரிமைகள்</div>
            <div className="quick-reply" onClick={() => sendMessage('😰 பயமாக இருக்கிறது')}>😰 பயமாக இருக்கிறது</div>
          </>}
        </div>
      )}

      {/* Input */}
      <div className="chat-input-area">
        <textarea className="chat-input" placeholder={t('typeMessage')} rows={1} value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
        />
        <button className="chat-send" onClick={() => sendMessage()}>➤</button>
      </div>
    </div>
  );
}
