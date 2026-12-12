# LensAI — Checklist

## ✅ Đã làm
- [x] Toàn bộ UI: Camera, Home, Pose, Edit, Profile, Analyze
- [x] Gemini 1.5 Flash — phân tích ảnh thật sau khi chụp (bố cục, ánh sáng, chất lượng, tiếng Việt)
- [x] Horizon level indicator — đường cân bằng thật dùng DeviceMotion
- [x] Bỏ fake random scores trên camera
- [x] Expo SDK 58, Node 22, Expo Go hoạt động
- [x] Backend FastAPI (Python) — auth, photo history, AI abstraction layer

---

## 🔲 Cần làm tiếp

### Real-time Camera (cần EAS custom build)
- [ ] Chuyển sang `react-native-vision-camera` (thay expo-camera)
- [ ] Tích hợp ML Kit face detection — detect khuôn mặt real-time
- [ ] Compose scoring thật dựa trên vị trí khuôn mặt (rule of thirds)
- [ ] Body/pose detection — cần native plugin (MediaPipe hoặc Apple Vision)
- [ ] Exposure warning real-time — đọc pixel từ camera frame

### AI & Phân tích
- [ ] AI Chat — hỏi đáp về cách chụp ảnh (Gemini conversational)
- [ ] Lịch sử phân tích — lưu kết quả Gemini vào AsyncStorage
- [ ] So sánh before/after — chụp lại cùng góc độ, so sánh điểm

### Pose Reference (kiểu Superpose)
- [ ] Upload ảnh mẫu → overlay bán trong suốt lên camera (ghost overlay)
- [ ] Thư viện pose mẫu có ảnh thật (không phải icon)
- [ ] Điều chỉnh opacity, scale, vị trí overlay bằng gesture

### Edit & Export
- [ ] Kết nối slider chỉnh sửa với expo-image-manipulator (hiện chỉ là UI)
- [ ] Lưu ảnh đã chỉnh vào thư viện
- [ ] Share ảnh trực tiếp lên mạng xã hội

### Backend & Auth
- [ ] Deploy backend FastAPI lên cloud (Railway / Render)
- [ ] Màn hình đăng nhập / đăng ký thật (hiện bỏ qua)
- [ ] Lưu lịch sử ảnh và phân tích lên server

### UX & Polish
- [ ] Splash screen animation
- [ ] Onboarding 3 bước (lần đầu mở app)
- [ ] Dark/light mode toggle
- [ ] Hỗ trợ iPad layout
- [ ] Thông báo push (nhắc chụp ảnh hàng ngày)

### Production
- [ ] EAS Build — tạo file .ipa để submit App Store
- [ ] App Store listing (screenshots, description, keywords)
- [ ] TestFlight beta testing
