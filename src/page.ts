/** The page for people: what the server does and the steps for each assistant. */
export const CONNECT_PAGE = 'https://afrirate.statotec.com/ai-assistants';

/**
 * A person who opened the MCP address in a browser, as opposed to an MCP client.
 * Browsers ask for text/html on a GET; a Streamable HTTP client asks for
 * text/event-stream and must keep getting the 405 that says there is no stream.
 */
export function isBrowserVisit(method: string | undefined, accept: string | undefined): boolean {
  if (method !== 'GET' || !accept) return false;
  const types = accept.toLowerCase().split(',').map((part) => part.split(';')[0]!.trim());
  return types.includes('text/html') && !types.includes('text/event-stream');
}
