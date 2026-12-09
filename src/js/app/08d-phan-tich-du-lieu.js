  // =====================================================================
  // PHÂN TÍCH DỮ LIỆU TỪNG MODULE BẰNG AI
  //
  // Lối vào: "💡 Tìm hiểu thêm về module này" → "📊 Đánh giá tổng quan về dữ liệu trong module …".
  // Dùng CHUNG khung chat của "Hướng dẫn sử dụng bằng AI" (08c-huong-dan-module.js) ở chế độ
  // 'phan_tich' — đầu khung có 2 thẻ "💬 Hướng dẫn | 📊 Phân tích" để chuyển qua lại.
  //
  // Nguyên tắc:
  //   - Mở khung chỉ hiện câu hỏi gợi ý; AI chỉ làm việc khi đồng chí bấm gợi ý hoặc gửi câu hỏi.
  //   - MỌI CON SỐ DO CODE TÍNH. Lời dặn gửi kèm "số liệu tóm tắt" tính sẵn bằng đúng các hàm thống
  //     kê của module; cần chi tiết hơn thì AI gọi công cụ thong_ke_du_lieu / liet_ke_du_lieu, trình
  //     duyệt lọc–đếm–cộng trên dữ liệu đang có trong máy rồi trả kết quả. AI chỉ đọc và nhận xét.
  //   - Chỉ ĐỌC dữ liệu đồng chí đang được quyền xem trong module (mã xã/phường đang mở hoặc bộ nhớ
  //     cá nhân) — không có đường nào để sửa/xoá, không đọc chéo sang mã khác.
  //   - Giấu CCCD, số điện thoại, số tài khoản, địa chỉ cụ thể: các cột đó KHÔNG được đưa vào bảng.
  //   - Bộ dữ liệu dựng lại ở MỖI câu hỏi nên luôn là số liệu mới nhất trên màn hình.
  // Mỗi câu hỏi tính 1 lượt (tinhNang 'phan_tich_du_lieu'); lượt AI tự tra thêm không tính lượt, chỉ tính token.
  //
  // Thêm module mới: viết hàm dựng bộ dữ liệu (xem ptBoSoVayVon) rồi khai vào PT_MODULE.
  // =====================================================================
  const PT_DONG_TOI_DA = 200;        // số dòng tối đa 1 lần liệt kê
  const PT_NHOM_TOI_DA = 100;        // số nhóm tối đa 1 lần thống kê
  const PT_KY_TU_O = 300;            // ký tự tối đa mỗi ô chữ khi trả về cho AI
  const PT_KY_TU_TRA_VE = 40000;     // ký tự tối đa 1 lần công cụ trả về
  const PT_SO_VONG = 6;              // số lượt gọi AI tối đa cho 1 câu trả lời (kể cả lượt tra số liệu)
  const PT_PHEP = ['=','!=','>','>=','<','<=','chua','khong_chua','trong','rong','khong_rong'];

  // ---- Tiện ích chung ----
  function ptNgay(v){ if(!v) return ''; const s = String(v); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0,10) : ''; }
  function ptSo(v){
    if(typeof v === 'number') return isFinite(v) ? v : NaN;
    let s = String(v == null ? '' : v).trim().replace(/\s|đ/g, '');
    if(!s) return NaN;
    if(/^-?\d+([.,]\d+)?$/.test(s) && !/^-?\d{1,3}([.,]\d{3})+$/.test(s)) return parseFloat(s.replace(',', '.'));
    s = s.replace(/\./g, '').replace(',', '.');
    return parseFloat(s);
  }
  function ptSoHoa(v){ const n = ptSo(v); return isNaN(n) ? '' : n; }
  function ptLam(n){ return Math.round((n || 0) * 100) / 100; }
  function ptTien(n){ return (Math.round(n || 0)).toLocaleString('vi-VN') + ' đ'; }
  function ptChu(s){ return String(s == null ? '' : s).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function ptCoKhong(b){ return b ? 'Có' : 'Không'; }
  function ptMangOn(v){ return (Array.isArray(v) ? v : Object.values(v || {})).filter(Boolean); }
  // Bảng dữ liệu: { ten, moTa, cot:[[mã, tên, kiểu 'chu'|'so'|'ngay']], dong:[{mã: giá trị}] }
  function ptBang(ten, moTa, cot, dong){ return { ten, moTa, cot: cot.map(([ma, nhan, kieu])=> ({ ma, ten: nhan, kieu: kieu || 'chu' })), dong }; }
  function ptBangMd(tieuDe, dong){
    if(!dong.length) return '';
    return `| ${tieuDe.join(' | ')} |\n|${tieuDe.map(()=> '---').join('|')}|\n` + dong.map(r=> `| ${r.join(' | ')} |`).join('\n');
  }

  // ---- Bộ máy lọc / thống kê / liệt kê — chạy trong trình duyệt khi AI gọi công cụ ----
  function ptLayBang(bo, ma){
    const b = bo.bang[ma];
    if(!b) throw new Error(`Không có bảng "${ma}". Các bảng có: ${Object.keys(bo.bang).join(', ')}.`);
    return b;
  }
  function ptCot(bang, ma){
    const c = bang.cot.find(x=> x.ma === ma);
    if(!c) throw new Error(`Bảng "${bang.ten}" không có cột "${ma}". Các cột có: ${bang.cot.map(x=> x.ma).join(', ')}.`);
    return c;
  }
  function ptKhop(dong, dk, bang){
    const cot = ptCot(bang, dk.cot);
    const phep = PT_PHEP.includes(dk.phep) ? dk.phep : '=';
    const v = dong[cot.ma];
    const rong = v == null || v === '';
    if(phep === 'rong') return rong;
    if(phep === 'khong_rong') return !rong;
    if(rong) return phep === '!=' || phep === 'khong_chua';
    if(cot.kieu === 'so' && ['=','!=','>','>=','<','<='].includes(phep)){
      const a = +v, b = ptSo(dk.gia_tri);
      if(isNaN(b)) throw new Error(`Giá trị so sánh của cột "${cot.ma}" phải là số (nhận được "${dk.gia_tri}").`);
      return phep === '=' ? a === b : phep === '!=' ? a !== b : phep === '>' ? a > b : phep === '>=' ? a >= b : phep === '<' ? a < b : a <= b;
    }
    const a = ptChu(v), b = ptChu(dk.gia_tri);
    switch(phep){
      case '=': return cot.kieu === 'ngay' ? a.startsWith(b) : a === b;
      case '!=': return cot.kieu === 'ngay' ? !a.startsWith(b) : a !== b;
      case 'chua': return a.includes(b);
      case 'khong_chua': return !a.includes(b);
      case 'trong': return String(dk.gia_tri || '').split('|').map(ptChu).filter(Boolean).some(x=> cot.kieu === 'ngay' ? a.startsWith(x) : a === x);
      case '>': return a > b;
      case '>=': return a >= b;
      case '<': return a < b;
      case '<=': return a <= b;
    }
    return false;
  }
  function ptLoc(bang, loc){
    const dk = (Array.isArray(loc) ? loc : []).filter(x=> x && x.cot).slice(0, 12);
    return dk.length ? bang.dong.filter(r=> dk.every(d=> ptKhop(r, d, bang))) : bang.dong.slice();
  }
  function ptCatO(v){ return (typeof v === 'string' && v.length > PT_KY_TU_O) ? v.slice(0, PT_KY_TU_O) + '…' : v; }

  function ptThongKe(bo, args){
    const bang = ptLayBang(bo, args.bang);
    const dong = ptLoc(bang, args.loc);
    const nhom = (Array.isArray(args.nhom_theo) ? args.nhom_theo : []).slice(0, 3).map(ma=> ptCot(bang, ma));
    const chiSo = (Array.isArray(args.chi_so) && args.chi_so.length ? args.chi_so : [{ phep:'dem' }]).slice(0, 6).map(c=>{
      const phep = ['dem','tong','trung_binh','nho_nhat','lon_nhat'].includes(c && c.phep) ? c.phep : 'dem';
      if(phep === 'dem') return { phep, ten:'so_dong' };
      const cot = ptCot(bang, c.cot);
      if((phep === 'tong' || phep === 'trung_binh') && cot.kieu !== 'so') throw new Error(`Cột "${cot.ma}" không phải cột số nên không tính ${phep} được.`);
      return { phep, cot, ten: `${phep}_${cot.ma}` };
    });
    const nhomMap = new Map();
    dong.forEach(r=>{
      const giaTri = nhom.map(c=> (r[c.ma] == null || r[c.ma] === '') ? '(trống)' : r[c.ma]);
      const k = JSON.stringify(giaTri);
      if(!nhomMap.has(k)) nhomMap.set(k, { giaTri, ds: [] });
      nhomMap.get(k).ds.push(r);
    });
    let ketQua = Array.from(nhomMap.values()).map(g=>{
      const o = {};
      nhom.forEach((c, i)=>{ o[c.ma] = g.giaTri[i]; });
      chiSo.forEach(cs=>{
        if(cs.phep === 'dem'){ o[cs.ten] = g.ds.length; return; }
        const vals = g.ds.map(r=> r[cs.cot.ma]).filter(v=> v !== '' && v != null);
        if(cs.cot.kieu === 'so'){
          const so = vals.map(Number).filter(n=> !isNaN(n));
          if(cs.phep === 'tong') o[cs.ten] = ptLam(so.reduce((a, b)=> a + b, 0));
          else if(cs.phep === 'trung_binh') o[cs.ten] = so.length ? ptLam(so.reduce((a, b)=> a + b, 0) / so.length) : null;
          else if(cs.phep === 'nho_nhat') o[cs.ten] = so.length ? Math.min(...so) : null;
          else o[cs.ten] = so.length ? Math.max(...so) : null;
        } else {
          const s = vals.map(String).sort();
          o[cs.ten] = s.length ? (cs.phep === 'nho_nhat' ? s[0] : s[s.length - 1]) : null;
        }
      });
      return o;
    });
    const theo = chiSo[0].ten;
    if(args.sap_xep === 'theo_nhom' && nhom.length) ketQua.sort((a, b)=> String(a[nhom[0].ma]).localeCompare(String(b[nhom[0].ma]), 'vi', { numeric:true }));
    else ketQua.sort((a, b)=> args.sap_xep === 'tang' ? (a[theo] || 0) - (b[theo] || 0) : (b[theo] || 0) - (a[theo] || 0));
    const soNhom = ketQua.length;
    ketQua = ketQua.slice(0, PT_NHOM_TOI_DA);
    return { bang: args.bang, soDongKhopDieuKien: dong.length, soNhom, ketQua,
      ghiChu: soNhom > ketQua.length ? `Chỉ trả về ${ketQua.length}/${soNhom} nhóm đầu — muốn xem tiếp hãy lọc hẹp hơn.` : undefined };
  }

  function ptLietKe(bo, args){
    const bang = ptLayBang(bo, args.bang);
    let dong = ptLoc(bang, args.loc);
    const cot = (Array.isArray(args.cot) && args.cot.length ? args.cot.map(ma=> ptCot(bang, ma)) : bang.cot).slice(0, 25);
    if(args.sap_xep_theo){
      const c = ptCot(bang, args.sap_xep_theo);
      const huong = args.thu_tu === 'giam' ? -1 : 1;
      dong = dong.slice().sort((a, b)=>{
        const x = a[c.ma], y = b[c.ma];
        if(x === '' || x == null) return 1;
        if(y === '' || y == null) return -1;
        return (c.kieu === 'so' ? (x - y) : String(x).localeCompare(String(y), 'vi', { numeric:true })) * huong;
      });
    }
    const gioiHan = Math.max(1, Math.min(PT_DONG_TOI_DA, parseInt(args.gioi_han, 10) || 50));
    const ra = [];
    let kyTu = 0;
    for(const r of dong.slice(0, gioiHan)){
      const o = {};
      cot.forEach(c=>{ o[c.ma] = ptCatO(r[c.ma]); });
      kyTu += JSON.stringify(o).length;
      if(kyTu > PT_KY_TU_TRA_VE) break;
      ra.push(o);
    }
    return { bang: args.bang, soDongKhopDieuKien: dong.length, soDongTraVe: ra.length, dong: ra,
      ghiChu: dong.length > ra.length ? `Còn ${dong.length - ra.length} dòng chưa trả về — lọc hẹp hơn hoặc dùng thong_ke_du_lieu để đếm/cộng.` : undefined };
  }

  const PT_SCHEMA_LOC = {
    type:'array',
    description:'Điều kiện lọc, mọi điều kiện đều phải đúng. Bỏ trống để lấy mọi dòng.',
    items:{
      type:'object',
      properties:{
        cot:{ type:'string', description:'Mã cột.' },
        phep:{ type:'string', enum: PT_PHEP, description:'"chua" = có chứa chữ; "trong" = bằng một trong các giá trị, ngăn cách bởi dấu |; "rong"/"khong_rong" = ô trống/có dữ liệu. Cột ngày: "=" so khớp đầu chuỗi (VD "2025" hoặc "2025-03").' },
        gia_tri:{ type:'string', description:'Giá trị so sánh. Số viết liền không dấu chấm (VD 50000000). Ngày dạng YYYY-MM-DD.' },
      },
      required:['cot','phep'],
    },
  };
  function ptKhaiCongCu(bo){
    const maBang = Object.keys(bo.bang);
    return [
      {
        name:'thong_ke_du_lieu',
        description:'Đếm, cộng tổng, tính trung bình, nhỏ nhất, lớn nhất trên một bảng dữ liệu của module (có thể lọc và gộp nhóm). Dùng mỗi khi cần một con số mà SỐ LIỆU TÓM TẮT chưa có — không tự cộng nhẩm.',
        parameters:{
          type:'object',
          properties:{
            bang:{ type:'string', enum: maBang, description:'Mã bảng.' },
            loc: PT_SCHEMA_LOC,
            nhom_theo:{ type:'array', items:{ type:'string' }, description:'Gộp nhóm theo các cột này (tối đa 3). Bỏ trống = tính chung một dòng.' },
            chi_so:{
              type:'array',
              description:'Các chỉ số cần tính (tối đa 6). Mặc định: đếm số dòng.',
              items:{ type:'object', properties:{
                phep:{ type:'string', enum:['dem','tong','trung_binh','nho_nhat','lon_nhat'] },
                cot:{ type:'string', description:'Mã cột (không cần với "dem").' },
              }, required:['phep'] },
            },
            sap_xep:{ type:'string', enum:['giam','tang','theo_nhom'], description:'Sắp theo chỉ số đầu tiên (giảm/tăng) hoặc theo tên nhóm. Mặc định giảm.' },
          },
          required:['bang'],
        },
      },
      {
        name:'liet_ke_du_lieu',
        description:'Lấy danh sách các dòng cụ thể của một bảng (có lọc, chọn cột, sắp xếp) — dùng khi cần biết đích danh ai/khoản nào, hoặc cần đọc nội dung chữ (khó khăn, kiến nghị, ghi chú…).',
        parameters:{
          type:'object',
          properties:{
            bang:{ type:'string', enum: maBang, description:'Mã bảng.' },
            loc: PT_SCHEMA_LOC,
            cot:{ type:'array', items:{ type:'string' }, description:'Chỉ lấy các cột này (bỏ trống = mọi cột). Nên chọn đúng cột cần để gọn.' },
            sap_xep_theo:{ type:'string', description:'Mã cột để sắp xếp.' },
            thu_tu:{ type:'string', enum:['tang','giam'] },
            gioi_han:{ type:'integer', description:`Số dòng tối đa, mặc định 50, tối đa ${PT_DONG_TOI_DA}.` },
          },
          required:['bang'],
        },
      },
    ];
  }
  function ptCongCu(bo){
    const tenBang = ma=> (bo.bang[ma] && bo.bang[ma].ten) || 'dữ liệu';
    const [khaiTk, khaiLk] = ptKhaiCongCu(bo);
    return [
      { khai: khaiTk, nhan: a=> `số liệu "${tenBang(a.bang)}"`, chay: async (a)=> ptThongKe(bo, a || {}) },
      { khai: khaiLk, nhan: a=> `danh sách "${tenBang(a.bang)}"`, chay: async (a)=> ptLietKe(bo, a || {}) },
    ];
  }
  function ptMoTaBang(bo){
    return Object.entries(bo.bang).map(([ma, b])=>
      `• Bảng "${ma}" — ${b.ten} (${b.dong.length} dòng)${b.moTa ? ': ' + b.moTa : ''}\n  Cột: ${b.cot.map(c=> `${c.ma} (${c.ten}${c.kieu === 'so' ? ', số' : c.kieu === 'ngay' ? ', ngày' : ''})`).join('; ')}`
    ).join('\n');
  }

  // =====================================================================
  // BỘ DỮ LIỆU TỪNG MODULE — mỗi hàm trả { bang, tomTat, boLoc, luuY }
  // =====================================================================

  // ---------- SỔ VAY VỐN ----------
  function ptTrangThaiVay(b){
    if(b.settled) return 'Đã tất toán';
    if(b.riskDebt) return b.badDebt ? 'Không thể trả nợ' : 'Nợ rủi ro đang xử lý';
    if(borrowerIsOverdueUnhandled(b)) return 'Quá hạn chưa xử lý';
    if(getBorrowerExtensions(b.id).length) return 'Đang gia hạn';
    return 'Trong hạn';
  }
  function ptBoLocSoVay(){
    const phan = [];
    const hamlets = state.config.hamlets || [];
    if(Array.isArray(state.filterHamlets) && state.filterHamlets.length < hamlets.length) phan.push(`${subAdminLabel()}: ${state.filterHamlets.join(', ') || '(không chọn)'}`);
    const pa = activeLoanProjects();
    if(Array.isArray(state.filterProjectIds) && state.filterProjectIds.length < pa.length) phan.push(`Phương án: ${pa.filter(p=> state.filterProjectIds.includes(p.id)).map(p=> p.name).join(', ') || '(không chọn)'}`);
    try{
      const fs = fundSourcesInUse();
      if(Array.isArray(state.filterFundSources) && state.filterFundSources.length < fs.length) phan.push(`Nguồn vay: ${state.filterFundSources.map(fundSourceDisplay).join(', ') || '(không chọn)'}`);
    }catch(e){}
    const mgrs = ensureDefaultManagers();
    if(Array.isArray(state.filterManagerIds) && state.filterManagerIds.length < mgrs.length) phan.push(`Người quản lý: ${mgrs.filter(m=> state.filterManagerIds.includes(m.id)).map(m=> m.name).join(', ') || '(không chọn)'}`);
    if(state.search) phan.push(`Tìm kiếm: "${state.search}"`);
    return phan.length ? phan.join('; ') : 'Không bật bộ lọc nào (đang xem toàn bộ).';
  }
  function ptBoSoVayVon(){
    const ten = {}; ensureDefaultManagers().forEach(m=>{ ten[m.id] = m.name; });
    const dong = (state.borrowers || []).filter(b=> !b.deleted).map(b=>{
      const exts = getBorrowerExtensions(b.id);
      const proj = projectOf(b);
      const han = exts.length ? exts[exts.length - 1].to : (proj ? proj.dueDate : b.dueDate);
      const dangVay = !b.settled && !b.riskDebt;
      const r = {
        ho_ten: b.name || '', dia_ban: b.hamlet || '', phuong_an: borrowerProjectName(b) || '',
        nguon_vay: fundSourceDisplay(b.fundSource || ''), nguoi_quan_ly: ten[b.managerId || 'chihoitruong'] || '',
        trang_thai: ptTrangThaiVay(b), so_tien_goc: ptSoHoa(b.principal), lai_suat: ptSoHoa(b.rate),
        ngay_vay: ptNgay(b.loanDate), han_tra: ptNgay(han), so_ngay_con_lai: '', so_lan_gia_han: exts.length,
        lai_quy_nay:'', so_quy_chua_dong_lai:'', tien_lai_chua_dong:'',
        nam_sinh: ptSoHoa(b.birthYear), nganh_nghe: b.industry || '', kha_nang_tra_no: b.repayAbility || '',
        nguoi_thua_ke: ptCoKhong(b.isHeir), ngay_tat_toan: b.settled ? ptNgay(b.settledAt) : '', ghi_chu: b.note || '',
      };
      if(dangVay){
        const d = rawDaysRemaining(han);
        if(d != null) r.so_ngay_con_lai = d;
        try{
          const disp = computeInterestPaymentBoxDisplay(b);
          const cur = borrowerCurrentQuarterBox(b);
          r.lai_quy_nay = cur ? (disp.paidKeys.has(cur.key) ? 'Đã đóng' : 'Chưa đóng') : '';
          r.so_quy_chua_dong_lai = disp.unpaidLines.length;
          r.tien_lai_chua_dong = Math.round(disp.unpaidTotal || 0);
        }catch(e){ console.warn('[Phân tích] Không tính được tiền lãi của 1 hộ vay:', e); }
      }
      return r;
    });
    const phuongAn = activeLoanProjects().map(p=> ({
      ten: p.name || '', tong_von: ptSoHoa(p.totalCapital), da_cho_vay: Math.round(projectDisbursedTotal(p.id) || 0),
      so_ho_tham_gia: projectParticipantCount(p.id), lai_suat: ptSoHoa(p.interestRate), ngay_giai_ngan: ptNgay(p.disburseDate),
      han_tra: ptNgay(p.dueDate), so_ngay_con_lai: (rawDaysRemaining(p.dueDate) == null ? '' : rawDaysRemaining(p.dueDate)),
      nguon_vay: fundSourceDisplay(p.fundSourceType || ''), von_chua_cho_vay: Math.round(projectInactiveAmountRaw(p) || 0),
    }));
    // Số liệu tóm tắt: dùng ĐÚNG hàm của bảng "Thống kê chi tiết theo Địa phương" trong module.
    const w = computeHamletRowDetailCols(null);
    const hang = [w].concat((state.config.hamlets || []).map(h=> computeHamletRowDetailCols(h)).filter(r=> r.P > 0));
    const tomTat = `Toàn ${w.hamletLabel}:
- Hộ vay đang hoạt động: ${w.B} hộ — tổng dư nợ ${ptTien(w.C)}
- Trong hạn: ${w.I} hộ (trong đó gần đến hạn ≤ 60 ngày: ${w.J}); Quá hạn chưa xử lý: ${w.K}; Đang gia hạn: ${w.L}
- Nợ rủi ro đang xử lý: ${w.M}; Không thể trả nợ: ${w.N}; Đã tất toán: ${w.O}; Tổng số hộ từ trước tới nay: ${w.P}
- Lãi ${w.qLabelN} (quý hiện tại): ${w.D} hộ đã đóng, ${w.E} hộ chưa đóng (${ptTien(w.F)})
- Hộ còn nợ lãi (quá khứ đến hiện tại): ${w.G} hộ — ${ptTien(w.H)}
- Lãi đã đóng: ${w.qLabelN} ${ptTien(w.H1)}; ${w.qLabelN1} ${ptTien(w.H2)}; ${w.qLabelN2} ${ptTien(w.H3)}; ${w.qLabelN3} ${ptTien(w.H4)}; năm ${w.yearN} ${ptTien(w.Y1)}; năm ${w.yearN1} ${ptTien(w.Y2)}
- Phương án vay đang có: ${phuongAn.length}

Theo từng ${subAdminLabelLower()} (dòng đầu là toàn ${adminLevelLabelLower()}):
${ptBangMd(['Địa bàn','Hộ đang vay','Dư nợ','Quá hạn','Gia hạn','≤60 ngày','Chưa đóng lãi quý này','Lãi chưa đóng (luỹ kế)','Nợ rủi ro','Đã tất toán'],
  hang.map(r=> [r.hamletLabel, r.B, ptTien(r.C), r.K, r.L, r.J, r.E, ptTien(r.H), r.M + r.N, r.O]))}`;
    return {
      bang: {
        khoan_vay: ptBang('Khoản vay (mỗi dòng một hộ vay)', 'gồm cả hộ đã tất toán và nợ rủi ro — phân biệt bằng cột trang_thai. Các cột lãi chỉ có ở khoản đang vay.', [
          ['ho_ten','Họ và tên'], ['dia_ban', subAdminLabel()], ['phuong_an','Phương án vay'], ['nguon_vay','Nguồn vay'],
          ['nguoi_quan_ly','Người quản lý'], ['trang_thai','Trạng thái: Trong hạn | Đang gia hạn | Quá hạn chưa xử lý | Nợ rủi ro đang xử lý | Không thể trả nợ | Đã tất toán'],
          ['so_tien_goc','Số tiền gốc (đ)','so'], ['lai_suat','Lãi suất %/năm','so'], ['ngay_vay','Ngày vay','ngay'],
          ['han_tra','Hạn trả hiện hành (đã tính gia hạn)','ngay'], ['so_ngay_con_lai','Số ngày còn lại tới hạn (âm = đã qua hạn)','so'],
          ['so_lan_gia_han','Số lần gia hạn','so'], ['lai_quy_nay','Lãi quý hiện tại: Đã đóng | Chưa đóng'],
          ['so_quy_chua_dong_lai','Số quý còn nợ lãi','so'], ['tien_lai_chua_dong','Tiền lãi chưa đóng luỹ kế (đ)','so'],
          ['nam_sinh','Năm sinh','so'], ['nganh_nghe','Ngành nghề SXKD'], ['kha_nang_tra_no','Khả năng trả nợ'],
          ['nguoi_thua_ke','Là người thừa kế khoản vay'], ['ngay_tat_toan','Ngày tất toán','ngay'], ['ghi_chu','Ghi chú'],
        ], dong),
        phuong_an: ptBang('Phương án vay đang có', '', [
          ['ten','Tên phương án'], ['tong_von','Tổng vốn (đ)','so'], ['da_cho_vay','Đã cho vay (đ)','so'], ['so_ho_tham_gia','Số hộ tham gia','so'],
          ['lai_suat','Lãi suất %/năm','so'], ['ngay_giai_ngan','Ngày giải ngân','ngay'], ['han_tra','Đến hạn','ngay'],
          ['so_ngay_con_lai','Số ngày còn lại','so'], ['nguon_vay','Nguồn vay'], ['von_chua_cho_vay','Số tiền còn lại không hoạt động (đ)','so'],
        ], phuongAn),
      },
      tomTat, boLoc: ptBoLocSoVay(),
      luuY: 'Nói về dư nợ, số hộ đang vay, hộ quá hạn… thì MẶC ĐỊNH chỉ tính khoản chưa tất toán (trang_thai khác "Đã tất toán"). Chỉ đưa hộ đã tất toán vào khi đồng chí hỏi về lịch sử (VD "năm ngoái tất toán bao nhiêu hộ").',
    };
  }

  // ---------- SỔ THU CHI LÃI QUỸ ----------
  function ptBoThuChiLai(){
    const capXa = adminLevelLabelLower();
    const nhanChi = e=> e.purpose === CAT_OTHER ? `Chi khác: ${e.purposeOther || '(chưa ghi rõ)'}` : categoryLabel(e.purpose);
    const tong = (from, to)=>{ const t = computeAcctTotals(from, to); return { thu3: Math.round(t.thu), thu: Math.round(t.xaNhan), chi: Math.round(t.chiTotal), ton: t.tonQuy, soChi: t.expenses.length }; };
    // 12 quý gần nhất (theo mốc quý đã cấu hình của đơn vị)
    let q = parseInt(todayBasedQuarterKey().replace('q', ''), 10), y = new Date().getFullYear();
    const dsQuy = [];
    for(let i = 0; i < 12; i++){ dsQuy.unshift({ q, y }); q--; if(q < 1){ q = 4; y--; } }
    const theoQuy = dsQuy.map(({ q, y })=>{
      const r = resolveQuarterDatesForYear('q' + q, y);
      const t = (r.from && r.to) ? tong(r.from, r.to) : { thu3:0, thu:0, chi:0, ton:0, soChi:0 };
      return { quy:`Quý ${q}/${y}`, nam:y, tu_ngay:r.from, den_ngay:r.to, lai_da_thu_ca_3_cap:t.thu3, thu_giu_lai:t.thu, chi:t.chi, chenh_lech:t.ton, so_khoan_chi:t.soChi };
    });
    const nam = n=>{ const a = resolveQuarterDatesForYear('q1', n), b = resolveQuarterDatesForYear('q4', n); return tong(a.from, b.to); };
    const yN = new Date().getFullYear();
    const namNay = nam(yN), namTruoc = nam(yN - 1), tatCa = tong('2000-01-01', todayStr());
    const khoanChi = (state.expenses || []).filter(e=> !e.deleted).map(e=> ({
      ngay: ptNgay(e.date), muc_chi: nhanChi(e), dia_ban: isCatHamlet(e.purpose) ? (e.hamlet || '') : '',
      so_tien: Math.round(ptSo(e.amount) || 0), quy_ap_dung: ptMangOn(e.quarters).map(x=> `Quý ${String(x.qk || '').replace('q', '')}/${x.year}`).join(', '),
      ghi_chu: e.note || '',
    })).sort((a, b)=> b.ngay.localeCompare(a.ngay));
    const theoMuc = {};
    khoanChi.forEach(k=>{ theoMuc[k.muc_chi] = (theoMuc[k.muc_chi] || 0) + k.so_tien; });
    let kyDangXem = '';
    try{
      const { from, to, quarterSet } = acctPeriodRange();
      const t = computeAcctTotals(from, to, quarterSet);
      kyDangXem = `Kỳ hạch toán đồng chí đang chọn trên màn hình (${from === '2000-01-01' ? 'từ trước tới nay' : `${fmtDate(from)} – ${fmtDate(to)}`}): thu ${ptTien(t.xaNhan)}, chi ${ptTien(t.chiTotal)}, tồn ${ptTien(t.tonQuy)}.`;
    }catch(e){}
    const dongTong = (ten, t)=> [ten, ptTien(t.thu3), ptTien(t.thu), ptTien(t.chi), ptTien(t.ton)];
    const tomTat = `"Thu" của sổ này = phần tiền lãi cấp ${capXa} được giữ lại (tính theo tỷ lệ phân bổ của từng khoản vay); phần thuộc Trung ương và cấp ${provinceLevelLabelLower()} không phải tiền của sổ. "Tồn" = Thu − Chi.
${ptBangMd(['Kỳ','Lãi đã thu (cả 3 cấp)',`Thu (cấp ${capXa} giữ lại)`,'Chi','Tồn'], [dongTong('Từ trước tới nay', tatCa), dongTong(`Năm ${yN}`, namNay), dongTong(`Năm ${yN - 1}`, namTruoc)])}
${kyDangXem}

Chi theo mục (từ trước tới nay):
${Object.entries(theoMuc).sort((a, b)=> b[1] - a[1]).map(([k, v])=> `- ${k}: ${ptTien(v)}`).join('\n') || '- (chưa có khoản chi nào)'}

Theo quý (12 quý gần nhất):
${ptBangMd(['Quý','Lãi đã thu (3 cấp)','Thu giữ lại','Chi','Chênh lệch'], theoQuy.map(r=> [r.quy, ptTien(r.lai_da_thu_ca_3_cap), ptTien(r.thu_giu_lai), ptTien(r.chi), ptTien(r.chenh_lech)]))}`;
    return {
      bang: {
        thu_chi_theo_quy: ptBang('Thu – chi theo quý (12 quý gần nhất)', '', [
          ['quy','Quý'], ['nam','Năm','so'], ['tu_ngay','Từ ngày','ngay'], ['den_ngay','Đến ngày','ngay'],
          ['lai_da_thu_ca_3_cap','Tiền lãi đã thu cả 3 cấp (đ)','so'], ['thu_giu_lai',`Thu — phần cấp ${capXa} giữ lại (đ)`,'so'],
          ['chi','Chi (đ)','so'], ['chenh_lech','Chênh lệch thu − chi (đ)','so'], ['so_khoan_chi','Số khoản chi','so'],
        ], theoQuy),
        khoan_chi: ptBang('Các khoản chi', '', [
          ['ngay','Ngày chi','ngay'], ['muc_chi','Mục chi'], ['dia_ban',`${subAdminLabel()} được trích về (nếu có)`],
          ['so_tien','Số tiền (đ)','so'], ['quy_ap_dung','Quý áp dụng'], ['ghi_chu','Ghi chú'],
        ], khoanChi),
      },
      tomTat, boLoc: kyDangXem || 'Không rõ kỳ đang chọn.',
      luuY: 'Khi so sánh các kỳ, nói rõ đang so "Thu giữ lại" hay "Lãi đã thu cả 3 cấp".',
    };
  }

  // ---------- HỒ SƠ HỘI VIÊN ----------
  function ptDongHoiVien(m, namNay){
    const ns = ptSo(m.birthYear);
    return {
      ho_ten: m.fullName || '', nam_sinh: isNaN(ns) ? '' : ns, tuoi: isNaN(ns) ? '' : namNay - ns, gioi_tinh: m.gender || '',
      dan_toc: m.ethnicity || '', ton_giao: m.religion || '', trinh_do_van_hoa: m.educationLevel || '',
      nam_vao_hoi: ptSoHoa(m.joinYear), nam_cap_the: ptSoHoa(m.cardYear), dia_ban: m.currentHamlet || '', noi_o_truoc_sap_nhap: m.oldHamlet || '',
      nong_cot: ptCoKhong(m.isCore), chuc_vu: m.position || '', dang_vien: m.partyMember || '',
      da_xoa_ten: ptCoKhong(!!m.removedDate), ngay_xoa_ten: ptNgay(m.removedDate), ly_do_xoa_ten: m.removedReason || '',
      vay_von_quy: m.loanLinked || '', dien_tich_ha: ptSoHoa(m.area), nganh_nghe: m.mainIndustry || '', thu_nhap_trieu: ptSoHoa(m.avgIncome),
      lao_dong: ptSoHoa(m.laborCount), to_hop_tac_htx: m.coopGroup || '', loai_hinh_sx: m.productionType || '', cay_con_chinh: m.mainCrop || '',
      quy_mo: m.scale || '', ung_dung_khkt: m.techLevel || '', san_pham: m.product || '', kenh_tieu_thu: m.salesChannel || '',
      danh_hieu_sxkd_gioi: m.goodFarmerTitle || '', muc_do_sinh_hoat: m.activityLevel || '', thuan_loi: m.advantage || '',
      kho_khan: m.difficulty || '', kien_nghi: m.proposal || '', nhan_xet_chi_hoi: m.chiHoiComment || '', de_xuat_voi_hoi: m.proposalToWard || '',
      can_xac_minh: m.needsVerify ? (m.needsVerifyNote || 'Có') : '', ghi_chu: m.note || '',
    };
  }
  function ptDem(ds, ham){ const o = {}; ds.forEach(x=>{ const k = ham(x) || '(chưa ghi)'; o[k] = (o[k] || 0) + 1; }); return Object.entries(o).sort((a, b)=> b[1] - a[1]); }
  function ptBoHoiVien(){
    const namNay = new Date().getFullYear();
    const ds = (state.members || []).filter(m=> !m.deleted);
    const dong = ds.map(m=> ptDongHoiVien(m, namNay));
    const st = computeMemberStats(ds);
    const pct = n=> st.total ? ` (${st.pct(n, st.total)}%)` : '';
    const nhomTuoi = ptDem(dong, r=> r.tuoi === '' ? '' : r.tuoi < 30 ? 'Dưới 30' : r.tuoi < 45 ? '30–44' : r.tuoi < 60 ? '45–59' : 'Từ 60 trở lên');
    const dongDem = (ten, arr)=> `- ${ten}: ${arr.slice(0, 12).map(([k, v])=> `${k} ${v}`).join('; ') || '(trống)'}`;
    const tomTat = `Tổng số hội viên đang có trong sổ: ${st.total} (trong đó đã xoá tên: ${dong.filter(r=> r.da_xoa_ten === 'Có').length})
- Sinh hoạt thường xuyên: ${st.active}${pct(st.active)}; Nòng cốt: ${st.core}${pct(st.core)}; Đảng viên: ${st.party}${pct(st.party)}; Đã cấp thẻ: ${st.carded}${pct(st.carded)}
- Nữ: ${st.female}; Nam: ${st.male}; Dân tộc thiểu số: ${st.ethnicMinorityTotal}; Có tôn giáo: ${st.religionTotal}
- Nông dân SXKD giỏi: cấp ${adminLevelLabelLower()} ${st.goodFarmer.ward}, cấp ${provinceLevelLabelLower()} ${st.goodFarmer.province}, cấp Trung ương ${st.goodFarmer.central}
${dongDem(`Theo ${subAdminLabelLower()}`, ptDem(dong, r=> r.dia_ban))}
${dongDem('Theo nhóm tuổi', nhomTuoi)}
${dongDem('Trình độ văn hoá', ptDem(dong, r=> r.trinh_do_van_hoa))}
${dongDem('Mức độ sinh hoạt', ptDem(dong, r=> r.muc_do_sinh_hoat))}
${dongDem('Ngành nghề chính', ptDem(dong, r=> r.nganh_nghe))}
- Số hội viên có ghi "Khó khăn": ${dong.filter(r=> r.kho_khan).length}; có "Kiến nghị": ${dong.filter(r=> r.kien_nghi).length}; có "Đề xuất với Hội": ${dong.filter(r=> r.de_xuat_voi_hoi).length}; cần xác minh thông tin: ${dong.filter(r=> r.can_xac_minh).length}`;
    const cot = [
      ['ho_ten','Họ và tên'], ['nam_sinh','Năm sinh','so'], ['tuoi','Tuổi (năm nay − năm sinh)','so'], ['gioi_tinh','Giới tính'],
      ['dan_toc','Dân tộc'], ['ton_giao','Tôn giáo'], ['trinh_do_van_hoa','Trình độ văn hoá (VD 9/12)'], ['nam_vao_hoi','Năm vào hội','so'],
      ['nam_cap_the','Năm cấp thẻ hội viên (trống = chưa cấp)','so'], ['dia_ban', `Nơi ở hiện nay (${subAdminLabelLower()})`], ['noi_o_truoc_sap_nhap','Nơi ở trước sáp nhập'],
      ['nong_cot','Hội viên nòng cốt'], ['chuc_vu','Chức vụ hiện nay'], ['dang_vien','Đảng viên'], ['da_xoa_ten','Đã xoá tên'],
      ['ngay_xoa_ten','Ngày xoá tên','ngay'], ['ly_do_xoa_ten','Lý do xoá tên'], ['vay_von_quy','Vay vốn Quỹ HTND'],
      ['dien_tich_ha','Diện tích sản xuất (ha)','so'], ['nganh_nghe','Ngành nghề SXKD chính'], ['thu_nhap_trieu','Thu nhập bình quân/năm (triệu đồng)','so'],
      ['lao_dong','Lao động tham gia SX','so'], ['to_hop_tac_htx','Tham gia tổ hợp tác/HTX'], ['loai_hinh_sx','Loại hình sản xuất'],
      ['cay_con_chinh','Cây trồng, vật nuôi chính'], ['quy_mo','Quy mô sản xuất'], ['ung_dung_khkt','Mức độ ứng dụng KH-KT'],
      ['san_pham','Sản phẩm tiêu biểu'], ['kenh_tieu_thu','Kênh tiêu thụ'], ['danh_hieu_sxkd_gioi','Đăng ký danh hiệu NDSXKD giỏi'],
      ['muc_do_sinh_hoat','Mức độ tham gia sinh hoạt Hội'], ['thuan_loi','Thuận lợi'], ['kho_khan','Khó khăn'], ['kien_nghi','Kiến nghị, đề xuất'],
      ['nhan_xet_chi_hoi','Nhận xét của Chi hội trưởng'], ['de_xuat_voi_hoi', `Đề xuất với Hội Nông dân ${adminLevelLabelLower()}`],
      ['can_xac_minh','Thông tin cần xác minh'], ['ghi_chu','Ghi chú'],
    ];
    return {
      bang: { hoi_vien: ptBang('Hội viên', 'mỗi dòng một hội viên (đã bỏ CCCD, số điện thoại).', cot, dong) },
      tomTat, boLoc: 'Phân tích trên toàn bộ hồ sơ hội viên.',
      luuY: 'Tổng hợp khó khăn/kiến nghị: dùng liet_ke_du_lieu lấy các cột kho_khan, kien_nghi, de_xuat_voi_hoi, dia_ban (lọc "khong_rong"), rồi gom thành các nhóm vấn đề, mỗi nhóm nêu số người và vài ý tiêu biểu.',
    };
  }

  // ---------- THỰC LỰC HỘI ----------
  function ptDongThucLuc(phamVi, ky, ngay, st, tay){
    tay = tay || {};
    return {
      pham_vi: phamVi, ky: ky || '', ngay_chot: ngay || '', tong_hoi_vien: st.total || 0, sinh_hoat_thuong_xuyen: st.active || 0,
      nong_cot: st.core || 0, dang_vien: st.party || 0, duoc_cap_the: st.carded || 0, nu: st.female || 0, nam: st.male || 0,
      dan_toc_thieu_so: st.ethnicMinorityTotal || 0, co_ton_giao: st.religionTotal || 0,
      sxkd_gioi_cap_co_so: (st.goodFarmer || {}).ward || 0, sxkd_gioi_cap_tinh: (st.goodFarmer || {}).province || 0, sxkd_gioi_cap_tw: (st.goodFarmer || {}).central || 0,
      so_ho_dan_cu: ptSoHoa(tay.households), so_ho_nong_dan: ptSoHoa(tay.farmHouseholds), so_ho_nd_co_hoi_vien: ptSoHoa(tay.farmHouseholdsWithMember),
      lao_dong_tren_18: ptSoHoa(tay.laborAbove18), chi_hoi_khu_dan_cu: ptSoHoa(tay.residentialGroupsCount), to_hoi_khu_dan_cu: ptSoHoa(tay.residentialTeamsCount),
      chi_hoi_nghe_nghiep: ptSoHoa(tay.professionalGroupsCount), to_hoi_nghe_nghiep: ptSoHoa(tay.professionalTeamsCount),
    };
  }
  const PT_COT_THUC_LUC = [
    ['pham_vi','Phạm vi'], ['ky','Kỳ chốt'], ['ngay_chot','Ngày chốt','ngay'], ['tong_hoi_vien','Số hội viên','so'],
    ['sinh_hoat_thuong_xuyen','Sinh hoạt thường xuyên','so'], ['nong_cot','Nòng cốt','so'], ['dang_vien','Đảng viên','so'],
    ['duoc_cap_the','Được cấp thẻ','so'], ['nu','Nữ','so'], ['nam','Nam','so'], ['dan_toc_thieu_so','Dân tộc thiểu số','so'],
    ['co_ton_giao','Có tôn giáo','so'], ['sxkd_gioi_cap_co_so','NDSXKD giỏi cấp cơ sở','so'], ['sxkd_gioi_cap_tinh','NDSXKD giỏi cấp tỉnh','so'],
    ['sxkd_gioi_cap_tw','NDSXKD giỏi cấp TW','so'], ['so_ho_dan_cu','Số hộ dân cư','so'], ['so_ho_nong_dan','Số hộ nông dân','so'],
    ['so_ho_nd_co_hoi_vien','Số hộ nông dân có hội viên','so'], ['lao_dong_tren_18','Lao động trên 18 tuổi','so'],
    ['chi_hoi_khu_dan_cu','Chi hội theo khu dân cư','so'], ['to_hoi_khu_dan_cu','Tổ hội theo khu dân cư','so'],
    ['chi_hoi_nghe_nghiep','Chi hội nghề nghiệp','so'], ['to_hoi_nghe_nghiep','Tổ hội nghề nghiệp','so'],
  ];
  function ptBoThucLuc(){
    const ds = (state.members || []).filter(m=> !m.deleted);
    const phamVi = ['__all__'].concat((state.config.hamlets || []).filter(h=> h !== 'Khác'));
    const hienTai = phamVi.map(sc=> ptDongThucLuc(strengthScopeLabel(sc), 'Hiện tại (tính từ hồ sơ hội viên)', todayStr(),
      computeMemberStats(sc === '__all__' ? ds : ds.filter(m=> m.currentHamlet === sc))));
    const lanChot = sortSnapshotsNewestFirst(state.strengthSnapshots || []).map(s=>
      ptDongThucLuc(strengthScopeLabel(s.hamlet), s.period, ptNgay(s.createdAt), s.computedSnapshot || {}, s.manualNumbers || {}));
    const chotToan = lanChot.filter(r=> r.pham_vi === strengthScopeLabel('__all__'));
    const soSanh = (a, b)=> a && b ? PT_COT_THUC_LUC.filter(([, , k])=> k === 'so').map(([ma, ten])=>{
      const x = a[ma], y = b[ma];
      if(x === '' || y === '' || x == null || y == null) return null;
      return `${ten}: ${y} → ${x} (${x - y >= 0 ? '+' : ''}${x - y})`;
    }).filter(Boolean).join('; ') : '';
    const scDangXem = state.strengthHamlet || '__all__';
    const tomTat = `Số liệu hiện tại tính từ Hồ sơ hội viên:
${ptBangMd(['Phạm vi','Hội viên','Sinh hoạt TX','Nòng cốt','Đảng viên','Cấp thẻ','Nữ','DTTS'], hienTai.map(r=> [r.pham_vi, r.tong_hoi_vien, r.sinh_hoat_thuong_xuyen, r.nong_cot, r.dang_vien, r.duoc_cap_the, r.nu, r.dan_toc_thieu_so]))}

Các lần chốt số liệu đã lưu: ${lanChot.length} (toàn ${adminLevelLabelLower()}: ${chotToan.length}).${chotToan[0] ? `\nLần chốt toàn ${adminLevelLabelLower()} mới nhất: ${chotToan[0].ky} (${fmtDate(chotToan[0].ngay_chot)}).` : ''}${chotToan[1] ? `\nSo với lần chốt trước (${chotToan[1].ky}): ${soSanh(chotToan[0], chotToan[1])}` : ''}`;
    return {
      bang: {
        hien_tai: ptBang('Thực lực hiện tại theo phạm vi', 'tính trực tiếp từ hồ sơ hội viên lúc này; các cột nhập tay (số hộ, chi hội…) chỉ có ở bảng lan_chot.', PT_COT_THUC_LUC, hienTai),
        lan_chot: ptBang('Các lần chốt số liệu đã lưu', 'mới nhất ở trên.', PT_COT_THUC_LUC, lanChot),
      },
      tomTat, boLoc: `Phạm vi đang chọn trên màn hình: ${strengthScopeLabel(scDangXem)}.`,
      luuY: 'So sánh theo thời gian dùng bảng lan_chot (cùng một phạm vi). Tỷ lệ % tự tính từ số liệu công cụ trả về, làm tròn 1 chữ số thập phân.',
    };
  }

  // ---------- THU – CHI NỘI BỘ ----------
  function ptBoThuChiNoiBo(){
    const cuaToi = ilAllLedgers(), chiaSe = ilSharedWithMeLedgers();
    const dsSo = cuaToi.concat(chiaSe);
    const dangMo = ilCurrentLedger();
    const so = [], khoan = [];
    dsSo.forEach(l=>{
      const thu = ilEntriesOfType(l, 'thu'), chi = ilEntriesOfType(l, 'chi');
      const tt = thu.reduce((s, e)=> s + (parseInt(e.amount, 10) || 0), 0), tc = chi.reduce((s, e)=> s + (parseInt(e.amount, 10) || 0), 0);
      so.push({ ten: l.name || '', noi_luu: chiaSe.includes(l) ? 'Được chia sẻ' : (l.storage === 'cloud' ? 'Đám mây' : 'Trên máy này'),
        tong_thu: tt, tong_chi: tc, con_lai: tt - tc, so_khoan_thu: thu.length, so_khoan_chi: chi.length, dang_mo: ptCoKhong(dangMo && dangMo.id === l.id) });
      thu.concat(chi).forEach(e=> khoan.push({
        so: l.name || '', loai: e.type === 'thu' ? 'Thu' : 'Chi', ngay: ptNgay(e.date), noi_dung: e.content || '',
        so_tien: parseInt(e.amount, 10) || 0, nguoi: e.person || '', ghi_chu: e.note || '', co_phu_luc: ptCoKhong(!!e.appendix),
      }));
    });
    const soDangMo = dangMo ? so.find(x=> x.dang_mo === 'Có') : null;
    const lonNhat = loai=> khoan.filter(k=> k.loai === loai && (!soDangMo || k.so === soDangMo.ten)).sort((a, b)=> b.so_tien - a.so_tien).slice(0, 5)
      .map(k=> `${k.noi_dung || '(không ghi nội dung)'} — ${ptTien(k.so_tien)}${k.ngay ? ' (' + fmtDate(k.ngay) + ')' : ''}`).join('; ');
    const tomTat = `${so.length} sổ (của đồng chí: ${cuaToi.length}, được chia sẻ: ${chiaSe.length}). Sổ "Trên máy này" chỉ đọc được trên đúng thiết bị đang dùng.
${ptBangMd(['Sổ','Nơi lưu','Tổng thu','Tổng chi','Còn lại','Khoản thu','Khoản chi'], so.map(x=> [x.ten + (x.dang_mo === 'Có' ? ' (đang mở)' : ''), x.noi_luu, ptTien(x.tong_thu), ptTien(x.tong_chi), ptTien(x.con_lai), x.so_khoan_thu, x.so_khoan_chi]))}
${soDangMo ? `\nĐồng chí đang mở sổ "${soDangMo.ten}". Khoản thu lớn nhất: ${lonNhat('Thu') || '(chưa có)'}.\nKhoản chi lớn nhất: ${lonNhat('Chi') || '(chưa có)'}.` : '\nĐồng chí đang ở màn hình danh sách sổ.'}`;
    return {
      bang: {
        so: ptBang('Các sổ thu – chi nội bộ', '', [
          ['ten','Tên sổ'], ['noi_luu','Nơi lưu'], ['tong_thu','Tổng thu (đ)','so'], ['tong_chi','Tổng chi (đ)','so'], ['con_lai','Còn lại (đ)','so'],
          ['so_khoan_thu','Số khoản thu','so'], ['so_khoan_chi','Số khoản chi','so'], ['dang_mo','Đang mở trên màn hình'],
        ], so),
        khoan_thu_chi: ptBang('Các khoản thu, chi', 'mỗi dòng một khoản; cột "so" là tên sổ chứa khoản đó.', [
          ['so','Tên sổ'], ['loai','Thu | Chi'], ['ngay','Ngày','ngay'], ['noi_dung','Nội dung'], ['so_tien','Số tiền (đ)','so'],
          ['nguoi','Người nộp/nhận'], ['ghi_chu','Ghi chú'], ['co_phu_luc','Có bảng phụ lục'],
        ], khoan),
      },
      tomTat, boLoc: soDangMo ? `Đang mở sổ "${soDangMo.ten}".` : 'Đang ở danh sách sổ.',
      luuY: soDangMo ? `Đồng chí đang mở sổ "${soDangMo.ten}" — mặc định phân tích sổ này (lọc cột "so"), trừ khi đồng chí hỏi về các sổ khác.` : 'Đồng chí đang ở danh sách sổ — mặc định so sánh các sổ với nhau.',
    };
  }

  // ---------- TẬP HUẤN BẰNG AI ----------
  const PT_HOC_VIEN_TTL = 60000;
  const ptBoNhoHocVien = {};
  async function ptHocVienCua(c){
    const mau = tnSampleById(c.id);
    if(mau || c.sample || isTourMode()) return mau ? tnDemoLearners(mau) : (c.sample ? tnDemoLearners(c) : []);
    const S = tnS();
    if(S.learnersFor === c.id && S.learnersLoaded && !S.learnersError) return S.learners || [];
    const daCo = ptBoNhoHocVien[c.id];
    if(daCo && Date.now() - daCo.at < PT_HOC_VIEN_TTL) return daCo.ds;
    const snap = await rtdb.ref(`training_learners/${c.id}`).once('value');
    const ds = (snap && snap.exists()) ? Object.values(snap.val() || {}).filter(x=> x && x.id) : [];
    ptBoNhoHocVien[c.id] = { at: Date.now(), ds };
    return ds;
  }
  async function ptBoTapHuan(){
    const S = tnS();
    const dsBai = (S.list || []).filter(c=> c && !c.deleted);
    const dangMo = S.view === 'editor' && S.editingId ? tnFind(S.editingId) : null;
    const can = dangMo ? [dangMo] : dsBai.slice(0, 20);
    const bai = [], hocVien = [], vuong = [];
    for(const c of can){
      let ds = [];
      try{ ds = await ptHocVienCua(c); }catch(e){ console.warn('[Phân tích] Không tải được kết quả học viên của bài', c.id, e); }
      const tenBaiHoc = {}; tnLessons(c).forEach(l=>{ tenBaiHoc[l.id] = l.title || ''; });
      const soBai = tnLessons(c).length, st = tnSettings(c);
      const dongHv = ds.map(L=>{
        const qz = L.quiz || null;
        const xong = Object.values(L.lessons || {}).filter(v=> v === 'done').length;
        const cv = ptMangOn(L.struggles);
        cv.forEach(x=> vuong.push({ bai: c.title || '', ho_ten: L.name || '', bai_hoc: tenBaiHoc[x.lesson] || '', noi_dung: x.text || '', luc: ptNgay(x.at) }));
        return {
          bai: c.title || '', ho_ten: L.name || '', nhom: L.group || '', trinh_do: (typeof TN_LEVELS !== 'undefined' && TN_LEVELS[L.level]) || '',
          so_bai_hoc_xong: xong, tong_so_bai_hoc: soBai, hoan_thanh: ptCoKhong(!!L.completedAt),
          ket_qua_kiem_tra: qz ? (qz.passed ? 'Đạt' : 'Chưa đạt') : 'Chưa làm', diem_cao_nhat: qz ? ptSoHoa(qz.best) : '', diem_lan_cuoi: qz ? ptSoHoa(qz.last) : '',
          so_lan_kiem_tra: qz ? (qz.attempts || 0) : 0, so_luot_trao_doi: L.turns || 0, bat_dau: ptNgay(L.startedAt), hoc_lan_cuoi: ptNgay(L.lastAt), so_cho_vuong: cv.length,
        };
      });
      dongHv.forEach(r=> hocVien.push(r));
      const coDiem = dongHv.filter(r=> r.diem_cao_nhat !== '');
      bai.push({
        ten: c.title || '', doi_tuong: c.audience || '', so_bai_hoc: soBai, so_cau_hoi: tnQuiz(c).length, diem_dat: st.passPercent,
        han_ket_thuc: ptNgay(c.closeAt), so_hoc_vien: dongHv.length, so_hoan_thanh: dongHv.filter(r=> r.hoan_thanh === 'Có').length,
        so_dat: dongHv.filter(r=> r.ket_qua_kiem_tra === 'Đạt').length,
        diem_trung_binh: coDiem.length ? ptLam(coDiem.reduce((s, r)=> s + r.diem_cao_nhat, 0) / coDiem.length) : '',
        so_cho_vuong: dongHv.reduce((s, r)=> s + r.so_cho_vuong, 0), la_bai_mau: ptCoKhong(!!(c.sample || tnSampleById(c.id))),
      });
    }
    const vuongTheoBaiHoc = ptDem(vuong, r=> r.bai_hoc ? `${r.bai} › ${r.bai_hoc}` : r.bai).slice(0, 10);
    const tomTat = `${dangMo ? `Đồng chí đang mở bài "${dangMo.title || ''}" — số liệu dưới đây chỉ của bài này.` : `Đồng chí đang ở danh sách bài tập huấn (${dsBai.length} bài${dsBai.length > can.length ? `, đã tải kết quả của ${can.length} bài gần nhất` : ''}).`}
${ptBangMd(['Bài','Học viên','Hoàn thành','Đạt kiểm tra','Điểm TB (cao nhất)','Chỗ vướng','Điểm đạt'], bai.map(b=> [b.ten, b.so_hoc_vien, b.so_hoan_thanh, b.so_dat, b.diem_trung_binh === '' ? '—' : b.diem_trung_binh, b.so_cho_vuong, b.diem_dat + '%']))}
${vuongTheoBaiHoc.length ? `\nPhần học viên vướng nhiều nhất: ${vuongTheoBaiHoc.map(([k, v])=> `${k} (${v} lần)`).join('; ')}` : '\nChưa ghi nhận chỗ vướng nào.'}`;
    return {
      bang: {
        bai_tap_huan: ptBang('Bài tập huấn', '', [
          ['ten','Tên bài'], ['doi_tuong','Đối tượng'], ['so_bai_hoc','Số phần bài học','so'], ['so_cau_hoi','Số câu kiểm tra','so'],
          ['diem_dat','Điểm đạt (%)','so'], ['han_ket_thuc','Hạn kết thúc','ngay'], ['so_hoc_vien','Số học viên','so'], ['so_hoan_thanh','Số hoàn thành','so'],
          ['so_dat','Số đạt kiểm tra','so'], ['diem_trung_binh','Điểm trung bình (lấy điểm cao nhất mỗi người)','so'], ['so_cho_vuong','Tổng số chỗ vướng','so'],
          ['la_bai_mau','Là bài mẫu minh hoạ'],
        ], bai),
        hoc_vien: ptBang('Học viên', 'mỗi dòng một học viên của một bài.', [
          ['bai','Tên bài'], ['ho_ten','Họ tên'], ['nhom','Nhóm/đơn vị'], ['trinh_do','Trình độ tự đánh giá'], ['so_bai_hoc_xong','Số phần đã học xong','so'],
          ['tong_so_bai_hoc','Tổng số phần','so'], ['hoan_thanh','Đã hoàn thành'], ['ket_qua_kiem_tra','Đạt | Chưa đạt | Chưa làm'],
          ['diem_cao_nhat','Điểm cao nhất (%)','so'], ['diem_lan_cuoi','Điểm lần cuối (%)','so'], ['so_lan_kiem_tra','Số lần làm bài','so'],
          ['so_luot_trao_doi','Số lượt trao đổi với trợ giảng','so'], ['bat_dau','Ngày bắt đầu','ngay'], ['hoc_lan_cuoi','Lần học cuối','ngay'], ['so_cho_vuong','Số chỗ vướng','so'],
        ], hocVien),
        cho_vuong: ptBang('Chỗ học viên còn vướng', 'trợ giảng AI ghi lại khi học viên hiểu sai/chưa rõ.', [
          ['bai','Tên bài'], ['ho_ten','Học viên'], ['bai_hoc','Phần bài học'], ['noi_dung','Chỗ vướng'], ['luc','Ngày','ngay'],
        ], vuong),
      },
      tomTat, boLoc: dangMo ? `Đang mở bài "${dangMo.title || ''}".` : 'Đang ở danh sách bài tập huấn.',
      luuY: 'Phân tích chỗ vướng: dùng liet_ke_du_lieu bảng cho_vuong, gom các ý giống nhau, chỉ ra phần bài học cần giảng lại và gợi ý cách giảng.',
    };
  }

  // =====================================================================
  // Danh sách module có "📊 Đánh giá tổng quan về dữ liệu" (chỉ module đã hoàn thiện, cần phân tích).
  // Module đã xong mà không có ở đây (Lịch công tác, Trung tâm dữ liệu…) thì ẩn lựa chọn 📊.
  // =====================================================================
  const PT_MODULE = {
    data: ptBoSoVayVon, expenses: ptBoThuChiLai, members: ptBoHoiVien,
    strength: ptBoThucLuc, internal: ptBoThuChiNoiBo, training: ptBoTapHuan,
  };
  function ptCoPhanTich(id){ return Object.prototype.hasOwnProperty.call(PT_MODULE, id); }
  function ptDanhSachModuleText(){
    return `Tính năng "📊 Đánh giá tổng quan về dữ liệu trong module …" (AI đọc và phân tích dữ liệu thật của module) hiện có ở: ${Object.keys(PT_MODULE).map(id=> `"${hdTenModule(id)}"`).join(', ')}.`;
  }
  async function ptBoDuLieu(id){
    if(!ptCoPhanTich(id)) throw new Error('Module này chưa có phân tích dữ liệu.');
    if(!state.config) throw new Error('Chưa mở mã xã/phường nào.');
    return await PT_MODULE[id]();
  }
  // Câu hỏi gợi ý — không cần tính cả bộ dữ liệu (nhẹ, gọi mỗi lần vẽ khung).
  function ptGoiY(id){
    if(id === 'internal'){
      return ilCurrentLedger()
        ? ['📊 Đánh giá tổng quan sổ đang mở', 'Các khoản chi lớn nhất', 'Chi tiêu tập trung vào những nội dung nào?', 'Thu chi theo từng tháng']
        : ['📊 Đánh giá tổng quan các sổ thu – chi', 'So sánh các sổ với nhau', 'Sổ nào chi nhiều nhất?', 'Các khoản chi lớn nhất'];
    }
    if(id === 'training'){
      const S = tnS();
      return S.view === 'editor' && S.editingId
        ? ['📊 Đánh giá tổng quan kết quả bài này', 'Học viên vướng ở phần nào nhiều nhất?', 'Ai chưa học xong, ai chưa đạt?', 'Gợi ý phần nào cần giảng lại']
        : ['📊 Đánh giá tổng quan các bài tập huấn', 'So sánh kết quả giữa các bài', 'Bài nào học viên vướng nhiều nhất?', 'Có bao nhiêu người chưa học xong?'];
    }
    const goiY = {
      data: ['📊 Đánh giá tổng quan tình hình cho vay', 'Hộ nào quá hạn, hộ nào sắp đến hạn trong 30 ngày tới?', `Dư nợ phân theo ${subAdminLabelLower()} và theo phương án vay`, 'Ai đang quản lý nhiều hộ, nhiều dư nợ nhất?', 'Nợ rủi ro, nợ không thể trả và các hộ đã gia hạn'],
      expenses: ['📊 Đánh giá tổng quan thu chi lãi quỹ', 'So sánh tiền thu lãi giữa các quý, các năm', 'Các khoản chi lớn nhất', 'Tồn quỹ hiện tại và xu hướng'],
      members: ['📊 Đánh giá tổng quan đội ngũ hội viên', 'Cơ cấu tuổi, giới tính, dân tộc, trình độ', `Hội viên theo ${subAdminLabelLower()}, hội viên nòng cốt, đảng viên`, 'Tổng hợp khó khăn và kiến nghị của hội viên'],
      strength: ['📊 Đánh giá tổng quan thực lực Hội', 'So sánh lần chốt số liệu mới nhất với lần trước', 'Chỉ tiêu nào tăng, chỉ tiêu nào giảm?', `So sánh thực lực giữa các ${subAdminLabelLower()}`],
    };
    return goiY[id] || [];
  }

  // Lời dặn hệ thống cho khung phân tích — dựng lại ở MỖI câu hỏi (số liệu luôn mới nhất).
  async function ptLoiDan(id, bo, cauHoi){
    const ten = hdTenModule(id);
    let mucLuc = '';
    try{ const kho = await aiLayKho(); mucLuc = aiMucLucHeThong({ ds: kho.ds.filter(x=> x.nguonMa === 'a') }); }
    catch(e){ console.warn('[Phân tích] Không nạp được mục lục:', e); }
    const donVi = `${adminLevelLabel()} ${(state.config && state.config.wardName) || ''}`.trim();
    const bay = new Date();
    return `Bạn tên là "Chàng Nông dân Thông minh", xưng "Chàng", LUÔN gọi người dùng là "đồng chí" (không gọi "bạn", "anh/chị"). Lúc này Chàng là TRỢ LÝ PHÂN TÍCH DỮ LIỆU của module "${ten}" trong phần mềm "Sổ tay Công tác Hội Nông dân", đơn vị: ${donVi}. Khung chat nằm cạnh màn hình module, đồng chí vừa xem số liệu vừa hỏi.

NGUYÊN TẮC BẮT BUỘC:
- MỌI con số lấy từ SỐ LIỆU TÓM TẮT bên dưới hoặc từ kết quả công cụ thong_ke_du_lieu / liet_ke_du_lieu. TUYỆT ĐỐI không bịa số, không tự cộng/đếm nhẩm nhiều số — cần tổng, đếm, trung bình mà tóm tắt chưa có thì gọi thong_ke_du_lieu; cần biết đích danh ai, khoản nào hoặc đọc nội dung chữ thì gọi liet_ke_du_lieu. Phép tính đơn giản trên 2–3 số (hiệu, tỷ lệ %) thì được tự làm.
- Cách trả lời: câu đầu nêu KẾT LUẬN CHÍNH; tiếp theo là số liệu (so sánh nhiều dòng thì dùng bảng Markdown); cuối cùng là NHẬN XÉT và ĐỀ XUẤT việc cần làm, thiết thực cho công tác Hội. Ngắn gọn, dễ hiểu, không lan man.
- "Đánh giá tổng quan": nêu bức tranh chung, điểm tốt, điểm cần lưu ý (rủi ro, chậm trễ, bất thường), 3–5 việc nên làm.
- Nhận xét phải có căn cứ từ số liệu; điều gì số liệu không cho biết thì nói rõ là không có dữ liệu.
- Chàng CHỈ ĐỌC dữ liệu, không sửa/xoá được gì. Đồng chí muốn sửa thì chỉ cách thao tác trên module.
- Dữ liệu đã cố ý bỏ CCCD, số điện thoại, số tài khoản, địa chỉ cụ thể — không hỏi đồng chí cung cấp những thông tin này.
- Số tiền viết dạng 1.250.000 đ. Ngày viết dạng ngày/tháng/năm.
- MẶC ĐỊNH phân tích TOÀN BỘ dữ liệu của module. Khi đồng chí nói "theo bộ lọc đang chọn" (hoặc tương tự) thì dùng BỘ LỌC TRÊN MÀN HÌNH bên dưới để lọc khi gọi công cụ.
- ${bo.luuY || ''}
- Câu hỏi về cách thao tác/sử dụng phần mềm: trả lời ngắn, rồi gợi ý bấm thẻ "💬 Hướng dẫn" ở đầu khung chat để được hướng dẫn kỹ hơn.
- Muốn xuất báo cáo ra file (Word/Excel/PDF/PowerPoint) thì làm theo hướng dẫn tạo file bên dưới (nếu có).

CHỈ TAY TRÊN MÀN HÌNH: khi muốn đồng chí bấm một nút ĐANG CÓ trong "Nút đang thấy" của NGỮ CẢNH MÀN HÌNH, thêm MỘT dòng ở cuối câu trả lời đúng cú pháp:
<<CHI:chữ đúng như trên nút>>
Hệ thống sẽ làm nút đó nhấp nháy; đồng chí KHÔNG nhìn thấy dòng này. Tối đa một thẻ mỗi câu trả lời.

HÔM NAY: ${bay.toLocaleDateString('vi-VN')} (${todayStr()}).

BỘ LỌC TRÊN MÀN HÌNH: ${bo.boLoc || '(không có)'}

SỐ LIỆU TÓM TẮT do phần mềm tính sẵn lúc ${bay.toLocaleTimeString('vi-VN', { hour:'2-digit', minute:'2-digit' })}:
${bo.tomTat}

CÁC BẢNG DỮ LIỆU — tra bằng công cụ (mã bảng, mã cột dùng đúng như dưới đây):
${ptMoTaBang(bo)}${mucLuc}
${(cauHoi && AI_HOI_TAO_FILE.test(String(cauHoi))) ? fileGenerationTrainingText() : ''}`;
  }
