import { Component, Input, OnInit }                                from '@angular/core';
import { ModalController }                                         from '@ionic/angular';
import { Contact }                                                 from 'src/app/interfaces/contact/contact.interface';
import { IonContent, IonCard, IonCardContent, IonText, IonButton } from '@ionic/angular/standalone';
import { FormattNumberPipe }                                       from 'src/app/pipes/formatt-number.pipe';
import { CommonModule }                                            from '@angular/common';

@Component({
  selector: 'app-transfer-successfully',
  templateUrl: './transfer-successfully.component.html',
  styleUrls: ['./transfer-successfully.component.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonCard,
    IonCardContent,
    IonText,
    IonButton,
    FormattNumberPipe
  ]
})
export class TransferSuccessfullyComponent implements OnInit {
  @Input() amount = 0;
  @Input() contact: Contact = {} as Contact;
  date = new Date();
  @Input() idTransaction = '';

  constructor(private modalController: ModalController) {}

  ngOnInit() {}

  backToHome() {
    this.modalController.dismiss();
  }
}
