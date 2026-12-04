CREATE TABLE "ingredient_thread" (
	"ingredient_id" integer,
	"thread_id" uuid,
	CONSTRAINT "ingredient_thread_pkey" PRIMARY KEY("ingredient_id","thread_id")
);
--> statement-breakpoint
ALTER TABLE "ingredient_thread" ADD CONSTRAINT "ingredient_thread_ingredient_id_ingredient_id_fkey" FOREIGN KEY ("ingredient_id") REFERENCES "ingredient"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "ingredient_thread" ADD CONSTRAINT "ingredient_thread_thread_id_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "thread"("id") ON DELETE CASCADE;