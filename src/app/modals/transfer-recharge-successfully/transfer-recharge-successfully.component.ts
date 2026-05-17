import { Component } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-transfer-recharge-successfully',
  templateUrl: './transfer-recharge-successfully.component.html',
  styleUrls: ['./transfer-recharge-successfully.component.scss'],
  imports: [IonContent, IonIcon, CommonModule],
})
export class TransferRechargeSuccessfullyComponent {
  constructor(private modalCtrl: ModalController) {}

  async home() {
    let topModal = await this.modalCtrl.getTop();

    while (topModal) {
      await this.modalCtrl.dismiss();
      topModal = await this.modalCtrl.getTop();
    }
  }
}
