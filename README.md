# Unika App

Aplicación híbrida desarrollada con **Angular 19**, **Ionic 8** y **Capacitor 7**. Este proyecto está diseñado para funcionar como PWA, Android e iOS app.

---

## 🧱 Tecnologías

- **Angular**: 19.x
- **Ionic Framework**: 8.x
- **Capacitor**: 7.x
- **NodeJS**: 20.x
- **npm**: 10.x

---

## 🚀 Scripts disponibles

```bash
npm start           # Inicia el servidor de desarrollo (ng serve)
npm run build       # Compila el proyecto (ng build)
npm run watch       # Compila y observa cambios con configuración development
npm run test        # Ejecuta pruebas unitarias
npm run lint        # Ejecuta el linter



🌐 Servidor de desarrollo

Ejecuta el servidor con:
ionic serve

En entornos específicos:
ionic serve --configuration=dev
ionic serve --configuration=test
ionic serve --configuration=production


🧪 Live Reload en dispositivo
Conectado a dispositivo Android o iOS:
ionic cap run android -l --external
ionic cap run ios -l --external

Con configuración de entorno:
ionic cap run android -l --external --configuration=dev
ionic cap run ios -l --external --configuration=dev


🛠️ Build de la aplicación
ng build --configuration=dev
ng build --configuration=test
ng build --configuration=production


📱 Compilar para Android
ionic cap build android
ionic cap build android --configuration=dev


🍏 Compilar para iOS
ionic cap build ios
ionic cap build ios --configuration=dev


🧪 Generar APK de prueba
Desde Android Studio, abre el proyecto en el directorio android/ y genera el APK de prueba (debug):
android/app/build/outputs/apk/debug/app-debug.apk


☁️ Subir APK a Firebase App Distribution

Instala la herramienta:
npm install -g firebase-tools

Inicia sesión:
firebase login

Sube el archivo APK:
firebase appdistribution:distribute ./android/app/build/outputs/apk/debug/app-debug.apk --app <ANDROID_APP_ID> --release-notes "Versión de prueba" --groups "developer"


🍎 Subir .IPA (iOS) a Firebase App Distribution
Genera el archivo App.ipa con Xcode

Sube el archivo:
firebase appdistribution:distribute /ruta/App.ipa --app <IOS_APP_ID> --release-notes "Versión iOS de prueba" --groups "developer"





📦 Versiones de dependencias
Ionic
Ionic CLI: 7.x (verifica con ionic -v)

Ionic Framework: @ionic/angular@^8.0.0

@ionic/angular-toolkit: ^12.0.0

Angular
Angular CLI: ^19.0.0

Angular Core: ^19.0.0

@angular-devkit/build-angular: ^19.0.0

TypeScript: ~5.6.3

Capacitor
@capacitor/cli: 7.4.0

@capacitor/core: 7.4.0

@capacitor/app: 7.0.1

@capacitor/haptics: 7.0.1

@capacitor/keyboard: 7.0.1

@capacitor/status-bar: 7.0.1

Sistema
NodeJS: v20.19.2

npm: 10.8.2



📁 Estructura de entornos
Asegúrate de tener configurados estos archivos en src/environments/:

environment.ts (default)

environment.dev.ts

environment.test.ts

environment.prod.ts
