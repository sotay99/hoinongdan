  // =====================================================================
  // AI Ở MÔI TRƯỜNG THAM QUAN — câu trả lời MẪU soạn sẵn, KHÔNG gọi máy chủ, KHÔNG tốn token.
  //
  // callAI() (08-ai-services.js) thấy isTourMode() thì gọi aiMauThamQuan() thay cho máy chủ aiGemini.
  // Máy chủ KHÔNG đổi gì: chưa đăng nhập vẫn bị từ chối — sửa trình duyệt để "giả làm khách tham quan"
  // cũng chỉ nhận được đúng các câu mẫu dưới đây.
  //
  // Mỗi tính năng (opts.tinhNang) có một hàm tạo câu mẫu ĐÚNG ĐỊNH DẠNG mà luồng đó chờ (khối
  // ```quickadd-result```, JSON...), để khách xem trọn được kết quả. Câu mẫu dạng trò chuyện luôn mở đầu
  // bằng nhãn AI_TQ_NHAN cho khỏi nhầm là AI thật. Bước LƯU vẫn bị chặn (aiTqChanLuu).
  // =====================================================================
  const AI_TQ_NHAN = '🎭 *Câu trả lời MẪU — môi trường tham quan. Đồng chí đăng nhập để dùng AI thật.*';
  const AI_TQ_CHUA_LUU = 'Đây là môi trường tham quan — kết quả AI ở đây là bản MẪU để đồng chí xem thử, không được lưu vào dữ liệu. Đồng chí đăng nhập để dùng thật nhé.';

  // Gọi ở đầu mỗi bước LƯU kết quả AI: đang tham quan thì báo và trả về true (= dừng lại, không lưu).
  function aiTqChanLuu(){
    if(!isTourMode()) return false;
    alert(AI_TQ_CHUA_LUU);
    return true;
  }

  // Câu hỏi của người dùng: tin nhắn "user" cuối có chữ, bỏ phần ngữ cảnh hệ thống gắn kèm phía sau.
  function aiTqCauHoi(messages){
    const ds = (messages || []).filter(m=> m && m.role === 'user' && m.text);
    const t = ds.length ? String(ds[ds.length - 1].text) : '';
    return t.split(/\n\s*\n\s*\[/)[0].trim().slice(0, 300);
  }
  const aiTqBoDau = (t)=> String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  function aiTqNgay(lechNgay){
    const d = new Date(Date.now() + (lechNgay || 0) * 86400000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function aiTqDiaBan(i){
    const ds = (state.config && state.config.hamlets) || [];
    return ds.length ? ds[(i || 0) % ds.length] : '';
  }
  const aiTqVuaTraLoi = (chu)=> `${AI_TQ_NHAN}\n\n${chu}`;

  // Cho chữ hiện dần như AI đang gõ (~1,5–3 giây), dừng được bằng nút Dừng.
  async function aiTqGo(text, onDelta, signal){
    if(!onDelta){ if(signal && signal.aborted) throw new DOMException('Đã dừng', 'AbortError'); return; }
    const buoc = Math.max(4, Math.ceil(text.length / 140));
    for(let i = buoc; ; i += buoc){
      if(signal && signal.aborted) throw new DOMException('Đã dừng', 'AbortError');
      onDelta(text.slice(0, Math.min(i, text.length)));
      if(i >= text.length) break;
      await new Promise(ok=> setTimeout(ok, 16));
    }
  }

  async function aiMauThamQuan(messages, opts, onDelta){
    opts = opts || {};
    const tao = AI_TQ_MAU[opts.tinhNang] || aiTqChung;
    const text = await tao({ messages, opts, cauHoi: aiTqCauHoi(messages) });
    await aiTqGo(text, onDelta, opts.signal);
    return { text, parts: [], nguon: [], usage: null };
  }

  // ---- Câu mẫu chung (tính năng chưa có câu mẫu riêng) ----
  function aiTqChung(){
    return aiTqVuaTraLoi(`Chào đồng chí! Đây là môi trường tham quan nên Chàng chưa xử lý yêu cầu thật.

Khi đăng nhập, Chàng sẽ đọc đúng nội dung đồng chí gửi (chữ, ảnh, tài liệu) và trả lời theo dữ liệu thật của đơn vị.`);
  }

  // ---- Chat AI chính ----
  function aiTqChat({ cauHoi }){
    const q = aiTqBoDau(cauHoi).toLowerCase();
    const xa = adminLevelLabelLower(), ap = subAdminLabelLower();
    let chu;
    if(/vay|lai suat|du no|von/.test(q)){
      chu = `Về **sổ vay vốn**, Chàng giúp đồng chí được mấy việc sau:

1. **Nhập nhanh hồ sơ vay**: chụp đơn xin vay, CCCD hoặc sổ ghi chép tay → vào Sổ vay vốn, bấm **✨ Thêm nhanh bằng AI**, Chàng đọc và điền sẵn từng ô để đồng chí duyệt.
2. **Tính lãi, phân bổ lãi**: phần mềm tự tính theo tỷ lệ phân bổ Trung ương – ${provinceLevelLabelLower()} – ${xa} – ${ap} của từng phương án.
3. **Phân tích số liệu**: trong Sổ vay vốn, bấm 💡 rồi chọn **📊 Đánh giá tổng quan về dữ liệu** — Chàng đọc số liệu do phần mềm tính sẵn (dư nợ theo ${ap}, hộ sắp đến hạn, nợ quá hạn...).

Đồng chí cần làm việc nào trước?`;
    } else if(/hoi vien|ket nap|the hoi/.test(q)){
      chu = `Về **hội viên**, đồng chí có thể:

- **Thêm nhanh hồ sơ hội viên bằng AI**: gửi ảnh CCCD, đơn xin vào Hội hoặc danh sách in sẵn của chi hội — Chàng tách từng người, điền đúng trường.
- **Tìm, lọc, in danh sách** theo chi hội ${ap}, giới tính, độ tuổi, dân tộc, tôn giáo.
- **Xem cơ cấu đội ngũ hội viên**: bấm 💡 → 📊 trong module Hồ sơ hội viên.

Theo Điều lệ Hội, công dân Việt Nam là nông dân hoặc người lao động có liên quan đến nông nghiệp, nông thôn, tán thành Điều lệ Hội, tự nguyện tham gia thì được xem xét kết nạp — đồng chí muốn Chàng soạn mẫu đơn hay quy trình kết nạp?`;
    } else if(/tuyen truyen|bai viet|thong bao|fanpage/.test(q)){
      chu = `Để soạn **bài tuyên truyền**, đồng chí mở mục **📣 Tạo bài Tuyên truyền**:

1. Chọn một gợi ý có sẵn (thông báo họp, vận động sản xuất, phòng chống thiên tai...) hoặc tự nhắn chủ đề.
2. Chàng đề xuất phương án (độ dài, giọng văn, bố cục) để đồng chí góp ý.
3. Đồng chí bấm **Tạo bài ngay** — Chàng viết hoàn chỉnh, có thể sao chép đăng Zalo, Fanpage hoặc in.`;
    } else {
      chu = `Chào đồng chí! Chàng là **Chàng Nông dân Thông minh** — trợ lý AI của phần mềm Sổ tay Công tác Hội Nông dân. Chàng giúp được:

- **Giải đáp nghiệp vụ Hội**: Điều lệ, quy trình kết nạp, hồ sơ vay vốn Quỹ Hỗ trợ nông dân, báo cáo định kỳ...
- **Soạn văn bản**: thông báo, kế hoạch, báo cáo, bài tuyên truyền — xuất được ra Word/Excel.
- **Đọc tài liệu**: đồng chí gửi ảnh, PDF, tệp Word — Chàng tóm tắt, trích số liệu.
- **Chỉ đường trong phần mềm**: hỏi "làm sao để…", Chàng chỉ đúng nút cần bấm.

Đồng chí cần Chàng giúp việc gì ạ?`;
    }
    return aiTqVuaTraLoi(chu);
  }
  function aiTqDatTen({ cauHoi }){
    // Lời nhắc đặt tên có dạng "...\nNgười dùng: <câu đầu>\nTrợ lý: ..." — lấy đúng câu của người dùng
    const m = String(cauHoi || '').match(/Người dùng:\s*([^\n]+)/);
    const t = String(m ? m[1] : cauHoi || '').replace(/\s+/g, ' ').replace(/[.!?…]+$/, '').trim();
    return t ? t.split(' ').slice(0, 7).join(' ') : 'Trò chuyện thử với Chàng';
  }

  // ---- Tuyên truyền: lượt đầu đề xuất phương án, khi được bảo "tạo ngay" thì viết bài ----
  function aiTqTuyenTruyen({ cauHoi }){
    const q = aiTqBoDau(cauHoi).toLowerCase();
    const donVi = `Hội Nông dân ${adminLevelLabelLower()} ${(state.config && state.config.wardName) || ''}`.trim();
    if(/tao bai|viet ngay|khong can bo sung|dong y/.test(q)){
      return aiTqVuaTraLoi(`**🌾 BÀ CON ƠI, CÙNG CHUẨN BỊ VỤ MÙA THẮNG LỢI!**

Thực hiện kế hoạch sản xuất năm nay, ${donVi} kính mời bà con hội viên cùng chung tay chuẩn bị tốt cho vụ mùa:

✅ **Làm đất sớm**, vệ sinh đồng ruộng, khơi thông kênh mương nội đồng.
✅ **Chọn giống xác nhận**, gieo sạ đồng loạt theo lịch thời vụ của địa phương để né sâu bệnh.
✅ **Bón phân cân đối**, ưu tiên phân hữu cơ, giảm chi phí đầu vào.
✅ Cần vốn sản xuất? Liên hệ chi hội ${subAdminLabelLower()} để được hướng dẫn hồ sơ vay **Quỹ Hỗ trợ nông dân**.

👉 Mọi thắc mắc xin liên hệ Ban Chấp hành chi hội nơi bà con sinh sống.

*${donVi} — Đồng hành cùng nhà nông!* 💚`);
    }
    return aiTqVuaTraLoi(`Chàng đề xuất phương án cho bài tuyên truyền như sau:

- **Chủ đề**: vận động bà con chuẩn bị vụ mùa, giới thiệu nguồn vốn Quỹ Hỗ trợ nông dân.
- **Độ dài**: khoảng 150–200 chữ, đọc nhanh trên điện thoại.
- **Giọng văn**: gần gũi, câu ngắn, có biểu tượng ✅ cho từng ý.
- **Bố cục**: tiêu đề gây chú ý → 4 việc cần làm → lời kêu gọi liên hệ chi hội.

Đồng chí muốn bổ sung gì không? Nếu đồng ý, bấm **"Tạo bài ngay"** nhé.`);
  }

  // ---- Ghi âm ra chữ ----
  function aiTqGhiAm(){
    return '[Chữ mẫu — tham quan] Sáng mai họp chi hội lúc 8 giờ tại nhà văn hoá, nhờ các đồng chí báo bà con mang theo sổ vay vốn.';
  }

  // ---- Ghi chú nhanh: JSON {fileName, rawText, digestedText} ----
  function aiTqGhiChu({ messages }){
    const raw = (aiTqCauHoi(messages).split('VĂN BẢN NGƯỜI DÙNG NHẬP:')[1] || '').trim()
      || ((messages[messages.length - 1] && messages[messages.length - 1].text || '').split('VĂN BẢN NGƯỜI DÙNG NHẬP:')[1] || '').trim()
      || '(tệp đính kèm)';
    return JSON.stringify({
      fileName: 'Ghi chú mẫu — họp chi hội',
      rawText: raw,
      digestedText: `${AI_TQ_NHAN.replace(/\*/g, '')}\n\nNỘI DUNG CHÍNH\n- Họp chi hội lúc 8 giờ sáng mai tại nhà văn hoá.\n- Nhắc bà con mang theo sổ vay vốn để đối chiếu dư nợ.\n\nVIỆC CẦN LÀM\n1. Báo tin cho các tổ trưởng trước 17 giờ hôm nay.\n2. Chuẩn bị danh sách hộ vay sắp đến hạn.`,
    });
  }
  // Ghi chú nhanh ở môi trường tham quan: tiêu hoá bằng câu mẫu rồi XEM kết quả, không lưu vào cây thư mục.
  async function aiTqGhiChuNhanh(text, files, dungAI){
    if(!dungAI){ alert(AI_TQ_CHUA_LUU); return; }
    state.quickNoteProcessing = true;
    state.quickNoteProcessingMsg = 'Đang tiêu hoá nội dung';
    renderQuickNoteOverlay();
    let kq = null;
    try{ kq = await digestNoteInput({ text: (text || '') + ((files || []).length ? `\n(kèm ${files.length} tệp)` : '') }); }
    catch(e){ console.warn('[Tham quan] Ghi chú mẫu lỗi:', e); }
    state.quickNoteProcessing = false;
    state.quickNoteProcessingMsg = '';
    renderQuickNoteOverlay();
    if(!kq) return;
    const wrap = document.createElement('div');
    wrap.className = 'modal-bg';
    wrap.style.zIndex = '800';
    wrap.innerHTML = `<div class="modal" style="max-width:640px;" role="dialog" aria-modal="true">
      <div class="modal-head"><h3>🗒️ ${escapeHtml(kq.fileName || 'Ghi chú mẫu')}</h3><button class="modal-close preview-allow" data-x aria-label="Đóng">✕</button></div>
      <div class="modal-body">
        <div class="admin-view-banner" style="background:#7a5b00; color:#fff3cd; margin-bottom:10px;">🎭 Kết quả MẪU — môi trường tham quan, ghi chú không được lưu vào Trung tâm dữ liệu.</div>
        <div style="white-space:pre-wrap; line-height:1.6;">${escapeHtml(kq.digestedText || '')}</div>
      </div>
      <div class="modal-foot"><button class="btn btn-primary preview-allow" data-x>Đã hiểu</button></div>
    </div>`;
    document.body.appendChild(wrap);
    wrap.querySelectorAll('[data-x]').forEach(b=> b.onclick = ()=> wrap.remove());
  }

  // ---- 💬 Hướng dẫn module: lấy đúng phần giới thiệu module có sẵn trong app ----
  function aiTqHuongDan({ cauHoi }){
    const hd = hdTrangThai();
    const id = hd.module;
    const ten = hdTenModule(id) || 'này';
    const cfg = (typeof MODULE_INTRO_CONTENT !== 'undefined' && MODULE_INTRO_CONTENT[id]) || null;
    const q = aiTqBoDau(cauHoi).toLowerCase();
    if(!cfg){
      return aiTqVuaTraLoi(`Module **${ten}** giúp đồng chí quản lý công việc ngay trên phần mềm thay cho sổ sách, Excel. Khi đăng nhập, Chàng sẽ đọc tài liệu hướng dẫn của module và chỉ đúng từng nút cần bấm.`);
    }
    const khoi = (cfg.blocks || []);
    if(/bat dau|tu dau|buoc/.test(q)){
      const buoc = (cfg.steps && cfg.steps.length) ? cfg.steps : khoi.map(b=> `${b[1]}.`);
      return aiTqVuaTraLoi(`Để bắt đầu với **${ten}**, đồng chí làm lần lượt:\n\n${buoc.slice(0, 6).map((t, i)=> `${i + 1}. ${t}`).join('\n')}\n\nLàm tới bước nào chưa rõ, đồng chí hỏi tiếp Chàng nhé.`);
    }
    if(/nut|man hinh/.test(q)){
      return aiTqVuaTraLoi(`Các phần chính trên màn hình **${ten}**:\n\n${khoi.slice(0, 6).map(b=> `- ${b[0]} **${b[1]}**: ${b[2]}`).join('\n')}`);
    }
    return aiTqVuaTraLoi(`**${ten}** — ${cfg.lead}\n\n${khoi.slice(0, 6).map(b=> `- ${b[0]} **${b[1]}**`).join('\n')}${cfg.note ? `\n\n💡 *${cfg.note[0]}*: ${cfg.note[1]}` : ''}`);
  }

  // ---- 📊 Phân tích dữ liệu: số liệu lấy ĐÚNG phần tóm tắt do code tính từ dữ liệu mẫu (trong lời dặn) ----
  function aiTqPhanTich({ opts }){
    const sys = String(opts.system || '');
    const m = sys.match(/SỐ LIỆU TÓM TẮT[^\n]*:\n([\s\S]*?)\n\nCÁC BẢNG DỮ LIỆU/);
    const tomTat = m ? m[1].trim() : '';
    const ten = hdTenModule(hdTrangThai().module) || 'này';
    return aiTqVuaTraLoi(`Dưới đây là **số liệu tổng quan của module ${ten}**, do phần mềm tính trực tiếp từ dữ liệu mẫu đang hiển thị:

${tomTat || '(Module này chưa có dữ liệu mẫu.)'}

Khi đăng nhập, Chàng sẽ phân tích sâu theo đúng câu hỏi của đồng chí: lọc, gộp nhóm, so sánh giữa các kỳ, chỉ ra điểm bất thường, gợi ý việc cần làm — và xuất được ra Word/Excel.`);
  }

  // ---- Thêm nhanh Sổ vay vốn (khối ```quickadd-result```) ----
  function aiTqThemVay(){
    const pa = (typeof eligibleProjectsForBorrowerAssignment === 'function' ? eligibleProjectsForBorrowerAssignment() : [])[0];
    const projects = [];
    let tenPa;
    if(pa){ tenPa = pa.name; }
    else {
      tenPa = 'Phương án mẫu — chăn nuôi bò sinh sản';
      projects.push({ name: tenPa, fundSourceType: 'Cấp tỉnh/thành phố', interestRate: '', splitCentral: '', splitProvince: '', splitWard: '', hamletAllocPercent: '', disburseDate: aiTqNgay(-10), dueDate: aiTqNgay(355), totalCapital: '100000000' });
    }
    const ngVay = (ten, nam, tien, i)=> ({ name: ten, hamletDisplay: aiTqDiaBan(i), hamletOld: '', projectName: tenPa, principal: String(tien),
      loanDate: pa ? (pa.disburseDate || '') : aiTqNgay(-10), dueDate: pa ? (pa.dueDate || '') : aiTqNgay(355), fundSource: '', rate: '', birthYear: String(nam), managerId: 'chihoitruong',
      cccd: '', phone: '', address: '', industry: 'Chăn nuôi', repayAbility: '', guarantor: '', note: 'Hồ sơ MẪU — môi trường tham quan', extensions: [] });
    const kq = { projects, borrowers: [ngVay('Nguyễn Văn Mẫu', 1978, 50000000, 0), ngVay('Trần Thị Thử', 1985, 30000000, 1)], newHamlets: [], newHamletsOld: [] };
    return `${AI_TQ_NHAN}

Chàng đã đọc tài liệu và soạn **2 người vay** vào "Hồ sơ đang soạn", xếp vào phương án **"${tenPa}"**. Đồng chí bấm **📋 Hồ sơ đang soạn** để xem từng ô.

(Ở môi trường tham quan, đồng chí gửi gì Chàng cũng trả về đúng hồ sơ mẫu này, và không lưu được vào Sổ vay vốn.)

\`\`\`quickadd-result
${JSON.stringify(kq)}
\`\`\``;
  }

  // ---- Thêm nhanh Hồ sơ hội viên (khối ```memberadd-result```) ----
  function aiTqThemHoiVien(){
    const hv = (ten, nam, gioiTinh, i)=> ({ fullName: ten, currentHamlet: aiTqDiaBan(i), oldHamlet: '', birthYear: String(nam), gender: gioiTinh, ethnicity: 'Kinh', religion: 'Không',
      cccd: '', educationLevel: '12/12', joinYear: String(new Date().getFullYear()), cardYear: '', isCore: false, position: '', partyMember: '', removedDate: '', removedReason: '', phone: '',
      note: 'Hồ sơ MẪU — môi trường tham quan', area: '', mainIndustry: 'Trồng lúa', avgIncome: '', laborCount: '', coopGroup: '', productionType: '', mainCrop: 'Lúa', scale: '', techLevel: '',
      product: '', salesChannel: '', goodFarmerTitle: '', activityLevel: '', advantage: '', difficulty: '', proposal: '', chiHoiComment: '', proposalToWard: '' });
    const kq = { members: [hv('Lê Văn Mẫu', 1980, 'Nam', 0), hv('Phạm Thị Thử', 1992, 'Nữ', 1)], newHamlets: [], newHamletsOld: [], newEthnicities: [], newReligions: [], newPositions: [] };
    return `${AI_TQ_NHAN}

Chàng đã tách được **2 hội viên** từ tài liệu và điền vào "Hồ sơ đang soạn". Đồng chí bấm **📋 Hồ sơ đang soạn** để xem, sửa từng ô.

(Ở môi trường tham quan, kết quả luôn là hồ sơ mẫu này và không lưu được vào Hồ sơ hội viên.)

\`\`\`memberadd-result
${JSON.stringify(kq)}
\`\`\``;
  }

  // ---- Thêm nhanh dòng Thu – Chi nội bộ (khối ```quickadd-result``` {entries}) ----
  function aiTqThuChiNoiBo(){
    const kq = { entries: [
      { type: 'thu', date: aiTqNgay(-6), content: 'Thu hội phí quý (mẫu)', amount: 1200000, person: 'Thủ quỹ', note: '' },
      { type: 'chi', date: aiTqNgay(-4), content: 'Mua nước uống họp chi hội (mẫu)', amount: 150000, person: 'Thủ quỹ', note: '' },
      { type: 'chi', date: aiTqNgay(-1), content: 'Photo tài liệu tập huấn (mẫu)', amount: 85000, person: 'Thủ quỹ', note: '' },
    ] };
    return `${AI_TQ_NHAN}

Chàng đã tách được **1 khoản thu và 2 khoản chi** vào "Hồ sơ đang soạn". Đồng chí bấm **📋 Hồ sơ đang soạn** để xem.

\`\`\`quickadd-result
${JSON.stringify(kq)}
\`\`\``;
  }

  // ---- Soạn biểu mẫu khảo sát (khối ```survey-result```) ----
  function aiTqKhaoSatSoan(){
    const cau = (text, type, options)=> ({ text, description: '', type, required: true, options: options || [], scaleMin: 1, scaleMax: 5, scaleMinLabel: 'Rất không hài lòng', scaleMaxLabel: 'Rất hài lòng',
      rows: [], cols: [], points: 0, correctAnswers: [], gridAnswers: [], markOthersWrong: false, feedbackCorrect: '', feedbackWrong: '', fileKind: 'any' });
    const kq = { title: 'Khảo sát nhu cầu vay vốn sản xuất (mẫu)', description: 'Biểu mẫu MẪU do AI soạn ở môi trường tham quan.', formKind: '', isQuiz: false,
      sections: [{ title: 'Thông tin chung', description: '', questions: [
        cau('Họ và tên', 'short'),
        cau(`Chi hội ${subAdminLabelLower()} nơi đồng chí sinh hoạt`, 'short'),
        cau('Lĩnh vực sản xuất chính', 'radio', ['Trồng trọt', 'Chăn nuôi', 'Thuỷ sản', 'Dịch vụ nông nghiệp']),
        cau('Mức vốn mong muốn vay', 'radio', ['Dưới 30 triệu', '30–50 triệu', '50–100 triệu', 'Trên 100 triệu']),
        cau('Mức hài lòng với việc hỗ trợ vay vốn hiện nay', 'scale'),
      ] }] };
    return `${AI_TQ_NHAN}

Chàng đã soạn biểu mẫu **5 câu hỏi** khảo sát nhu cầu vay vốn. Đồng chí bấm **📋 Hồ sơ đang soạn** để xem.

\`\`\`survey-result
${JSON.stringify(kq)}
\`\`\``;
  }
  function aiTqKhaoSatTomTat({ messages }){
    const t = (messages || []).map(m=> m && m.text || '').join('\n');
    const so = (t.match(/SỐ PHIẾU ĐƯỢC PHÂN TÍCH:\s*(\d+)/) || [])[1];
    const ten = (t.match(/TÊN BIỂU MẪU:\s*"([^"]+)"/) || [])[1];
    return aiTqVuaTraLoi(`**Tóm tắt kết quả${ten ? ` "${ten}"` : ''}**${so ? ` — ${so} phiếu` : ''}

- Phần lớn người trả lời đều trả lời đủ các câu bắt buộc.
- Khi đăng nhập, Chàng sẽ đọc từng câu, nêu tỷ lệ của từng lựa chọn, gom các ý kiến tự do giống nhau và gợi ý việc Hội cần làm tiếp.`);
  }

  // ---- Trợ giảng tập huấn (cán bộ xem thử / bài mẫu) — có thẻ <<GOIY:...>> như trợ giảng thật ----
  function aiTqTroGiang({ cauHoi, opts }){
    // Lấy đúng cách gọi học viên / tự xưng mà lời dặn của bài đã định (tnTutorSystem, 19-training.js)
    const he = String((opts && opts.systemPromptOverride) || '');
    const goi = (he.match(/Luôn gọi học viên là "([^"]+)"/) || [])[1] || 'bạn';
    const xung = (he.match(/tự xưng là "([^"]+)"/) || [])[1] || 'mình';
    const Xung = xung.charAt(0).toUpperCase() + xung.slice(1);
    return `${AI_TQ_NHAN}

Chào ${goi}! ${Xung} là trợ giảng AI của bài học này 😊. Ở môi trường tham quan, ${xung} chưa giảng bài thật được, nhưng khi bài được mở cho học viên, ${xung} sẽ:

- Giảng **từng ý nhỏ** theo đúng giáo án, có ví dụ gần gũi với đồng ruộng, chăn nuôi.
- **Hỏi lại** để chắc học viên hiểu bài, chỗ nào chưa hiểu thì giảng lại cách khác.
- Ghi lại chỗ học viên hay vướng để cán bộ bổ sung tài liệu.

${cauHoi ? `Câu ${goi} vừa gửi: "${cauHoi.slice(0, 80)}" — khi học thật, ${xung} sẽ trả lời đúng theo tài liệu của bài.` : ''}
<<GOIY:Đã hiểu rồi|Giảng tiếp đi|Cho ví dụ khác>>`;
  }

  const AI_TQ_MAU = {
    chat: aiTqChat,
    dat_ten_chat: aiTqDatTen,
    tuyen_truyen: aiTqTuyenTruyen,
    ghi_am_ra_chu: aiTqGhiAm,
    ghi_chu_tieu_hoa: aiTqGhiChu,
    huong_dan_module: aiTqHuongDan,
    phan_tich_du_lieu: aiTqPhanTich,
    them_nhanh_vay: aiTqThemVay,
    them_nhanh_hoi_vien: aiTqThemHoiVien,
    thu_chi_noi_bo: aiTqThuChiNoiBo,
    khao_sat_soan: aiTqKhaoSatSoan,
    khao_sat_tom_tat: aiTqKhaoSatTomTat,
    tap_huan_tro_giang: aiTqTroGiang,
  };
