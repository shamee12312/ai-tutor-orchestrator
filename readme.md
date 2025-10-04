# AI Tutor Orchestrator

## Overview

The AI Tutor Orchestrator is an intelligent middleware service designed to coordinate autonomous AI tutoring systems. Built with FastAPI backend, React frontend, and LangChain/LangGraph orchestration, it acts as a central decision-making layer that analyzes student context, determines appropriate educational interventions, and routes requests to specialized educational tools. The system processes student information (including learning style, emotional state, and mastery level) along with conversation history to intelligently select and invoke the right educational tool (note generation, quiz creation, or concept explanation) with contextually appropriate parameters.

The system includes a modern React + TypeScript frontend providing an intuitive interface for student profile configuration and AI tutor interaction.

## Recent Enhancements (October 2025)

**Intelligent Fallback System**: Implemented dual-layer parameter extraction where Gemini LLM extraction automatically falls back to heuristic extraction for any missing/None values, ensuring robust operation even when AI returns incomplete data.

**Rich Educational Content**: Enhanced all educational tools with topic-specific, curriculum-accurate content:
- **Concept Explainer**: Added detailed, scientifically accurate explanations for photosynthesis, water cycle, and calculus derivatives with real examples and analogies
- **Flashcard Generator**: Comprehensive Q&A templates for common topics with 5+ cards per subject containing actual educational content
- **Enhanced Personalization**: All tools now include adaptation metadata showing how content was tailored for student's mastery level, emotional state, and learning style

**Improved Response Quality**: Educational tools now provide educational value in demos rather than placeholders, making the system immediately useful for testing and demonstration purposes.

**Deployment-Ready Configuration** (Latest): Fixed deployment configuration for Replit Autoscale:
- **Port Configuration**: Backend uses PORT environment variable (defaults to 5000 for deployment, 8000 for local dev)
- **Autoscale Deployment**: Configured with proper run command: `uvicorn main:app --host 0.0.0.0 --port 5000`
- **Local Development**: Backend runs on port 8000, Frontend on port 5000 with Vite proxy
- **No Port Conflicts**: Workflows properly separated to avoid port binding conflicts

