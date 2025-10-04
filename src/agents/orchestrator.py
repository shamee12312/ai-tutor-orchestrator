from typing import Dict, Any, TypedDict, Annotated, Literal
import os
import logging
from google import genai
from google.genai import types
from langgraph.graph import StateGraph, END
from src.schemas.tool_schemas import (
    OrchestrationRequest,
    OrchestrationResponse,
    UserInfo,
    ChatMessage,
    NoteMakerRequest,
    QuizGeneratorRequest,
    FlashcardGeneratorRequest,
    ConceptExplainerRequest,
)
from src.tools.educational_tools import EducationalToolsService

logger = logging.getLogger(__name__)


class OrchestratorState(TypedDict):
    request: OrchestrationRequest
    intent: str
    tool_name: str
    extracted_params: Dict[str, Any]
    tool_response: Dict[str, Any]
    reasoning: str
    error: str


class OrchestratorAgent:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            logger.warning("GEMINI_API_KEY not found. Orchestrator will use fallback logic.")
            self.llm = None
        else:
            self.llm = genai.Client(api_key=api_key)
            logger.info("Gemini AI initialized successfully")
        
        self.tools_service = EducationalToolsService()
        self.workflow = self._build_workflow()
    
    def _build_workflow(self):
        workflow = StateGraph(OrchestratorState)
        
        workflow.add_node("analyze_context", self._analyze_context)
        workflow.add_node("extract_parameters", self._extract_parameters)
        workflow.add_node("invoke_tool", self._invoke_tool)
        
        workflow.set_entry_point("analyze_context")
        workflow.add_edge("analyze_context", "extract_parameters")
        workflow.add_edge("extract_parameters", "invoke_tool")
        workflow.add_edge("invoke_tool", END)
        
        return workflow.compile()
    
    def _analyze_context(self, state: OrchestratorState) -> Dict[str, Any]:
        logger.info("Analyzing context and determining tool selection")
        request = state["request"]
        message = request.current_message.lower()
        
        intent = "unknown"
        tool_name = "concept_explainer"
        reasoning_parts = []
        
        if any(keyword in message for keyword in ["notes", "note", "summary", "summarize", "write down"]):
            intent = "note_making"
            tool_name = "note_maker"
            reasoning_parts.append("Detected note-taking intent from keywords: notes/summary")
        
        elif any(keyword in message for keyword in ["flashcard", "flash card", "memory card", "study card", "memorize", "memorization"]):
            intent = "flashcard_generation"
            tool_name = "flashcard_generator"
            reasoning_parts.append("Detected flashcard generation intent from keywords: flashcard/memorize")
        
        elif any(keyword in message for keyword in ["quiz", "test", "practice", "questions", "exercise"]):
            intent = "quiz_generation"
            tool_name = "quiz_generator"
            reasoning_parts.append("Detected quiz generation intent from keywords: quiz/practice/questions")
        
        elif any(keyword in message for keyword in ["explain", "what is", "how does", "help me understand", "confused about"]):
            intent = "concept_explanation"
            tool_name = "concept_explainer"
            reasoning_parts.append("Detected explanation intent from keywords: explain/understand/confused")
        
        else:
            reasoning_parts.append("No specific keywords detected, defaulting to concept explanation")
        
        if request.emotional_state == "Confused":
            reasoning_parts.append("Student is confused - will simplify content")
        elif request.emotional_state == "Anxious":
            reasoning_parts.append("Student is anxious - will provide supportive, encouraging content")
        
        reasoning = " | ".join(reasoning_parts)
        
        return {
            "intent": intent,
            "tool_name": tool_name,
            "reasoning": reasoning
        }
    
    def _extract_parameters(self, state: OrchestratorState) -> Dict[str, Any]:
        logger.info(f"Extracting parameters for tool: {state['tool_name']}")
        request = state["request"]
        message = request.current_message
        
        if self.llm:
            params = self._extract_with_llm(state)
        else:
            params = self._extract_with_heuristics(state)
        
        heuristic_params = self._extract_with_heuristics(state)
        
        for key, value in params.items():
            if value is None or value == "":
                if key in heuristic_params:
                    params[key] = heuristic_params[key]
                    logger.info(f"Filled missing parameter '{key}' with heuristic value: {heuristic_params[key]}")
        
        params["teaching_style"] = request.teaching_style
        params["emotional_state"] = request.emotional_state
        params["mastery_level"] = request.mastery_level
        
        return {"extracted_params": params}
    
    def _extract_with_heuristics(self, state: OrchestratorState) -> Dict[str, Any]:
        request = state["request"]
        message = request.current_message
        tool_name = state["tool_name"]
        
        import re
        clean_message = message.strip()
        sentences = re.split(r'[.!?]+', clean_message)
        first_sentence = sentences[0].strip() if sentences else clean_message
        words = first_sentence.split()
        
        topic = "general topic"
        for i, word in enumerate(words):
            if word.lower() in ["about", "on", "with", "for", "in"]:
                if i + 1 < len(words):
                    topic_words = []
                    for j in range(i + 1, len(words)):
                        clean_word = re.sub(r'[^\w\s-]', '', words[j])
                        if clean_word and clean_word.lower() not in ["and", "the", "a", "an", "or", "but"]:
                            topic_words.append(clean_word)
                        else:
                            break
                    if topic_words:
                        topic = " ".join(topic_words)
                    break
        
        if topic == "general topic":
            for keyword in ["struggling", "confused", "help", "explain", "practice", "notes", "quiz", "test"]:
                if keyword in message.lower():
                    idx = message.lower().find(keyword)
                    remaining = message[idx + len(keyword):].strip()
                    if remaining:
                        match = re.match(r'^(?:with|on|about)?\s+([a-zA-Z\s-]+?)(?:[.!?,]|$)', remaining)
                        if match:
                            topic = match.group(1).strip()
                            break
        
        topic = re.sub(r'[^\w\s-]', '', topic).strip()
        
        subject = "general studies"
        subject_keywords = {
            "math": ["math", "calculus", "algebra", "geometry", "derivatives", "equations", "trigonometry"],
            "science": ["science", "physics", "chemistry", "biology", "atoms", "cells", "photosynthesis", "ecosystem"],
            "english": ["english", "literature", "writing", "grammar", "essay", "reading"],
            "history": ["history", "historical", "war", "civilization", "revolution"],
            "geography": ["geography", "water cycle", "climate", "earth", "continents"],
        }
        
        for subj, keywords in subject_keywords.items():
            if any(kw in message.lower() for kw in keywords):
                subject = subj
                break
        
        difficulty = "beginner"
        if request.mastery_level >= 7:
            difficulty = "advanced"
        elif request.mastery_level >= 4:
            difficulty = "intermediate"
        
        params = {
            "topic": topic if topic else "general topic",
            "subject": subject,
        }
        
        if tool_name == "quiz_generator":
            num_questions = 5
            question_types = ["multiple_choice"]
            
            if request.teaching_style == "Flipped":
                num_questions = 3
            elif request.teaching_style == "Socratic":
                question_types = ["short_answer"]
            elif request.teaching_style == "Direct":
                question_types = ["multiple_choice", "true_false"]
            
            if request.emotional_state == "Tired":
                num_questions = 3
            elif request.emotional_state == "Anxious":
                difficulty = "beginner" if difficulty != "beginner" else difficulty
                num_questions = 3
            
            params.update({
                "difficulty": difficulty,
                "num_questions": num_questions,
                "question_types": question_types
            })
        elif tool_name == "flashcard_generator":
            flashcard_difficulty = "medium"
            if request.mastery_level >= 7:
                flashcard_difficulty = "hard"
            elif request.mastery_level <= 3:
                flashcard_difficulty = "easy"
            
            count = 5
            include_examples = True
            
            if request.teaching_style == "Flipped":
                count = max(3, count - 2)
            elif request.teaching_style == "Visual":
                include_examples = True
            
            if request.emotional_state == "Tired":
                count = 3
                include_examples = False
                flashcard_difficulty = "easy"
            elif request.emotional_state == "Anxious":
                flashcard_difficulty = "easy"
                count = 3
            elif request.emotional_state == "Focused":
                if request.mastery_level >= 7:
                    count = 10
            
            params.update({
                "count": count,
                "difficulty": flashcard_difficulty,
                "include_examples": include_examples
            })
        elif tool_name == "note_maker":
            note_style = "structured"
            include_examples = True
            include_analogies = False
            
            if request.teaching_style == "Visual":
                note_style = "bullet_points"
                include_analogies = True
            elif request.teaching_style == "Direct":
                note_style = "outline"
                include_examples = True
            elif request.teaching_style == "Socratic":
                note_style = "narrative"
                include_analogies = True
            elif request.teaching_style == "Flipped":
                note_style = "structured"
                include_examples = True
            
            if request.emotional_state == "Confused":
                note_style = "bullet_points"
                include_examples = True
            elif request.emotional_state == "Tired":
                note_style = "bullet_points"
                include_examples = False
            elif request.emotional_state == "Anxious":
                note_style = "structured"
                include_examples = True
            
            params.update({
                "note_taking_style": note_style,
                "include_examples": include_examples,
                "include_analogies": include_analogies
            })
        elif tool_name == "concept_explainer":
            depth = "detailed"
            include_examples = True
            use_analogies = False
            
            if request.emotional_state == "Confused":
                depth = "brief"
                include_examples = True
                use_analogies = True
            elif request.emotional_state == "Tired":
                depth = "brief"
                include_examples = False
            elif request.emotional_state == "Anxious":
                depth = "detailed"
                include_examples = True
                use_analogies = False
            elif request.emotional_state == "Focused":
                if request.mastery_level >= 7:
                    depth = "comprehensive"
            
            if request.teaching_style == "Visual":
                use_analogies = True
                include_examples = True
            elif request.teaching_style == "Socratic":
                use_analogies = True
                depth = "detailed"
            elif request.teaching_style == "Direct":
                use_analogies = False
                include_examples = True
            elif request.teaching_style == "Flipped":
                depth = "brief"
                include_examples = True
            
            params.update({
                "concept": topic,
                "explanation_depth": depth,
                "include_examples": include_examples,
                "use_analogies": use_analogies
            })
        
        return params
    
    def _extract_with_llm(self, state: OrchestratorState) -> Dict[str, Any]:
        request = state["request"]
        tool_name = state["tool_name"]
        
        chat_history_str = "\n".join([
            f"{msg.role}: {msg.content}" for msg in request.chat_history[-5:]
        ])
        
        system_prompt = f"""You are a parameter extraction agent for an AI tutoring system.
Given a student's message and conversation history, extract parameters needed for the {tool_name} tool.

Student Profile:
- Grade Level: {request.user_info.grade_level}
- Mastery Level: {request.mastery_level}/10
- Emotional State: {request.emotional_state}
- Teaching Style: {request.teaching_style}

Recent Conversation:
{chat_history_str}

Current Message: {request.current_message}

Extract the following as a JSON object:
- topic: Main topic/concept
- subject: Academic subject (math, science, english, history, etc.)
"""
        
        if tool_name == "quiz_generator":
            system_prompt += """
- difficulty: beginner/intermediate/advanced (based on mastery level and context)
- num_questions: number of questions (default 5)
"""
        elif tool_name == "flashcard_generator":
            system_prompt += """
- count: number of flashcards (default 5, max 20)
- difficulty: easy/medium/hard (based on mastery level)
- include_examples: true/false
"""
        elif tool_name == "note_maker":
            system_prompt += """
- note_taking_style: outline/bullet_points/narrative/structured
- include_examples: true/false
- include_analogies: true/false
"""
        elif tool_name == "concept_explainer":
            system_prompt += """
- concept: The specific concept to explain
- explanation_depth: brief/detailed/comprehensive
- include_examples: true/false
- use_analogies: true/false
"""
        
        system_prompt += "\nReturn ONLY a valid JSON object with these fields."
        
        try:
            if self.llm is None:
                return self._extract_with_heuristics(state)
            
            import json
            
            response = self.llm.models.generate_content(
                model="gemini-2.0-flash-exp",
                contents=[
                    types.Content(
                        role="user",
                        parts=[types.Part(text=f"{system_prompt}\n\nUser message: {request.current_message}")]
                    )
                ],
                config=types.GenerateContentConfig(
                    temperature=0.7,
                    response_mime_type="application/json"
                )
            )
            
            content = response.text
            if content:
                params = json.loads(content)
                if isinstance(params, list) and len(params) > 0:
                    params = params[0]
                logger.info(f"Gemini extracted parameters: {params}")
                return params
            else:
                raise ValueError("Empty response from Gemini")
            
        except Exception as e:
            logger.warning(f"Gemini extraction failed: {e}. Falling back to heuristics.")
            return self._extract_with_heuristics(state)
    
    def _invoke_tool(self, state: OrchestratorState) -> Dict[str, Any]:
        logger.info(f"Invoking tool: {state['tool_name']}")
        request = state["request"]
        tool_name = state["tool_name"]
        params = state["extracted_params"]
        
        try:
            base_params = {
                "user_info": request.user_info,
                "chat_history": request.chat_history,
            }
            base_params.update(params)
            
            if tool_name == "note_maker":
                tool_request = NoteMakerRequest(**base_params)
                response = self.tools_service.generate_notes(tool_request)
            elif tool_name == "quiz_generator":
                tool_request = QuizGeneratorRequest(**base_params)
                response = self.tools_service.generate_quiz(tool_request)
            elif tool_name == "flashcard_generator":
                flashcard_params = {
                    "user_info": request.user_info,
                    "topic": params.get("topic", "general topic"),
                    "subject": params.get("subject", "general studies"),
                    "count": params.get("count", 5),
                    "difficulty": params.get("difficulty", "medium"),
                    "include_examples": params.get("include_examples", True)
                }
                tool_request = FlashcardGeneratorRequest(**flashcard_params)
                response = self.tools_service.generate_flashcards(tool_request)
            elif tool_name == "concept_explainer":
                tool_request = ConceptExplainerRequest(**base_params)
                response = self.tools_service.explain_concept(tool_request)
            else:
                raise ValueError(f"Unknown tool: {tool_name}")
            
            return {
                "tool_response": response,
                "error": ""
            }
            
        except Exception as e:
            logger.error(f"Tool invocation failed: {e}")
            return {
                "tool_response": {},
                "error": str(e)
            }
    
    def orchestrate(self, request: OrchestrationRequest) -> OrchestrationResponse:
        logger.info(f"Orchestrating request for student: {request.user_info.name}")
        
        initial_state: OrchestratorState = {
            "request": request,
            "intent": "",
            "tool_name": "",
            "extracted_params": {},
            "tool_response": {},
            "reasoning": "",
            "error": ""
        }
        
        final_state = self.workflow.invoke(initial_state)
        
        if final_state["error"]:
            logger.error(f"Orchestration error: {final_state['error']}")
        
        return OrchestrationResponse(
            tool_selected=final_state["tool_name"],
            extracted_parameters=final_state["extracted_params"],
            tool_response=final_state["tool_response"],
            reasoning=final_state["reasoning"]
        )
