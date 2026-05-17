import { CommonModule }                                                     from '@angular/common';
import { Component }                                                        from '@angular/core';
import { IonContent, IonIcon, IonInfiniteScroll, IonInfiniteScrollContent } from '@ionic/angular/standalone';
import { HeaderComponent }                                                  from 'src/app/components/header/header.component';
import { IBankAccount, IResponseBankAccount }                               from 'src/app/interfaces/bank-account/bank-account.interface';
import { BankAccountService }                                               from 'src/app/services/bank-account.service';
import { AlertController }                                                  from '@ionic/angular';
import { MaskNumberAccountPipe }                                            from 'src/app/pipes/mask-number-account.pipe';
import { RouterLink }                                                       from '@angular/router';

@Component({
  selector: 'app-list',
  templateUrl: './list.page.html',
  styleUrls: ['./list.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    HeaderComponent,
    IonIcon,
    CommonModule,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    MaskNumberAccountPipe,
    RouterLink
  ]
})
export class ListPage {
  bankAccounts: IBankAccount[] = [];
  infiniteScrollEnabled = false;
  limit = 10;
  page = 1;

  constructor(
    private bankAccountService: BankAccountService,
    private alertController: AlertController
  ) {}

  ngOnInit() {}

  ionViewDidEnter() {
    this.bankAccounts = [];
    this.findAll();
  }

  findAll(event?: any) {
    this.bankAccountService
      .findAll({
        filterUser: true,
        offset: this.page,
        limit: this.limit,
      })
      .subscribe(({ data, metadata }: IResponseBankAccount) => {
        this.bankAccounts.push(...data);

        this.bankAccounts = this.sortItemsByFavorite([...this.bankAccounts]);
      });
  }

  async onDelete(id: string) {
    const alert = await this.alertController.create({
      header: 'Cancellare',
      mode: 'ios',
      message: 'Sicuro di voler eliminare l\'account?',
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
            this.bankAccountService.delete(id).subscribe((response: any) => {
              this.bankAccounts = this.bankAccounts.filter(
                (bankAccount) => bankAccount.id !== id
              );

              this.bankAccounts = this.sortItemsByFavorite([
                ...this.bankAccounts,
              ]);
            });
          },
        },
      ],
    });
    await alert.present();
  }

  async onFavorite(id: string, isFavorite: boolean) {
    if (isFavorite) return;

    const alert = await this.alertController.create({
      header: 'preferito',
      mode: 'ios',
      message: 'Sicuro di voler selezionare questo conto come preferito?',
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
            this.bankAccountService.favorite(id).subscribe((response: any) => {
              this.bankAccounts = this.bankAccounts.map((bankAccount) => {
                return {
                  ...bankAccount,
                  isFavorite: bankAccount.id === id ? true : false,
                };
              });

              this.bankAccounts = this.sortItemsByFavorite([
                ...this.bankAccounts,
              ]);
            });
          },
        },
      ],
    });
    await alert.present();
  }

  sortItemsByFavorite(bankAccounts: IBankAccount[]) {
    bankAccounts.sort((a: any, b: any) => {
      if (a.isFavorite === b.isFavorite) {
        return 0;
      } else if (a.isFavorite) {
        return -1;
      } else {
        return 1;
      }
    });

    return bankAccounts;
  }

}
