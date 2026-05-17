import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  OnDestroy,
  OnInit,
  ViewChild,
  ElementRef
} from '@angular/core';
import { IonContent, IonIcon }                                                   from '@ionic/angular/standalone';
import { NgxSpinnerService }                                                     from 'ngx-spinner';
import { CommonModule }                                                          from '@angular/common';
import { ToastrService }                                                         from 'ngx-toastr';
import { v4 as uuidv4 }                                                          from 'uuid';

import { HeaderComponent }                                                       from 'src/app/components/header/header.component';
import { UploadService }                                                         from 'src/app/services/upload.service';
import { IdentityVerificationService, PermissionsResponse, PendingVerification } from 'src/app/services/identity-verification.service';

// ============================================
// INTERFACES
// ============================================

export interface IdentityVerificationData {
  id: string | null;
  frontDocumentUrl: string | null;
  backDocumentUrl: string | null;
  selfieUrl: string | null;
  verifiedAt: Date | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  /**
   * - 'not_started' → nunca ha enviado documentos
   * - 'pending'     → envió documentos, esperando revisión del admin
   * - 'verified'    → admin aprobó
   * - 'failed'      → admin rechazó (puede volver a intentarlo)
   */
  status: 'not_started' | 'pending' | 'verified' | 'failed';
  verificationId?: string;
  submittedAt?: Date | null;
}

export interface SubmitVerificationPayload {
  userId: string;
  documentType: 'national_id';
  status: 'pending';
  frontDocumentUrl: string;
  backDocumentUrl: string;
  selfieUrl: string;
}

export interface IdentityVerificationResponse {
  id: string;
  userId: string;
  documentType: string;
  status: 'not_started' | 'pending' | 'verified' | 'failed';
  frontDocumentUrl: string;
  backDocumentUrl: string;
  selfieUrl: string;
  createdAt: string;
  updatedAt: string;
}

export const DOCUMENT_TYPE = 'national_id' as const;


// ============================================
// COMPONENT
// ============================================

