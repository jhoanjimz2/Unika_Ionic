import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonIcon,
  IonInfiniteScroll,
  IonRefresher,
  ModalController,
} from '@ionic/angular/standalone';
import {
  IonInfiniteScrollContent,
  IonRefresherContent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';
import { AlertOrderComponent } from '../alert-order/alert-order.component';
import { ExchangeService } from 'src/app/services/exchange.service';
import { ToastrService } from 'ngx-toastr';
import {
  InfiniteScrollCustomEvent,
  RefresherCustomEvent,
} from '@ionic/angular';

type OrderFilterType = 'all' | 'buy' | 'sell';
type OrderStatusType = 'all' | 'active' | 'partial' | 'completed' | 'cancel';

interface Order {
  id: string;
  date: string;
  time: string;
  type: 'buy' | 'sell';
  tokenName: string;
  tokenSymbol: string;
  projectLogo?: string;
  orderAmount: string;
  priceLabel: string;
  price: string;
  orderValue: string;
  status: 'active' | 'partial' | 'completed' | 'cancel';
  progress: string;
  completedDate?: string;
  completedTime?: string;
}

@Component({
  selector: 'app-your-orders',
  templateUrl: './your-orders.component.html',
  styleUrls: ['./your-orders.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonIcon,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class YourOrdersComponent implements OnInit {
  @ViewChild(IonInfiniteScroll) infiniteScroll!: IonInfiniteScroll;

  selectedFilter: OrderFilterType = 'all';
  selectedStatus: OrderStatusType = 'all';

  orders: Order[] = [];
  isLoading = false;
  hasMoreData = true;

  private readonly ITEMS_PER_PAGE = 20;
  private currentOffset = 0;
  private totalOrders = 0;

  constructor(
    private modalCtrl: ModalController,
    private exchangeService: ExchangeService,
    private toastr: ToastrService,
  ) {
    addIcons({ trashOutline });
  }

  ngOnInit(): void {
    this.loadOrders(true);
  }

  get filteredOrders(): Order[] {
    return this.orders;
  }

  selectFilter(filter: OrderFilterType): void {
    this.selectedFilter = filter;
    this.resetAndReload();
  }

  selectStatus(status: OrderStatusType): void {
    this.selectedFilter = 'all';
    this.selectedStatus = status;
    this.resetAndReload();
  }

  private resetAndReload(): void {
    this.orders = [];
    this.currentOffset = 0;
    this.hasMoreData = true;
    this.loadOrders(true);
  }

  loadOrders(reset: boolean = false): void {
    if (this.isLoading) return;

    if (reset) {
      this.orders = [];
      this.currentOffset = 0;
      this.hasMoreData = true;
    }

    this.isLoading = true;

    const typeParam =
      this.selectedFilter === 'all' ? 'all' : this.selectedFilter;
    const statusParam =
      this.selectedStatus === 'all' ? 'all' : this.selectedStatus;

    this.exchangeService
      .getUserOrders(
        typeParam,
        statusParam,
        this.ITEMS_PER_PAGE,
        this.currentOffset,
      )
      .subscribe({
        next: (response) => {
          const newOrders = this.mapApiOrdersToOrders(response.data);

          if (reset) {
            this.orders = newOrders;
          } else {
            this.orders = [...this.orders, ...newOrders];
          }

          // Usar optional chaining y valores por defecto
          this.totalOrders = response.metadata?.total ?? response.total ?? 0;
          this.hasMoreData = this.orders.length < this.totalOrders;
          this.isLoading = false;
        },
        error: (error) => {
          this.toastr.error('Error loading orders', 'Error');
          this.isLoading = false;
          this.hasMoreData = false;
        },
      });
  }

  private mapApiOrdersToOrders(apiOrders: any[]): Order[] {
    return apiOrders.map((apiOrder: any) => {
      const amount = this.parseNumber(apiOrder.amount);
      const available = this.parseNumber(apiOrder.available);
      const maxPrice = this.parseNumber(apiOrder.maxPrice);
      const remaining = amount - available;
      const orderValue = amount * maxPrice;

      return {
        id: apiOrder.id || '',
        date: this.formatDate(apiOrder.createdAt),
        time: this.formatTime(apiOrder.createdAt),
        type: apiOrder.type || 'buy',
        tokenName: apiOrder.project?.name || 'Unknown',
        tokenSymbol: apiOrder.project?.initial || 'N/A',
        projectLogo: apiOrder.project?.logo || apiOrder.project?.logoUrl || '',
        orderAmount:
          apiOrder.type === 'buy' ? 'Buy order amount' : 'Sell order amount',
        priceLabel:
          apiOrder.type === 'buy' ? 'Max purchase price' : 'Min purchase price',
        price: `€ ${this.formatNumberWithDecimals(maxPrice, 5)}`,
        orderValue: `€/ATM ${this.formatNumberWithDecimals(orderValue, 5)}`,
        status: apiOrder.status || 'active',
        progress: `${this.formatNumberWithDecimals(remaining, 5)}/${this.formatNumberWithDecimals(amount, 5)}`,
        completedDate: apiOrder.completedAt
          ? this.formatDate(apiOrder.completedAt)
          : undefined,
        completedTime: apiOrder.completedAt
          ? this.formatTime(apiOrder.completedAt)
          : undefined,
      };
    });
  }

  private parseNumber(value: any): number {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  }

  private formatNumberWithDecimals(
    value: any,
    maxDecimals: number = 5,
  ): string {
    const numValue = this.parseNumber(value);
    return numValue.toFixed(maxDecimals).replace('.', ',');
  }

  onImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.style.display = 'none';
  }

  private formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}.${month}.${year}`;
  }

  private formatTime(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  onIonInfinite(event: InfiniteScrollCustomEvent): void {
    if (!this.hasMoreData || this.isLoading) {
      event.target.complete();
      return;
    }

    this.currentOffset += 1;

    const typeParam =
      this.selectedFilter === 'all' ? 'all' : this.selectedFilter;
    const statusParam =
      this.selectedStatus === 'all' ? 'all' : this.selectedStatus;

    this.exchangeService
      .getUserOrders(
        typeParam,
        statusParam,
        this.ITEMS_PER_PAGE,
        this.currentOffset,
      )
      .subscribe({
        next: (response) => {
          const newOrders = this.mapApiOrdersToOrders(response.data);
          this.orders = [...this.orders, ...newOrders];
          // Usar optional chaining y valores por defecto
          const total = response.metadata?.total ?? response.total ?? 0;
          this.hasMoreData = this.orders.length < total;
          event.target.complete();
        },
        error: (error) => {
          this.toastr.error('Error loading more orders', 'Error');
          event.target.complete();
        },
      });
  }

  handleRefresh(event: RefresherCustomEvent): void {
    this.currentOffset = 0;
    this.hasMoreData = true;

    const typeParam =
      this.selectedFilter === 'all' ? 'all' : this.selectedFilter;
    const statusParam =
      this.selectedStatus === 'all' ? 'all' : this.selectedStatus;

    this.exchangeService
      .getUserOrders(
        typeParam,
        statusParam,
        this.ITEMS_PER_PAGE,
        this.currentOffset,
      )
      .subscribe({
        next: (response) => {
          this.orders = this.mapApiOrdersToOrders(response.data);
          this.totalOrders = response.metadata?.total ?? response.total ?? 0;
          this.hasMoreData = this.orders.length < this.totalOrders;
          this.toastr.success('Orders refreshed', 'Success');
          event.target.complete();
        },
        error: (error) => {
          this.toastr.error('Error refreshing orders', 'Error');
          event.target.complete();
        },
      });
  }

  async deleteOrder(order: Order): Promise<void> {
    const confirmModal = await this.modalCtrl.create({
      component: AlertOrderComponent,
      cssClass: ['radius-modals', 'modal-60vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
      componentProps: {
        alertType: 'confirm',
      },
    });
    await confirmModal.present();
    const confirmResult = await confirmModal.onWillDismiss();

    if (!confirmResult.data?.confirmed) return;

    this.exchangeService.cancelOrder(order.id).subscribe({
      next: async (response) => {
        if (this.selectedStatus !== 'cancel') {
          this.orders = this.orders.filter((o) => o.id !== order.id);
          this.totalOrders -= 1;
        } else {
          const orderIndex = this.orders.findIndex((o) => o.id === order.id);
          if (orderIndex !== -1) {
            this.orders[orderIndex] = {
              ...this.orders[orderIndex],
              status: 'cancel',
            };
          }
        }

        const cancelledModal = await this.modalCtrl.create({
          component: AlertOrderComponent,
          cssClass: ['radius-modals', 'modal-60vh'],
          breakpoints: [0, 1],
          initialBreakpoint: 1,
          componentProps: {
            alertType: 'cancelled',
            orderDetails: {
              date: order.date,
              time: order.time,
              type: order.type,
              tokenName: order.tokenName,
              tokenSymbol: order.tokenSymbol,
              orderAmount: order.orderAmount,
              priceLabel: order.priceLabel,
              price: order.price,
              orderValue: order.orderValue,
              progress: order.progress,
            },
          },
        });
        await cancelledModal.present();
      },
      error: (error) => {
        this.toastr.error('Error cancelling order', 'Error');
      },
    });
  }
}
