import { JsonCollection } from "@/lib/data/json-adapter";
import { Expense } from "@/lib/types";

class ExpensesCollection extends JsonCollection<Expense> {
  constructor() {
    super("data/expenses.json");
  }
}

export const expensesData = new ExpensesCollection();
