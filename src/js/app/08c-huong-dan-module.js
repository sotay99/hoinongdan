  // =====================================================================
  // HƯỚNG DẪN SỬ DỤNG TỪNG MODULE BẰNG AI
  //
  // Lối vào: "💡 Tìm hiểu thêm về module này" → "💬 Hướng dẫn sử dụng module … bằng cách chat với AI".
  //   - Màn hình rộng (≥ HD_NGUONG_RONG): menu trái ẩn đi, màn hình chia đôi — module bên trái vẫn
  //     thao tác bình thường, khung chat hướng dẫn bên phải (kéo vạch giữa để đổi độ rộng).
  //   - Màn hình hẹp: khung chat là "tấm kéo" từ đáy lên, 3 nấc: thu nhỏ / nửa màn hình / toàn màn hình.
  //   - Hộp thoại (modal) của module chỉ phủ phần màn hình còn lại, khung chat vẫn dùng được.
  //
  // Kiến thức của AI:
  //   1) Tài liệu trong "Huấn luyện AI" được Admin gắn "🎯 Dùng để hướng dẫn module" (gắn ở thư mục thì
  //      mọi tệp bên trong tự tính theo) — nạp sẵn vào lời dặn.
  //   2) Bản giới thiệu có sẵn của module (MODULE_INTRO_CONTENT) — kiến thức nền khi kho còn trống.
  //   3) Mục lục Tri thức chung + công cụ đọc tài liệu (08b-ai-knowledge.js) cho câu hỏi lan sang module khác.
  //   4) Ngữ cảnh màn hình lúc hỏi: CHỈ tên nút, tiêu đề, nhãn ô nhập, tên cột — KHÔNG gửi dữ liệu thật.
  // "Chỉ tay": AI ghi <<CHI:chữ trên nút>> ở cuối câu trả lời → nút đó nhấp nháy viền trên màn hình.
  //
  // Đoạn chat hướng dẫn lưu chung với Chat AI (users/{email}/aiChats) kèm trường `module`, nên mở lại
  // tiếp được ở cả hai nơi. Mỗi lượt hỏi tính vào hạn mức AI (tinhNang 'huong_dan_module').
  //
  // Cùng khung này còn có chế độ "📊 Phân tích dữ liệu" (08d-phan-tich-du-lieu.js): đầu khung có 2 thẻ
  // "💬 Hướng dẫn | 📊 Phân tích" (thẻ 📊 chỉ hiện ở module có trong PT_MODULE). Đoạn chat phân tích
  // mang thêm `cheDo:'phan_tich'`; hd.cheDo cho biết khung đang ở chế độ nào.
  // =====================================================================

  // Module ĐÃ HOÀN THIỆN — có hướng dẫn bằng AI. Module khác bấm 💬 chỉ báo "sắp có".
  // Thêm module mới vào đây khi nó làm xong (kèm tên hiển thị).
  const HD_MODULE_XONG = {
    dashboard:'Tổng quan', data:'Sổ vay vốn', expenses:'Sổ Thu Chi Lãi Quỹ', internal:'Thu – Chi nội bộ',
    members:'Hồ sơ hội viên', strength:'Thực lực Hội', schedule:'Lịch Công tác', drive:'Trung tâm dữ liệu',
    meeting:'Phòng họp không giấy', survey:'Biểu mẫu khảo sát', training:'Tập huấn bằng AI', settings:'Cài đặt & Chia sẻ',
  };
  // Module ĐANG NÂNG CẤP — vẫn chọn được ở "🎯 Dùng để hướng dẫn module" để Admin soạn trước tài liệu.
  const HD_MODULE_DANG_LAM = {
    tasks:'Danh sách Công việc', carecare:'Chăm sóc Hội viên', fanpage:'Quản lý Fanpage', propaganda:'Tạo bài Tuyên truyền',
    branch:'Công tác Chi hội', docs:'Tài liệu', sheets:'Trang tính', slides:'Trình bày',
  };
  const HD_NGUONG_RONG = 1024;          // từ độ rộng này trở lên thì chia đôi màn hình
  const HD_TAI_LIEU_KY_TU = 40000;      // tổng ký tự tài liệu hướng dẫn nạp sẵn cho 1 module
  const HD_NGU_CANH_KY_TU = 2500;       // trần ký tự "ngữ cảnh màn hình" gửi kèm mỗi câu hỏi
  const HD_GOI_Y = ['Module này dùng để làm gì?', 'Hướng dẫn tôi bắt đầu từ đâu', 'Các nút trên màn hình này dùng làm gì?'];

  function hdTenModule(id){ return HD_MODULE_XONG[id] || HD_MODULE_DANG_LAM[id] || ''; }
  function hdModuleXong(id){ return Object.prototype.hasOwnProperty.call(HD_MODULE_XONG, id); }

  function hdTrangThai(){
    if(!state.hd) state.hd = { mo:false, module:null, cheDo:'huong_dan', chatId:null, dangGui:false, abort:null, nac:'nua', veNac:null };
    return state.hd;
  }
  function hdLaManRong(){ return window.innerWidth >= HD_NGUONG_RONG; }
  function hdChat(){
    const hd = hdTrangThai();
    return (state.aiChats || []).find(c=> c.id === hd.chatId) || null;
  }
  function hdCheDoCua(chat){ return chat && chat.cheDo === 'phan_tich' ? 'phan_tich' : 'huong_dan'; }
  // Chọn đoạn chat cho (module, chế độ): đang mở đúng nó thì giữ; không thì lấy đoạn gần nhất; chưa có thì tạo mới.
  function hdChonDoan(moduleId, cheDo){
    const hd = hdTrangThai();
    const dangCo = hdChat();
    const giuNguyen = hd.mo && dangCo && dangCo.module === moduleId && hdCheDoCua(dangCo) === cheDo;
    hd.module = moduleId;
    hd.cheDo = cheDo;
    if(giuNguyen) return;
    const cu = (state.aiChats || []).find(c=> c.module === moduleId && hdCheDoCua(c) === cheDo);
    if(cu) hd.chatId = cu.id;
    else hdTaoDoanMoi(moduleId, cheDo);
  }

  // ---- Tài liệu hướng dẫn gắn với module (Huấn luyện AI) ----
  // Gắn ở thư mục thì mọi tệp con/cháu tự tính theo; tệp tự gắn riêng thì ưu tiên tệp.
  function hdModuleCuaNode(cay, n){
    let cur = n, guard = 0;
    while(cur && guard++ < 30){
      if(cur.huongDanModule) return cur.huongDanModule;
      cur = cur.parentId ? cay[cur.parentId] : null;
    }
    return '';
  }
  async function hdTaiLieuModule(moduleId){
    let kho;
    try{ kho = await aiLayKho(); }catch(e){ return { vanBan:'', ten:[], conLai:[] }; }
    const tep = kho.ds.filter(x=> x.nguonMa==='a' && !x.laThuMuc && hdModuleCuaNode(x.cay, x.node)===moduleId);
    const khoi = [], ten = [], conLai = [];
    let tong = 0;
    for(const x of tep){
      const chu = String((x.node && x.node.content) || '').trim();
      if(!chu) continue;
      if(tong >= HD_TAI_LIEU_KY_TU){ conLai.push(x); continue; }
      const phan = aiCat(chu, HD_TAI_LIEU_KY_TU - tong);
      tong += phan.length;
      khoi.push(`----- [${x.duongDan}] -----\n${phan}`);
      ten.push(x.ten);
    }
    return { vanBan: khoi.join('\n\n'), ten, conLai };
  }

  // Bản giới thiệu có sẵn của module (09-ai-chat-notes.js) đổi ra chữ thường để AI đọc.
  function hdGioiThieuModule(moduleId){
    const cfg = (typeof MODULE_INTRO_CONTENT !== 'undefined') ? MODULE_INTRO_CONTENT[moduleId] : null;
    if(!cfg) return '';
    const dong = [cfg.lead || ''];
    (cfg.steps || []).forEach((t, i)=> dong.push(`Bước ${i+1}: ${t}`));
    (cfg.blocks || []).forEach(b=> dong.push(`- ${b[1]}: ${b[2]}`));
    if(cfg.note) dong.push(`${cfg.note[0]}: ${cfg.note[1]}`);
    return dong.filter(Boolean).join('\n');
  }

  // Danh sách module của app — dùng cho cả khung hướng dẫn lẫn Chat AI chính.
  function hdDanhSachModuleText(){
    return `DANH SÁCH MODULE CỦA PHẦN MỀM (mở từ menu bên trái):
- Đã hoàn thiện: ${Object.values(HD_MODULE_XONG).map(t=> `"${t}"`).join(', ')}.
- Đang nâng cấp (chưa dùng được đầy đủ, chưa có hướng dẫn chi tiết): ${Object.values(HD_MODULE_DANG_LAM).map(t=> `"${t}"`).join(', ')}.
Mỗi module đều có nút "💡 Tìm hiểu thêm về module này" ngay dưới tiêu đề; trong đó có lựa chọn "💬 Hướng dẫn sử dụng module … bằng cách chat với AI" để mở khung hướng dẫn ngay cạnh module.
${ptDanhSachModuleText()}`;
  }

  // Lời dặn hệ thống cho khung hướng dẫn. Không đổi giữa các lượt hỏi trong cùng module (để Gemini
  // dùng lại bộ nhớ đệm), phần thay đổi theo từng câu hỏi (ngữ cảnh màn hình) gắn vào tin nhắn cuối.
  async function hdLoiDan(moduleId){
    const ten = hdTenModule(moduleId) || 'này';
    const xong = hdModuleXong(moduleId);
    const tl = await hdTaiLieuModule(moduleId);
    const gioiThieu = hdGioiThieuModule(moduleId);
    let mucLuc = '';
    try{
      const kho = await aiLayKho();
      const chiTriThucChung = kho.ds.filter(x=> x.nguonMa==='a');
      const daNap = new Set(tl.ten);
      mucLuc = aiMucLucHeThong({ ds: chiTriThucChung.filter(x=> !(daNap.has(x.ten) && hdModuleCuaNode(x.cay, x.node)===moduleId)) });
    }catch(e){ console.warn('[Hướng dẫn] Không nạp được mục lục:', e); }
    return `Bạn tên là "Chàng Nông dân Thông minh", xưng "Chàng", LUÔN gọi người dùng là "đồng chí" (không gọi "bạn", "anh/chị"). Lúc này Chàng làm NGƯỜI HƯỚNG DẪN SỬ DỤNG phần mềm "Sổ tay Công tác Hội Nông dân", ngồi ngay cạnh đồng chí: khung chat nằm cạnh màn hình module "${ten}", đồng chí vừa nhìn module vừa hỏi.

CÁCH HƯỚNG DẪN:
- Đi thẳng vào việc, câu ngắn, giản dị. Hướng dẫn thao tác thì chia bước đánh số, MỖI BƯỚC MỘT THAO TÁC: bấm nút nào (ghi đúng chữ trên nút trong ngoặc kép), điền ô nào, chọn gì.
- Dựa vào: TÀI LIỆU HƯỚNG DẪN do Admin soạn (ưu tiên số 1), GIỚI THIỆU MODULE, và NGỮ CẢNH MÀN HÌNH mà hệ thống gửi kèm câu hỏi (danh sách nút, ô nhập, tiêu đề đang hiện trên màn hình đồng chí).
- KHÔNG bịa tên nút, tên ô, tính năng không có. Chỗ nào tài liệu chưa nói tới và màn hình cũng không có thì nói thật là chưa có hướng dẫn chi tiết, gợi ý đồng chí thử bấm xem hoặc hỏi Admin.
- Không đòi đồng chí gửi dữ liệu thật (họ tên, số tiền, số CCCD…) — Chàng chỉ hướng dẫn cách làm.
- Câu hỏi về module khác: trả lời ngắn gọn rồi gợi ý mở module đó (có thể đọc tài liệu trong MỤC LỤC nếu cần).
- Câu hỏi ngoài phần mềm: trả lời ngắn như trợ lý thông thường, rồi mời quay lại việc đang làm.

CHỈ TAY TRÊN MÀN HÌNH: khi muốn đồng chí bấm một nút ĐANG CÓ trong "Nút đang thấy" của NGỮ CẢNH MÀN HÌNH, thêm MỘT dòng ở cuối câu trả lời đúng cú pháp:
<<CHI:chữ đúng như trên nút>>
Hệ thống sẽ làm nút đó nhấp nháy để đồng chí dễ thấy; đồng chí KHÔNG nhìn thấy dòng này. Mỗi câu trả lời tối đa một thẻ, chỉ dùng cho nút thật sự đang hiện.

${hdDanhSachModuleText()}

MODULE ĐANG HƯỚNG DẪN: "${ten}"${xong ? '' : ' — module này ĐANG NÂNG CẤP, nói rõ với đồng chí là tính năng còn đang hoàn thiện.'}

GIỚI THIỆU MODULE "${ten}" (bản giới thiệu có sẵn trong phần mềm):
${gioiThieu || '(Chưa có bản giới thiệu — dựa vào tài liệu hướng dẫn và ngữ cảnh màn hình.)'}

TÀI LIỆU HƯỚNG DẪN MODULE "${ten}" (Admin soạn trong "Huấn luyện AI"):
${tl.vanBan || '(Admin chưa soạn tài liệu hướng dẫn riêng cho module này.)'}${tl.conLai.length ? `\n(Còn ${tl.conLai.length} tài liệu hướng dẫn khác của module này chưa nạp vì quá dài — có trong MỤC LỤC, đọc bằng công cụ khi cần.)` : ''}${mucLuc}`;
  }

  // ---- Ngữ cảnh màn hình: chỉ CHỮ TRÊN GIAO DIỆN, không lấy dữ liệu trong bảng ----
  function hdDangHien(el){ return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length)); }
  function hdGocManHinh(){
    const modal = Array.from(document.querySelectorAll('.modal-bg')).filter(hdDangHien).pop();
    if(modal) return { goc: modal.querySelector('.modal') || modal, modal };
    return { goc: document.querySelector('.main') || document.body, modal: null };
  }
  function hdChuNut(el){
    return String(el.innerText || el.textContent || el.getAttribute('aria-label') || el.title || '').replace(/\s+/g, ' ').trim();
  }
  function hdNguCanhManHinh(moduleId){
    const { goc, modal } = hdGocManHinh();
    const laNgoai = el=> el.closest('#hd-panel') || el.closest('tbody');
    const gom = (sel, layChu, max, dai)=>{
      const out = [], thay = new Set();
      goc.querySelectorAll(sel).forEach(el=>{
        if(out.length >= max || laNgoai(el) || !hdDangHien(el)) return;
        const t = layChu(el);
        if(!t || t.length > dai || thay.has(t)) return;
        thay.add(t); out.push(t);
      });
      return out;
    };
    const tieuDe = gom('h1,h2,h3,h4,.panel-head,.modal-head', hdChuNut, 15, 80);
    const nut = gom('button,[role="button"],a.btn,.tab,.nav-tab', hdChuNut, 70, 50);
    const o = gom('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]),select,textarea', el=>{
      const lb = el.closest('label') || (el.id && goc.querySelector(`label[for="${CSS.escape(el.id)}"]`));
      const t = (lb && hdChuNut(lb)) || el.getAttribute('placeholder') || el.getAttribute('aria-label') || '';
      return String(t).replace(/\s+/g, ' ').trim().slice(0, 60);
    }, 30, 60);
    const cot = gom('thead th', hdChuNut, 20, 40);
    let s = `[NGỮ CẢNH MÀN HÌNH lúc hỏi — hệ thống tự gửi kèm, không phải lời đồng chí]
Module đang mở: "${hdTenModule(moduleId) || moduleId}"`;
    if(modal) s += `\nĐang mở hộp thoại: "${tieuDe[0] || '(không rõ tên)'}"`;
    if(tieuDe.length) s += `\nTiêu đề đang thấy: ${tieuDe.map(t=> `"${t}"`).join(', ')}`;
    if(nut.length) s += `\nNút đang thấy: ${nut.map(t=> `"${t}"`).join(', ')}`;
    if(o.length) s += `\nÔ nhập/ô chọn: ${o.map(t=> `"${t}"`).join(', ')}`;
    if(cot.length) s += `\nCột bảng: ${cot.map(t=> `"${t}"`).join(', ')}`;
    return s.length > HD_NGU_CANH_KY_TU ? s.slice(0, HD_NGU_CANH_KY_TU) + '…' : s;
  }

  // ---- Chỉ tay: làm nút trên màn hình nhấp nháy ----
  const HD_THE_CHI = /<<\s*CHI\s*:\s*([^>]*?)\s*>>/gi;
  function hdBoThe(text, dangTuon){
    let s = String(text || '').replace(HD_THE_CHI, '');
    if(dangTuon){ const k = s.lastIndexOf('<<'); if(k >= 0 && s.indexOf('>>', k) < 0) s = s.slice(0, k); }
    return s.replace(/\n{3,}/g, '\n\n').trim();
  }
  function hdLayTheChi(text){
    let nhan = '';
    String(text || '').replace(HD_THE_CHI, (m, t)=>{ if(!nhan) nhan = String(t || '').trim(); return m; });
    return nhan.slice(0, 80);
  }
  function hdChuan(s){ return String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }
  function hdChiTay(nhan){
    const can = hdChuan(nhan);
    if(!can) return false;
    const { goc } = hdGocManHinh();
    let tot = null, diemTot = 0;
    goc.querySelectorAll('button,[role="button"],a.btn,.tab,.nav-tab,label,summary').forEach(el=>{
      if(el.closest('#hd-panel') || !hdDangHien(el)) return;
      const t = hdChuan(hdChuNut(el));
      if(!t) return;
      let diem = 0;
      if(t === can) diem = 3;
      else if(t.includes(can) || can.includes(t) && t.length >= 3) diem = 2 - Math.min(1, Math.abs(t.length - can.length) / 60);
      if(diem > diemTot){ diemTot = diem; tot = el; }
    });
    if(!tot) return false;
    try{ tot.scrollIntoView({ behavior:'smooth', block:'center' }); }catch(e){ tot.scrollIntoView(); }
    // Màn hình hẹp: tấm kéo che nửa dưới — đẩy nút lên vùng còn nhìn thấy.
    if(!hdLaManRong()){
      setTimeout(()=>{
        const r = tot.getBoundingClientRect();
        const thay = window.innerHeight - hdChieuCaoTam();
        if(r.bottom > thay - 12 || r.top < 0) window.scrollBy({ top: r.top - Math.max(60, thay / 3), behavior:'smooth' });
      }, 350);
    }
    tot.classList.remove('hd-chi'); void tot.offsetWidth; tot.classList.add('hd-chi');
    setTimeout(()=> tot.classList.remove('hd-chi'), 5200);
    return true;
  }

  // ---- Bố cục: chia đôi (màn rộng) / tấm kéo (màn hẹp) ----
  function hdDocDoRong(){
    let w = 400;
    try{ w = parseInt(localStorage.getItem('hnd_hd_rong') || '400', 10) || 400; }catch(e){}
    return Math.max(320, Math.min(w, Math.round(window.innerWidth * 0.55)));
  }
  function hdChieuCaoTam(){
    const hd = hdTrangThai();
    if(!hd.mo || hdLaManRong()) return 0;
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    if(hd.nac === 'nho') return 56;
    if(hd.nac === 'day') return Math.round(vh);
    return Math.round(vh * 0.55);
  }
  function hdApDungBoCuc(){
    const hd = hdTrangThai();
    const body = document.body, root = document.documentElement;
    body.classList.toggle('hd-dang-mo', !!hd.mo);
    const rong = hd.mo && hdLaManRong();
    body.classList.toggle('hd-chia-doi', rong);
    body.classList.toggle('hd-tam-keo', !!hd.mo && !rong);
    root.style.setProperty('--hd-w', rong ? hdDocDoRong() + 'px' : '0px');
    root.style.setProperty('--hd-h', hdChieuCaoTam() + 'px');
    // Chừa chỗ dưới đáy trang cho tấm kéo (không theo nấc toàn màn hình, tránh trang nhảy khi đang gõ).
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    root.style.setProperty('--hd-dem', (!hd.mo || rong) ? '0px' : (hd.nac === 'nho' ? '56px' : Math.round(vh * 0.55) + 'px'));
    const vv = window.visualViewport;
    root.style.setProperty('--hd-vv-top', ((vv && vv.offsetTop) || 0) + 'px');
    const panel = document.getElementById('hd-panel');
    if(panel) panel.dataset.nac = rong ? 'rong' : hd.nac;
  }
  let hdDaGanSuKien = false;
  function hdGanSuKienCuaSo(){
    if(hdDaGanSuKien) return;
    hdDaGanSuKien = true;
    let truocRong = hdLaManRong();
    window.addEventListener('resize', ()=>{
      if(!hdTrangThai().mo) return;
      const rong = hdLaManRong();
      if(rong !== truocRong){
        truocRong = rong;
        if(rong){ state.sidebarCollapsed = true; applySidebarCollapsedVisual(true); }
      }
      hdApDungBoCuc();
    });
    if(window.visualViewport){
      const capNhat = ()=>{ if(hdTrangThai().mo) hdApDungBoCuc(); };
      window.visualViewport.addEventListener('resize', capNhat);
      window.visualViewport.addEventListener('scroll', capNhat);
    }
  }

  // ---- Mở / đóng ----
  // cheDo: 'huong_dan' (💬 Hướng dẫn sử dụng) hoặc 'phan_tich' (📊 Đánh giá dữ liệu — 08d-phan-tich-du-lieu.js).
  async function hdMoHuongDan(moduleId, cheDo){
    cheDo = cheDo === 'phan_tich' ? 'phan_tich' : 'huong_dan';
    if(!hdModuleXong(moduleId)){
      showBigToast(cheDo === 'phan_tich'
        ? 'Đánh giá dữ liệu bằng AI cho module này đang nâng cấp — sẽ mở khi module hoàn thiện.'
        : 'Hướng dẫn sử dụng bằng AI cho module này sắp có — sẽ mở khi module hoàn thiện.');
      return;
    }
    if(cheDo === 'phan_tich' && !ptCoPhanTich(moduleId)){ showBigToast('Module này không có số liệu để phân tích.'); return; }
    if(!aiCoTheDung()){ showBigToast(AI_CAN_DANG_NHAP); return; }
    const hd = hdTrangThai();
    hdGanSuKienCuaSo();
    if(!state._hdDaTaiChat){ await loadAiChats(); state._hdDaTaiChat = true; }
    // Mở lại đúng đoạn gần nhất của module + chế độ này; chưa có thì tạo mới.
    hdChonDoan(moduleId, cheDo);
    hd.mo = true;
    hd.nac = 'nua';
    // Ẩn menu trái: màn rộng để chia đôi, màn hẹp để menu không đè lên module và tấm kéo.
    state.sidebarCollapsed = true; applySidebarCollapsedVisual(true);
    hdVe();
    hdApDungBoCuc();
  }
  function hdTaoDoanMoi(moduleId, cheDo){
    const hd = hdTrangThai();
    const phanTich = (cheDo || hd.cheDo) === 'phan_tich';
    const chat = { id:'c_'+uid(), title: phanTich ? `📊 Phân tích: ${hdTenModule(moduleId)}` : `📖 Hướng dẫn: ${hdTenModule(moduleId)}`, module: moduleId, messages:[], updatedAt:new Date().toISOString() };
    if(phanTich) chat.cheDo = 'phan_tich';
    state.aiChats = state.aiChats || [];
    state.aiChats.unshift(chat);
    hd.chatId = chat.id;
    return chat;
  }
  function hdDong(){
    const hd = hdTrangThai();
    if(hd.abort) hd.abort.abort();
    hd.mo = false;
    const panel = document.getElementById('hd-panel');
    if(panel) panel.remove();
    hdApDungBoCuc();
    // Thoát khung hướng dẫn thì hiện lại menu trái như mọi module khác.
    state.sidebarCollapsed = false;
    applySidebarCollapsedVisual(false);
  }
  // Gọi sau khi đổi module (switchTab): khung chat vẫn mở, ghi một dòng mốc và hướng dẫn theo module mới.
  function hdKhiDoiModule(moduleId){
    const hd = hdTrangThai();
    if(!hd.mo || !moduleId || moduleId === hd.module) return;
    const ten = hdTenModule(moduleId);
    if(!ten) return; // module không có trong danh sách (Admin…) — giữ nguyên module cũ
    // Đang phân tích dữ liệu: dữ liệu module mới khác hẳn — chuyển sang đoạn phân tích của module mới
    // (module đó không có phân tích thì về thẻ Hướng dẫn).
    if(hd.cheDo === 'phan_tich'){
      if(hd.dangGui) return;
      hdChonDoan(moduleId, ptCoPhanTich(moduleId) && hdModuleXong(moduleId) ? 'phan_tich' : 'huong_dan');
      hdVe();
      return;
    }
    hd.module = moduleId;
    const chat = hdChat();
    if(chat){
      chat.module = moduleId;
      chat.messages.push({ role:'note', text:`Đồng chí đã chuyển sang module "${ten}"`, time:new Date().toISOString() });
      chat.updatedAt = new Date().toISOString();
      saveAiChatToCloud(chat);
    }
    hdVe();
  }

  // ---- Vẽ khung chat ----
  function hdTinNhanHtml(m, idx){
    if(m.role === 'note') return `<div class="hd-moc">— ${escapeHtml(m.text)} —</div>`;
    if(m.streaming){
      const chu = hdBoThe(m.text, true);
      return `<div class="ai-bubble assistant ${chu ? '' : 'thinking'}" id="hd-dang-tuon">${chu ? escapeHtml(chu) : waveTextHtml('Chàng đang suy nghĩ…')}</div>`;
    }
    const than = m.role === 'assistant' ? renderMarkdownLite(m.text) : escapeHtml(m.text);
    const chi = m.role === 'assistant' && m.chiTay ? `<button type="button" class="hd-chi-lai preview-allow" data-hd-chi="${idx}">👉 Chỉ lại nút "${escapeHtml(m.chiTay)}"</button>` : '';
    return `<div class="ai-bubble-wrap ${m.role}"><div class="ai-bubble ${m.role}">${than}${aiTheTinNhanHtml(m)}${chi}</div></div>`;
  }
  function hdVe(){
    const hd = hdTrangThai();
    if(!hd.mo) return;
    let panel = document.getElementById('hd-panel');
    if(!panel){
      panel = document.createElement('aside');
      panel.id = 'hd-panel';
      panel.className = 'hd-panel';
      panel.setAttribute('aria-label', 'Hướng dẫn sử dụng bằng AI');
      document.body.appendChild(panel);
    }
    const chat = hdChat();
    const ten = hdTenModule(hd.module);
    const ds = chat ? chat.messages : [];
    const phanTich = hd.cheDo === 'phan_tich';
    const coPhanTich = ptCoPhanTich(hd.module) && hdModuleXong(hd.module);
    const goiY = phanTich ? ptGoiY(hd.module) : HD_GOI_Y;
    hd.goiYDangHien = goiY;
    const hopCu = document.getElementById('hd-msgs');
    const ganDay = hopCu ? (hopCu.scrollHeight - hopCu.scrollTop - hopCu.clientHeight < 80) : true;
    const viTriCu = hopCu ? hopCu.scrollTop : 0;
    const oNhap = document.getElementById('hd-input');
    const chuDangGo = oNhap ? oNhap.value : '';
    const lichSu = (state.aiChats || []).filter(c=> c.module === hd.module && hdCheDoCua(c) === hd.cheDo);
    panel.innerHTML = `
      <div class="hd-keo" id="hd-keo" title="Kéo để đổi độ rộng"></div>
      <div class="hd-tay-cam" id="hd-tay-cam" role="button" tabindex="0" aria-label="Kéo lên/xuống để phóng to, thu nhỏ khung hướng dẫn"><span></span></div>
      <div class="hd-dau">
        <div class="hd-tieu-de"><span class="hd-eyebrow">${phanTich ? '📊 Phân tích dữ liệu bằng AI' : '💬 Hướng dẫn sử dụng bằng AI'}</span><b>${escapeHtml(ten)}</b></div>
        <div class="hd-nut-dau">
          ${lichSu.length > 1 ? `<select id="hd-lich-su" class="preview-allow" title="${phanTich ? 'Các đoạn phân tích trước của module này' : 'Các đoạn hướng dẫn trước của module này'}">${lichSu.map(c=> `<option value="${escapeHtml(c.id)}" ${c.id===hd.chatId?'selected':''}>${escapeHtml(new Date(c.updatedAt||Date.now()).toLocaleString('vi-VN', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }))}</option>`).join('')}</select>` : ''}
          <button type="button" class="hd-nut preview-allow" id="hd-moi" title="${phanTich ? 'Bắt đầu đoạn phân tích mới' : 'Bắt đầu đoạn hướng dẫn mới'}">➕</button>
          <button type="button" class="hd-nut hd-chi-hep preview-allow" id="hd-nac" title="Phóng to / thu nhỏ">${hd.nac==='day' ? '▾' : '▴'}</button>
          <button type="button" class="hd-nut preview-allow" id="hd-dong" title="Đóng khung">✕</button>
        </div>
      </div>
      ${coPhanTich ? `<div class="hd-the" role="tablist">
        <button type="button" role="tab" class="hd-the-nut preview-allow ${phanTich ? '' : 'on'}" data-hd-che-do="huong_dan" aria-selected="${!phanTich}">💬 Hướng dẫn</button>
        <button type="button" role="tab" class="hd-the-nut preview-allow ${phanTich ? 'on' : ''}" data-hd-che-do="phan_tich" aria-selected="${phanTich}">📊 Phân tích dữ liệu</button>
      </div>` : ''}
      <div class="hd-msgs ai-messages" id="hd-msgs">
        <div class="ai-bubble-wrap assistant"><div class="ai-bubble assistant">${phanTich
          ? `Chào đồng chí! Chàng sẽ cùng đồng chí phân tích dữ liệu của module <b>"${escapeHtml(ten)}"</b>. Mọi con số do phần mềm tính từ dữ liệu thật đồng chí đang xem, Chàng chỉ đọc và nhận xét — không sửa được gì. Đồng chí bấm một câu gợi ý bên dưới hoặc tự đặt câu hỏi nhé.`
          : `Chào đồng chí! Chàng sẽ hướng dẫn đồng chí dùng module <b>"${escapeHtml(ten)}"</b>. Đồng chí cứ thao tác trên màn hình module, chỗ nào chưa rõ thì hỏi Chàng — Chàng nhìn được các nút đang hiện và có thể làm nút cần bấm nhấp nháy để đồng chí dễ tìm.`}</div></div>
        ${ds.map(hdTinNhanHtml).join('')}
      </div>
      ${!ds.some(m=> m.role==='user') && !hd.dangGui ? `<div class="hd-goi-y">${goiY.map((t,i)=> `<button type="button" class="hd-goi-y-nut preview-allow" data-hd-goi-y="${i}">${escapeHtml(t)}</button>`).join('')}</div>` : ''}
      <div class="hd-nhap">
        <textarea id="hd-input" rows="1" placeholder="${phanTich ? 'Hỏi Chàng về số liệu của module này…' : 'Hỏi Chàng cách dùng module này…'}" maxlength="2000"></textarea>
        ${hd.dangGui ? `<button type="button" class="hd-gui dung preview-allow" id="hd-dung" title="Dừng">■</button>` : `<button type="button" class="hd-gui preview-allow" id="hd-gui" title="Gửi">➤</button>`}
      </div>`;
    panel.dataset.nac = hdLaManRong() ? 'rong' : hd.nac;
    const hop = document.getElementById('hd-msgs');
    if(hop) hop.scrollTop = ganDay ? hop.scrollHeight : viTriCu;
    if(typeof wireMarkdownExtras === 'function') wireMarkdownExtras(panel);
    const ta = document.getElementById('hd-input');
    if(chuDangGo){ ta.value = chuDangGo; autoResizeTextarea(ta); }
    ta.oninput = ()=> autoResizeTextarea(ta);
    ta.onkeydown = (e)=>{
      if(e.key === 'Enter' && (e.ctrlKey || e.metaKey || (!e.shiftKey && !('ontouchstart' in window)))){ e.preventDefault(); hdGui(ta.value); }
    };
    // Màn hình hẹp: gõ chữ thì tấm kéo tự lên toàn màn hình (bàn phím ảo không che ô nhập), gõ xong trả về nấc cũ.
    ta.onfocus = ()=>{ if(!hdLaManRong() && hd.nac !== 'day'){ hd.veNac = hd.nac; hdDoiNac('day'); } };
    ta.onblur = ()=>{ setTimeout(()=>{ if(document.activeElement !== document.getElementById('hd-input') && hd.veNac){ const v = hd.veNac; hd.veNac = null; hdDoiNac(v); } }, 300); };
    const gui = document.getElementById('hd-gui'); if(gui) gui.onclick = ()=> hdGui(ta.value);
    const dung = document.getElementById('hd-dung'); if(dung) dung.onclick = ()=>{ if(hd.abort) hd.abort.abort(); };
    document.getElementById('hd-dong').onclick = hdDong;
    document.getElementById('hd-moi').onclick = ()=>{ if(hd.dangGui) return; hdTaoDoanMoi(hd.module, hd.cheDo); hdVe(); };
    panel.querySelectorAll('[data-hd-che-do]').forEach(b=> b.onclick = ()=>{
      if(hd.dangGui || b.dataset.hdCheDo === hd.cheDo) return;
      hdChonDoan(hd.module, b.dataset.hdCheDo);
      hdVe();
    });
    const ls = document.getElementById('hd-lich-su'); if(ls) ls.onchange = ()=>{ if(hd.dangGui) return; hd.chatId = ls.value; hdVe(); };
    document.getElementById('hd-nac').onclick = ()=> hdDoiNac(hd.nac === 'day' ? 'nua' : 'day');
    panel.querySelectorAll('[data-hd-goi-y]').forEach(b=> b.onclick = ()=> hdGui(goiY[+b.dataset.hdGoiY]));
    panel.querySelectorAll('[data-hd-chi]').forEach(b=> b.onclick = ()=>{
      const m = ds[+b.dataset.hdChi];
      if(m && m.chiTay && !hdChiTay(m.chiTay)) showToast('Nút này không còn trên màn hình.');
    });
    hdGanKeo(panel);
  }
  function hdDoiNac(nac){
    const hd = hdTrangThai();
    hd.nac = nac;
    const b = document.getElementById('hd-nac');
    if(b) b.textContent = nac === 'day' ? '▾' : '▴';
    hdApDungBoCuc();
  }
  // Kéo vạch giữa (màn rộng) để đổi độ rộng; kéo tay cầm (màn hẹp) lên/xuống để đổi nấc, chạm để đổi nấc.
  function hdGanKeo(panel){
    const vach = panel.querySelector('#hd-keo');
    if(vach) vach.onpointerdown = (e)=>{
      if(!hdLaManRong()) return;
      e.preventDefault();
      vach.setPointerCapture(e.pointerId);
      document.body.classList.add('hd-dang-keo');
      const di = (ev)=>{
        const w = Math.max(320, Math.min(window.innerWidth - ev.clientX, Math.round(window.innerWidth * 0.55)));
        document.documentElement.style.setProperty('--hd-w', w + 'px');
      };
      const tha = ()=>{
        vach.removeEventListener('pointermove', di);
        document.body.classList.remove('hd-dang-keo');
        const w = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hd-w'), 10);
        try{ if(w) localStorage.setItem('hnd_hd_rong', String(w)); }catch(err){}
      };
      vach.addEventListener('pointermove', di);
      vach.addEventListener('pointerup', tha, { once:true });
      vach.addEventListener('pointercancel', tha, { once:true });
    };
    const tay = panel.querySelector('#hd-tay-cam');
    if(tay){
      const NAC = ['nho', 'nua', 'day'];
      let y0 = null;
      tay.onpointerdown = (e)=>{ y0 = e.clientY; tay.setPointerCapture(e.pointerId); };
      tay.onpointerup = (e)=>{
        if(y0 === null) return;
        const dy = e.clientY - y0; y0 = null;
        const hd = hdTrangThai();
        const i = NAC.indexOf(hd.nac);
        if(Math.abs(dy) < 12) hdDoiNac(hd.nac === 'nho' ? 'nua' : (hd.nac === 'nua' ? 'nho' : 'nua'));
        else hdDoiNac(NAC[Math.max(0, Math.min(2, i + (dy < 0 ? 1 : -1)))]);
      };
      tay.onkeydown = (e)=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); const hd = hdTrangThai(); hdDoiNac(hd.nac === 'nho' ? 'nua' : 'nho'); } };
    }
  }

  // ---- Gửi câu hỏi ----
  async function hdGui(text){
    const hd = hdTrangThai();
    text = String(text || '').trim();
    if(!text || hd.dangGui) return;
    if(!aiCoTheDung()){ showBigToast(AI_CAN_DANG_NHAP); return; }
    let chat = hdChat();
    if(!chat) chat = hdTaoDoanMoi(hd.module);
    const moduleId = hd.module;
    const phanTich = hdCheDoCua(chat) === 'phan_tich';
    const nguCanh = hdNguCanhManHinh(moduleId);
    chat.messages.push({ role:'user', text, time:new Date().toISOString() });
    if(chat.messages.filter(m=> m.role==='user').length === 1) chat.title = `${phanTich ? '📊' : '📖'} ${hdTenModule(moduleId)}: ${text.replace(/^(📊|📖)\s*/u, '').slice(0, 40)}`;
    const traLoi = { role:'assistant', text:'', time:new Date().toISOString(), streaming:true };
    chat.messages.push(traLoi);
    chat.updatedAt = new Date().toISOString();
    const o = document.getElementById('hd-input'); if(o) o.value = '';
    hd.dangGui = true;
    hd.abort = new AbortController();
    hdVe();
    let dangDoc = '';
    const capNhatBong = (chu)=>{
      const b = document.getElementById('hd-dang-tuon');
      if(!b) return;
      if(chu){ b.classList.remove('thinking'); b.textContent = chu; }
      else { b.classList.add('thinking'); b.innerHTML = waveTextHtml(dangDoc ? `Chàng đã đọc xong ${dangDoc}, đang suy nghĩ…` : 'Chàng đang suy nghĩ…'); }
      const hop = document.getElementById('hd-msgs'); if(hop) hop.scrollTop = hop.scrollHeight;
    };
    try{
      const lichSu = chat.messages.slice(0, -1).filter(m=> m.role !== 'note' && !m.loiAi && !m.streaming)
        .map(m=> ({ role: m.role, text: m.text, theMa: m.theMa }));
      // Ngữ cảnh màn hình chỉ gắn vào câu hỏi MỚI NHẤT (không lưu vào lịch sử).
      const cuoi = lichSu[lichSu.length - 1];
      lichSu[lichSu.length - 1] = Object.assign({}, cuoi, { text: `${cuoi.text}\n\n${nguCanh}` });
      // Phân tích dữ liệu: dựng lại bộ dữ liệu ngay lúc hỏi (số liệu mới nhất) + công cụ tra số liệu.
      let rieng = {};
      if(phanTich){
        { const bb = document.getElementById('hd-dang-tuon'); if(bb) bb.innerHTML = waveTextHtml('Chàng đang đọc số liệu của module…'); }
        const bo = await ptBoDuLieu(moduleId);
        dangDoc = 'số liệu của module';
        const cauHoiGanDay = lichSu.filter(m=> m.role === 'user').slice(-2).map(m=> m.text || '').join('\n');
        rieng = { tinhNang:'phan_tich_du_lieu', system: await ptLoiDan(moduleId, bo, cauHoiGanDay), congCuRieng: ptCongCu(bo), soVong: PT_SO_VONG };
      }
      const kq = await aiChayLuotTriThuc(lichSu, Object.assign({
        tinhNang:'huong_dan_module', system: phanTich ? '' : await hdLoiDan(moduleId), signal: hd.abort.signal,
        onDangDoc: (t)=>{ dangDoc = t; const b = document.getElementById('hd-dang-tuon'); if(b && !hdBoThe(traLoi.text, true)){ b.classList.add('thinking'); b.innerHTML = waveTextHtml(`Chàng đang đọc: ${t}…`); } },
        onDelta: (p)=>{ traLoi.text = p; capNhatBong(hdBoThe(p, true)); },
      }, rieng));
      const chi = hdLayTheChi(kq.text);
      traLoi.text = hdBoThe(kq.text, false) || 'Chàng chưa nghĩ ra câu trả lời, đồng chí hỏi lại giúp nhé.';
      if(chi) traLoi.chiTay = chi;
      if(kq.daDoc && kq.daDoc.length) traLoi.daDoc = kq.daDoc;
    }catch(e){
      traLoi.text = (e && e.name === 'AbortError') ? 'Đồng chí đã dừng câu trả lời này.' : aiLoiHienThi(e, 'Xin lỗi, Chàng gặp lỗi khi trả lời. Đồng chí thử lại nhé.');
      traLoi.loiAi = !(e && e.name === 'AbortError');
    }
    delete traLoi.streaming;
    chat.updatedAt = new Date().toISOString();
    hd.dangGui = false;
    hd.abort = null;
    hdVe();
    saveAiChatToCloud(chat);
    if(traLoi.chiTay && hd.mo && hd.module === moduleId){
      if(!hdLaManRong() && hd.nac === 'day'){ hd.veNac = null; hdDoiNac('nua'); }
      setTimeout(()=> hdChiTay(traLoi.chiTay), 250);
    }
  }
