import { Component, Input }                            from '@angular/core';
import { CommonModule }                                from '@angular/common';
import { ModalController }                             from '@ionic/angular/standalone';
import { IonIcon }                                     from '@ionic/angular/standalone';
import { addIcons }                                    from 'ionicons';
import { trashOutline, checkmark, alertCircleOutline } from 'ionicons/icons';

type AlertType = 'confirm' | 'cancelled' | 'success';

interface OrderDetails {
  date: string;
  time: string;
  type: 'buy' | 'sell';
  tokenName: string;
  tokenSymbol: string;
  orderAmount: string;
  priceLabel: string;
  price: string;
  orderValue: string;
  progress: string;
}

@Component({
  selector: 'app-alert-order',
  templateUrl: './alert-order.component.html',
  styleUrls: ['./alert-order.component.scss'],
  standalone: true,
  imports: [CommonModule, IonIcon]
})
export class AlertOrderComponent {
  @Input() alertType: AlertType = 'success';
  @Input() orderDetails?: OrderDetails;

  constructor(private modalCtrl: ModalController) {
    addIcons({ trashOutline, checkmark, alertCircleOutline });
  }

  cancel(): void {
    this.modalCtrl.dismiss({ confirmed: false });
  }

  confirmDelete(): void {
    this.modalCtrl.dismiss({ confirmed: true });
  }

  goToHome(): void {
    this.modalCtrl.dismiss({ action: 'goHome' });
  }

  viewOrders(): void {
    this.modalCtrl.dismiss({ action: 'orders' });
  }

  close(): void {
    this.modalCtrl.dismiss({ action: 'close' });
  }
}
