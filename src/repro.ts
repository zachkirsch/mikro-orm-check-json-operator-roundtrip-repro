import { DatabaseSchema, MikroORM } from "@mikro-orm/postgresql";

import config from "./mikro-orm.config.ts";

void (async () => {
  const orm = await MikroORM.init(config);

  // Build the schema directly from the entity metadata.
  await orm.schema.refresh();

  // The database now matches the entities exactly, so this should be empty.
  const sql = (await orm.schema.getUpdateSchemaSQL()).trim();
  console.log("=== schema:update against an in-sync database (expected: empty) ===\n");
  console.log(sql || "(empty)");

  const introspected = await DatabaseSchema.create(
    orm.em.getConnection(),
    orm.em.getPlatform(),
    orm.config,
  );
  const table = introspected.getTable("widget")!;

  console.log("\n=== introspected check ===");
  for (const check of table.getChecks()) {
    console.log(`${check.name}: ${check.expression}`);
  }

  console.log("\n=== introspected 'data' column ===");
  const data = table.getColumns().find((c) => c.name === "data")!;
  console.log(
    `mappedType=${data.mappedType?.constructor.name}, enumItems=${JSON.stringify(data.enumItems)}`,
  );

  await orm.close();
})();
