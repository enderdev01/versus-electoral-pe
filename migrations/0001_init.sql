-- CreateTable
CREATE TABLE "Candidato" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "partido" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "eleccion" TEXT NOT NULL DEFAULT 'presidencial-2026',
    "ambito" TEXT,
    "estado" TEXT,
    "hojaVidaId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Noticia" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "fuente" TEXT NOT NULL,
    "gravedad" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "candidatoId" INTEGER NOT NULL,
    "fechaNoticia" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Noticia_candidatoId_fkey" FOREIGN KEY ("candidatoId") REFERENCES "Candidato" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Candidato_slug_key" ON "Candidato"("slug");

-- CreateIndex
CREATE INDEX "Candidato_eleccion_idx" ON "Candidato"("eleccion");

-- CreateIndex
CREATE INDEX "Candidato_eleccion_ambito_idx" ON "Candidato"("eleccion", "ambito");

-- CreateIndex
CREATE UNIQUE INDEX "Noticia_url_key" ON "Noticia"("url");

-- CreateIndex
CREATE INDEX "Noticia_candidatoId_idx" ON "Noticia"("candidatoId");

-- CreateIndex
CREATE INDEX "Noticia_gravedad_idx" ON "Noticia"("gravedad");

-- CreateIndex
CREATE INDEX "Noticia_tipo_idx" ON "Noticia"("tipo");

