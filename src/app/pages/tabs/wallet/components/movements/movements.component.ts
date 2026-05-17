import { Component, ElementRef, Input, OnInit, ViewChild }                                                                                                from '@angular/core';
import { ModalController, Platform }                                                                                                                      from '@ionic/angular';
import { switchMap }                                                                                                                                      from 'rxjs';
import { Wallet }                                                                                                                                         from 'src/app/interfaces/wallet/wallet';
import { WalletTransaction }                                                                                                                              from 'src/app/interfaces/wallet/wallet-transaction.interface';
import { CompanyService }                                                                                                                                 from 'src/app/services/company.service';
import { UserService }                                                                                                                                    from 'src/app/services/user.service';
import { WalletService }                                                                                                                                  from 'src/app/services/wallet.service';
import { IonContent, IonCard, IonCardContent, IonCardHeader, IonGrid, IonCol, IonRow, IonLabel, IonSelect, IonSelectOption, IonButton, IonIcon, IonText } from '@ionic/angular/standalone';
import { HeaderComponent }                                                                                                                                from 'src/app/components/header/header.component';
import { FormsModule }                                                                                                                                    from '@angular/forms';
import { CommonModule }                                                                                                                                   from '@angular/common';
import { FormattNumberPipe }                                                                                                                              from 'src/app/pipes/formatt-number.pipe';
import { AcceptAtmSuccessfullyComponent }                                                                                                                 from '../accept-atm-successfully/accept-atm-successfully.component';

enum FILTERS {
  all = 'all',
  received = 'received',
  paid = 'paid',
  standby = 'standby',
}

interface Months {
  id: number;
  name: string;
}

@Component({
  selector: 'app-movements',
  templateUrl: './movements.component.html',
  styleUrls: ['./movements.component.scss'],
  imports: [
    FormsModule,
    CommonModule,
    HeaderComponent,
    IonContent,
    IonCard,
    IonCardHeader,
    IonGrid,
    IonRow,
    IonCol,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonIcon,
    IonText,
    FormattNumberPipe
  ]
})
export class MovementsComponent implements OnInit {
  @Input() wallet: Wallet = {} as Wallet;
  movements: WalletTransaction[] = [];
  movementsFiltered: WalletTransaction[] = [];
  buttons = [
    { index: 0, title: 'Tutti', filter: FILTERS.all },
    { index: 1, title: 'Ricevuto', filter: FILTERS.received },
    { index: 2, title: 'Pagato', filter: FILTERS.paid },
    { index: 3, title: 'In Attesa', filter: FILTERS.standby },
  ];
  buttonIndex = 0;

  @ViewChild('header', { read: ElementRef, static: false })
  header!: ElementRef;
  headerHeight = 0;
  heightContainer = 0;

  page = 1;
  pages = 0;
  limit = 10;
  offset = 0;
  totalRecords = 0;
  pagesArray: number[] = [];
  filter: 'all' | 'received' | 'paid' | 'standby' = 'all';
  filters = FILTERS;
  tranferATMaccepted: WalletTransaction = {} as WalletTransaction;
  months: Months[] = [
    { id: 1, name: 'Gennaio' },
    { id: 2, name: 'Febbraio' },
    { id: 3, name: 'Marzo' },
    { id: 4, name: 'Aprile' },
    { id: 5, name: 'Maggio' },
    { id: 6, name: 'Giugno' },
    { id: 7, name: 'Luglio' },
    { id: 8, name: 'Agosto' },
    { id: 9, name: 'Settembre' },
    { id: 10, name: 'Ottobre' },
    { id: 11, name: 'Novembre' },
    { id: 12, name: 'Dicembre' },
  ];

  years: number[] = [2030, 2029, 2028, 2027, 2026, 2025, 2024, 2023];

  currentDate = new Date();
  currentMonth = 0;
  currentYear = 0;

  constructor(
    private walletService: WalletService,
    private platform: Platform,
    private modalController: ModalController,
    private userService: UserService,
    private companyService: CompanyService
  ) {}

  ngOnInit() {
    this.currentMonth = this.currentDate.getMonth() + 1;
    this.currentYear = this.currentDate.getFullYear();
    this.getMovements();
    this.heighPage();
    this.platform.resize.subscribe(async () => {});
  }

  heighPage() {
    this.platform.ready().then(() => {
      this.heightContainer =
        this.platform.height() -
        80 -
        100 -
        this.header.nativeElement.offsetHeight;
    });
  }

  getMovements() {
    this.movements = [];
    this.movementsFiltered = [];
    this.walletService
      .transactionsByWalletId(
        this.wallet.id!,
        this.filter,
        this.offset,
        this.limit,
        this.currentMonth,
        this.currentYear
      )
      .subscribe({
        next: (response) => {
          this.pagesArray = [];
          this.movements = response.walletTransactions;
          this.movementsFiltered = response.walletTransactions;
          this.totalRecords = response.total;
          this.pages = Math.ceil(response.total / this.limit);
          if (this.pages <= 1) this.pages = 1;
          for (let i = 1; i <= this.pages; i++) {
            this.pagesArray.push(i);
          }
        },
      });
  }

