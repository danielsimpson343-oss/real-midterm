import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { isAllowedAuthPath } from "@/lib/auth-allowlist";

const handler = toNextJsHandler(auth);

function notFound() {
  return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain" } });
}

export async function GET(request: Request) {
  return isAllowedAuthPath("GET", new URL(request.url).pathname) ? handler.GET(request) : notFound();
}

export async function POST(request: Request) {
  return isAllowedAuthPath("POST", new URL(request.url).pathname) ? handler.POST(request) : notFound();
}
