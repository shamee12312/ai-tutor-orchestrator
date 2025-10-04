from typing import List, Optional, Literal, Dict, Any
from pydantic import BaseModel, Field


class UserInfo(BaseModel):
    user_id: str = Field(..., description="Unique identifier for the student")
    name: str = Field(..., description="Student's full name")
    grade_level: str = Field(..., description="Student's current grade level")
    learning_style_summary: str = Field(..., description="Summary of student's preferred learning style")
    emotional_state_summary: str = Field(..., description="Current emotional state of the student")
    mastery_level_summary: str = Field(..., description="Current mastery level description")


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"] = Field(..., description="Role of the message sender")
    content: str = Field(..., description="Content of the message")


class NoteMakerRequest(BaseModel):
    user_info: UserInfo
    chat_history: List[ChatMessage] = Field(..., description="Recent conversation history")
    topic: str = Field(..., description="The main topic for note generation")
    subject: str = Field(..., description="Academic subject area")
    note_taking_style: Literal["outline", "bullet_points", "narrative", "structured"] = Field(
        ..., description="Preferred format for the notes"
    )
    include_examples: bool = Field(default=True, description="Whether to include examples")
    include_analogies: bool = Field(default=False, description="Whether to include analogies")


class QuizGeneratorRequest(BaseModel):
    user_info: UserInfo
    chat_history: List[ChatMessage] = Field(..., description="Recent conversation history")
    topic: str = Field(..., description="The main topic for quiz generation")
    subject: str = Field(..., description="Academic subject area")
    difficulty: Literal["beginner", "intermediate", "advanced"] = Field(
        ..., description="Difficulty level of questions"
    )
    num_questions: int = Field(default=5, description="Number of questions to generate")
    question_types: List[Literal["multiple_choice", "true_false", "short_answer"]] = Field(
        default=["multiple_choice"], description="Types of questions"
    )


class FlashcardGeneratorRequest(BaseModel):
    user_info: UserInfo
    topic: str = Field(..., description="The topic for flashcard generation")
    count: int = Field(..., ge=1, le=20, description="Number of flashcards to generate")
    difficulty: Literal["easy", "medium", "hard"] = Field(..., description="Difficulty level of the flashcards")
    subject: str = Field(..., description="Academic subject area")
    include_examples: bool = Field(default=True, description="Whether to include examples in flashcards")


class ConceptExplainerRequest(BaseModel):
    user_info: UserInfo
    chat_history: List[ChatMessage] = Field(..., description="Recent conversation history")
    concept: str = Field(..., description="The concept to explain")
    subject: str = Field(..., description="Academic subject area")
    explanation_depth: Literal["brief", "detailed", "comprehensive"] = Field(
        default="detailed", description="Depth of explanation"
    )
    include_examples: bool = Field(default=True, description="Whether to include examples")
    use_analogies: bool = Field(default=False, description="Whether to use analogies")


class OrchestrationRequest(BaseModel):
    user_info: UserInfo
    chat_history: List[ChatMessage] = Field(..., description="Conversation history")
    current_message: str = Field(..., description="Current student message")
    teaching_style: Literal["Direct", "Socratic", "Visual", "Flipped"] = Field(
        default="Direct", description="Preferred teaching style"
    )
    emotional_state: Literal["Focused", "Anxious", "Confused", "Tired"] = Field(
        default="Focused", description="Student's current emotional state"
    )
    mastery_level: int = Field(default=5, ge=1, le=10, description="Mastery level (1-10)")


class OrchestrationResponse(BaseModel):
    tool_selected: str = Field(..., description="Name of the educational tool selected")
    extracted_parameters: Dict[str, Any] = Field(..., description="Parameters extracted from context")
    tool_response: Dict[str, Any] = Field(..., description="Response from the educational tool")
    reasoning: str = Field(..., description="Explanation of tool selection and parameter extraction")
