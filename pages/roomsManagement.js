/**
 * NSG SUPPORT - QUẢN LÝ PHÒNG NSG & THIẾT BỊ / MÁY TÍNH PC (v8.3)
 * Cấu trúc: Cơ sở -> Khu vực / Tòa nhà -> Phòng -> Loại phòng -> Thiết bị -> Máy lạnh & Máy tính PC
 * Bổ sung: Thống kê Máy lạnh chuyên biệt & Tương tác mở Modal Vệ sinh Máy lạnh siêu mượt tức thì
 */

const RoomsManagementPage = {
  rooms: [],
  campuses: [],
  pcs: [],
  isLoading: true,
  currentFilterCampus: 'ALL',
  currentFilterZone: 'ALL',
  currentFilterType: 'ALL',
  currentFilterStatus: 'ALL',
  searchQuery: '',

  // Cache modal state
  activeRoomId: null,
  activePCId: null,
  activeACDevId: null,

  async init() {
    await this.loadData();
  },

  async loadData() {
    this.isLoading = true;
    const body = document.getElementById('rooms-table-body');
    if (body) body.innerHTML = this.renderLoading();

    try {
      const [campusesList, roomsList, pcsList] = await Promise.all([
        ApiService.loadCampuses(),
        ApiService.loadRooms(),
        ApiService.loadPCs()
      ]);

      this.campuses = campusesList || [];
      this.rooms = roomsList || [];
      this.pcs = pcsList || [];
    } catch (err) {
      console.error('[RoomsManagementPage] Lỗi tải dữ liệu:', err);
      Utils.showToast('Lỗi tải dữ liệu phòng: ' + err.message, 'error');
    }

    this.isLoading = false;
    this.renderView();
  },

  updateStats() {
    const totalCampusesEl = document.getElementById('stat-r-campuses');
    const totalZonesEl = document.getElementById('stat-r-zones');
    const totalRoomsEl = document.getElementById('stat-r-total');
    const theoryRoomsEl = document.getElementById('stat-r-theory');
    const practiceRoomsEl = document.getElementById('stat-r-practice');
    const facultyRoomsEl = document.getElementById('stat-r-faculty');
    const funcRoomsEl = document.getElementById('stat-r-func');
    const ktxRoomsEl = document.getElementById('stat-r-ktx');
    const wcRoomsEl = document.getElementById('stat-r-wc');
    const totalPCsEl = document.getElementById('stat-r-pcs');
    const totalACsEl = document.getElementById('stat-r-acs');
    const dueACsEl = document.getElementById('stat-r-due-acs');
    const totalProjectorsEl = document.getElementById('stat-r-projectors');
    const totalScreensEl = document.getElementById('stat-r-screens');
    const totalHdmiEl = document.getElementById('stat-r-hdmi');
    const totalDevicesEl = document.getElementById('stat-r-devices');
    const maintDevicesEl = document.getElementById('stat-r-maint-devices');

    let totalZones = 0;
    this.campuses.forEach(c => {
      totalZones += (c.zones || []).length;
    });

    const totalRooms = this.rooms.length;
    const theoryRooms = this.rooms.filter(r => r.roomType === 'Lý thuyết').length;
    const practiceRooms = this.rooms.filter(r => r.roomType === 'Thực hành').length;
    const facultyRooms = this.rooms.filter(r => r.roomType === 'Văn phòng khoa').length;
    const funcRooms = this.rooms.filter(r => r.roomType === 'Phòng chức năng').length;
    const ktxRooms = this.rooms.filter(r => r.roomType === 'Phòng KTX').length;
    const wcRooms = this.rooms.filter(r => r.roomType === 'Nhà vệ sinh').length;

    const totalPCs = this.pcs.length;

    let totalDevices = 0;
    let maintDevices = 0;
    let totalACs = 0;
    let dueACs = 0;
    let totalProjectors = 0;
    let totalScreens = 0;
    let totalHdmi = 0;
    const today = new Date().toISOString().split('T')[0];

    this.rooms.forEach(r => {
      (r.devices || []).forEach(d => {
        const qty = Number(d.quantity) || 0;
        totalDevices += qty;
        if (d.status === 'Cần bảo trì' || d.status === 'Hư hỏng' || d.status === 'Đang sửa chữa') {
          maintDevices += qty;
        }

        const devName = (d.name || '').toLowerCase();
        const isAC = d.type === 'AC' || devName.includes('máy lạnh') || devName.includes('điều hòa');
        if (isAC) {
          totalACs += qty;
          const sched = d.maintenanceSchedule || {};
          const nextDate = sched.nextDate || (sched.lastDate ? ApiService.calculateNextMaintenanceDate(sched.lastDate, sched.intervalMonths || 6) : '');
          if (nextDate && nextDate <= today && qty > 0) {
            dueACs += qty;
          }
        }
        if (devName.includes('máy chiếu')) totalProjectors += qty;
        if (devName.includes('màn chiếu')) totalScreens += qty;
        if (devName.includes('hdmi')) totalHdmi += qty;
      });
    });

    if (totalCampusesEl) totalCampusesEl.innerText = this.campuses.length;
    if (totalZonesEl) totalZonesEl.innerText = totalZones;
    if (totalRoomsEl) totalRoomsEl.innerText = totalRooms;
    if (theoryRoomsEl) theoryRoomsEl.innerText = theoryRooms;
    if (practiceRoomsEl) practiceRoomsEl.innerText = practiceRooms;
    if (facultyRoomsEl) facultyRoomsEl.innerText = facultyRooms;
    if (funcRoomsEl) funcRoomsEl.innerText = funcRooms;
    if (ktxRoomsEl) ktxRoomsEl.innerText = ktxRooms;
    if (wcRoomsEl) wcRoomsEl.innerText = wcRooms;
    if (totalPCsEl) totalPCsEl.innerText = totalPCs;
    if (totalACsEl) totalACsEl.innerText = totalACs;
    if (dueACsEl) dueACsEl.innerText = dueACs;
    if (totalProjectorsEl) totalProjectorsEl.innerText = totalProjectors;
    if (totalScreensEl) totalScreensEl.innerText = totalScreens;
    if (totalHdmiEl) totalHdmiEl.innerText = totalHdmi;
    if (totalDevicesEl) totalDevicesEl.innerText = totalDevices;
    if (maintDevicesEl) maintDevicesEl.innerText = maintDevices;
  },

  renderLoading() {
    return `
      <tr>
        <td colspan="10" class="p-12 text-center text-slate-400">
          <div class="inline-block animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mb-3"></div>
          <p class="text-xs font-bold text-slate-600">Đang tải danh sách phòng và cơ sở vật chất...</p>
        </td>
      </tr>
    `;
  },

  render() {
    setTimeout(() => this.init(), 50);

    const isSuperAdmin = AuthService.isSuperAdmin();
    const canEdit = AuthService.canManageUsers() || isSuperAdmin;

    return `
      <div class="p-4 sm:p-6 lg:p-8 space-y-6 animate-fade-in">
        <!-- Top Title & Action Bar -->
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1.5">
                <i class="fa-solid fa-building-shield text-blue-600"></i>
                <span>Cơ sở ➔ Tòa nhà ➔ Phòng ➔ Máy lạnh ❄️ ➔ Máy tính PC 💻</span>
              </span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <i class="fa-solid fa-door-open text-blue-600"></i>
              <span>QUẢN LÝ PHÒNG NSG</span>
            </h1>
            <p class="text-xs sm:text-sm text-slate-500 mt-1">
              Hệ thống quản lý cơ sở vật chất, theo dõi vệ sinh định kỳ máy lạnh và cấu hình máy bộ PC
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <button type="button" class="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition-all flex items-center gap-2 cursor-pointer shadow-2xs" onclick="RoomsManagementPage.exportExcel()">
              <i class="fa-solid fa-file-excel text-emerald-600 text-sm"></i>
              <span class="hidden sm:inline">Xuất Excel</span>
            </button>

            <button type="button" class="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition-all flex items-center gap-2 cursor-pointer shadow-2xs" onclick="window.print()">
              <i class="fa-solid fa-print text-slate-600 text-sm"></i>
              <span class="hidden sm:inline">In danh sách</span>
            </button>

            ${canEdit ? `
              <button type="button" class="px-4 py-3 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-2xl transition-all flex items-center gap-2 cursor-pointer shadow-2xs" onclick="RoomsManagementPage.openCampusModal()">
                <i class="fa-solid fa-cubes-stacked text-amber-400"></i>
                <span>Cơ sở & Tòa nhà</span>
              </button>

              <button type="button" class="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-2xl shadow-md transition-all flex items-center gap-2 cursor-pointer hover:shadow-lg transform hover:-translate-y-0.5" onclick="RoomsManagementPage.openCreateRoomModal()">
                <i class="fa-solid fa-plus text-sm"></i>
                <span>+ THÊM PHÒNG MỚI</span>
              </button>
            ` : ''}
          </div>
        </div>

        <!-- 12 Metric Stat Cards (Bổ sung Thống Kê Máy Lạnh Chuyên Biệt) -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <!-- 1. Cơ sở -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-school"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Tổng cơ sở</p>
              <h3 id="stat-r-campuses" class="text-xl font-black text-slate-900">0</h3>
            </div>
          </div>

          <!-- 2. Tòa nhà -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-building"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Tòa nhà / Khu</p>
              <h3 id="stat-r-zones" class="text-xl font-black text-indigo-600">0</h3>
            </div>
          </div>

          <!-- 3. Tổng phòng -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-door-closed"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Tổng số phòng</p>
              <h3 id="stat-r-total" class="text-xl font-black text-slate-900">0</h3>
            </div>
          </div>

          <!-- 4. Lý thuyết -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-chalkboard-user"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Lý thuyết</p>
              <h3 id="stat-r-theory" class="text-xl font-black text-cyan-700">0</h3>
            </div>
          </div>

          <!-- 5. Thực hành -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-flask-vial"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Thực hành</p>
              <h3 id="stat-r-practice" class="text-xl font-black text-purple-700">0</h3>
            </div>
          </div>

          <!-- 6. Văn phòng khoa -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-briefcase"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">VP Khoa</p>
              <h3 id="stat-r-faculty" class="text-xl font-black text-amber-700">0</h3>
            </div>
          </div>

          <!-- 7. Phòng chức năng -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-people-roof"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Phòng chức năng</p>
              <h3 id="stat-r-func" class="text-xl font-black text-emerald-700">0</h3>
            </div>
          </div>

          <!-- 7b. Phòng KTX -->
          <div class="bg-white p-4 rounded-2xl border border-indigo-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-bed"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Phòng KTX</p>
              <h3 id="stat-r-ktx" class="text-xl font-black text-indigo-700">0</h3>
            </div>
          </div>

          <!-- 7c. Nhà vệ sinh -->
          <div class="bg-white p-4 rounded-2xl border border-teal-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-restroom"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Nhà vệ sinh</p>
              <h3 id="stat-r-wc" class="text-xl font-black text-teal-700">0</h3>
            </div>
          </div>

          <!-- 8. MÁY LẠNH (TỔNG) - MỤC YÊU CẦU MỚI -->
          <div class="bg-gradient-to-br from-sky-50 to-blue-50 p-4 rounded-2xl border border-sky-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center text-lg shrink-0 shadow-xs">
              <i class="fa-solid fa-snowflake"></i>
            </div>
            <div>
              <p class="text-[10px] text-sky-800 font-black uppercase tracking-wider">Tổng Máy Lạnh</p>
              <h3 id="stat-r-acs" class="text-xl font-black text-sky-700">0</h3>
            </div>
          </div>

          <!-- 9. MÁY LẠNH ĐẾN HẠN VỆ SINH -->
          <div class="bg-gradient-to-br from-rose-50 to-amber-50 p-4 rounded-2xl border border-rose-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center text-lg shrink-0 shadow-xs">
              <i class="fa-solid fa-hand-holding-droplet"></i>
            </div>
            <div>
              <p class="text-[10px] text-rose-800 font-black uppercase tracking-wider">ML Cần Vệ Sinh</p>
              <h3 id="stat-r-due-acs" class="text-xl font-black text-rose-600">0</h3>
            </div>
          </div>

          <!-- 10. Tổng số PC -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg shrink-0 shadow-xs">
              <i class="fa-solid fa-desktop"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Tổng máy PC</p>
              <h3 id="stat-r-pcs" class="text-xl font-black text-blue-700">0</h3>
            </div>
          </div>

          <!-- 10b. Tổng Máy Chiếu -->
          <div class="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-2xl border border-indigo-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-lg shrink-0 shadow-xs">
              <i class="fa-solid fa-video"></i>
            </div>
            <div>
              <p class="text-[10px] text-indigo-800 font-black uppercase tracking-wider">Tổng Máy Chiếu</p>
              <h3 id="stat-r-projectors" class="text-xl font-black text-indigo-700">0</h3>
            </div>
          </div>

          <!-- 10c. Tổng Màn Chiếu -->
          <div class="bg-gradient-to-br from-violet-50 to-fuchsia-50 p-4 rounded-2xl border border-violet-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center text-lg shrink-0 shadow-xs">
              <i class="fa-solid fa-tv"></i>
            </div>
            <div>
              <p class="text-[10px] text-violet-800 font-black uppercase tracking-wider">Tổng Màn Chiếu</p>
              <h3 id="stat-r-screens" class="text-xl font-black text-violet-700">0</h3>
            </div>
          </div>

          <!-- 10d. Tổng HDMI -->
          <div class="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-2xl border border-amber-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center text-lg shrink-0 shadow-xs">
              <i class="fa-solid fa-plug"></i>
            </div>
            <div>
              <p class="text-[10px] text-amber-800 font-black uppercase tracking-wider">Tổng HDMI</p>
              <h3 id="stat-r-hdmi" class="text-xl font-black text-amber-700">0</h3>
            </div>
          </div>

          <!-- 11. Tổng thiết bị -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-boxes-stacked"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Tổng thiết bị</p>
              <h3 id="stat-r-devices" class="text-xl font-black text-teal-700">0</h3>
            </div>
          </div>

          <!-- 12. Thiết bị cần bảo trì -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-triangle-exclamation"></i>
            </div>
            <div>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Cần bảo trì</p>
              <h3 id="stat-r-maint-devices" class="text-xl font-black text-rose-600">0</h3>
            </div>
          </div>
        </div>

        <!-- Filter & Search Toolbar (Mục 14) -->
        <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <!-- Ô tìm kiếm -->
            <div class="relative">
              <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 text-xs"></i>
              <input type="text" id="room-search-input" placeholder="Tìm theo mã phòng, tên phòng, người phụ trách..." class="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all" oninput="RoomsManagementPage.handleSearch(this.value)">
            </div>

            <!-- 1. Lọc Cơ sở -->
            <div>
              <select id="room-campus-filter" class="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-blue-500" onchange="RoomsManagementPage.handleCampusFilter(this.value)">
                <option value="ALL">-- Tất cả cơ sở --</option>
                ${this.campuses.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
              </select>
            </div>

            <!-- 2. Lọc Khu vực / Tòa nhà -->
            <div>
              <select id="room-zone-filter" class="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500" onchange="RoomsManagementPage.handleZoneFilter(this.value)">
                <option value="ALL">-- Tất cả khu vực / tòa --</option>
              </select>
            </div>

            <!-- 3. Lọc Loại phòng -->
            <div>
              <select id="room-type-filter" class="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500" onchange="RoomsManagementPage.handleTypeFilter(this.value)">
                <option value="ALL">-- Tất cả loại phòng --</option>
                <option value="Ban giám hiệu">👑 Ban giám hiệu</option>
                <option value="Lý thuyết">📖 Lý thuyết</option>
                <option value="Thực hành">🔬 Thực hành</option>
                <option value="Văn phòng khoa">🏢 Văn phòng khoa</option>
                <option value="Văn phòng đoàn">🚩 Văn phòng đoàn</option>
                <option value="Thư viện">📚 Thư viện</option>
                <option value="Phòng y tế">🏥 Phòng y tế</option>
                <option value="Phòng in bài thi">🖨️ Phòng in bài thi</option>
                <option value="Phòng ghi danh">📝 Phòng ghi danh</option>
                <option value="Phòng tư vấn tuyển sinh">🎓 Phòng tư vấn tuyển sinh</option>
                <option value="Phòng KTX">🛏️ Phòng KTX</option>
                <option value="Nhà vệ sinh">🚻 Nhà vệ sinh</option>
                <option value="Phòng chức năng">⚙️ Phòng chức năng</option>
                <option value="Phòng họp">🤝 Phòng họp</option>
                <option value="Phòng hội thảo">🎤 Phòng hội thảo</option>
                <option value="Phòng kho">📦 Phòng kho</option>
                <option value="Phòng máy">💻 Phòng máy</option>
                <option value="Khác">📌 Khác</option>
              </select>
            </div>

            <!-- 4. Lọc Trạng thái -->
            <div>
              <select id="room-status-filter" class="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500" onchange="RoomsManagementPage.handleStatusFilter(this.value)">
                <option value="ALL">-- Tất cả tình trạng --</option>
                <option value="Đang sử dụng">Đang sử dụng</option>
                <option value="Đang bảo trì">Đang bảo trì</option>
                <option value="Tạm ngưng">Tạm ngưng</option>
                <option value="Không sử dụng">Không sử dụng</option>
              </select>
            </div>
          </div>
        </div>

        <!-- BẢNG DANH SÁCH PHÒNG (Bổ sung Cột MÁY LẠNH chuyên biệt) -->
        <div class="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/80 border-b border-slate-200 text-[11px] font-black uppercase text-slate-500 tracking-wider">
                  <th class="py-4 px-3 text-center w-12">STT</th>
                  <th class="py-4 px-3">CƠ SỞ</th>
                  <th class="py-4 px-3">KHU VỰC / TÒA</th>
                  <th class="py-4 px-4">MÃ & TÊN PHÒNG</th>
                  <th class="py-4 px-3">LOẠI PHÒNG</th>
                  <th class="py-4 px-3 text-center">MÁY LẠNH ❄️</th>
                  <th class="py-4 px-3 text-center">MÁY PC 💻</th>
                  <th class="py-4 px-3 text-center">THIẾT BỊ 📦</th>
                  <th class="py-4 px-3 text-center">TÌNH TRẠNG</th>
                  <th class="py-4 px-4 text-center w-36">THAO TÁC</th>
                </tr>
              </thead>
              <tbody id="rooms-table-body" class="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                ${this.renderLoading()}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Container Modal Chi tiết, Phòng & PC & Máy lạnh -->
      <div id="rooms-modal-container"></div>
    `;
  },

  renderView() {
    const body = document.getElementById('rooms-table-body');
    if (body) body.innerHTML = this.renderRows();
    this.updateStats();
    this.updateCampusFilterOptions();
    this.updateZoneFilterOptions();

    const typeSelect = document.getElementById('room-type-filter');
    if (typeSelect && typeSelect.value !== this.currentFilterType) {
      typeSelect.value = this.currentFilterType;
    }
    const statusSelect = document.getElementById('room-status-filter');
    if (statusSelect && statusSelect.value !== this.currentFilterStatus) {
      statusSelect.value = this.currentFilterStatus;
    }
    const searchInput = document.getElementById('room-search-input');
    if (searchInput && searchInput.value !== this.searchQuery) {
      searchInput.value = this.searchQuery;
    }
  },

  updateCampusFilterOptions() {
    const campusSelect = document.getElementById('room-campus-filter');
    if (!campusSelect) return;

    campusSelect.innerHTML = `
      <option value="ALL">-- Tất cả cơ sở --</option>
      ${this.campuses.map(c => `<option value="${c.id}" ${this.currentFilterCampus === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
    `;
  },

  updateZoneFilterOptions() {
    const zoneSelect = document.getElementById('room-zone-filter');
    if (!zoneSelect) return;

    let zones = [];
    if (this.currentFilterCampus === 'ALL') {
      this.campuses.forEach(c => {
        zones = zones.concat(c.zones || []);
      });
    } else {
      const selectedC = this.campuses.find(c => c.id === this.currentFilterCampus);
      if (selectedC) zones = selectedC.zones || [];
    }

    zoneSelect.innerHTML = `
      <option value="ALL">-- Tất cả khu vực / tòa --</option>
      ${zones.map(z => `<option value="${z.id}" ${this.currentFilterZone === z.id ? 'selected' : ''}>${z.name}</option>`).join('')}
    `;
  },

  getFloorSortRank(room) {
    const floorStr = (room.floor || '').toLowerCase().trim();
    if (floorStr.includes('trệt') || floorStr === '0' || floorStr === 'tầng 0') return 0;
    const floorMatch = floorStr.match(/\d+/);
    if (floorMatch) return parseInt(floorMatch[0], 10);

    // Fallback suy từ tên phòng / mã phòng kiểu A0.1, A1.1, B2.3
    const nameMatch = `${room.roomName || ''} ${room.roomCode || ''}`.match(/[a-zA-Z]?(\d+)\.\d+/);
    if (nameMatch) return parseInt(nameMatch[1], 10);

    return 999;
  },

  getFilteredRooms() {
    const selectedCampus = this.currentFilterCampus !== 'ALL'
      ? this.campuses.find(c => c.id === this.currentFilterCampus)
      : null;

    let selectedZone = null;
    if (this.currentFilterZone !== 'ALL') {
      const zonePool = selectedCampus
        ? (selectedCampus.zones || [])
        : this.campuses.flatMap(c => c.zones || []);
      selectedZone = zonePool.find(z => z.id === this.currentFilterZone) || null;
    }

    const norm = (v) => String(v || '').trim().toLowerCase();

    const filtered = this.rooms.filter(r => {
      if (this.currentFilterCampus !== 'ALL') {
        const matchId = r.campusId === this.currentFilterCampus;
        const matchName = selectedCampus && norm(r.campusName) === norm(selectedCampus.name);
        if (!matchId && !matchName) return false;
      }
      if (this.currentFilterZone !== 'ALL') {
        const matchId = r.zoneId === this.currentFilterZone;
        const matchName = selectedZone && norm(r.zoneName) === norm(selectedZone.name);
        if (!matchId && !matchName) return false;
      }
      if (this.currentFilterType !== 'ALL') {
        const roomTypeNorm = norm(r.roomType || 'Lý thuyết');
        if (roomTypeNorm !== norm(this.currentFilterType)) return false;
      }
      if (this.currentFilterStatus !== 'ALL') {
        const statusNorm = norm(r.status || 'Đang sử dụng');
        if (statusNorm !== norm(this.currentFilterStatus)) return false;
      }

      if (this.searchQuery) {
        const q = this.searchQuery.toLowerCase();
        const matchCode = (r.roomCode || '').toLowerCase().includes(q);
        const matchName = (r.roomName || '').toLowerCase().includes(q);
        const matchManager = (r.managerName || '').toLowerCase().includes(q);
        const matchLocation = (r.locationDetail || '').toLowerCase().includes(q);
        if (!matchCode && !matchName && !matchManager && !matchLocation) return false;
      }

      return true;
    });

    // Sắp xếp từ dưới lên trên: Cơ sở -> Khu vực -> Tầng (Trệt, 1, 2...) -> Tên phòng (A0.1 -> A1.1 -> A2.1...) -> Mã phòng
    return filtered.sort((a, b) => {
      const cmpCampus = (a.campusName || '').localeCompare(b.campusName || '', 'vi', { numeric: true, sensitivity: 'base' });
      if (cmpCampus !== 0) return cmpCampus;

      const cmpZone = (a.zoneName || '').localeCompare(b.zoneName || '', 'vi', { numeric: true, sensitivity: 'base' });
      if (cmpZone !== 0) return cmpZone;

      const floorDiff = this.getFloorSortRank(a) - this.getFloorSortRank(b);
      if (floorDiff !== 0) return floorDiff;

      const cmpName = (a.roomName || '').localeCompare(b.roomName || '', 'vi', { numeric: true, sensitivity: 'base' });
      if (cmpName !== 0) return cmpName;

      return (a.roomCode || '').localeCompare(b.roomCode || '', 'vi', { numeric: true, sensitivity: 'base' });
    });
  },

  renderRows() {
    const filtered = this.getFilteredRooms();

    if (filtered.length === 0) {
      return `
        <tr>
          <td colspan="10" class="p-12 text-center text-slate-400">
            <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-xl mx-auto mb-2">
              <i class="fa-solid fa-door-open"></i>
            </div>
            <p class="text-xs font-bold text-slate-700">Chưa có phòng nào phù hợp.</p>
            <p class="text-[11px] text-slate-400 mt-0.5">Bấm nút "+ THÊM PHÒNG MỚI" ở góc trên để tạo phòng đầu tiên.</p>
          </td>
        </tr>
      `;
    }

    const canEdit = AuthService.canManageUsers() || AuthService.isSuperAdmin();
    const today = new Date().toISOString().split('T')[0];

    return filtered.map((room, index) => {
      const isFacultyOrFunction = room.roomType === 'Ban giám hiệu' || room.roomType === 'Văn phòng khoa' || room.roomType === 'Phòng chức năng' || room.roomType === 'Phòng máy';
      const devCount = (room.devices || []).reduce((sum, d) => sum + (Number(d.quantity) || 0), 0);
      const roomPcs = this.pcs.filter(p => p.roomId === room.id);
      const pcCount = roomPcs.length;

      // Tìm máy lạnh trong phòng
      const acDevice = (room.devices || []).find(d => d.type === 'AC' || (d.name && (d.name.toLowerCase().includes('máy lạnh') || d.name.toLowerCase().includes('điều hòa'))));
      const acCount = Number(acDevice?.quantity) || 0;

      // Hạn vệ sinh máy lạnh
      let acStatusHtml = '';
      if (acCount > 0) {
        const sched = acDevice?.maintenanceSchedule || {};
        const nextDate = sched.nextDate || (sched.lastDate ? ApiService.calculateNextMaintenanceDate(sched.lastDate, sched.intervalMonths || 6) : '');
        if (nextDate) {
          if (nextDate <= today) {
            acStatusHtml = '<span class="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block mr-1"></span>';
          } else {
            const diff = Math.ceil((new Date(nextDate) - new Date(today)) / (1000 * 60 * 60 * 24));
            if (diff <= 15) acStatusHtml = '<span class="w-2 h-2 rounded-full bg-amber-500 inline-block mr-1"></span>';
            else acStatusHtml = '<span class="w-2 h-2 rounded-full bg-emerald-500 inline-block mr-1"></span>';
          }
        }
      }

      // Badge loại phòng
      let typeBadge = '';
      let typeIcon = '📌';
      if (room.roomType === 'Ban giám hiệu') {
        typeBadge = 'bg-gradient-to-r from-amber-100 to-rose-100 text-rose-900 border-amber-300 font-black shadow-2xs';
        typeIcon = '👑';
      } else if (room.roomType === 'Lý thuyết') {
        typeBadge = 'bg-cyan-50 text-cyan-800 border-cyan-200';
        typeIcon = '📖';
      } else if (room.roomType === 'Thực hành') {
        typeBadge = 'bg-purple-50 text-purple-800 border-purple-200';
        typeIcon = '🔬';
      } else if (room.roomType === 'Văn phòng khoa') {
        typeBadge = 'bg-amber-50 text-amber-800 border-amber-200 font-black';
        typeIcon = '🏢';
      } else if (room.roomType === 'Văn phòng đoàn') {
        typeBadge = 'bg-red-50 text-red-800 border-red-200 font-bold';
        typeIcon = '🚩';
      } else if (room.roomType === 'Thư viện') {
        typeBadge = 'bg-teal-50 text-teal-800 border-teal-200 font-bold';
        typeIcon = '📚';
      } else if (room.roomType === 'Phòng y tế') {
        typeBadge = 'bg-rose-50 text-rose-800 border-rose-200 font-bold';
        typeIcon = '🏥';
      } else if (room.roomType === 'Phòng in bài thi') {
        typeBadge = 'bg-violet-50 text-violet-800 border-violet-200 font-bold';
        typeIcon = '🖨️';
      } else if (room.roomType === 'Phòng ghi danh') {
        typeBadge = 'bg-sky-50 text-sky-800 border-sky-200 font-bold';
        typeIcon = '📝';
      } else if (room.roomType === 'Phòng tư vấn tuyển sinh') {
        typeBadge = 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200 font-bold';
        typeIcon = '🎓';
      } else if (room.roomType === 'Phòng KTX') {
        typeBadge = 'bg-indigo-50 text-indigo-800 border-indigo-200 font-bold';
        typeIcon = '🛏️';
      } else if (room.roomType === 'Nhà vệ sinh') {
        typeBadge = 'bg-teal-50 text-teal-800 border-teal-200 font-bold';
        typeIcon = '🚻';
      } else if (room.roomType === 'Phòng chức năng') {
        typeBadge = 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold';
        typeIcon = '⚙️';
      } else if (room.roomType === 'Phòng họp') {
        typeBadge = 'bg-indigo-50 text-indigo-800 border-indigo-200';
        typeIcon = '🤝';
      } else if (room.roomType === 'Phòng hội thảo') {
        typeBadge = 'bg-pink-50 text-pink-800 border-pink-200';
        typeIcon = '🎤';
      } else if (room.roomType === 'Phòng kho') {
        typeBadge = 'bg-orange-50 text-orange-800 border-orange-200';
        typeIcon = '📦';
      } else if (room.roomType === 'Phòng máy') {
        typeBadge = 'bg-blue-50 text-blue-800 border-blue-200 font-bold';
        typeIcon = '💻';
      } else {
        typeBadge = 'bg-slate-100 text-slate-700 border-slate-200';
        typeIcon = '📌';
      }

      // Badge tình trạng
      let statusBadge = '';
      if (room.status === 'Đang sử dụng') statusBadge = 'bg-emerald-100 text-emerald-800';
      else if (room.status === 'Đang bảo trì') statusBadge = 'bg-amber-100 text-amber-800';
      else statusBadge = 'bg-slate-200 text-slate-700';

      return `
        <tr class="hover:bg-blue-50/20 transition-colors">
          <!-- 1. STT -->
          <td class="py-3.5 px-3 text-center text-slate-400 font-bold text-xs">${String(index + 1).padStart(2, '0')}</td>

          <!-- 2. CƠ SỞ -->
          <td class="py-3.5 px-3 font-semibold text-slate-800 whitespace-nowrap">
            <div class="flex items-center gap-1.5">
              <i class="fa-solid fa-school text-slate-400 text-xs"></i>
              <span>${room.campusName || 'Cơ sở chính'}</span>
            </div>
          </td>

          <!-- 3. KHU VỰC / TÒA NHÀ -->
          <td class="py-3.5 px-3 text-slate-700 font-medium whitespace-nowrap">
            <span class="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 text-[11px] font-bold">
              ${room.zoneName || 'Tòa A'}
            </span>
          </td>

          <!-- 4. MÃ & TÊN PHÒNG -->
          <td class="py-3.5 px-4">
            <div class="min-w-0">
              <div class="font-black text-slate-900 truncate flex items-center gap-1.5 cursor-pointer hover:text-blue-600" onclick="RoomsManagementPage.openRoomDetailsModal('${room.id}')">
                <span class="font-mono text-blue-600 font-bold">[${room.roomCode || 'P-000'}]</span>
                <span>${room.roomName || 'Phòng'}</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-0.5">${room.floor || 'Tầng 1'} ${room.locationDetail ? '• ' + room.locationDetail : ''} ${room.managerName ? '• QL: ' + room.managerName : ''}</p>
            </div>
          </td>

          <!-- 5. LOẠI PHÒNG -->
          <td class="py-3.5 px-3 whitespace-nowrap">
            <span class="px-2.5 py-1 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1 ${typeBadge}">
              <span>${typeIcon}</span>
              <span>${room.roomType || 'Lý thuyết'}</span>
            </span>
          </td>

          <!-- 6. MÁY LẠNH ❄️ (BẤM NHẢY NGAY VÀO LỊCH VỆ SINH) -->
          <td class="py-3.5 px-3 text-center whitespace-nowrap">
            <button type="button" class="px-2.5 py-1 rounded-xl ${acCount > 0 ? 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-300 font-black' : 'bg-slate-50 hover:bg-slate-100 text-slate-400 border-slate-200 font-bold'} text-xs border cursor-pointer shadow-2xs inline-flex items-center gap-1 transition-all hover:scale-105" title="Bấm xem lịch sử & vệ sinh máy lạnh" onclick="RoomsManagementPage.openACMaintenanceModal('${room.id}', '${acDevice?.id || 'dev_2'}')">
              ${acStatusHtml}
              <i class="fa-solid fa-snowflake ${acCount > 0 ? 'text-sky-600' : 'text-slate-300'}"></i>
              <span>${acCount > 0 ? `${acCount} Bộ` : '0 Bộ'}</span>
            </button>
          </td>

          <!-- 7. MÁY PC 💻 -->
          <td class="py-3.5 px-3 text-center whitespace-nowrap">
            ${(room.roomType || '').toLowerCase().includes('lý thuyết') ? `
              <span class="text-slate-300 text-xs font-bold" title="Phòng lý thuyết không quản lý máy PC">—</span>
            ` : (isFacultyOrFunction || pcCount > 0 ? `
              <button type="button" class="px-2.5 py-1 rounded-xl ${pcCount > 0 ? 'bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-300'} font-black text-xs border cursor-pointer shadow-2xs" title="Xem & Quản lý máy PC" onclick="RoomsManagementPage.openRoomDetailsModal('${room.id}', 'pcs')">
                <i class="fa-solid fa-desktop mr-1 ${pcCount > 0 ? 'text-blue-600' : 'text-slate-400'}"></i>
                <span>${pcCount > 0 ? `${pcCount} PC` : '+ Thêm PC'}</span>
              </button>
            ` : `
              <button type="button" class="px-2 py-0.5 rounded-lg text-slate-400 hover:text-blue-600 text-xs font-semibold hover:bg-blue-50 cursor-pointer" onclick="RoomsManagementPage.openRoomDetailsModal('${room.id}', 'pcs')">
                + Thêm
              </button>
            `)}
          </td>

          <!-- 8. THIẾT BỊ 📦 -->
          <td class="py-3.5 px-3 text-center whitespace-nowrap">
            <button type="button" class="px-2.5 py-1 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-black text-xs border border-teal-200 cursor-pointer shadow-2xs" title="Xem danh mục thiết bị" onclick="RoomsManagementPage.openRoomDetailsModal('${room.id}', 'devices')">
              <i class="fa-solid fa-boxes-stacked mr-1 text-teal-600"></i>
              <span>${devCount} món</span>
            </button>
          </td>

          <!-- 9. TÌNH TRẠNG -->
          <td class="py-3.5 px-3 text-center whitespace-nowrap">
            <span class="px-2.5 py-1 rounded-full text-[10px] font-black ${statusBadge}">
              ${room.status || 'Đang sử dụng'}
            </span>
          </td>

          <!-- 10. THAO TÁC -->
          <td class="py-3.5 px-4 text-center whitespace-nowrap">
            <div class="flex items-center justify-center gap-1">
              <!-- Xem chi tiết (Read-only hồ sơ) -->
              <button type="button" class="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center cursor-pointer shadow-2xs" title="Xem chi tiết hồ sơ phòng" onclick="RoomsManagementPage.openRoomDetailsModal('${room.id}')">
                <i class="fa-solid fa-eye text-xs"></i>
              </button>

              <!-- Vệ sinh máy lạnh nhanh -->
              <button type="button" class="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-600 hover:text-white transition-all flex items-center justify-center cursor-pointer shadow-2xs" title="Lịch sử vệ sinh máy lạnh" onclick="RoomsManagementPage.openACMaintenanceModal('${room.id}', '${acDevice?.id || 'dev_2'}')">
                <i class="fa-solid fa-snowflake text-xs"></i>
              </button>

              ${canEdit ? `
                <!-- Chỉnh sửa -->
                <button type="button" class="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center cursor-pointer shadow-2xs" title="Chỉnh sửa thông tin phòng" onclick="RoomsManagementPage.openEditRoomModal('${room.id}')">
                  <i class="fa-solid fa-pen text-xs"></i>
                </button>

                <!-- Xóa phòng -->
                <button type="button" class="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center cursor-pointer shadow-2xs" title="Xóa phòng" onclick="RoomsManagementPage.handleDeleteRoom('${room.id}', '${room.roomName || room.roomCode}')">
                  <i class="fa-solid fa-trash-can text-xs"></i>
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  handleSearch(val) {
    this.searchQuery = val;
    this.renderView();
  },

  handleCampusFilter(val) {
    this.currentFilterCampus = val;
    this.currentFilterZone = 'ALL';
    this.renderView();
  },

  handleZoneFilter(val) {
    this.currentFilterZone = val;
    this.renderView();
  },

  handleTypeFilter(val) {
    this.currentFilterType = val;
    this.renderView();
  },

  handleStatusFilter(val) {
    this.currentFilterStatus = val;
    this.renderView();
  },

  // ========================================================
  // MODAL 1: XEM CHI TIẾT PHÒNG (READ-ONLY VIEW MODE)
  // ========================================================
  openRoomDetailsModal(roomId, activeTab = 'overview') {
    this.activeRoomId = roomId;
    const room = this.rooms.find(r => r.id === roomId);
    if (!room) return;

    const container = document.getElementById('rooms-modal-container');
    if (!container) return;

    const devices = ApiService.mergeDefaultRoomDevices(room.devices);
    const roomPcs = this.pcs.filter(p => p.roomId === room.id);

    // Thống kê PC
    const activePcs = roomPcs.filter(p => p.status === 'Đang sử dụng').length;
    const maintPcs = roomPcs.filter(p => p.status === 'Đang bảo trì').length;
    const brokenPcs = roomPcs.filter(p => p.status === 'Hỏng' || p.status === 'Hư hỏng').length;

    const canEdit = AuthService.canManageUsers() || AuthService.isSuperAdmin();
    const today = new Date().toISOString().split('T')[0];

    container.innerHTML = `
      <div id="room-details-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
        <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col">
          <!-- Header -->
          <div class="p-6 bg-gradient-to-r from-slate-900 to-blue-950 text-white flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-2xl bg-blue-600 text-white font-black text-2xl flex items-center justify-center shadow-lg">
                <i class="fa-solid fa-door-open"></i>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h2 class="text-xl sm:text-2xl font-black">${room.roomName}</h2>
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-500/30 text-blue-200 border border-blue-400/30">
                    ${room.roomCode}
                  </span>
                </div>
                <p class="text-xs text-blue-200 mt-1 font-medium">
                  ${room.campusName} • ${room.zoneName} • ${room.roomType} • ${room.floor}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              ${canEdit ? `
                <button class="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs" onclick="RoomsManagementPage.openEditRoomModal('${room.id}')">
                  <i class="fa-solid fa-pen"></i>
                  <span>Sửa phòng</span>
                </button>
              ` : ''}
              <button class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer" onclick="document.getElementById('room-details-modal').remove()">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          <!-- Tab Bar -->
          <div class="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-2 text-xs font-bold overflow-x-auto">
            <button id="rd-tab-btn-overview" class="py-2 px-4 rounded-xl transition-all cursor-pointer whitespace-nowrap ${activeTab === 'overview' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'}" onclick="RoomsManagementPage.switchDetailsTab('overview')">
              <i class="fa-solid fa-location-dot mr-1"></i>
              <span>1. Thông tin địa điểm</span>
            </button>

            <button id="rd-tab-btn-devices" class="py-2 px-4 rounded-xl transition-all cursor-pointer whitespace-nowrap ${activeTab === 'devices' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'}" onclick="RoomsManagementPage.switchDetailsTab('devices')">
              <i class="fa-solid fa-boxes-stacked mr-1"></i>
              <span>2. Danh mục thiết bị & Máy lạnh (${devices.reduce((sum, d) => sum + (Number(d.quantity) || 0), 0)})</span>
            </button>

            ${(room.roomType || '').toLowerCase().includes('lý thuyết') ? '' : `
              <button id="rd-tab-btn-pcs" class="py-2 px-4 rounded-xl transition-all cursor-pointer whitespace-nowrap ${activeTab === 'pcs' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'}" onclick="RoomsManagementPage.switchDetailsTab('pcs')">
                <i class="fa-solid fa-desktop mr-1"></i>
                <span>3. Quản lý Máy PC (${roomPcs.length})</span>
              </button>
            `}
          </div>

          <!-- Body Tabs -->
          <div class="p-6 overflow-y-auto flex-1 space-y-6 text-xs">
            <!-- TAB 1: THÔNG TIN ĐỊA ĐIỂM (READ-ONLY) -->
            <div id="rd-tab-overview" class="${activeTab === 'overview' ? 'block' : 'hidden'} space-y-4">
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div class="p-2.5 bg-white rounded-xl border border-slate-100 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[11px]">Cơ sở:</span>
                  <span class="font-extrabold text-slate-800 text-sm">${room.campusName || 'Cơ sở chính'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[11px]">Khu vực / Tòa nhà:</span>
                  <span class="font-extrabold text-indigo-700 text-sm">${room.zoneName || 'Tòa A'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[11px]">Loại phòng:</span>
                  <span class="font-extrabold text-blue-700 text-sm">${room.roomType || 'Lý thuyết'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[11px]">Tầng:</span>
                  <span class="font-extrabold text-slate-800">${room.floor || 'Tầng 1'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[11px]">Người phụ trách:</span>
                  <span class="font-extrabold text-slate-800">${room.managerName || '---'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[11px]">Số điện thoại:</span>
                  <span class="font-extrabold text-slate-800">${room.managerPhone || '---'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[11px]">Trạng thái:</span>
                  <span class="font-extrabold text-emerald-600">${room.status || 'Đang sử dụng'}</span>
                </div>
              </div>

              ${room.locationDetail ? `
                <div class="p-3.5 bg-blue-50/50 rounded-xl border border-blue-200">
                  <span class="font-bold text-blue-900 block text-[11px]">Vị trí chi tiết:</span>
                  <p class="text-slate-700 mt-0.5 font-medium">${room.locationDetail}</p>
                </div>
              ` : ''}

              ${room.notes ? `
                <div class="p-3.5 bg-slate-100 rounded-xl border border-slate-200">
                  <span class="font-bold text-slate-600 block text-[11px]">Ghi chú phòng:</span>
                  <p class="text-slate-700 mt-0.5">${room.notes}</p>
                </div>
              ` : ''}
            </div>

            <!-- TAB 2: DANH MỤC THIẾT BỊ & MÁY LẠNH (READ-ONLY VIEW + VỆ SINH MÁY LẠNH) -->
            <div id="rd-tab-devices" class="${activeTab === 'devices' ? 'block' : 'hidden'} space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <h4 class="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                    <i class="fa-solid fa-boxes-stacked text-teal-600"></i>
                    <span>DANH MỤC THIẾT BỊ TRONG PHÒNG</span>
                  </h4>
                  <p class="text-[11px] text-slate-400">Thiết bị, máy lạnh, bàn ghế và cơ sở vật chất bàn giao</p>
                </div>

                ${canEdit ? `
                  <button type="button" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-black rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5" onclick="RoomsManagementPage.openEditDevicesModal('${room.id}')">
                    <i class="fa-solid fa-pen-to-square"></i>
                    <span>Chỉnh sửa thiết bị</span>
                  </button>
                ` : ''}
              </div>

              <!-- Bảng thiết bị dạng Readonly -->
              <div class="border border-slate-200 rounded-2xl overflow-x-auto shadow-2xs">
                <table class="w-full min-w-[760px] text-left text-xs border-collapse">
                  <thead class="bg-slate-50 text-[10px] uppercase font-black text-slate-500 border-b border-slate-200">
                    <tr>
                      <th class="py-3 px-3 text-center w-10">STT</th>
                      <th class="py-3 px-4">TÊN THIẾT BỊ</th>
                      <th class="py-3 px-3">HÃNG / MODEL</th>
                      <th class="py-3 px-3 text-center w-20">SỐ LƯỢNG</th>
                      <th class="py-3 px-3 text-center w-16">ĐVT</th>
                      <th class="py-3 px-3">MÃ TÀI SẢN</th>
                      <th class="py-3 px-3">SỐ SERIAL</th>
                      <th class="py-3 px-3 text-center">TÌNH TRẠNG</th>
                      <th class="py-3 px-3 text-center w-40">VỆ SINH / BẢO TRÌ</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 font-medium">
                    ${devices.map((dev, i) => {
                      const qty = Number(dev.quantity) || 0;
                      const isAC = dev.type === 'AC' || (dev.name && (dev.name.toLowerCase().includes('máy lạnh') || dev.name.toLowerCase().includes('điều hòa')));
                      const hasMultiItems = Array.isArray(dev.items) && dev.items.length > 1;
                      
                      let statusBadge = 'bg-emerald-100 text-emerald-800';
                      if (dev.status === 'Cần bảo trì' || dev.status === 'Hư hỏng') statusBadge = 'bg-rose-100 text-rose-700 font-black';
                      else if (dev.status === 'Đang sửa chữa') statusBadge = 'bg-amber-100 text-amber-800 font-bold';

                      const renderItemStatusBadge = (st) => {
                        let cls = 'bg-emerald-100 text-emerald-800';
                        if (st === 'Cần bảo trì' || st === 'Hư hỏng') cls = 'bg-rose-100 text-rose-700 font-black';
                        else if (st === 'Đang sửa chữa') cls = 'bg-amber-100 text-amber-800 font-bold';
                        return `<span class="px-2 py-0.5 rounded-full text-[10px] ${cls}">${st || 'Tốt'}</span>`;
                      };

                      return `
                        <tr class="hover:bg-slate-50 align-top">
                          <td class="py-2.5 px-3 text-center text-slate-400 font-bold">${i + 1}</td>
                          <td class="py-2.5 px-4 font-black text-slate-900">
                            <div class="flex items-center gap-1.5">
                              ${isAC ? '<i class="fa-solid fa-snowflake text-sky-500 text-sm"></i>' : ''}
                              <span>${dev.name}</span>
                            </div>
                          </td>
                          <td class="py-2.5 px-3 font-bold text-indigo-700 text-[11px]">
                            ${hasMultiItems
                              ? `<div class="space-y-1">${dev.items.map((it, idx) => `<div class="leading-tight"><span class="text-[10px] text-slate-400 font-mono mr-1">#${idx + 1}</span>${it.brand || '---'}</div>`).join('')}</div>`
                              : (dev.brand || '---')}
                          </td>
                          <td class="py-2.5 px-3 text-center font-black ${qty > 0 ? 'text-blue-700 text-sm' : 'text-slate-300'}">${qty}</td>
                          <td class="py-2.5 px-3 text-center text-slate-600 font-semibold">${dev.unit || 'Bộ'}</td>
                          <td class="py-2.5 px-3 font-mono text-[11px] text-slate-700">
                            ${hasMultiItems
                              ? `<div class="space-y-1">${dev.items.map((it, idx) => `<div class="leading-tight"><span class="text-[10px] text-slate-400 mr-1">#${idx + 1}</span>${it.assetCode || '---'}</div>`).join('')}</div>`
                              : (dev.assetCode || '---')}
                          </td>
                          <td class="py-2.5 px-3 font-mono text-[11px] text-slate-700">
                            ${hasMultiItems
                              ? `<div class="space-y-1">${dev.items.map((it, idx) => `<div class="leading-tight"><span class="text-[10px] text-slate-400 mr-1">#${idx + 1}</span>${it.serialNumber || '---'}</div>`).join('')}</div>`
                              : (dev.serialNumber || '---')}
                          </td>
                          <td class="py-2.5 px-3 text-center">
                            ${hasMultiItems
                              ? `<div class="space-y-1">${dev.items.map(it => `<div>${renderItemStatusBadge(it.status)}</div>`).join('')}</div>`
                              : `<span class="px-2 py-0.5 rounded-full text-[10px] ${statusBadge}">${dev.status || 'Tốt'}</span>`}
                          </td>
                          <td class="py-2.5 px-3 text-center whitespace-nowrap">
                            ${isAC ? `
                              <button type="button" class="px-3 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-[11px] border border-sky-300 cursor-pointer shadow-2xs flex items-center gap-1.5 mx-auto transition-transform hover:scale-105" onclick="RoomsManagementPage.openACMaintenanceModal('${room.id}', '${dev.id || 'dev_2'}')">
                                <i class="fa-solid fa-snowflake text-sky-600"></i>
                                <span>Vệ sinh (${(dev.maintenanceHistory || []).length})</span>
                              </button>
                            ` : `
                              <span class="text-slate-300">---</span>
                            `}
                          </td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- TAB 3: QUẢN LÝ MÁY TÍNH PC (ÁP DỤNG CHO VĂN PHÒNG KHOA & PHÒNG CHỨC NĂNG) -->
            <div id="rd-tab-pcs" class="${activeTab === 'pcs' ? 'block' : 'hidden'} space-y-4">
              <!-- Thống kê máy bộ PC -->
              <div class="bg-gradient-to-r from-blue-900 to-indigo-950 p-5 rounded-2xl text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
                <div>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/30 text-blue-200 border border-blue-400/30">
                    💻 THỐNG KÊ MÁY BỘ PC
                  </span>
                  <div class="flex items-center gap-4 mt-2">
                    <div>
                      <span class="text-[11px] text-blue-200">Tổng số PC:</span>
                      <span class="text-xl font-black ml-1">${String(roomPcs.length).padStart(2, '0')}</span>
                    </div>
                    <div>
                      <span class="text-[11px] text-emerald-300">Đang sử dụng:</span>
                      <span class="text-xl font-black text-emerald-400 ml-1">${String(activePcs).padStart(2, '0')}</span>
                    </div>
                    <div>
                      <span class="text-[11px] text-amber-300">Đang bảo trì:</span>
                      <span class="text-xl font-black text-amber-400 ml-1">${String(maintPcs).padStart(2, '0')}</span>
                    </div>
                    <div>
                      <span class="text-[11px] text-rose-300">Hỏng:</span>
                      <span class="text-xl font-black text-rose-400 ml-1">${String(brokenPcs).padStart(2, '0')}</span>
                    </div>
                  </div>
                </div>

                ${canEdit ? `
                  <button type="button" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl shadow-md cursor-pointer flex items-center gap-2" onclick="RoomsManagementPage.openCreatePCModal('${room.id}')">
                    <i class="fa-solid fa-plus"></i>
                    <span>+ THÊM MÁY PC</span>
                  </button>
                ` : ''}
              </div>

              <!-- Danh sách thẻ máy PC -->
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                ${roomPcs.length === 0 ? `
                  <div class="col-span-full p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                    <i class="fa-solid fa-desktop text-2xl text-slate-300 mb-2 block"></i>
                    <p class="font-bold text-slate-600">Chưa có máy PC nào được khai báo trong phòng này.</p>
                    <p class="text-[11px] mt-0.5">Bấm nút "+ THÊM MÁY PC" ở trên để tạo hồ sơ lý lịch máy tính.</p>
                  </div>
                ` : roomPcs.map((pc, idx) => {
                  const schedule = pc.maintenanceSchedule || {};
                  const nextDate = schedule.nextDate || ApiService.calculateNextMaintenanceDate(schedule.lastDate, schedule.intervalMonths || 6);
                  
                  let maintStatusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">🟢 Còn hạn</span>';
                  if (nextDate) {
                    if (nextDate < today) maintStatusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-black bg-rose-100 text-rose-700 animate-pulse">🔴 Quá hạn</span>';
                    else {
                      const diffDays = Math.ceil((new Date(nextDate) - new Date(today)) / (1000 * 60 * 60 * 24));
                      if (diffDays <= 15) maintStatusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-black bg-amber-100 text-amber-800">🟡 Sắp đến hạn (${diffDays}d)</span>`;
                    }
                  }

                  return `
                    <div class="bg-white p-4 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all space-y-3 cursor-pointer group" onclick="RoomsManagementPage.openPCViewModal('${pc.id}')">
                      <div class="flex items-start justify-between">
                        <div class="flex items-center gap-2.5">
                          <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-black text-sm flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                            <i class="fa-solid fa-desktop"></i>
                          </div>
                          <div>
                            <h5 class="font-black text-slate-900 text-xs group-hover:text-blue-600 transition-colors">${pc.pcName || 'Máy PC'}</h5>
                            <span class="font-mono text-[10px] font-bold text-blue-600">${pc.pcCode}</span>
                          </div>
                        </div>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${pc.status === 'Đang sử dụng' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                          ${pc.status}
                        </span>
                      </div>

                      <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] space-y-1">
                        <div class="flex justify-between">
                          <span class="text-slate-400 font-semibold">Người dùng:</span>
                          <span class="font-extrabold text-slate-800">${pc.userName || 'Chưa gán'}</span>
                        </div>
                        <div class="flex justify-between">
                          <span class="text-slate-400 font-semibold">CPU / RAM:</span>
                          <span class="font-bold text-slate-700">${pc.hardware?.cpu || '---'} / ${pc.hardware?.ram || '---'}</span>
                        </div>
                        <div class="flex justify-between">
                          <span class="text-slate-400 font-semibold">Windows:</span>
                          <span class="font-bold text-slate-700">${pc.os?.name || 'Win 11'} ${pc.os?.isLicensed ? '☑ Có bản quyền' : '☐ Không bản quyền'}</span>
                        </div>
                      </div>

                      <div class="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100">
                        <span class="text-slate-400 font-medium">Bảo trì: ${nextDate || '---'}</span>
                        ${maintStatusBadge}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
            <button type="button" class="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl cursor-pointer" onclick="document.getElementById('room-details-modal').remove()">
              Đóng
            </button>
          </div>
        </div>
      </div>
    `;
  },

  switchDetailsTab(tabName) {
    const tabs = ['overview', 'devices', 'pcs'];
    tabs.forEach(t => {
      const btn = document.getElementById(`rd-tab-btn-${t}`);
      const content = document.getElementById(`rd-tab-${t}`);
      if (btn) {
        if (t === tabName) btn.className = 'py-2 px-4 rounded-xl transition-all cursor-pointer whitespace-nowrap bg-blue-600 text-white shadow-xs';
        else btn.className = 'py-2 px-4 rounded-xl transition-all cursor-pointer whitespace-nowrap text-slate-600 hover:bg-slate-200';
      }
      if (content) {
        content.className = t === tabName ? 'block space-y-4' : 'hidden space-y-4';
      }
    });
  },

  // ========================================================
  // MODAL 2: VỆ SINH & BẢO TRÌ ĐỊNH KỲ MÁY LẠNH (AC MAINTENANCE - SIÊU MƯỢT TỨC THÌ)
  // ========================================================
  openACMaintenanceModal(roomId, deviceId) {
    this.activeRoomId = roomId;
    this.activeACDevId = deviceId;

    const room = this.rooms.find(r => r.id === roomId);
    if (!room) {
      Utils.showToast('Không tìm thấy thông tin phòng.', 'warning');
      return;
    }

    const devices = room.devices || ApiService.getDefaultRoomDevices();
    let ac = devices.find(d => d.id === deviceId);
    if (!ac) {
      ac = devices.find(d => d.type === 'AC' || (d.name && (d.name.toLowerCase().includes('máy lạnh') || d.name.toLowerCase().includes('điều hòa'))));
    }
    if (!ac) {
      ac = { id: 'dev_2', name: 'Máy lạnh', type: 'AC', quantity: 0, unit: 'Bộ', brand: 'Daikin', maintenanceSchedule: { intervalMonths: 6, lastDate: '', nextDate: '' }, maintenanceHistory: [] };
    }

    // Xóa ngay modal cũ nếu có để tránh đè layer
    document.querySelectorAll('#ac-maintenance-modal, #ac-maint-form-modal').forEach(el => el.remove());

    const sched = ac.maintenanceSchedule || { intervalMonths: 6, lastDate: '' };
    const history = ac.maintenanceHistory || [];
    const nextDate = sched.nextDate || (sched.lastDate ? ApiService.calculateNextMaintenanceDate(sched.lastDate, sched.intervalMonths || 6) : '');
    const today = new Date().toISOString().split('T')[0];

    let maintStatusBadge = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">Chưa đặt lịch vệ sinh</span>';
    if (nextDate) {
      if (nextDate < today) {
        maintStatusBadge = '<span class="px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-700 animate-pulse">🔴 Đã quá hạn vệ sinh máy lạnh</span>';
      } else {
        const diffDays = Math.ceil((new Date(nextDate) - new Date(today)) / (1000 * 60 * 60 * 24));
        if (diffDays <= 15) {
          maintStatusBadge = `<span class="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800">🟡 Sắp đến hạn (${diffDays} ngày nữa)</span>`;
        } else {
          maintStatusBadge = `<span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">🟢 Còn hạn vệ sinh (Đến: ${nextDate})</span>`;
        }
      }
    }

    const modal = document.createElement('div');
    modal.id = 'ac-maintenance-modal';
    // Đặt z-[9999] đảm bảo luôn hiển thị ngay lập tức lên trên cùng
    modal.className = 'fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in pointer-events-auto';
    modal.innerHTML = `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col">
        <!-- Header -->
        <div class="p-6 bg-gradient-to-r from-sky-900 via-blue-900 to-indigo-950 text-white flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-sky-600 text-white font-black text-2xl flex items-center justify-center shadow-lg">
              <i class="fa-solid fa-snowflake"></i>
            </div>
            <div>
              <div class="flex items-center gap-2.5">
                <h2 class="text-xl font-black">${ac.name} (${ac.brand || 'Daikin'})</h2>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-500/30 text-sky-200 border border-sky-400/30">
                  ${ac.quantity || 0} Bộ
                </span>
              </div>
              <p class="text-xs text-sky-200 mt-1 font-medium">
                Phòng: <span class="font-bold text-white">${room.roomName}</span> (${room.roomCode}) • Tình trạng: <span class="font-bold text-white">${ac.status || 'Tốt'}</span>
              </p>
            </div>
          </div>

          <button class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors" onclick="document.getElementById('ac-maintenance-modal').remove()">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Body -->
        <div class="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          <!-- 1. THÔNG TIN & CHU KỲ VỆ SINH -->
          <div class="p-4 bg-sky-50/50 rounded-2xl border border-sky-200 space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="font-extrabold text-sky-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid fa-calendar-check text-sky-600"></i>
                <span>1. CHU KỲ & HẠN VỆ SINH MÁY LẠNH</span>
              </h4>
              ${maintStatusBadge}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3.5 rounded-xl border border-sky-100">
              <div>
                <label class="block font-bold text-slate-500 text-[10px] uppercase">Chu kỳ vệ sinh:</label>
                <span class="font-black text-slate-900 text-sm">${sched.intervalMonths || 6} tháng / lần</span>
              </div>
              <div>
                <label class="block font-bold text-slate-500 text-[10px] uppercase">Ngày vệ sinh gần nhất:</label>
                <span class="font-bold text-slate-800">${sched.lastDate || 'Chưa thực hiện'}</span>
              </div>
              <div>
                <label class="block font-bold text-slate-500 text-[10px] uppercase">Ngày bảo trì tiếp theo:</label>
                <span class="font-black text-emerald-700 text-sm">${nextDate || '---'}</span>
              </div>
            </div>
          </div>

          <!-- 2. LỊCH SỬ VỆ SINH BẢO TRÌ (MỤC QUAN TRỌNG) -->
          <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <i class="fa-solid fa-clock-rotate-left text-sky-600"></i>
                  <span>2. LỊCH SỬ VỆ SINH & BẢO TRÌ (${history.length} lần)</span>
                </h4>
                <p class="text-[11px] text-slate-400">Theo dõi toàn bộ quá trình xịt rửa dàn lạnh, dàn nóng, bơm gas máy lạnh</p>
              </div>

              <button type="button" class="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-black rounded-xl cursor-pointer flex items-center gap-1.5 shadow-xs transition-transform hover:scale-105" onclick="RoomsManagementPage.openAddACMaintenanceModal('${room.id}', '${ac.id || 'dev_2'}')">
                <i class="fa-solid fa-plus text-xs"></i>
                <span>Ghi nhận vệ sinh mới</span>
              </button>
            </div>

            <div class="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <table class="w-full text-left text-xs border-collapse">
                <thead class="bg-slate-100 text-[10px] uppercase font-bold text-slate-500">
                  <tr>
                    <th class="p-2.5 text-center w-10">STT</th>
                    <th class="p-2.5 w-28">Ngày</th>
                    <th class="p-2.5 w-40">Loại công việc</th>
                    <th class="p-2.5">Nội dung thực hiện</th>
                    <th class="p-2.5 w-28">Kỹ thuật viên</th>
                    <th class="p-2.5 w-24 text-center">Tình trạng</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                  ${history.length === 0 ? `
                    <tr><td colspan="6" class="p-5 text-center text-slate-400">Chưa có lịch sử vệ sinh máy lạnh nào. Bấm nút <b>Ghi nhận vệ sinh mới</b> để lưu lần bảo trì đầu tiên.</td></tr>
                  ` : history.map((h, i) => `
                    <tr class="hover:bg-slate-50">
                      <td class="p-2.5 text-center text-slate-400 font-bold">${i + 1}</td>
                      <td class="p-2.5 font-bold text-slate-800">${h.date}</td>
                      <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-sky-50 text-sky-800 font-bold text-[10px]">${h.type}</span></td>
                      <td class="p-2.5 text-slate-700">${h.content || '---'}</td>
                      <td class="p-2.5 text-slate-900 font-bold">${h.performer || 'KTV'}</td>
                      <td class="p-2.5 text-center"><span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">${h.statusAfter || 'Tốt'}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button type="button" class="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl cursor-pointer" onclick="document.getElementById('ac-maintenance-modal').remove()">
            Đóng
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  },

  // Modal ghi nhận vệ sinh máy lạnh mới (Layer z-[10000])
  openAddACMaintenanceModal(roomId, deviceId) {
    const room = this.rooms.find(r => r.id === roomId);
    if (!room) return;

    const devices = room.devices || [];
    let ac = devices.find(d => d.id === deviceId);
    if (!ac) ac = devices.find(d => d.type === 'AC' || (d.name && (d.name.toLowerCase().includes('máy lạnh') || d.name.toLowerCase().includes('điều hòa'))));
    if (!ac) ac = { id: 'dev_2', name: 'Máy lạnh' };

    const today = new Date().toISOString().split('T')[0];

    document.querySelectorAll('#ac-maint-form-modal').forEach(el => el.remove());

    const formModal = document.createElement('div');
    formModal.id = 'ac-maint-form-modal';
    formModal.className = 'fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in pointer-events-auto';
    formModal.innerHTML = `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col">
        <div class="p-5 bg-gradient-to-r from-sky-700 to-blue-800 text-white flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-white/20 text-white flex items-center justify-center text-base font-black">
              <i class="fa-solid fa-snowflake"></i>
            </div>
            <div>
              <h3 class="text-sm font-black">GHI NHẬN VỆ SINH MÁY LẠNH</h3>
              <p class="text-[11px] text-sky-100 font-medium">Phòng: ${room.roomName} (${ac.name})</p>
            </div>
          </div>
          <button class="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer" onclick="document.getElementById('ac-maint-form-modal').remove()">
            <i class="fa-solid fa-xmark text-xs"></i>
          </button>
        </div>

        <form onsubmit="RoomsManagementPage.handleACMaintenanceSubmit(event, '${room.id}', '${ac.id || 'dev_2'}')" class="p-5 space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Ngày vệ sinh <span class="text-rose-500">*</span>:</label>
              <input type="date" id="ac-mf-date" value="${today}" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900" required>
            </div>

            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Loại công việc:</label>
              <select id="ac-mf-type" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                <option value="Vệ sinh lưới lọc & xịt dàn lạnh">Vệ sinh lưới lọc & xịt dàn lạnh</option>
                <option value="Bảo dưỡng toàn diện (Dàn lạnh + Dàn nóng)">Bảo dưỡng toàn diện (Dàn lạnh + Dàn nóng)</option>
                <option value="Kiểm tra & Bơm nạp thêm Gas">Kiểm tra & Bơm nạp thêm Gas</option>
                <option value="Sửa chữa chảy nước / nghẹt máng">Sửa chữa chảy nước / nghẹt máng</option>
                <option value="Thay thế linh kiện (Board, Motor, Block)">Thay thế linh kiện (Board, Motor, Block)</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
          </div>

          <div class="space-y-1">
            <label class="block font-bold text-slate-700">Nội dung thực hiện chi tiết <span class="text-rose-500">*</span>:</label>
            <textarea id="ac-mf-content" rows="2" placeholder="VD: Tháo vỏ xịt rửa dàn lạnh, thông ống thoát nước thải, xịt rửa dàn nóng ngoài ban công, đo áp suất gas đủ..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-900" required></textarea>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Kỹ thuật viên thực hiện:</label>
              <input type="text" id="ac-mf-performer" value="${AuthService.getCurrentUser()?.displayName || 'Kỹ thuật viên'}" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
            </div>

            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Tình trạng sau vệ sinh:</label>
              <select id="ac-mf-status-after" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-emerald-700">
                <option value="Tốt" selected>Tốt - Mát sâu, hoạt động êm</option>
                <option value="Đang sử dụng">Bình thường</option>
                <option value="Cần theo dõi">Cần theo dõi thêm</option>
                <option value="Cần thay linh kiện">Cần thay linh kiện / Bơm gas</option>
              </select>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button type="button" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer" onclick="document.getElementById('ac-maint-form-modal').remove()">
              Hủy
            </button>
            <button type="submit" class="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white font-black rounded-xl shadow-md cursor-pointer flex items-center gap-2">
              <i class="fa-solid fa-check"></i>
              <span>LƯU LỊCH SỬ VỆ SINH</span>
            </button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(formModal);
  },

  async handleACMaintenanceSubmit(e, roomId, deviceId) {
    e.preventDefault();

    const logData = {
      date: document.getElementById('ac-mf-date').value,
      type: document.getElementById('ac-mf-type').value,
      content: document.getElementById('ac-mf-content').value.trim(),
      performer: document.getElementById('ac-mf-performer').value.trim(),
      statusAfter: document.getElementById('ac-mf-status-after').value
    };

    try {
      await ApiService.addACMaintenanceLog(roomId, deviceId, logData);
      Utils.showToast('Đã ghi nhận vệ sinh máy lạnh thành công!', 'success');

      const formModal = document.getElementById('ac-maint-form-modal');
      if (formModal) formModal.remove();

      await this.loadData();

      // Mở lại modal AC view đã cập nhật
      this.openACMaintenanceModal(roomId, deviceId);
    } catch (err) {
      Utils.showToast('Lỗi ghi nhận vệ sinh máy lạnh: ' + err.message, 'error');
    }
  },

  // ========================================================
  // MODAL 3: XEM LÝ LỊCH MÁY TÍNH PC (READ-ONLY PROFILE VIEW)
  // ========================================================
  openPCViewModal(pcId) {
    this.activePCId = pcId;
    const pc = this.pcs.find(p => p.id === pcId);
    if (!pc) return;

    const room = this.rooms.find(r => r.id === pc.roomId);
    const container = document.getElementById('rooms-modal-container');
    if (!container) return;

    const hw = pc.hardware || {};
    const os = pc.os || {};
    const office = pc.office || {};
    const softwares = pc.softwares || [];
    const schedule = pc.maintenanceSchedule || {};
    const history = pc.maintenanceHistory || [];

    const nextDate = schedule.nextDate || ApiService.calculateNextMaintenanceDate(schedule.lastDate, schedule.intervalMonths || 6);
    const today = new Date().toISOString().split('T')[0];

    let maintStatusBadge = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">🟢 Còn hạn bảo trì</span>';
    if (nextDate) {
      if (nextDate < today) maintStatusBadge = '<span class="px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-700 animate-pulse">🔴 Đã quá hạn bảo trì</span>';
      else {
        const diffDays = Math.ceil((new Date(nextDate) - new Date(today)) / (1000 * 60 * 60 * 24));
        if (diffDays <= 15) maintStatusBadge = `<span class="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800">🟡 Sắp đến hạn (${diffDays} ngày nữa)</span>`;
      }
    }

    const canEdit = AuthService.canManageUsers() || AuthService.isSuperAdmin();

    container.innerHTML = `
      <div id="pc-view-modal" class="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fade-in">
        <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col">
          <!-- Header -->
          <div class="p-6 bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 text-white flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-2xl bg-blue-600 text-white font-black text-2xl flex items-center justify-center shadow-lg">
                <i class="fa-solid fa-desktop"></i>
              </div>
              <div>
                <div class="flex items-center gap-2.5">
                  <h2 class="text-xl sm:text-2xl font-black">${pc.pcName}</h2>
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-500/30 text-blue-200 border border-blue-400/30">
                    ${pc.pcCode}
                  </span>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${pc.status === 'Đang sử dụng' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}">
                    ${pc.status}
                  </span>
                </div>
                <p class="text-xs text-blue-200 mt-1 font-medium">
                  Phòng: <span class="font-bold text-white">${room?.roomName || '---'}</span> (${room?.roomCode || ''}) • Người sử dụng: <span class="font-bold text-white">${pc.userName || '---'}</span>
                </p>
              </div>
            </div>

            <div class="flex items-center gap-2">
              ${canEdit ? `
                <button type="button" class="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer" onclick="RoomsManagementPage.openPCEditModal('${pc.id}')">
                  <i class="fa-solid fa-pen-to-square"></i>
                  <span>Chỉnh sửa cấu hình PC</span>
                </button>
              ` : ''}
              <button class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer" onclick="document.getElementById('pc-view-modal').remove()">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          <!-- Body Hồ Sơ Lý Lịch (Chế độ Xem Trực Quan, Sang Trọng, Readonly) -->
          <div class="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
            <!-- 1. THÔNG TIN CƠ BẢN -->
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid fa-circle-info text-blue-600"></i>
                <span>1. THÔNG TIN CƠ BẢN</span>
              </h4>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="p-2.5 bg-white rounded-xl border border-slate-100">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Mã máy:</span>
                  <span class="font-mono font-black text-blue-600 text-sm">${pc.pcCode}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Tên máy:</span>
                  <span class="font-extrabold text-slate-900">${pc.pcName}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Người sử dụng:</span>
                  <span class="font-extrabold text-slate-900">${pc.userName || '---'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Tình trạng:</span>
                  <span class="font-extrabold text-emerald-700">${pc.status}</span>
                </div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div class="p-2.5 bg-white rounded-xl border border-slate-100">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Phòng / Vị trí:</span>
                  <span class="font-extrabold text-slate-800">${room?.roomName || '---'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Vị trí bàn:</span>
                  <span class="font-semibold text-slate-700">${pc.positionDetail || '---'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-100">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Ngày bàn giao:</span>
                  <span class="font-semibold text-slate-700">${pc.handoverDate || '---'}</span>
                </div>
              </div>
            </div>

            <!-- 2. CẤU HÌNH PHẦN CỨNG CHI TIẾT -->
            <div class="p-4 bg-indigo-50/40 rounded-2xl border border-indigo-200 space-y-3">
              <h4 class="font-extrabold text-indigo-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid fa-microchip text-indigo-600"></i>
                <span>2. CẤU HÌNH PHẦN CỨNG (HARDWARE)</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Số Serial Mainboard:</span>
                  <span class="font-mono font-bold text-slate-900">${hw.mainboardSerial || '---'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Hãng sản xuất Mainboard:</span>
                  <span class="font-extrabold text-slate-900">${hw.mainboardBrand || 'ASUS'}</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Mã Model Mainboard:</span>
                  <span class="font-bold text-indigo-700">${hw.mainboardModel || 'H510M-K'}</span>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
                  <div>
                    <span class="text-slate-400 font-bold block text-[10px] uppercase">CPU:</span>
                    <span class="font-black text-slate-900">${hw.cpu || '---'}</span>
                  </div>
                  ${hw.cpuSerial ? `<span class="font-mono text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded border">SN: ${hw.cpuSerial}</span>` : ''}
                </div>

                <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
                  <div>
                    <span class="text-slate-400 font-bold block text-[10px] uppercase">RAM:</span>
                    <span class="font-black text-slate-900">${hw.ram || '---'}</span>
                  </div>
                  ${hw.ramSerial ? `<span class="font-mono text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded border">SN: ${hw.ramSerial}</span>` : ''}
                </div>

                <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
                  <div>
                    <span class="text-slate-400 font-bold block text-[10px] uppercase">Ổ Cứng:</span>
                    <span class="font-black text-slate-900">${hw.storage || '---'}</span>
                  </div>
                  ${hw.storageSerial ? `<span class="font-mono text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded border">SN: ${hw.storageSerial}</span>` : ''}
                </div>

                <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
                  <div>
                    <span class="text-slate-400 font-bold block text-[10px] uppercase">Card Màn hình (VGA):</span>
                    <span class="font-black text-slate-900">${hw.vga || 'Onboard'}</span>
                  </div>
                  ${hw.vgaSerial ? `<span class="font-mono text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded border">SN: ${hw.vgaSerial}</span>` : ''}
                </div>

                <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
                  <div>
                    <span class="text-slate-400 font-bold block text-[10px] uppercase">Màn hình:</span>
                    <span class="font-black text-slate-900">${hw.screen || '---'}</span>
                  </div>
                  ${hw.screenSerial ? `<span class="font-mono text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded border">SN: ${hw.screenSerial}</span>` : ''}
                </div>

                <div class="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex justify-between items-center">
                  <div>
                    <span class="text-slate-400 font-bold block text-[10px] uppercase">Bộ nguồn (PSU):</span>
                    <span class="font-black text-slate-900">${hw.psu || '---'}</span>
                  </div>
                  ${hw.psuSerial ? `<span class="font-mono text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded border">SN: ${hw.psuSerial}</span>` : ''}
                </div>
              </div>
            </div>

            <!-- 3. WINDOWS & MICROSOFT OFFICE -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- Windows -->
              <div class="p-4 bg-blue-50/50 rounded-2xl border border-blue-200 space-y-2.5">
                <h4 class="font-extrabold text-blue-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <i class="fa-brands fa-windows text-blue-600"></i>
                  <span>3. HỆ ĐIỀU HÀNH WINDOWS</span>
                </h4>

                <div class="bg-white p-3 rounded-xl border border-blue-100 space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="font-extrabold text-slate-900 text-sm">${os.name || 'Windows 11'}</span>
                    ${os.isLicensed ? `
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <i class="fa-solid fa-check"></i> Có bản quyền
                      </span>
                    ` : `
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-600">
                        Không có bản quyền
                      </span>
                    `}
                  </div>

                  <div class="text-[11px] text-slate-600 flex justify-between pt-1 border-t border-slate-100">
                    <span>Thời hạn: <b>${os.duration || (os.isLicensed ? 'Vĩnh viễn' : '---')}</b></span>
                    ${os.licenseKey ? `<span class="font-mono text-slate-500">Key: ${os.licenseKey}</span>` : ''}
                  </div>
                </div>
              </div>

              <!-- Microsoft Office -->
              <div class="p-4 bg-amber-50/50 rounded-2xl border border-amber-200 space-y-2.5">
                <h4 class="font-extrabold text-amber-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <i class="fa-solid fa-file-word text-amber-600"></i>
                  <span>4. MICROSOFT OFFICE</span>
                </h4>

                <div class="bg-white p-3 rounded-xl border border-amber-100 space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="font-extrabold text-slate-900 text-sm">${office.version || 'Office 2021'}</span>
                    ${office.isLicensed ? `
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <i class="fa-solid fa-check"></i> Có bản quyền
                      </span>
                    ` : `
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-600">
                        Không có bản quyền
                      </span>
                    `}
                  </div>

                  <div class="text-[11px] text-slate-600 pt-1 border-t border-slate-100">
                    <span>Thời hạn: <b>${office.duration || (office.isLicensed ? 'Vĩnh viễn' : '---')}</b></span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 4. CÁC PHẦN MỀM KHÁC -->
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid fa-cubes text-blue-600"></i>
                <span>5. CÁC PHẦN MỀM ĐÃ CÀI ĐẶT (${softwares.length})</span>
              </h4>

              <div class="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <table class="w-full text-left text-xs border-collapse">
                  <thead class="bg-slate-100 text-[10px] uppercase font-bold text-slate-500">
                    <tr>
                      <th class="p-2.5">Tên phần mềm</th>
                      <th class="p-2.5 w-24">Phiên bản</th>
                      <th class="p-2.5 w-32">Bản quyền</th>
                      <th class="p-2.5 w-28">Ngày cài đặt</th>
                      <th class="p-2.5 w-28">Hạn sử dụng</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 font-medium">
                    ${softwares.length === 0 ? `
                      <tr><td colspan="5" class="p-3 text-center text-slate-400">Không có phần mềm bổ sung nào được ghi nhận.</td></tr>
                    ` : softwares.map(sw => `
                      <tr class="hover:bg-slate-50">
                        <td class="p-2.5 font-bold text-slate-900">${sw.name}</td>
                        <td class="p-2.5 text-slate-600">${sw.version || '---'}</td>
                        <td class="p-2.5">
                          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${sw.license === 'Bản quyền' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}">
                            ${sw.license || 'Bản quyền'}
                          </span>
                        </td>
                        <td class="p-2.5 text-slate-600">${sw.installDate || '---'}</td>
                        <td class="p-2.5 text-slate-600">${sw.expireDate || 'Vĩnh viễn'}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 5. LỊCH BẢO TRÌ VỆ SINH ĐỊNH KỲ -->
            <div class="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-200 space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="font-extrabold text-emerald-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <i class="fa-solid fa-calendar-check text-emerald-600"></i>
                  <span>6. LỊCH BẢO TRÌ VỆ SINH ĐỊNH KỲ</span>
                </h4>
                ${maintStatusBadge}
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3.5 rounded-xl border border-emerald-100">
                <div>
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Chu kỳ vệ sinh:</span>
                  <span class="font-black text-slate-900 text-sm">${schedule.intervalMonths || 6} tháng / lần</span>
                </div>
                <div>
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Ngày vệ sinh gần nhất:</span>
                  <span class="font-bold text-slate-800">${schedule.lastDate || '---'}</span>
                </div>
                <div>
                  <span class="text-slate-400 font-bold block text-[10px] uppercase">Ngày bảo trì tiếp theo:</span>
                  <span class="font-black text-emerald-700 text-sm">${nextDate || '---'}</span>
                </div>
              </div>
            </div>

            <!-- 6. LỊCH SỬ BẢO TRÌ MÁY -->
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <i class="fa-solid fa-clock-rotate-left text-blue-600"></i>
                  <span>7. LỊCH SỬ BẢO TRÌ (${history.length} lần)</span>
                </h4>

                <button type="button" class="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer flex items-center gap-1 shadow-2xs" onclick="RoomsManagementPage.openAddMaintenanceModal('${pc.id}')">
                  <i class="fa-solid fa-plus text-[10px]"></i>
                  <span>Ghi nhận bảo trì mới</span>
                </button>
              </div>

              <div class="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <table class="w-full text-left text-xs border-collapse">
                  <thead class="bg-slate-100 text-[10px] uppercase font-bold text-slate-500">
                    <tr>
                      <th class="p-2.5 text-center w-10">STT</th>
                      <th class="p-2.5">Ngày</th>
                      <th class="p-2.5">Loại bảo trì</th>
                      <th class="p-2.5">Nội dung thực hiện</th>
                      <th class="p-2.5">Kỹ thuật viên</th>
                      <th class="p-2.5">Tình trạng sau</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 font-medium">
                    ${history.length === 0 ? `
                      <tr><td colspan="6" class="p-4 text-center text-slate-400">Chưa có lịch sử bảo trì nào được ghi nhận. Bấm nút <b>Ghi nhận bảo trì mới</b> để thêm.</td></tr>
                    ` : history.map((h, i) => `
                      <tr class="hover:bg-slate-50">
                        <td class="p-2.5 text-center text-slate-400 font-bold">${i + 1}</td>
                        <td class="p-2.5 font-bold text-slate-800">${h.date}</td>
                        <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">${h.type}</span></td>
                        <td class="p-2.5 text-slate-700">${h.content || '---'}</td>
                        <td class="p-2.5 text-slate-900 font-bold">${h.performer || 'KTV'}</td>
                        <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">${h.statusAfter || 'Tốt'}</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
            <button type="button" class="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl cursor-pointer" onclick="document.getElementById('pc-view-modal').remove()">
              Đóng
            </button>
          </div>
        </div>
      </div>
    `;
  },

  // ========================================================
  // MODAL 4: CHỈNH SỬA THIẾT BỊ TRONG PHÒNG
  // ========================================================
  openEditDevicesModal(roomId) {
    const room = this.rooms.find(r => r.id === roomId);
    if (!room) return;

    const devices = ApiService.mergeDefaultRoomDevices(room.devices);
    const container = document.getElementById('rooms-modal-container');
    if (!container) return;

    const modal = document.createElement('div');
    modal.id = 'room-devices-edit-modal';
    modal.className = 'fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fade-in';
    modal.innerHTML = `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div class="p-5 bg-gradient-to-r from-teal-800 to-slate-900 text-white flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center text-lg font-black">
              <i class="fa-solid fa-boxes-stacked"></i>
            </div>
            <div>
              <h3 class="text-base font-black">CHỈNH SỬA THIẾT BỊ TRONG PHÒNG</h3>
              <p class="text-xs text-teal-100 font-medium">Phòng: ${room.roomName} (${room.roomCode})</p>
            </div>
          </div>
          <button class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer" onclick="document.getElementById('room-devices-edit-modal').remove()">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-500">Cập nhật số lượng, mã tài sản và tình trạng từng thiết bị:</span>
            <button type="button" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer" onclick="RoomsManagementPage.addCustomDeviceRow('${room.id}')">
              + Thêm thiết bị khác
            </button>
          </div>

          <div class="border border-slate-200 rounded-2xl overflow-x-auto shadow-2xs">
            <table class="w-full min-w-[780px] text-left text-xs border-collapse">
              <thead class="bg-slate-50 text-[10px] uppercase font-black text-slate-500 border-b border-slate-200">
                <tr>
                  <th class="py-2.5 px-2 text-center w-10">STT</th>
                  <th class="py-2.5 px-3">TÊN THIẾT BỊ</th>
                  <th class="py-2.5 px-3">HÃNG / MODEL</th>
                  <th class="py-2.5 px-2 text-center w-20">SỐ LƯỢNG</th>
                  <th class="py-2.5 px-2 text-center w-16">ĐVT</th>
                  <th class="py-2.5 px-3">MÃ TÀI SẢN</th>
                  <th class="py-2.5 px-3">SỐ SERIAL</th>
                  <th class="py-2.5 px-3">TÌNH TRẠNG</th>
                  <th class="py-2.5 px-2 text-center w-10"></th>
                </tr>
              </thead>
              <tbody id="rd-devices-tbody" class="divide-y divide-slate-100 font-medium">
                ${devices.map((dev, i) => {
                  const qty = Number(dev.quantity) || 0;
                  const isMulti = qty > 1;
                  const items = Array.isArray(dev.items) ? dev.items : [];
                  return `
                  <tr class="dev-main-row hover:bg-slate-50" data-dev-id="${dev.id}">
                    <td class="py-2.5 px-2 text-center text-slate-400 font-bold">${i + 1}</td>
                    <td class="py-2.5 px-3">
                      <input type="text" class="dev-input-name w-full p-1 bg-transparent font-extrabold text-slate-900 border-b border-transparent focus:border-blue-500 focus:bg-white rounded" value="${dev.name}">
                    </td>
                    <td class="py-2.5 px-3">
                      <input type="text" class="dev-input-brand w-full p-1 bg-transparent font-bold text-indigo-700 border-b border-transparent focus:border-blue-500 focus:bg-white rounded placeholder-slate-300 ${isMulti ? 'opacity-50 pointer-events-none' : ''}" placeholder="${isMulti ? 'Nhập ở từng dòng bên dưới' : 'Hãng (VD: Dell, HP, Daikin...)'}" value="${isMulti ? '' : (dev.brand || '')}" ${isMulti ? 'disabled' : ''}>
                    </td>
                    <td class="py-2.5 px-2 text-center">
                      <input type="number" min="0" max="100" class="dev-input-qty w-16 text-center font-black text-blue-700 p-1 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white" value="${qty}" oninput="RoomsManagementPage.handleDeviceQtyChange(this)" onchange="RoomsManagementPage.handleDeviceQtyChange(this)">
                    </td>
                    <td class="py-2.5 px-2 text-center">
                      <input type="text" class="dev-input-unit w-14 text-center font-semibold text-slate-600 p-1 bg-transparent border-b border-transparent focus:border-blue-500" value="${dev.unit || 'Bộ'}">
                    </td>
                    <td class="py-2.5 px-3">
                      <input type="text" class="dev-input-asset w-full p-1 bg-transparent font-mono text-[11px] text-slate-700 border-b border-transparent focus:border-blue-500 placeholder-slate-300 ${isMulti ? 'opacity-50 pointer-events-none' : ''}" placeholder="${isMulti ? 'Nhập bên dưới...' : 'Mã TS...'}" value="${isMulti ? '' : (dev.assetCode || '')}" ${isMulti ? 'disabled' : ''}>
                    </td>
                    <td class="py-2.5 px-3">
                      <input type="text" class="dev-input-serial w-full p-1 bg-transparent font-mono text-[11px] text-slate-700 border-b border-transparent focus:border-blue-500 placeholder-slate-300 ${isMulti ? 'opacity-50 pointer-events-none' : ''}" placeholder="${isMulti ? 'Nhập bên dưới...' : 'Serial...'}" value="${isMulti ? '' : (dev.serialNumber || '')}" ${isMulti ? 'disabled' : ''}>
                    </td>
                    <td class="py-2.5 px-3">
                      <select class="dev-input-status p-1 bg-white border border-slate-200 rounded-lg font-bold text-[11px] ${dev.status === 'Cần bảo trì' || dev.status === 'Hư hỏng' ? 'text-rose-600' : 'text-slate-800'} ${isMulti ? 'opacity-50 pointer-events-none' : ''}" ${isMulti ? 'disabled' : ''}>
                        <option value="Tốt" ${dev.status === 'Tốt' ? 'selected' : ''}>Tốt</option>
                        <option value="Đang sử dụng" ${dev.status === 'Đang sử dụng' ? 'selected' : ''}>Đang sử dụng</option>
                        <option value="Cần bảo trì" ${dev.status === 'Cần bảo trì' ? 'selected' : ''}>Cần bảo trì</option>
                        <option value="Hư hỏng" ${dev.status === 'Hư hỏng' ? 'selected' : ''}>Hư hỏng</option>
                        <option value="Đang sửa chữa" ${dev.status === 'Đang sửa chữa' ? 'selected' : ''}>Đang sửa chữa</option>
                        <option value="Thanh lý" ${dev.status === 'Thanh lý' ? 'selected' : ''}>Thanh lý</option>
                      </select>
                    </td>
                    <td class="py-2.5 px-2 text-center">
                      <button type="button" class="text-slate-300 hover:text-rose-600 p-1 cursor-pointer" onclick="RoomsManagementPage.removeDeviceRow(this)">
                        <i class="fa-solid fa-trash-can"></i>
                      </button>
                    </td>
                  </tr>
                  ${isMulti ? this.renderDeviceSubRowsHtml(dev.id, qty, items, dev) : ''}
                `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button type="button" class="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl cursor-pointer" onclick="document.getElementById('room-devices-edit-modal').remove()">
            Hủy
          </button>
          <button type="button" class="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-black rounded-xl shadow-md cursor-pointer flex items-center gap-2" onclick="RoomsManagementPage.saveRoomDevices('${room.id}')">
            <i class="fa-solid fa-floppy-disk"></i>
            <span>LƯU DANH MỤC THIẾT BỊ</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  },

  renderDeviceSubRowsHtml(devId, qty, existingItems = [], fallback = {}) {
    const count = Math.min(Math.max(Number(qty) || 0, 0), 100);
    if (count <= 1) return '';

    const rowsHtml = [];
    for (let idx = 0; idx < count; idx++) {
      const item = existingItems[idx] || (idx === 0 ? {
        brand: fallback.brand || '',
        assetCode: fallback.assetCode || '',
        serialNumber: fallback.serialNumber || '',
        status: fallback.status || 'Tốt'
      } : {});
      const st = item.status || 'Tốt';
      rowsHtml.push(`
        <div class="dev-sub-item grid grid-cols-12 gap-2 items-center py-1.5 px-3 bg-white rounded-xl border border-slate-200/80 shadow-2xs">
          <div class="col-span-2 sm:col-span-1 text-[11px] font-black text-teal-700 bg-teal-50 border border-teal-200 rounded-lg py-1 text-center">
            #${idx + 1}
          </div>
          <div class="col-span-10 sm:col-span-3">
            <input type="text" class="dev-sub-brand w-full p-1.5 text-[11px] font-bold text-indigo-700 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500" placeholder="Hãng / Model #${idx + 1}" value="${item.brand || ''}">
          </div>
          <div class="col-span-6 sm:col-span-3">
            <input type="text" class="dev-sub-asset w-full p-1.5 text-[11px] font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500" placeholder="Mã tài sản #${idx + 1}" value="${item.assetCode || ''}">
          </div>
          <div class="col-span-6 sm:col-span-3">
            <input type="text" class="dev-sub-serial w-full p-1.5 text-[11px] font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500" placeholder="Số Serial #${idx + 1}" value="${item.serialNumber || ''}">
          </div>
          <div class="col-span-12 sm:col-span-2">
            <select class="dev-sub-status w-full p-1.5 text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-lg focus:bg-white ${st === 'Cần bảo trì' || st === 'Hư hỏng' ? 'text-rose-600' : 'text-slate-800'}">
              <option value="Tốt" ${st === 'Tốt' ? 'selected' : ''}>Tốt</option>
              <option value="Đang sử dụng" ${st === 'Đang sử dụng' ? 'selected' : ''}>Đang sử dụng</option>
              <option value="Cần bảo trì" ${st === 'Cần bảo trì' ? 'selected' : ''}>Cần bảo trì</option>
              <option value="Hư hỏng" ${st === 'Hư hỏng' ? 'selected' : ''}>Hư hỏng</option>
              <option value="Đang sửa chữa" ${st === 'Đang sửa chữa' ? 'selected' : ''}>Đang sửa chữa</option>
              <option value="Thanh lý" ${st === 'Thanh lý' ? 'selected' : ''}>Thanh lý</option>
            </select>
          </div>
        </div>
      `);
    }

    return `
      <tr class="dev-items-row bg-teal-50/40" data-parent-dev-id="${devId}">
        <td colspan="9" class="p-3 pl-8 border-t border-teal-100">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-extrabold text-teal-800 flex items-center gap-1.5">
              <i class="fa-solid fa-list-ol"></i>
              <span>Chi tiết từng thiết bị (${count} cái):</span>
            </span>
          </div>
          <div class="space-y-1.5">
            ${rowsHtml.join('')}
          </div>
        </td>
      </tr>
    `;
  },

  handleDeviceQtyChange(qtyInput) {
    const mainRow = qtyInput.closest('tr.dev-main-row');
    if (!mainRow) return;
    const devId = mainRow.getAttribute('data-dev-id');
    const tbody = mainRow.closest('tbody');
    if (!tbody || !devId) return;

    const rawQty = Number(qtyInput.value) || 0;
    const qty = Math.min(Math.max(rawQty, 0), 100);
    const existingSubRow = tbody.querySelector(`tr.dev-items-row[data-parent-dev-id="${devId}"]`);

    // Thu thập dữ liệu đang nhập trong các dòng con (nếu có) để không bị mất khi đổi số lượng
    const existingItems = [];
    if (existingSubRow) {
      existingSubRow.querySelectorAll('.dev-sub-item').forEach(itemEl => {
        existingItems.push({
          brand: itemEl.querySelector('.dev-sub-brand')?.value || '',
          assetCode: itemEl.querySelector('.dev-sub-asset')?.value || '',
          serialNumber: itemEl.querySelector('.dev-sub-serial')?.value || '',
          status: itemEl.querySelector('.dev-sub-status')?.value || 'Tốt'
        });
      });
    }

    const brandInput = mainRow.querySelector('.dev-input-brand');
    const assetInput = mainRow.querySelector('.dev-input-asset');
    const serialInput = mainRow.querySelector('.dev-input-serial');
    const statusSelect = mainRow.querySelector('.dev-input-status');

    if (qty > 1) {
      const fallback = {
        brand: brandInput?.value || '',
        assetCode: assetInput?.value || '',
        serialNumber: serialInput?.value || '',
        status: statusSelect?.value || 'Tốt'
      };
      if (existingSubRow) existingSubRow.remove();

      const tempTable = document.createElement('tbody');
      tempTable.innerHTML = this.renderDeviceSubRowsHtml(devId, qty, existingItems, fallback);
      const newSubRow = tempTable.firstElementChild;
      if (newSubRow) mainRow.after(newSubRow);

      [brandInput, assetInput, serialInput, statusSelect].forEach(el => {
        if (!el) return;
        el.disabled = true;
        el.classList.add('opacity-50', 'pointer-events-none');
      });
      if (brandInput) {
        brandInput.value = '';
        brandInput.placeholder = 'Nhập ở từng dòng bên dưới';
      }
      if (assetInput) {
        assetInput.value = '';
        assetInput.placeholder = 'Nhập bên dưới...';
      }
      if (serialInput) {
        serialInput.value = '';
        serialInput.placeholder = 'Nhập bên dưới...';
      }
    } else {
      if (existingSubRow) {
        // Nếu giảm từ >1 về 1, giữ lại thông tin của dòng #1 vào dòng chính
        if (existingItems[0]) {
          if (brandInput) brandInput.value = existingItems[0].brand || '';
          if (assetInput) assetInput.value = existingItems[0].assetCode || '';
          if (serialInput) serialInput.value = existingItems[0].serialNumber || '';
          if (statusSelect) statusSelect.value = existingItems[0].status || 'Tốt';
        }
        existingSubRow.remove();
      }
      [brandInput, assetInput, serialInput, statusSelect].forEach(el => {
        if (!el) return;
        el.disabled = false;
        el.classList.remove('opacity-50', 'pointer-events-none');
      });
      if (brandInput) brandInput.placeholder = 'Hãng (VD: Dell, HP, Daikin...)';
      if (assetInput) assetInput.placeholder = 'Mã TS...';
      if (serialInput) serialInput.placeholder = 'Serial...';
    }
  },

  removeDeviceRow(btn) {
    const mainRow = btn.closest('tr.dev-main-row');
    if (!mainRow) return;
    const devId = mainRow.getAttribute('data-dev-id');
    const tbody = mainRow.closest('tbody');
    if (tbody && devId) {
      const subRow = tbody.querySelector(`tr.dev-items-row[data-parent-dev-id="${devId}"]`);
      if (subRow) subRow.remove();
    }
    mainRow.remove();
  },

  addCustomDeviceRow(roomId) {
    const tbody = document.getElementById('rd-devices-tbody');
    if (!tbody) return;

    const rowCount = tbody.querySelectorAll('tr.dev-main-row').length + 1;
    const newId = 'dev_custom_' + Date.now();

    const tr = document.createElement('tr');
    tr.className = 'dev-main-row hover:bg-slate-50 animate-fade-in';
    tr.setAttribute('data-dev-id', newId);
    tr.innerHTML = `
      <td class="py-2.5 px-2 text-center text-slate-400 font-bold">${rowCount}</td>
      <td class="py-2.5 px-3">
        <input type="text" class="dev-input-name w-full p-1 bg-white font-extrabold text-slate-900 border border-blue-400 rounded" placeholder="Nhập tên thiết bị...">
      </td>
      <td class="py-2.5 px-3">
        <input type="text" class="dev-input-brand w-full p-1 bg-white font-bold text-indigo-700 border border-slate-200 rounded focus:border-blue-500" placeholder="Hãng (VD: Dell, HP...)">
      </td>
      <td class="py-2.5 px-2 text-center">
        <input type="number" min="0" max="100" class="dev-input-qty w-16 text-center font-black text-blue-700 p-1 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white" value="1" oninput="RoomsManagementPage.handleDeviceQtyChange(this)" onchange="RoomsManagementPage.handleDeviceQtyChange(this)">
      </td>
      <td class="py-2.5 px-2 text-center">
        <input type="text" class="dev-input-unit w-14 text-center font-semibold text-slate-600 p-1 bg-transparent border-b border-transparent focus:border-blue-500" value="Cái">
      </td>
      <td class="py-2.5 px-3">
        <input type="text" class="dev-input-asset w-full p-1 bg-transparent font-mono text-[11px] text-slate-700 border-b border-transparent focus:border-blue-500" placeholder="Mã TS...">
      </td>
      <td class="py-2.5 px-3">
        <input type="text" class="dev-input-serial w-full p-1 bg-transparent font-mono text-[11px] text-slate-700 border-b border-transparent focus:border-blue-500" placeholder="Serial...">
      </td>
      <td class="py-2.5 px-3">
        <select class="dev-input-status p-1 bg-white border border-slate-200 rounded-lg font-bold text-[11px] text-slate-800">
          <option value="Tốt" selected>Tốt</option>
          <option value="Đang sử dụng">Đang sử dụng</option>
          <option value="Cần bảo trì">Cần bảo trì</option>
          <option value="Hư hỏng">Hư hỏng</option>
          <option value="Đang sửa chữa">Đang sửa chữa</option>
          <option value="Thanh lý">Thanh lý</option>
        </select>
      </td>
      <td class="py-2.5 px-2 text-center">
        <button type="button" class="text-slate-300 hover:text-rose-600 p-1 cursor-pointer" onclick="RoomsManagementPage.removeDeviceRow(this)">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  },

  async saveRoomDevices(roomId) {
    const tbody = document.getElementById('rd-devices-tbody');
    if (!tbody) return;

    const existingRoom = this.rooms.find(r => r.id === roomId);
    const existingDevicesMap = new Map((existingRoom?.devices || []).map(d => [d.id, d]));

    const rows = tbody.querySelectorAll('tr.dev-main-row');
    const devicesList = [];

    rows.forEach(r => {
      const devId = r.getAttribute('data-dev-id') || ('dev_' + Date.now());
      const prevDev = existingDevicesMap.get(devId) || {};
      const name = r.querySelector('.dev-input-name')?.value.trim();
      const qty = Number(r.querySelector('.dev-input-qty')?.value) || 0;
      const unit = r.querySelector('.dev-input-unit')?.value.trim() || 'Bộ';

      let brand = r.querySelector('.dev-input-brand')?.value.trim() || '';
      let assetCode = r.querySelector('.dev-input-asset')?.value.trim() || '';
      let serialNumber = r.querySelector('.dev-input-serial')?.value.trim() || '';
      let status = r.querySelector('.dev-input-status')?.value || 'Tốt';
      let items = [];

      const subRow = tbody.querySelector(`tr.dev-items-row[data-parent-dev-id="${devId}"]`);
      if (qty > 1 && subRow) {
        subRow.querySelectorAll('.dev-sub-item').forEach(itemEl => {
          items.push({
            brand: itemEl.querySelector('.dev-sub-brand')?.value.trim() || '',
            assetCode: itemEl.querySelector('.dev-sub-asset')?.value.trim() || '',
            serialNumber: itemEl.querySelector('.dev-sub-serial')?.value.trim() || '',
            status: itemEl.querySelector('.dev-sub-status')?.value || 'Tốt'
          });
        });

        const uniqueBrands = [...new Set(items.map(it => it.brand).filter(Boolean))];
        const allAssets = items.map(it => it.assetCode).filter(Boolean);
        const allSerials = items.map(it => it.serialNumber).filter(Boolean);
        const hasIssue = items.find(it => ['Hư hỏng', 'Cần bảo trì', 'Đang sửa chữa'].includes(it.status));

        brand = uniqueBrands.join(', ');
        assetCode = allAssets.join(', ');
        serialNumber = allSerials.join(', ');
        status = hasIssue ? hasIssue.status : (items[0]?.status || 'Tốt');
      }

      if (name) {
        const devObj = {
          id: devId,
          name: name,
          brand: brand,
          quantity: qty,
          unit: unit,
          assetCode: assetCode,
          serialNumber: serialNumber,
          status: status,
          items: items
        };
        if (prevDev.type) devObj.type = prevDev.type;
        if (prevDev.maintenanceHistory) devObj.maintenanceHistory = prevDev.maintenanceHistory;
        if (prevDev.maintenanceSchedule) devObj.maintenanceSchedule = prevDev.maintenanceSchedule;
        devicesList.push(devObj);
      }
    });

    const saveBtn = document.querySelector('#room-devices-edit-modal button[onclick*="saveRoomDevices"]');
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i><span>Đang lưu...</span>';
    }

    try {
      await ApiService.updateRoom(roomId, { devices: devicesList });
      // Cập nhật trực tiếp vào state cục bộ để giao diện phản hồi tức thì, không cần tải lại toàn bộ Firestore
      const targetRoom = this.rooms.find(r => r.id === roomId);
      if (targetRoom) {
        targetRoom.devices = devicesList;
        targetRoom.updatedAt = new Date().toISOString();
      }
      Utils.showToast('Đã lưu danh mục thiết bị của phòng thành công!', 'success');
      
      const modal = document.getElementById('room-devices-edit-modal');
      if (modal) modal.remove();

      this.renderView();
      this.openRoomDetailsModal(roomId, 'devices');
    } catch (err) {
      Utils.showToast('Lỗi lưu thiết bị: ' + err.message, 'error');
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i><span>LƯU DANH MỤC THIẾT BỊ</span>';
      }
    }
  },

  // ========================================================
  // MODAL 5: THÊM / CHỈNH SỬA PHÒNG
  // ========================================================
  openCreateRoomModal() {
    this.renderRoomFormModal(null);
  },

  openEditRoomModal(roomId) {
    const room = this.rooms.find(r => r.id === roomId);
    if (!room) return;
    this.renderRoomFormModal(room);
  },

  renderRoomFormModal(room = null) {
    const isEdit = Boolean(room);
    const container = document.getElementById('rooms-modal-container');
    if (!container) return;

    const initialCampusId = room?.campusId || (this.campuses[0]?.id || '');
    const initialCampus = this.campuses.find(c => c.id === initialCampusId) || this.campuses[0];
    const zones = initialCampus?.zones || [];

    container.innerHTML = `
      <div id="room-form-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
        <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-hidden flex flex-col">
          <!-- Header -->
          <div class="p-5 bg-gradient-to-r from-blue-900 to-indigo-900 text-white flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center text-lg font-black shadow-md">
                <i class="fa-solid ${isEdit ? 'fa-door-open' : 'fa-plus'}"></i>
              </div>
              <div>
                <h3 class="text-base font-black">${isEdit ? 'CHỈNH SỬA THÔNG TIN PHÒNG' : 'THÊM MỚI PHÒNG NSG'}</h3>
                <p class="text-xs text-blue-200 font-medium">Hồ sơ cơ sở vật chất, loại phòng và phân cấp địa điểm</p>
              </div>
            </div>
            <button class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer" onclick="document.getElementById('room-form-modal').remove()">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <!-- Form Body -->
          <form onsubmit="RoomsManagementPage.handleRoomFormSubmit(event, '${room?.id || ''}')" class="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
            <!-- 1. Cấu trúc địa điểm phân cấp -->
            <div class="p-4 bg-blue-50/50 rounded-2xl border border-blue-200 space-y-3">
              <h4 class="font-extrabold text-blue-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid fa-map-location-dot text-blue-600"></i>
                <span>ĐỊA ĐIỂM THỰC HIỆN (PHÂN CẤP)</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">1. Cơ sở <span class="text-rose-500">*</span>:</label>
                  <select id="rf-campus" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500" required onchange="RoomsManagementPage.handleFormCampusChange(this.value)">
                    ${this.campuses.map(c => `
                      <option value="${c.id}" ${c.id === initialCampusId ? 'selected' : ''}>${c.name}</option>
                    `).join('')}
                  </select>
                </div>

                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">2. Khu vực / Tòa nhà <span class="text-rose-500">*</span>:</label>
                  <select id="rf-zone" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500" required>
                    ${zones.map(z => `
                      <option value="${z.id}" ${z.id === room?.zoneId ? 'selected' : ''}>${z.name}</option>
                    `).join('')}
                  </select>
                </div>
              </div>
            </div>

            <!-- 2. Thông tin chi tiết phòng -->
            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1">
                <label class="block font-bold text-slate-700">Mã phòng <span class="text-rose-500">*</span>:</label>
                <input type="text" id="rf-code" value="${room?.roomCode || `P-${Math.floor(100 + Math.random() * 900)}`}" placeholder="VD: P-A101" class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:ring-2 focus:ring-blue-500" required>
              </div>

              <div class="space-y-1">
                <label class="block font-bold text-slate-700">Tên phòng <span class="text-rose-500">*</span>:</label>
                <input type="text" id="rf-name" value="${room?.roomName || ''}" placeholder="VD: Phòng học Lý thuyết A101" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-extrabold text-slate-900 focus:ring-2 focus:ring-blue-500" required>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div class="space-y-1">
                <label class="block font-bold text-slate-700">Loại phòng <span class="text-rose-500">*</span>:</label>
                <select id="rf-type" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500" required>
                  <option value="Ban giám hiệu" ${room?.roomType === 'Ban giám hiệu' ? 'selected' : ''}>👑 Ban giám hiệu</option>
                  <option value="Lý thuyết" ${room?.roomType === 'Lý thuyết' ? 'selected' : ''}>📖 Lý thuyết</option>
                  <option value="Thực hành" ${room?.roomType === 'Thực hành' ? 'selected' : ''}>🔬 Thực hành</option>
                  <option value="Văn phòng khoa" ${room?.roomType === 'Văn phòng khoa' ? 'selected' : ''}>🏢 Văn phòng khoa</option>
                  <option value="Văn phòng đoàn" ${room?.roomType === 'Văn phòng đoàn' ? 'selected' : ''}>🚩 Văn phòng đoàn</option>
                  <option value="Thư viện" ${room?.roomType === 'Thư viện' ? 'selected' : ''}>📚 Thư viện</option>
                  <option value="Phòng y tế" ${room?.roomType === 'Phòng y tế' ? 'selected' : ''}>🏥 Phòng y tế</option>
                  <option value="Phòng in bài thi" ${room?.roomType === 'Phòng in bài thi' ? 'selected' : ''}>🖨️ Phòng in bài thi</option>
                  <option value="Phòng ghi danh" ${room?.roomType === 'Phòng ghi danh' ? 'selected' : ''}>📝 Phòng ghi danh</option>
                  <option value="Phòng tư vấn tuyển sinh" ${room?.roomType === 'Phòng tư vấn tuyển sinh' ? 'selected' : ''}>🎓 Phòng tư vấn tuyển sinh</option>
                  <option value="Phòng KTX" ${room?.roomType === 'Phòng KTX' ? 'selected' : ''}>🛏️ Phòng KTX</option>
                  <option value="Nhà vệ sinh" ${room?.roomType === 'Nhà vệ sinh' ? 'selected' : ''}>🚻 Nhà vệ sinh</option>
                  <option value="Phòng chức năng" ${room?.roomType === 'Phòng chức năng' ? 'selected' : ''}>⚙️ Phòng chức năng</option>
                  <option value="Phòng họp" ${room?.roomType === 'Phòng họp' ? 'selected' : ''}>🤝 Phòng họp</option>
                  <option value="Phòng hội thảo" ${room?.roomType === 'Phòng hội thảo' ? 'selected' : ''}>🎤 Phòng hội thảo</option>
                  <option value="Phòng kho" ${room?.roomType === 'Phòng kho' ? 'selected' : ''}>📦 Phòng kho</option>
                  <option value="Phòng máy" ${room?.roomType === 'Phòng máy' ? 'selected' : ''}>💻 Phòng máy</option>
                  <option value="Khác" ${room?.roomType === 'Khác' ? 'selected' : ''}>📌 Khác</option>
                </select>
              </div>

              <div class="space-y-1">
                <label class="block font-bold text-slate-700">Tầng:</label>
                <select id="rf-floor" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500">
                  ${(() => {
                    const floorPresets = ['Tầng Trệt', 'Tầng 1', 'Tầng 2', 'Tầng 3', 'Tầng 4', 'Tầng 5'];
                    const curFloor = (room?.floor || 'Tầng Trệt').trim();
                    const hasMatch = floorPresets.some(f => f.toLowerCase() === curFloor.toLowerCase());
                    const options = floorPresets.map(f => `<option value="${f}" ${f.toLowerCase() === curFloor.toLowerCase() ? 'selected' : ''}>${f}</option>`);
                    if (curFloor && !hasMatch) {
                      options.unshift(`<option value="${curFloor}" selected>${curFloor}</option>`);
                    }
                    return options.join('');
                  })()}
                </select>
              </div>

              <div class="space-y-1">
                <label class="block font-bold text-slate-700">Tình trạng:</label>
                <select id="rf-status" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500">
                  <option value="Đang sử dụng" ${room?.status === 'Đang sử dụng' ? 'selected' : ''}>Đang sử dụng</option>
                  <option value="Đang bảo trì" ${room?.status === 'Đang bảo trì' ? 'selected' : ''}>Đang bảo trì</option>
                  <option value="Tạm ngưng" ${room?.status === 'Tạm ngưng' ? 'selected' : ''}>Tạm ngưng</option>
                  <option value="Không sử dụng" ${room?.status === 'Không sử dụng' ? 'selected' : ''}>Không sử dụng</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="space-y-1">
                <label class="block font-bold text-slate-700">Người phụ trách:</label>
                <input type="text" id="rf-manager-name" value="${room?.managerName || ''}" placeholder="Họ tên QL" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500">
              </div>

              <div class="space-y-1">
                <label class="block font-bold text-slate-700">Số điện thoại:</label>
                <input type="tel" id="rf-manager-phone" value="${room?.managerPhone || ''}" placeholder="090..." class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500">
              </div>
            </div>

            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Vị trí cụ thể / Ghi chú vị trí:</label>
              <input type="text" id="rf-location-detail" value="${room?.locationDetail || ''}" placeholder="VD: Dãy hành lang phía Đông, cạnh cầu thang..." class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-blue-500">
            </div>

            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Ghi chú thêm:</label>
              <textarea id="rf-notes" rows="2" placeholder="Ghi chú về cơ sở vật chất, khóa phòng..." class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-blue-500">${room?.notes || ''}</textarea>
            </div>

            <div class="pt-3 border-t border-slate-200 flex justify-end gap-2">
              <button type="button" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer" onclick="document.getElementById('room-form-modal').remove()">
                Hủy bỏ
              </button>
              <button type="submit" class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-md cursor-pointer flex items-center gap-2">
                <i class="fa-solid fa-check"></i>
                <span>${isEdit ? 'LƯU THAY ĐỔI' : 'TẠO PHÒNG MỚI'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  handleFormCampusChange(campusId) {
    const zoneSelect = document.getElementById('rf-zone');
    if (!zoneSelect) return;

    const campus = this.campuses.find(c => c.id === campusId);
    const zones = campus?.zones || [];

    zoneSelect.innerHTML = zones.map(z => `<option value="${z.id}">${z.name}</option>`).join('');
  },

  async handleRoomFormSubmit(e, roomId) {
    e.preventDefault();

    const campusId = document.getElementById('rf-campus').value;
    const campus = this.campuses.find(c => c.id === campusId);
    const zoneId = document.getElementById('rf-zone').value;
    const zone = (campus?.zones || []).find(z => z.id === zoneId);

    const roomData = {
      roomCode: document.getElementById('rf-code').value.trim(),
      roomName: document.getElementById('rf-name').value.trim(),
      campusId: campusId,
      campusName: campus?.name || 'Cơ sở chính',
      zoneId: zoneId,
      zoneName: zone?.name || 'Tòa A',
      roomType: document.getElementById('rf-type').value,
      floor: document.getElementById('rf-floor').value.trim(),
      status: document.getElementById('rf-status').value,
      capacity: Number(document.getElementById('rf-capacity')?.value) || 0,
      area: Number(document.getElementById('rf-area')?.value) || 0,
      managerName: document.getElementById('rf-manager-name').value.trim(),
      managerPhone: document.getElementById('rf-manager-phone').value.trim(),
      locationDetail: document.getElementById('rf-location-detail').value.trim(),
      notes: document.getElementById('rf-notes').value.trim()
    };

    if (!roomData.roomCode || !roomData.roomName) {
      Utils.showToast('Vui lòng nhập đầy đủ Mã phòng và Tên phòng.', 'warning');
      return;
    }

    const submitBtn = e.target?.querySelector('button[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin mr-1"></i> Đang lưu...';
    }

    try {
      if (roomId) {
        await ApiService.updateRoom(roomId, roomData);
        const existing = this.rooms.find(r => r.id === roomId);
        if (existing) {
          Object.assign(existing, roomData, { updatedAt: new Date().toISOString() });
        }
        Utils.showToast(`Đã cập nhật thông tin phòng ${roomData.roomName}!`, 'success');
        const modal = document.getElementById('room-form-modal');
        if (modal) modal.remove();
        this.renderView();
      } else {
        const res = await ApiService.createRoom(roomData);
        Utils.showToast(`Đã tạo mới phòng ${roomData.roomName}!`, 'success');
        const modal = document.getElementById('room-form-modal');
        if (modal) modal.remove();
        if (res && res.data) {
          this.rooms.unshift(res.data);
          this.renderView();
        } else {
          await this.loadData();
        }
      }
    } catch (err) {
      Utils.showToast('Lỗi: ' + err.message, 'error');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  },

  async handleDeleteRoom(roomId, roomName) {
    if (!confirm(`Bạn có chắc chắn muốn XÓA PHÒNG "${roomName}"?\nToàn bộ danh mục thiết bị và máy tính PC thuộc phòng này sẽ bị xóa khỏi hệ thống.`)) {
      return;
    }

    try {
      await ApiService.deleteRoom(roomId, true);
      Utils.showToast(`Đã xóa phòng ${roomName} thành công.`, 'success');
      await this.loadData();
    } catch (err) {
      Utils.showToast('Lỗi xóa phòng: ' + err.message, 'error');
    }
  },

  // ========================================================
  // MODAL 6: THÊM / CHỈNH SỬA CẤU HÌNH MÁY PC (EDIT FORM)
  // ========================================================
  openCreatePCModal(roomId) {
    const room = this.rooms.find(r => r.id === roomId);
    this.renderPCEditModal(null, room);
  },

  openPCEditModal(pcId) {
    this.activePCId = pcId;
    const pc = this.pcs.find(p => p.id === pcId);
    if (!pc) return;
    const room = this.rooms.find(r => r.id === pc.roomId);
    this.renderPCEditModal(pc, room);
  },

  renderPCEditModal(pc = null, room = null) {
    const isEdit = Boolean(pc);
    const container = document.getElementById('rooms-modal-container');
    if (!container) return;

    const targetRoomId = pc?.roomId || room?.id || '';

    const hw = pc?.hardware || {};
    const os = pc?.os || {};
    const office = pc?.office || {};
    const softwares = pc?.softwares || [];
    const schedule = pc?.maintenanceSchedule || { intervalMonths: 6, lastDate: new Date().toISOString().split('T')[0] };

    const nextDate = schedule.nextDate || ApiService.calculateNextMaintenanceDate(schedule.lastDate, schedule.intervalMonths || 6);

    container.innerHTML = `
      <div id="pc-edit-modal" class="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fade-in">
        <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col">
          <!-- Header -->
          <div class="p-6 bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 text-white flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-2xl bg-blue-600 text-white font-black text-2xl flex items-center justify-center shadow-lg">
                <i class="fa-solid fa-desktop"></i>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h2 class="text-xl sm:text-2xl font-black">${isEdit ? 'CHỈNH SỬA CẤU HÌNH MÁY PC' : 'THÊM MỚI MÁY BỘ PC'}</h2>
                  ${isEdit ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-500/30 text-blue-200 border border-blue-400/30">${pc.pcCode}</span>` : ''}
                </div>
                <p class="text-xs text-blue-200 mt-1 font-medium">
                  Cung cấp thông tin cấu hình phần cứng, bản quyền Windows & Office cho Văn phòng khoa & Phòng chức năng
                </p>
              </div>
            </div>
            <button class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer" onclick="document.getElementById('pc-edit-modal').remove()">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <!-- Form Body -->
          <form onsubmit="RoomsManagementPage.handlePCFormSubmit(event, '${pc?.id || ''}')" class="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
            <!-- 1. THÔNG TIN CƠ BẢN -->
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid fa-circle-info text-blue-600"></i>
                <span>1. THÔNG TIN CƠ BẢN</span>
              </h4>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Mã máy <span class="text-rose-500">*</span>:</label>
                  <input type="text" id="pcf-code" value="${pc?.pcCode || `PC-${Math.floor(100 + Math.random() * 900)}`}" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:ring-2 focus:ring-blue-500" required>
                </div>

                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Tên máy <span class="text-rose-500">*</span>:</label>
                  <input type="text" id="pcf-name" value="${pc?.pcName || 'Máy PC 01'}" placeholder="VD: PC Kế toán 01" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-extrabold text-slate-900 focus:ring-2 focus:ring-blue-500" required>
                </div>

                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Người sử dụng:</label>
                  <input type="text" id="pcf-username" value="${pc?.userName || ''}" placeholder="Họ tên CB/GV" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500">
                </div>

                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Tình trạng:</label>
                  <select id="pcf-status" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500">
                    <option value="Đang sử dụng" ${pc?.status === 'Đang sử dụng' ? 'selected' : ''}>Đang sử dụng</option>
                    <option value="Đang bảo trì" ${pc?.status === 'Đang bảo trì' ? 'selected' : ''}>Đang bảo trì</option>
                    <option value="Hỏng" ${pc?.status === 'Hỏng' ? 'selected' : ''}>Hỏng</option>
                    <option value="Dự phòng" ${pc?.status === 'Dự phòng' ? 'selected' : ''}>Dự phòng</option>
                    <option value="Thanh lý" ${pc?.status === 'Thanh lý' ? 'selected' : ''}>Thanh lý</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Phòng:</label>
                  <select id="pcf-room" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500">
                    ${this.rooms.map(r => `
                      <option value="${r.id}" ${r.id === targetRoomId ? 'selected' : ''}>${r.roomName} (${r.roomCode})</option>
                    `).join('')}
                  </select>
                </div>

                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Vị trí bàn / Góc làm việc:</label>
                  <input type="text" id="pcf-position" value="${pc?.positionDetail || ''}" placeholder="VD: Bàn 03, Dãy 2" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-blue-500">
                </div>

                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Ngày bàn giao:</label>
                  <input type="date" id="pcf-handover" value="${pc?.handoverDate || new Date().toISOString().split('T')[0]}" class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500">
                </div>
              </div>
            </div>

            <!-- 2. CẤU HÌNH PHẦN CỨNG -->
            <div class="p-4 bg-indigo-50/40 rounded-2xl border border-indigo-200 space-y-3">
              <h4 class="font-extrabold text-indigo-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid fa-microchip text-indigo-600"></i>
                <span>2. CẤU HÌNH PHẦN CỨNG (HARDWARE)</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Số Serial Mainboard:</label>
                  <input type="text" id="pcf-hw-mb-serial" value="${hw.mainboardSerial || ''}" placeholder="SN Mainboard..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px] text-slate-900">
                </div>
                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Hãng sản xuất Mainboard:</label>
                  <input type="text" id="pcf-hw-mb-brand" value="${hw.mainboardBrand || 'ASUS'}" placeholder="ASUS, Gigabyte, MSI..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold text-slate-900">
                </div>
                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Mã Model Mainboard:</label>
                  <input type="text" id="pcf-hw-mb-model" value="${hw.mainboardModel || 'H510M-K'}" placeholder="B560, H610, H510..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold text-slate-900">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="grid grid-cols-2 gap-2">
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">CPU:</label>
                    <input type="text" id="pcf-hw-cpu" value="${hw.cpu || 'Intel Core i5-10400'}" placeholder="Intel Core i5..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                  </div>
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Serial CPU:</label>
                    <input type="text" id="pcf-hw-cpu-serial" value="${hw.cpuSerial || ''}" placeholder="Serial CPU..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]">
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">RAM:</label>
                    <input type="text" id="pcf-hw-ram" value="${hw.ram || '16GB DDR4 3200MHz'}" placeholder="16GB DDR4..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                  </div>
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Serial RAM:</label>
                    <input type="text" id="pcf-hw-ram-serial" value="${hw.ramSerial || ''}" placeholder="Serial RAM..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]">
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="grid grid-cols-2 gap-2">
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Ổ Cứng:</label>
                    <input type="text" id="pcf-hw-storage" value="${hw.storage || 'SSD NVMe 512GB Kingston'}" placeholder="SSD 512GB..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                  </div>
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Serial Ổ cứng:</label>
                    <input type="text" id="pcf-hw-storage-serial" value="${hw.storageSerial || ''}" placeholder="Serial SSD..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]">
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Card Màn hình (VGA):</label>
                    <input type="text" id="pcf-hw-vga" value="${hw.vga || 'Intel UHD Graphics 630'}" placeholder="GTX 1650, Onboard..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                  </div>
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Serial VGA:</label>
                    <input type="text" id="pcf-hw-vga-serial" value="${hw.vgaSerial || ''}" placeholder="Serial VGA..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]">
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="grid grid-cols-2 gap-2">
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Màn hình:</label>
                    <input type="text" id="pcf-hw-screen" value="${hw.screen || 'Dell 24 inch P2419H'}" placeholder="Dell 24 inch..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                  </div>
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Serial Màn hình:</label>
                    <input type="text" id="pcf-hw-screen-serial" value="${hw.screenSerial || ''}" placeholder="Serial màn hình..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]">
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Bộ nguồn (PSU):</label>
                    <input type="text" id="pcf-hw-psu" value="${hw.psu || 'Corsair CV550 550W'}" placeholder="550W..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                  </div>
                  <div class="space-y-1">
                    <label class="block font-bold text-slate-700">Serial PSU:</label>
                    <input type="text" id="pcf-hw-psu-serial" value="${hw.psuSerial || ''}" placeholder="Serial nguồn..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]">
                  </div>
                </div>
              </div>
            </div>

            <!-- 3. HỆ ĐIỀU HÀNH WINDOWS & MICROSOFT OFFICE -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- Windows -->
              <div class="p-4 bg-blue-50/40 rounded-2xl border border-blue-200 space-y-2.5">
                <h4 class="font-extrabold text-blue-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <i class="fa-brands fa-windows text-blue-600"></i>
                  <span>3. HỆ ĐIỀU HÀNH WINDOWS</span>
                </h4>

                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block font-bold text-slate-700">Hệ điều hành:</label>
                    <select id="pcf-os-name" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                      <option value="Windows 11" ${os.name === 'Windows 11' ? 'selected' : ''}>Windows 11</option>
                      <option value="Windows 10" ${os.name === 'Windows 10' ? 'selected' : ''}>Windows 10</option>
                      <option value="Windows 7" ${os.name === 'Windows 7' ? 'selected' : ''}>Windows 7</option>
                      <option value="Linux" ${os.name === 'Linux' ? 'selected' : ''}>Linux</option>
                      <option value="Khác" ${os.name === 'Khác' ? 'selected' : ''}>Khác</option>
                    </select>
                  </div>

                  <div>
                    <label class="block font-bold text-slate-700">Thời hạn bản quyền:</label>
                    <input type="text" id="pcf-os-duration" value="${os.duration || 'Vĩnh viễn'}" placeholder="Vĩnh viễn, 1 năm, 3 năm..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold">
                  </div>
                </div>

                <div class="flex items-center gap-2 pt-1">
                  <label class="flex items-center gap-2 cursor-pointer font-bold text-slate-800">
                    <input type="checkbox" id="pcf-os-licensed" class="w-4 h-4 text-blue-600 rounded" ${os.isLicensed ? 'checked' : ''}>
                    <span>☑ Có bản quyền</span>
                  </label>
                </div>

                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Mã bản quyền (License Key):</label>
                  <input type="text" id="pcf-os-key" value="${os.licenseKey || ''}" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]">
                </div>
              </div>

              <!-- Microsoft Office -->
              <div class="p-4 bg-amber-50/40 rounded-2xl border border-amber-200 space-y-2.5">
                <h4 class="font-extrabold text-amber-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <i class="fa-solid fa-file-word text-amber-600"></i>
                  <span>4. MICROSOFT OFFICE</span>
                </h4>

                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block font-bold text-slate-700">Phiên bản Office:</label>
                    <select id="pcf-office-ver" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                      <option value="Office 365 (O365)" ${office.version === 'Office 365 (O365)' ? 'selected' : ''}>Office 365 (O365)</option>
                      <option value="Office 2021" ${office.version === 'Office 2021' ? 'selected' : ''}>Office 2021</option>
                      <option value="Office 2019" ${office.version === 'Office 2019' ? 'selected' : ''}>Office 2019</option>
                      <option value="Office 2016" ${office.version === 'Office 2016' ? 'selected' : ''}>Office 2016</option>
                      <option value="Khác" ${office.version === 'Khác' ? 'selected' : ''}>Khác</option>
                    </select>
                  </div>

                  <div>
                    <label class="block font-bold text-slate-700">Thời hạn bản quyền:</label>
                    <input type="text" id="pcf-office-duration" value="${office.duration || 'Vĩnh viễn'}" placeholder="Vĩnh viễn, Theo năm..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold">
                  </div>
                </div>

                <div class="flex items-center gap-2 pt-1">
                  <label class="flex items-center gap-2 cursor-pointer font-bold text-slate-800">
                    <input type="checkbox" id="pcf-office-licensed" class="w-4 h-4 text-amber-600 rounded" ${office.isLicensed ? 'checked' : ''}>
                    <span>☑ Có bản quyền</span>
                  </label>
                </div>
              </div>
            </div>

            <!-- 4. CÁC PHẦN MỀM KHÁC -->
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <i class="fa-solid fa-cubes text-blue-600"></i>
                  <span>5. CÁC PHẦN MỀM ĐÃ CÀI ĐẶT</span>
                </h4>
                <button type="button" class="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 font-bold rounded-lg cursor-pointer" onclick="RoomsManagementPage.addSoftwareRow()">
                  ⊕ Thêm phần mềm
                </button>
              </div>

              <div class="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <table class="w-full text-left text-xs border-collapse">
                  <thead class="bg-slate-100 text-[10px] uppercase font-bold text-slate-500">
                    <tr>
                      <th class="p-2">Tên phần mềm</th>
                      <th class="p-2 w-28">Phiên bản</th>
                      <th class="p-2 w-32">Bản quyền & Thời hạn</th>
                      <th class="p-2 w-28">Ngày cài đặt</th>
                      <th class="p-2 w-28">Hạn sử dụng</th>
                      <th class="p-2 w-8"></th>
                    </tr>
                  </thead>
                  <tbody id="pcf-softwares-tbody" class="divide-y divide-slate-100 font-medium">
                    ${softwares.length === 0 ? `
                      <tr class="sw-empty-row"><td colspan="6" class="p-3 text-center text-slate-400">Chưa có phần mềm nào được ghi nhận. Bấm <b>⊕ Thêm phần mềm</b> để bổ sung.</td></tr>
                    ` : softwares.map(sw => `
                      <tr>
                        <td class="p-1.5"><input type="text" class="sw-name w-full p-1 bg-slate-50 border border-slate-200 rounded font-bold" value="${sw.name || ''}" placeholder="VD: Adobe Photoshop"></td>
                        <td class="p-1.5"><input type="text" class="sw-ver w-full p-1 bg-slate-50 border border-slate-200 rounded" value="${sw.version || ''}" placeholder="2024"></td>
                        <td class="p-1.5">
                          <select class="sw-lic w-full p-1 bg-slate-50 border border-slate-200 rounded font-bold">
                            <option value="Bản quyền" ${sw.license === 'Bản quyền' ? 'selected' : ''}>Bản quyền (Vĩnh viễn)</option>
                            <option value="Bản quyền 1 năm" ${sw.license === 'Bản quyền 1 năm' ? 'selected' : ''}>Bản quyền (1 năm)</option>
                            <option value="Miễn phí" ${sw.license === 'Miễn phí' ? 'selected' : ''}>Miễn phí (Free)</option>
                            <option value="Không bản quyền" ${sw.license === 'Không bản quyền' ? 'selected' : ''}>Không có bản quyền</option>
                            <option value="Dùng thử" ${sw.license === 'Dùng thử' ? 'selected' : ''}>Dùng thử (Trial)</option>
                          </select>
                        </td>
                        <td class="p-1.5"><input type="date" class="sw-install w-full p-1 bg-slate-50 border border-slate-200 rounded" value="${sw.installDate || ''}"></td>
                        <td class="p-1.5"><input type="date" class="sw-expire w-full p-1 bg-slate-50 border border-slate-200 rounded" value="${sw.expireDate || ''}"></td>
                        <td class="p-1.5 text-center"><button type="button" class="text-slate-300 hover:text-rose-600" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 5. LỊCH BẢO TRÌ VỆ SINH ĐỊNH KỲ -->
            <div class="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-200 space-y-3">
              <h4 class="font-extrabold text-emerald-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid fa-calendar-check text-emerald-600"></i>
                <span>6. LỊCH BẢO TRÌ VỆ SINH ĐỊNH KỲ</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Chu kỳ vệ sinh:</label>
                  <select id="pcf-sched-interval" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900" onchange="RoomsManagementPage.calcPCNextMaintenance()">
                    <option value="3" ${schedule.intervalMonths === 3 ? 'selected' : ''}>3 tháng / lần</option>
                    <option value="6" ${schedule.intervalMonths === 6 ? 'selected' : ''}>6 tháng / lần (Mặc định)</option>
                    <option value="12" ${schedule.intervalMonths === 12 ? 'selected' : ''}>12 tháng / lần</option>
                  </select>
                </div>

                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Ngày vệ sinh gần nhất:</label>
                  <input type="date" id="pcf-sched-last" value="${schedule.lastDate || new Date().toISOString().split('T')[0]}" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900" onchange="RoomsManagementPage.calcPCNextMaintenance()">
                </div>

                <div class="space-y-1">
                  <label class="block font-bold text-slate-700">Ngày bảo trì tiếp theo (Tự tính):</label>
                  <input type="date" id="pcf-sched-next" value="${nextDate}" class="w-full p-2 bg-emerald-50 border border-emerald-300 rounded-xl font-black text-emerald-800" readonly>
                </div>
              </div>
            </div>

            <!-- Submit Buttons -->
            <div class="pt-3 border-t border-slate-200 flex items-center justify-between">
              <div>
                ${isEdit ? `
                  <button type="button" class="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl cursor-pointer" onclick="RoomsManagementPage.handleDeletePC('${pc.id}', '${pc.pcName || pc.pcCode}')">
                    <i class="fa-solid fa-trash-can mr-1"></i> Xóa máy PC này
                  </button>
                ` : ''}
              </div>

              <div class="flex items-center gap-2">
                <button type="button" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer" onclick="document.getElementById('pc-edit-modal').remove()">
                  Hủy bỏ
                </button>
                <button type="submit" class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-md cursor-pointer flex items-center gap-2">
                  <i class="fa-solid fa-floppy-disk"></i>
                  <span>${isEdit ? 'LƯU CẤU HÌNH MÁY PC' : 'TẠO MÁY PC MỚI'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  calcPCNextMaintenance() {
    const lastDate = document.getElementById('pcf-sched-last')?.value;
    const interval = document.getElementById('pcf-sched-interval')?.value || 6;
    const nextInput = document.getElementById('pcf-sched-next');
    if (nextInput && lastDate) {
      nextInput.value = ApiService.calculateNextMaintenanceDate(lastDate, interval);
    }
  },

  addSoftwareRow() {
    const tbody = document.getElementById('pcf-softwares-tbody');
    if (!tbody) return;

    const emptyRow = tbody.querySelector('.sw-empty-row');
    if (emptyRow) emptyRow.remove();

    const today = new Date().toISOString().split('T')[0];
    const tr = document.createElement('tr');
    tr.className = 'animate-fade-in';
    tr.innerHTML = `
      <td class="p-1.5"><input type="text" class="sw-name w-full p-1 bg-white border border-blue-400 rounded font-bold" placeholder="Tên phần mềm..."></td>
      <td class="p-1.5"><input type="text" class="sw-ver w-full p-1 bg-slate-50 border border-slate-200 rounded" placeholder="Phiên bản"></td>
      <td class="p-1.5">
        <select class="sw-lic w-full p-1 bg-slate-50 border border-slate-200 rounded font-bold">
          <option value="Bản quyền" selected>Bản quyền (Vĩnh viễn)</option>
          <option value="Bản quyền 1 năm">Bản quyền (1 năm)</option>
          <option value="Miễn phí">Miễn phí (Free)</option>
          <option value="Không bản quyền">Không có bản quyền</option>
          <option value="Dùng thử">Dùng thử (Trial)</option>
        </select>
      </td>
      <td class="p-1.5"><input type="date" class="sw-install w-full p-1 bg-slate-50 border border-slate-200 rounded" value="${today}"></td>
      <td class="p-1.5"><input type="date" class="sw-expire w-full p-1 bg-slate-50 border border-slate-200 rounded"></td>
      <td class="p-1.5 text-center"><button type="button" class="text-slate-300 hover:text-rose-600" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button></td>
    `;
    tbody.appendChild(tr);
  },

  async handlePCFormSubmit(e, pcId) {
    e.preventDefault();

    const roomId = document.getElementById('pcf-room')?.value;
    const room = this.rooms.find(r => r.id === roomId);

    // Thu thập danh sách phần mềm
    const swRows = document.querySelectorAll('#pcf-softwares-tbody tr:not(.sw-empty-row)');
    const softwares = [];
    swRows.forEach(r => {
      const name = r.querySelector('.sw-name')?.value.trim();
      if (name) {
        softwares.push({
          name: name,
          version: r.querySelector('.sw-ver')?.value.trim() || '',
          license: r.querySelector('.sw-lic')?.value || 'Bản quyền',
          installDate: r.querySelector('.sw-install')?.value || '',
          expireDate: r.querySelector('.sw-expire')?.value || ''
        });
      }
    });

    const pcData = {
      pcCode: document.getElementById('pcf-code').value.trim(),
      pcName: document.getElementById('pcf-name').value.trim(),
      userName: document.getElementById('pcf-username').value.trim(),
      status: document.getElementById('pcf-status').value,
      roomId: roomId,
      roomName: room?.roomName || '',
      campusId: room?.campusId || '',
      zoneId: room?.zoneId || '',
      positionDetail: document.getElementById('pcf-position').value.trim(),
      handoverDate: document.getElementById('pcf-handover').value,

      hardware: {
        mainboardSerial: document.getElementById('pcf-hw-mb-serial').value.trim(),
        mainboardBrand: document.getElementById('pcf-hw-mb-brand').value.trim(),
        mainboardModel: document.getElementById('pcf-hw-mb-model').value.trim(),
        cpu: document.getElementById('pcf-hw-cpu').value.trim(),
        cpuSerial: document.getElementById('pcf-hw-cpu-serial').value.trim(),
        ram: document.getElementById('pcf-hw-ram').value.trim(),
        ramSerial: document.getElementById('pcf-hw-ram-serial').value.trim(),
        storage: document.getElementById('pcf-hw-storage').value.trim(),
        storageSerial: document.getElementById('pcf-hw-storage-serial').value.trim(),
        vga: document.getElementById('pcf-hw-vga').value.trim(),
        vgaSerial: document.getElementById('pcf-hw-vga-serial').value.trim(),
        screen: document.getElementById('pcf-hw-screen').value.trim(),
        screenSerial: document.getElementById('pcf-hw-screen-serial').value.trim(),
        psu: document.getElementById('pcf-hw-psu').value.trim(),
        psuSerial: document.getElementById('pcf-hw-psu-serial').value.trim()
      },

      os: {
        name: document.getElementById('pcf-os-name').value,
        duration: document.getElementById('pcf-os-duration').value.trim(),
        isLicensed: document.getElementById('pcf-os-licensed').checked,
        licenseKey: document.getElementById('pcf-os-key').value.trim()
      },

      office: {
        version: document.getElementById('pcf-office-ver').value,
        duration: document.getElementById('pcf-office-duration').value.trim(),
        isLicensed: document.getElementById('pcf-office-licensed').checked
      },

      softwares: softwares,

      maintenanceSchedule: {
        intervalMonths: Number(document.getElementById('pcf-sched-interval').value) || 6,
        lastDate: document.getElementById('pcf-sched-last').value,
        nextDate: document.getElementById('pcf-sched-next').value
      }
    };

    if (!pcData.pcCode || !pcData.pcName) {
      Utils.showToast('Vui lòng nhập đầy đủ Mã máy và Tên máy PC.', 'warning');
      return;
    }

    try {
      if (pcId) {
        await ApiService.updatePC(pcId, pcData);
        Utils.showToast(`Đã cập nhật cấu hình máy PC ${pcData.pcName}!`, 'success');
      } else {
        await ApiService.createPC(pcData);
        Utils.showToast(`Đã tạo mới máy PC ${pcData.pcName}!`, 'success');
      }

      const modal = document.getElementById('pc-edit-modal');
      if (modal) modal.remove();
      await this.loadData();

      // Nếu đang mở từ View PC thì mở lại View PC mới
      if (pcId) {
        this.openPCViewModal(pcId);
      } else if (this.activeRoomId) {
        this.openRoomDetailsModal(this.activeRoomId, 'pcs');
      }
    } catch (err) {
      Utils.showToast('Lỗi: ' + err.message, 'error');
    }
  },

  async handleDeletePC(pcId, pcName) {
    if (!confirm(`Bạn có chắc chắn muốn XÓA MÁY PC "${pcName}"?\nLý lịch phần cứng và lịch sử bảo trì sẽ bị xóa vĩnh viễn.`)) {
      return;
    }

    try {
      await ApiService.deletePC(pcId);
      Utils.showToast(`Đã xóa máy PC ${pcName}.`, 'success');
      
      const modalEdit = document.getElementById('pc-edit-modal');
      if (modalEdit) modalEdit.remove();
      const modalView = document.getElementById('pc-view-modal');
      if (modalView) modalView.remove();

      await this.loadData();
      if (this.activeRoomId) {
        this.openRoomDetailsModal(this.activeRoomId, 'pcs');
      }
    } catch (err) {
      Utils.showToast('Lỗi xóa máy PC: ' + err.message, 'error');
    }
  },

  // Modal ghi nhận bảo trì mới cho PC
  openAddMaintenanceModal(pcId) {
    const pc = this.pcs.find(p => p.id === pcId);
    if (!pc) return;

    const today = new Date().toISOString().split('T')[0];
    const container = document.getElementById('rooms-modal-container');
    if (!container) return;

    const maintModal = document.createElement('div');
    maintModal.id = 'pc-maint-form-modal';
    maintModal.className = 'fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fade-in';
    maintModal.innerHTML = `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col">
        <div class="p-5 bg-gradient-to-r from-emerald-700 to-teal-800 text-white flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-white/20 text-white flex items-center justify-center text-base font-black">
              <i class="fa-solid fa-screwdriver-wrench"></i>
            </div>
            <div>
              <h3 class="text-sm font-black">GHI NHẬN BẢO TRÌ PC</h3>
              <p class="text-[11px] text-emerald-100 font-medium">Máy PC: ${pc.pcName} (${pc.pcCode})</p>
            </div>
          </div>
          <button class="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer" onclick="document.getElementById('pc-maint-form-modal').remove()">
            <i class="fa-solid fa-xmark text-xs"></i>
          </button>
        </div>

        <form onsubmit="RoomsManagementPage.handleMaintenanceSubmit(event, '${pc.id}')" class="p-5 space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Ngày bảo trì <span class="text-rose-500">*</span>:</label>
              <input type="date" id="mf-date" value="${today}" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900" required>
            </div>

            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Loại bảo trì:</label>
              <select id="mf-type" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
                <option value="Vệ sinh máy định kỳ">Vệ sinh máy định kỳ</option>
                <option value="Cài lại hệ điều hành / Software">Cài lại hệ điều hành / Software</option>
                <option value="Nâng cấp phần cứng (RAM, SSD...)">Nâng cấp phần cứng (RAM, SSD...)</option>
                <option value="Sửa chữa thay thế linh kiện hỏng">Sửa chữa thay thế linh kiện hỏng</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
          </div>

          <div class="space-y-1">
            <label class="block font-bold text-slate-700">Nội dung thực hiện chi tiết <span class="text-rose-500">*</span>:</label>
            <textarea id="mf-content" rows="2" placeholder="VD: Thổi bụi case, tra keo tản nhiệt CPU, kiểm tra sức khỏe SSD..." class="w-full p-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-900" required></textarea>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Người thực hiện (KTV):</label>
              <input type="text" id="mf-performer" value="${AuthService.getCurrentUser()?.displayName || 'Kỹ thuật viên'}" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900">
            </div>

            <div class="space-y-1">
              <label class="block font-bold text-slate-700">Tình trạng sau bảo trì:</label>
              <select id="mf-status-after" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-emerald-700">
                <option value="Tốt" selected>Tốt - Hoạt động bình thường</option>
                <option value="Khá">Khá</option>
                <option value="Cần theo dõi">Cần theo dõi thêm</option>
                <option value="Chờ thay linh kiện">Chờ thay linh kiện</option>
              </select>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button type="button" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer" onclick="document.getElementById('pc-maint-form-modal').remove()">
              Hủy
            </button>
            <button type="submit" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-md cursor-pointer flex items-center gap-2">
              <i class="fa-solid fa-check"></i>
              <span>LƯU LỊCH SỬ BẢO TRÌ</span>
            </button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(maintModal);
  },

  async handleMaintenanceSubmit(e, pcId) {
    e.preventDefault();

    const logData = {
      date: document.getElementById('mf-date').value,
      type: document.getElementById('mf-type').value,
      content: document.getElementById('mf-content').value.trim(),
      performer: document.getElementById('mf-performer').value.trim(),
      statusAfter: document.getElementById('mf-status-after').value
    };

    try {
      await ApiService.addPCMaintenanceLog(pcId, logData);
      Utils.showToast('Đã ghi nhận bảo trì máy PC thành công!', 'success');
      const modal = document.getElementById('pc-maint-form-modal');
      if (modal) modal.remove();

      await this.loadData();
      this.openPCViewModal(pcId);
    } catch (err) {
      Utils.showToast('Lỗi ghi nhận bảo trì: ' + err.message, 'error');
    }
  },

  // ========================================================
  // MODAL 7: QUẢN LÝ CƠ SỞ & KHU VỰC / TÒA NHÀ (Mục 1)
  // ========================================================
  openCampusModal() {
    const container = document.getElementById('rooms-modal-container');
    if (!container) return;

    container.innerHTML = `
      <div id="campus-mgmt-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
        <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          <div class="p-5 bg-slate-900 text-white flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center text-base font-black">
                <i class="fa-solid fa-cubes-stacked"></i>
              </div>
              <div>
                <h3 class="text-sm font-black">QUẢN LÝ CƠ SỞ & KHU VỰC / TÒA NHÀ</h3>
                <p class="text-[11px] text-slate-400 font-medium">Cấu hình danh mục phân cấp địa điểm toàn trường</p>
              </div>
            </div>
            <button class="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer" onclick="document.getElementById('campus-mgmt-modal').remove()">
              <i class="fa-solid fa-xmark text-xs"></i>
            </button>
          </div>

          <div class="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
            <div class="flex items-center justify-between">
              <span class="font-extrabold text-slate-800 uppercase tracking-wider">Danh sách các cơ sở (${this.campuses.length})</span>
              <button type="button" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl cursor-pointer" onclick="RoomsManagementPage.promptAddCampus()">
                + Thêm cơ sở mới
              </button>
            </div>

            <div class="space-y-3">
              ${this.campuses.map(c => `
                <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <i class="fa-solid fa-school text-blue-600 text-base"></i>
                      <h4 class="font-black text-slate-900 text-sm">${c.name}</h4>
                    </div>
                    <div class="flex items-center gap-1">
                      <button type="button" class="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold" onclick="RoomsManagementPage.promptAddZone('${c.id}')">
                        + Thêm tòa nhà
                      </button>
                      <button type="button" class="p-1 text-slate-400 hover:text-rose-600 cursor-pointer" onclick="RoomsManagementPage.handleDeleteCampus('${c.id}', '${c.name}')">
                        <i class="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </div>

                  <!-- Danh sách tòa nhà thuộc cơ sở này -->
                  <div class="pl-4 border-l-2 border-indigo-200 space-y-1.5">
                    <span class="text-[10px] font-bold text-slate-400 uppercase">Khu vực / Tòa nhà:</span>
                    <div class="flex flex-wrap gap-1.5">
                      ${(c.zones || []).length === 0 ? `
                        <span class="text-slate-400 italic text-[11px]">Chưa có tòa nhà nào.</span>
                      ` : (c.zones || []).map(z => `
                        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800 font-bold text-xs shadow-2xs">
                          <span>${z.name}</span>
                          <button type="button" class="text-slate-300 hover:text-rose-600 ml-1" onclick="RoomsManagementPage.handleDeleteZone('${c.id}', '${z.id}', '${z.name}')">
                            <i class="fa-solid fa-xmark text-[10px]"></i>
                          </button>
                        </span>
                      `).join('')}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
            <button type="button" class="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl cursor-pointer" onclick="document.getElementById('campus-mgmt-modal').remove()">
              Xong
            </button>
          </div>
        </div>
      </div>
    `;
  },

  async promptAddCampus() {
    const name = prompt('Nhập tên cơ sở mới (VD: Cơ sở 2, Cơ sở 3...):');
    if (!name || !name.trim()) return;

    const newCampus = {
      id: 'campus_' + Date.now(),
      name: name.trim(),
      zones: [
        { id: 'zone_' + Date.now() + '_1', name: 'Tòa A', rooms: [] }
      ]
    };

    const updated = [...this.campuses, newCampus];
    try {
      await ApiService.saveCampuses(updated);
      this.campuses = updated;
      Utils.showToast(`Đã thêm cơ sở "${name.trim()}"!`, 'success');
      this.openCampusModal();
      this.renderView();
    } catch (err) {
      Utils.showToast('Lỗi thêm cơ sở: ' + err.message, 'error');
    }
  },

  async promptAddZone(campusId) {
    const name = prompt('Nhập tên khu vực / tòa nhà mới (VD: Tòa B, Khu thực hành...):');
    if (!name || !name.trim()) return;

    const campus = this.campuses.find(c => c.id === campusId);
    if (!campus) return;

    const newZone = {
      id: 'zone_' + Date.now(),
      name: name.trim(),
      rooms: []
    };

    campus.zones = campus.zones || [];
    campus.zones.push(newZone);

    try {
      await ApiService.saveCampuses(this.campuses);
      Utils.showToast(`Đã thêm tòa nhà "${name.trim()}" vào ${campus.name}!`, 'success');
      this.openCampusModal();
      this.renderView();
    } catch (err) {
      Utils.showToast('Lỗi thêm tòa nhà: ' + err.message, 'error');
    }
  },

  async handleDeleteCampus(campusId, campusName) {
    if (this.campuses.length <= 1) {
      Utils.showToast('Không thể xóa cơ sở duy nhất còn lại.', 'warning');
      return;
    }
    if (!confirm(`Bạn có chắc chắn muốn XÓA CƠ SỞ "${campusName}"?\nTất cả tòa nhà thuộc cơ sở này sẽ bị xóa khỏi danh mục.`)) return;

    this.campuses = this.campuses.filter(c => c.id !== campusId);
    try {
      await ApiService.saveCampuses(this.campuses);
      Utils.showToast(`Đã xóa cơ sở ${campusName}.`, 'success');
      this.openCampusModal();
      this.renderView();
    } catch (err) {
      Utils.showToast('Lỗi xóa cơ sở: ' + err.message, 'error');
    }
  },

  async handleDeleteZone(campusId, zoneId, zoneName) {
    if (!confirm(`Xóa tòa nhà "${zoneName}"?`)) return;

    const campus = this.campuses.find(c => c.id === campusId);
    if (!campus) return;

    campus.zones = (campus.zones || []).filter(z => z.id !== zoneId);
    try {
      await ApiService.saveCampuses(this.campuses);
      Utils.showToast(`Đã xóa tòa nhà ${zoneName}.`, 'success');
      this.openCampusModal();
      this.renderView();
    } catch (err) {
      Utils.showToast('Lỗi xóa tòa nhà: ' + err.message, 'error');
    }
  },

  // ========================================================
  // XUẤT BÁO CÁO EXCEL (BỔ SUNG MÁY LẠNH)
  // ========================================================
  exportExcel() {
    const filtered = this.getFilteredRooms();
    if (filtered.length === 0) {
      Utils.showToast('Không có dữ liệu để xuất.', 'warning');
      return;
    }

    let csv = '\uFEFF'; // UTF-8 BOM
    csv += 'STT,CƠ SỞ,KHU VỰC,MÃ PHÒNG,TÊN PHÒNG,LOẠI PHÒNG,TẦNG,SỨC CHỨA,DIỆN TÍCH,NGƯỜI PHỤ TRÁCH,SĐT,MÁY LẠNH,MÁY PC,TỔNG THIẾT BỊ,TÌNH TRẠNG\n';

    filtered.forEach((r, i) => {
      const devCount = (r.devices || []).reduce((sum, d) => sum + (Number(d.quantity) || 0), 0);
      const roomPcs = this.pcs.filter(p => p.roomId === r.id);
      const acDev = (r.devices || []).find(d => d.type === 'AC' || (d.name && (d.name.toLowerCase().includes('máy lạnh') || d.name.toLowerCase().includes('điều hòa'))));
      const acQty = Number(acDev?.quantity) || 0;

      csv += `"${i + 1}","${r.campusName || ''}","${r.zoneName || ''}","${r.roomCode || ''}","${r.roomName || ''}","${r.roomType || ''}","${r.floor || ''}","${r.capacity || 0}","${r.area || 0}","${r.managerName || ''}","${r.managerPhone || ''}","${acQty}","${roomPcs.length}","${devCount}","${r.status || ''}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Danh_sach_phong_thiet_bi_may_lanh_NSG_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    Utils.showToast('Đã xuất file dữ liệu phòng thành công!', 'success');
  }
};

window.RoomsManagementPage = RoomsManagementPage;
