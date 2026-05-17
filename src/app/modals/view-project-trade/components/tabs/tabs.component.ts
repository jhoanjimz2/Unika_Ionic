import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule }                           from '@angular/common';

type TabType = 'price' | 'info' | 'open-orders' | 'closed-orders';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
  imports: [CommonModule]
})
export class TabsComponent {
  @Input() activeTab: TabType = 'price';
  @Output() tabChange = new EventEmitter<TabType>();

  selectTab(tab: TabType): void {
    this.tabChange.emit(tab);
  }
}
