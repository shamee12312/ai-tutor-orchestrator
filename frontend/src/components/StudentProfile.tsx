import { useState } from 'react';
import type { UserInfo } from '../types';

interface StudentProfileProps {
  onProfileUpdate: (userInfo: UserInfo, teachingStyle: string, emotionalState: string, masteryLevel: number) => void;
}

export const StudentProfile = ({ onProfileUpdate }: StudentProfileProps) => {
  const [name, setName] = useState('Alice');
  const [gradeLevel, setGradeLevel] = useState('10');
  const [teachingStyle, setTeachingStyle] = useState<'Direct' | 'Socratic' | 'Visual' | 'Flipped'>('Direct');
  const [emotionalState, setEmotionalState] = useState<'Focused' | 'Anxious' | 'Confused' | 'Tired'>('Focused');
  const [masteryLevel, setMasteryLevel] = useState(5);

  const handleSave = () => {
    const userInfo: UserInfo = {
      user_id: `student_${Date.now()}`,
      name,
      grade_level: gradeLevel,
      learning_style_summary: `Prefers ${teachingStyle} teaching approach`,
      emotional_state_summary: emotionalState,
      mastery_level_summary: `Level ${masteryLevel}: ${getMasteryLabel(masteryLevel)}`,
    };
    onProfileUpdate(userInfo, teachingStyle, emotionalState, masteryLevel);
  };

  const getMasteryLabel = (level: number): string => {
    if (level <= 3) return 'Beginner';
    if (level <= 6) return 'Intermediate';
    return 'Advanced';
  };

  const getMasteryColor = (level: number): string => {
    if (level <= 3) return '#ff6b6b';
    if (level <= 6) return '#ffd93d';
    return '#6bcf7f';
  };

  return (
    <div style={{
      padding: '25px',
      background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.95) 0%, rgba(15, 20, 40, 0.95) 100%)',
      borderRadius: '16px',
      border: '1px solid rgba(102, 126, 234, 0.2)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(10px)',
      transition: 'all 0.3s ease'
    }}>
      <h2 style={{
        marginTop: 0,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        fontSize: '1.5em',
        fontWeight: 700
      }}>
        👤 Student Profile
      </h2>
      
      <div style={{ display: 'grid', gap: '18px' }}>
        <div>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            color: '#8b9dc3',
            fontWeight: 600,
            fontSize: '0.9em',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(102, 126, 234, 0.3)',
              background: 'rgba(15, 20, 40, 0.6)',
              color: '#ffffff',
              fontSize: '1em',
              transition: 'all 0.3s ease',
              outline: 'none'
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
        </div>

        <div>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            color: '#8b9dc3',
            fontWeight: 600,
            fontSize: '0.9em',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Grade Level
          </label>
          <input
            type="text"
            value={gradeLevel}
            onChange={(e) => setGradeLevel(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(102, 126, 234, 0.3)',
              background: 'rgba(15, 20, 40, 0.6)',
              color: '#ffffff',
              fontSize: '1em',
              transition: 'all 0.3s ease',
              outline: 'none'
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
        </div>

        <div>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            color: '#8b9dc3',
            fontWeight: 600,
            fontSize: '0.9em',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Teaching Style
          </label>
          <select
            value={teachingStyle}
            onChange={(e) => setTeachingStyle(e.target.value as any)}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(102, 126, 234, 0.3)',
              background: 'rgba(15, 20, 40, 0.6)',
              color: '#ffffff',
              fontSize: '1em',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              outline: 'none'
            }}
          >
            <option value="Direct">📚 Direct</option>
            <option value="Socratic">💭 Socratic</option>
            <option value="Visual">🎨 Visual</option>
            <option value="Flipped">🔄 Flipped</option>
          </select>
        </div>

        <div>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            color: '#8b9dc3',
            fontWeight: 600,
            fontSize: '0.9em',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Emotional State
          </label>
          <select
            value={emotionalState}
            onChange={(e) => setEmotionalState(e.target.value as any)}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(102, 126, 234, 0.3)',
              background: 'rgba(15, 20, 40, 0.6)',
              color: '#ffffff',
              fontSize: '1em',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              outline: 'none'
            }}
          >
            <option value="Focused">🎯 Focused</option>
            <option value="Anxious">😰 Anxious</option>
            <option value="Confused">😕 Confused</option>
            <option value="Tired">😴 Tired</option>
          </select>
        </div>

        <div>
          <label style={{
            display: 'block',
            marginBottom: '12px',
            color: '#8b9dc3',
            fontWeight: 600,
            fontSize: '0.9em',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            <span>Mastery Level: </span>
            <span style={{ color: getMasteryColor(masteryLevel), fontWeight: 700 }}>
              {masteryLevel} ({getMasteryLabel(masteryLevel)})
            </span>
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type="range"
              min="1"
              max="10"
              value={masteryLevel}
              onChange={(e) => setMasteryLevel(parseInt(e.target.value))}
              style={{
                width: '100%',
                height: '8px',
                borderRadius: '4px',
                background: `linear-gradient(to right, ${getMasteryColor(masteryLevel)} 0%, ${getMasteryColor(masteryLevel)} ${masteryLevel * 10}%, rgba(102, 126, 234, 0.2) ${masteryLevel * 10}%, rgba(102, 126, 234, 0.2) 100%)`,
                outline: 'none',
                cursor: 'pointer'
              }}
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          style={{
            padding: '14px 24px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '1em',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
            marginTop: '10px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
          }}
        >
          ✨ Update Profile
        </button>
      </div>
    </div>
  );
};
