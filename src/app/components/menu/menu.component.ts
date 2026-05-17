import { Component, OnInit }                                                                                  from '@angular/core';
import { Platform, NavController, ModalController }                                                           from '@ionic/angular';
import { AuthenticationService }                                                                              from 'src/app/auth/service/authentication.service';
import { User }                                                                                               from 'src/app/interfaces/roles/user';
import { MenuService }                                                                                        from 'src/app/services/menu.service';
import { IonContent, IonButton, IonMenuToggle, IonGrid, IonRow, IonCol, IonIcon, IonText, IonLabel, IonMenu } from '@ionic/angular/standalone';
import { CommonModule }                                                                                       from '@angular/common';
import { ImagePipe }                                                                                          from 'src/app/pipes/image.pipe';
import { MenuNav }                                                                                            from 'src/app/interfaces/menu/menu';
import { Subscription }                                                                                       from 'rxjs';
import { environment }                                                                                        from 'src/environments/environment';
import { Browser }                                                                                            from '@capacitor/browser';
import { TermsConditionsService }                                                                             from 'src/app/services/terms-conditions.service';
import { DeleteAccountComponent }                                                                             from 'src/app/modals/delete-account/delete-account.component';
import { PdfViewerComponent }                                                                                 from 'src/app/modals/pdf-viewer/pdf-viewer.component';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss'],
  imports: [
    CommonModule,
    ImagePipe,
    IonLabel,
    IonText,
    IonIcon,
    IonContent,
    IonButton,
    IonMenuToggle,
    IonGrid,
    IonRow,
    IonCol,
    IonMenu
  ]
})
export class MenuComponent implements OnInit {
  subscriptions: Subscription[] = [];
  user: User = {} as User;

  isIosPlatform = false;
  menu: MenuNav[] = [];
  mainContainerMT = 210;


  constructor(
    private authenticationService: AuthenticationService,
    private platform: Platform,
    private menuService: MenuService,
    private navcontroller: NavController,
    private termsConditionsService: TermsConditionsService,
    private modalCtrl: ModalController
  ) {
    const platforms = this.platform.platforms();
    if (platforms.includes('ios') || platforms.includes('iphone'))
      this.isIosPlatform = true;

    if (this.isIosPlatform) this.mainContainerMT = 235;
    const userSub = this.authenticationService.getUser().subscribe((response: any)=>{
      this.user = response;
    })
    this.subscriptions.push(userSub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  ngOnInit() {
    this.getMenuUser();
  }

  getMenuUser() {
    this.menuService.gerMenuUser().subscribe({
      next: (response) => (this.menu = response)
    });
  }

  logout() {
    this.termsConditionsService.setCreateWalletUnika(false);
    this.authenticationService.logout();
  }

  async goTo(
    url: string | 'urlBussinesRegister',
    navType: string,
    queryParams: any,
    action?: string
  ) {

    if (action) {
      (this as any)[action]();
      return;
    }

    if (navType === 'modal') {
      // switch (url) {
      //   case '':
      //     break;
      //   default:
      //     break;
      // }
    }

    if (navType === 'forward') {
      this.navcontroller.navigateForward([url], {
        queryParams: { ...queryParams },
      });
    }

    if (navType === 'root') {
      this.navcontroller.navigateRoot([url], {
        queryParams: { ...queryParams },
      });
    }

    if (navType === 'bussinesReg') {
      await Browser.open({ url: environment.urlBussinesRegister });
    }
  }

  async goToPageCancelAccount() {
    const modal = await this.modalCtrl.create({
      component: DeleteAccountComponent,
      cssClass: ['radius-modals', 'modal-65vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

  async goToPageTermsCond() {
    const modal = await this.modalCtrl.create({
      component: PdfViewerComponent,
      componentProps: {
        pdfPath: 'assets/terms/unika-terms-conditions.pdf'
      }
    });
    await modal.present();
  }

}
