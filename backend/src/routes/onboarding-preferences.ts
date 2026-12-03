import { Router } from "express";
import {
  getOnboardingPreferences,
  updateOnboardingPreferences,
} from "../controllers/preferences/onboarding-preferences.controller.js";
import { requireSession } from "../middleware/require-session.js";

export const onboardingPreferencesRouter = Router();

onboardingPreferencesRouter.get("/onboarding", requireSession, getOnboardingPreferences);
onboardingPreferencesRouter.put("/onboarding", requireSession, updateOnboardingPreferences);
