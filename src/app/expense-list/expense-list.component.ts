import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Expense } from '../models/expense.model';
@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './expense-list.component.html',
  styleUrl: './expense-list.component.css'
})
export class ExpenseListComponent {
  @Input() expenses: Expense[] = [];
  @Output() deleteExpense = new EventEmitter<string>();

  getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'Food & Dining': '🍔',
      'Transportation': '🚗',
      'Shopping': '🛍️',
      'Entertainment': '🎬',
      'Bills & Utilities': '💡',
      'Healthcare': '⚕️',
      'Education': '📚',
      'Travel': '✈️',
      'Other': '📦'
    };
    return icons[category] || '💰';
  }

  formatDate(date: Date): string {
    const today = new Date();
    const expenseDate = new Date(date);
    const diffTime = Math.abs(today.getTime() - expenseDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return expenseDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: expenseDate.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
    });
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to delete this expense?')) {
      this.deleteExpense.emit(id);
    }
  }
}