import { Component, Input, OnInit }                                            from '@angular/core';
import { ModalController }                                                     from '@ionic/angular';
import { Wallet }                                                              from 'src/app/interfaces/wallet/wallet';
import { IonCard, IonCardContent, IonGrid, IonRow, IonCol, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { RechargeComponent }                                                   from 'src/app/pages/tabs/wallet/components/recharge/recharge.component';
import { ModalRechargeTransferComponent }                                      from 'src/app/modals/modal-recharge-transfer/modal-recharge-transfer.component';


@Component({
  selector: 'app-options-recharge',
  templateUrl: './options-recharge.component.html',
  styleUrls: ['./options-recharge.component.scss'],
  imports: [
    IonCard,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonLabel
  ]
})
export class OptionsRechargeComponent implements OnInit {
  @Input() wallet: Wallet = {} as Wallet;

  constructor(private modalController: ModalController) {}

  ngOnInit() {}

  async modalRecharge() {
    this.modalController.dismiss();
    const modal = await this.modalController.create({
      component: RechargeComponent,
      cssClass: 'modal-full-screen',
      backdropDismiss: true,
      componentProps: { wallet: this.wallet },
    });
    await modal.present();
  }

  async modalRechargeTransfer() {
    this.modalController.dismiss();
    const modal = await this.modalController.create({
      component: ModalRechargeTransferComponent,
      cssClass: 'modal-full-screen',
      backdropDismiss: true,
      componentProps: { wallet: this.wallet },
    });
    await modal.present();
  }

}
