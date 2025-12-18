import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EXPENSE_CATEGORIES } from '../models/expense.model';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-form.component.html',
  styleUrl: './expense-form.component.css'
})
export class ExpenseFormComponent {
  @Output() expenseAdded = new EventEmitter<any>();

  categories = EXPENSE_CATEGORIES;

  formData = {
    title: '',
    amount: 0,
    category: '',
    dateString: new Date().toISOString().split('T')[0],
    description: ''
  };

  onSubmit(): void {
    const expense = {
      title: this.formData.title,
      amount: this.formData.amount,
      category: this.formData.category,
      date: new Date(this.formData.dateString),
      description: this.formData.description || undefined
    };

    this.expenseAdded.emit(expense);
    this.onReset();
  }

  onReset(): void {
    this.formData = {
      title: '',
      amount: 0,
      category: '',
      dateString: new Date().toISOString().split('T')[0],
      description: ''
    };
  }
}
