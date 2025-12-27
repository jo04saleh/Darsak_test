import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerAuthRoutes } from "./auth";
import { registerAdminRoutes } from "./admin";
import { registerPublicApiRoutes } from "./api";

export async function registerRoutes(app: Express): Promise<Server> {
  registerAuthRoutes(app);
  registerAdminRoutes(app);
  registerPublicApiRoutes(app);
  registerChatRoutes(app);

  const httpServer = createServer(app);

  return httpServer;
}
