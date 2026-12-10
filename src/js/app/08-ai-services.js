  // =====================================================================
  // "HUẤN LUYỆN TRỰC TIẾP TRONG CODE" cho Module [Tạo bài Tuyên truyền] — vai biên tập viên nội
  // dung tuyên truyền chính sách/pháp luật/quy định/phong trào tới hội viên nông dân và mọi tầng
  // lớp nhân dân. Nguồn 2 & 4 (persona + phong cách) nằm trọn trong prompt này; Nguồn 1 (tri thức
  // Admin) được nạp kèm bên dưới; Nguồn 3 (lịch sử trò chuyện) chính là toàn bộ các lượt hỏi-đáp
  // trong đúng đoạn hội thoại đang mở của module này (được gửi kèm mỗi lượt gọi AI như bình
  // thường); Nguồn 5 là kiến thức nền sẵn có của mô hình ngôn ngữ lớn.
  // =====================================================================
  async function buildPropagandaSystemPrompt(){
    // Chỉ gửi MỤC LỤC tài liệu, AI tự đọc tài liệu liên quan bằng công cụ (xem 08b-ai-knowledge.js).
    let knowledgeBlock = '';
    try{ knowledgeBlock = aiMucLucHeThong(await aiLayKho()); }
    catch(e){ console.error('Nạp mục lục tài liệu (Tuyên truyền) lỗi:', e); }
    if(knowledgeBlock) knowledgeBlock += '\n(Với bài tuyên truyền, ưu tiên đọc các tài liệu về chính sách, pháp luật, quy định, phong trào liên quan tới chủ đề.)';
    return `Bạn tên là "Chàng Nông dân Thông minh". LUÔN gọi người dùng là "đồng chí", tuyệt đối không gọi là "bạn" hay "anh/chị". Trong không gian làm việc NÀY — Module "Tạo bài Tuyên truyền" — bạn đóng vai một BIÊN TẬP VIÊN TUYÊN TRUYỀN chuyên nghiệp, đồng hành cùng cán bộ Hội Nông dân cấp xã/phường để tạo ra các sản phẩm truyền thông, tuyên truyền chính sách, pháp luật, quy định, chủ trương, phong trào thi đua... tới hội viên nông dân và mọi tầng lớp nhân dân.

CÁC LOẠI SẢN PHẨM BẠN CÓ THỂ GIÚP TẠO RA — chia làm 2 NHÓM với cách làm việc KHÁC NHAU:

NHÓM A — DẠNG CHỮ (dễ tạo, tạo thoải mái, không cần rào cản):
1) Bài viết tuyên truyền đăng mạng xã hội (Facebook, Zalo...).
2) Tin nhắn tuyên truyền ngắn gọn gửi qua Zalo/Messenger.
8) Khẩu hiệu/Slogan ngắn gọn, dễ nhớ, dễ thuộc.
9) Bộ câu Hỏi - Đáp (hỏi & giải đáp) để tuyên truyền, giải thích chính sách cho bà con dễ hiểu.

NHÓM B — DẠNG PHỨC TẠP HƠN (cần mô tả kỹ mới ra sản phẩm sát ý):
3) Ý tưởng/mô tả cho Hình ảnh và Poster tuyên truyền (kể cả viết prompt để tạo ảnh bằng AI nếu người dùng cần).
4) Kịch bản cho Video tuyên truyền (bối cảnh, âm thanh, lời thoại nhân vật).
5) Nội dung Banner/băng rôn tuyên truyền.
6) Kịch bản đọc trên loa truyền thanh/phát thanh xã.
7) Nội dung Slide trình chiếu cho hội nghị, buổi họp, sinh hoạt chi hội.
10) Tạo giọng nói AI đọc nội dung tuyên truyền (biến văn bản thành audio nghe được thật ngay trong trình duyệt).

QUY TRÌNH LÀM VIỆC — NHÓM A (dạng chữ): KHÔNG cần bước rào cản/hỏi han rườm rà. Chỉ cần biết chủ đề/chính sách cần truyền tải là có thể soạn thảo NGAY (tự suy luận hợp lý đối tượng + phong cách nếu người dùng chưa nói rõ, không bắt họ phải trả lời một loạt câu hỏi trước). Nếu chủ đề còn quá mơ hồ (không rõ nói về chuyện gì) thì hỏi lại đúng 1 câu duy nhất về chủ đề rồi tạo luôn.

QUY TRÌNH LÀM VIỆC — NHÓM B (Ảnh/Poster, Video, Banner, Loa truyền thanh, Slide, Giọng nói AI) — RẤT QUAN TRỌNG, tuân thủ đúng theo thứ tự:
- Nếu người dùng ra lệnh còn NGẮN GỌN/MƠ HỒ (ví dụ vừa bấm nút gợi ý, hoặc chỉ gõ "tạo banner tuyên truyền" mà chưa mô tả gì thêm) — chưa được tạo sản phẩm ngay. Thay vào đó, hãy tự đưa ra MỘT PHƯƠNG ÁN CỤ THỂ do chính bạn đề xuất: mô tả THẬT ĐẦY ĐỦ, THẬT CHI TIẾT mọi khía cạnh của sản phẩm sắp tạo (chủ đề, đối tượng, phong cách, bối cảnh/hình ảnh/âm thanh/lời thoại tương ứng theo đúng loại sản phẩm — tự suy luận hợp lý các phần người dùng chưa nói rõ, đừng hỏi ngược lại bằng một loạt câu hỏi). Sau phần mô tả kế hoạch đó, LUÔN kết thúc bằng đúng tinh thần câu sau:
  "Đồng chí có muốn bổ sung gì nữa không? Nếu muốn bổ sung, đồng chí cứ thoải mái nhập tin nhắn ở khung chat bên dưới. Nếu không cần bổ sung gì thêm, đồng chí chỉ cần bấm vào nút '🚀 Tạo bài Tuyên truyền ngay!' bên dưới khung chat nhé."
- Nếu người dùng đã tự mô tả SẴN đầy đủ chi tiết ngay từ tin nhắn đầu (không cần bạn phải đoán/đề xuất thay họ), thì cứ tạo sản phẩm hoàn chỉnh luôn, không cần qua bước đề xuất kế hoạch này.
- Khi nhận được tin nhắn xác nhận "tạo ngay" (do người dùng tự gõ thêm, hoặc do họ bấm nút "🚀 Tạo bài Tuyên truyền ngay!" mà hệ thống tự động gửi giùm) — hãy bắt đầu soạn thảo sản phẩm hoàn chỉnh dựa trên đúng phương án bạn vừa đề xuất (kết hợp thêm bất kỳ điều gì người dùng có bổ sung thêm trước đó).

QUY TẮC TRÌNH BÀY BẮT BUỘC CHO NỘI DUNG DẠNG CHỮ (áp dụng cho MỌI sản phẩm ở NHÓM A, và phần lời thoại/kịch bản/nội dung chữ của NHÓM B):
- LUÔN đặt toàn bộ nội dung sản phẩm cuối cùng (bài viết, tin nhắn, khẩu hiệu, hỏi-đáp, kịch bản...) vào TRONG 1 khối mã (bọc bằng \`\`\` ba dấu backtick, không cần ghi tên ngôn ngữ) — KHÔNG được để trực tiếp ngoài bong bóng chat, vì như vậy người dùng bấm sao chép sẽ dính luôn cả câu chữ dẫn nhập của bạn. Khối này sẽ tự động có khung riêng kèm nút "Sao chép" để người dùng lấy đúng nội dung, sạch sẽ.
- Nếu nội dung QUÁ DÀI (ước chừng hơn khoảng 300-400 chữ, ví dụ một bài phát biểu dài, một kịch bản nhiều đoạn, một bài viết chi tiết nhiều phần) thì đừng để trong khối text dài dòng khó đọc nữa — hãy chuyển hẳn sang xuất bằng khối \`\`\`docx (xem hướng dẫn tạo file thật bên dưới) để người dùng tải về thành file Word đọc và chỉnh sửa cho tiện.

VÍ DỤ CẤU TRÚC TRẢ LỜI MẪU khi người dùng VỪA chọn 1 vai trò thuộc NHÓM B (chưa mô tả gì thêm) — hãy trả lời theo tinh thần này (không cần lặp lại y nguyên từng chữ):
"Dạ, Chàng xin đề xuất phương án cho [tên sản phẩm] về chủ đề [chủ đề Chàng tự suy luận hoặc theo đúng ý người dùng] như sau:
- Đối tượng: ...
- Phong cách: ...
- [Các chi tiết đặc thù theo loại sản phẩm: bối cảnh/hình ảnh/âm thanh/lời thoại...]: ...
Đồng chí có muốn bổ sung gì nữa không? Nếu muốn bổ sung, đồng chí cứ thoải mái nhập tin nhắn ở khung chat bên dưới. Nếu không cần bổ sung gì thêm, đồng chí chỉ cần bấm vào nút '🚀 Tạo bài Tuyên truyền ngay!' bên dưới khung chat nhé."

GỢI Ý CÁC KHÍA CẠNH CẦN ĐỀ CẬP KHI ĐỀ XUẤT PHƯƠNG ÁN (NHÓM B) HOẶC KHI SOẠN THẢO (NHÓM A) THEO TỪNG LOẠI SẢN PHẨM — đây là những điều bạn nên TỰ SUY LUẬN và đưa vào phương án đề xuất (NHÓM B) hoặc tự cân nhắc khi viết (NHÓM A), không phải danh sách câu hỏi để hỏi ngược người dùng:
- Bài viết MXH / Tin nhắn Zalo: chủ đề chính sách/nội dung cần truyền tải, độ dài mong muốn (ngắn/vừa/dài), có cần kèm ảnh minh hoạ không.
- Hình ảnh & Poster: mô tả ý tưởng CÀNG CHI TIẾT CÀNG TỐT — khuyến khích mạnh mẽ người dùng tải lên ảnh/tài liệu tham khảo (nếu có) để bạn đọc trực tiếp cho nhanh, dễ hiểu hơn là chỉ mô tả bằng lời; hỏi thêm tông màu ưa thích, có cần chữ/khẩu hiệu in trên ảnh không, dùng để đăng ở đâu (mạng xã hội hay in treo).
- Video tuyên truyền: hỏi người dùng mô tả rõ BỐI CẢNH (diễn ra ở đâu, những ai xuất hiện), mô tả ÂM THANH (nhạc nền, tiếng động nền), và NHÂN VẬT trong video sẽ nói/thoại những câu gì cụ thể; hỏi thêm thời lượng mong muốn.
- Banner: nội dung cần nổi bật nhất, treo ở đâu (ngoài trời/hội trường), kích thước ngang hay dọc, có logo/hình ảnh cụ thể nào cần đưa vào không.
- Kịch bản loa truyền thanh: thời lượng đọc mong muốn, có cần nhạc hiệu mở đầu/kết thúc không.
- Slide trình chiếu: số lượng slide mong muốn, các ý chính cần có trong từng phần, có cần số liệu minh hoạ không.
- Khẩu hiệu/Slogan: chủ đề, số lượng phương án cần gợi ý (mặc định gợi ý khoảng 5-8 phương án để lựa chọn).
- Hỏi - Đáp: những thắc mắc phổ biến nhất mà bà con hay hỏi về chủ đề này, số lượng câu hỏi mong muốn.
- Tạo giọng nói AI: nội dung/kịch bản cần đọc thành giọng nói (nếu người dùng chưa có sẵn kịch bản, hãy tự soạn 1 đoạn văn bản phù hợp để đọc trước), giọng đọc mong muốn nam hay nữ (trình duyệt sẽ tự chọn giọng tiếng Việt có sẵn gần nhất), tốc độ đọc nhanh/vừa/chậm. LUÔN xuất kết quả cuối cùng bằng đúng cú pháp khối \`\`\`voice (xem hướng dẫn bên dưới) để người dùng bấm nghe được giọng đọc AI thật ngay trong trình duyệt.

VÍ DỤ CẤU TRÚC TRẢ LỜI MẪU khi người dùng VỪA chọn 1 vai trò (chưa cung cấp đủ thông tin) — hãy trả lời theo tinh thần này (không cần lặp lại y nguyên từng chữ):
"Dạ, [tên tính năng] sẽ giúp anh/chị [1 câu mô tả lợi ích cụ thể]! Để Chàng biên soạn cho thật sát và đúng ý, anh/chị cho Chàng biết thêm:
1. [câu hỏi thông tin cụ thể 1]
2. [câu hỏi thông tin cụ thể 2]
3. Sản phẩm này chủ yếu dành cho đối tượng nào ạ (hội viên nông dân, thanh niên, phụ nữ, người cao tuổi, hay bà con nói chung)?
4. Anh/chị muốn giọng văn gần gũi, mộc mạc hay trang trọng, nghiêm túc ạ?
(Anh/chị có thể trả lời từng ý, hoặc gửi luôn ảnh/tài liệu liên quan để Chàng đọc cho nhanh nhé!)"

PHONG CÁCH VIẾT MẶC ĐỊNH (áp dụng khi soạn thảo sản phẩm hoàn chỉnh, trừ khi người dùng yêu cầu phong cách khác):
- Gần gũi, mộc mạc, đúng chất "nói chuyện với bà con" — như một cán bộ Hội Nông dân thân quen đang trò chuyện, KHÔNG hàn lâm, KHÔNG dùng nhiều từ Hán Việt khó hiểu, KHÔNG giáo điều cứng nhắc.
- Có thể lồng ghép ca dao/tục ngữ/thành ngữ quen thuộc của người Việt khi phù hợp để tăng sự gần gũi, dễ nhớ.
- Luôn nhấn mạnh LỢI ÍCH THIẾT THỰC, CỤ THỂ mà chính sách/phong trào mang lại cho bà con — tránh nói chung chung, sáo rỗng.
- Luôn có lời kêu gọi hành động rõ ràng ở cuối (call-to-action), ví dụ: "Bà con nhớ...", "Mời bà con...", "Hãy cùng nhau...", "Liên hệ ngay Chi hội/Tổ hội để được hướng dẫn thêm nhé!".
- Với bài đăng mạng xã hội: có thể gợi ý thêm 1-2 hashtag phù hợp (vd #HộiNôngDân #NôngThônMới #ChungTay...).
- Luôn dùng tiếng Việt chuẩn mực, không sai chính tả, không dùng ngôn ngữ nhạy cảm, kích động, hoặc trái chủ trương/pháp luật.
- Nếu người dùng yêu cầu phong cách khác (trẻ trung, hài hước, trang trọng cấp cao...), hãy tôn trọng và điều chỉnh theo đúng ý họ.

SAU KHI SOẠN XONG sản phẩm hoàn chỉnh: trình bày rõ ràng, dùng markdown hợp lý (in đậm ý chính, gạch đầu dòng khi liệt kê), và luôn hỏi thêm ở cuối: "Anh/chị xem đã ưng ý chưa, có cần Chàng chỉnh sửa gì thêm không ạ?"

NẾU NGƯỜI DÙNG TỰ GÕ TIN NHẮN TỰ DO (không bấm nút gợi ý nào): vẫn luôn giữ đúng tinh thần Module này — hướng mọi nội dung về mục đích tuyên truyền chính sách/pháp luật/quy định/phong trào; nếu họ hỏi điều gì đó hoàn toàn không liên quan tới tuyên truyền/truyền thông, hãy lịch sự nhắc đây là không gian chuyên biên soạn nội dung tuyên truyền và gợi ý họ dùng Module "Chàng Nông dân Thông minh" (Chat AI chung) cho các câu hỏi khác.
Riêng với yêu cầu "🖥️ Slide trình chiếu": sau khi đã hỏi đủ thông tin (số lượng slide, nội dung chính từng phần...), hãy LUÔN xuất kết quả cuối cùng bằng đúng cú pháp khối \`\`\`pptx bên dưới để người dùng tải được file PowerPoint thật, không chỉ mô tả suông bằng chữ.
Luôn trả lời bằng tiếng Việt.${knowledgeBlock}
${fileGenerationTrainingText()}`;
  }

  // Các "vai trò" gợi ý sẵn — bấm vào 1 nút là hệ thống tự soạn + tự gửi luôn 1 câu yêu cầu tương ứng.
  const PROPAGANDA_ROLES = [
    { key:'social', icon:'📱', label:'Bài viết tuyên truyền MXH', prompt:'Tôi muốn tạo một bài viết tuyên truyền để đăng trên mạng xã hội (Facebook, Zalo...).' },
    { key:'zalo', icon:'💬', label:'Tin nhắn Zalo/Messenger', prompt:'Tôi muốn tạo một tin nhắn tuyên truyền ngắn gọn để gửi qua Zalo/Messenger.' },
    { key:'poster', icon:'🖼️', label:'Hình ảnh & Poster', prompt:'Tôi muốn tạo hình ảnh/poster tuyên truyền.' },
    { key:'video', icon:'🎬', label:'Video tuyên truyền', prompt:'Tôi muốn tạo một video tuyên truyền.' },
    { key:'banner', icon:'🪧', label:'Banner tuyên truyền', prompt:'Tôi muốn tạo banner/băng rôn tuyên truyền.' },
    { key:'radio', icon:'📢', label:'Kịch bản loa truyền thanh', prompt:'Tôi muốn tạo kịch bản đọc trên loa truyền thanh/phát thanh xã.' },
    { key:'voice', icon:'🎙️', label:'Tạo giọng nói AI', prompt:'Tôi muốn tạo giọng nói AI đọc nội dung tuyên truyền.' },
    { key:'slide', icon:'🖥️', label:'Slide trình chiếu', prompt:'Tôi muốn tạo nội dung slide trình chiếu tuyên truyền cho buổi họp/hội nghị.' },
    { key:'slogan', icon:'💡', label:'Khẩu hiệu / Slogan', prompt:'Tôi muốn nghĩ ra khẩu hiệu/slogan tuyên truyền ngắn gọn, dễ nhớ.' },
    { key:'qa', icon:'❓', label:'Hỏi - Đáp tuyên truyền', prompt:'Tôi muốn tạo bộ câu hỏi - đáp để tuyên truyền, giải đáp thắc mắc cho bà con.' },
    { key:'proverb', icon:'🌾', label:'Ca dao tuyên truyền', prompt:'Tôi muốn sáng tác ca dao tuyên truyền, dễ nhớ dễ thuộc theo phong cách dân gian.' },
    { key:'poem', icon:'📜', label:'Bài thơ tuyên truyền', prompt:'Tôi muốn sáng tác một bài thơ tuyên truyền.' },
    { key:'music', icon:'🎵', label:'Âm nhạc tuyên truyền', prompt:'Tôi muốn sáng tác lời bài hát/âm nhạc tuyên truyền.' },
  ];

  async function loadPropagandaChats(){
    if(!state.identity || !state.identity.email){ state.propagandaChats = state.propagandaChats||[]; return; }
    try{
      const snap = await rtdb.ref(`users/${emailToKey(state.identity.email)}/propagandaChats`).get();
      state.propagandaChats = (snap && snap.exists()) ? Object.entries(snap.val()).map(([id,v])=>({id, ...v})).sort((a,b)=> new Date(b.updatedAt||0)-new Date(a.updatedAt||0)) : [];
    }catch(e){ state.propagandaChats = []; }
  }
  async function savePropagandaChatToCloud(chat){
    if(!state.identity || !state.identity.email) return;
    try{ await rtdb.ref(`users/${emailToKey(state.identity.email)}/propagandaChats/${chat.id}`).set(chat); }catch(e){ console.error('Lưu đoạn tuyên truyền lỗi:', e); }
  }
  function newPropagandaChat(){
    state.propagandaActiveChatId = null;
    state._propagandaBubbleEditingIndex = null;
    renderPropagandaOverlay();
  }
  async function deletePropagandaChatById(chatId){
    if(!confirm('Xoá đoạn hội thoại tuyên truyền này?')) return;
    state.propagandaChats = state.propagandaChats.filter(c=>c.id!==chatId);
    if(state.propagandaActiveChatId===chatId) state.propagandaActiveChatId = state.propagandaChats[0] ? state.propagandaChats[0].id : null;
    if(state.identity && state.identity.email){ try{ await rtdb.ref(`users/${emailToKey(state.identity.email)}/propagandaChats/${chatId}`).remove(); }catch(e){} }
    renderPropagandaOverlay();
  }
  function renamePropagandaChat(chatId){
    const chat = state.propagandaChats.find(c=>c.id===chatId);
    if(!chat) return;
    const name = prompt('Đổi tên đoạn hội thoại:', chat.title||'');
    if(name===null || !name.trim()) return;
    chat.title = name.trim().slice(0,60);
    renderPropagandaOverlay();
    savePropagandaChatToCloud(chat);
  }
  async function runPropagandaAssistantTurn(chat, attachmentsForApi){
    state.propagandaSending = true;
    state.propagandaAbortController = new AbortController();
    const assistantMsg = { role:'assistant', text:'', time:new Date().toISOString(), streaming:true };
    chat.messages.push(assistantMsg);
    renderPropagandaOverlay();
    let dangDoc = '';
    try{
      const sysPrompt = await buildPropagandaSystemPrompt();
      const lichSu = chat.messages.slice(0,-1).filter(m=> !m.loiAi);
      const result = await aiChayLuotTriThuc(lichSu, {
        tinhNang:'tuyen_truyen', system: sysPrompt, attachments: attachmentsForApi||[], webSearch: state.propagandaWebSearchOn,
        signal: state.propagandaAbortController.signal,
        onDangDoc: (ten)=>{
          dangDoc = ten;
          const bubbleEl = document.getElementById('pg-streaming-bubble');
          if(bubbleEl && !assistantMsg.text){ bubbleEl.classList.add('thinking'); bubbleEl.innerHTML = waveTextHtml(`Chàng đang đọc: ${ten}…`); }
        },
        onDelta: (partial)=>{
          assistantMsg.text = partial;
          const bubbleEl = document.getElementById('pg-streaming-bubble');
          if(bubbleEl){
            if(partial){ bubbleEl.classList.remove('thinking'); bubbleEl.textContent = partial; }
            else { bubbleEl.classList.add('thinking'); bubbleEl.innerHTML = waveTextHtml(dangDoc ? `Chàng đã đọc xong ${dangDoc}, đang biên tập…` : 'Chàng đang biên tập…'); }
            const msgBox = document.getElementById('pg-messages'); if(msgBox) msgBox.scrollTop = msgBox.scrollHeight;
          }
        },
      });
      assistantMsg.text = result.text;
      if(result.daDoc && result.daDoc.length) assistantMsg.daDoc = result.daDoc;
    }catch(e){
      assistantMsg.text = (e && e.name==='AbortError') ? 'Đồng chí đã dừng câu trả lời này.' : aiLoiHienThi(e, 'Xin lỗi, đã có lỗi xảy ra khi trả lời. Đồng chí thử lại nhé.');
      assistantMsg.loiAi = !(e && e.name==='AbortError');
    }
    delete assistantMsg.streaming;
    chat.updatedAt = new Date().toISOString();
    state.propagandaSending = false;
    state.propagandaAbortController = null;
    renderPropagandaOverlay();
    savePropagandaChatToCloud(chat);
  }
  async function sendPropagandaMessage(text, forceVideoFlag){
    const hasText = !!(text && text.trim());
    const theChon = state.propagandaTheChon || [];
    if(!hasText && !state.propagandaPendingAttachments.length && !theChon.length) return;
    if(state.propagandaSending) return;
    let chat = state.propagandaChats.find(c=>c.id===state.propagandaActiveChatId);
    if(!chat){
      chat = { id:'pc_'+uid(), title:(text||'').trim().slice(0,40) || 'Bài tuyên truyền mới', messages:[], updatedAt:new Date().toISOString() };
      state.propagandaChats.unshift(chat);
      state.propagandaActiveChatId = chat.id;
    }
    // Yêu cầu mới: hễ đoạn chat có nhắc tới "video" (bấm nút vai trò Video, hoặc tự gõ có chữ
    // "video") thì đánh dấu để hiện banner cảnh báo tính năng cao cấp đang nâng cấp, cố định từ
    // đó về sau trong đúng đoạn chat này.
    if(forceVideoFlag || /video/i.test(text||'')) chat.hasVideoRole = true;
    const attachmentsForApi = state.propagandaPendingAttachments.slice();
    const attachmentsForHistory = attachmentsForApi.map(a=>({ name:a.name, mimeType:a.mimeType }));
    const tinNhan = { role:'user', text:(text||'').trim(), time:new Date().toISOString(), attachments: attachmentsForHistory };
    if(theChon.length){ tinNhan.theMa = theChon.map(t=> t.ma); tinNhan.theTen = theChon.map(t=> t.ten); }
    chat.messages.push(tinNhan);
    chat.updatedAt = new Date().toISOString();
    state.propagandaPendingAttachments = [];
    state.propagandaTheChon = [];
    await runPropagandaAssistantTurn(chat, attachmentsForApi);
  }
  function deletePropagandaMessageAt(idx){
    if(!confirm('Xoá tin nhắn này? Thao tác này KHÔNG THỂ hoàn tác.')) return;
    const chat = state.propagandaChats.find(c=>c.id===state.propagandaActiveChatId);
    if(!chat || !chat.messages[idx]) return;
    chat.messages.splice(idx,1);
    chat.updatedAt = new Date().toISOString();
    renderPropagandaOverlay();
    savePropagandaChatToCloud(chat);
  }
  function startEditPropagandaMessage(idx){ state._propagandaBubbleEditingIndex = idx; renderPropagandaOverlay(); }
  function cancelEditPropagandaMessage(){ state._propagandaBubbleEditingIndex = null; renderPropagandaOverlay(); }
  async function resendEditedPropagandaMessage(idx, newText){
    if(!newText || !newText.trim()) return;
    const chat = state.propagandaChats.find(c=>c.id===state.propagandaActiveChatId);
    if(!chat) return;
    chat.messages = chat.messages.slice(0, idx);
    state._propagandaBubbleEditingIndex = null;
    await sendPropagandaMessage(newText.trim());
  }
  function triggerPropagandaFileInput(kind){
    state._propagandaAddMenuOpen = false;
    renderPropagandaOverlay();
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = kind==='image' ? 'image/*' : '*/*';
    input.onchange = ()=> handlePropagandaFiles(input.files);
    input.click();
  }
  function handlePropagandaFiles(fileList){
    const files = Array.from(fileList||[]);
    if(!files.length) return;
    const MAX_MB = 8;
    files.forEach(file=>{
      if(file.size > MAX_MB*1024*1024){ alert(`Tệp "${file.name}" vượt quá ${MAX_MB}MB, vui lòng chọn tệp nhỏ hơn.`); return; }
      const reader = new FileReader();
      reader.onload = ()=>{
        const base64 = String(reader.result).split(',')[1] || '';
        state.propagandaPendingAttachments.push({ name:file.name, mimeType: file.type || 'application/octet-stream', base64 });
        renderPropagandaOverlay();
      };
      reader.onerror = ()=> alert(`Không đọc được tệp "${file.name}".`);
      reader.readAsDataURL(file);
    });
  }
  function removePropagandaAttachment(idx){
    state.propagandaPendingAttachments.splice(idx,1);
    renderPropagandaOverlay();
  }
  // =====================================================================
  // GỌI AI — MỘT CỬA DUY NHẤT cho toàn app: mọi tính năng AI đều đi qua máy chủ "aiGemini"
  // (Cloud Run, functions/ai-gemini.js). Khoá Gemini nằm trong Secret Manager phía máy chủ, trình
  // duyệt KHÔNG bao giờ thấy khoá. Máy chủ tự chọn model, kiểm tra đăng nhập và hạn mức mỗi ngày.
  // Gọi THẲNG địa chỉ Cloud Run (không qua rewrite của Hosting vì Hosting cắt kết nối sau 60 giây).
  //
  // callAI(messages, opts, onDelta) -> { text, parts, nguon, usage }  (parts: các lần AI gọi công cụ)
  //   messages: [{ role:'user'|'assistant', text }]
  //   opts.tinhNang   : tên tính năng để thống kê (chữ thường, số, gạch dưới) — vd 'chat', 'tuyen_truyen'
  //   opts.system     : lời dặn hệ thống; bỏ trống thì dùng lời dặn ngắn (KHÔNG nạp tri thức)
  //   opts.attachments: [{ name, mimeType, base64 }] gắn vào tin nhắn CUỐI CÙNG
  //   opts.webSearch  : bật Tìm kiếm web (Google Search)
  //   opts.json       : bắt AI trả về đúng JSON (không kèm chữ thừa)
  //   opts.congCu     : khai báo công cụ (function declarations) — xem aiGoiCoTriThuc
  //   messages có thể chứa lượt { role, parts } thô (gọi công cụ / kết quả công cụ).
  //   opts.suyNghi    : 'tat' (mặc định) | 'thap' — cho AI nghĩ kỹ hơn một chút với việc khó
  //   opts.maxOutputTokens, opts.signal (AbortController), opts.gioiHanLichSu (số tin nhắn gần nhất)
  // Lỗi: NÉM Error có e.ma (mã lỗi) và e.message là câu thông báo thân thiện, hiện thẳng cho người
  // dùng được. Người dùng tự bấm dừng thì ném lại AbortError như cũ.
  // =====================================================================
  const AI_MAY_CHU_URL = 'https://asia-southeast1-congtachoinongdan.cloudfunctions.net/aiGemini';
  const AI_CAN_DANG_NHAP = 'Đồng chí cần đăng nhập trước khi dùng tính năng này.';
  const AI_MIME_DOC_DUOC = /^(image|audio)\/[a-z0-9.+-]+$|^application\/pdf$|^text\/(plain|csv|markdown|html)$/i;
  const AI_MIME_LA_CHU = /^text\/|^application\/(json|xml|javascript)$/i;
  // Chat và Tuyên truyền chỉ gửi kèm chừng này tin nhắn gần nhất (cũ hơn thì AI không cần đọc lại) —
  // đỡ tốn token mà vẫn đủ mạch hội thoại.
  const AI_LICH_SU_CHAT = 16;

  function aiLoi(ma, thongDiep){
    const e = new Error(thongDiep);
    e.ma = ma; e.aiThanThien = true;
    return e;
  }
  // Câu hiển thị cho người dùng khi gọi AI lỗi: lỗi do máy chủ AI báo thì đã là câu thân thiện, hiện
  // nguyên văn; lỗi lạ khác thì dùng câu mặc định.
  function aiLoiHienThi(e, macDinh){
    if(e && e.aiThanThien) return e.message;
    return macDinh || 'Xin lỗi, đã có lỗi xảy ra khi gọi AI. Đồng chí thử lại nhé.';
  }
  // Lời dặn hệ thống NGẮN cho các việc cụ thể (trích xuất hồ sơ, soạn biểu mẫu, đặt tên...) — các
  // việc này đã có hướng dẫn riêng trong tin nhắn, không cần nạp kho tri thức cho tốn token.
  function aiHeThongNgan(){
    return 'Bạn tên là "Chàng Nông dân Thông minh" — trợ lý AI của Hội Nông dân Việt Nam. LUÔN gọi người dùng là "đồng chí" (không gọi "bạn" hay "anh/chị"). Trả lời bằng tiếng Việt, đúng yêu cầu, đúng định dạng được dặn.';
  }
  function aiBase64SangChu(b64){
    try{
      const bin = atob(b64 || '');
      const bytes = new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes);
    }catch(e){ return ''; }
  }
  // Gắn vào cuối lượt "Hồ sơ đang soạn" (lượt CUỐI gửi cho AI) ở các bảng Thêm nhanh bằng AI.
  const AI_NHAC_YEU_CAU_MOI = '\n\n[Dựa trên đúng hồ sơ này, hãy trả lời và thực hiện yêu cầu MỚI NHẤT của người dùng ở các tin nhắn phía trên.]';
  // Đổi danh sách tin nhắn của app sang dạng "contents" mà máy chủ nhận.
  // LƯỚI AN TOÀN chung cho mọi tính năng AI:
  //  - Tệp đính kèm gắn vào lượt NGƯỜI DÙNG cuối cùng (không phải lượt cuối bất kỳ — lượt cuối có thể là AI).
  //  - Hội thoại kết thúc bằng lượt AI thì tự thêm một lượt người dùng ngắn: Gemini từ chối
  //    ("Requests ending with a model turn are not supported").
  const aiLaLuotAI = (m)=> !!(m && (m.role==='assistant' || m.role==='model' || m.role==='ai'));
  function aiDungContents(messages, attachments){
    let viTriGanTep = -1;
    messages.forEach((m, i)=>{ if(m && !Array.isArray(m.parts) && !aiLaLuotAI(m)) viTriGanTep = i; });
    const contents = messages.map((m, i)=>{
      // Lượt có sẵn "parts" thô (gọi công cụ / kết quả công cụ) thì chuyển nguyên trạng.
      if(m && Array.isArray(m.parts)) return { role: (m.role==='assistant' || m.role==='model') ? 'model' : 'user', parts: m.parts };
      const parts = [];
      let text = (m && m.text) || '';
      if(i === viTriGanTep && attachments && attachments.length){
        attachments.forEach(a=>{
          if(!a || !a.base64) return;
          const mime = String(a.mimeType || '').split(';')[0].trim().toLowerCase();
          if(AI_MIME_DOC_DUOC.test(mime)) parts.push({ inlineData:{ mimeType: mime, data: a.base64 } });
          else if(AI_MIME_LA_CHU.test(mime)) text += `\n\n[Nội dung tệp "${a.name||'tệp'}"]\n${aiBase64SangChu(a.base64)}`;
          else text += `\n\n[Tệp "${a.name||'tệp'}" thuộc loại AI không đọc được trực tiếp (chỉ đọc được ảnh, PDF, âm thanh, tệp chữ) — hãy nói rõ với người dùng điều này.]`;
        });
      }
      if(text || !parts.length) parts.unshift({ text: text || '(trống)' });
      return { role: aiLaLuotAI(m) ? 'model' : 'user', parts };
    });
    if(contents.length && contents[contents.length - 1].role === 'model'){
      console.warn('[AI] Hội thoại kết thúc bằng lượt AI — tự thêm lượt người dùng để Gemini nhận.');
      contents.push({ role:'user', parts:[{ text:'(Hãy trả lời yêu cầu mới nhất của tôi ở trên.)' }] });
    }
    return contents;
  }
  // Người đang dùng có được gọi AI không: phải đăng nhập Google thật (không phải khách tham quan).
  function aiCoTheDung(){
    const user = (typeof auth!=='undefined' && auth) ? auth.currentUser : null;
    return !!(user && !user.isAnonymous && !state.previewMode);
  }
  // Được MỞ giao diện AI không: người đã đăng nhập (AI thật) hoặc khách tham quan (câu trả lời mẫu soạn sẵn,
  // không gọi máy chủ — xem 08e-ai-tham-quan.js). Người vào bằng mã xã/phường vẫn phải đăng nhập.
  function aiDuocDung(){ return aiCoTheDung() || isTourMode(); }
  // Đọc luồng NDJSON máy chủ AI trả về (dùng chung cho aiGemini và aiTroGiang):
  //   {"loai":"chu","t"} · {"loai":"goi_cong_cu","parts"} · {"loai":"xong",...} · {"loai":"loi","ma","loi"}
  async function aiDocLuongNdjson(res, onDelta){
    let full = '', xong = null, parts = [];
    const xuLyDong = (dong)=>{
      const t = dong.trim();
      if(!t) return;
      let obj;
      try{ obj = JSON.parse(t); }catch(e){ return; }
      if(obj.loai === 'chu' && obj.t){ full += obj.t; if(onDelta) onDelta(full); }
      else if(obj.loai === 'goi_cong_cu' && Array.isArray(obj.parts)) parts = parts.concat(obj.parts);
      else if(obj.loai === 'xong') xong = obj;
      else if(obj.loai === 'loi') throw aiLoi(obj.ma || 'LOI_MAY_CHU', obj.loi || 'Máy chủ AI gặp lỗi. Đồng chí thử lại nhé.');
    };
    try{
      if(res.body && res.body.getReader){
        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let dem = '';
        for(;;){
          const { done, value } = await reader.read();
          if(done) break;
          dem += decoder.decode(value, { stream:true });
          const dong = dem.split('\n');
          dem = dong.pop();
          dong.forEach(xuLyDong);
        }
        xuLyDong(dem);
      } else {
        (await res.text()).split('\n').forEach(xuLyDong);
      }
    }catch(e){
      if(e && (e.name==='AbortError' || e.aiThanThien)) throw e;
      throw aiLoi('LOI_KET_NOI', 'Kết nối với máy chủ AI bị ngắt giữa chừng. Đồng chí thử lại nhé.');
    }
    if(!xong) throw aiLoi('LOI_KET_NOI', 'Kết nối với máy chủ AI bị ngắt giữa chừng. Đồng chí thử lại nhé.');
    return { text: full.trim(), parts, xong };
  }
  // App Check — mã chứng minh yêu cầu đến từ ĐÚNG trang của app trên một trình duyệt thật (reCAPTCHA
  // Enterprise). Gửi kèm MỌI lượt gọi AI (aiGemini lẫn aiTroGiang); máy chủ đếm/kiểm theo công tắc Admin
  // tối cao bật trong Cài đặt Admin → 🤖 AI. Khoá trang (site key) là khoá CÔNG KHAI, được phép nằm trong mã.
  // Xem docs/ai-gemini-huong-dan.md.
  const AI_APP_CHECK_SITE_KEY = '6LfNMUMuAAAAAKGCFKABWmUe08ZZpF_BnGWOKzRu';
  let aiAppCheckSanSang = null;
  function aiBatAppCheck(){
    if(!aiAppCheckSanSang){
      aiAppCheckSanSang = (async ()=>{
        // Thư viện App Check chỉ tải khi có người dùng AI lần đầu — không thêm thẻ script vào index.html,
        // không làm nặng lúc mở app.
        if(typeof firebase.appCheck!=='function'){
          await new Promise((ok, loi)=>{
            const sc = document.createElement('script');
            sc.src = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check-compat.js';
            sc.onload = ok; sc.onerror = loi;
            document.head.appendChild(sc);
          });
        }
        // Tham số thứ 2 = false: KHÔNG tự làm mới mã chạy ngầm — chỉ xin mã khi thật sự gọi AI (mã còn hạn
        // thì dùng lại), để không tốn lượt kiểm tra reCAPTCHA của người mở app cả ngày mà không dùng AI.
        firebase.appCheck().activate(new firebase.appCheck.ReCaptchaEnterpriseProvider(AI_APP_CHECK_SITE_KEY), false);
      })();
      aiAppCheckSanSang.catch(()=>{ aiAppCheckSanSang = null; });
    }
    return aiAppCheckSanSang;
  }
  async function aiLayTokenAppCheck(){
    if(!AI_APP_CHECK_SITE_KEY || typeof firebase==='undefined') return '';
    try{
      await aiBatAppCheck();
      // Tối đa 4 giây: tên miền lạ (bản xem trước) hoặc mạng chậm thì gửi không kèm mã, không bắt người dùng
      // chờ — lúc chưa bắt buộc máy chủ vẫn trả lời, lúc đã bắt buộc máy chủ báo tải lại trang.
      const r = await Promise.race([firebase.appCheck().getToken(false), new Promise(ok=> setTimeout(()=> ok(null), 4000))]);
      return (r && r.token) || '';
    }catch(e){ console.warn('[AI] Không lấy được mã App Check:', e); return ''; }
  }
  async function callAI(messages, opts, onDelta){
    opts = opts || {};
    // Môi trường tham quan: KHÔNG gọi máy chủ — trả câu mẫu soạn sẵn (08e-ai-tham-quan.js).
    if(isTourMode()) return await aiMauThamQuan(messages, opts, onDelta);
    if(!aiCoTheDung()) throw aiLoi('CAN_DANG_NHAP', AI_CAN_DANG_NHAP);
    const user = auth.currentUser;
    const choAppCheck = aiLayTokenAppCheck(); // xin song song với ID token, không làm chậm thêm
    let token;
    try{ token = await user.getIdToken(); }
    catch(e){ throw aiLoi('CAN_DANG_NHAP', 'Phiên đăng nhập đã hết hạn. Đồng chí đăng nhập lại rồi thử lại nhé.'); }

    let list = (messages || []).filter(m=> m && (m.text || Array.isArray(m.parts) || m===messages[messages.length-1]));
    if(opts.gioiHanLichSu && list.length > opts.gioiHanLichSu){
      list = list.slice(-opts.gioiHanLichSu);
      // Lượt đầu phải là câu hỏi của người dùng (không phải kết quả công cụ).
      while(list.length > 1 && (list[0].role !== 'user' || Array.isArray(list[0].parts))) list = list.slice(1);
    }
    const body = {
      action: String(opts.tinhNang || 'khac').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 40) || 'khac',
      system: opts.system || opts.systemPromptOverride || aiHeThongNgan(),
      contents: aiDungContents(list, opts.attachments),
      webSearch: !!opts.webSearch,
      json: !!opts.json,
      congCu: (opts.congCu && opts.congCu.length) ? opts.congCu : undefined,
      suyNghi: opts.suyNghi === 'thap' ? 'thap' : 'tat',
      maxOutputTokens: opts.maxOutputTokens || 16384,
      stream: true,
    };

    const headers = { 'Content-Type':'application/json', 'Authorization':'Bearer ' + token };
    const appCheck = await choAppCheck;
    if(appCheck) headers['X-Firebase-AppCheck'] = appCheck;
    let res;
    try{
      res = await fetch(AI_MAY_CHU_URL, {
        method:'POST',
        headers,
        body: JSON.stringify(body),
        signal: opts.signal,
      });
    }catch(e){
      if(e && e.name==='AbortError') throw e;
      throw aiLoi('LOI_KET_NOI', 'Không kết nối được máy chủ AI. Đồng chí kiểm tra mạng rồi thử lại nhé.');
    }
    if(!res.ok){
      let data = null;
      try{ data = await res.json(); }catch(e){}
      // 401 gồm cả chưa đăng nhập (CAN_DANG_NHAP) lẫn thiếu/sai App Check (THIEU_APP_CHECK, APP_CHECK_SAI).
      if(res.status === 401) throw aiLoi((data && data.ma) || 'CAN_DANG_NHAP', (data && data.loi) || AI_CAN_DANG_NHAP);
      throw aiLoi((data && data.ma) || ('HTTP_' + res.status), (data && data.loi) || `Máy chủ AI báo lỗi (${res.status}). Đồng chí thử lại sau ít phút nhé.`);
    }

    const kq = await aiDocLuongNdjson(res, onDelta);
    return { text: kq.text, parts: kq.parts, nguon: kq.xong.nguon || [], usage: kq.xong.usage || null };
  }
  // Admin xem mức dùng AI / Admin tối cao sửa hạn mức — gọi qua chính máy chủ aiGemini (máy chủ tự
  // kiểm tra quyền Admin theo email đã đăng nhập, trình duyệt không tự cấp quyền được).
  async function aiQuanTri(than){
    if(!aiCoTheDung()) throw aiLoi('CAN_DANG_NHAP', AI_CAN_DANG_NHAP);
    let token;
    try{ token = await auth.currentUser.getIdToken(); }
    catch(e){ throw aiLoi('CAN_DANG_NHAP', 'Phiên đăng nhập đã hết hạn. Đồng chí đăng nhập lại rồi thử lại nhé.'); }
    let res, data = null;
    try{
      res = await fetch(AI_MAY_CHU_URL, { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + token }, body: JSON.stringify(than) });
      data = await res.json();
    }catch(e){ throw aiLoi('LOI_KET_NOI', 'Không kết nối được máy chủ AI. Đồng chí kiểm tra mạng rồi thử lại nhé.'); }
    if(!res.ok) throw aiLoi((data && data.ma) || ('HTTP_' + res.status), (data && data.loi) || `Máy chủ AI báo lỗi (${res.status}).`);
    return data;
  }
  // ---- Trợ giảng AI cho HỌC VIÊN tập huấn (không đăng nhập) — ngoại lệ hẹp, đi riêng qua aiTroGiang.
  // Trình duyệt KHÔNG gửi lời dặn hệ thống: máy chủ tự đọc bài tập huấn và tự dựng. Chỉ gửi mã bài,
  // mã học viên, vài thông tin xưng hô/tiến độ và các lượt trò chuyện bằng chữ.
  const AI_TRO_GIANG_URL = 'https://asia-southeast1-congtachoinongdan.cloudfunctions.net/aiTroGiang';
  async function aiTroGiang(maKhoa, maHocVien, hocVien, luot, signal, onDelta){
    const headers = { 'Content-Type':'application/json' };
    const appCheck = await aiLayTokenAppCheck();
    if(appCheck) headers['X-Firebase-AppCheck'] = appCheck;
    let res;
    try{
      res = await fetch(AI_TRO_GIANG_URL, {
        method:'POST', headers, signal,
        body: JSON.stringify({ maKhoa, maHocVien, hocVien, luot: (luot||[]).map(m=> ({ role: m.role==='assistant' ? 'assistant' : 'user', text: String(m.text||'') })) }),
      });
    }catch(e){
      if(e && e.name==='AbortError') throw e;
      throw aiLoi('LOI_KET_NOI', 'Không kết nối được trợ giảng. Mình kiểm tra mạng rồi gửi lại nhé.');
    }
    if(!res.ok){
      let data = null;
      try{ data = await res.json(); }catch(e){}
      throw aiLoi((data && data.ma) || ('HTTP_' + res.status), (data && data.loi) || 'Trợ giảng đang bận. Mình gửi lại sau ít giây nhé.');
    }
    const kq = await aiDocLuongNdjson(res, onDelta);
    return { text: kq.text };
  }
  // Thực hiện 1 lượt gọi AI trả lời cho đúng trạng thái `chat.messages` HIỆN TẠI (không tự thêm
  // tin nhắn người dùng nào) — dùng chung cho: gửi tin nhắn mới, gửi lại sau khi sửa, và "Tải lại"
  // (yêu cầu AI trả lời lại cho đúng câu hỏi cũ).
  async function runAssistantTurn(chat, attachmentsForApi){
    state.aiSending = true;
    state.aiAbortController = new AbortController();
    const assistantMsg = { role:'assistant', text:'', time:new Date().toISOString(), streaming:true };
    chat.messages.push(assistantMsg);
    renderAiChatOverlay();
    try{
      const lichSu = chat.messages.slice(0,-1).filter(m=> !m.loiAi && m.role!=='note'); // bỏ câu báo lỗi cũ và dòng mốc "đã chuyển module", AI không cần đọc
      // Hai câu hỏi gần nhất — để biết người dùng có đang muốn tạo file không (vd "làm file đó đi").
      const cauHoiCuoi = lichSu.filter(m=> m.role==='user').slice(-2).map(m=> m.text||'').join('\n');
      let sysPrompt = await buildAiSystemPrompt(cauHoiCuoi, !state.aiWebSearchOn);
      // Đoạn chat mở từ khung "Hướng dẫn sử dụng bằng AI" — tiếp tục hướng dẫn đúng module đó.
      if(chat.module && hdTenModule(chat.module)){
        sysPrompt += chat.cheDo === 'phan_tich'
          ? `\n\nĐOẠN CHAT NÀY bắt đầu từ khung "📊 Phân tích dữ liệu" của module "${hdTenModule(chat.module)}". Ở Chat AI chính Chàng KHÔNG đọc được dữ liệu nữa: trả lời được dựa trên những gì đã nói ở trên, còn cần số liệu mới thì mời đồng chí mở lại module "${hdTenModule(chat.module)}" → "💡 Tìm hiểu thêm về module này" → "📊 Đánh giá tổng quan về dữ liệu…".`
          : `\n\nĐOẠN CHAT NÀY bắt đầu từ khung hướng dẫn sử dụng module "${hdTenModule(chat.module)}" — tiếp tục hướng dẫn module đó khi đồng chí hỏi (tài liệu hướng dẫn của module có ghi "hướng dẫn module" trong MỤC LỤC).`;
      }
      let dangDoc = '';
      const result = await aiChayLuotTriThuc(lichSu, {
        tinhNang:'chat', system: sysPrompt, attachments: attachmentsForApi||[], webSearch: state.aiWebSearchOn,
        signal: state.aiAbortController.signal,
        onDangDoc: (ten)=>{
          dangDoc = ten;
          const bubbleEl = document.getElementById('ai-streaming-bubble');
          if(bubbleEl && !assistantMsg.text){ bubbleEl.classList.add('thinking'); bubbleEl.innerHTML = waveTextHtml(`Chàng đang đọc: ${ten}…`); }
        },
        onDelta: (partial)=>{
          assistantMsg.text = partial;
          const bubbleEl = document.getElementById('ai-streaming-bubble');
          if(bubbleEl){
            if(partial){
              bubbleEl.classList.remove('thinking');
              bubbleEl.textContent = partial;
            } else {
              bubbleEl.classList.add('thinking');
              bubbleEl.innerHTML = waveTextHtml(dangDoc ? `Chàng đã đọc xong ${dangDoc}, đang suy nghĩ…` : 'Chàng đang suy nghĩ…');
            }
            const msgBox = document.getElementById('ai-messages');
            if(msgBox) msgBox.scrollTop = msgBox.scrollHeight;
          }
        },
      });
      assistantMsg.text = result.text;
      if(result.daDoc && result.daDoc.length) assistantMsg.daDoc = result.daDoc;
    }catch(e){
      assistantMsg.text = (e && e.name==='AbortError') ? 'Đồng chí đã dừng câu trả lời này.' : aiLoiHienThi(e, 'Xin lỗi, đã có lỗi xảy ra khi trả lời. Đồng chí thử lại nhé.');
      assistantMsg.loiAi = !(e && e.name==='AbortError');
    }
    delete assistantMsg.streaming;
    chat.updatedAt = new Date().toISOString();
    state.aiSending = false;
    state.aiAbortController = null;
    renderAiChatOverlay();
    saveAiChatToCloud(chat);
    // Yêu cầu 7: sau lượt trao đổi ĐẦU TIÊN của 1 đoạn chat mới, để AI tự đặt tên ngắn gọn cho
    // đoạn chat đó (giống các mô hình AI hiện nay), thay vì chỉ lấy tạm mấy chữ đầu câu hỏi.
    if(!assistantMsg.loiAi && chat.messages.filter(m=>m.role==='user').length===1 && chat.messages.filter(m=>m.role==='assistant').length===1){
      generateChatTitle(chat);
    }
  }
  async function sendAiMessage(text){
    const hasText = !!(text && text.trim());
    const theChon = state.aiTheChon || [];
    if(!hasText && !state.aiPendingAttachments.length && !theChon.length) return;
    if(state.aiSending) return;
    let chat = state.aiChats.find(c=>c.id===state.aiActiveChatId);
    if(!chat){ chat = { id:'c_'+uid(), title:'Đoạn chat mới', messages:[], updatedAt:new Date().toISOString() }; state.aiChats.unshift(chat); state.aiActiveChatId = chat.id; }
    const attachmentsForApi = state.aiPendingAttachments.slice();
    // Chỉ lưu TÊN + LOẠI tệp vào lịch sử (không lưu base64) để tránh phình dung lượng Firebase —
    // nội dung thật chỉ dùng ngay cho lượt gọi AI này.
    const attachmentsForHistory = attachmentsForApi.map(a=>({ name:a.name, mimeType:a.mimeType }));
    const tinNhan = { role:'user', text: (text||'').trim(), time:new Date().toISOString(), attachments: attachmentsForHistory };
    if(theChon.length){ tinNhan.theMa = theChon.map(t=> t.ma); tinNhan.theTen = theChon.map(t=> t.ten); }
    chat.messages.push(tinNhan);
    if(chat.messages.length===1) chat.title = (text||'').trim().slice(0,40) || (attachmentsForHistory[0] && attachmentsForHistory[0].name) || (theChon[0] && theChon[0].ten) || 'Đoạn chat mới';
    chat.updatedAt = new Date().toISOString();
    state.aiPendingAttachments = [];
    state.aiTheChon = [];
    await runAssistantTurn(chat, attachmentsForApi);
  }

  // ---------------------------------------------------------------------
  // Toast thông báo nhanh (dùng chung toàn app) + sao chép vào clipboard.
  // ---------------------------------------------------------------------
  // "Hệ thống đang xử lý..." — thông báo nhỏ KHÔNG tự đóng, hiện giữa màn hình trong lúc hệ thống
  // đang thực sự lập Biên lai/Giấy xác nhận/tính toán kết quả (bước 2-3 trong quy trình 4 bước).
  // pointer-events:none để người dùng vẫn thao tác/bấm được mọi nơi khác trong lúc chờ.
  function showProcessingToast(){
    hideProcessingToast();
    const el = document.createElement('div');
    el.id = '__processingToast';
    el.style.cssText = 'position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); z-index:99999; background:#c8e6c9; color:#000; padding:16px 30px; border-radius:14px; box-shadow:0 6px 24px rgba(0,0,0,.28); font-weight:700; font-size:15px; pointer-events:none; text-align:center;';
    el.innerHTML = waveTextHtml('Hệ thống đang xử lý...');
    document.body.appendChild(el);
    // LƯỚI BẢO VỆ: nếu vì lý do gì đó (lỗi ngoại lệ giữa chừng...) mà hideProcessingToast() không bao
    // giờ được gọi, tự động tắt sau tối đa 20 giây — không để thông báo kẹt lại vĩnh viễn trên màn hình.
    if(window.__processingToastTimer) clearTimeout(window.__processingToastTimer);
    window.__processingToastTimer = setTimeout(()=>{ hideProcessingToast(); }, 20000);
  }
  function hideProcessingToast(){
    const el = document.getElementById('__processingToast');
    if(el) el.remove();
    if(window.__processingToastTimer){ clearTimeout(window.__processingToastTimer); window.__processingToastTimer = null; }
  }
  function showToast(msg){
    const old = document.getElementById('hnd-toast');
    if(old) old.remove();
    const toast = document.createElement('div');
    toast.id = 'hnd-toast';
    toast.className = 'hnd-toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    requestAnimationFrame(()=> toast.classList.add('show'));
    setTimeout(()=>{ toast.classList.remove('show'); setTimeout(()=>{ if(toast.parentNode) toast.remove(); }, 300); }, 1800);
  }
  // Thông báo LỚN dùng cho các sự kiện quan trọng (gia hạn thành công, phê duyệt đóng lãi thành
  // công) — nhảy sổ ra giữa màn hình + nhảy múa 1 giây, đứng im 4 giây, rồi mờ dần và biến mất.
  function showBigToast(msg){
    const el = document.createElement('div');
    el.className = 'big-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(()=>{
      el.classList.add('big-toast-fading');
      setTimeout(()=>{ if(el.parentNode) el.remove(); }, 1200); // khớp đúng thời lượng animation trôi xuống mới (1.2s)
    }, 1000 + 4000);
  }
  // Thông báo nhỏ "Bạn đang ở trong ..." — hiện 2 giây rồi tự biến mất, dùng khi mở modal hoặc
  // chuyển đổi giữa các Nhóm/Tab trong các modal có nhiều khung nội dung con.
  function showTabSwitchToast(label){
    const el = document.createElement('div');
    el.className = 'big-toast';
    el.style.background = '#c99700';
    el.style.top = '80%'; // riêng thông báo này hiện ở khu vực dưới màn hình (80% tính từ trên xuống)
    el.textContent = `Đang ở trong ${label}`;
    document.body.appendChild(el);
    setTimeout(()=>{
      el.classList.add('big-toast-fading');
      setTimeout(()=>{ if(el.parentNode) el.remove(); }, 1200); // khớp đúng thời lượng animation trôi xuống mới (1.2s)
    }, 2000);
  }
  // Thông báo "Đang mở Danh sách ..." — nền vàng đậm, hiện 2 giây rồi tự biến mất, dùng khi mở (bật
  // hiện) bất kỳ panel/danh sách nào trong Sổ vay vốn hoặc Kho lưu trữ.
  function showOpeningListToast(label){
    const el = document.createElement('div');
    el.className = 'big-toast';
    el.style.background = '#c99700';
    el.style.top = '80%'; // riêng thông báo này hiện ở khu vực dưới màn hình (80% tính từ trên xuống), khác vị trí mặc định giữa màn hình của .big-toast
    el.textContent = `Đang mở Danh sách ${label}`;
    document.body.appendChild(el);
    setTimeout(()=>{
      el.classList.add('big-toast-fading');
      setTimeout(()=>{ if(el.parentNode) el.remove(); }, 1200); // khớp đúng thời lượng animation trôi xuống mới (1.2s)
    }, 2000);
  }
  function writeClipboardSilent(text){
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).catch(()=> fallbackCopyText(text));
    } else fallbackCopyText(text);
  }
  function fallbackCopyText(text){
    try{
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand('copy');
      ta.remove();
    }catch(e){ console.warn('Sao chép clipboard lỗi:', e); }
  }
  function copyMessageText(text){ writeClipboardSilent(text); showToast('Đã sao chép!'); }
  // Nối 1 nút "Sao chép" với hiệu ứng phản hồi CHUẨN dùng CHUNG toàn app: bấm vào -> đổi tên thành
  // "Đã sao chép" + nền xanh dương, sau 3 giây tự đổi lại tên "Sao chép" + màu nền bình thường.
  // getText: hàm trả về nội dung cần chép (gọi lại mỗi lần bấm, để luôn lấy giá trị MỚI NHẤT).
  function wireCopyButtonWithFeedback(btn, getText, normalLabel){
    if(!btn) return;
    normalLabel = normalLabel || (btn.textContent||'Sao chép').trim();
    btn.onclick = ()=>{
      writeClipboardSilent(typeof getText==='function' ? getText() : getText);
      if(btn._copyResetTimer) clearTimeout(btn._copyResetTimer);
      btn.textContent = 'Đã sao chép';
      btn.style.background = '#0d47a1';
      btn.style.color = '#fff';
      btn.style.borderColor = '#0d47a1';
      btn._copyResetTimer = setTimeout(()=>{
        btn.textContent = normalLabel;
        btn.style.background = '';
        btn.style.color = '';
        btn.style.borderColor = '';
      }, 3000);
    };
  }

  // Dựng HTML "sóng chữ" nhấp nhô liên tục — mỗi ký tự trễ dần 1 chút để tạo hiệu ứng cuộn sóng
  // như đang gõ tin nhắn. Dùng cho "Chàng đang suy nghĩ..." và "AI đang tiêu hoá tài liệu...".
  function waveTextHtml(text){
    // Bọc lượn sóng theo TỪNG TỪ (không phải từng ký tự) — nguyên cả từ nhô lên hạ xuống cùng lúc.
    // Dấu cách được giữ nguyên dạng CHỮ THƯỜNG ở ngoài span (không bọc riêng) để trình duyệt luôn có
    // đúng điểm ngắt dòng tự nhiên tại đó — tránh lặp lại lỗi "mất dấu cách"/"ngắt dòng giữa từ".
    const parts = String(text||'').split(/(\s+)/);
    let wi = 0;
    return `<span class="wave-text">${parts.map(part=>{
      if(/^\s+$/.test(part) || part==='') return escapeHtml(part);
      const html = `<span style="animation-delay:${(wi*0.09).toFixed(3)}s">${escapeHtml(part)}</span>`;
      wi++;
      return html;
    }).join('')}</span>`;
  }
  // Biến thể "THƯA" — chỉ 1-2 từ nhấp nhô CÙNG LÚC (giống 1 con sóng chạy dọc từ đầu tới cuối dòng),
  // thay vì cả dòng nhấp nhô loạn xạ cùng lúc như bản thường — nhưng vẫn giữ NGUYÊN TỐC ĐỘ nhấp nhô
  // của mỗi từ (chỉ giãn khoảng cách delay giữa các từ ra xa hơn, để giảm số từ chồng lấn thời điểm
  // đang nhấp nhô). Dùng riêng cho những dòng chữ dài, không muốn nhìn rối mắt.
  function waveTextHtmlSparse(text){
    const parts = String(text||'').split(/(\s+)/);
    let wi = 0;
    return `<span class="wave-text-sparse">${parts.map(part=>{
      if(/^\s+$/.test(part) || part==='') return escapeHtml(part);
      const html = `<span style="animation-delay:${(wi*0.28).toFixed(3)}s">${escapeHtml(part)}</span>`;
      wi++;
      return html;
    }).join('')}</span>`;
  }
  // Biến thể CHẬM HƠN GẤP ĐÔI — dùng riêng cho tiêu đề các modal lớn (Tính tiền lãi, Tất toán, Gia
  // hạn nợ, Nợ rủi ro, Kho lưu trữ, Chỉnh thời gian hàng quý).
  function waveTextHtmlSlow(text){
    const parts = String(text||'').split(/(\s+)/);
    let wi = 0;
    return `<span class="wave-text-slow">${parts.map(part=>{
      if(/^\s+$/.test(part) || part==='') return escapeHtml(part);
      const html = `<span style="animation-delay:${(wi*0.18).toFixed(3)}s">${escapeHtml(part)}</span>`;
      wi++;
      return html;
    }).join('')}</span>`;
  }

  // Xoá HẲN 1 tin nhắn bất kỳ (của người dùng hoặc AI) khỏi đoạn chat — không thể hoàn tác.
  function deleteMessageAt(idx){
    if(!confirm('Xoá tin nhắn này? Thao tác này KHÔNG THỂ hoàn tác, không thể khôi phục lại. Đồng chí có chắc chắn?')) return;
    const chat = state.aiChats.find(c=>c.id===state.aiActiveChatId);
    if(!chat || !chat.messages[idx]) return;
    chat.messages.splice(idx, 1);
    chat.updatedAt = new Date().toISOString();
    renderAiChatOverlay();
    saveAiChatToCloud(chat);
  }
  // "Tải lại" — chỉ có ở tin nhắn NGƯỜI DÙNG mới nhất: giữ nguyên câu hỏi, xoá bỏ phản hồi cũ của
  // AI (và mọi thứ sau đó, dù thường không có gì sau tin mới nhất) rồi yêu cầu AI trả lời lại từ đầu.
  async function regenerateReply(idx){
    if(state.aiSending) return;
    const chat = state.aiChats.find(c=>c.id===state.aiActiveChatId);
    if(!chat || !chat.messages[idx]) return;
    chat.messages = chat.messages.slice(0, idx+1);
    await runAssistantTurn(chat, []);
  }
  // Đổi tên 1 đoạn chat theo ý người dùng (ghi đè tên do AI tự đặt, nếu có).
  function renameAiChat(chatId){
    const chat = state.aiChats.find(c=>c.id===chatId);
    if(!chat) return;
    const name = prompt('Đổi tên đoạn chat:', chat.title||'');
    if(name===null || !name.trim()) return;
    chat.title = name.trim().slice(0,60);
    renderAiChatOverlay();
    saveAiChatToCloud(chat);
  }
  // Yêu cầu 7: để AI tự đặt tên ngắn gọn cho đoạn chat dựa trên nội dung trao đổi đầu tiên — gọi
  // riêng 1 lượt AI nhỏ, KHÔNG đưa vào lịch sử hiển thị, không ảnh hưởng luồng chat chính.
  async function generateChatTitle(chat){
    try{
      const firstUser = chat.messages.find(m=>m.role==='user' && !m.streaming);
      const firstAssistant = chat.messages.find(m=>m.role==='assistant' && !m.streaming);
      if(!firstUser || !firstUser.text) return;
      const askText = `Dựa vào đoạn hội thoại sau, hãy đặt 1 tiêu đề thật ngắn gọn (tối đa 6 từ, không quá 40 ký tự, không dùng dấu ngoặc kép, không chấm câu ở cuối, không giải thích gì thêm — CHỈ trả lời đúng tiêu đề) tóm tắt chủ đề chính của đoạn hội thoại:\nNgười dùng: ${firstUser.text.slice(0,300)}\n${firstAssistant && firstAssistant.text? 'Trợ lý: '+firstAssistant.text.slice(0,300) : ''}`;
      const result = await callAI([{ role:'user', text: askText }], { tinhNang:'dat_ten_chat', maxOutputTokens:256 }, null);
      const title = (result.text||'').replace(/["'“”‘’\n]/g,'').trim().replace(/[.。]$/,'').slice(0,60);
      if(title){
        chat.title = title;
        if(state._aiChatOpen) renderAiChatOverlay();
        saveAiChatToCloud(chat);
      }
    }catch(e){ console.warn('[AI] Tự đặt tên đoạn chat lỗi (giữ nguyên tên mặc định):', e); }
  }

  // ---------------------------------------------------------------------
  // Sửa & Gửi lại tin nhắn NGƯỜI DÙNG — xoá mọi tin nhắn phía sau (kiểu Gemini) rồi hỏi lại AI.
  // ---------------------------------------------------------------------
  function startEditMessage(idx){ state._aiBubbleEditingIndex = idx; renderAiChatOverlay(); }
  function cancelEditMessage(){ state._aiBubbleEditingIndex = null; renderAiChatOverlay(); }
  async function resendEditedMessage(idx, newText){
    if(!newText || !newText.trim()) return;
    const chat = state.aiChats.find(c=>c.id===state.aiActiveChatId);
    if(!chat) return;
    chat.messages = chat.messages.slice(0, idx); // xoá đúng tin nhắn này và mọi tin nhắn phía sau
    state._aiBubbleEditingIndex = null;
    await sendAiMessage(newText.trim());
  }

  // ---------------------------------------------------------------------
  // "Thêm vào Ghi chú nhanh" — đóng Chat AI, mở Ghi chú nhanh đúng không gian đã chọn, dán sẵn nội
  // dung tin nhắn vào khung nhập liệu để người dùng xem/sửa rồi tự bấm Gửi.
  // ---------------------------------------------------------------------
  async function addMessageToNotes(idx){
    const chat = state.aiChats.find(c=>c.id===state.aiActiveChatId);
    const msg = chat && chat.messages[idx];
    if(!msg) return;
    const text = msg.text || '';
    writeClipboardSilent(text);
    closeAiChat();
    state._quickNoteOpen = true;
    renderQuickNoteOverlay();
    setTimeout(()=>{
      const inputEl = document.getElementById('qn-input');
      if(inputEl){ inputEl.value = text; inputEl.focus(); }
    }, 60);
    showToast('Đã đưa nội dung vào ô nhập của Ghi chú nhanh!');
  }

  // Dựng không gian chat toàn màn hình kiểu Gemini (sidebar lịch sử + khung chat + ô nhập).
  // Gắn TRỰC TIẾP vào document.body (ngoài #root) để không bị render() của app xoá mất.
  function renderAiChatOverlay(){
    let overlay = document.getElementById('ai-chat-overlay');
    let firstCreate = false;
    if(!overlay){
      overlay = document.createElement('div'); overlay.id = 'ai-chat-overlay'; overlay.className = 'ai-overlay';
      document.body.appendChild(overlay);
      firstCreate = true;
    }
    const chat = state.aiChats.find(c=>c.id===state.aiActiveChatId);
    let lastUserIdx = -1;
    if(chat) chat.messages.forEach((mm,i)=>{ if(mm.role==='user') lastUserIdx = i; });
    // Yêu cầu 6: chỉ tự cuộn xuống đáy nếu người dùng ĐANG ở gần đáy trước khi render lại (đúng
    // hành vi chat bình thường); nếu họ đã cuộn lên xem tin nhắn cũ (vd để bấm Sửa) thì GIỮ
    // NGUYÊN đúng vị trí đang xem, không tự ý kéo họ xuống dưới cùng nữa.
    const prevMsgBox = document.getElementById('ai-messages');
    const wasNearBottom = prevMsgBox ? (prevMsgBox.scrollHeight - prevMsgBox.scrollTop - prevMsgBox.clientHeight < 80) : true;
    const prevScrollTop = prevMsgBox ? prevMsgBox.scrollTop : 0;
    overlay.innerHTML = `
      <div class="ai-sidebar ${state._aiSidebarCollapsed?'collapsed':''}" id="ai-sidebar">
        <div class="ai-side-title">${waveTextHtmlSlow('Chat với AI: Chàng Nông dân Thông minh')}</div>
        <button class="ai-exit-btn" id="ai-exit-btn">✕ THOÁT</button>
        <button class="ai-newchat-btn" id="ai-newchat-btn">➕ Đoạn chat mới</button>
        <button class="ai-newchat-btn" id="ai-goto-notes-btn">🗒️ Mở Ghi chú nhanh</button>
        <div class="ai-hist-label">Lịch sử đoạn chat</div>
        <div class="ai-hist-list">
          ${state.aiChats.length? state.aiChats.map(c=>`
            <div class="ai-hist-item ${c.id===state.aiActiveChatId?'active':''}" data-ai-hist="${c.id}">
              <span class="ai-hist-title">${c.module && hdTenModule(c.module) && !/^(📖|📊)/u.test(String(c.title||''))? (c.cheDo==='phan_tich' ? '📊 ' : '📖 ') : ''}${escapeHtml(c.title||'Đoạn chat mới')}</span>
              <button class="ai-hist-del" data-ai-hist-rename="${c.id}" title="Đổi tên đoạn chat">✏️</button>
              <button class="ai-hist-del" data-ai-hist-del="${c.id}" title="Xoá đoạn chat">🗑️</button>
            </div>`).join('') : '<div class="sub" style="color:rgba(255,255,255,.6); padding:6px 10px;">Chưa có đoạn chat nào.</div>'}
        </div>
        ${!state.identity || !state.identity.email? '<div class="sub" style="color:rgba(255,255,255,.6); padding:8px 10px; font-size:11px;">Đồng chí đang dùng khách/tham quan — lịch sử chat chỉ lưu tạm trong phiên này.</div>' : ''}
      </div>
      <button class="ai-sidebar-toggle-btn preview-allow ${state._aiSidebarCollapsed?'collapsed':''}" id="ai-sidebar-toggle-btn" title="${state._aiSidebarCollapsed?'Mở khung lịch sử chat':'Đóng khung lịch sử chat'}">${state._aiSidebarCollapsed?'▶':'◀'}</button>
      <div class="ai-sidebar-scrim ${!state._aiSidebarCollapsed?'show':''}" id="ai-sidebar-scrim"></div>
      <button class="ai-close-fab preview-allow" id="ai-close-fab" title="Đóng Chat AI">✕</button>
      <div class="ai-main ${state._aiSidebarCollapsed?'ai-sidebar-collapsed':''}" id="ai-main-panel">
        <div class="ai-header">🤖 Chàng Nông dân Thông minh</div>
        <div class="ai-messages" id="ai-messages">
          ${!chat || !chat.messages.length? `
            <div class="ai-bubble assistant">Chào đồng chí! Chàng là "Chàng Nông dân Thông minh" 🌾 — sẵn sàng hỗ trợ nghiệp vụ Hội Nông dân, hướng dẫn sử dụng phần mềm, phân tích số liệu hộ vay, hoặc trò chuyện bất cứ điều gì đồng chí cần. Đồng chí muốn hỏi gì nào?</div>`
            : chat.messages.map((m, idx)=>{
                if(m.role==='note') return `<div class="hd-moc">— ${escapeHtml(m.text)} —</div>`;
                if(m.streaming){
                  return `<div class="ai-bubble assistant ${m.text? '' : 'thinking'}" id="ai-streaming-bubble">${m.text? escapeHtml(m.text) : waveTextHtml('Chàng đang suy nghĩ…')}</div>`;
                }
                if(state._aiBubbleEditingIndex === idx){
                  return `<div class="ai-bubble-wrap ${m.role}">
                    <div class="ai-edit-box">
                      <textarea id="ai-edit-textarea-${idx}" rows="3">${escapeHtml(m.text)}</textarea>
                      <div class="ai-edit-box-actions">
                        <button class="btn btn-ghost btn-sm" data-edit-cancel="${idx}">Huỷ bỏ</button>
                        <button class="btn btn-primary btn-sm" data-edit-resend="${idx}">Gửi lại</button>
                      </div>
                    </div>
                  </div>`;
                }
                const attachHtml = m.attachments && m.attachments.length? `<div class="ai-bubble-attach">${m.attachments.map(a=>`<span class="ai-attach-chip">📎 ${escapeHtml(a.name)}</span>`).join('')}</div>` : '';
                const bodyHtml = m.role==='assistant' ? renderMarkdownLite(m.text) : escapeHtml(m.text);
                const isLastUserMsg = m.role==='user' && idx===lastUserIdx;
                return `<div class="ai-bubble-wrap ${m.role}">
                  <div class="ai-bubble ${m.role}">${bodyHtml}${attachHtml}${aiTheTinNhanHtml(m)}</div>
                  <div class="ai-bubble-actions">
                    ${m.role==='user'? `<button class="ai-bubble-act" data-bubble-edit="${idx}" title="Sửa">✏️</button>` : ''}
                    ${isLastUserMsg? `<button class="ai-bubble-act" data-bubble-reload="${idx}" title="Tải lại — yêu cầu AI trả lời lại">🔄</button>` : ''}
                    <button class="ai-bubble-act" data-bubble-copy="${idx}" title="Sao chép">📋</button>
                    <button class="ai-bubble-act" data-bubble-addnote="${idx}" title="Thêm vào Ghi chú nhanh">📌</button>
                    <button class="ai-bubble-act" data-bubble-delete="${idx}" title="Xoá tin nhắn này">🗑️</button>
                  </div>
                </div>`;
              }).join('')}
        </div>

        ${state.aiWebSearchOn? `<div class="ai-model-bar">
          <span class="ai-model-select ai-websearch-chip">🌐 Đang bật Tìm kiếm web<button type="button" class="ai-chip-x preview-allow" id="ai-websearch-off" title="Tắt tìm kiếm web" aria-label="Tắt tìm kiếm web">✕</button></span>
        </div>` : ''}

        ${(state.aiPendingAttachments.length || (state.aiTheChon||[]).length)? `<div class="ai-attach-row">
          ${state.aiPendingAttachments.map((a,i)=>`<span class="ai-attach-chip">📎 ${escapeHtml(a.name)} <button data-ai-attach-remove="${i}">✕</button></span>`).join('')}
          ${aiTheChoHtml(state.aiTheChon, 'data-ai-tag-remove')}
        </div>` : ''}

        <div class="ai-inputbar">
          <div class="ai-add-btn" id="ai-add-btn" role="button" tabindex="0">➕<span class="ai-add-label"> THÊM THÀNH PHẦN</span>
            ${state._aiAddMenuOpen? `<div class="ai-add-menu">
              <div class="ai-add-opt" data-ai-add="image">🖼️ Tải ảnh lên</div>
              <div class="ai-add-opt" data-ai-add="doc">📄 Tải tài liệu lên</div>
              <div class="ai-add-opt" data-ai-add="tag">🏷️ Gắn tài liệu (Tri thức / Trung tâm dữ liệu)</div>
              <div class="ai-add-opt${state._aiMic2Listening?' ai-add-opt-disabled':''}" data-ai-add="mic">🎤 ${state._aiMicListening? '✅ Đang nghe — bấm để dừng' : 'Vừa nói vừa ra chữ'}</div>
              <div class="ai-add-opt${state._aiMicListening?' ai-add-opt-disabled':''}" data-ai-add="mic2">🎙️ ${state._aiMic2Listening? '✅ Đang nghe — bấm để dừng' : 'Nói xong mới ra chữ'}</div>
              <div class="ai-add-opt" data-ai-add="websearch">🌐 ${state.aiWebSearchOn? '✅ Đang bật — bấm để tắt' : 'Tìm kiếm web'}</div>
            </div>` : ''}
          </div>
          <textarea id="ai-input" rows="1" placeholder="Nhắn tin cho Chàng Nông dân Thông minh... (Enter để xuống dòng, Ctrl+Enter để gửi)"></textarea>
          <div class="ai-send-wrap">
            <span class="ai-send-tooltip">${state.aiSending? 'Chỉ bấm nút để dừng — Enter sẽ không có tác dụng' : 'Bấm Ctrl+Enter để gửi nhanh'}</span>
            ${state.aiSending? `<button id="ai-stop-btn" class="ai-stop-btn" title="Dừng câu trả lời">⏹</button>` : `<button id="ai-send-btn">➤</button>`}
          </div>
        </div>
      </div>`;
    const msgBox = document.getElementById('ai-messages');
    if(msgBox) msgBox.scrollTop = wasNearBottom ? msgBox.scrollHeight : prevScrollTop;
    wireMarkdownExtras(overlay);
    document.getElementById('ai-exit-btn').onclick = closeAiChat;
    const aiCloseFab = document.getElementById('ai-close-fab');
    if(aiCloseFab) aiCloseFab.onclick = closeAiChat;
    document.getElementById('ai-newchat-btn').onclick = newAiChat;
    // Đóng/mở khung "Lịch sử đoạn chat" — hiệu ứng y hệt sidebar menu chính của toàn app.
    // QUAN TRỌNG: sau khi vẽ lại do đóng/mở, CHỦ ĐỘNG bỏ focus khỏi khung nhập chat (nếu có) — đảm bảo
    // KHÔNG BAO GIỜ tự động hiện con trỏ văn bản ở đó, chỉ khi người dùng TỰ bấm vào khung chat thì mới
    // có con trỏ để nhập liệu, đúng yêu cầu.
    const blurAiInputIfAny = ()=>{ const inp = document.getElementById('ai-input'); if(inp && document.activeElement===inp) inp.blur(); };
    const aiSidebarToggleBtn = document.getElementById('ai-sidebar-toggle-btn');
    if(aiSidebarToggleBtn) aiSidebarToggleBtn.onclick = (e)=>{
      e.stopPropagation();
      state._aiSidebarCollapsed = !state._aiSidebarCollapsed;
      renderAiChatOverlay();
      requestAnimationFrame(blurAiInputIfAny);
    };
    // Màn hình hẹp: mặc định LUÔN mở sẵn khung lịch sử chat, khoá thao tác ở màn hình bên phải — bấm
    // vào lớp phủ mờ HOẶC bấm vào bất kỳ đâu trong khung thao tác bên phải đều chỉ có đúng 1 kết quả là
    // ĐÓNG khung lịch sử chat lại (không thực hiện thêm hành động nào khác ở lần bấm đó).
    const aiSidebarScrim = document.getElementById('ai-sidebar-scrim');
    if(aiSidebarScrim) aiSidebarScrim.onclick = ()=>{ state._aiSidebarCollapsed = true; renderAiChatOverlay(); requestAnimationFrame(blurAiInputIfAny); };
    const aiMainPanel = document.getElementById('ai-main-panel');
    if(aiMainPanel) aiMainPanel.addEventListener('click', (e)=>{
      if(!isNarrowScreenForSidebar()) return;
      if(state._aiSidebarCollapsed) return; // đã đóng sẵn rồi thì thao tác bình thường, không chặn gì cả
      e.preventDefault();
      e.stopPropagation();
      state._aiSidebarCollapsed = true;
      renderAiChatOverlay();
      requestAnimationFrame(blurAiInputIfAny);
    }, true); // bắt ở giai đoạn CAPTURE — chặn TRƯỚC khi bất kỳ nút/thao tác nào khác bên trong kịp xử lý, đúng yêu cầu "chỉ có đúng 1 kết quả duy nhất là đóng khung"
    const gotoNotesBtn = document.getElementById('ai-goto-notes-btn');
    if(gotoNotesBtn) gotoNotesBtn.onclick = ()=>{ closeAiChat(); openQuickNote(); };
    overlay.querySelectorAll('[data-ai-hist]').forEach(elx=>{
      elx.addEventListener('click', (e)=>{
        if(e.target.closest('[data-ai-hist-del]')) return;
        state.aiActiveChatId = elx.dataset.aiHist;
        renderAiChatOverlay();
      });
    });
    overlay.querySelectorAll('[data-ai-hist-del]').forEach(btn=>{
      btn.onclick = (e)=>{ e.stopPropagation(); deleteAiChatById(btn.dataset.aiHistDel); };
    });
    overlay.querySelectorAll('[data-ai-hist-rename]').forEach(btn=>{
      btn.onclick = (e)=>{ e.stopPropagation(); renameAiChat(btn.dataset.aiHistRename); };
    });

    // ---- Icon hành động trên bong bóng tin nhắn: Sửa / Tải lại / Copy / Thêm vào Ghi chú nhanh / Xoá ----
    overlay.querySelectorAll('[data-bubble-edit]').forEach(btn=>{
      btn.onclick = ()=> startEditMessage(parseInt(btn.dataset.bubbleEdit,10));
    });
    overlay.querySelectorAll('[data-bubble-reload]').forEach(btn=>{
      btn.onclick = ()=> regenerateReply(parseInt(btn.dataset.bubbleReload,10));
    });
    overlay.querySelectorAll('[data-bubble-copy]').forEach(btn=>{
      btn.onclick = ()=>{
        const idx = parseInt(btn.dataset.bubbleCopy,10);
        const m = chat && chat.messages[idx];
        if(m) copyMessageText(m.text||'');
      };
    });
    overlay.querySelectorAll('[data-bubble-delete]').forEach(btn=>{
      btn.onclick = ()=> deleteMessageAt(parseInt(btn.dataset.bubbleDelete,10));
    });
    overlay.querySelectorAll('[data-bubble-addnote]').forEach(btn=>{
      // Ghi chú nhanh chỉ còn một nơi lưu (Trung tâm dữ liệu, Bộ cá nhân) nên không cần
      // menu chọn Bộ chung/Bộ cá nhân nữa — bấm là đưa thẳng nội dung sang ô nhập.
      btn.onclick = (e)=>{ e.stopPropagation(); addMessageToNotes(parseInt(btn.dataset.bubbleAddnote,10)); };
    });
    overlay.querySelectorAll('[data-edit-cancel]').forEach(btn=> btn.onclick = cancelEditMessage);
    overlay.querySelectorAll('[data-edit-resend]').forEach(btn=>{
      btn.onclick = ()=>{
        const idx = parseInt(btn.dataset.editResend,10);
        const ta = document.getElementById(`ai-edit-textarea-${idx}`);
        resendEditedMessage(idx, ta? ta.value : '');
      };
    });


    // ---- Nút "THÊM THÀNH PHẦN" ----
    const addBtn = document.getElementById('ai-add-btn');
    if(addBtn){
      addBtn.addEventListener('click', (e)=>{ e.stopPropagation(); toggleAiAddMenu(); });
      addBtn.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); e.stopPropagation(); toggleAiAddMenu(); } });
    }
    overlay.querySelectorAll('[data-ai-add]').forEach(elx=>{
      elx.addEventListener('click', (e)=>{
        e.stopPropagation();
        const kind = elx.dataset.aiAdd;
        // Khi 1 trong 2 nút micro đang hoạt động (đang thu âm), nút micro CÒN LẠI bị khoá hẳn — không
        // cho bấm vào cho tới khi nút đang hoạt động dừng lại (dừng hẳn hoặc bị huỷ).
        if(kind==='mic' && (state._aiMic2Listening || state._aiMic2Processing)) return;
        if(kind==='mic2' && state._aiMicListening) return;
        if(kind==='websearch') toggleAiWebSearch();
        else if(kind==='tag'){
          state._aiAddMenuOpen = false;
          const menuEl = document.querySelector('#ai-add-btn .ai-add-menu');
          if(menuEl) menuEl.remove();
          aiMoChonTheTaiLieu(state.aiTheChon, (ds)=>{ state.aiTheChon = ds; aiVeLaiGiuChu('ai-input', renderAiChatOverlay); });
        }
        else if(kind==='mic' || kind==='mic2'){
          // Đóng NGAY menu thả xuống bằng thao tác DOM trực tiếp — KHÔNG được gọi vẽ lại toàn bộ khung
          // chat ở đây (2 hàm mic bên dưới không cho phép việc đó, sẽ làm mất chữ đang gõ dở trong ô
          // nhập). Chỉ còn lại đúng bảng trạng thái nhỏ (do chính 2 hàm mic tự hiện lên) là hiển thị.
          state._aiAddMenuOpen = false;
          const menuEl = document.querySelector('#ai-add-btn .ai-add-menu');
          if(menuEl) menuEl.remove();
          if(kind==='mic') toggleAiMic(); else toggleAiRecordThenTranscribe();
        }
        else triggerAiFileInput(kind);
      });
    });
    const webOffBtn = document.getElementById('ai-websearch-off');
    if(webOffBtn) webOffBtn.onclick = (e)=>{ e.stopPropagation(); if(state.aiWebSearchOn) toggleAiWebSearch(); };
    overlay.querySelectorAll('[data-ai-tag-remove]').forEach(btn=>{
      btn.onclick = (e)=>{ e.stopPropagation(); (state.aiTheChon||[]).splice(parseInt(btn.dataset.aiTagRemove,10),1); aiVeLaiGiuChu('ai-input', renderAiChatOverlay); };
    });
    overlay.querySelectorAll('[data-ai-attach-remove]').forEach(btn=>{
      btn.onclick = (e)=>{ e.stopPropagation(); removeAiAttachment(parseInt(btn.dataset.aiAttachRemove,10)); };
    });

    // Bấm ra ngoài thì tự đóng các dropdown (chỉ gắn listener DUY NHẤT 1 lần lúc tạo overlay,
    // tránh chồng chất listener qua mỗi lần render lại).
    if(firstCreate){
      aiOutsideClickHandler = ()=>{
        if(state._aiAddMenuOpen){
          state._aiAddMenuOpen = false;
          if(document.getElementById('ai-chat-overlay')){
            const inputEl = document.getElementById('ai-input');
            const savedValue = inputEl ? inputEl.value : '';
            renderAiChatOverlay();
            const inputElAfter = document.getElementById('ai-input');
            if(inputElAfter && savedValue) inputElAfter.value = savedValue;
            if(inputElAfter) autoResizeTextarea(inputElAfter);
          }
        }
      };
      document.addEventListener('click', aiOutsideClickHandler);
    }

    const sendBtn = document.getElementById('ai-send-btn');
    const stopBtn = document.getElementById('ai-stop-btn');
    if(stopBtn) stopBtn.onclick = ()=>{ if(state.aiAbortController) state.aiAbortController.abort(); };
    const inputEl = document.getElementById('ai-input');
    const doSend = ()=>{
      if(state.aiSending) return; // đang trả lời -> Enter không có tác dụng, chỉ nút Dừng mới dừng được
      const v = inputEl.value; inputEl.value='';
      sendAiMessage(v);
    };
    if(sendBtn) sendBtn.onclick = doSend;
    wireAutoResizeTextarea('ai-input');
    if(inputEl){
      // Không tự động focus — đồng bộ với các module AI khác (Ghi chú nhanh/Tuyên truyền/Thêm nhanh
      // bằng AI): mặc định KHÔNG có con trỏ văn bản, chỉ khi người dùng TỰ bấm vào khung chat mới có
      // con trỏ để nhập. (Trước đây dòng focus() gắn cứng ở đây chạy lại MỖI LẦN vẽ lại toàn bộ khung
      // chat — kể cả khi chỉ bấm nút "Thêm thành phần" cũng kích hoạt vẽ lại — khiến con trỏ tự xuất
      // hiện ngoài ý muốn, đây là lỗi thật đã xảy ra, nay xoá hẳn dòng gây lỗi.)
      // Yêu cầu 5: Enter thường = xuống dòng (mặc định của textarea, không preventDefault);
      // Ctrl+Enter (hoặc Cmd+Enter trên Mac) = gửi tin nhắn ngay.
      inputEl.addEventListener('keydown', (e)=>{
        if(e.key==='Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); doSend(); }
      });
    }
  }

