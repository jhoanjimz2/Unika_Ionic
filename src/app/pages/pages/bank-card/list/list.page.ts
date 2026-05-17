import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { HeaderComponent }                   from 'src/app/components/header/header.component';
import { AlertController }                   from '@ionic/angular';
import { BankCardService }                   from 'src/app/services/bank-card.service';
import { StripeService }                     from 'src/app/services/stripe.service';
import { IResponseBankCard }                 from 'src/app/interfaces/bank-card/bank-card.interface';
import { IonIcon }                           from '@ionic/angular/standalone';
import { CommonModule }                      from '@angular/common';
import { RouterLink }                        from '@angular/router';
import { BankCardComponent }                 from 'src/app/components/bank-card/bank-card.component';

@Component({
  selector: 'app-list',
  templateUrl: './list.page.html',
  styleUrls: ['./list.page.scss'],
  standalone: true,
  imports: [
    HeaderComponent,
    IonIcon,
    CommonModule,
    RouterLink,
    BankCardComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ListPage {
  bankCards: any = [];
  bankCardsDB: any = [];

  constructor(
    private stripeService: StripeService,
    private bankCardService: BankCardService,
    private alertController: AlertController
  ) {}

  ngOnInit() {}

  ionViewDidEnter() {
    this.findAll();
  }

  findAll() {
    this.bankCardService
      .findAll({
        filterUser: true,
        offset: 1,
        limit: 1000,
      })
      .subscribe(({ data }: IResponseBankCard) => {
        this.bankCardsDB = data;

        const customerIds: string[] = data.map((card) => {
          return card.idStripe;
        });

        this.stripeService.getPaymentMethods(customerIds).subscribe({
          next: (response) => {
            let bankCards: any = [];
            response.forEach((data) => {
              bankCards = [
                ...bankCards,
                ...data.data.map((card: any) => {
                  return {
                    brand: card.card.brand,
                    cardNumber: `0000 0000 0000 ${card.card.last4}`,
                    expiration: `${card.card.exp_month}/${card.card.exp_year
                      .toString()
                      .slice(-2)}`,
                    owner: card.billing_details.name,
                    customer: card.customer,
                  };
                }),
              ];
            });
            this.bankCards = bankCards;
          },
        });
      });
  }

  async onDelete(idStripe: string) {
    const { id } = this.bankCardsDB.find(
      (card: any) => card.idStripe === idStripe
    );

    const alert = await this.alertController.create({
      header: 'Cancellare',
      mode: 'ios',
      message: 'Sicuro di voler eliminare la tua carta?',
      buttons: [
        {
          text: 'No',
          role: 'cancel',
          cssClass: 'botonAlert',
          handler: () => {},
        },
        {
          text: 'Si',
          cssClass: 'botonAlert',
          handler: () => {
            this.bankCardService.delete(id).subscribe((response: any) => {
              this.bankCardsDB = this.bankCardsDB.filter(
                (bankCard: any) => bankCard.idStripe !== id
              );

              this.bankCards = this.bankCards.filter(
                (bankCard: any) => bankCard.customer !== idStripe
              );
            });
          },
        },
      ],
    });
    await alert.present();
  }
}
