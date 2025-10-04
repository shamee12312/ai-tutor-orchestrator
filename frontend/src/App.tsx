import { useState, useEffect } from 'react';
import { StudentProfile } from './components/StudentProfile';
import { Chat } from './components/Chat';
import { ToolResults } from './components/ToolResults';
import { orchestrateRequest } from './services/api';
import type { UserInfo, ChatMessage, OrchestrationResponse } from './types';
import './App.css';

function App() {
  const [userInfo, setUserInfo] = useState<UserInfo>({
    user_id: 'student_default',
    name: 'Alice',
    grade_level: '10',
    learning_style_summary: 'Prefers Direct teaching approach',
    emotional_state_summary: 'Focused',
    mastery_level_summary: 'Level 5: Intermediate',
  });
  const [teachingStyle, setTeachingStyle] = useState<'Direct' | 'Socratic' | 'Visual' | 'Flipped'>('Direct');
  const [emotionalState, setEmotionalState] = useState<'Focused' | 'Anxious' | 'Confused' | 'Tired'>('Focused');
  const [masteryLevel, setMasteryLevel] = useState(5);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hello! I\'m your AI Tutor. How can I help you today?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [latestResult, setLatestResult] = useState<OrchestrationResponse | null>(null);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);

  const handleProfileUpdate = (
    newUserInfo: UserInfo,
    newTeachingStyle: string,
    newEmotionalState: string,
    newMasteryLevel: number
  ) => {
    setUserInfo(newUserInfo);
    setTeachingStyle(newTeachingStyle as any);
    setEmotionalState(newEmotionalState as any);
    setMasteryLevel(newMasteryLevel);
  };

  const handleSendMessage = async (message: string) => {
    const userMessage: ChatMessage = { role: 'user', content: message };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await orchestrateRequest({
        user_info: userInfo,
        chat_history: messages,
        current_message: message,
        teaching_style: teachingStyle,
        emotional_state: emotionalState,
        mastery_level: masteryLevel,
      });

      setLatestResult(response);

      let assistantMessage = '';
      if (response.tool_selected === 'note_maker') {
        assistantMessage = `I've created notes for you on "${response.extracted_parameters.topic}"! Check the results panel for the full notes.`;
      } else if (response.tool_selected === 'quiz_generator') {
        const numQuestions = response.tool_response.num_questions || 0;
        assistantMessage = `I've generated a ${response.extracted_parameters.difficulty} quiz with ${numQuestions} questions on "${response.extracted_parameters.topic}"! Check the results panel for the questions.`;
      } else if (response.tool_selected === 'concept_explainer') {
        assistantMessage = response.tool_response.explanation || `I've prepared a ${response.extracted_parameters.explanation_depth} explanation of "${response.extracted_parameters.concept}". Check the results panel for details.`;
      } else if (response.tool_selected === 'flashcard_generator') {
        const count = response.tool_response.count || 0;
        assistantMessage = `I've created ${count} flashcards on "${response.extracted_parameters.topic}"! Check the results panel to review them.`;
      }

      setMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }]);
    } catch (error) {
      console.error('Orchestration error:', error);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="particles">
        {particles.map(p => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              animationDelay: `${p.delay}s`
            }}
          />
        ))}
      </div>

      <div className="content-wrapper">
        <header className="app-header">
          <div className="header-glow"></div>
          <h1 className="app-title">
            <span className="title-icon">🎓</span>
            <span className="title-text">AI Tutor Orchestrator</span>
          </h1>
          <p className="app-subtitle">
            Intelligent middleware powered by Gemini AI that automatically selects and configures educational tools
          </p>
        </header>

        <div className="main-grid">
          <div className="sidebar">
            <StudentProfile onProfileUpdate={handleProfileUpdate} />
            <ToolResults result={latestResult} />
          </div>

          <div className="chat-section">
            <Chat messages={messages} onSendMessage={handleSendMessage} isLoading={isLoading} />
          </div>
        </div>

        <footer className="app-footer">
          <div className="footer-content">
            <span>⚡ Powered by Gemini AI</span>
            <span>•</span>
            <span>FastAPI + LangGraph + React</span>
            <span>•</span>
            <span>Real-time Orchestration</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
