import type { OrchestrationRequest, OrchestrationResponse } from '../types';

export const orchestrateRequest = async (
  request: OrchestrationRequest
): Promise<OrchestrationResponse> => {
  const response = await fetch(`/api/v1/orchestrate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`);
  }

  return response.json();
};

export const healthCheck = async (): Promise<{ status: string }> => {
  const response = await fetch(`/api/v1/health`);
  return response.json();
};
