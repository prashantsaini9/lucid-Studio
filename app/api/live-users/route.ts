import { NextResponse } from "next/server";

// Define a global variable to persist memory across hot-reloads in development
// and act as an in-memory store in production (Note: on Vercel serverless, 
// this is isolated per instance, but it works without any external DB).
declare global {
  var activeSessions: Map<string, number> | undefined;
}

if (!global.activeSessions) {
  global.activeSessions = new Map<string, number>();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json({ error: "No session ID" }, { status: 400 });
    }

    const now = Date.now();
    
    // Update the last active timestamp for this session
    global.activeSessions!.set(sessionId, now);

    // Clean up inactive sessions (users who closed the tab or disconnected for > 15 seconds)
    for (const [key, lastPing] of global.activeSessions!.entries()) {
      if (now - lastPing > 15000) {
        global.activeSessions!.delete(key);
      }
    }

    // The dynamic live calculation of real active connections
    const liveCount = global.activeSessions!.size;

    return NextResponse.json({ liveCount });
  } catch (err) {
    return NextResponse.json({ liveCount: global.activeSessions?.size || 1 });
  }
}
