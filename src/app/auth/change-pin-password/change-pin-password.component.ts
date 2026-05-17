import { CommonModule }                                                        from '@angular/common';
import { Component, ElementRef, EventEmitter, Output, QueryList, ViewChildren }                      from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule }                       from '@angular/forms';
import { IonIcon }                                                                                   from "@ionic/angular/standalone";

@Component({
  selector: 'app-change-pin-password',
  templateUrl: './change-pin-password.component.html',
  styleUrls: ['./change-pin-password.component.scss'],
  imports: [
    ReactiveFormsModule,
    IonIcon,
    CommonModule
  ]
})
export class ChangePinPasswordComponent {
  @ViewChildren('pinInput')   pinInputs!:  QueryList<ElementRef>;
  @ViewChildren('pinInput2')  pinInputs2!: QueryList<ElementRef>;
  @Output() changePin: EventEmitter<{ pin: string, c_pin: string }> =
  new EventEmitter<{ pin: string, c_pin: string }>();

  formChangePassowrd: FormGroup = this.formBuilder.group({
    pin: this.formBuilder.array(Array(5).fill('').map(() => new FormControl(''))),
    c_pin: this.formBuilder.array(Array(5).fill('').map(() => new FormControl('')))
  });

  showPin = false;
  showPin2 = false;

  constructor(
    private formBuilder: FormBuilder
  ) { }

  get pinControls() {
    return this.formChangePassowrd.get('pin') as FormArray;
  }
  get c_pinControls() {
    return this.formChangePassowrd.get('c_pin') as FormArray;
  }

  changePassword() {
    this.changePin.emit({
      pin: this.pinControls.value.join(''),
      c_pin: this.c_pinControls.value.join('')
    })
  }

  onInput(event: any, index: number) {
    const input = event.target;
    const value = input.value;

    if (value && index < this.pinInputs.length - 1) {
      this.pinInputs.toArray()[index + 1].nativeElement.focus();
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Backspace' && !input.value && index > 0) {
      this.pinInputs.toArray()[index - 1].nativeElement.focus();
    }
  }

  onInput2(event: any, index: number) {
    const input = event.target;
    const value = input.value;

    if (value && index < this.pinInputs.length - 1) {
      this.pinInputs2.toArray()[index + 1].nativeElement.focus();
    }
  }

  onKeyDown2(event: KeyboardEvent, index: number) {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Backspace' && !input.value && index > 0) {
      this.pinInputs2.toArray()[index - 1].nativeElement.focus();
    }
  }




}
