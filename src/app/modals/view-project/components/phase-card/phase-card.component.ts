import { Component, EventEmitter, Input, OnInit, Output }     from '@angular/core';
import { CommonModule }                                       from '@angular/common';
import { IonicModule, ModalController }                       from '@ionic/angular';
import { ToastrService }                                      from 'ngx-toastr';

export interface Phase {
  index: number;
  endDate: string;
  startDate: string;
  tokenPrice: number;
  bonusMonths: number;
  bonusPercent: number;
  availableTokens: number;
  minimumPurchase: number;
}

@Component({
  selector: 'app-phase-card',
  templateUrl: './phase-card.component.html',
  styleUrls: ['./phase-card.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class PhaseCardComponent implements OnInit {
  @Input() phase!: Phase;
  @Input() metadataCountry?: any[];
  @Input() passaparolaPercentage?: number;

  phaseTitle: string = '';
  phaseType: 'closed' | 'current' | 'next' = 'next';
  phaseStatus: 'CLOSED' | 'CURRENT' | 'NEXT' = 'NEXT';

  isOpen = false;

  constructor(
    private modalCtrl: ModalController,
    private toastr: ToastrService
  ) {}

  ngOnInit() {
    this.calculatePhaseInfo();
  }

  get availableWhitepapers() {
    return this.metadataCountry?.filter(w => w.documentUrl) || [];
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

  buyNow() {
    if (this.phaseType != 'current') {
      this.toastr.error("Fase non attiva per l'acquisto", 'Errore');
      return;
    }
    this.modalCtrl.dismiss({ buy: true })
  }

  private calculatePhaseInfo() {
    // Determinar el título
    if (this.phase.index === 1) {
      this.phaseTitle = 'Pre Sale';
    } else {
      this.phaseTitle = `Round ${this.phase.index - 1}`;
    }

    // Determinar el tipo y estado basado en las fechas
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Resetear horas para comparar solo fechas

    const startDate = new Date(this.phase.startDate);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(this.phase.endDate);
    endDate.setHours(23, 59, 59, 999); // Incluir todo el día final

    if (today > endDate) {
      // Fase ya terminó
      this.phaseType = 'closed';
      this.phaseStatus = 'CLOSED';
    } else if (today >= startDate && today <= endDate) {
      // Fase activa
      this.phaseType = 'current';
      this.phaseStatus = 'CURRENT';
    } else {
      // Fase futura
      this.phaseType = 'next';
      this.phaseStatus = 'NEXT';
    }
  }

  get dateRange(): string {
    return `${this.formatDate(this.phase.startDate)} - ${this.formatDate(this.phase.endDate)}`;
  }

  private formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    };
    return date.toLocaleDateString('en-US', options);
  }

  get formattedMinPurchase(): string {
    return `${this.phase.minimumPurchase.toLocaleString('es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}€`;
  }

  get formattedTokenPrice(): string {
    return `${this.phase.tokenPrice.toLocaleString('es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}€`;
  }

  get badgeClass(): string {
    switch(this.phaseType) {
      case 'closed':
        return 'badge-closed';
      case 'current':
        return 'badge-current';
      case 'next':
        return 'badge-next';
      default:
        return '';
    }
  }

  onShare() {
    console.log('Share phase:', this.phaseTitle);
    // Implementar lógica de compartir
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
}
