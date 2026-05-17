import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

type TabType = 'trade' | 'analytics' | 'info' | 'orders';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class TabsComponent {
  @Input() activeTab: TabType = 'trade';
  @Output() tabChange = new EventEmitter<TabType>();

  selectTab(tab: TabType): void {
    this.tabChange.emit(tab);
  }
}
