import { Check, Entity, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";

@Entity({ tableName: "widget" })
@Check({ name: "name_matches_data", expression: "name = data->>'name'" })
export class Widget {
  @PrimaryKey({ type: "number" })
  id!: number;

  @Property({ type: "string" })
  name!: string;

  @Property({ type: "json" })
  data!: unknown;
}