**Powerful Dark Mode Interface**: Complete UI redesign with:
- **Stunning Dark Theme**: Deep blue-purple gradient backgrounds (from #0a0e27 to #1a1f3a) with glassmorphic effects
- **Particle Animation System**: 30 floating particles with glow effects creating an engaging ambient background
- **Smooth Animations**: SlideInUp, pulse, float, and glow animations throughout the interface
- **Interactive Elements**: Hover effects with smooth transitions on all buttons, inputs, and interactive components
- **Gradient Typography**: Beautiful gradient text effects on headings and important UI elements
- **Collapsible Panels**: Expandable/collapsible tool results with smooth transitions
- **Enhanced Chat Interface**: Animated message bubbles, typing indicators with pulsing dots, auto-scroll to latest messages
- **Color-Coded Mastery**: Dynamic slider with color gradients (red for beginner, yellow for intermediate, green for advanced)
- **Glassmorphic Cards**: All components use backdrop-filter blur with subtle borders and shadows for depth
- **Responsive Design**: Mobile-friendly layout that adapts to different screen sizes

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Core Architecture Pattern
The application follows a **workflow orchestration pattern** using LangGraph's state machine approach. The OrchestratorAgent serves as the central intelligence layer that:
- Analyzes incoming student requests and conversation context
- Determines student intent and educational needs
- Extracts appropriate parameters for tool invocation
- Routes to specialized educational tools
- Returns structured responses

**Rationale**: This pattern was chosen to enable complex, multi-step decision-making flows while maintaining clear separation between orchestration logic and tool implementations. LangGraph's state machine provides explicit control over the reasoning pipeline compared to simple function calling.

**Alternative considered**: Direct LLM function calling was likely considered but rejected in favor of explicit workflow graphs for better observability and control over the agent's decision-making process.

### API Layer (FastAPI)
- **RESTful endpoints** exposed via `/api/v1` prefix
- **Single orchestration endpoint** (`/orchestrate`) that accepts rich student context
- **CORS enabled** for cross-origin requests (configured for all origins in development)
- **Structured request/response** using Pydantic schemas for type safety

**Design decision**: The API is intentionally thin, delegating all business logic to the orchestrator agent. This keeps the API layer focused purely on HTTP concerns.

### Frontend Layer (React + TypeScript)
- **Component-based architecture**: Modular UI components for maintainability
- **Key components**:
  - `StudentProfile`: Form for configuring student context (name, grade, teaching style, emotional state, mastery level)
  - `Chat`: Conversational interface for tutor interaction with message history
  - `ToolResults`: Display panel showing orchestration outcomes (selected tool, reasoning, parameters, responses)
- **API integration**: Axios-based service layer connecting to backend on port 8000
- **Responsive design**: Tailwind CSS for clean, mobile-friendly layouts
- **Type safety**: TypeScript interfaces matching backend Pydantic schemas exactly

**Architecture**:
- **Local Development**:
  - Frontend runs on port 5000 (Replit webview requirement)
  - Backend API runs on port 8000 (workflow configured with uvicorn --reload)
  - Vite proxy configuration routes `/api` requests from frontend to backend
- **Deployment (Autoscale)**:
  - Backend API runs on port 5000 (required by Replit Autoscale)
  - Port auto-configured via PORT environment variable
  - Run command: `uvicorn main:app --host 0.0.0.0 --port 5000`
- Separation of concerns: UI logic in frontend, business logic in backend

### Agent System (LangChain/LangGraph)
- **State-based workflow**: Uses LangGraph's StateGraph with typed state (OrchestratorState)
- **Multi-node pipeline**: 
  - `analyze_context`: Interprets student intent from conversation using keyword detection
  - `extract_parameters`: Pulls relevant parameters for tool invocation using regex-based parsing
  - `invoke_tool`: Executes the selected educational tool
- **LLM integration**: OpenAI GPT-4o-mini for natural language understanding (optional)
- **Graceful degradation**: Robust heuristic-based fallback when OpenAI API key is unavailable

**Parameter Extraction**:
- **Regex-based topic extraction**: Strips punctuation, respects sentence boundaries, and extracts clean topics
- **Subject detection**: Keyword matching for math, science, english, history, and geography
- **Adaptive extraction**: Considers teaching style, emotional state, and mastery level when determining parameters

**Rationale**: The state graph approach provides explicit control flow and makes the agent's reasoning process observable and debuggable, critical for an educational system where transparency matters.

### Educational Tools Service
The system provides four specialized educational tools:

1. **Note Maker**: Generates structured notes with customizable styles (outline, bullet points, narrative, structured)
2. **Quiz Generator**: Creates practice quizzes with configurable difficulty and question types
3. **Flashcard Generator**: Creates question/answer flashcards for memorization with adaptive difficulty
4. **Concept Explainer**: Provides explanations at varying depths

**Design pattern**: Tools are implemented as static methods in a service class, making them stateless and easily testable. Each tool accepts strongly-typed request objects containing both student context and tool-specific parameters.

**Current implementation**: Mock responses for demonstration, designed to be replaced with actual AI service calls in production.

### Data Flow Architecture

**Request Flow**:
1. Client sends `OrchestrationRequest` with user info, chat history, and current message
2. API layer validates and forwards to OrchestratorAgent
3. Agent workflow analyzes context through state transitions
4. Selected tool executes with extracted parameters
5. Structured `OrchestrationResponse` returned with tool results and reasoning

**Student Context Model**:
- User identification and demographics (ID, name, grade level)
- Learning style preferences
- Emotional state tracking (Focused, Anxious, Confused, Tired)
- Mastery level assessment (1-10 scale)
- Teaching style preferences (Direct, Socratic, Visual, Flipped)
- Full conversation history for context-aware decisions

**Educational Context Adaptation**:
All educational tools adapt their parameters based on:

1. **Teaching Styles**:
   - Direct: Outline notes, multiple-choice/true-false quizzes, fact-based explanations
   - Socratic: Narrative notes, short-answer quizzes, detailed explanations with analogies
   - Visual: Bullet-point notes, examples and analogies emphasized
   - Flipped: Structured notes, reduced quiz load, brief explanations for self-study

2. **Emotional States**:
   - Focused: Standard parameters, comprehensive content when mastery is high
   - Anxious: Simplified difficulty, fewer questions, supportive structure
   - Confused: Brief explanations, simplified notes, more examples
   - Tired: Reduced content load, minimal examples, shorter quizzes

3. **Mastery Levels**:
   - Levels 1-3 (Beginner): Basic difficulty, foundational content
   - Levels 4-6 (Intermediate): Standard difficulty, balanced content
   - Levels 7-10 (Advanced): Advanced difficulty, comprehensive depth

**Pros**: Rich context enables highly personalized educational interventions
**Cons**: Requires comprehensive student modeling from upstream systems

### Error Handling & Logging
- **Centralized logging** using Python's logging module with consistent formatting
- **Graceful API errors**: HTTP 500 responses with detailed error messages
- **Environment-based configuration**: API keys loaded via environment variables with fallback handling

## External Dependencies

### AI/ML Services
- **Gemini API**: gemini-2.0-flash-exp model for natural language understanding and intent classification
  - Used for: Context analysis and parameter extraction in the orchestrator
  - Configuration: JSON mode for structured parameter extraction
  - API Key: Managed via Replit Secrets (GEMINI_API_KEY)

### Backend Frameworks & Libraries
- **FastAPI**: Web framework for building the REST API (port 8000)
- **LangChain**: LLM application framework for orchestration logic
- **LangGraph**: State machine library for building the agent workflow
- **Pydantic**: Data validation and schema definition
- **Uvicorn**: ASGI server for running the FastAPI application
- **python-dotenv**: Environment variable management
- **google-genai**: Python client for Gemini API integration

### Frontend Stack
- **React 18**: UI library for building interactive components
- **TypeScript**: Type-safe JavaScript for robust development
- **Vite**: Fast build tool and development server (port 5000)
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Axios**: HTTP client for API communication
- **React Markdown**: Markdown rendering for tool responses

### Development Dependencies
- **CORS Middleware**: Configured for cross-origin requests (development mode with allow all)

### Future Integration Points
The architecture is designed to integrate with:
- **Upstream student modeling services** providing user context
- **Downstream AI content generation services** to replace mock tool implementations
- **Potential database** for conversation history persistence (not currently implemented)
- **Authentication/authorization layer** (currently open, designed to be added)