  filterMovements(filter: 'all' | 'received' | 'paid' | 'standby') {
    this.page = 1;
    this.pages = 0;
    this.limit = 10;
    this.offset = 0;
    this.filter = filter;
    this.getMovements();
  }

  pagination(page: number) {
    if (this.page === page) return;
    this.page = page;
    this.offset = this.limit * this.page - this.limit;
    this.getMovements();
  }

  acceptTranferATM(mov: WalletTransaction) {
    let userId = '';
    let transactionType: 'send' | 'receive' | '' = '';
    this.tranferATMaccepted = {} as WalletTransaction;
    let nameFrom = '';
    let isBussines = false;

    if (
      mov.status === 2 &&
      mov.walletTo === this.wallet.id &&
      mov.transactionType === 'send'
    ) {
      transactionType = 'receive';
      userId = mov.userIdFrom!;
    }

    if (
      mov.status === 2 &&
      mov.walletFrom === this.wallet.id &&
      mov.transactionType === 'receive'
    ) {
      transactionType = 'send';
      userId = mov.userIdTo!;
    }

    this.walletService
      .acceptTranferATM(mov.id)
      .pipe(
        switchMap((responseTransfer) => {
          this.tranferATMaccepted = responseTransfer;

          const checkUserIdTo = userId.charAt(userId.length - 1);

          if (checkUserIdTo === 'B' || checkUserIdTo === 'P') isBussines = true;

          if (mov.isBussines || isBussines)
            return this.companyService.getCompanyByUserId(userId);
          return this.userService.getUserByUserID(userId);
        })
      )
      .subscribe({
        next: (response: any) => {
          if (!mov.isBussines && !isBussines) {
            nameFrom = `${response.profile?.name!} ${response.profile
              ?.lastName!}`;
          }

          if (mov.isBussines || isBussines) {
            nameFrom = `${response.profile?.name!}`;
          }

          if (nameFrom === '' || nameFrom === ' ' || !nameFrom) {
            nameFrom = `${response.country.phonePrefix}${response.phoneNumber}`;
          }

          this.getMovements();
          this.getWalletById();

          this.modalAcceptAtmSuccessfully(
            this.tranferATMaccepted.amountNet,
            'accept',
            transactionType,
            nameFrom
          );
        },
      });
  }

  declineTranferATM(mov: WalletTransaction) {
    this.tranferATMaccepted = {} as WalletTransaction;
    let userId = '';
    let transactionType: 'send' | 'receive' | '' = '';
    let nameFrom = '';
    let isBussines = false;

    if (
      mov.status === 2 &&
      mov.walletTo === this.wallet.id &&
      mov.transactionType === 'send'
    ) {
      transactionType = 'receive';
      userId = mov.userIdFrom!;
    }

    if (
      mov.status === 2 &&
      mov.walletFrom === this.wallet.id &&
      mov.transactionType === 'receive'
    ) {
      transactionType = 'send';
      userId = mov.userIdTo!;
    }

    this.walletService
      .declineTranferATM(mov.id)
      .pipe(
        switchMap((responseTransfer) => {
          this.tranferATMaccepted = responseTransfer;

          const checkUserIdTo = userId.charAt(userId.length - 1);
          if (checkUserIdTo === 'B' || checkUserIdTo === 'P') isBussines = true;

          if (mov.isBussines || isBussines)
            return this.companyService.getCompanyByUserId(userId);
          return this.userService.getUserByUserID(userId);
        })
      )
      .subscribe({
        next: (response: any) => {
          if (!mov.isBussines && !isBussines) {
            nameFrom = `${response.profile?.name!} ${response.profile
              ?.lastName!}`;
          }

          if (mov.isBussines || isBussines) {
            nameFrom = `${response.profile?.name!}`;
          }

          this.getMovements();
          this.getWalletById();

          this.modalAcceptAtmSuccessfully(
            this.tranferATMaccepted.amountNet,
            'decline',
            transactionType,
            nameFrom
          );
        },
      });
  }

  getWalletById() {
    this.walletService.findWalletById(this.wallet.id!).subscribe({
      next: (response) => {
        this.walletService.myWalletSet(response);
      },
    });
  }

  async modalAcceptAtmSuccessfully(
    amount: number,
    action: 'accept' | 'decline',
    transactionType: 'send' | 'receive' | '',
    nameFrom: string
  ) {
    this.modalController.dismiss();
    const modal = await this.modalController.create({
      component: AcceptAtmSuccessfullyComponent,
      backdropDismiss: true,
      componentProps: { amount, nameFrom, action, transactionType },
      cssClass: 'modal-accept-atm-success',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
  }
}
