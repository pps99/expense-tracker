export interface Expense {
    id: string;
    title: string;
    amount: number;
    category: string;
    date: Date;
    description?: string;
}

export interface CategorySummary {
    category: string;
    total: number;
    count: number;
    percentage: number;
}

export interface MonthlyData {
    month: string;
    total: number;
    expenses: Expense[];
}

export const EXPENSE_CATEGORIES = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Healthcare',
    'Education',
    'Travel',
    'Other'
] as const;

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];
