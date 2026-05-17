import { CommonModule }                           from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IonIcon }                                from "@ionic/angular/standalone";

export interface BarOption {
  id: string;
  label?: string;
  icon?: string;
}

@Component({
  selector: 'app-bar-select',
  templateUrl: './bar-select.component.html',
  styleUrls: ['./bar-select.component.scss'],
  imports: [
    IonIcon,
    CommonModule
  ]
})
export class BarSelectComponent {
  @Output() optionSelected = new EventEmitter<string>();
  @Input() selectedOption: string = 'info';

  options: BarOption[] = [
    { id: 'info', icon: 'alert-circle-outline' },
    { id: 'project', label: 'Project info' },
    { id: 'finance', label: 'Finance' },
    { id: 'earning', label: 'Earning Simulation' },
    { id: 'purchases', label: 'Last purchases' }
  ];

  selectOption(optionId: string): void {
    if ( optionId === "purchases" ) return;
    this.selectedOption = optionId;
    this.optionSelected.emit(optionId);
  }

  isSelected(optionId: string): boolean {
    return this.selectedOption === optionId;
  }
}
