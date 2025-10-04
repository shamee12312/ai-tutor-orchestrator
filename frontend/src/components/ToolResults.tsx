import { useState } from 'react';
import type { OrchestrationResponse } from '../types';

interface ToolResultsProps {
  result: OrchestrationResponse | null;
}

export const ToolResults = ({ result }: ToolResultsProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!result) {
    return (
      <div style={{
        padding: '25px',
        background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.95) 0%, rgba(15, 20, 40, 0.95) 100%)',
        borderRadius: '16px',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)'
      }}>
        <h3 style={{
          marginTop: 0,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontSize: '1.3em',
          fontWeight: 700
        }}>
          ⚙️ Orchestration Results
        </h3>
        <div style={{
          color: '#8b9dc3',
          fontSize: '0.95em',
          textAlign: 'center',
          padding: '40px 20px',
          background: 'rgba(10, 14, 39, 0.4)',
          borderRadius: '12px',
          border: '1px solid rgba(102, 126, 234, 0.1)'
        }}>
          <div style={{ fontSize: '2.5em', marginBottom: '15px', opacity: 0.5 }}>🎯</div>
          <div>Send a message to see how the AI orchestrator works!</div>
        </div>
      </div>
    );
  }

  const getToolIcon = (tool: string) => {
    if (tool.includes('note')) return '📝';
    if (tool.includes('quiz')) return '❓';
    if (tool.includes('flashcard')) return '🎴';
    if (tool.includes('concept')) return '💡';
    return '🔧';
  };

  return (
    <div style={{
      padding: '25px',
      background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.95) 0%, rgba(15, 20, 40, 0.95) 100%)',
      borderRadius: '16px',
      border: '1px solid rgba(102, 126, 234, 0.2)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(10px)',
      animation: 'slideInUp 0.5s ease-out'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <h3 style={{
          margin: 0,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontSize: '1.3em',
          fontWeight: 700
        }}>
          ⚙️ Orchestration Results
        </h3>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          style={{
            background: 'rgba(102, 126, 234, 0.2)',
            border: '1px solid rgba(102, 126, 234, 0.3)',
            color: '#8b9dc3',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.9em',
            fontWeight: 600,
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(102, 126, 234, 0.3)';
            e.currentTarget.style.color = '#ffffff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(102, 126, 234, 0.2)';
            e.currentTarget.style.color = '#8b9dc3';
          }}
        >
          {isExpanded ? '▼ Collapse' : '▶ Expand'}
        </button>
      </div>
      
      {isExpanded && (
        <div style={{ display: 'grid', gap: '15px' }}>
          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#8b9dc3',
              fontWeight: 600,
              fontSize: '0.85em',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Tool Selected
            </label>
            <div style={{
              padding: '14px 18px',
              background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%)',
              borderRadius: '10px',
              fontFamily: 'monospace',
              color: '#ffffff',
              border: '1px solid rgba(102, 126, 234, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.95em',
              fontWeight: 600
            }}>
              <span style={{ fontSize: '1.5em' }}>{getToolIcon(result.tool_selected)}</span>
              <span>{result.tool_selected}</span>
            </div>
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#8b9dc3',
              fontWeight: 600,
              fontSize: '0.85em',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Reasoning
            </label>
            <div style={{
              padding: '14px 18px',
              background: 'rgba(255, 179, 71, 0.1)',
              borderRadius: '10px',
              color: '#ffd93d',
              border: '1px solid rgba(255, 179, 71, 0.3)',
              fontSize: '0.9em',
              lineHeight: '1.6'
            }}>
              {result.reasoning}
            </div>
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#8b9dc3',
              fontWeight: 600,
              fontSize: '0.85em',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Extracted Parameters
            </label>
            <div style={{
              padding: '14px 18px',
              background: 'rgba(107, 207, 127, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(107, 207, 127, 0.3)',
              fontSize: '0.9em'
            }}>
              {Object.entries(result.extracted_parameters).map(([key, value]) => (
                <div key={key} style={{
                  marginBottom: '8px',
                  display: 'flex',
                  gap: '10px',
                  alignItems: 'flex-start'
                }}>
                  <span style={{
                    color: '#6bcf7f',
                    fontWeight: 700,
                    minWidth: '120px',
                    fontSize: '0.85em'
                  }}>
                    {key}:
                  </span>
                  <span style={{ color: '#c8e6c9', flex: 1, wordBreak: 'break-word' }}>
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#8b9dc3',
              fontWeight: 600,
              fontSize: '0.85em',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Tool Response
            </label>
            <div style={{
              padding: '14px 18px',
              background: 'rgba(102, 126, 234, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(102, 126, 234, 0.3)',
              maxHeight: '400px',
              overflowY: 'auto'
            }}>
              <pre style={{
                margin: 0,
                whiteSpace: 'pre-wrap',
                fontSize: '0.85em',
                color: '#b3c5e8',
                lineHeight: '1.6',
                fontFamily: 'monospace'
              }}>
                {JSON.stringify(result.tool_response, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
