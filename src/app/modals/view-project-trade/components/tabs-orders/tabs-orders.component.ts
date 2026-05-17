import { Component, EventEmitter, Input, Output } from '@angular/core';

type TabType = 'open-orders' | 'closed-orders';


@Component({
  selector: 'app-tabs-orders',
  templateUrl: './tabs-orders.component.html',
  styleUrls: ['./tabs-orders.component.scss'],
})
export class TabsOrdersComponent  {
  @Input() activeTab: TabType = 'closed-orders';
  @Output() tabChange = new EventEmitter<TabType>();

  selectTab(tab: TabType): void {
    this.tabChange.emit(tab);
  }
}
