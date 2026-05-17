import { CommonModule }                                                        from '@angular/common';
import { Component, Input, OnInit }                                            from '@angular/core';
import { ModalController }                                                     from '@ionic/angular';
import { IonCard, IonCardContent, IonCardHeader, IonIcon, IonText, IonButton } from '@ionic/angular/standalone';
import { FormattNumberPipe }                                                   from 'src/app/pipes/formatt-number.pipe';

@Component({
  selector: 'app-accept-atm-successfully',
  templateUrl: './accept-atm-successfully.component.html',
  styleUrls: ['./accept-atm-successfully.component.scss'],
  imports: [
    CommonModule,
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonIcon,
    IonText,
    IonButton,
    FormattNumberPipe
  ]
})
export class AcceptAtmSuccessfullyComponent implements OnInit {
  @Input() action: 'accept' | 'decline' | '' = '';
  @Input() amount = 0;
  @Input() nameFrom = '';
  @Input() transactionType: 'send' | 'receive' | undefined;

  constructor(private modalController: ModalController) {}

  ngOnInit() {}

  closeModal() {
    this.modalController.dismiss();
  }
}
