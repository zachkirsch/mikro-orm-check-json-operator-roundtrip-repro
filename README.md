# CHECK using a JSON `->>` operator is mis-introspected as an enum, corrupting the column (postgres)

A CHECK constraint that uses the JSON `->>` operator is read back by introspection as a completely different expression, and the referenced JSON column is mis-detected as a native enum. After creating the schema from the entities, `getUpdateSchemaSQL()` (`schema:update`) is non-empty, and the column's type is wrong.

## Repro

```
# terminal 1
docker compose up

# terminal 2
npm install
npm run repro
```

Output:

```
=== schema:update against an in-sync database (expected: empty) ===

alter table "widget" drop constraint "name_matches_data";
alter table "widget" add constraint "name_matches_data" check (name = data->>'name');

=== introspected check ===
name_matches_data: "data" in ('name')

=== introspected 'data' column ===
mappedType=EnumType, enumItems=["name"]
```

The entity check is `name = data->>'name'`, but introspection reads it as `"data" in ('name')` — a different, wrong expression — and from that it infers the `data` column is a native enum (`mappedType=EnumType`, `enumItems: ["name"]`) instead of `JsonType`. So `schema:update` both re-creates the check and would treat the JSON column as an enum.

## Versions

`@mikro-orm/*@next` (7.1.4-dev.0), Postgres 17.
