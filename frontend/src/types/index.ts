export interface UserInfo {
  user_id: string;
  name: string;
  grade_level: string;
  learning_style_summary: string;
  emotional_state_summary: string;
  mastery_level_summary: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface OrchestrationRequest {
  user_info: UserInfo;
  chat_history: ChatMessage[];
  current_message: string;
  teaching_style: 'Direct' | 'Socratic' | 'Visual' | 'Flipped';
  emotional_state: 'Focused' | 'Anxious' | 'Confused' | 'Tired';
  mastery_level: number;
}

export interface OrchestrationResponse {
  tool_selected: string;
  extracted_parameters: Record<string, any>;
  tool_response: Record<string, any>;
  reasoning: string;
}
