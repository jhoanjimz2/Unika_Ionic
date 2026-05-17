import { Component, Input, OnInit }                                                                  from '@angular/core';
import { ModalController }                                                                           from '@ionic/angular';
import { NgxSpinnerService }                                                                         from 'ngx-spinner';
import { IonContent, IonCard, IonCardContent, IonGrid, IonRow, IonCol, IonIcon, IonText, IonButton } from '@ionic/angular/standalone';
import { TranslateModule }                                                                           from '@ngx-translate/core';
import { FormattNumberPipe }                                                                         from 'src/app/pipes/formatt-number.pipe';

@Component({
  selector: 'app-transfer-recharge-succesfully',
  templateUrl: './transfer-recharge-succesfully.component.html',
  styleUrls: ['./transfer-recharge-succesfully.component.scss'],
  imports: [
    TranslateModule,
    IonContent,
    IonCard,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonText,
    FormattNumberPipe,
    IonButton
  ]
})
export class TransferRechargeSuccesfullyComponent implements OnInit {
  @Input() amount = 0;
  @Input() idTransaction = '';

  constructor(
    private modalController: ModalController,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit() {}

  async backToHome() {
    this.spinner.show();
    try {
      let modal = await this.modalController.getTop();

      while (modal) {
        await this.modalController.dismiss();
        modal = await this.modalController.getTop();
      }
    } catch (error) {
      console.error('Error closing modals:', error);
    }
    this.spinner.hide();
  }
}