@Component({
  selector: 'app-identity-verification',
  templateUrl: './identity-verification.page.html',
  styleUrls: ['./identity-verification.page.scss'],
  standalone: true,
  imports: [IonContent, HeaderComponent, IonIcon, CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class IdentityVerificationPage implements OnInit, OnDestroy {

  // ============================================
  // VIEW CHILDREN
  // ============================================

  @ViewChild('videoElement') videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') canvasElement!: ElementRef<HTMLCanvasElement>;

  // ============================================
  // VIEW STATE FLAGS
  // ============================================

  isAlreadyVerified: boolean = false;
  isPendingReview:   boolean = false;
  isSubmitError:     boolean = false;
  isSubmitting:      boolean = false;
  isLoadingStatus:   boolean = false;

  verificationData: IdentityVerificationData | null = null;

  // ============================================
  // CAPTURE STATE
  // ============================================

  step: number = 0;

  // base64 local — solo para preview en pantalla
  frontDocumentPhoto: string | null = null;
  backDocumentPhoto:  string | null = null;
  selfiePhoto:        string | null = null;

  isCameraActive:        boolean = false;
  isFaceDetected:        boolean = false;
  mediaStream:           MediaStream | null = null;
  faceDetectionInterval: any = null;

  private userId: string = '';

  constructor(
    private spinner:         NgxSpinnerService,
    private toastr:          ToastrService,
    private uploadService:   UploadService,
    private identityService: IdentityVerificationService
  ) {}

  ngOnInit() {
    try {
      const raw  = localStorage.getItem('appUnika_user');
      const user = raw ? JSON.parse(raw) : null;
      this.userId = user?.userID ?? '';
    } catch {
      this.userId = '';
    }
    this.loadVerificationStatus();
  }

  ngOnDestroy() {
    this.stopCamera();
  }

  // ============================================
  // INITIALIZATION
  // ============================================

  /**
   * Punto de entrada al abrir la pantalla.
   *
   * GET /api/user/{userId}/permissions
   *   identityVerified: true  → vista verified (read-only)
   *   identityVerified: false → mostrar flujo de captura
   *
   * Si el backend en el futuro devuelve el status del registro
   * (pending / failed) dentro de permissions, mapear aquí.
   */
  private loadVerificationStatus() {
    if (!this.userId) {
      this.step = 0;
      return;
    }

    this.isLoadingStatus = true;

    this.identityService.getPermissions(this.userId).subscribe({
      next: (permissions: PermissionsResponse) => {
        this.isLoadingStatus = false;

        if (permissions.identityVerified && permissions.approvedVerification) {
          // Verificado — vista read-only con documentos aprobados
          const v = permissions.approvedVerification;
          this.verificationData = {
            id:               v.id,
            status:           'verified',
            frontDocumentUrl: v.frontDocumentUrl || null,
            backDocumentUrl:  v.backDocumentUrl  || null,
            selfieUrl:        v.selfieUrl        || null,
            verifiedAt:       v.updatedAt ? new Date(v.updatedAt) : null,
            createdAt:        v.createdAt ? new Date(v.createdAt) : null,
            updatedAt:        v.updatedAt ? new Date(v.updatedAt) : null,
            submittedAt:      v.createdAt ? new Date(v.createdAt) : null,
            verificationId:   v.id
          };
          this.isAlreadyVerified = true;

        } else if (!permissions.identityVerified && permissions.pendingVerification) {
          // Documentos enviados, esperando revisión del admin
          const p = permissions.pendingVerification;
          this.verificationData = {
            id:               p.id,
            status:           'pending',
            frontDocumentUrl: p.frontDocumentUrl || null,
            backDocumentUrl:  p.backDocumentUrl  || null,
            selfieUrl:        p.selfieUrl        || null,
            verifiedAt:       null,
            createdAt:        p.createdAt ? new Date(p.createdAt) : null,
            updatedAt:        p.updatedAt ? new Date(p.updatedAt) : null,
            submittedAt:      p.createdAt ? new Date(p.createdAt) : null,
            verificationId:   p.id
          };
          this.isPendingReview = true;

        } else {
          // Sin verificación previa — flujo de captura desde paso 0
          this.step = 0;
        }
      },
      error: () => {
        this.isLoadingStatus = false;
        this.step = 0;
      }
    });
  }

  // ============================================
  // STEP NAVIGATION
  // ============================================

  goToNextStep() {
    this.stopCamera();
    this.step++;
    if (this.step === 1 || this.step === 2) {
      setTimeout(() => this.startCamera(), 300);
    }
  }

  goToPreviousStep() {
    this.stopCamera();
    this.step--;
    setTimeout(() => this.startCamera(), 300);
  }

  // ============================================
  // CAMERA — getUserMedia para los 3 pasos
  // pasos 0 y 1: cámara trasera (environment)
  // paso 2:      cámara frontal (user) + detección de cara
  // ============================================

  isCameraLoading: boolean = false;

  async startCamera() {
    try {
      this.isCameraLoading = true;
      const facingMode = this.step === 2 ? 'user' : 'environment';

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });

      if (this.videoElement) {
        this.videoElement.nativeElement.srcObject = this.mediaStream;
        this.isCameraActive  = true;
        this.isCameraLoading = false;
        this.videoElement.nativeElement.onloadedmetadata = () => {
          this.videoElement.nativeElement.play();
          if (this.step === 2) this.startFaceDetection();
        };
      } else {
        this.isCameraLoading = false;
      }
    } catch (error) {
      this.isCameraLoading = false;
      console.error('Camera error:', error);
      this.toastr.error('No se pudo acceder a la cámara. Verifica los permisos.');
    }
  }

  stopCamera() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(t => t.stop());
      this.mediaStream = null;
    }
    if (this.faceDetectionInterval) {
      clearInterval(this.faceDetectionInterval);
      this.faceDetectionInterval = null;
    }
    this.isCameraActive = false;
    this.isFaceDetected = false;
  }

  // ============================================
  // DOCUMENT CAPTURE (pasos 0 y 1)
  // ============================================

  captureDocument(side: 'front' | 'back') {
    if (!this.videoElement) return;
    const video  = this.videoElement.nativeElement;
    const canvas = document.createElement('canvas');
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photo = canvas.toDataURL('image/jpeg', 0.92);
      side === 'front'
        ? (this.frontDocumentPhoto = photo)
        : (this.backDocumentPhoto  = photo);
      this.stopCamera();
    }
  }

  retakeDocument(side: 'front' | 'back') {
    side === 'front'
      ? (this.frontDocumentPhoto = null)
      : (this.backDocumentPhoto  = null);
    setTimeout(() => this.startCamera(), 100);
  }

  onFrontDocumentUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.readFileAsBase64(input.files[0]).then(b64 => {
        this.frontDocumentPhoto = b64;
      });
    }
  }

  onBackDocumentUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.readFileAsBase64(input.files[0]).then(b64 => {
        this.backDocumentPhoto = b64;
      });
    }
  }

  private readFileAsBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload  = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ============================================
  // FACE DETECTION (paso 2)
  // ============================================

  startFaceDetection() {
    this.faceDetectionInterval = setInterval(() => this.detectFace(), 500);
  }

  detectFace() {
    if (!this.videoElement || !this.canvasElement) return;
    const video  = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;
    const ctx    = canvas.getContext('2d');
    if (!ctx || video.readyState !== video.HAVE_ENOUGH_DATA) return;

    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    /**
     * TODO: reemplazar con detección real.
     *
     * Opción A — face-api.js:
     *   const d = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions());
     *   this.isFaceDetected = !!d;
     *
     * Opción B — MediaPipe FaceMesh:
     *   faceMesh.onResults(r => { this.isFaceDetected = r.multiFaceLandmarks.length > 0; });
     *
     * Opción C — Backend liveness endpoint:
     *   this.identityService.detectFace(canvas.toDataURL())
     *     .subscribe(r => { this.isFaceDetected = r.faceDetected; });
     */

    // SIMULACIÓN — eliminar en producción:
    if (!this.isFaceDetected && this.isCameraActive) {
      setTimeout(() => { this.isFaceDetected = true; }, 2000);
    }
  }

  captureSelfie() {
    if (!this.isFaceDetected || !this.videoElement) return;
    const video  = this.videoElement.nativeElement;
    const canvas = document.createElement('canvas');
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      this.selfiePhoto = canvas.toDataURL('image/jpeg', 0.92);
      this.stopCamera();
    }
  }

  retakeSelfie() {
    this.selfiePhoto    = null;
    this.isFaceDetected = false;
    setTimeout(() => this.startCamera(), 100);
  }

  // ============================================
  // SUBMIT FOR REVIEW
  // ============================================

  /**
   * Flujo completo:
   *
   * 1. Convierte los 3 base64 a Blob
   * 2. Sube las 3 imágenes en paralelo a Krathemis con UploadService
   * 3. POST /api/user/identity-verification con las 3 URLs resultantes
   * 4. Guarda el id del registro en localStorage
   * 5. Muestra la vista "En revisión"
   */
  async submitVerification() {
    if (!this.frontDocumentPhoto || !this.backDocumentPhoto || !this.selfiePhoto) return;

    this.isSubmitting  = true;
    this.isSubmitError = false;

    try {
      const frontBlob  = this.base64ToBlob(this.frontDocumentPhoto);
      const backBlob   = this.base64ToBlob(this.backDocumentPhoto);
      const selfieBlob = this.base64ToBlob(this.selfiePhoto);

      const basePath = `identity-verification/${this.userId}`;

      const [frontUrl, backUrl, selfieUrl] = await Promise.all([
        this.uploadService.uploadFile(frontBlob,  `${basePath}/${uuidv4()}.jpg`),
        this.uploadService.uploadFile(backBlob,   `${basePath}/${uuidv4()}.jpg`),
        this.uploadService.uploadFile(selfieBlob, `${basePath}/${uuidv4()}.jpg`)
      ]);

      if (!frontUrl || !backUrl || !selfieUrl) {
        throw new Error('Upload to Krathemis failed');
      }

      const payload: SubmitVerificationPayload = {
        userId:           this.userId,
        documentType:     DOCUMENT_TYPE,
        status:           'pending',
        frontDocumentUrl: frontUrl,
        backDocumentUrl:  backUrl,
        selfieUrl:        selfieUrl
      };

      this.identityService.submit(payload).subscribe({
        next:  (res) => this.onSubmitSuccess(res),
        error: (err) => this.onSubmitError(err)
      });

    } catch (err) {
      this.onSubmitError(err);
    }
  }

  private onSubmitSuccess(res: IdentityVerificationResponse) {
    this.isSubmitting = false;


    this.verificationData = {
      id:               res.id,
      frontDocumentUrl: res.frontDocumentUrl,
      backDocumentUrl:  res.backDocumentUrl,
      selfieUrl:        res.selfieUrl,
      verifiedAt:       null,
      submittedAt:      new Date(res.createdAt),
      status:           'pending',
      verificationId:   res.id
    };

    this.isPendingReview = true;
  }

  private onSubmitError(error: any) {
    this.isSubmitting  = false;
    this.isSubmitError = true;
    console.error('Submit verification error:', error);
    this.toastr.error('Error al enviar los documentos. Intenta de nuevo.');
  }

  /** Retry después de error — vuelve al selfie con las fotos intactas */
  retrySubmit() {
    this.isSubmitError  = false;
    this.isSubmitting   = false;
    this.isCameraLoading = false;
    this.step = 2;
    setTimeout(() => this.startCamera(), 300);
  }

  // ============================================
  // HELPERS
  // ============================================

  private base64ToBlob(base64: string): Blob {
    const [header, data] = base64.split(',');
    const mime           = header.match(/:(.*?);/)![1];
    const binary         = atob(data);
    const array          = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      array[i] = binary.charCodeAt(i);
    }
    return new Blob([array], { type: mime });
  }

  // ============================================
  // DEV ONLY — eliminar antes de producción
  // ============================================

  /**
   * Llamar en ngOnInit() para previsualizar estados sin backend:
   *   this.mockState('verified');
   */
  private mockState(status: IdentityVerificationData['status']) {
    const mocks: Record<string, IdentityVerificationData> = {
      not_started: {
        id: null, status: 'not_started',
        frontDocumentUrl: null, backDocumentUrl: null, selfieUrl: null,
        verifiedAt: null, submittedAt: null
      },
      pending: {
        id: 'VER-MOCK-001', status: 'pending',
        frontDocumentUrl: null, backDocumentUrl: null, selfieUrl: null,
        verifiedAt: null, submittedAt: new Date(), verificationId: 'VER-MOCK-001'
      },
      verified: {
        id: 'VER-MOCK-002', status: 'verified',
        frontDocumentUrl: 'https://placehold.co/400x250',
        backDocumentUrl:  'https://placehold.co/400x250',
        selfieUrl:        'https://placehold.co/200x200',
        verifiedAt:       new Date('2026-01-15T10:30:00Z'),
        submittedAt:      new Date('2026-01-14T09:00:00Z'),
        verificationId:   'VER-MOCK-002'
      },
      failed: {
        id: 'VER-MOCK-003', status: 'failed',
        frontDocumentUrl: null, backDocumentUrl: null, selfieUrl: null,
        verifiedAt: null, submittedAt: new Date('2026-01-14T09:00:00Z'),
        verificationId:   'VER-MOCK-003'
      }
    };

    this.verificationData = mocks[status];
    if (status === 'verified') { this.isAlreadyVerified = true; return; }
    if (status === 'pending')  { this.isPendingReview   = true; return; }
    this.step = 0;
  }
}
