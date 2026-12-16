-- CreateTable
CREATE TABLE "feature_flags" (
    "id" UUID NOT NULL,
    "blog_id" UUID NOT NULL,
    "key" VARCHAR(60) NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "updated_by" VARCHAR(120),
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "feature_flags_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "feature_flags_blog_id_key_key" ON "feature_flags"("blog_id", "key");
