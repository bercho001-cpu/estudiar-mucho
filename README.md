# Estudiar Mucho 📚

Una aplicación web moderna para generar flashcards inteligentes desde cualquier documento usando IA.

## 🌟 Descripción

Estudiar Mucho es una herramienta de estudio impulsada por IA que convierte automáticamente tus documentos (PDF, Word, PowerPoint) en tarjetas de estudio (flashcards) personalizadas. Utiliza Google Vertex AI con Gemini 2.5 Flash para analizar el contenido y generar preguntas y respuestas relevantes en el mismo idioma del documento.

## ✨ Características

- 📄 **Soporte multi-formato**: PDF, DOCX, DOC, PPTX, PPT
- 🤖 **IA Avanzada**: Powered by Google Vertex AI (Gemini 2.5 Flash)
- 🌍 **Multi-idioma**: Genera flashcards en el mismo idioma del documento
- 💾 **Guardado en la nube**: Guarda tus sets de flashcards con Firebase
- 🎨 **Interfaz moderna**: Diseño limpio y responsivo con dark mode
- 🔐 **Autenticación**: Sistema de login seguro con Firebase Auth
- ⚡ **Rápido y eficiente**: Respuestas en segundos

## 🚀 Demo

**Live Preview**: [Desplegar en Vercel](https://vercel.com/new/clone?repository-url=https://github.com/bercho001-cpu/estudiar-mucho)

**Repositorio**: https://github.com/bercho001-cpu/estudiar-mucho

## 🛠️ Tecnologías

- **Frontend**: Next.js 16, React 19, TypeScript, TailwindCSS
- **IA**: Google Vertex AI (Gemini 2.5 Flash), Vercel AI SDK
- **Backend**: Next.js API Routes
- **Base de datos**: Firebase Firestore
- **Autenticación**: Firebase Auth
- **Parsers**: pdf-parse, mammoth, jszip
- **UI/UX**: Framer Motion, Lucide Icons

## 📦 Instalación

```bash
# Clonar el repositorio
git clone https://github.com/bercho001-cpu/estudiar-mucho.git
cd estudiar-mucho

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.local.example .env.local
# Editar .env.local con tus credenciales

# Ejecutar en desarrollo
npm run dev
```

## 🔑 Variables de Entorno

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Google Vertex AI
GOOGLE_CLOUD_PROJECT_ID=
GOOGLE_CLOUD_LOCATION=
GCP_SERVICE_ACCOUNT_JSON=
VERTEX_AI_MODEL=gemini-2.5-flash
```

## 📝 Uso

1. **Sube tu documento**: Arrastra o selecciona un archivo (PDF, Word, PowerPoint)
2. **Personaliza (opcional)**: Añade instrucciones específicas para las flashcards
3. **Genera**: Haz clic en "Generar Flashcards" y espera unos segundos
4. **Estudia**: Navega por tus flashcards con animaciones suaves
5. **Guarda**: Inicia sesión y guarda tus sets para acceder después

## 🎯 Características Técnicas

- ✅ Server-side rendering con Next.js
- ✅ Type-safe con TypeScript
- ✅ Structured output con Zod schemas
- ✅ Retry automático en caso de fallos
- ✅ Manejo de errores robusto
- ✅ Optimizado para Vercel
- ✅ Firestore rules seguras
- ✅ Responsive design

## 🤝 Contribuir

Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 👤 Autor

**Fer**

---

⭐ Si te gusta este proyecto, dale una estrella en GitHub!