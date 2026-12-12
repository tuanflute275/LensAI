# LensAI — AI Photo Coach

Trợ lý nhiếp ảnh AI cá nhân. Hướng dẫn realtime về góc máy, bố cục, tư thế và ánh sáng.

## Tech Stack

- **Mobile**: React Native + Expo SDK 52 + TypeScript + Expo Router
- **State**: Zustand + TanStack Query
- **Backend**: Python FastAPI + PostgreSQL + Redis
- **AI**: OpenAI GPT-4o / Anthropic Claude / Ollama (self-hosted)
- **Build**: EAS Build + EAS Submit → TestFlight

## Cài đặt trên Windows

### 1. Yêu cầu
```
Node.js 20+
Python 3.12+
Git
VS Code
```

### 2. Cài Expo CLI
```
npm install -g expo-cli eas-cli
```

### 3. Clone và cài dependencies
```
cd E:\Tools\active\LensAI
npm install
```

### 4. Tạo file .env
```
copy .env.example .env
```

### 5. Chạy development
```
npx expo start
```
Scan QR bằng Expo Go app trên iPhone.

---

## Backend

### Cài đặt
```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Điền DATABASE_URL, SECRET_KEY, AI keys vào .env
```

### Chạy
```
uvicorn app.main:app --reload
# API docs: http://localhost:8000/api/docs
```

### Với Docker
```
docker-compose up -d
```

---

## Build iOS từ Windows (EAS Build)

### Lần đầu setup
```
eas login
eas build:configure
```

### Build development client
```
eas build --platform ios --profile development
```
Scan QR để cài lên iPhone thật.

### Build cho TestFlight
```
eas build --platform ios --profile preview
```
Sau đó submit:
```
eas submit --platform ios
```

---

## Cấu trúc project

```
app/              Expo Router screens
  (tabs)/         5 tabs chính
  photo/          Photo analysis & detail
src/
  components/     UI components (Button, Card, CameraOverlay...)
  services/
    ai/           Composition + Lighting analyzer (rule-based)
    api/          API client + endpoints
  stores/         Zustand stores (auth, camera, photo)
  theme/          Colors, Typography, Spacing
  types/          TypeScript types
backend/
  app/
    api/v1/       REST endpoints (auth, photos, ai)
    core/         Config, Security, Database
    models/       SQLAlchemy models
    services/     AI service (OpenAI/Anthropic/Ollama abstraction)
```

---

## AI Provider

Đổi provider trong `backend/.env`:
```
AI_PROVIDER=openai     # GPT-4o-mini
AI_PROVIDER=anthropic  # Claude Haiku
AI_PROVIDER=ollama     # Tự host (cần chạy Ollama + llava model)
```
Không cần sửa code — abstraction layer tự routing.

---

## Roadmap

- [x] Phase 1: Project foundation, theme, navigation
- [x] Phase 2: UI — tất cả 5 tabs
- [x] Phase 3: Camera với AI overlay + score realtime
- [x] Phase 4: AI Engine (rule-based, production-ready structure)
- [x] Phase 5: Photo Editor (manual sliders + One-Tap AI Enhance)
- [x] Phase 6: Backend FastAPI + DB + AI service abstraction
- [ ] Phase 7: Tích hợp ML model thật (TensorFlow.js / Core ML)
- [ ] Phase 8: Pose wireframe overlay (học từ Superpose)
- [ ] Phase 9: TestFlight deployment
