# STYLE GUIDE: MÔ PHỎNG PHÒNG THÍ NGHIỆM ĐIỆN TỬ TƯƠNG TỰ (VNU-UET LAB)

Tài liệu này định nghĩa hệ thống thiết kế (Design System), bố cục (Layout), bảng màu, đặc tả từng thiết bị và cơ chế tương tác để AI Agent xây dựng ứng dụng web mô phỏng thí nghiệm điện tử.

---

## 1. Triết lý thiết kế (Design Philosophy)
* **Phong cách:** *Tactile Skeuomorphism kết hợp Modern Clean UI* — Các thiết bị phần cứng được mô phỏng chân thực, sắc nét (núm xoay, màn hình LCD/OLED, jack cắm bắp chuối, đầu nối BNC), đặt trên một giao diện điều khiển web tối giản, hiện đại.
* **Tính trực quan cao:** Phân biệt rõ ràng giữa các kênh tín hiệu (CH1 Vàng, CH2 Xanh dương), các cực nguồn (Đỏ `+`, Đen `GND`, Xanh dương `-`) và trạng thái bật/tắt của thiết bị.
* **Kiến trúc mô-đun (Modular):** 4 thiết bị đo/nguồn là cố định (dùng chung), trong khi **Bản mạch thí nghiệm (Circuit Board)** ở giữa bộ nguồn có thể thay đổi linh hoạt theo từng bài học.

---

## 2. Bảng màu (Color Palette)

### 2.1. Không gian làm việc (Workspace)
* **Mặt bàn thí nghiệm (Bench Surface):** `#F1F5F9` (Xám sáng nhẹ, sạch sẽ, không gây lóa) hoặc lưới chấm kỹ thuật `#E2E8F0`.
* **Thanh điều khiển Web (Topbar/Sidebar):** `#0F172A` (Slate 900) với chữ `#F8FAFC`, tạo sự tách biệt giữa UI của web và thiết bị thật.

### 2.2. Vỏ thiết bị (Hardware Chassis)
* **Tektronix (TBS1102C & AFG1022):** Vỏ nhựa trắng ngà/xám sáng `#E5E7EB` đến `#D1D5DB`, viền xám đậm `#4B5563`, logo xanh navy `#003366`.
* **Analog Training System (UET):** Mặt nhôm phay/sơn tĩnh điện màu xám bạc `#CBD5E1`, chữ in lụa màu xanh dương đậm `#1E3A8A` và đen `#111827`.
* **Hioki DT4256:** Vỏ cao su chống sốc màu xanh dương đặc trưng `#2563EB`, thân máy màu xám đen `#1F2937`, nút `HOLD` màu tím `#9333EA`.

### 2.3. Màn hình & Tín hiệu (Displays & Signals)
* **Màn hình Oscilloscope:** Nền đen `#090D16`, lưới chia ô `#1E293B`.
  * **Kênh 1 (CH1):** Vàng phát sáng `#FACC15` (cả tia sóng và vòng viền quanh nút/cổng BNC).
  * **Kênh 2 (CH2):** Xanh dương phát sáng `#38BDF8` (cả tia sóng và vòng viền quanh nút/cổng BNC).
  * **Kênh Math (M):** Cam/Đỏ `#F97316`.
* **Màn hình LCD (Vôn kế số & Hioki):** Nền xanh xám LCD `#9CAFA0` (khi bật) / `#6B7280` (khi tắt), chữ số 7 đoạn màu đen đậm `#111827`.

### 2.4. Dây nối & Đầu cắm (Wires & Terminals)
* **Dương (`+`, `+5V`, `+12V`, `0..+15V`):** Đỏ `#EF4444`
* **Âm (`-`, `-5V`, `-12V`, `0..-15V`):** Xanh dương `#3B82F6`
* **Mass (`GND`, `COM`, `0VAC`):** Đen `#18181B`
* **Cáp đồng trục BNC (Oscilloscope & AFG):** Đen mờ `#27272A` với đầu nối kim loại bạc `#94A3B8`.

---

## 3. Hệ thống chữ viết (Typography)
* **Nhãn thiết bị & UI chung:** `Inter`, `Roboto`, hoặc `Segoe UI` (Sans-serif), viết hoa (`uppercase`) cho các nhãn in trên vỏ máy, cỡ chữ nhỏ sắc nét (`10px - 12px`, `font-weight: 600`).
* **Thông số đo & Màn hình số:** `JetBrains Mono`, `Fira Code`, hoặc font 7 đoạn (`Digital-7` / `Share Tech Mono`) để hiển thị giá trị điện áp, tần số, chu kỳ, đảm bảo số không bị nhảy giật khi thay đổi giá trị (`font-variant-numeric: tabular-nums`).

---

## 4. Bố cục không gian làm việc (Workspace Layout)

