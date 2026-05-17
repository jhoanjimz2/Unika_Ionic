import { CommonModule }                                             from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, ViewChild } from '@angular/core';
import { IonContent }                                               from "@ionic/angular/standalone";
import { ModalController }                                          from '@ionic/angular';
import { SwiperContainer }                                          from 'swiper/element';
import { SwiperOptions }                                            from 'swiper/types';

interface slideOnBoarding {
  title: string;
  description: string;
  image: string;
}

@Component({
  selector: 'app-on-boarding',
  templateUrl: './on-boarding.component.html',
  styleUrls: ['./on-boarding.component.scss'],
  imports: [
    IonContent,
    CommonModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class OnBoardingComponent {
  @ViewChild('swiperOnBoarding')swiperOnBoarding!: ElementRef<SwiperContainer>;

  initCheck: boolean = false;

  init = {
    title: 'Benvenuto in Unika Exchange',
    description: 'Unika è la prima community di investitori nata per sostenere progetti di economia reale ad alta redditività',
    image: 'assets/images/logo-onboarding.png'
  }

  slides: slideOnBoarding[] = [
    {
      title: 'Tutto sotto controllo',
      description: 'Una applicazione chiara e trasparente che ti permette di avere i tuoi investimenti sotto controllo in ogni istante',
      image: 'assets/images/onboarding-1.png'
    },
    {
      title: 'Investi a partire da 9,90€',
      description: "Esplora tutte le opportunità di Unika, scegli l'azienda che vorresti sostenere e investi a partire da 9,90€. Il capitale è sempre protetto",
      image: 'assets/images/onboarding-2.png'
    },
    {
      title: 'Informazioni chiare',
      description: "Quando investi nelle aziende quotate su Unika stai acquistando Quote partecipative regolamentate sia legalmente che fiscalmente",
      image: 'assets/images/onboarding-3.png'
    },
    {
      title: 'Rendimenti mensili',
      description: "Verifica il fatturato delle aziende che hai sostenuto e monitora i tuoi rendimenti. Ritira i tuoi guadagni quando vuoi senza spese",
      image: 'assets/images/onboarding-4.png'
    },
    {
      title: 'Vendi ad altri utenti',
      description: "Se non sei soddisfatto dei rendimenti o vorresti investire in altri progetti vendi le tue Quote ad altri utenti in pochi click",
      image: 'assets/images/onboarding-5.png'
    },
    {
      title: 'Guadagna con la community',
      description: "Suggerisci Unika a chi vuoi, crea la tua community di investitori privata e guadagna sulle redditività di ogni membro",
      image: 'assets/images/onboarding-6.png'
    }
  ]
  swiperConfig: SwiperOptions = {
    pagination: {
      el: '.swiper-pagination',
      clickable: true,
      bulletActiveClass: 'swiper-pagination-bullet-active',
    },
    navigation: true,
  };
  slideIndex = 0;

  constructor(
    private modalCtrl: ModalController
  ) {}

  ngAfterViewInit(): void {
    Object.assign(this.swiperOnBoarding.nativeElement, this.swiperConfig);
    this.swiperOnBoarding.nativeElement.initialize();
  }

  back() {
  }


  onSlideChange(swiperContainer: any) {
    const index: number = swiperContainer.target.swiper.activeIndex;
    this.slideIndex = index;
  }
  nextSlide(swiperContainer: SwiperContainer) {
    swiperContainer?.swiper.slideNext();
  }

  swiperPrev(swiperContainer: SwiperContainer) {
    if (this.slideIndex === 0) {
      this.initCheck = false;
      this.swiperOnBoarding.nativeElement.hidden = true;
    }
    swiperContainer.swiper.slidePrev();
  }

  salir() {
    this.modalCtrl.dismiss()
    localStorage.setItem('appUnika_onBoarding', 'true')
  }
  inicia() {
    this.initCheck = true;
    this.swiperOnBoarding.nativeElement.hidden = false;
  }
}
