// Central API Client — switches cleanly between Local TEST backend and live Google Apps Script URL.
// Configure VITE_GAS_API_URL in Cloudflare environment variables (or .env) when deploying against Google Sheets.

import { generateRequestId } from './crypto';
import { getStoredSessionId, handleLocalRequest, setStoredSessionId } from './localTestBackend';
import type { ApiRequest, ApiResponse, PortalCode } from '../types/eos';

const GAS_API_URL = (import.meta.env.VITE_GAS_API_URL as string | undefined)?.trim() || '';

export const isRemoteGasMode = Boolean(GAS_API_URL);

export async function callApi<T = unknown>(
  action: string,
  portal: PortalCode,
  payload: Record<string, unknown> = {},
  options?: { idempotencyKey?: string; recordId?: string; expectedVersion?: number },
): Promise<ApiResponse<T>> {
  const req: ApiRequest = {
    requestId: generateRequestId('REQ'),
    sessionId: getStoredSessionId(),
    idempotencyKey: options?.idempotencyKey,
    action,
    portal,
    payload,
    recordId: options?.recordId,
    expectedVersion: options?.expectedVersion,
  };

  if (!GAS_API_URL) {
    return handleLocalRequest<T>(req);
  }

  try {
    const res = await fetch(GAS_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // avoids CORS preflight on Apps Script
      body: JSON.stringify(req),
    });
    if (!res.ok) {
      return {
        ok: false,
        status: 'ERROR',
        message: `Server returned HTTP ${res.status}.`,
        serverTime: new Date().toISOString(),
      };
    }
    const json = (await res.json()) as ApiResponse<T>;

    // Persist or clear session ID for remote Google Apps Script backend
    if (action === 'AUTH_LOGIN' && json.ok && json.data) {
      const dataObj = json.data as { session?: { sessionId?: string } };
      if (dataObj.session?.sessionId) {
        setStoredSessionId(dataObj.session.sessionId);
      }
    } else if (action === 'AUTH_LOGOUT' || (action === 'AUTH_ME' && !json.ok)) {
      setStoredSessionId(null);
    }

    return json;
  } catch (err) {
    return {
      ok: false,
      status: 'ERROR',
      message: err instanceof Error ? err.message : 'Network error reaching central API.',
      serverTime: new Date().toISOString(),
    };
  }
}
