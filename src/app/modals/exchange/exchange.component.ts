import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonModule }                        from '@angular/common';
import { HeaderComponent }                     from 'src/app/components/header/header.component';
import { IonContent }                          from '@ionic/angular/standalone';
import { TabsComponent }                       from './components/tabs/tabs.component';
import { TradeComponent }                      from './components/trade/trade.component';
import { YourOrdersComponent }                 from './components/your-orders/your-orders.component';
import { ExchangeService }                     from 'src/app/services/exchange.service';

type TabType = 'trade' | 'analytics' | 'info' | 'orders';
type TypeOrder = 'buy' | 'sell';

@Component({
  selector: 'app-exchange',
  standalone: true,
  templateUrl: './exchange.component.html',
  styleUrls: ['./exchange.component.scss'],
  imports: [
    CommonModule,
    HeaderComponent,
    IonContent,
    TabsComponent,
    TradeComponent,
    YourOrdersComponent
  ]
})
export class ExchangeComponent implements OnInit {
  @ViewChild(TradeComponent) tradeComponent!: TradeComponent;

  // Parámetros de entrada que vienen del modal anterior
  @Input() initialProjectId?: string;
  @Input() initialOrderType?: TypeOrder;
  @Input() initialTab?: TabType;

  activeTab: TabType = 'trade';

  constructor(
    private exchangeService: ExchangeService
  ) {}

  ngOnInit() {
    this.exchangeService.loadAllProjects();

    // Establecer el tab inicial si se proporciona
    if (this.initialTab) {
      this.activeTab = this.initialTab;
    }
  }

  ngAfterViewInit() {
    // Configurar el proyecto y tipo de orden inicial en el componente trade
    if (this.tradeComponent && this.initialProjectId && this.initialOrderType) {
      setTimeout(() => {
        this.tradeComponent.setInitialProject(this.initialProjectId!, this.initialOrderType!);
      }, 100);
    }
  }

  onTabChange(tab: TabType): void {
    this.activeTab = tab;
  }

  action(tab: TabType) {
    this.activeTab = tab;
  }
}
