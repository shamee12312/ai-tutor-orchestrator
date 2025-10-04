from fastapi import APIRouter, HTTPException
from src.schemas.tool_schemas import OrchestrationRequest, OrchestrationResponse
from src.agents.orchestrator import OrchestratorAgent
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

orchestrator = OrchestratorAgent()


@router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "AI Tutor Orchestrator",
        "version": "1.0.0"
    }


@router.post("/orchestrate", response_model=OrchestrationResponse)
async def orchestrate_request(request: OrchestrationRequest):
    try:
        logger.info(f"Received orchestration request from student: {request.user_info.name}")
        logger.info(f"Current message: {request.current_message}")
        
        response = orchestrator.orchestrate(request)
        
        logger.info(f"Orchestration complete. Tool selected: {response.tool_selected}")
        
        return response
        
    except Exception as e:
        logger.error(f"Orchestration failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Orchestration failed: {str(e)}")


@router.get("/tools")
async def list_tools():
    return {
        "available_tools": [
            {
                "name": "note_maker",
                "description": "Generates structured notes on a topic based on student preferences",
                "parameters": ["topic", "subject", "note_taking_style", "include_examples", "include_analogies"]
            },
            {
                "name": "quiz_generator",
                "description": "Creates practice quizzes with various question types",
                "parameters": ["topic", "subject", "difficulty", "num_questions", "question_types"]
            },
            {
                "name": "concept_explainer",
                "description": "Provides detailed explanations of concepts",
                "parameters": ["concept", "subject", "explanation_depth", "include_examples", "use_analogies"]
            }
        ]
    }
