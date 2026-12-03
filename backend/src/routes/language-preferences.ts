import { Router } from "express";
import {
  getLanguagePreference,
  updateLanguagePreference,
} from "../controllers/preferences/language-preferences.controller.js";
import { requireSession } from "../middleware/require-session.js";

export const languagePreferencesRouter = Router();

languagePreferencesRouter.get("/language", requireSession, getLanguagePreference);
languagePreferencesRouter.put("/language", requireSession, updateLanguagePreference);
