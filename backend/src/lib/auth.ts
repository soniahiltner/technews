import "dotenv/config";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { getFrontendOrigins } from "./frontend-origins.js";
import { prisma } from "./prisma.js";

const frontendOrigins = getFrontendOrigins();

export const auth = betterAuth({
  basePath: "/api/auth",
  trustedOrigins: frontendOrigins,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
});
