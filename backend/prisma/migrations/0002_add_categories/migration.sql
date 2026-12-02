-- CreateTable
CREATE TABLE "category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_interest" (
    "userId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_interest_pkey" PRIMARY KEY ("userId", "categoryId")
);

-- CreateIndex
CREATE UNIQUE INDEX "category_name_key" ON "category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "category_slug_key" ON "category"("slug");

-- CreateIndex
CREATE INDEX "user_interest_categoryId_idx" ON "user_interest"("categoryId");

-- CreateUniqueIndex
CREATE UNIQUE INDEX "user_interest_userId_isPrimary_key"
ON "user_interest"("userId")
WHERE "isPrimary" = true;

-- AddForeignKey
ALTER TABLE "user_interest"
ADD CONSTRAINT "user_interest_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_interest"
ADD CONSTRAINT "user_interest_categoryId_fkey"
FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed initial categories
INSERT INTO "category" ("id", "name", "slug", "description", "active", "updatedAt")
VALUES
    ('inteligencia-artificial', 'Inteligencia artificial', 'inteligencia-artificial', 'Noticias sobre modelos, investigación, aprendizaje automático, asistentes y aplicaciones prácticas de IA.', true, CURRENT_TIMESTAMP),
    ('desarrollo-software', 'Desarrollo de software', 'desarrollo-software', 'Ingeniería, lenguajes, frameworks, herramientas, buenas prácticas y prácticas de programación.', true, CURRENT_TIMESTAMP),
    ('ciberseguridad', 'Ciberseguridad', 'ciberseguridad', 'Vulnerabilidades, amenazas, privacidad, incidentes, protección de sistemas y seguridad digital.', true, CURRENT_TIMESTAMP),
    ('movil', 'Móvil', 'movil', 'Desarrollo y evolución de aplicaciones, sistemas operativos y dispositivos móviles.', true, CURRENT_TIMESTAMP),
    ('startups', 'Startups', 'startups', 'Empresas emergentes, financiación, lanzamientos, crecimiento, innovación y ecosistemas emprendedores.', true, CURRENT_TIMESTAMP),
    ('cloud', 'Cloud', 'cloud', 'Infraestructura, plataformas cloud, servicios gestionados, DevOps y arquitecturas distribuidas.', true, CURRENT_TIMESTAMP),
    ('datos', 'Datos', 'datos', 'Bases de datos, analítica, ingeniería de datos, almacenamiento, visualización y ciencia de datos.', true, CURRENT_TIMESTAMP),
    ('hardware', 'Hardware', 'hardware', 'Procesadores, chips, dispositivos, semiconductores, componentes y tendencias de electrónica.', true, CURRENT_TIMESTAMP),
    ('web3', 'Web3', 'web3', 'Blockchain, criptomonedas, activos digitales, protocolos descentralizados y aplicaciones web3.', true, CURRENT_TIMESTAMP),
    ('game-development', 'Game development', 'game-development', 'Desarrollo de videojuegos, motores, herramientas, plataformas, diseño técnico y tecnología de juegos.', true, CURRENT_TIMESTAMP);
