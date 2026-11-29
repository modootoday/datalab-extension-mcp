import { normalizeAppName } from "@modootoday/datalab-extension-app-mcp-core";

import { frameMcpResponse, type McpHttpResponse } from "./mcp-http.js";
import type { AppBook } from "./pairing/index.js";

const CODE_APP_NOT_APPROVED = -32001;

const WAITING_TEXT =
  "This AI app is waiting for approval in the Datalab side panel. Approve it there, then call again.";
const REFUSED_TEXT =
  "This AI app was refused in the Datalab side panel. Restart the connector to be asked again.";
const MISSING_APP_TEXT =
  "This AI app did not send its name header (x-datalab-mcp-app). Update the DataLab connector and reconnect so it can be approved in the side panel.";

/**
 * Holds a tool call from an unapproved or unnamed AI app.
 *
 * Named apps are noted for the panel on every call; only tools/call is held.
 * Calls without a valid app name header cannot execute tools in pairing mode.
 */
export function gateMcpApp(
  apps: AppBook | undefined,
  nameHeader: string | undefined,
  body: unknown,
  accept: string | undefined,
): McpHttpResponse | null {
  if (apps === undefined) return null;
  const request = (typeof body === "object" && body !== null ? body : {}) as {
    id?: unknown;
    method?: unknown;
  };
  const name = normalizeAppName(nameHeader);
  if (name === null) {
    if (request.method !== "tools/call") return null;
    return frameMcpResponse(
      {
        jsonrpc: "2.0",
        id: request.id ?? null,
        error: {
          code: CODE_APP_NOT_APPROVED,
          message: MISSING_APP_TEXT,
        },
      },
      accept,
    );
  }
  const standing = apps.see(name);
  if (standing === "approved") return null;
  if (request.method !== "tools/call") return null;
  return frameMcpResponse(
    {
      jsonrpc: "2.0",
      id: request.id ?? null,
      error: {
        code: CODE_APP_NOT_APPROVED,
        message: standing === "refused" ? REFUSED_TEXT : WAITING_TEXT,
      },
    },
    accept,
  );
}
