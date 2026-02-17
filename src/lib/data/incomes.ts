import { JsonCollection } from "@/lib/data/json-adapter";
import { Income } from "@/lib/types";

class IncomesCollection extends JsonCollection<Income> {
  constructor() {
    super("data/incomes.json");
  }
}

export const incomesData = new IncomesCollection();
