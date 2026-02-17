import { JsonCollection } from "@/lib/data/json-adapter";
import { Supplier } from "@/lib/types";

class SuppliersCollection extends JsonCollection<Supplier> {
  constructor() {
    super("data/suppliers.json");
  }
}

export const suppliersData = new SuppliersCollection();
