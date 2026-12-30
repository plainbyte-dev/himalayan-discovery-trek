import { makeRouteHandler } from "@keystatic/next/route-handler";
import { keystaticEnabled } from "@/lib/keystatic-enabled";
import config from "../../../../keystatic.config";

const handlers = makeRouteHandler({ config });
const notFound = () => new Response("Not found", { status: 404 });

export const GET = keystaticEnabled ? handlers.GET : notFound;
export const POST = keystaticEnabled ? handlers.POST : notFound;