Sử dụng bố cục toàn màn hình (`100vw x 100vh`, `overflow: hidden`) có hỗ trợ **Zoom & Pan** (phóng to/thu nhỏ và kéo mặt bàn) để người dùng dễ thao tác trên mọi kích thước màn hình:

1. **Thanh công cụ trên cùng (Top Header - cao `52px`):**
   * Dropdown **Chọn bài thí nghiệm** (VD: *Bài 1: Mạch chỉnh lưu*, *Bài 2: Khuếch đại BJT*, *Bài 3: Khuếch đại thuật toán Op-Amp*...).
   * Nút **Sơ đồ nguyên lý / Hướng dẫn** (mở Drawer trượt từ cạnh phải).
   * Nút **Bật/Tắt nguồn tổng**, **Xóa tất cả dây nối**, **Reset góc nhìn**.
2. **Khu vực mặt bàn thí nghiệm (Main Lab Canvas):**
   * **Hàng trên (hoặc bên trái):** Xếp chồng hoặc đặt cạnh nhau **Tektronix TBS1102C** (trên) và **Tektronix AFG1022** (dưới), giống bố trí thực tế tại phòng lab.
   * **Trung tâm / Bên phải:** Đặt bàn **Analog Training System** (kích thước lớn nhất, là trung tâm cắm dây và lắp bản mạch).
   * **Góc dưới phải (có thể kéo thả tự do):** **Đồng hồ vạn năng Hioki DT4256** (có thể thu gọn hoặc mở rộng, 2 que đo có thể kéo tự do đến bất kỳ điểm đo nào trên bản mạch).

---

## 5. Đặc tả giao diện 4 thiết bị dùng chung

### 5.1. Máy hiện sóng số Tektronix TBS1102C
* **Trái:** Màn hình hiển thị dạng sóng (tỷ lệ 4:3 hoặc 16:10), có lưới 8x10 ô, hiển thị thông số `CH1`, `CH2`, `Timebase (s/div)`, `Trigger`, và dãy 5 nút mềm (softkeys) sát cạnh phải màn hình.
* **Phải:**
  * Nhóm nút chức năng trên cùng: `Measure`, `Cursor`, `Autoset`, `Run/Stop`, `Single`, `Default Setup`.
  * **Vertical:** 2 cột cho Kênh 1 (viền vàng) và Kênh 2 (viền xanh dương), gồm núm xoay `Position`, nút bật/tắt kênh `1`/`2`, và núm xoay `Scale (V/div)`.
  * **Horizontal:** Núm `Position` và `Scale (s/div)`.
  * **Trigger:** Núm `Level` và nút `Menu`.
* **Dưới phải:** 2 cổng BNC đầu vào `1` (vàng) và `2` (xanh dương) để cắm dây đo.

### 5.2. Máy phát hàm Tektronix AFG1022
* **Trái:** Nút nguồn màu xanh lá nhạt góc dưới trái. Màn hình hiển thị tần số (`Freq`), biên độ (`Ampl/Vpp`), độ lệch (`Offset`), dạng sóng hiện tại. Dãy nút chọn dạng sóng nhanh bên dưới màn hình: `Sine`, `Square`, `Ramp`, `Pulse`, `Arb`, `Noise`.
* **Phải:** Bàn phím số (`0-9`, `.`, `+/-`), núm xoay điều chỉnh giá trị, nút chuyển kênh `Ch1/2`.
* **Dưới phải:** 2 cổng BNC đầu ra `Out1` (nút `On/Off` màu vàng) và `Out2` (nút `On/Off` màu xanh dương). Khi bật `On`, nút phát sáng.

### 5.3. Bộ thí nghiệm Analog Training System (UET)
* **Góc trên trái & trên phải:** 2 đồng hồ `DIGITAL VOLTAGE METER` (màn hình LCD + 2 lỗ cắm `+ INPUT -` màu đỏ và xanh).
* **Giữa trên:** Logo và tiêu đề *TRƯỜNG ĐẠI HỌC CÔNG NGHỆ - ĐHQGHN*.
* **Cột bên phải (Khối nguồn):**
  * `AC - POWER SUPPLY`: 3 lỗ cắm `9VAC` (xanh), `0VAC` (đen), `9VAC` (xanh).
  * `DC - POWER SUPPLY`: Hàng trên `+5V` (đỏ), `-5V` (xanh), `+12V` (đỏ), `-12V` (xanh); Hàng dưới 4 lỗ `GND` (đen).
  * `DC - ADJ POWER SUPPLY`: 3 lỗ `0..+15V` (đỏ), `GND` (đen), `0..-15V` (xanh) cùng 2 núm vặn `MIN - MAX` màu đen nắp đỏ.
* **Khung trung tâm (Module Slot):** Khu vực hình chữ nhật lớn có 4 lỗ định vị ở 4 góc — nơi lắp **Bản mạch thí nghiệm** của từng bài.

