/**
 * NSG SUPPORT - PUBLIC HOME PAGE
 * Giao diện chính theo yêu cầu mục 5: 4 nút lớn, màu sắc giáo dục công nghệ
 */

const HomePage = {
  render() {
    return `
      <div class="min-h-[calc(100vh-4rem)] flex flex-col justify-between">
        <!-- Hero Section -->
        <div class="bg-gradient-to-b from-blue-900 via-indigo-900 to-slate-900 text-white py-16 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden">
          <!-- Background Glow Elements -->
          <div class="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
          <div class="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>

          <div class="max-w-4xl mx-auto relative z-10">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-800/60 border border-blue-400/30 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-6">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Hệ thống Tiếp nhận Trực tuyến 24/7
            </div>

            <h1 class="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
              PHẢN ÁNH & HỖ TRỢ KỸ THUẬT
            </h1>
            <p class="text-base sm:text-xl text-blue-100/90 font-light max-w-2xl mx-auto mb-10 leading-relaxed">
              Cổng tiếp nhận phản ánh sự cố cơ sở vật chất, thiết bị dạy học, mạng máy tính và điều phối công việc kỹ thuật nội bộ NSG.
            </p>

            <!-- 4 NÚT LỚN THEO YÊU CẦU MỤC 5 -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
              <!-- Nút 1: GỬI PHẢN ÁNH -->
              <a href="#/report" class="group bg-white hover:bg-blue-50 p-6 rounded-2xl shadow-xl hover:shadow-2xl border border-slate-100 transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col justify-between">
                <div>
                  <div class="w-12 h-12 rounded-xl bg-blue-600 group-hover:bg-blue-700 text-white flex items-center justify-center text-xl mb-4 shadow-md transition-colors">
                    <i class="fa-solid fa-paper-plane"></i>
                  </div>
                  <h3 class="text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">
                    GỬI PHẢN ÁNH
                  </h3>
                  <p class="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Báo cáo hư hỏng máy tính, máy chiếu, mạng, điện nước tại phòng học và văn phòng.
                  </p>
                </div>
                <div class="mt-4 flex items-center text-xs font-bold text-blue-600">
                  <span>Gửi phiếu ngay</span>
                  <i class="fa-solid fa-arrow-right ml-1.5 group-hover:translate-x-1 transition-transform"></i>
                </div>
              </a>

              <!-- Nút 2: THEO DÕI PHẢN ÁNH -->
              <a href="#/tracking" class="group bg-white hover:bg-indigo-50 p-6 rounded-2xl shadow-xl hover:shadow-2xl border border-slate-100 transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col justify-between">
                <div>
                  <div class="w-12 h-12 rounded-xl bg-indigo-600 group-hover:bg-indigo-700 text-white flex items-center justify-center text-xl mb-4 shadow-md transition-colors">
                    <i class="fa-solid fa-magnifying-glass"></i>
                  </div>
                  <h3 class="text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                    THEO DÕI PHẢN ÁNH
                  </h3>
                  <p class="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Tra cứu tiến độ xử lý bằng mã yêu cầu (ví dụ: PYC-2026-000001) và đánh giá 5 sao.
                  </p>
                </div>
                <div class="mt-4 flex items-center text-xs font-bold text-indigo-600">
                  <span>Tra cứu tiến độ</span>
                  <i class="fa-solid fa-arrow-right ml-1.5 group-hover:translate-x-1 transition-transform"></i>
                </div>
              </a>

              <!-- Nút 3: HỖ TRỢ KỸ THUẬT -->
              <a href="#/staff" class="group bg-white hover:bg-cyan-50 p-6 rounded-2xl shadow-xl hover:shadow-2xl border border-slate-100 transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col justify-between">
                <div>
                  <div class="w-12 h-12 rounded-xl bg-cyan-600 group-hover:bg-cyan-700 text-white flex items-center justify-center text-xl mb-4 shadow-md transition-colors">
                    <i class="fa-solid fa-toolbox"></i>
                  </div>
                  <h3 class="text-base font-extrabold text-slate-900 group-hover:text-cyan-600 transition-colors uppercase tracking-tight">
                    HỖ TRỢ KỸ THUẬT
                  </h3>
                  <p class="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Dành cho Kỹ thuật viên tiếp nhận công việc hiện trường và cập nhật kết quả xử lý.
                  </p>
                </div>
                <div class="mt-4 flex items-center text-xs font-bold text-cyan-600">
                  <span>Vào cổng KTV</span>
                  <i class="fa-solid fa-arrow-right ml-1.5 group-hover:translate-x-1 transition-transform"></i>
                </div>
              </a>

              <!-- Nút 4: HƯỚNG DẪN -->
              <a href="#guidelines" onclick="document.getElementById('guidelines-section').scrollIntoView({behavior: 'smooth'})" class="group bg-white hover:bg-emerald-50 p-6 rounded-2xl shadow-xl hover:shadow-2xl border border-slate-100 transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col justify-between">
                <div>
                  <div class="w-12 h-12 rounded-xl bg-emerald-600 group-hover:bg-emerald-700 text-white flex items-center justify-center text-xl mb-4 shadow-md transition-colors">
                    <i class="fa-solid fa-book-open"></i>
                  </div>
                  <h3 class="text-base font-extrabold text-slate-900 group-hover:text-emerald-600 transition-colors uppercase tracking-tight">
                    HƯỚNG DẪN
                  </h3>
                  <p class="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Quy trình xử lý sự cố, tiêu chuẩn SLA, cách kết nối thiết bị giảng đường và hotline.
                  </p>
                </div>
                <div class="mt-4 flex items-center text-xs font-bold text-emerald-600">
                  <span>Xem hướng dẫn</span>
                  <i class="fa-solid fa-arrow-right ml-1.5 group-hover:translate-x-1 transition-transform"></i>
                </div>
              </a>
            </div>
          </div>
        </div>

        <!-- 4 Specialized Service Reporting Portals -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <div class="text-center max-w-2xl mx-auto mb-6">
            <h2 class="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight">
              CỔNG TIẾP NHẬN THEO TỪNG PHÂN HỆ
            </h2>
            <p class="text-xs sm:text-sm text-slate-500 mt-1">
              Chọn đúng phân hệ dịch vụ để phản ánh được chuyển trực tiếp tới đơn vị phụ trách xử lý
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <!-- 1. Cơ sở vật chất -->
            <a href="#/report?type=FACILITIES" class="group bg-white hover:bg-blue-50/70 p-5 rounded-2xl border-2 border-slate-200 hover:border-blue-500 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col justify-between">
              <div>
                <div class="w-12 h-12 rounded-2xl bg-blue-100 group-hover:bg-blue-600 text-blue-600 group-hover:text-white flex items-center justify-center text-2xl mb-3 shadow-xs transition-colors">
                  🏫
                </div>
                <h3 class="text-base font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase">
                  Cơ sở vật chất
                </h3>
                <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                  Máy tính, máy chiếu, mạng WiFi, điện nước, bàn ghế giảng đường & phòng làm việc.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                <span>Gửi phản ánh CSVC</span>
                <i class="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
              </div>
            </a>

            <!-- 2. Tài xế -->
            <a href="#/report?type=DRIVER" class="group bg-white hover:bg-amber-50/70 p-5 rounded-2xl border-2 border-slate-200 hover:border-amber-500 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col justify-between">
              <div>
                <div class="w-12 h-12 rounded-2xl bg-amber-100 group-hover:bg-amber-600 text-amber-600 group-hover:text-white flex items-center justify-center text-2xl mb-3 shadow-xs transition-colors">
                  🚗
                </div>
                <h3 class="text-base font-black text-slate-900 group-hover:text-amber-600 transition-colors uppercase">
                  Tài xế – Xe đưa đón
                </h3>
                <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                  Lộ trình, giờ đón/về, tác phong tài xế, điều hòa, an toàn giao thông và vệ sinh xe.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-600">
                <span>Gửi phản ánh Tài xế</span>
                <i class="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
              </div>
            </a>

            <!-- 3. Vệ sinh – Tạp vụ -->
            <a href="#/report?type=CLEANING" class="group bg-white hover:bg-emerald-50/70 p-5 rounded-2xl border-2 border-slate-200 hover:border-emerald-500 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col justify-between">
              <div>
                <div class="w-12 h-12 rounded-2xl bg-emerald-100 group-hover:bg-emerald-600 text-emerald-600 group-hover:text-white flex items-center justify-center text-2xl mb-3 shadow-xs transition-colors">
                  🧹
                </div>
                <h3 class="text-base font-black text-slate-900 group-hover:text-emerald-600 transition-colors uppercase">
                  Vệ sinh – Tạp vụ
                </h3>
                <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                  Vệ sinh nhà vệ sinh, phòng học, hành lang, rác tồn đọng, thiếu giấy xà phòng, mùi khó chịu.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-600">
                <span>Gửi phản ánh Tạp vụ</span>
                <i class="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
              </div>
            </a>

            <!-- 4. Bảo vệ -->
            <a href="#/report?type=SECURITY" class="group bg-white hover:bg-indigo-50/70 p-5 rounded-2xl border-2 border-slate-200 hover:border-indigo-500 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col justify-between">
              <div>
                <div class="w-12 h-12 rounded-2xl bg-indigo-100 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white flex items-center justify-center text-2xl mb-3 shadow-xs transition-colors">
                  🛡️
                </div>
                <h3 class="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase">
                  An ninh – Bảo vệ
                </h3>
                <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                  Thái độ bảo vệ, ca trực vắng mặt, kiểm soát cổng ra vào, trật tự bãi giữ xe & an ninh khuôn viên.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
                <span>Gửi phản ánh Bảo vệ</span>
                <i class="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
              </div>
            </a>
          </div>
        </div>

        <!-- Emergency Hotline & Information -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <div class="bg-gradient-to-r from-red-500 to-rose-600 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl shrink-0">
                <i class="fa-solid fa-phone-volume animate-bounce"></i>
              </div>
              <div>
                <div class="inline-block px-2.5 py-0.5 rounded-full bg-white/25 text-[11px] font-bold uppercase tracking-wider mb-1">
                  Đường dây nóng khẩn cấp
                </div>
                <h3 class="text-xl sm:text-2xl font-black">HỖ TRỢ GIỜ GIẢNG & SỰ CỐ GẤP</h3>
                <p class="text-sm text-red-100 mt-1">
                  Sự cố mất điện toàn khu, máy chiếu hỏng trong giờ thi, mất mạng phòng lab:
                </p>
              </div>
            </div>
            <div class="flex flex-col sm:flex-row items-center gap-3">
              <a href="tel:0909277944" class="px-6 py-3.5 bg-white text-red-600 hover:bg-red-50 font-black text-lg rounded-xl shadow-lg transition-all flex items-center gap-2">
                <i class="fa-solid fa-phone-volume text-red-600"></i>
                <span>0909.277.944</span>
              </a>
              <a href="#/report?priority=KHẨN+CẤP" class="px-5 py-3.5 bg-red-800/50 hover:bg-red-800 text-white font-bold text-sm rounded-xl border border-white/30 transition-all flex items-center gap-2">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>Báo khẩn cấp online</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Guidelines Section (Mục 5) -->
        <div id="guidelines-section" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full border-t border-slate-200">
          <div class="text-center max-w-2xl mx-auto mb-10">
            <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">QUY TRÌNH TIẾP NHẬN & XỬ LÝ</h2>
            <p class="text-sm text-slate-500 mt-2">Hệ thống vận hành theo 5 bước tiêu chuẩn đảm bảo minh bạch, đúng hẹn và chất lượng</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center">
              <div class="w-10 h-10 rounded-full bg-blue-100 text-blue-600 font-black text-base mx-auto flex items-center justify-center mb-3">1</div>
              <h4 class="font-bold text-sm text-slate-800 mb-1">Gửi phản ánh</h4>
              <p class="text-xs text-slate-500">Người dùng gửi yêu cầu qua form online kèm ảnh chụp hiện trường.</p>
            </div>
            <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center">
              <div class="w-10 h-10 rounded-full bg-amber-100 text-amber-600 font-black text-base mx-auto flex items-center justify-center mb-3">2</div>
              <h4 class="font-bold text-sm text-slate-800 mb-1">Tiếp nhận & Phân công</h4>
              <p class="text-xs text-slate-500">Trưởng bộ phận nhận thông báo Telegram tức thì và giao kỹ thuật viên.</p>
            </div>
            <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center">
              <div class="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 font-black text-base mx-auto flex items-center justify-center mb-3">3</div>
              <h4 class="font-bold text-sm text-slate-800 mb-1">Xử lý hiện trường</h4>
              <p class="text-xs text-slate-500">Kỹ thuật viên đến phòng, kiểm tra, chụp ảnh trước/sau và khắc phục sự cố.</p>
            </div>
            <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center">
              <div class="w-10 h-10 rounded-full bg-purple-100 text-purple-600 font-black text-base mx-auto flex items-center justify-center mb-3">4</div>
              <h4 class="font-bold text-sm text-slate-800 mb-1">Nghiệm thu</h4>
              <p class="text-xs text-slate-500">Trưởng phòng nghiệm thu đạt chất lượng hoặc yêu cầu xử lý lại.</p>
            </div>
            <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center">
              <div class="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 font-black text-base mx-auto flex items-center justify-center mb-3">5</div>
              <h4 class="font-bold text-sm text-slate-800 mb-1">Hoàn thành & Đánh giá</h4>
              <p class="text-xs text-slate-500">Người gửi tra cứu bằng mã yêu cầu và đánh giá dịch vụ 1 - 5 sao.</p>
            </div>
          </div>

          <!-- Hướng dẫn đăng nhập & gửi phản ánh (gọn 1 trang) -->
          <div class="mt-10 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
              <div>
                <h3 class="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                  <i class="fa-solid fa-right-to-bracket text-blue-600"></i>
                  <span>HƯỚNG DẪN ĐĂNG NHẬP & GỬI PHẢN ÁNH (5 BƯỚC)</span>
                </h3>
                <p class="text-xs text-slate-500 mt-0.5">Nhấn vào từng ảnh để xem phóng to nếu cần.</p>
              </div>
              <span class="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold border border-blue-200 self-start sm:self-auto">
                phananh.nsgpc.edu.vn
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              ${[
                { step: 1, title: 'Truy cập cổng thông tin', desc: 'Mở trình duyệt vào phananh.nsgpc.edu.vn hoặc quét mã QR.', img: '/assets/images/guidelines/image1.png' },
                { step: 2, title: 'Chọn Gửi phản ánh', desc: 'Nhấn mục "GỬI PHẢN ÁNH" hoặc "Gửi phiếu ngay".', img: '/assets/images/guidelines/image2.png' },
                { step: 3, title: 'Đăng nhập Google', desc: 'Nhấn nút "ĐĂNG NHẬP BẰNG GOOGLE" để xác thực.', img: '/assets/images/guidelines/image3.png' },
                { step: 4, title: 'Chọn tài khoản Google', desc: 'Chọn tài khoản Google đang dùng trên thiết bị.', img: '/assets/images/guidelines/image4.png' },
                { step: 5, title: 'Xác thực & Gửi phiếu', desc: 'Hiện "Đã xác thực", chọn phân hệ, điền thông tin và gửi.', img: '/assets/images/guidelines/image5.png' }
              ].map(item => `
                <div class="bg-slate-50 rounded-xl border border-slate-200 p-3 flex flex-col">
                  <div class="flex items-center gap-2 mb-2">
                    <span class="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0">${item.step}</span>
                    <h4 class="font-extrabold text-xs text-slate-900 leading-tight">${item.title}</h4>
                  </div>
                  <p class="text-[11px] text-slate-600 mb-2.5 min-h-[32px]">${item.desc}</p>
                  <a href="${item.img}" target="_blank" class="mt-auto block rounded-lg overflow-hidden border border-slate-200 bg-white hover:opacity-90 transition-opacity" title="Nhấn để xem ảnh lớn">
                    <img src="${item.img}" alt="Bước ${item.step}: ${item.title}" class="w-full h-44 object-contain bg-slate-100" loading="lazy">
                  </a>
                </div>
              `).join('')}
            </div>

            <div class="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-slate-600">
              <span class="font-bold text-slate-800"><i class="fa-solid fa-circle-info text-blue-600 mr-1"></i>Lưu ý:</span>
              <span>• Chọn đúng phân hệ (CSVC, Tài xế, Vệ sinh, Bảo vệ)</span>
              <span>• Ghi rõ cơ sở, tầng, phòng & đính kèm ảnh thực tế</span>
              <span>• Lưu mã phiếu để tra cứu tại <b>THEO DÕI PHẢN ÁNH</b></span>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <footer class="bg-slate-950 text-slate-400 py-8 px-4 border-t border-slate-800 text-center text-xs">
          <p class="font-semibold text-slate-300">NSG SUPPORT © 2026 - HỆ THỐNG PHẢN ÁNH & HỖ TRỢ KỸ THUẬT</p>
          <p class="mt-1 text-slate-400 font-medium">Phát Triển Bởi: <span class="text-blue-400 font-bold">HobberDz52</span></p>
        </footer>
      </div>
    `;
  }
};

window.HomePage = HomePage;
