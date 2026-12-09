  // =====================================================================
  // TRI THỨC CHO AI — Chat AI và Tuyên truyền không còn bị nhồi cả kho tài liệu vào MỖI lượt chat.
  //
  // 1) MỤC LỤC nhẹ: AI chỉ nhận danh sách tên tài liệu (Tri thức chung do Admin soạn, Bộ cá nhân và
  //    Bộ chung trong Trung tâm dữ liệu) kèm mã. Câu hỏi vu vơ thì AI trả lời luôn — không tốn token
  //    đọc tài liệu nào.
  // 2) CÔNG CỤ "doc_tai_lieu": khi câu hỏi cần tới tài liệu, AI tự gọi công cụ này với mã tài liệu
  //    phù hợp; trình duyệt đọc đúng tài liệu đó rồi gửi nội dung lại cho AI (function calling).
  // 3) GẮN THẺ tay: người dùng tự chọn tệp/thư mục ("🏷️ Gắn tài liệu"), nội dung được gửi kèm đúng
  //    tin nhắn đó — kể cả ảnh, PDF bản chụp mà công cụ tự đọc không đọc được.
  // Dưới câu trả lời hiện dòng "📚 Chàng đã đọc: …" để người dùng biết AI đã dựa vào tài liệu nào.
  // =====================================================================
  const AI_KHO_TTL = 120000;            // làm mới kho tối đa 2 phút/lần
  const AI_MUC_LUC_TOI_DA = 300;        // số dòng mục lục tối đa gửi cho AI
  const AI_DOC_MOI_TAI_LIEU = 30000;    // ký tự tối đa đọc từ 1 tài liệu
  const AI_DOC_MOI_LAN = 80000;         // tổng ký tự tối đa mỗi lần AI gọi công cụ đọc
  const AI_DOC_SO_TAI_LIEU = 5;         // số tài liệu tối đa mỗi lần AI gọi công cụ đọc
  const AI_THE_SO_TEP = 20;             // số tệp tối đa khi gắn thẻ (kể cả tệp trong thư mục)
  const AI_THE_KY_TU = 100000;          // tổng ký tự tối đa của các tài liệu gắn thẻ
  const AI_THE_BYTE = 12 * 1024 * 1024; // tổng dung lượng ảnh/PDF chụp gắn thẻ
  const AI_VONG_CONG_CU = 3;            // số lượt gọi AI tối đa cho 1 câu trả lời (kể cả lượt đọc tài liệu)

  const AI_CONG_CU_DOC = {
    name: 'doc_tai_lieu',
    description: 'Đọc toàn văn tài liệu trong MỤC LỤC TÀI LIỆU. Chỉ gọi khi câu hỏi thật sự cần thông tin nằm trong tài liệu; câu hỏi không liên quan tới tài liệu nào thì không gọi.',
    parameters: {
      type: 'object',
      properties: {
        ma: { type: 'array', items: { type: 'string' }, description: `Mã tài liệu (phần trong ngoặc vuông ở mục lục), tối đa ${AI_DOC_SO_TAI_LIEU} mã, chọn những tài liệu liên quan nhất.` },
      },
      required: ['ma'],
    },
  };

  let aiKhoCache = null, aiKhoCacheAt = 0, aiKhoDangTai = null;

  function aiKhoLamMoi(){ aiKhoCache = null; aiKhoCacheAt = 0; }

  async function aiDocCay(ref){
    if(!ref) return {};
    try{
      const snap = await ref.get();
      return snap && snap.exists() ? (snap.val() || {}) : {};
    }catch(e){ console.warn('[AI] Không đọc được một nguồn tài liệu:', e); return {}; }
  }
  function aiDuongDanNode(cay, n){
    const parts = []; let p = n && n.parentId; let guard = 0;
    while(p && cay[p] && guard++ < 20){ parts.unshift(cay[p].name || ''); p = cay[p].parentId; }
    return parts;
  }
  function aiLoaiTep(n){
    if(n.content != null && String(n.content).trim()) return 'text';
    if(typeof driveFileKind === 'function') return driveFileKind(n);
    return 'other';
  }
  const AI_NHAN_LOAI = { text:'văn bản', docx:'Word', xlsx:'Excel', pptx:'PowerPoint', pdf:'PDF', image:'ảnh' };

  // Gom mọi tài liệu AI có thể đọc thành 1 danh sách phẳng: { ma, nguon, ten, duongDan, loai, node, laThuMuc }.
  async function aiTaiKho(){
    const nguon = [];
    nguon.push({ ma:'a', ten:'Tri thức chung', cay: await aiDocCay(rtdb.ref('system_knowledge/tree')), loc: n=> n.type==='folder' || (n.type==='file' && String(n.content||'').trim()) });
    if(!state.previewMode && hasAuthenticatedIdentity()){
      const key = accountStorageKey();
      let cayCaNhan = {};
      try{ cayCaNhan = key ? await driveTreeForUser(rtdb.ref(`users/${key}/drive_resources`), 'personal') : {}; }
      catch(e){ console.warn('[AI] Không đọc được Bộ cá nhân:', e); }
      nguon.push({ ma:'c', ten:'Bộ cá nhân', cay: cayCaNhan, loc: n=> n.type==='folder' || n.type==='file' });
      const wid = wardId();
      if(wid){
        const cayChung = await aiDocCay(rtdb.ref(`communes/${wid}/drive_resources`));
        nguon.push({ ma:'x', ten:`Bộ chung ${adminLevelLabel()}`, cay: cayChung,
          loc: n=> (n.type==='folder' || n.type==='file') && drivePermissionForNode(n, cayChung, 'shared') !== 'none' });
      }
    }
    const ds = [];
    nguon.forEach(src=>{
      Object.entries(src.cay || {}).forEach(([id, n])=>{
        if(!n || n.deleted || !src.loc(n)) return;
        const laThuMuc = n.type === 'folder';
        ds.push({
          ma: `${src.ma}:${n.id || id}`, id: n.id || id, nguon: src.ten, ten: n.name || '(không tên)',
          duongDan: [src.ten].concat(aiDuongDanNode(src.cay, n)).concat([n.name || '(không tên)']).join(' › '),
          loai: laThuMuc ? 'folder' : aiLoaiTep(n), node: n, laThuMuc, cay: src.cay, nguonMa: src.ma,
        });
      });
    });
    ds.sort((a, b)=> a.duongDan.localeCompare(b.duongDan, 'vi'));
    const theoMa = {};
    ds.forEach(x=>{ theoMa[x.ma] = x; });
    return { ds, theoMa };
  }
  async function aiLayKho(){
    if(aiKhoCache && Date.now() - aiKhoCacheAt < AI_KHO_TTL) return aiKhoCache;
    if(aiKhoDangTai) return aiKhoDangTai;
    aiKhoDangTai = aiTaiKho().then(k=>{ aiKhoCache = k; aiKhoCacheAt = Date.now(); return k; })
      .finally(()=>{ aiKhoDangTai = null; });
    return aiKhoDangTai;
  }

  // Phần MỤC LỤC gắn vào lời dặn hệ thống. Không có tài liệu nào thì trả về chuỗi rỗng.
  function aiMucLucHeThong(kho){
    const tep = (kho && kho.ds || []).filter(x=> !x.laThuMuc);
    if(!tep.length) return '';
    const dong = tep.slice(0, AI_MUC_LUC_TOI_DA).map(x=>{
      const kb = x.node.size ? `, ~${Math.max(1, Math.round(x.node.size/1024))} KB` : (x.node.content ? `, ~${Math.max(1, Math.round(String(x.node.content).length/1000))}k ký tự` : '');
      const hdMod = x.nguonMa==='a' && x.cay ? hdModuleCuaNode(x.cay, x.node) : '';
      return `[${x.ma}] ${x.duongDan} (${AI_NHAN_LOAI[x.loai] || 'tệp'}${kb}${hdMod && hdTenModule(hdMod) ? `, hướng dẫn module "${hdTenModule(hdMod)}"` : ''})`;
    });
    const conLai = tep.length - dong.length;
    return `

===== MỤC LỤC TÀI LIỆU (chỉ có tên, CHƯA có nội dung) =====
Đây là các tài liệu đồng chí đọc được: "Tri thức chung" do Admin soạn (ưu tiên khi trả lời nghiệp vụ/hướng dẫn sử dụng), "Bộ cá nhân" là ghi chú/tài liệu riêng của chính người đang chat (ưu tiên cao nhất), "Bộ chung" là tài liệu chung của đơn vị.
- Khi câu hỏi CẦN thông tin nằm trong tài liệu (quy chế, hướng dẫn, số liệu, ghi chú riêng...), hãy gọi công cụ doc_tai_lieu với mã các tài liệu liên quan nhất TRƯỚC khi trả lời, rồi trả lời dựa trên nội dung đọc được.
- Câu chào hỏi, kiến thức chung, câu hỏi không liên quan tới tài liệu nào: trả lời luôn, KHÔNG gọi công cụ.
- Không bịa nội dung tài liệu khi chưa đọc. Tài liệu ảnh hoặc PDF bản chụp có thể không đọc được — khi đó mời người dùng bấm "🏷️ Gắn tài liệu" để gửi kèm.
${dong.join('\n')}${conLai > 0 ? `\n(… còn ${conLai} tài liệu khác không liệt kê — người dùng có thể tự gắn thẻ nếu cần)` : ''}`;
  }

  // ---- Đọc nội dung 1 tài liệu ----
  async function aiTaiNhiPhan(n){
    const src = n.localDataUrl || n.storageUrl || n.url;
    if(!src) throw new Error('Tài liệu không có tệp gốc.');
    if(n.localDataUrl && typeof driveDataUrlToArrayBuffer === 'function') return driveDataUrlToArrayBuffer(n.localDataUrl);
    const res = await fetch(src);
    if(!res.ok) throw new Error(`Không tải được tệp (HTTP ${res.status}).`);
    return await res.arrayBuffer();
  }
  function aiBufSangBase64(buf){
    const bytes = new Uint8Array(buf); let bin = '';
    for(let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  // Trả về { text } nếu đọc được chữ, hoặc { canGanThe:true, lyDo } nếu là ảnh/PDF chụp.
  async function aiDocChu(x){
    const n = x.node;
    if(n.content != null && String(n.content).trim()) return { text: String(n.content) };
    const loai = x.loai;
    if(loai === 'image') return { canGanThe:true, lyDo:'Đây là ảnh — AI chỉ xem được khi người dùng gắn thẻ tài liệu này.' };
    const buf = await aiTaiNhiPhan(n);
    if(loai === 'text') return { text: new TextDecoder('utf-8').decode(buf) };
    if(loai === 'docx'){ await loadOptionalLibrary('mammoth'); return { text: (await mammoth.extractRawText({ arrayBuffer: buf })).value || '' }; }
    if(loai === 'xlsx'){
      await loadOptionalLibrary('xlsx');
      const wb = XLSX.read(buf, { type:'array' });
      return { text: wb.SheetNames.map(t=> `--- Trang tính "${t}" ---\n${XLSX.utils.sheet_to_csv(wb.Sheets[t])}`).join('\n\n') };
    }
    if(loai === 'pptx') return { text: await tnPptxText(buf) };
    if(loai === 'pdf'){
      const kq = await tnPdfText(buf);
      const chu = (kq && kq.text) || '';
      if(chu.replace(/---\s*Trang \d+\s*---/g, '').replace(/\s+/g, '').length >= Math.max(80, ((kq && kq.pages) || 1) * 80)) return { text: chu };
      return { canGanThe:true, lyDo:'Đây là PDF bản chụp (scan) — AI chỉ đọc được khi người dùng gắn thẻ tài liệu này.' };
    }
    return { canGanThe:true, lyDo:'Định dạng tệp này AI chưa đọc được.' };
  }
  function aiCat(text, tran){
    text = String(text || '');
    return text.length > tran ? text.slice(0, tran) + '\n(… phần còn lại quá dài nên đã được lược bớt …)' : text;
  }

  // Thực thi công cụ doc_tai_lieu cho AI. Trả về { response, daDoc:[tên] }.
  async function aiThucThiDocTaiLieu(args, onDangDoc){
    const kho = await aiLayKho();
    const maDs = (Array.isArray(args && args.ma) ? args.ma : [args && args.ma]).filter(Boolean).map(String).slice(0, AI_DOC_SO_TAI_LIEU);
    const taiLieu = [], daDoc = [];
    let tong = 0;
    for(const ma of maDs){
      const x = kho.theoMa[ma];
      if(!x || x.laThuMuc){ taiLieu.push({ ma, loi:'Không có tài liệu mang mã này trong mục lục.' }); continue; }
      if(onDangDoc) onDangDoc(x.ten);
      try{
        const r = await aiDocChu(x);
        if(r.canGanThe){ taiLieu.push({ ma, ten: x.duongDan, loi: r.lyDo }); continue; }
        const conLai = AI_DOC_MOI_LAN - tong;
        if(conLai <= 500){ taiLieu.push({ ma, ten: x.duongDan, loi:'Đã đọc quá nhiều tài liệu trong lượt này.' }); continue; }
        const noiDung = aiCat(r.text, Math.min(AI_DOC_MOI_TAI_LIEU, conLai));
        tong += noiDung.length;
        taiLieu.push({ ma, ten: x.duongDan, noiDung });
        daDoc.push(x.ten);
      }catch(e){
        console.warn('[AI] Đọc tài liệu lỗi:', ma, e);
        taiLieu.push({ ma, ten: x.duongDan, loi:'Không đọc được tài liệu này (lỗi mạng hoặc tệp hỏng).' });
      }
    }
    return { response: { taiLieu }, daDoc };
  }

  // Gắn thẻ: đổi danh sách mã (tệp hoặc thư mục) thành nội dung gửi kèm tin nhắn.
  // Trả về { vanBan, attachments, daDoc, canhBao }.
  async function aiGiaiTheTaiLieu(maDs){
    const kq = { vanBan:'', attachments:[], daDoc:[], canhBao:[] };
    if(!maDs || !maDs.length) return kq;
    const kho = await aiLayKho();
    const tep = [], daCo = new Set();
    const them = (x)=>{ if(x && !x.laThuMuc && !daCo.has(x.ma)){ daCo.add(x.ma); tep.push(x); } };
    maDs.forEach(ma=>{
      const x = kho.theoMa[ma];
      if(!x){ kq.canhBao.push('Một tài liệu đã gắn thẻ không còn tồn tại.'); return; }
      if(!x.laThuMuc){ them(x); return; }
      // Thư mục: lấy mọi tệp nằm bên trong (kể cả thư mục con)
      kho.ds.forEach(y=>{
        if(y.laThuMuc || y.nguonMa !== x.nguonMa) return;
        let p = y.node.parentId, guard = 0;
        while(p && guard++ < 30){ if(p === x.id){ them(y); break; } p = y.cay[p] && y.cay[p].parentId; }
      });
    });
    if(tep.length > AI_THE_SO_TEP) kq.canhBao.push(`Chỉ đọc ${AI_THE_SO_TEP} tệp đầu tiên trong số ${tep.length} tệp đã gắn.`);
    let tongChu = 0, tongByte = 0;
    const khoi = [];
    for(const x of tep.slice(0, AI_THE_SO_TEP)){
      try{
        const r = await aiDocChu(x);
        if(!r.canGanThe){
          const conLai = AI_THE_KY_TU - tongChu;
          if(conLai <= 500){ kq.canhBao.push(`"${x.ten}" bị bỏ qua vì các tài liệu gắn kèm đã quá dài.`); continue; }
          const noiDung = aiCat(r.text, Math.min(AI_DOC_MOI_TAI_LIEU * 2, conLai));
          tongChu += noiDung.length;
          khoi.push(`----- [${x.duongDan}] -----\n${noiDung}`);
          kq.daDoc.push(x.ten);
          continue;
        }
        // Ảnh hoặc PDF bản chụp: gửi nguyên tệp cho AI xem.
        if(x.loai !== 'image' && x.loai !== 'pdf'){ kq.canhBao.push(`"${x.ten}": ${r.lyDo}`); continue; }
        const buf = await aiTaiNhiPhan(x.node);
        if(tongByte + buf.byteLength > AI_THE_BYTE){ kq.canhBao.push(`"${x.ten}" bị bỏ qua vì tổng dung lượng ảnh/PDF gắn kèm quá lớn.`); continue; }
        tongByte += buf.byteLength;
        const mime = x.loai === 'pdf' ? 'application/pdf' : (String(x.node.mimeType || '').split(';')[0] || 'image/jpeg');
        kq.attachments.push({ name: x.ten, mimeType: mime, base64: aiBufSangBase64(buf) });
        kq.daDoc.push(x.ten);
      }catch(e){
        console.warn('[AI] Đọc tài liệu gắn thẻ lỗi:', x.ma, e);
        kq.canhBao.push(`Không đọc được "${x.ten}".`);
      }
    }
    if(khoi.length) kq.vanBan = `\n\n[TÀI LIỆU NGƯỜI DÙNG GẮN KÈM TIN NHẮN NÀY — hãy đọc kỹ và dựa vào đây để trả lời]\n${khoi.join('\n\n')}`;
    if(kq.canhBao.length) kq.vanBan += `\n\n[Ghi chú hệ thống về tài liệu gắn kèm: ${kq.canhBao.join(' ')}]`;
    return kq;
  }

  // Gọi AI có MỤC LỤC + công cụ đọc tài liệu. opts như callAI, thêm:
  //   opts.coCongCu   : true để cho AI tự đọc tài liệu (lời dặn hệ thống đã có mục lục)
  //   opts.themVaoCuoi: chữ gắn thêm vào tin nhắn cuối (nội dung tài liệu gắn thẻ)
  //   opts.onDangDoc  : (tên) => void — báo "Chàng đang đọc …" lên giao diện
  //   opts.congCuRieng: [{ khai: khai báo công cụ, chay: async (args)=> kết quả, nhan: (args)=> chữ báo "đang đọc" }]
  //                     — công cụ riêng của từng tính năng (VD tra số liệu module ở 08d-phan-tich-du-lieu.js)
  //   opts.soVong     : số lượt gọi AI tối đa cho 1 câu trả lời (mặc định AI_VONG_CONG_CU)
  // Trả về { text, nguon, usage, daDoc:[tên tài liệu AI tự đọc] }.
  async function aiGoiCoTriThuc(messages, opts, onDelta){
    opts = opts || {};
    let ds = (messages || []).slice();
    if(opts.themVaoCuoi && ds.length){
      const cuoi = ds[ds.length - 1];
      ds[ds.length - 1] = Object.assign({}, cuoi, { text: (cuoi.text || '') + opts.themVaoCuoi });
    }
    const daDoc = [];
    const rieng = (opts.webSearch ? [] : (opts.congCuRieng || []));
    const soVong = Math.max(1, opts.soVong || AI_VONG_CONG_CU);
    for(let vong = 0; vong < soVong; vong++){
      const dsCongCu = (opts.coCongCu && !opts.webSearch ? [AI_CONG_CU_DOC] : []).concat(rieng.map(c=> c.khai));
      const dungCongCu = dsCongCu.length > 0;
      const kq = await callAI(ds, Object.assign({}, opts, { congCu: dungCongCu ? dsCongCu : null }), onDelta);
      const goi = (kq.parts || []).filter(p=> p && p.functionCall);
      if(!dungCongCu || !goi.length) return Object.assign({}, kq, { daDoc });
      if(vong === soVong - 1){
        if(kq.text) return Object.assign({}, kq, { daDoc });
        throw aiLoi('AI_KHONG_TRA_LOI', rieng.length
          ? 'Chàng tra cứu nhiều lượt mà chưa ra câu trả lời. Đồng chí hỏi cụ thể hơn một chút nhé.'
          : 'Chàng đọc tài liệu nhiều lượt mà chưa ra câu trả lời. Đồng chí hỏi cụ thể hơn, hoặc gắn thẻ đúng tài liệu cần đọc nhé.');
      }
      const phanHoi = [];
      for(const p of goi){
        const fc = p.functionCall;
        const congCu = rieng.find(c=> c.khai.name === fc.name);
        let response;
        if(fc.name === AI_CONG_CU_DOC.name){
          const r = await aiThucThiDocTaiLieu(fc.args || {}, opts.onDangDoc);
          r.daDoc.forEach(t=>{ if(!daDoc.includes(t)) daDoc.push(t); });
          response = r.response;
        } else if(congCu){
          try{
            if(opts.onDangDoc && congCu.nhan) opts.onDangDoc(congCu.nhan(fc.args || {}));
            response = await congCu.chay(fc.args || {});
          }catch(e){
            console.warn('[AI] Công cụ lỗi:', fc.name, e);
            response = { loi: 'Công cụ gặp lỗi: ' + String((e && e.message) || e).slice(0, 200) };
          }
        } else {
          response = { loi:'Không có công cụ này.' };
        }
        const fr = { name: fc.name, response };
        if(fc.id) fr.id = fc.id;
        phanHoi.push({ functionResponse: fr });
      }
      ds = ds.concat([{ role:'model', parts: goi }, { role:'user', parts: phanHoi }]);
      if(onDelta) onDelta('');
    }
    throw aiLoi('AI_KHONG_TRA_LOI', 'AI không trả về nội dung nào. Đồng chí thử lại nhé.');
  }

  // ---- Giao diện: thẻ tài liệu trên tin nhắn, dòng "Chàng đã đọc" ----
  function aiTheTinNhanHtml(m){
    let html = '';
    if(m && m.role === 'user' && Array.isArray(m.theTen) && m.theTen.length){
      html += `<div class="ai-bubble-attach">${m.theTen.map(t=>`<span class="ai-attach-chip ai-tag-chip">🏷️ ${escapeHtml(t)}</span>`).join('')}</div>`;
    }
    if(m && m.role === 'assistant' && Array.isArray(m.daDoc) && m.daDoc.length){
      html += `<div class="ai-da-doc">📚 Chàng đã đọc: ${m.daDoc.map(t=> escapeHtml(t)).join(', ')}</div>`;
    }
    return html;
  }
  function aiTheChoHtml(dsThe, thuocTinhXoa){
    if(!dsThe || !dsThe.length) return '';
    return dsThe.map((t, i)=>`<span class="ai-attach-chip ai-tag-chip">${t.laThuMuc ? '📁' : '🏷️'} ${escapeHtml(t.ten)} <button ${thuocTinhXoa}="${i}">✕</button></span>`).join('');
  }

  // Hộp chọn tài liệu để gắn thẻ. daChon: [{ma, ten, laThuMuc}] — onXong(danhSachMoi).
  async function aiMoChonTheTaiLieu(daChon, onXong){
    if(!aiCoTheDung()){ alert(AI_CAN_DANG_NHAP); return; }
    const wrap = document.createElement('div');
    wrap.className = 'modal-bg';
    wrap.style.zIndex = '700';
    wrap.innerHTML = `<div class="modal ai-tag-modal" role="dialog" aria-modal="true" aria-label="Gắn tài liệu cho AI"><div class="modal-body">
      <h3 style="margin-top:0;">🏷️ Gắn tài liệu cho Chàng đọc</h3>
      <p class="sub" style="margin-top:0;">Chọn tệp hoặc cả thư mục. Nội dung sẽ được gửi kèm tin nhắn kế tiếp của đồng chí (tối đa ${AI_THE_SO_TEP} tệp).</p>
      <input id="ai-tag-search" placeholder="Tìm theo tên…" style="width:100%; margin-bottom:10px;">
      <div id="ai-tag-list" class="ai-tag-list"><div class="sub">${waveTextHtml('Đang tải danh sách tài liệu…')}</div></div>
      <div style="display:flex; gap:10px; margin-top:14px;">
        <button class="btn btn-ghost" id="ai-tag-cancel" style="flex:1;">Huỷ</button>
        <button class="btn btn-primary" id="ai-tag-ok" style="flex:1;">Gắn thẻ</button>
      </div>
    </div></div>`;
    document.body.appendChild(wrap);
    const chon = new Map((daChon || []).map(t=> [t.ma, t]));
    const dong = ()=> wrap.remove();
    wrap.addEventListener('click', e=>{ if(e.target === wrap) dong(); });
    wrap.querySelector('#ai-tag-cancel').onclick = dong;
    wrap.querySelector('#ai-tag-ok').onclick = ()=>{ dong(); onXong(Array.from(chon.values())); };
    let kho;
    aiKhoLamMoi();
    try{ kho = await aiLayKho(); }catch(e){ kho = { ds:[], theoMa:{} }; }
    const listEl = wrap.querySelector('#ai-tag-list');
    const ve = ()=>{
      const q = (wrap.querySelector('#ai-tag-search').value || '').trim().toLowerCase();
      const ds = kho.ds.filter(x=> !q || x.duongDan.toLowerCase().includes(q));
      if(!ds.length){ listEl.innerHTML = `<div class="sub" style="padding:8px 0;">${kho.ds.length ? 'Không có tài liệu nào khớp.' : 'Chưa có tài liệu nào trong Tri thức chung, Bộ cá nhân hay Bộ chung.'}</div>`; return; }
      listEl.innerHTML = ds.slice(0, 500).map(x=>{
        const sau = x.duongDan.split(' › ').length - 2;
        return `<label class="ai-tag-row" style="padding-left:${8 + Math.max(0, sau) * 16}px;">
          <input type="checkbox" data-ai-tag="${escapeHtml(x.ma)}" ${chon.has(x.ma) ? 'checked' : ''}>
          <span>${x.laThuMuc ? '📁' : '📄'} ${escapeHtml(x.ten)}<span class="sub"> — ${escapeHtml(x.duongDan.split(' › ')[0])}</span></span>
        </label>`;
      }).join('');
      listEl.querySelectorAll('[data-ai-tag]').forEach(cb=>{
        cb.onchange = ()=>{
          const x = kho.theoMa[cb.dataset.aiTag];
          if(!x) return;
          if(cb.checked) chon.set(x.ma, { ma:x.ma, ten:x.ten, laThuMuc:x.laThuMuc });
          else chon.delete(x.ma);
        };
      });
    };
    wrap.querySelector('#ai-tag-search').oninput = ve;
    ve();
  }

  // Một lượt trả lời của Chat AI / Tuyên truyền: đọc các tài liệu người dùng gắn thẻ ở câu hỏi cuối
  // (nếu có), rồi gọi AI kèm mục lục + công cụ đọc tài liệu. Trả về { text, nguon, daDoc }.
  async function aiChayLuotTriThuc(lichSu, o){
    o = o || {};
    const cuoi = lichSu[lichSu.length - 1];
    let the = { vanBan:'', attachments:[], daDoc:[] };
    if(cuoi && cuoi.role === 'user' && Array.isArray(cuoi.theMa) && cuoi.theMa.length){
      if(o.onDangDoc) o.onDangDoc('các tài liệu đồng chí gắn kèm');
      the = await aiGiaiTheTaiLieu(cuoi.theMa);
    }
    const kq = await aiGoiCoTriThuc(lichSu, {
      tinhNang: o.tinhNang, system: o.system, signal: o.signal, webSearch: !!o.webSearch,
      attachments: (o.attachments || []).concat(the.attachments),
      themVaoCuoi: the.vanBan, coCongCu: !o.webSearch, gioiHanLichSu: AI_LICH_SU_CHAT, onDangDoc: o.onDangDoc,
      congCuRieng: o.congCuRieng, soVong: o.soVong,
    }, o.onDelta);
    const daDoc = the.daDoc.slice();
    (kq.daDoc || []).forEach(t=>{ if(!daDoc.includes(t)) daDoc.push(t); });
    return Object.assign({}, kq, { daDoc });
  }

  // Vẽ lại khung chat mà KHÔNG làm mất chữ đang gõ dở trong ô nhập (ô nhập không gắn với state).
  function aiVeLaiGiuChu(inputId, veLai){
    const el = document.getElementById(inputId);
    const giu = el ? el.value : '';
    veLai();
    const sau = document.getElementById(inputId);
    if(sau && giu){ sau.value = giu; if(typeof autoResizeTextarea === 'function') autoResizeTextarea(sau); }
  }
