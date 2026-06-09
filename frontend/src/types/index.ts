export type TransactionType = "income" | "expense";

export type TimelinePeriod = "day" | "week" | "month";

export interface User {
  id: number;
  email: string;
  name: string;
}

export interface Category {
  id: number;
  name: string;
  parent_id: number | null;
  children: Category[];
}

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: string;
  category_id: number;
  subcategory_id: number | null;
  date_time: string;
  note: string | null;
  category: { id: number; name: string };
  subcategory: { id: number; name: string } | null;
}

export interface MonthlyReport {
  year: number;
  month: number;
  total_income: string;
  total_spending: string;
  net: string;
  top_categories: {
    category_id: number;
    category_name: string;
    total: string;
    percentage: number;
  }[];
  previous_month_spending: string | null;
  spending_change_percent: number | null;
}
