import { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';

interface ChatProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

export const Chat = ({ messages, onSendMessage, isLoading }: ChatProps) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '650px',
      background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.95) 0%, rgba(15, 20, 40, 0.95) 100%)',
      borderRadius: '16px',
      border: '1px solid rgba(102, 126, 234, 0.2)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(10px)',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '20px 25px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 4px 20px rgba(102, 126, 234, 0.3)'
      }}>
        <h2 style={{
          margin: 0,
          color: 'white',
          fontSize: '1.4em',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <span style={{ fontSize: '1.2em' }}>💬</span>
          AI Tutor Chat
        </h2>
      </div>
      
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '25px',
        background: 'rgba(10, 14, 39, 0.4)'
      }}>
        {messages.length === 0 ? (
          <div style={{
            textAlign: 'center',
            color: '#8b9dc3',
            padding: '60px 20px',
            fontSize: '1.1em'
          }}>
            <div style={{ fontSize: '3em', marginBottom: '20px', opacity: 0.5 }}>🚀</div>
            <div>Start a conversation by asking a question or requesting help!</div>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  marginBottom: '20px',
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  animation: 'slideInUp 0.4s ease-out'
                }}
              >
                <div
                  style={{
                    maxWidth: '75%',
                    padding: '14px 18px',
                    borderRadius: '16px',
                    background: msg.role === 'user' 
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                      : 'rgba(26, 31, 58, 0.8)',
                    color: 'white',
                    border: msg.role === 'assistant' ? '1px solid rgba(102, 126, 234, 0.3)' : 'none',
                    boxShadow: msg.role === 'user'
                      ? '0 4px 15px rgba(102, 126, 234, 0.4)'
                      : '0 4px 15px rgba(0, 0, 0, 0.2)',
                    position: 'relative'
                  }}
                >
                  <div style={{
                    fontWeight: 600,
                    marginBottom: '6px',
                    fontSize: '0.85em',
                    opacity: 0.9,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <span>{msg.role === 'user' ? '👤' : '🤖'}</span>
                    <span>{msg.role === 'user' ? 'You' : 'AI Tutor'}</span>
                  </div>
                  <div style={{ lineHeight: '1.6' }}>{msg.content}</div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div style={{
                display: 'flex',
                justifyContent: 'flex-start',
                marginBottom: '20px'
              }}>
                <div style={{
                  padding: '14px 18px',
                  borderRadius: '16px',
                  background: 'rgba(26, 31, 58, 0.8)',
                  border: '1px solid rgba(102, 126, 234, 0.3)',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#667eea',
                    animation: 'pulse 1.5s infinite'
                  }}></div>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#764ba2',
                    animation: 'pulse 1.5s infinite 0.2s'
                  }}></div>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#f093fb',
                    animation: 'pulse 1.5s infinite 0.4s'
                  }}></div>
                  <span style={{ color: '#8b9dc3', fontSize: '0.95em', marginLeft: '5px' }}>
                    Orchestrating response...
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{
        padding: '20px',
        borderTop: '1px solid rgba(102, 126, 234, 0.2)',
        background: 'rgba(15, 20, 40, 0.6)'
      }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or request help..."
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '14px 18px',
              borderRadius: '12px',
              border: '1px solid rgba(102, 126, 234, 0.3)',
              background: 'rgba(15, 20, 40, 0.8)',
              color: '#ffffff',
              fontSize: '1em',
              outline: 'none',
              transition: 'all 0.3s ease'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#667eea';
              e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(102, 126, 234, 0.3)';
              e.target.style.boxShadow = 'none';
            }}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            style={{
              padding: '14px 30px',
              background: (isLoading || !input.trim())
                ? 'rgba(102, 126, 234, 0.3)'
                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              cursor: (isLoading || !input.trim()) ? 'not-allowed' : 'pointer',
              fontWeight: 700,
              fontSize: '1em',
              transition: 'all 0.3s ease',
              boxShadow: (isLoading || !input.trim())
                ? 'none'
                : '0 4px 15px rgba(102, 126, 234, 0.3)'
            }}
            onMouseEnter={(e) => {
              if (!isLoading && input.trim()) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.5)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = (isLoading || !input.trim())
                ? 'none'
                : '0 4px 15px rgba(102, 126, 234, 0.3)';
            }}
          >
            {isLoading ? '⏳' : '🚀'} Send
          </button>
        </div>
      </form>
    </div>
  );
};
