import { Router } from "express";
import {
  getAccountDeletion,
  requestAccountDeletionController,
} from "../controllers/account-deletion.controller.js";
import { requireSession } from "../middleware/require-session.js";

export const accountDeletionRouter = Router();

accountDeletionRouter.get("/", requireSession, getAccountDeletion);
accountDeletionRouter.post("/", requireSession, requestAccountDeletionController);
