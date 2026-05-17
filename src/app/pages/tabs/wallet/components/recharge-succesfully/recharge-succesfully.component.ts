import { Component, Input, OnInit }                                                                  from '@angular/core';
import { ModalController }                                                                           from '@ionic/angular';
import { PaymentMethod }                                                                             from 'src/app/interfaces/stripe/payment-method.interface';
import { IonContent, IonCard, IonCardContent, IonText, IonGrid, IonRow, IonCol, IonIcon, IonButton } from '@ionic/angular/standalone';
import { TranslateModule }                                                                           from '@ngx-translate/core';
import { FormattNumberPipe }                                                                         from 'src/app/pipes/formatt-number.pipe';

@Component({
  selector: 'app-recharge-succesfully',
  templateUrl: './recharge-succesfully.component.html',
  styleUrls: ['./recharge-succesfully.component.scss'],
  imports: [
    TranslateModule,
    FormattNumberPipe,
    IonContent,
    IonCard,
    IonCardContent,
    IonText,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonButton
  ]
})
export class RechargeSuccesfullyComponent implements OnInit {
  @Input() amount = 0;
  @Input() idTransaction = '';
  @Input() paymentMethod: PaymentMethod = {} as PaymentMethod;

  constructor(private modalController: ModalController) {}

  ngOnInit() {}

  backToHome() {
    this.modalController.dismiss();
  }
}
