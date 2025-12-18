import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Expense, CategorySummary, MonthlyData } from '../models/expense.model';

@Injectable({
    providedIn: 'root'
})
export class ExpenseService {
    private readonly STORAGE_KEY = 'expense-tracker-data';
    private expensesSubject = new BehaviorSubject<Expense[]>(this.loadFromStorage());

    expenses$: Observable<Expense[]> = this.expensesSubject.asObservable();

    constructor() { }

    private loadFromStorage(): Expense[] {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            if (data) {
                const expenses = JSON.parse(data);
                return expenses.map((e: any) => ({
                    ...e,
                    date: new Date(e.date)
                }));
            }
        } catch (error) {
            console.error('Error loading expenses from storage:', error);
        }
        return this.getInitialExpenses();
    }

    private saveToStorage(expenses: Expense[]): void {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(expenses));
        } catch (error) {
            console.error('Error saving expenses to storage:', error);
        }
    }

    private getInitialExpenses(): Expense[] {
        const today = new Date();
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());

        return [
            {
                id: this.generateId(),
                title: 'Grocery Shopping',
                amount: 125.50,
                category: 'Food & Dining',
                date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2),
                description: 'Weekly groceries at supermarket'
            },
            {
                id: this.generateId(),
                title: 'Gas Station',
                amount: 65.00,
                category: 'Transportation',
                date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5),
                description: 'Fuel for car'
            },
            {
                id: this.generateId(),
                title: 'Netflix Subscription',
                amount: 15.99,
                category: 'Entertainment',
                date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 8),
                description: 'Monthly streaming service'
            },
            {
                id: this.generateId(),
                title: 'Electricity Bill',
                amount: 89.99,
                category: 'Bills & Utilities',
                date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10),
                description: 'Monthly electricity payment'
            },
            {
                id: this.generateId(),
                title: 'Restaurant Dinner',
                amount: 78.50,
                category: 'Food & Dining',
                date: lastMonth,
                description: 'Dinner with friends'
            },
            {
                id: this.generateId(),
                title: 'Online Course',
                amount: 199.00,
                category: 'Education',
                date: lastMonth,
                description: 'Web development course'
            }
        ];
    }

    getExpenses(): Observable<Expense[]> {
        return this.expenses$;
    }

    addExpense(expense: Omit<Expense, 'id'>): void {
        const newExpense: Expense = {
            ...expense,
            id: this.generateId()
        };

        const currentExpenses = this.expensesSubject.value;
        const updatedExpenses = [newExpense, ...currentExpenses];
        this.expensesSubject.next(updatedExpenses);
        this.saveToStorage(updatedExpenses);
    }

    updateExpense(id: string, expense: Partial<Expense>): void {
        const currentExpenses = this.expensesSubject.value;
        const updatedExpenses = currentExpenses.map(e =>
            e.id === id ? { ...e, ...expense } : e
        );
        this.expensesSubject.next(updatedExpenses);
        this.saveToStorage(updatedExpenses);
    }

    deleteExpense(id: string): void {
        const currentExpenses = this.expensesSubject.value;
        const updatedExpenses = currentExpenses.filter(e => e.id !== id);
        this.expensesSubject.next(updatedExpenses);
        this.saveToStorage(updatedExpenses);
    }

    getTotalExpenses(): Observable<number> {
        return this.expenses$.pipe(
            map(expenses => expenses.reduce((sum, exp) => sum + exp.amount, 0))
        );
    }

    getCategorySummary(): Observable<CategorySummary[]> {
        return this.expenses$.pipe(
            map(expenses => {
                const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
                const categoryMap = new Map<string, { total: number; count: number }>();

                expenses.forEach(expense => {
                    const current = categoryMap.get(expense.category) || { total: 0, count: 0 };
                    categoryMap.set(expense.category, {
                        total: current.total + expense.amount,
                        count: current.count + 1
                    });
                });

                return Array.from(categoryMap.entries())
                    .map(([category, data]) => ({
                        category,
                        total: data.total,
                        count: data.count,
                        percentage: total > 0 ? (data.total / total) * 100 : 0
                    }))
                    .sort((a, b) => b.total - a.total);
            })
        );
    }

    getMonthlyData(): Observable<MonthlyData[]> {
        return this.expenses$.pipe(
            map(expenses => {
                const monthMap = new Map<string, Expense[]>();

                expenses.forEach(expense => {
                    const monthKey = `${expense.date.getFullYear()}-${String(expense.date.getMonth() + 1).padStart(2, '0')}`;
                    const monthExpenses = monthMap.get(monthKey) || [];
                    monthMap.set(monthKey, [...monthExpenses, expense]);
                });

                return Array.from(monthMap.entries())
                    .map(([month, expenses]) => ({
                        month: this.formatMonth(month),
                        total: expenses.reduce((sum, exp) => sum + exp.amount, 0),
                        expenses
                    }))
                    .sort((a, b) => b.month.localeCompare(a.month));
            })
        );
    }

    private formatMonth(monthKey: string): string {
        const [year, month] = monthKey.split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }

    private generateId(): string {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    clearAllData(): void {
        const initialExpenses = this.getInitialExpenses();
        this.expensesSubject.next(initialExpenses);
        this.saveToStorage(initialExpenses);
    }
}
