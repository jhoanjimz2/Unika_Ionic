import { CommonModule }                                                                                         from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, Input, ViewChild, ElementRef, AfterViewInit, EventEmitter, Output } from '@angular/core';
import { Project }                                                                                              from 'src/app/interfaces/projects/project';
import { ContentRendererComponent }                                                                             from '../content-renderer/content-renderer.component';
import { FormattNumberPipe }                                                                                    from 'src/app/pipes/formatt-number.pipe';
import { GraficTokenDistributionComponent }                                                                     from '../grafic-token-distribution/grafic-token-distribution.component';
import { PhaseCardComponent }                                                                                   from '../phase-card/phase-card.component';
import { IonIcon }                                                                                              from '@ionic/angular/standalone';

@Component({
  selector: 'app-finance',
  templateUrl: './finance.component.html',
  styleUrls: ['./finance.component.scss'],
  imports: [
    CommonModule,
    ContentRendererComponent,
    FormattNumberPipe,
    GraficTokenDistributionComponent,
    PhaseCardComponent,
    IonIcon
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class FinanceComponent implements AfterViewInit {
  @Output() simulate: EventEmitter<any> = new EventEmitter<any>();
  @Input() project: Project | null = null;
  @ViewChild('swiper') swiperRef!: ElementRef;

  selectedOption: any;
  options: any[] = [];

  ngOnInit() {
    this.options = [
      ...(this.project?.metadataFinanceInformation?.earningDistribution.prudential || []),
      ...(this.project?.metadataFinanceInformation?.earningDistribution.realistic || []),
      ...(this.project?.metadataFinanceInformation?.earningDistribution.optimistic || [])
    ].map((item, index) => ({
      ...item,
      id: index + 1
    }));
    this.selectedOption = this.options[0];
  }

  ngAfterViewInit() {
    const swiperEl = this.swiperRef?.nativeElement;
    if (swiperEl) {
      Object.assign(swiperEl, {
        slidesPerView: 'auto',
        spaceBetween: 16,
        centeredSlides: false,
        pagination: false,
      });
      swiperEl.initialize();
    }
  }

  selectOption(option: any): void {
    this.selectedOption = option;
  }

  isSelected(id: number): boolean {
    return this.selectedOption.id === id;
  }

  get earningDistribution() {
    return this.project?.metadataFinanceInformation?.earningDistribution;
  }
  simular() {
    this.simulate.emit('earning')
  }
}
