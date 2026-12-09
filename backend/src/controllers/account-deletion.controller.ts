import type { Request, Response } from "express";
import { HttpError } from "../errors/http-error.js";
import { getAuthenticatedUserId } from "../middleware/require-session.js";
import { accountDeletionRequestSchema } from "../schemas/account-deletion.js";
import {
  getAccountDeletionStatus,
  requestAccountDeletion,
} from "../services/account-deletion.service.js";

export async function getAccountDeletion(_req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  res.status(200).json(await getAccountDeletionStatus(userId));
}

export async function requestAccountDeletionController(
  req: Request,
  res: Response,
) {
  const values = accountDeletionRequestSchema.parse(req.body);
  if (values.confirmation !== "DELETE") {
    throw new HttpError(400, "Explicit deletion confirmation required.");
  }

  const userId = getAuthenticatedUserId(res);
  const status = await requestAccountDeletion(userId);
  res.status(200).json(status);
}