### 5.4. Đồng hồ vạn năng Hioki DT4256
* **Thân máy:** Dạng cầm tay bo tròn với lớp bọc xanh dương.
* **Màn hình LCD:** Hiển thị giá trị đo, đơn vị (`V`, `mV`, `Ω`, `A`, `Hz`), trạng thái `AUTO`, `HOLD`, `DC/AC`.
* **Nút bấm:** `HOLD` (tím), `FILTER`, `RANGE`, đèn nền.
* **Núm xoay trung tâm (Rotary Selector):** Các nấc `OFF`, `~V` (ACV), `⎓V` (DCV), `Ω`, tụ điện, đi-ốt/thông mạch, `⎓A`, `~A`.
* **Chân cắm & Que đo:** Cổng `A`, `COM` (đen), `V/Ω` (đỏ). Hai đầu que đo (đỏ và đen) có thể kéo thả (drag & drop) chạm vào các điểm test point trên mạch để đọc giá trị tức thời.

---

## 6. Hệ thống Bản mạch theo bài thí nghiệm (Modular Circuit Boards)
Mỗi bài thí nghiệm sẽ render một component bản mạch riêng lắp vừa khít vào **Khung trung tâm** của bộ *Analog Training System*:
* **Nền bản mạch:** Màu xanh lá PCB (`#15803D`) hoặc nền trắng/xám sáng in sơ đồ nguyên lý trực tiếp lên mặt board (giống board thực hành thực tế).
* **Thành phần tương tác trên board:**
  * **Chốt cắm (Test Points / Banana Jacks):** Các điểm đánh dấu rõ tên (`IN`, `OUT`, `Vcc`, `GND`, `A`, `B`, `C`...) cho phép cắm dây nối từ nguồn, máy phát hàm, máy hiện sóng hoặc chạm que đo Hioki.
  * **Linh kiện điều chỉnh được:** Biến trở xoay (Potentiometer), công tắc gạt (Switch), cầu nối (Jumper) có thể click/kéo để thay đổi thông số mạch.
  * **Thông số linh kiện:** In rõ giá trị ($R_1 = 10\text{ k}\Omega$, $C_1 = 10\ \mu\text{F}$, BJT, Op-Amp...) ngay cạnh ký hiệu chuẩn IEEE/IEC.

---

## 7. Quy chuẩn Tương tác (Interaction & UX Rules)

### 7.1. Hệ thống nối dây (Wiring System)
* **Thao tác:** Click vào một jack cắm để bắt đầu kéo dây, click vào jack đích để hoàn tất. Click chuột phải hoặc click vào nút `×` trên dây để gỡ dây.
* **Hiển thị:** Sử dụng đường cong SVG Bézier (`<path>`) có độ võng tự nhiên (mô phỏng trọng lực của dây thật) và đổ bóng nhẹ (`drop-shadow`) để không che khuất các linh kiện bên dưới.
* **Phản hồi (Feedback):** Khi rê chuột gần jack cắm hợp lệ, hiển thị vòng sáng highlight (snap target). Khi hover vào dây đã nối, làm nổi bật dây đó và làm mờ nhẹ các dây khác để dễ dò mạch.

### 7.2. Núm xoay (Rotary Knobs)
* Hỗ trợ **kéo chuột lên/xuống** hoặc **cuộn con lăn chuột (scroll)** khi hover vào núm để tăng/giảm giá trị.
* Hiển thị tooltip nhỏ hiện giá trị chính xác ngay cạnh con trỏ khi đang xoay (VD: `2.50 V/div`, `1.00 kHz`, `+12.0 V`).

### 7.3. Trạng thái & Cảnh báo
* Nếu người dùng cắm dây ngắn mạch (VD: nối trực tiếp `+12V` vào `GND`), hiển thị cảnh báo trực quan (toast thông báo lỗi + hiệu ứng nhấp nháy đỏ tại vị trí sai) thay vì làm treo mô phỏng.

---

## 8. Gợi ý kỹ thuật cho AI Agent (Implementation Hints)
* **Stack đề xuất:** React + TypeScript + Tailwind CSS.
* **Đồ họa & Dây nối:** Dùng **HTML/CSS + SVG** cho vỏ máy, nút bấm và lớp dây nối phủ lên trên (`pointer-events: none` cho SVG container, `pointer-events: auto` cho từng dây). Dùng **HTML5 Canvas** cho màn hình sóng Oscilloscope để đảm bảo tốc độ khung hình mượt mà (`60fps`).
* **Kiến trúc dữ liệu:** Tách biệt hoàn toàn **Circuit Engine** (tính toán điện áp, dòng điện, dạng sóng theo từng bài) với **UI Components** (4 thiết bị chung chỉ đọc dữ liệu từ các node được nối dây để hiển thị).