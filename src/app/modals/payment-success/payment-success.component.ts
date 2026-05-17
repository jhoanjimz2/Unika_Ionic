import { Component, Input }    from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { ModalController }     from '@ionic/angular';
import { BuyTokenService }     from 'src/app/services/buy-token.service';
import { Project }             from 'src/app/interfaces/projects/project';
import { Subscription }        from 'rxjs';
import { FormattNumberPipe }   from 'src/app/pipes/formatt-number.pipe';
import { CommonModule }        from '@angular/common';

@Component({
  selector: 'app-payment-success',
  templateUrl: './payment-success.component.html',
  styleUrls: ['./payment-success.component.scss'],
  imports: [IonContent, IonIcon, FormattNumberPipe, CommonModule],
})
export class PaymentSuccessComponent {
  @Input() buyNik: boolean = false;
  subscriptions: Subscription[] = [];
  project: Project | null = null;
  quantity: string = '';

  constructor(
    private modalCtrl: ModalController,
    private buyTokenService: BuyTokenService
  ) {
    const proyectSub = this.buyTokenService.getProjectSelect.subscribe(
      (project) => {
        this.project = project;
      }
    );
    const quantitySub = this.buyTokenService.quantity.subscribe((quantity) => {
      this.quantity = quantity;
    });
    this.subscriptions.push(proyectSub, quantitySub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  async home() {
    let topModal = await this.modalCtrl.getTop();

    while (topModal) {
      await this.modalCtrl.dismiss();
      topModal = await this.modalCtrl.getTop();
    }
  }

  get parsedQuantity(): number {
    if (!this.quantity) return 0;
    const parsed = parseFloat(this.quantity.replace(',', '.'));
    return isNaN(parsed) ? 0 : parsed;
  }

  get bonusPercent(): number {
    return Number(this.project?.metadataStages?.[0]?.bonusPercent ?? 0);
  }

  get totalTokensWithBonus(): number {
    return this.parsedQuantity + this.bonusTokens;
  }

  get bonusTokens(): number {
    return (this.parsedQuantity * this.bonusPercent) / 100;
  }
}
