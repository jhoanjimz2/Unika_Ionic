import { Component, Input, ViewChild }     from '@angular/core';
import { CardComponent }                   from '../card/card.component';
import { ModalController }                 from '@ionic/angular';
import { Project }                         from 'src/app/interfaces/projects/project';
import { FormattNumberPipe }               from 'src/app/pipes/formatt-number.pipe';
import { CountdownPhaseComponent }         from '../countdown-phase/countdown-phase.component';
import { BuyTokenComponent }               from 'src/app/modals/buy-token/buy-token.component';
import { BuyTokenService }                 from 'src/app/services/buy-token.service';
import { IonPopover, IonContent, IonIcon } from '@ionic/angular/standalone';
import { CommonModule }                    from '@angular/common';
import { ToastrService }                   from 'ngx-toastr';
import { ViewProjectComponent }            from 'src/app/modals/view-project/view-project.component';

@Component({
  selector: 'app-token-card',
  templateUrl: './token-card.component.html',
  styleUrls: ['./token-card.component.scss'],
  imports: [
    CardComponent,
    FormattNumberPipe,
    CountdownPhaseComponent,
    IonIcon,
    CommonModule,
    IonPopover,
    IonContent
  ]
})
export class TokenCardComponent {
  @ViewChild('popover') popover!: HTMLIonPopoverElement;
  @Input() project: Project = {} as Project;
  @Input() buttons: boolean = true;

  isOpen = false;

  constructor(
    private modalCtrl: ModalController,
    private buyTokenService: BuyTokenService,
    private toastr: ToastrService
  ) { }

  async buyNow() {
    this.buyTokenService.getProjectSelect = this.project;
    const modal = await this.modalCtrl.create({
      component: BuyTokenComponent
    })
    await modal.present();
  }

  get availableWhitepapers() {
    return this.project.metadataCountry?.filter(w => w.documentUrl) || [];
  }

  get hasWhitepapers() {
    return this.availableWhitepapers.length > 0;
  }

  download() {
    if (this.hasWhitepapers) {
      if (this.availableWhitepapers.length === 1) {
        // Si solo hay un whitepaper, descargarlo directamente
        this.handleDownload(this.availableWhitepapers[0]);
      } else {
        // Si hay múltiples, mostrar el popover
        this.isOpen = true;
      }
    } else {
      this.toastr.error('Nessun file disponibile per il download.', 'Errore');
    }
  }

  async viewProject() {
    // return;
    this.buyTokenService.getProjectSelect = this.project;
    const modal = await this.modalCtrl.create({
      component: ViewProjectComponent
    })
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data?.buy) {
      this.buyNow();
    }
  }

  handleDownload(whitepaper: any) {
    const url = whitepaper?.documentUrl;
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.download = '';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      this.isOpen = false;
    } else {
      this.toastr.error('Nessun file disponibile per il download.', 'Errore');
    }
  }
}
