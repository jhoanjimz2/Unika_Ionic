import { Component }                                                               from '@angular/core';
import { IonContent, IonIcon }                                                     from "@ionic/angular/standalone";
import { TermsConditionsService }                                                  from 'src/app/services/terms-conditions.service';
import { ModalController }                                                         from '@ionic/angular';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators }    from '@angular/forms';
import { CommonModule }                                                            from '@angular/common';

@Component({
  selector: 'app-check-terms-conditions',
  templateUrl: './check-terms-conditions.component.html',
  styleUrls: ['./check-terms-conditions.component.scss'],
  imports: [
    IonContent,
    IonIcon,
    ReactiveFormsModule,
    CommonModule
  ]
})
export class CheckTermsConditionsComponent {

  formTerms: FormGroup = this.formBuilder.group({
    checkTerms: new FormControl(false, [Validators.requiredTrue]),
  });

  constructor(
    private termsConditionsService: TermsConditionsService,
    private modalCtrl: ModalController,
    private formBuilder: FormBuilder
  ) {}

  aceptTermsConditions() {
    this.termsConditionsService.setCreateWalletUnika(true);
    this.modalCtrl.dismiss({ acept: true })
  }

}
