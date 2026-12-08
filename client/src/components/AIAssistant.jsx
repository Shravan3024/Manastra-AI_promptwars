import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Mic, MicOff, Volume2, VolumeX, X, Sparkles, 
  Bot, User, Paperclip, MessageSquare, Maximize2, Minimize2 
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { apiFetch } from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import logoIcon from '../assets/logo/manastra-icon.png';

export default function AIAssistant() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  
  const recognizerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom when messages or streaming text changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText, isTyping]);

  // Voice synthesis logic
  const getVoice = useCallback(() => {
    const voices = speechSynthesis.getVoices();
    return (
      voices.find(v => v.name === 'Google UK English Female') ||
      voices.find(v => v.name === 'Google US English') ||
      voices.find(v => v.lang === 'en-US' && v.name.toLowerCase().includes('emma')) ||
      voices.find(v => v.lang === 'en-US' && v.name.toLowerCase().includes('aria')) ||
      voices.find(v => v.lang === 'en-US' && !v.name.toLowerCase().includes('espeak')) ||
      voices.find(v => v.lang.startsWith('en')) ||
      voices[0] || null
    );
  }, []);

  const speakReply = useCallback((text) => {
    if (muted) return;
    try {
      speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.0;
      utter.pitch = 1.0;
      const voice = getVoice();
      if (voice) utter.voice = voice;
      speechSynthesis.speak(utter);
    } catch { /* ignore */ }
  }, [muted, getVoice]);

  // Simulate streaming effect
  const streamResponse = async (text) => {
    setIsTyping(true);
    setStreamingText('');
    const words = text.split(' ');
    let current = '';
    
    for (let i = 0; i < words.length; i++) {
      current += (i === 0 ? '' : ' ') + words[i];
      setStreamingText(current);
      await new Promise(r => setTimeout(r, 20 + Math.random() * 30));
    }
    
    setMessages(prev => [...prev, { role: 'ai', text }]);
    setStreamingText('');
    setIsTyping(false);
    speakReply(text);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading || isTyping) return;

    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const data = await apiFetch('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text }),
      });
      setLoading(false);
      const reply = data.reply || 'No response.';
      await streamResponse(reply);
    } catch {
      setLoading(false);
      setMessages(prev => [...prev, { role: 'ai', text: 'Network error. Please try again.' }]);
    }
  };

  // Speech Recognition
  const startListening = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;
    speechSynthesis.cancel();
    const rec = new SpeechRec();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.onresult = (ev) => {
      let transcript = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        transcript += ev.results[i][0].transcript;
      }
      setInput(transcript);
    };
    rec.onend = () => {
      setIsListening(false);
      recognizerRef.current = null;
      if (inputRef.current?.value.trim()) sendMessage();
    };
    rec.onerror = () => setIsListening(false);
    rec.start();
    recognizerRef.current = rec;
    setIsListening(true);
  };

  const stopListening = () => {
    recognizerRef.current?.stop();
    setIsListening(false);
  };

  const toggleOpen = () => {
    if (!open && messages.length === 0) {
      const greeting = "Hello! I'm your **Manastra AI Copilot**. How can I help you accelerate your career today?";
      setMessages([{ role: 'ai', text: greeting }]);
      speakReply(greeting.replace(/\*\*/g, ''));
    }
    setOpen(!open);
    if (open) speechSynthesis.cancel();
  };

  return (
    <>
      <motion.button
        className={`aic-toggle-btn ${open ? 'open' : ''}`}
        onClick={toggleOpen}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {open ? <X size={24} /> : <img src={logoIcon} alt="AI" style={{ width: 30, height: 30, borderRadius: 8, objectFit: 'cover' }} />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="aic-container"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            {/* Header */}
            <div className="aic-header">
              <div className="aic-header-left">
                <div className="aic-avatar">
                  <img src={logoIcon} alt="Manastra AI" style={{ width: 24, height: 24, borderRadius: 6, objectFit: 'cover' }} />
                  <div className="aic-status-dot" />
                </div>
                <div className="aic-header-info">
                  <h3>Manastra AI Assistant</h3>
                  <p>
                    <span style={{ color: '#4edea2' }}>●</span> 
                    {isListening ? 'Listening...' : isTyping ? 'Thinking...' : 'Online'}
                  </p>
                </div>
              </div>
              <div className="aic-header-actions">
                <button 
                  className={`aic-action-btn ${!muted ? 'active' : ''}`}
                  onClick={() => { setMuted(!muted); speechSynthesis.cancel(); }}
                >
                  {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <button className="aic-action-btn" onClick={toggleOpen}>
                  <Minimize2 size={16} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="aic-messages">
              {messages.map((m, i) => (
                <motion.div 
                  key={i} 
                  className={`aic-msg ${m.role === 'user' ? 'aic-msg-user' : 'aic-msg-ai'}`}
                  initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <div className="aic-bubble">
                    <div className="aic-markdown">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ node, inline, className, children, ...props }) {
                            const match = /language-(\w+)/.exec(className || '');
                            return !inline && match ? (
                              <SyntaxHighlighter
                                style={vscDarkPlus}
                                language={match[1]}
                                PreTag="div"
                                {...props}
                              >
                                {String(children).replace(/\n$/, '')}
                              </SyntaxHighlighter>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            );
                          }
                        }}
                      >
                        {m.text}
                      </ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Streaming AI Response */}
              {isTyping && (
                <motion.div className="aic-msg aic-msg-ai">
                  <div className="aic-bubble">
                    <div className="aic-markdown">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {streamingText + ' ▊'}
                      </ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Thinking State */}
              {loading && (
                <div className="aic-thinking">
                  <div className="aic-dots">
                    <div className="aic-dot" />
                    <div className="aic-dot" />
                    <div className="aic-dot" />
                  </div>
                  Analyzing request...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="aic-input-area">
              <div className="aic-input-container">
                <textarea
                  ref={inputRef}
                  className="aic-textarea"
                  placeholder="Ask Manastra AI..."
                  rows={1}
                  value={input}
                  onChange={e => {
                    setInput(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = e.target.scrollHeight + 'px';
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <div className="aic-input-actions">
                  <button 
                    className={`aic-action-btn ${isListening ? 'active' : ''}`}
                    onClick={isListening ? stopListening : startListening}
                  >
                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>
                  <button 
                    className="aic-send-btn" 
                    onClick={sendMessage}
                    disabled={!input.trim() || loading || isTyping}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
