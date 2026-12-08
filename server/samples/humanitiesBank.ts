import { RawSampleQuestion, HighSchoolGrade as SampleGrade } from './types';

type HumanitiesBank = Record<
  'Văn' | 'Sử' | 'Địa' | 'GDCD',
  Record<
    SampleGrade,
    {
      comprehension: RawSampleQuestion[];
      application: RawSampleQuestion[];
      advancedApplication: RawSampleQuestion[];
    }
  >
>;

const q = (
  questionText: string,
  correctOption: string,
  distractors: [string, string, string],
  explanation: string,
  topic: string,
  cognitiveLevel: 'comprehension' | 'application' | 'advancedApplication'
): RawSampleQuestion => ({
  questionText,
  correctOption,
  distractors,
  explanation,
  topic,
  cognitiveLevel,
});

const HUMANITIES_BANK: HumanitiesBank = {
  Văn: {
    'Lớp 10': {
      comprehension: [
        q(
          'Đặc trưng nổi bật của sử thi anh hùng (như "Đăm Săn") là gì?',
          'Ngợi ca người anh hùng đại diện cho sức mạnh, lí tưởng và danh dự của cộng đồng',
          ['Phản ánh sinh hoạt đời thường bằng ngôn ngữ trào lộng', 'Thể hiện nỗi buồn cá nhân trước thiên nhiên', 'Chỉ ghi chép các sự kiện lịch sử có ngày tháng cụ thể'],
          'Sử thi anh hùng ra đời trong xã hội cổ đại, tôn vinh vẻ đẹp kì vĩ và khát vọng của cộng đồng qua hình tượng người anh hùng.',
          'Sử thi dân gian',
          'comprehension'
        ),
        q(
          'Trong thể thơ Đường luật (thất ngôn bát cú), hai cặp câu nào thường bắt buộc phải đối nhau?',
          'Cặp câu thực (3-4) và cặp câu luận (5-6)',
          ['Cặp câu đề (1-2) và cặp câu kết (7-8)', 'Cặp câu đề (1-2) và cặp câu thực (3-4)', 'Chỉ có cặp câu kết (7-8)'],
          'Kết cấu chuẩn của bài thơ thất ngôn bát cú Đường luật gồm Đề - Thực - Luận - Kết, trong đó phép đối bắt buộc ở hai câu thực và hai câu luận.',
          'Thơ Đường luật',
          'comprehension'
        ),
        q(
          'Chèo cổ Việt Nam thuộc loại hình nghệ thuật nào?',
          'Sân khấu dân gian mang tính tổng hợp (hát, múa, nói, diễn)',
          ['Thơ trữ tình bác học', 'Tiểu thuyết chương hồi', 'Kịch nói hiện đại phương Tây'],
          'Chèo cổ là loại hình kịch hát dân gian truyền thống của vùng đồng bằng Bắc Bộ, kết hợp hát, múa, lời thoại và nhạc cụ dân tộc.',
          'Sân khấu dân gian',
          'comprehension'
        ),
        q(
          'Yếu tố nào giữ vai trò cốt lõi tạo nên sức thuyết phục của một văn bản nghị luận?',
          'Hệ thống luận điểm rõ ràng, lí lẽ sắc bén và dẫn chứng xác thực',
          ['Cốt truyện li kì và nhiều nhân vật đối lập', 'Nhịp điệu dồn dập và vần chân liên tiếp', 'Lời thoại hài hước của nhân vật phụ'],
          'Văn nghị luận thuyết phục người đọc bằng lập luận logic gồm luận điểm, lí lẽ và bằng chứng xác đáng.',
          'Văn nghị luận',
          'comprehension'
        ),
        q(
          'Trong "Bình Ngô đại cáo" của Nguyễn Trãi, tư tưởng nhân nghĩa được hiểu cốt lõi là:',
          'Yên dân và trừ bạo (lấy dân làm gốc, bảo vệ hòa bình cho nhân dân)',
          ['Tuân thủ tuyệt đối lễ giáo phong kiến cứng nhắc', 'Mở rộng lãnh thổ bằng chiến tranh xâm lược', 'Ẩn cư xa lánh việc đời'],
          'Nguyễn Trãi mở đầu bài cáo bằng khẳng định "Việc nhân nghĩa cốt ở yên dân / Quân điếu phạt trước lo trừ bạo".',
          'Văn học trung đại',
          'comprehension'
        ),
        q(
          'Ngôi kể thứ ba trong truyện ngắn có ưu thế nổi bật nào?',
          'Người kể chuyện có thể bao quát nhiều không gian, thời gian và nội tâm nhiều nhân vật',
          ['Người kể chuyện chỉ biết duy nhất suy nghĩ của bản thân mình', 'Không thể miêu tả ngoại hình nhân vật', 'Bắt buộc dùng ngôn ngữ đối thoại 100%'],
          'Ngôi kể thứ ba toàn tri hoặc hạn tri giúp tác giả linh hoạt dịch chuyển điểm nhìn giữa các sự kiện và nhân vật.',
          'Truyện kể',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Trong đoạn trích "Chiến thắng Mtao Mxây", việc Đăm Săn từ chối đánh lén khi Mtao Mxây đang quay lưng thể hiện phẩm chất gì?',
          'Lòng thượng võ, đường hoàng và danh dự cao quý của người anh hùng sử thi',
          ['Sự thiếu quyết đoán trong chiến đấu', 'Tâm lí sợ hãi trước sức mạnh của kẻ thù', 'Mong muốn giảng hòa để chia đất'],
          'Đăm Săn thách đấu công khai, không đánh trộm sau lưng nhằm bảo vệ danh dự và uy tín của tù trưởng anh hùng.',
          'Sử thi Đăm Săn',
          'application'
        ),
        q(
          'Câu thơ "Sóng biếc theo làn hơi gợn tí / Lá vàng trước gió khẽ đưa vèo" (Nguyễn Khuyến) sử dụng biện pháp tu từ và bút pháp gì đặc sắc?',
          'Nghệ thuật đối thanh, đối ý và lấy động tả tĩnh',
          ['Ẩn dụ chuyển đổi cảm giác', 'Nói quá kết hợp châm biếm', 'Điệp ngữ vòng tròn'],
          'Hai câu thực đối nhau nhịp nhàng ("sóng biếc" - "lá vàng", "hơi gợn tí" - "khẽ đưa vèo"), gợi vẻ tĩnh lặng thanh sơ của mùa thu.',
          'Thơ Nôm Đường luật',
          'application'
        ),
        q(
          'Từ ngữ "khẽ đưa vèo" trong bài "Thu điếu" của Nguyễn Khuyến diễn tả điều gì?',
          'Chuyển động rất nhẹ nhưng thoáng nhanh của chiếc lá vàng trong không gian tĩnh mịch',
          ['Cơn bão lớn làm rụng hết lá cây', 'Sự nặng nề, chậm chạp của thời gian', 'Âm thanh ồn ào nơi phố thị'],
          '"Khẽ" gợi sự nhẹ nhàng, "vèo" gợi sự nhanh gọn, cho thấy sự quan sát tinh tế của nhà thơ trước cảnh thu.',
          'Thơ Nôm Đường luật',
          'application'
        ),
        q(
          'Hình ảnh "những cánh buồm" hay "con thuyền" trong thơ trung đại thường mang ý nghĩa biểu tượng cho điều gì?',
          'Hành trình cuộc đời, khát vọng vươn xa hoặc nỗi cô đơn giữa không gian rộng lớn',
          ['Sự phát triển của ngành đóng tàu công nghiệp', 'Khung cảnh chợ nổi nhộn nhịp', 'Sự trói buộc trong gia đình'],
          'Trong thi pháp cổ điển, cánh buồm giữa sông nước mênh mông gợi tâm thế lữ khách và nỗi niềm suy tư về thời cuộc.',
          'Thi pháp thơ trung đại',
          'application'
        ),
        q(
          'Khi phân tích nhân vật Thị Mầu trong trích đoạn chèo "Thị Mầu lên chùa", chi tiết nào thể hiện sự phá cách táo bạo với lễ giáo phong kiến?',
          'Chủ động bày tỏ tình cảm và khát vọng hạnh phúc lứa đôi tự nhiên',
          ['Tuân thủ mọi phép tắc khắt khe của gia đình', 'Từ chối giao tiếp với mọi người xung quanh', 'Rời bỏ quê hương đi buôn bán xa'],
          'Thị Mầu đại diện cho tiếng nói khao khát tự do yêu đương, vượt qua rào cản lễ giáo hà khắc.',
          'Chèo cổ',
          'application'
        ),
        q(
          'Trong "Bình Ngô đại cáo", việc Nguyễn Trãi liệt kê hàng loạt triều đại Đinh, Lí, Trần, Hán, Đường, Tống, Nguyên song song nhau nhằm khẳng định:',
          'Nước Đại Việt có chủ quyền, văn hiến và lịch sử độc lập ngang hàng với phương Bắc',
          ['Đại Việt phụ thuộc vào triều đình phương Bắc', 'Sự khác biệt về khí hậu giữa hai miền', 'Lịch sử chỉ bắt đầu từ thời nhà Lê'],
          'Phép liệt kê sóng đôi khẳng định vị thế bình đẳng, độc lập tự chủ lâu đời của dân tộc Đại Việt.',
          'Bình Ngô đại cáo',
          'application'
        ),
        q(
          'Mục đích của việc sử dụng câu hỏi tu từ trong văn bản nghị luận xã hội là gì?',
          'Khơi gợi suy ngẫm, nhấn mạnh luận điểm và tạo sự đối thoại với người đọc',
          ['Thể hiện người viết không nắm chắc vấn đề', 'Thay thế hoàn toàn các dẫn chứng thực tế', 'Làm giảm tính trang trọng của bài viết'],
          'Câu hỏi tu từ không nhằm hỏi để lấy thông tin mà để tác động nhận thức, lôi cuốn người đọc đồng tình với quan điểm.',
          'Tiếng Việt & Nghị luận',
          'application'
        ),
        q(
          'Khi viết bài văn nghị luận về một vấn đề xã hội, bước lập luận phản biện (đối thoại với ý kiến trái chiều) có tác dụng:',
          'Giúp bài viết khách quan, sâu sắc và tăng sức thuyết phục',
          ['Làm người đọc quên mất luận điểm chính', 'Kéo dài độ dài bài viết một cách hình thức', 'Phủ nhận toàn bộ lập luận ban đầu'],
          'Nhìn nhận khía cạnh ngược lại và phản biện có căn cứ chứng tỏ tư duy đa chiều và sự vững chắc của lập luận.',
          'Kĩ năng viết nghị luận',
          'application'
        ),
        q(
          'Trong một văn bản thông tin tổng hợp (có đồ họa, bảng số liệu và chữ viết), sự kết hợp phương tiện phi ngôn ngữ giúp:',
          'Trực quan hóa dữ liệu phức tạp, giúp người đọc tiếp nhận nhanh và chính xác hơn',
          ['Thay thế hoàn toàn việc đọc hiểu nội dung chữ', 'Biến văn bản thông tin thành truyện hư cấu', 'Che giấu những thông tin không chính xác'],
          'Bảng biểu, sơ đồ, hình ảnh minh họa bổ trợ đắc lực cho kênh chữ trong văn bản thông tin hiện đại.',
          'Đọc hiểu văn bản thông tin',
          'application'
        ),
        q(
          'Điểm giống nhau giữa thần thoại Hy Lạp và thần thoại Việt Nam là gì?',
          'Đều giải thích nguồn gốc vũ trụ, hiện tượng tự nhiên và khát vọng chinh phục thế giới của người cổ đại',
          ['Đều viết theo thể thơ lục bát', 'Đều phản ánh xã hội công nghiệp hiện đại', 'Đều chỉ nói về lịch sử chiến tranh thế kỉ XX'],
          'Thần thoại ở mọi nền văn hóa đều phản ánh nhận thức sơ khai và trí tưởng tượng bay bổng của con người về tự nhiên và nguồn cội.',
          'Thần thoại',
          'application'
        ),
        q(
          'Biện pháp tu từ ẩn dụ khác với so sánh ở điểm cơ bản nào?',
          'Ẩn dụ lược bỏ vế được so sánh và từ so sánh, chỉ giữ lại hình ảnh mang nét tương đồng',
          ['Ẩn dụ luôn dùng từ "như", "tựa", "là"', 'Ẩn dụ chỉ dùng trong văn bản khoa học', 'So sánh không cần sự tương đồng giữa hai sự vật'],
          'Ẩn dụ là phép so sánh ngầm, gọi tên sự vật hiện tượng này bằng tên sự vật hiện tượng khác có nét tương đồng.',
          'Biện pháp tu từ',
          'application'
        ),
        q(
          'Lỗi sai phổ biến về trật tự từ hoặc liên kết câu trong đoạn văn là:',
          'Các câu đứng cạnh nhau nhưng không cùng hướng về chủ đề chung (lỗi lạc chủ đề)',
          ['Sử dụng dấu chấm kết thúc câu trần thuật', 'Dùng từ nối hợp lí để chuyển ý', 'Mỗi đoạn văn trình bày một ý lớn thống nhất'],
          'Tính mạch lạc của đoạn văn đòi hỏi các câu phải liên kết chặt chẽ và phục vụ cùng một chủ đề.',
          'Thực hành tiếng Việt',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Vì sao nói giá trị nhân đạo trong văn học trung đại Việt Nam thường gắn liền với tinh thần dân tộc?',
          'Vì thương dân, bảo vệ cuộc sống bình yên cho nhân dân gắn chặt với khát vọng giữ vững độc lập, chủ quyền đất nước',
          ['Vì văn học trung đại chỉ viết bằng chữ Hán', 'Vì các tác giả chỉ miêu tả cảnh thiên nhiên cung đình', 'Vì nhân đạo chỉ là chuyện bố thí vật chất'],
          'Ở những tác phẩm lớn như Bình Ngô đại cáo, khát vọng yên dân luôn thống nhất với ý chí bảo vệ giang sơn trước ngoại xâm.',
          'Chuyên đề văn học trung đại',
          'advancedApplication'
        ),
        q(
          'Ý nghĩa triết lí sâu xa từ hình tượng người anh hùng sử thi khi đối mặt với thử thách sinh tử là:',
          'Sức mạnh cá nhân chỉ thực sự thăng hoa khi hòa vào ý chí sinh tồn và khát vọng vươn lên của cả cộng đồng',
          ['Cá nhân phải tách rời hoàn toàn khỏi thị tộc mới mạnh mẽ', 'Thắng bại hoàn toàn phụ thuộc vào may rủi ngẫu nhiên', 'Chiến tranh là mục tiêu duy nhất của con người'],
          'Người anh hùng sử thi là kết tinh vẻ đẹp cộng đồng; chiến thắng của họ bảo vệ sự phồn vinh cho buôn làng.',
          'Thẩm bình văn học dân gian',
          'advancedApplication'
        ),
        q(
          'Trong một bài nghị luận về "Giá trị của sự tử tế trong kỉ nguyên số", cách mở rộng vấn đề nào thể hiện tư duy sâu sắc nhất?',
          'Đặt sự tử tế trong mối tương quan với trách nhiệm công dân mạng, văn hóa ứng xử và giới hạn của tự do ngôn luận',
          ['Chỉ kể lại một câu chuyện cổ tích rồi kết thúc', 'Khẳng định mạng xã hội chỉ toàn điều tiêu cực', 'Liệt kê 10 định nghĩa từ điển về từ "tử tế"'],
          'Liên hệ thực tiễn đa chiều giúp vấn đề nghị luận chạm tới bối cảnh thời đại và gợi hành động cụ thể.',
          'Nghị luận xã hội nâng cao',
          'advancedApplication'
        ),
        q(
          'Điểm gặp gỡ về vẻ đẹp tâm hồn trong thơ thiên nhiên của Nguyễn Trãi và Nguyễn Bỉnh Khiêm là gì?',
          'Tâm hồn thanh cao, hòa hợp với thiên nhiên và giữ gìn cốt cách trong sạch giữa biến động thời cuộc',
          ['Thái độ thờ ơ, quay lưng hoàn toàn với nỗi khổ của nhân dân', 'Niềm say mê lối sống xa hoa chốn quan trường', 'Sự bi quan tuyệt vọng dẫn đến từ bỏ sáng tác'],
          'Dù lui về ẩn dật hay đối diện thăng trầm, các nhà nho tiết tháo đều tìm thấy ở thiên nhiên sự thanh lọc tâm hồn và giữ trọn nhân cách.',
          'So sánh tác gia văn học',
          'advancedApplication'
        ),
        q(
          'Khi phân tích hiệu quả nghệ thuật của điểm nhìn trần thuật thay đổi linh hoạt trong truyện hiện đại, người viết cần chú ý điều gì?',
          'Chỉ ra sự dịch chuyển điểm nhìn đã bộc lộ những góc khuất tâm lí và tính đa thanh của đời sống như thế nào',
          ['Chỉ đếm số lần xuất hiện tên nhân vật chính', 'Tóm tắt lại cốt truyện theo trình tự thời gian', 'Chép nguyên văn toàn bộ đoạn đối thoại'],
          'Phân tích điểm nhìn phải gắn với giá trị biểu đạt: giúp người đọc nhìn nhận nhân vật khách quan và sâu sắc hơn.',
          'Lí luận văn học',
          'advancedApplication'
        ),
        q(
          'Tại sao việc lạm dụng từ Hán Việt không đúng ngữ cảnh có thể làm giảm hiệu quả giao tiếp của văn bản?',
          'Dễ gây nặng nề, thiếu tự nhiên, thậm chí sai sắc thái biểu cảm hoặc làm người đọc hiểu nhầm nghĩa',
          ['Vì từ Hán Việt không thuộc vốn từ tiếng Việt', 'Vì từ Hán Việt không thể dùng trong văn bản hành chính', 'Vì từ Hán Việt luôn mang nghĩa tiêu cực'],
          'Sử dụng từ Hán Việt cần đúng lúc, đúng chỗ để phát huy sắc thái trang trọng, khái quát; lạm dụng sẽ gây sáo rỗng.',
          'Phong cách ngôn ngữ',
          'advancedApplication'
        ),
      ],
    },
    'Lớp 11': {
      comprehension: [
        q(
          'Tác phẩm "Chí Phèo" của Nam Cao thuộc giai đoạn và trào lưu văn học nào?',
          'Văn học hiện thực phê phán giai đoạn 1930–1945',
          ['Văn học lãng mạn thế kỉ XIX', 'Văn học trung đại thế kỉ XVIII', 'Văn học sử thi sau năm 1975'],
          'Nam Cao là cây bút xuất sắc của trào lưu hiện thực phê phán trước Cách mạng tháng Tám với cái nhìn nhân đạo sâu sắc.',
          'Văn học hiện thực 1930-1945',
          'comprehension'
        ),
        q(
          'Hình tượng "con tàu" trong truyện ngắn "Hai đứa trẻ" của Thạch Lam tượng trưng cho điều gì?',
          'Ánh sáng, sự sống sôi động và ước mơ thoát khỏi cuộc sống tù đọng nơi phố huyện',
          ['Mối đe dọa phá hủy cảnh quan thiên nhiên', 'Sự phát triển vượt bậc của phố huyện nghèo', 'Nỗi sợ hãi công nghệ của chị em Liên'],
          'Chuyến tàu đêm từ Hà Nội về mang theo ánh sáng rực rỡ, khuấy động không gian tĩnh mịch và thắp lên khát vọng đổi đời.',
          'Truyện ngắn Thạch Lam',
          'comprehension'
        ),
        q(
          'Đặc điểm nổi bật của thơ Xuân Diệu trong phong trào Thơ mới là:',
          'Cái tôi cá nhân mãnh liệt, khát vọng giao cảm với đời và cảm quan thời gian gấp gáp',
          ['Giọng điệu trang nghiêm cổ kính theo lối Đường luật', 'Miêu tả chiến tranh bằng giọng sử thi hào hùng', 'Lối viết trào phúng châm biếm quan lại'],
          'Xuân Diệu được mệnh danh là "nhà thơ mới nhất trong các nhà thơ mới" với tiếng nói yêu đời, yêu tuổi trẻ nồng nàn.',
          'Phong trào Thơ mới',
          'comprehension'
        ),
        q(
          'Nhân vật Vũ Như Tô trong vở bi kịch "Vũ Như Tô" (Nguyễn Huy Tưởng) gặp xung đột bi kịch cốt lõi giữa:',
          'Khát vọng sáng tạo nghệ thuật cao siêu và lợi ích thiết thực, đời sống lầm than của nhân dân',
          ['Tình yêu đôi lứa và sự ngăn cấm của dòng họ', 'Thiên nhiên khắc nghiệt và kĩ thuật xây dựng thô sơ', 'Lòng tham tiền bạc và sự lười biếng'],
          'Cửu Trùng Đài là giấc mộng nghệ thuật tuyệt đỉnh của Vũ Như Tô nhưng lại được xây trên mồ hôi, nước mắt của dân chúng.',
          'Bi kịch',
          'comprehension'
        ),
        q(
          'Trong đoạn trích "Hạnh phúc của một tang gia" (trích "Số đỏ" - Vũ Trọng Phụng), nghệ thuật chủ đạo được sử dụng là:',
          'Nghệ thuật trào phúng sắc bén, phóng đại nghịch lí và mỉa mai thói đạo đức giả',
          ['Bút pháp trữ tình lãng mạn, ca ngợi tình cảm gia đình', 'Khuynh hướng sử thi trang trọng', 'Lối tự sự cổ tích dân gian'],
          'Vũ Trọng Phụng phơi bày sự suy đồi đạo đức của xã hội thượng lưu tư sản thành thị qua đám ma đầy nghịch lí.',
          'Tiểu thuyết trào phúng',
          'comprehension'
        ),
        q(
          'Biện pháp "điệp cấu trúc" trong văn bản văn học có tác dụng chính là:',
          'Nhấn mạnh ý, tạo nhịp điệu hài hòa và tăng sức gợi cảm, thuyết phục',
          ['Làm giảm số lượng từ vựng của văn bản', 'Thay đổi thể loại văn bản từ thơ sang kịch', 'Che giấu cảm xúc của chủ thể trữ tình'],
          'Lặp lại một kiểu cấu trúc cú pháp giúp khắc sâu hình ảnh, cảm xúc và tạo âm hưởng ngân vang cho câu văn, câu thơ.',
          'Thực hành tiếng Việt',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Chi tiết bát cháo hành của Thị Nở trong "Chí Phèo" có ý nghĩa bước ngoặt như thế nào đối với nhân vật Chí Phèo?',
          'Đánh thức phần nhân tính lương thiện và khát khao được làm hòa với mọi người trong Chí',
          ['Giúp Chí Phèo giàu có hơn nhờ bán cháo', 'Làm Chí Phèo càng thêm căm thù bà cô Thị Nở', 'Khiến Chí Phèo quyết định bỏ làng đi làm phu đồn điền'],
          'Lần đầu tiên được chăm sóc bằng tình người mộc mạc, Chí Phèo rơi nước mắt và thèm lương thiện.',
          'Chí Phèo - Nam Cao',
          'application'
        ),
        q(
          'Trong bài thơ "Vội vàng", câu thơ "Của ong bướm này đây tuần tháng mật / Này đây hoa của đồng nội xanh rì" thể hiện cảm nhận thiên nhiên như thế nào?',
          'Thiên nhiên tươi đẹp như một bữa tiệc trần thế tràn đầy sức sống và tình yêu',
          ['Thiên nhiên hoang tàn, lạnh lẽo và xa cách con người', 'Cảnh sắc thiên nhiên đơn điệu, buồn tẻ', 'Thế giới siêu hình tách biệt khỏi đời sống'],
          'Điệp ngữ "này đây" kết hợp hình ảnh căng tràn nhựa sống thể hiện sự say mê của Xuân Diệu trước vẻ đẹp mùa xuân trần thế.',
          'Vội vàng - Xuân Diệu',
          'application'
        ),
        q(
          'Nét độc đáo trong nghệ thuật kể chuyện của Thạch Lam ở "Hai đứa trẻ" là:',
          'Truyện hầu như không có cốt truyện li kì mà đi sâu vào dòng tâm trạng và cảm giác tinh tế',
          ['Sử dụng nhiều tình tiết trinh thám giật gân', 'Xây dựng hệ thống xung đột giai cấp trực diện quyết liệt', 'Dùng ngôn ngữ khoa học khô khan'],
          'Thạch Lam thuộc Tự lực văn đoàn nhưng có phong cách riêng nhẹ nhàng, sâu lắng, giàu chất thơ.',
          'Hai đứa trẻ - Thạch Lam',
          'application'
        ),
        q(
          'Vì sao câu nói "Ai cho tao lương thiện?" của Chí Phèo mang giá trị tố cáo xã hội mạnh mẽ?',
          'Vạch trần xã hội thực dân nửa phong kiến tàn bạo đã cướp đi cả nhân hình lẫn nhân tính và chặn đường hoàn lương của người nông dân',
          ['Thể hiện sự yếu đuối cá nhân của Chí Phèo trước công việc đồng áng', 'Khẳng định chỉ cần có tiền là sẽ trở thành người tốt', 'Cho thấy làng Vũ Đại không có người nào lương thiện'],
          'Câu hỏi đau đớn ấy kết án cả hệ thống áp bức đã đẩy con người vào bước đường cùng không lối thoát.',
          'Chí Phèo - Nam Cao',
          'application'
        ),
        q(
          'Trong "Chữ người tử tù" (Nguyễn Tuân), cảnh cho chữ cuối tác phẩm được gọi là "một cảnh tượng xưa nay chưa từng có" vì:',
          'Việc sáng tạo cái đẹp thanh cao diễn ra ngay trong buồng giam tăm tối, giữa tử tù và viên quản ngục',
          ['Người viết chữ sử dụng bút máy hiện đại lần đầu tiên', 'Buồng giam được trang trí như cung điện', 'Huấn Cao được tha bổng ngay trước khi viết chữ'],
          'Sự đảo ngược vị thế (kẻ tử tù uy nghi ban chữ, người cai ngục khúm núm lĩnh nhận) tôn vinh sự chiến thắng của cái Đẹp và Thiên lương.',
          'Chữ người tử tù',
          'application'
        ),
        q(
          'Trong bài thơ "Tràng giang" của Huy Cận, nỗi buồn của cái tôi cá nhân hòa quyện với tình cảm nào?',
          'Nỗi sầu nhân thế mênh mang và tình yêu quê hương đất nước thầm kín',
          ['Niềm vui hân hoan trước cảnh sông nước tấp nập', 'Sự thờ ơ trước cảnh sắc thiên nhiên', 'Khát vọng chinh phục biển khơi bằng tàu chiến'],
          'Câu kết "Không khói hoàng hôn cũng nhớ nhà" bộc lộ nỗi nhớ quê hương sâu nặng trong tâm hồn nhà thơ.',
          'Tràng giang - Huy Cận',
          'application'
        ),
        q(
          'Khi giải thích nghĩa của từ trong ngữ cảnh, nếu chỉ tra từ điển mà bỏ qua văn cảnh (ngữ cảnh) thì dễ mắc lỗi gì?',
          'Hiểu máy móc, bỏ sót nghĩa chuyển, hàm ý hoặc sắc thái biểu cảm riêng của tác giả',
          ['Hiểu sâu sắc hơn ý đồ nghệ thuật của văn bản', 'Phát hiện chính xác mọi biện pháp ẩn dụ', 'Xác định được đúng niên đại sáng tác tác phẩm'],
          'Từ trong tác phẩm văn học thường mang nghĩa lâm thời và giá trị biểu cảm gắn với ngữ cảnh cụ thể.',
          'Thực hành tiếng Việt',
          'application'
        ),
        q(
          'Cách đặt nhan đề "Hạnh phúc của một tang gia" chứa đựng mâu thuẫn gì?',
          'Mâu thuẫn giữa "hạnh phúc" (niềm vui) và "tang gia" (nỗi đau mất mát), qua đó châm biếm sự bất hiếu giả dối',
          ['Mâu thuẫn giữa người giàu và người nghèo ở nông thôn', 'Mâu thuẫn giữa thành thị và miền núi', 'Sự nhầm lẫn chính tả của người biên tập'],
          'Nhan đề mang tính nghịch lí sắc lạnh, tóm gọn bản chất lố lăng của gia đình cụ cố Hồng khi cụ cố tổ qua đời.',
          'Số đỏ - Vũ Trọng Phụng',
          'application'
        ),
        q(
          'Trong bài thơ "Đây thôn Vĩ Dạ" (Hàn Mặc Tử), câu hỏi tu từ đầu bài "Sao anh không về chơi thôn Vĩ?" mang sắc thái tình cảm gì?',
          'Vừa như lời mời gọi tha thiết, vừa như lời trách móc nhẹ nhàng đầy thương nhớ',
          ['Sự xua đuổi lạnh lùng, dứt khoát', 'Lời chất vấn mang tính hành chính', 'Thái độ giễu cợt người nghe'],
          'Câu hỏi tu từ mở ra bức tranh xứ Huế mộng mơ và nỗi niềm khao khát giao hòa với cuộc đời của thi sĩ.',
          'Đây thôn Vĩ Dạ',
          'application'
        ),
        q(
          'Khi viết bài thuyết minh có lồng ghép yếu tố tự sự và miêu tả, tác dụng chính là:',
          'Giúp tri thức khoa học/đời sống trở nên sinh động, hấp dẫn và dễ hình dung hơn',
          ['Biến văn bản thuyết minh thành truyện cổ tích hư cấu', 'Loại bỏ hoàn toàn tính chính xác của số liệu', 'Khiến người đọc không nhận ra đối tượng thuyết minh'],
          'Kết hợp hợp lí miêu tả và tự sự làm mềm mại lời văn thuyết minh mà vẫn đảm bảo tính khách quan, chuẩn xác.',
          'Kĩ năng viết thuyết minh',
          'application'
        ),
        q(
          'Mối quan hệ giữa "tả cảnh" và "ngụ tình" trong thơ trữ tình hiện đại như "Tràng giang" thể hiện ở điểm nào?',
          'Mỗi nét vẽ không gian (sóng gợn, cồn nhỏ, bến cô liêu) đều phản chiếu tâm trạng cô đơn, khắc khoải của chủ thể',
          ['Cảnh vật được chụp ảnh nguyên xi không mang cảm xúc', 'Tình cảm được tách thành một chương riêng ở cuối bài', 'Thiên nhiên luôn đối lập hoàn toàn với cảm xúc nhà thơ'],
          'Cảnh và tình tương giao mật thiết giúp hình tượng thơ giàu chiều sâu thẩm mĩ.',
          'Thơ mới 1932-1945',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Điểm mới mẻ trong quan niệm nghệ thuật về con người của Nam Cao so với các nhà văn hiện thực cùng thời là gì?',
          'Không chỉ phản ánh nỗi khổ vật chất mà đi sâu khám phá bi kịch tinh thần, sự tha hóa và vẻ đẹp nhân tính bị vùi lấp',
          ['Chỉ miêu tả ngoại hình kì dị của nhân vật', 'Đề cao cuộc sống xa hoa của tầng lớp quý tộc', 'Cho rằng con người không thể tự nhận thức bản thân'],
          'Nam Cao luôn trăn trở về nhân phẩm con người và đặt ra vấn đề "sống mòn", giữ gìn lương tri.',
          'Phong cách Nam Cao',
          'advancedApplication'
        ),
        q(
          'Ý nghĩa bi kịch của Vũ Như Tô khi Cửu Trùng Đài bị thiêu rụi đặt ra bài học gì cho mối quan hệ giữa nghệ thuật và cuộc sống?',
          'Nghệ thuật chân chính không thể tách rời đời sống nhân dân; cái Đẹp phải gắn bó hài hòa với cái Thiện và lợi ích cộng đồng',
          ['Nghệ thuật nên phục vụ riêng một nhóm người quyền lực', 'Không nên xây dựng bất kì công trình kiến trúc lớn nào', 'Mọi nghệ sĩ đều phải từ bỏ sáng tạo'],
          'Bi kịch của Vũ Như Tô cho thấy sai lầm khi theo đuổi nghệ thuật thuần túy bất chấp nỗi thống khổ của nhân dân.',
          'Bi kịch Vũ Như Tô',
          'advancedApplication'
        ),
        q(
          'Sự khác biệt căn bản giữa cảm nhận thời gian của thơ cổ điển (tuần hoàn, vĩnh hằng) và thơ Xuân Diệu (tuyến tính, hữu hạn) dẫn đến thái độ sống gì ở Xuân Diệu?',
          'Sống vội vàng, tận hiến từng giây phút tuổi trẻ vì nhận thức thời gian một đi không trở lại',
          ['Thái độ buông xuôi, chờ đợi kiếp sau', 'Sự ung dung nhàn tản ngoài vòng trần thế', 'Nỗi sợ hãi dẫn đến từ chối yêu thương'],
          'Ý thức thời gian tuyến tính khắc nghiệt làm nên chất men say sống mãnh liệt trong thơ Xuân Diệu.',
          'Quan niệm thời gian trong văn học',
          'advancedApplication'
        ),
        q(
          'Khi so sánh nhân vật Huấn Cao ("Chữ người tử tù") và nhân vật Chí Phèo ("Chí Phèo"), điểm chung về cảm hứng nhân đạo của hai tác giả là gì?',
          'Trân trọng, phát hiện và khẳng định ánh sáng thiên lương tiềm ẩn trong những con người bị xã hội kết án hoặc đẩy vào bên lề',
          ['Cả hai nhân vật đều xuất thân từ tầng lớp địa chủ giàu có', 'Cả hai tác phẩm đều kết thúc bằng lễ cưới hạnh phúc', 'Cả hai tác giả đều ca ngợi chế độ thực dân'],
          'Dù viết về người nghệ sĩ tài hoa hay anh nông dân cùng khổ, Nguyễn Tuân và Nam Cao đều hướng về bản chất tốt đẹp của con người.',
          'So sánh nhân vật văn học',
          'advancedApplication'
        ),
        q(
          'Trong bài nghị luận văn học, việc đặt tác phẩm vào bối cảnh lịch sử - văn hóa thời đại sáng tác giúp người viết:',
          'Giải mã đúng nguyên nhân hình thành tư tưởng, tránh suy diễn cảm tính hoặc áp đặt chuẩn mực hiện đại lên quá khứ',
          ['Biến bài văn thành bài tổng hợp niên biểu lịch sử thuần túy', 'Bỏ qua việc phân tích ngôn từ và hình ảnh nghệ thuật', 'Chép lại tiểu sử tác giả thay cho luận điểm'],
          'Tiếp cận tác phẩm gắn với bối cảnh văn hóa - lịch sử là nguyên tắc khoa học của nghiên cứu và phê bình văn học.',
          'Phương pháp nghị luận văn học',
          'advancedApplication'
        ),
        q(
          'Giá trị vượt thời đại của tiếng cười trào phúng trong "Số đỏ" (Vũ Trọng Phụng) đối với xã hội hiện đại là:',
          'Cảnh tỉnh thói háo danh, sống giả dối, chạy theo hình thức hào nhoáng mà đánh mất giá trị thực chất',
          ['Khuyến khích mọi người học cách nói dối để thăng tiến', 'Ca ngợi phong trào Âu hóa hình thức', 'Phủ nhận vai trò của y học hiện đại'],
          'Thói xu thời, đạo đức giả được Vũ Trọng Phụng châm biếm vẫn còn tính thời sự cảnh tỉnh ở nhiều thời đại.',
          'Giá trị hiện thực Số đỏ',
          'advancedApplication'
        ),
      ],
    },
    'Lớp 12': {
      comprehension: [
        q(
          'Thể thơ chủ đạo của bài thơ "Tây Tiến" (Quang Dũng) là:',
          'Thể thơ thất ngôn (bảy chữ), kết hợp nhịp điệu linh hoạt, phóng khoáng',
          ['Thể thơ lục bát truyền thống', 'Thể thơ song thất lục bát', 'Thơ ngũ ngôn Đường luật'],
          '"Tây Tiến" viết theo thể bảy chữ với âm hưởng vừa bi tráng vừa lãng mạn, khắc họa hình tượng người lính Tây Tiến.',
          'Thơ kháng chiến',
          'comprehension'
        ),
        q(
          'Nhân vật Việt trong truyện ngắn "Những đứa con trong gia đình" (Nguyễn Thi) hoặc nhân vật Mị trong "Vợ chồng A Phủ" (Tô Hoài) nổi bật với quá trình chuyển biến nào?',
          'Từ thân phận bị áp bức, cam chịu đến sự trỗi dậy khát vọng sống, khát vọng tự do và tinh thần phản kháng',
          ['Từ giàu sang trở nên sa sút vì cờ bạc', 'Từ thành thị chuyển về nông thôn làm ruộng', 'Không có sự thay đổi tâm lí nào từ đầu đến cuối'],
          'Sức sống tiềm tàng và tinh thần vùng lên tự giải phóng là cảm hứng nhân đạo lớn trong văn xuôi cách mạng.',
          'Văn xuôi hiện đại Việt Nam',
          'comprehension'
        ),
        q(
          'Bút kí "Ai đã đặt tên cho dòng sông?" của Hoàng Phủ Ngọc Tường viết về đối tượng trung tâm nào?',
          'Vẻ đẹp đa chiều (địa lí, lịch sử, văn hóa, thi ca) của sông Hương và xứ Huế',
          ['Quá trình xây dựng các nhà máy thủy điện miền Bắc', 'Cuộc sống của ngư dân vùng biển Nam Bộ', 'Lịch sử hình thành sông Hồng thời kì đồ đá'],
          'Hoàng Phủ Ngọc Tường khám phá sông Hương dưới nhiều góc độ, tạo nên hình tượng dòng sông vừa trữ tình vừa anh hùng.',
          'Bút kí - Tùy bút',
          'comprehension'
        ),
        q(
          'Trong "Tuyên ngôn Độc lập" (Hồ Chí Minh), việc trích dẫn Tuyên ngôn Độc lập Mỹ (1776) và Tuyên ngôn Nhân quyền và Dân quyền Pháp (1791) nhằm mục đích:',
          'Khẳng định quyền bình đẳng, tự do bất khả xâm phạm của các dân tộc và dùng chính lí lẽ của đối phương để bác bỏ luận điệu xâm lược ("gậy ông đập lưng ông")',
          ['Thể hiện sự lệ thuộc về chính trị vào các nước phương Tây', 'Giới thiệu lịch sử thế giới cho học sinh', 'So sánh nền kinh tế giữa ba quốc gia'],
          'Đây là chiến lược lập luận sắc bén, vừa nâng tầm chân lí phổ quát vừa có sức thuyết phục quốc tế cao.',
          'Văn chính luận Hồ Chí Minh',
          'comprehension'
        ),
        q(
          'Truyện ngắn "Chiếc thuyền ngoài xa" của Nguyễn Minh Châu đặt ra vấn đề nhận thức sâu sắc nào?',
          'Không thể nhìn đời và nhìn người một cách giản đơn, phiến diện từ vẻ ngoài mà phải thấu hiểu bản chất phức tạp bên trong',
          ['Nghệ thuật nhiếp ảnh chỉ cần chụp cảnh bình minh', 'Nghề chài lưới luôn mang lại thu nhập rất cao', 'Người nghệ sĩ không cần quan tâm đến số phận con người'],
          'Nghịch lí giữa bức ảnh toàn bích ngoài xa và cảnh bạo lực gia đình trên bờ là bài học về cái nhìn đa chiều trong nghệ thuật và cuộc sống.',
          'Văn học sau 1975',
          'comprehension'
        ),
        q(
          'Phong cách ngôn ngữ chính luận có đặc điểm nổi bật là:',
          'Tính công khai về quan điểm chính trị, tính chặt chẽ trong lập luận và tính truyền cảm, thuyết phục',
          ['Sử dụng nhiều khẩu ngữ suồng sã hàng ngày', 'Chỉ dùng các kí hiệu toán học', 'Hoàn toàn tránh dùng biện pháp tu từ'],
          'Văn bản chính luận trình bày trực tiếp quan điểm về các vấn đề xã hội - chính trị bằng lí lẽ sắc bén và cảm xúc chân thành.',
          'Phong cách ngôn ngữ',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Hai câu thơ "Sông Mã xa rồi Tây Tiến ơi! / Nhớ về rừng núi nhớ chơi vơi" (Quang Dũng) sử dụng biện pháp gì để gợi cảm xúc?',
          'Lời gọi thiết tha kết hợp từ láy "chơi vơi" và điệp từ "nhớ", diễn tả nỗi nhớ mênh mông không định hình',
          ['Nghệ thuật nói giảm nói tránh về cái chết', 'Phép ẩn dụ chuyển đổi cảm giác vị giác', 'Lời kể chuyện theo trình tự năm tháng'],
          '"Nhớ chơi vơi" là sáng tạo ngôn từ độc đáo, vừa gợi không gian núi rừng trùng điệp vừa diễn tả nỗi nhớ da diết, bâng khuâng.',
          'Tây Tiến - Quang Dũng',
          'application'
        ),
        q(
          'Hình ảnh "những ngón tay đan" hay "lá cờ đỏ" và câu thơ "Đất Nước là nơi anh đến trường / Đất Nước là nơi em tắm" (Nguyễn Khoa Điềm) thể hiện tư tưởng gì?',
          'Tư tưởng "Đất Nước của Nhân dân": Đất Nước kết tinh từ những điều giản dị, thân thuộc trong đời sống hàng ngày của mỗi người',
          ['Đất Nước chỉ gắn liền với tên tuổi các bậc đế vương', 'Đất Nước là một khái niệm địa lí xa lạ', 'Đất Nước chỉ tồn tại trong sách vở cổ'],
          'Nguyễn Khoa Điềm cảm nhận Đất Nước từ chiều sâu văn hóa, phong tục và sự gắn bó đời thường của nhân dân.',
          'Đất Nước - Nguyễn Khoa Điềm',
          'application'
        ),
        q(
          'Trong "Vợ nhặt" (Kim Lân), chi tiết Tràng và người vợ nhặt cùng bà cụ Tứ quây quần bên bữa cơm ngày đói với "niêu cháo lõng bõng" và "món chè khoán" nói lên điều gì?',
          'Tình người ấm áp, niềm tin vào sự sống và khát vọng hạnh phúc ngay trong hoàn cảnh nạn đói thê thảm năm 1945',
          ['Sự dư dả về lương thực của gia đình Tràng', 'Thái độ ích kỉ, tranh giành của các nhân vật', 'Sự tuyệt vọng hoàn toàn dẫn đến chia li'],
          'Dù đói khát cận kề cái chết, các nhân vật vẫn đùm bọc nhau và hướng về tương lai tươi sáng.',
          'Vợ nhặt - Kim Lân',
          'application'
        ),
        q(
          'Vì sao nhân vật người đàn bà hàng chài trong "Chiếc thuyền ngoài xa" kiên quyết không bỏ người chồng vũ phu tại tòa án huyện?',
          'Vì tình thương con vô bờ bến và nhận thức thực tế khắc nghiệt: gia đình cần người đàn ông làm trụ cột chèo chống trên biển khi sóng gió',
          ['Vì bà rất hài lòng với những trận đòn của chồng', 'Vì bà sợ pháp luật phạt tiền nếu li hôn', 'Vì bà muốn chuyển lên thành phố sống một mình'],
          'Câu chuyện của người đàn bà khiến chánh án Đẩu và nghệ sĩ Phùng nhận ra sự phức tạp của đời sống lao động nghèo.',
          'Chiếc thuyền ngoài xa',
          'application'
        ),
        q(
          'Trong đoạn thơ "Sóng" (Xuân Quỳnh), hai câu "Dữ dội và dịu êm / Ồn ào và lặng lẽ" khắc họa điều gì?',
          'Những trạng thái tâm lí đối cực nhưng thống nhất trong tâm hồn người phụ nữ khi yêu',
          ['Sự thay đổi thời tiết thất thường của biển Đông', 'Cuộc xung đột giữa hai thế hệ trong gia đình', 'Khung cảnh một trận thủy chiến lịch sử'],
          'Cặp tính từ tương phản thể hiện cung bậc tình yêu phong phú, mãnh liệt mà sâu lắng qua hình tượng sóng.',
          'Sóng - Xuân Quỳnh',
          'application'
        ),
        q(
          'Sự kết hợp giữa chất "hùng" (bi tráng) và chất "tình" (lãng mạn) trong đoạn miêu tả chân dung người lính Tây Tiến thể hiện ở chi tiết nào?',
          'Hình ảnh "Đêm mơ Hà Nội dáng kiều thơm" bên cạnh "Áo bào thay chiếu anh về đất / Sông Mã gầm lên khúc độc hành"',
          ['Người lính chỉ ở hậu phương sáng tác thơ ca', 'Không hề nhắc đến bệnh tật hay hi sinh', 'Miêu tả chiến tranh như một chuyến du lịch'],
          'Quang Dũng không né tránh hiện thực khắc nghiệt của chiến tranh nhưng nâng tầm cái chết thành sự bất tử bi tráng.',
          'Tây Tiến - Quang Dũng',
          'application'
        ),
        q(
          'Trong "Việt Bắc" (Tố Hữu), đại từ xưng hô "mình – ta" bắt nguồn từ đâu và tạo hiệu quả nghệ thuật gì?',
          'Bắt nguồn từ ca dao dân ca, tạo âm hưởng ân tình thủy chung như lời tâm tình đôi lứa giữa người đi và người ở',
          ['Bắt nguồn từ văn bản hành chính pháp quy', 'Tạo khoảng cách xa lạ giữa cán bộ và nhân dân', 'Nhấn mạnh quan hệ cấp trên - cấp dưới nghiêm khắc'],
          'Cách xưng hô "mình - ta" truyền thống biến tình cảm cách mạng lớn lao thành nỗi nhớ thương sâu nặng, gần gũi.',
          'Việt Bắc - Tố Hữu',
          'application'
        ),
        q(
          'Biện pháp tu từ "nói giảm nói tránh" trong câu "Áo bào thay chiếu anh về đất" có tác dụng:',
          'Làm dịu bớt nỗi đau thương trước sự hi sinh, đồng thời tôn vinh vẻ đẹp trang trọng, bất tử của người chiến sĩ',
          ['Che giấu sự thật về chiến tranh', 'Tạo tiếng cười châm biếm nhẹ nhàng', 'Diễn tả sự tức giận trước kẻ thù'],
          '"Về đất" thay cho "chết" vừa giảm cảm giác bi lụy vừa thể hiện sự hòa nhập thanh thản vào đất mẹ.',
          'Nghệ thuật ngôn từ',
          'application'
        ),
        q(
          'Khi phân tích hai đoạn trích văn xuôi khác nhau để so sánh, cấu trúc bài viết mạch lạc nhất nên triển khai theo hướng:',
          'Phân tích lần lượt từng đoạn trích theo các bình diện nội dung – nghệ thuật rồi tổng hợp chỉ ra điểm tương đồng và khác biệt lí giải nguyên nhân',
          ['Chỉ phân tích đoạn thứ nhất và bỏ qua đoạn thứ hai', 'Chép xen kẽ từng câu của hai đoạn mà không nhận xét', 'Viết hoàn toàn về tiểu sử hai tác giả'],
          'Cấu trúc phân tích - đối chiếu - lí giải giúp bài nghị luận so sánh văn học vừa sâu từng văn bản vừa nổi bật nét riêng phong cách.',
          'Kĩ năng nghị luận văn học',
          'application'
        ),
        q(
          'Nhân vật Tràng trong "Vợ nhặt" có sự thay đổi tâm lí rõ rệt nhất vào buổi sáng hôm sau (khi tỉnh dậy sau đêm tân hôn) là:',
          'Cảm thấy mình trưởng thành hơn, có trách nhiệm và gắn bó thiết tha với mái ấm gia đình',
          ['Hối hận và muốn bỏ nhà ra đi', 'Trở nên cáu gắt với mẹ già', 'Quên mất nạn đói đang diễn ra'],
          'Hạnh phúc gia đình bất ngờ đã biến anh cu Tràng ngô nghê thành người đàn ông chín chắn, biết vun vén cho tương lai.',
          'Vợ nhặt - Kim Lân',
          'application'
        ),
        q(
          'Trong "Ai đã đặt tên cho dòng sông?", Hoàng Phủ Ngọc Tường ví sông Hương ở thượng nguồn như "một bản trường ca của rừng già" và "cô gái Di-gan phóng khoáng và man dại" nhằm nhấn mạnh:',
          'Vẻ đẹp hùng vĩ, mãnh liệt, đầy cá tính và sức sống nguyên sơ của sông Hương nơi khởi nguồn',
          ['Sự ô nhiễm nguồn nước ở thượng nguồn', 'Sự phẳng lặng, yếu ớt của dòng sông', 'Hoạt động buôn bán sầm uất trên sông'],
          'Hệ thống hình ảnh liên tưởng táo bạo cho thấy nét tính cách mạnh mẽ ít biết của dòng sông vốn thường được coi là dịu dàng.',
          'Ai đã đặt tên cho dòng sông?',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Nhận định "Nghệ thuật không phải là ánh trăng lừa dối... nghệ thuật có thể chỉ là tiếng đau khổ kia thoát ra từ những kiếp lầm than" (Nam Cao) gặp gỡ với thông điệp nào trong "Chiếc thuyền ngoài xa" (Nguyễn Minh Châu)?',
          'Nghệ sĩ không thể dừng lại ở cái đẹp bề mặt xa cách cuộc đời mà phải dấn thân nhìn thẳng vào sự thật nhọc nhằn của số phận con người',
          ['Nghệ thuật chỉ cần phục vụ nhu cầu giải trí thuần túy', 'Nhiếp ảnh và văn chương hoàn toàn không liên quan đến đời sống', 'Chỉ có thiên nhiên mới xứng đáng là đối tượng của nghệ thuật'],
          'Cả Nam Cao và Nguyễn Minh Châu đều đề cao thiên chức nhân đạo và tính chân thực sâu sắc của nghệ thuật vị nhân sinh.',
          'Lí luận văn học & So sánh',
          'advancedApplication'
        ),
        q(
          'Sự vận động của tư tưởng nhân văn trong văn học Việt Nam từ 1945–1975 sang giai đoạn sau 1975 thể hiện rõ nhất ở sự chuyển dịch trọng tâm nào?',
          'Từ cảm hứng sử thi cộng đồng, ngợi ca cái chung sang hướng nội khám phá số phận cá nhân, bi kịch đời thường và tính đa diện của con người',
          ['Từ viết bằng tiếng Việt chuyển sang hoàn toàn viết bằng tiếng Pháp', 'Từ phản ánh hiện thực chuyển sang hoàn toàn viết truyện thần tiên', 'Từ đề cao con người chuyển sang phủ nhận giá trị con người'],
          'Sau 1975, đặc biệt từ công cuộc Đổi mới, văn học đi sâu vào thế sự, đời tư và đối thoại nội tâm sâu sắc.',
          'Tiến trình văn học Việt Nam',
          'advancedApplication'
        ),
        q(
          'Trong "Tuyên ngôn Độc lập", Hồ Chí Minh kết hợp nhuần nhuyễn giữa lí lẽ pháp lí quốc tế, bằng chứng lịch sử cụ thể và giọng điệu đanh thép nhằm đạt hiệu quả gì?',
          'Tạo nên văn bản lập quốc mẫu mực vừa chính danh về luật pháp vừa lay động lòng yêu nước của toàn dân tộc',
          ['Chỉ nhằm tường thuật lại diễn biến một trận đánh đơn lẻ', 'Thể hiện sự nhượng bộ trước các thế lực thực dân', 'Trình bày kế hoạch phát triển nông nghiệp năm năm'],
          'Sự thống nhất giữa tính khoa học, pháp lí chặt chẽ và tâm huyết cách mạng làm nên sức sống bất hủ của bản Tuyên ngôn.',
          'Nghệ thuật chính luận Hồ Chí Minh',
          'advancedApplication'
        ),
        q(
          'Khi bàn về "Bản lĩnh của người trẻ trước áp lực đồng trang lứa (peer pressure)", hướng lập luận nào thể hiện tư duy biện chứng sắc sảo nhất?',
          'Phân tích hai mặt của áp lực: vừa có thể tạo động lực phấn đấu nếu biết chọn lọc, vừa dễ gây tự ti, đánh mất bản sắc nếu chạy theo chuẩn mực đám đông mù quáng',
          ['Khẳng định áp lực đồng trang lứa hoàn toàn có hại 100%', 'Khuyên người trẻ cắt đứt mọi mối quan hệ bạn bè', 'Chỉ trích công nghệ mà không đề cập giải pháp cá nhân'],
          'Nhìn nhận vấn đề biện chứng hai mặt và đề xuất giải pháp tự nhận thức giúp bài nghị luận xã hội đạt chiều sâu thuyết phục.',
          'Nghị luận xã hội nâng cao',
          'advancedApplication'
        ),
        q(
          'Điểm gặp gỡ về vẻ đẹp hình tượng Đất Nước trong "Đất Nước" (Nguyễn Khoa Điềm) và "Việt Bắc" (Tố Hữu) nằm ở:',
          'Khẳng định nhân dân là chủ thể sáng tạo, gìn giữ lịch sử, văn hóa và làm nên chiến thắng của dân tộc',
          ['Miêu tả đất nước qua lăng kính phương Tây xa lạ', 'Chỉ tập trung khắc họa cảnh quan đô thị hiện đại', 'Tách rời hình ảnh người lao động khỏi truyền thống dân tộc'],
          'Cả hai tác phẩm đều lấy cảm hứng từ vai trò vĩ đại của nhân dân bình dị trong hành trình dựng nước và giữ nước.',
          'So sánh thơ trữ tình - chính trị',
          'advancedApplication'
        ),
        q(
          'Vì sao nói chất "trí tuệ" và "tình cảm" hòa quyện chặt chẽ trong tùy bút, bút kí của Hoàng Phủ Ngọc Tường?',
          'Tác giả huy động vốn kiến thức uyên bác về địa lí, lịch sử, triết học nhưng tất cả được lọc qua tâm hồn tài hoa, say đắm và gắn bó máu thịt với Huế',
          ['Vì tác phẩm chỉ gồm các bảng thống kê địa chất khô khan', 'Vì tác giả không sử dụng bất kì biện pháp tu từ nào', 'Vì văn bản được viết dưới dạng sách giáo khoa vật lí'],
          'Sự kết hợp giữa tri thức sâu rộng và rung động thẩm mĩ tinh tế tạo nên dấu ấn "hướng nội, mê đắm và tài hoa" rất riêng của Hoàng Phủ Ngọc Tường.',
          'Phong cách kí Hoàng Phủ Ngọc Tường',
          'advancedApplication'
        ),
      ],
    },
  },
  Sử: {
    'Lớp 10': {
      comprehension: [
        q(
          'Đối tượng nghiên cứu của Sử học là gì?',
          'Quá trình phát sinh, phát triển và biến đổi của xã hội loài người qua thời gian',
          ['Chỉ nghiên cứu cấu tạo địa chất của Trái Đất', 'Chỉ nghiên cứu các quy luật vật lí vũ trụ', 'Dự đoán thời tiết theo mùa'],
          'Sử học nghiên cứu toàn bộ quá khứ của xã hội loài người trên mọi lĩnh vực đời sống.',
          'Nhập môn Sử học',
          'comprehension'
        ),
        q(
          'Nguồn sử liệu nào được coi là có độ tin cậy cao nhất do ra đời trực tiếp cùng thời điểm với sự kiện lịch sử?',
          'Sử liệu gốc (hiện vật, văn bản, ghi chép đương thời)',
          ['Truyền thuyết dân gian truyền miệng qua nhiều đời', 'Tiểu thuyết lịch sử hiện đại', 'Phim ảnh dã sử'],
          'Sử liệu gốc phản ánh trực tiếp sự kiện ở thời điểm xảy ra, ít bị bóp méo qua lăng kính đời sau.',
          'Sử liệu học',
          'comprehension'
        ),
        q(
          'Các nền văn minh cổ đại phương Đông (Ai Cập, Lưỡng Hà, Ấn Độ, Trung Hoa) đều hình thành gắn liền với yếu tố tự nhiên nào?',
          'Lưu vực các dòng sông lớn có phù sa màu mỡ (Nin, Ti-gơ-rơ – Ơ-phơ-rát, Ấn – Hằng, Hoàng Hà – Trường Giang)',
          ['Các vùng sa mạc băng giá quanh năm', 'Các đỉnh núi lửa đang hoạt động', 'Các hòn đảo san hô ngoài khơi đại dương'],
          'Đất phù sa màu mỡ và nguồn nước tưới tiêu thuận lợi cho nông nghiệp lúa nước/lúa mì phát triển sớm.',
          'Văn minh cổ đại phương Đông',
          'comprehension'
        ),
        q(
          'Thành tựu chữ viết tiêu biểu của cư dân Ai Cập cổ đại là:',
          'Chữ tượng hình viết trên giấy papyrus hoặc khắc trên đá',
          ['Hệ thống chữ cái Latinh 26 chữ cái', 'Chữ Quốc ngữ', 'Chữ viết trên lá cọ bằng máy in kim loại'],
          'Người Ai Cập cổ đại sáng tạo chữ tượng hình (hieroglyphs) để ghi chép tôn giáo, hành chính và lịch sử.',
          'Văn minh Ai Cập cổ đại',
          'comprehension'
        ),
        q(
          'Văn minh Phục hưng ở châu Âu (thế kỉ XIV–XVII) đề cao tư tưởng cốt lõi nào?',
          'Chủ nghĩa nhân văn, tôn vinh giá trị con người, lí trí và quyền tự do cá nhân',
          ['Sự thống trị tuyệt đối của thần học trung cổ', 'Quay lại chế độ chiếm hữu nô lệ cổ đại', 'Bài trừ mọi thành tựu khoa học tự nhiên'],
          'Phong trào Phục hưng khôi phục tinh thần văn hóa Hy-La cổ đại, giải phóng con người khỏi sự kìm kẹp của giáo hội trung cổ.',
          'Văn minh thời Phục hưng',
          'comprehension'
        ),
        q(
          'Nền văn minh Văn Lang – Âu Lạc của cư dân Việt cổ gắn liền với nền văn hóa khảo cổ nào?',
          'Văn hóa Đông Sơn (tiêu biểu là trống đồng Đông Sơn)',
          ['Văn hóa Óc Eo', 'Văn hóa Sa Huỳnh', 'Văn hóa La Mã'],
          'Văn hóa Đông Sơn thời đại đồ đồng – sắt sớm là cơ sở vật chất trực tiếp hình thành nhà nước Văn Lang – Âu Lạc.',
          'Văn minh Đại Việt',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Việc phân biệt rõ giữa "hiện thực lịch sử" và "nhận thức lịch sử" giúp người học lịch sử hiểu điều gì?',
          'Hiện thực lịch sử là duy nhất và khách quan, còn nhận thức lịch sử có thể thay đổi, bổ sung khi tìm thấy tư liệu mới',
          ['Mọi sự kiện quá khứ đều có thể tự ý sửa đổi theo sở thích', 'Không tồn tại sự thật lịch sử khách quan', 'Sử học không cần dựa vào bằng chứng'],
          'Lịch sử đã xảy ra là bất biến, nhưng hiểu biết của con người về quá khứ ngày càng sâu sắc nhờ phương pháp và sử liệu mới.',
          'Khái niệm lịch sử',
          'application'
        ),
        q(
          'Tại sao các cuộc cách mạng công nghiệp lần thứ nhất (thế kỉ XVIII) khởi phát đầu tiên ở nước Anh?',
          'Anh hội tụ đủ điều kiện về vốn, nhân công, thị trường thuộc địa, tài nguyên than sắt và thể chế chính trị thuận lợi sau cách mạng tư sản',
          ['Vì nước Anh có dân số đông nhất châu Á', 'Vì nước Anh hoàn toàn không có nông nghiệp', 'Vì Anh đi đầu về công nghệ internet và trí tuệ nhân tạo'],
          'Cách mạng tư sản Anh mở đường cho kinh tế tư bản phát triển mạnh mẽ cùng nguồn tích lũy tư bản lớn.',
          'Cách mạng công nghiệp',
          'application'
        ),
        q(
          'Điểm khác biệt rõ rệt về điều kiện hình thành giữa văn minh phương Đông cổ đại và văn minh Hy Lạp – La Mã cổ đại là:',
          'Phương Đông gắn với nông nghiệp lưu vực sông lớn, còn Hy Lạp – La Mã gắn với biển Địa Trung Hải, thương nghiệp hàng hải và thủ công nghiệp',
          ['Phương Đông không có nhà nước còn Hy Lạp có nhà nước phong kiến', 'Hy Lạp – La Mã hoàn toàn không biết đến chữ viết', 'Phương Đông chỉ phát triển thương mại đường biển'],
          'Địa hình nhiều vũng vịnh, đất đai khô cằn khiến Hy Lạp – La Mã sớm phát triển hàng hải và giao thương.',
          'So sánh văn minh cổ đại',
          'application'
        ),
        q(
          'Việc nhà Lý cho xây dựng Văn Miếu (1070) và mở Quốc Tử Giám (1076) phản ánh chính sách gì của vương triều?',
          'Coi trọng giáo dục, đào tạo nhân tài và đề cao Nho học phục vụ xây dựng bộ máy nhà nước phong kiến độc lập',
          ['Từ bỏ hoàn toàn Phật giáo để theo Thiên Chúa giáo', 'Cấm dân thường không được đi học', 'Chuyển kinh đô từ Thăng Long vào Huế'],
          'Đây là dấu mốc ra đời nền giáo dục đại học đầu tiên của nước ta, đặt nền móng cho truyền thống hiếu học Đại Việt.',
          'Văn minh Đại Việt',
          'application'
        ),
        q(
          'Thành tựu nào của cuộc Cách mạng công nghiệp lần thứ ba (nửa sau thế kỉ XX) tạo tiền đề cho sự ra đời của nền kinh tế tri thức?',
          'Sự ra đời của máy tính điện tử, mạng internet, tự động hóa và công nghệ thông tin',
          ['Động cơ hơi nước chạy bằng than đá', 'Kĩ thuật đúc đồng thau thủ công', 'Phát minh ra bánh xe gỗ'],
          'Cách mạng khoa học – kĩ thuật hiện đại chuyển đổi sản xuất từ cơ khí sang tự động hóa và số hóa.',
          'Cách mạng công nghiệp hiện đại',
          'application'
        ),
        q(
          'Vai trò của Sử học đối với việc bảo tồn và phát huy giá trị di sản văn hóa là gì?',
          'Cung cấp cơ sở khoa học để nhận diện giá trị, phục dựng chính xác và quảng bá di sản gắn với phát triển bền vững',
          ['Chỉ thống kê giá trị thương mại để bán di sản', 'Thay thế các công trình cổ bằng kiến trúc hiện đại hoàn toàn', 'Ngăn cấm khách du lịch tiếp cận mọi di tích'],
          'Sử học xác định niên đại, nguồn gốc và ý nghĩa văn hóa để công tác bảo tồn diễn ra đúng nguyên tắc.',
          'Sử học và di sản',
          'application'
        ),
        q(
          'Ý nghĩa của việc chữ Quốc ngữ ra đời và dần phổ biến ở Việt Nam (từ thế kỉ XVII đến đầu thế kỉ XX) là:',
          'Góp phần ghi âm tiếng Việt dễ học, tạo công cụ đắc lực để truyền bá tri thức, báo chí và nâng cao dân trí',
          ['Làm mất hoàn toàn tiếng nói của người Việt', 'Chỉ dùng trong giao dịch với người Ai Cập', 'Làm chậm quá trình xóa mù chữ'],
          'Dù ban đầu phục vụ truyền giáo, chữ Quốc ngữ với ưu điểm dễ học đã trở thành chữ viết phổ thông của dân tộc.',
          'Văn hóa Việt Nam',
          'application'
        ),
        q(
          'Trong lịch sử Đông Nam Á, yếu tố văn hóa ngoại sinh nào đã hòa quyện sâu sắc với văn hóa bản địa để tạo nên các công trình như Angkor Wat, Borobudur?',
          'Văn hóa Ấn Độ (Ấn Độ giáo và Phật giáo)',
          ['Văn hóa Bắc Âu (Viking)', 'Văn hóa Maya và Aztec', 'Văn hóa Ai Cập cổ đại'],
          'Qua con đường thương mại biển hòa bình, văn minh Ấn Độ ảnh hưởng mạnh mẽ tới kiến trúc, chữ viết và tôn giáo Đông Nam Á.',
          'Văn minh Đông Nam Á',
          'application'
        ),
        q(
          'Chế độ "Ngụ binh ư nông" thời Lý – Trần – Lê sơ thể hiện nghệ thuật tổ chức quân đội như thế nào?',
          'Kết hợp hài hòa giữa nhiệm vụ sản xuất nông nghiệp và luyện tập quân sự, vừa đảm bảo kinh tế vừa sẵn sàng lực lượng khi có chiến tranh',
          ['Giải tán hoàn toàn quân đội thường trực', 'Bắt toàn bộ nông dân rời bỏ ruộng đất vĩnh viễn', 'Thuê toàn bộ binh lính từ nước ngoài'],
          'Chính sách này giúp Đại Việt duy trì đội quân tinh nhuệ mà không làm kiệt quệ sức dân và ngân khố.',
          'Văn minh Đại Việt',
          'application'
        ),
        q(
          'Phát minh động cơ đốt trong và việc sử dụng điện năng là đặc trưng của cuộc Cách mạng công nghiệp lần thứ mấy?',
          'Cách mạng công nghiệp lần thứ hai (cuối thế kỉ XIX – đầu thế kỉ XX)',
          ['Cách mạng công nghiệp lần thứ nhất', 'Cách mạng công nghiệp lần thứ ba', 'Cách mạng công nghiệp lần thứ tư'],
          'Cách mạng công nghiệp lần thứ hai gắn với điện khí hóa, động cơ đốt trong, sản xuất dây chuyền hàng loạt.',
          'Cách mạng công nghiệp',
          'application'
        ),
        q(
          'Trong nền văn minh Đại Việt, việc ban hành bộ luật "Quốc triều hình luật" (Luật Hồng Đức) thời Lê sơ có điểm tiến bộ nổi bật nào?',
          'Có nhiều điều khoản bảo vệ quyền lợi của phụ nữ, người yếu thế và bảo vệ chủ quyền lãnh thổ, sản xuất nông nghiệp',
          ['Chỉ áp dụng cho tầng lớp quý tộc hoàng thất', 'Cho phép tự do buôn bán nô lệ không giới hạn', 'Xóa bỏ mọi hình phạt đối với tội tham nhũng'],
          'Luật Hồng Đức được đánh giá là bộ luật tiến bộ bậc nhất trong lịch sử phong kiến Việt Nam.',
          'Pháp luật Đại Việt',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Bài học lớn nhất từ sự phát triển của văn minh Đại Việt dưới các triều đại Lý – Trần – Lê sơ đối với công cuộc xây dựng đất nước hiện nay là gì?',
          'Phát huy nội lực văn hóa, trọng dụng nhân tài, gắn kết khối đại đoàn kết dân tộc và chủ động tiếp thu có chọn lọc tinh hoa bên ngoài',
          ['Đóng cửa tuyệt đối với mọi giao lưu quốc tế', 'Chỉ tập trung phát triển quân sự mà bỏ qua giáo dục', 'Phủ nhận toàn bộ truyền thống văn hóa bản địa'],
          'Sức mạnh trường tồn của văn minh Đại Việt bắt nguồn từ sự kết hợp giữa tinh thần tự chủ và khả năng tiếp biến văn hóa sáng tạo.',
          'Tổng kết văn minh Đại Việt',
          'advancedApplication'
        ),
        q(
          'Tại sao Cách mạng công nghiệp lần thứ tư (4.0) vừa mở ra cơ hội "đi tắt đón đầu" vừa đặt ra thách thức lớn đối với các nước đang phát triển như Việt Nam?',
          'Cơ hội tiếp cận công nghệ số để tăng năng suất nhanh, nhưng thách thức về tụt hậu công nghệ, đào tạo nhân lực chất lượng cao và an ninh mạng',
          ['Vì cuộc cách mạng này không cần nguồn nhân lực có trình độ', 'Vì toàn cầu hóa làm xóa bỏ hoàn toàn sự cạnh tranh kinh tế', 'Vì công nghệ AI tự động giải quyết mọi vấn đề xã hội không cần quản lí'],
          'Chuyển đổi số đòi hỏi đầu tư đồng bộ vào hạ tầng, giáo dục và thể chế để không bị bỏ lại phía sau.',
          'Kinh tế tri thức & 4.0',
          'advancedApplication'
        ),
        q(
          'Khi đánh giá một nhân vật lịch sử phong kiến (ví dụ: Hồ Quý Ly hoặc Gia Long), nguyên tắc phương pháp luận nào của Sử học cần được tuân thủ?',
          'Đặt nhân vật trong bối cảnh lịch sử cụ thể của thời đại họ sống, đánh giá toàn diện cả công lao, đóng góp lẫn hạn chế khách quan',
          ['Chỉ dựa vào giai thoại dân gian để kết luận một chiều', 'Áp dụng hoàn toàn tiêu chuẩn chính trị hiện đại để phán xét', 'Chỉ khen ngợi thành tích mà bỏ qua sai lầm'],
          'Tính khách quan và quan điểm lịch sử – cụ thể là yêu cầu cốt lõi khi đánh giá sự kiện và nhân vật lịch sử.',
          'Phương pháp luận Sử học',
          'advancedApplication'
        ),
        q(
          'Điểm tương đồng giữa sự sụp đổ của nhiều nền văn minh cổ đại phương Đông và nguy cơ đối với các quốc gia hiện đại liên quan đến môi trường là:',
          'Khai thác tài nguyên quá mức, biến đổi dòng chảy/khí hậu và quản trị kém có thể làm suy thoái nền tảng sinh tồn của xã hội',
          ['Do sự xuất hiện của các mạng xã hội cổ đại', 'Do tất cả đều chuyển sang sử dụng năng lượng hạt nhân', 'Do người cổ đại không biết trồng trọt'],
          'Bài học lịch sử nhắc nhở con người hiện đại về tầm quan trọng của phát triển bền vững và thích ứng biến đổi khí hậu.',
          'Lịch sử và phát triển bền vững',
          'advancedApplication'
        ),
        q(
          'Giá trị cốt lõi giúp văn hóa Champa và văn hóa Óc Eo trở thành bộ phận cấu thành không thể tách rời của nền văn hóa Việt Nam thống nhất trong đa dạng là:',
          'Đã đóng góp những di sản kiến trúc, nghệ thuật, kĩ thuật thủy nông và giao thương biển đặc sắc trên dải đất miền Trung và Nam Bộ',
          ['Đã xóa bỏ hoàn toàn văn hóa Đông Sơn ở miền Bắc', 'Là những nền văn hóa tách biệt khỏi lãnh thổ Việt Nam ngày nay', 'Không để lại bất kì di tích hay hiện vật khảo cổ nào'],
          'Lịch sử Việt Nam là dòng chảy hội tụ của nhiều vùng văn hóa, làm nên bản sắc đa dạng mà thống nhất.',
          'Văn hóa Việt Nam đa dạng',
          'advancedApplication'
        ),
        q(
          'Trong phát triển du lịch di sản hiện nay, mối quan hệ giữa "bảo tồn" và "khai thác" cần được giải quyết theo nguyên tắc nào?',
          'Bảo tồn nguyên trạng giá trị gốc làm nền tảng; khai thác du lịch bền vững để tạo nguồn lực tái đầu tư cho bảo tồn',
          ['Thương mại hóa tối đa, sẵn sàng phá dỡ di tích gốc để xây mới', 'Đóng cửa toàn bộ di sản, cấm người dân tiếp cận', 'Chỉ đầu tư vào quảng cáo mà không trùng tu di tích'],
          'Phát triển du lịch di sản bền vững phải cân bằng giữa lợi ích kinh tế và bảo vệ tính chân xác của di sản.',
          'Di sản và Du lịch',
          'advancedApplication'
        ),
      ],
    },
    'Lớp 11': {
      comprehension: [
        q(
          'Cuộc Cách mạng tư sản Pháp cuối thế kỉ XVIII (1789) có ý nghĩa lịch sử quan trọng nào?',
          'Lật đổ chế độ phong kiến chuyên chế, ban hành Tuyên ngôn Nhân quyền và Dân quyền, mở đường cho chủ nghĩa tư bản phát triển',
          ['Thiết lập lại quyền lực tuyệt đối của nhà vua', 'Xóa bỏ hoàn toàn quyền tư hữu tài sản', 'Chia cắt nước Pháp thành nhiều tiểu quốc phong kiến'],
          'Cách mạng Pháp 1789 được coi là cuộc cách mạng tư sản triệt để nhất thời cận đại.',
          'Cách mạng tư sản',
          'comprehension'
        ),
        q(
          'Từ cuối thế kỉ XIX, các nước tư bản Âu – Mĩ chuyển sang giai đoạn đế quốc chủ nghĩa gắn liền với đặc điểm kinh tế nổi bật nào?',
          'Sự hình thành các tổ chức độc quyền (Cartel, Syndicate, Trust) chi phối đời sống kinh tế - chính trị',
          ['Quay trở lại nền kinh tế tự cung tự cấp phong kiến', 'Xóa bỏ hoàn toàn hệ thống ngân hàng', 'Ngừng mở rộng thị trường thuộc địa'],
          'Tích tụ tư bản và sản xuất cao dẫn đến sự ra đời của các công ty độc quyền và sự phân chia thuộc địa.',
          'Chủ nghĩa đế quốc',
          'comprehension'
        ),
        q(
          'Thắng lợi của Cách mạng tháng Mười Nga năm 1917 đã dẫn đến sự ra đời của:',
          'Nhà nước xã hội chủ nghĩa đầu tiên trên thế giới (Nhà nước Xô viết)',
          ['Khối quân sự NATO', 'Liên minh châu Âu (EU)', 'Chế độ quân chủ lập hiến Anh'],
          'Cách mạng tháng Mười Nga mở ra một thời đại mới trong lịch sử nhân loại và làm sụp đổ trật tự tư bản độc tôn.',
          'Cách mạng tháng Mười Nga',
          'comprehension'
        ),
        q(
          'Chiến tranh bảo vệ Tổ quốc của nhân dân Việt Nam trong lịch sử (như kháng chiến chống Tống, Mông – Nguyên, Minh, Thanh) đều mang tính chất:',
          'Chính nghĩa, giải phóng dân tộc và bảo vệ độc lập chủ quyền',
          ['Chiến tranh xâm lược mở rộng thuộc địa', 'Nội chiến tranh giành ngôi báu thuần túy', 'Chiến tranh tôn giáo'],
          'Truyền thống yêu nước chống ngoại xâm là sợi chỉ đỏ xuyên suốt lịch sử dựng nước và giữ nước của dân tộc Việt Nam.',
          'Chiến tranh bảo vệ Tổ quốc',
          'comprehension'
        ),
        q(
          'Trong lịch sử Việt Nam, cuộc cải cách của Hồ Quý Ly (cuối thế kỉ XIV – đầu thế kỉ XV) có điểm nổi bật nào về tiền tệ?',
          'Phát hành tiền giấy (Thông bảo hội sao) đầu tiên ở Việt Nam thay thế tiền đồng',
          ['Sử dụng đồng USD làm tiền tệ chính thức', 'Bãi bỏ hoàn toàn việc trao đổi hàng hóa', 'Đúc tiền vàng theo mẫu La Mã'],
          'Hồ Quý Ly thực hiện hàng loạt cải cách táo bạo về kinh tế, tài chính, giáo dục nhằm củng cố quyền lực nhà nước.',
          'Cải cách trong lịch sử Việt Nam',
          'comprehension'
        ),
        q(
          'Vị trí chiến lược của Biển Đông đối với Việt Nam và khu vực châu Á – Thái Bình Dương thể hiện rõ nhất ở:',
          'Là tuyến hàng hải huyết mạch nối liền Thái Bình Dương và Ấn Độ Dương, giàu tài nguyên sinh vật và khoáng sản',
          ['Là vùng biển đóng băng quanh năm không thể đi lại', 'Không có bất kì đảo và quần đảo nào', 'Nằm hoàn toàn tách biệt khỏi các tuyến thương mại quốc tế'],
          'Biển Đông là một trong những tuyến đường biển nhộn nhịp nhất thế giới, có ý nghĩa sống còn về kinh tế và quốc phòng.',
          'Biển Đông và chủ quyền',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Vì sao cuộc Chiến tranh giành độc lập của 13 thuộc địa Anh ở Bắc Mĩ (1775–1783) thực chất là một cuộc cách mạng tư sản?',
          'Vì vừa giải phóng dân tộc khỏi ách thống trị thực dân Anh, vừa mở đường cho kinh tế tư bản chủ nghĩa phát triển ở Bắc Mĩ',
          ['Vì cuộc chiến do giai cấp công nhân lãnh đạo thiết lập chế độ XHCN', 'Vì kết quả đã khôi phục chế độ phong kiến ở Mĩ', 'Vì không có sự tham gia của tầng lớp tư sản và chủ nô'],
          'Cách mạng Mĩ 1776 giải quyết nhiệm vụ dân tộc và dân chủ, lập nên Hợp chúng quốc Hoa Kì theo thể chế cộng hòa.',
          'Cách mạng tư sản Bắc Mĩ',
          'application'
        ),
        q(
          'Nguyên nhân sâu xa dẫn đến sự sụp đổ của mô hình chủ nghĩa xã hội ở Liên Xô và Đông Âu (1989–1991) là:',
          'Mô hình kinh tế kế hoạch hóa tập trung quan liêu chậm đổi mới, sai lầm trong đường lối cải tổ và sự chống phá từ bên ngoài',
          ['Do Liên Xô không có tài nguyên thiên nhiên', 'Do Chiến tranh thế giới thứ nhất mới kết thúc', 'Do Liên Xô chưa từng tiến hành công nghiệp hóa'],
          'Sự trì trệ kéo dài về kinh tế – xã hội cùng khủng hoảng chính trị khi cải tổ đã dẫn tới tan rã Liên bang Xô viết.',
          'CNXH từ 1917 đến nay',
          'application'
        ),
        q(
          'Nghệ thuật quân sự đặc sắc của nhà Trần trong ba lần kháng chiến chống quân xâm lược Mông – Nguyên (thế kỉ XIII) là:',
          'Thực hiện chiến thuật "thanh dã" (vườn không nhà trống), tránh thế mạnh ban đầu của giặc và phản công vào thời điểm địch suy yếu',
          ['Chủ động đánh dàn trận quy ước ở biên giới ngay ngày đầu', 'Đầu hàng tạm thời rồi cầu viện phương Tây', 'Phá hủy toàn bộ thành Thăng Long vĩnh viễn'],
          'Kế sách rút lui chiến lược bảo toàn lực lượng kết hợp chiến tranh nhân dân đã đánh bại đội quân hùng mạnh nhất thế giới lúc bấy giờ.',
          'Kháng chiến chống Mông - Nguyên',
          'application'
        ),
        q(
          'Chiến thắng Rạch Gầm – Xoài Mút (1785) và Ngọc Hồi – Đống Đa (1789) gắn liền với tên tuổi của vị anh hùng dân tộc nào?',
          'Nguyễn Huệ (Quang Trung)',
          ['Ngô Quyền', 'Lý Thường Kiệt', 'Lê Lợi'],
          'Dưới sự chỉ huy thiên tài của Quang Trung – Nguyễn Huệ, nghĩa quân Tây Sơn đã đánh tan quân Xiêm và quân Thanh xâm lược.',
          'Phong trào Tây Sơn',
          'application'
        ),
        q(
          'Nội dung trọng tâm trong cuộc cải cách hành chính của vua Lê Thánh Tông (thế kỉ XV) là:',
          'Tăng cường tập quyền trung ương, chia cả nước thành 13 đạo thừa tuyên, ban hành Luật Hồng Đức và đề cao chế độ khoa cử',
          ['Chia đất nước thành các lãnh địa cát cứ tự trị', 'Chuyển quyền điều hành cho các thương nhân nước ngoài', 'Bãi bỏ hoàn toàn việc thi cử tuyển chọn quan lại'],
          'Cải cách Lê Thánh Tông đưa chế độ quân chủ chuyên chế Đại Việt đạt tới đỉnh cao thịnh trị.',
          'Cải cách Lê Thánh Tông',
          'application'
        ),
        q(
          'Quá trình thực dân phương Tây xâm nhập Đông Nam Á (từ thế kỉ XVI đến XIX) khác với Nhật Bản ở điểm nào?',
          'Hầu hết Đông Nam Á (trừ Xiêm) bị biến thành thuộc địa, trong khi Nhật Bản nhờ Duy tân Minh Trị đã giữ vững độc lập và phát triển thành đế quốc',
          ['Đông Nam Á tiến hành Duy tân Minh Trị thành công còn Nhật Bản bị đô hộ', 'Không có nước phương Tây nào quan tâm tới Đông Nam Á', 'Nhật Bản và Đông Nam Á đều trở thành thuộc địa của Pháp'],
          'Nhờ cải cách Duy tân Minh Trị toàn diện (1868), Nhật Bản thoát khỏi nguy cơ thuộc địa và vươn lên thành cường quốc châu Á.',
          'Đông Nam Á & Nhật Bản cận đại',
          'application'
        ),
        q(
          'Ý nghĩa của Công cuộc Đổi mới ở Việt Nam (từ năm 1986) và Cải cách – Mở cửa ở Trung Quốc (từ 1978) đối với hệ thống XHCN là:',
          'Khẳng định sức sống và khả năng tự đổi mới của chủ nghĩa xã hội khi chuyển sang kinh tế thị trường định hướng phù hợp thực tiễn',
          ['Từ bỏ hoàn toàn mục tiêu độc lập dân tộc', 'Quay trở lại nền kinh tế bao cấp cứng nhắc', 'Ngừng mọi hoạt động thương mại với thế giới'],
          'Đổi mới tư duy kinh tế, kết hợp hội nhập quốc tế đã giúp các quốc gia này đạt thành tựu phát triển vượt bậc.',
          'CNXH và Đổi mới',
          'application'
        ),
        q(
          'Quần đảo Hoàng Sa và Trường Sa có ý nghĩa như thế nào đối với quốc phòng – an ninh và kinh tế biển Việt Nam?',
          'Là tiền tiêu chiến lược bảo vệ sườn phía đông đất nước, mở rộng không gian sinh tồn, khai thác hải sản, dầu khí và giao thương biển',
          ['Chỉ là những bãi cát không có giá trị kinh tế hay chiến lược', 'Nằm trong đất liền thuộc khu vực Tây Nguyên', 'Không liên quan đến quyền chủ quyền quốc gia'],
          'Hoàng Sa và Trường Sa là bộ phận lãnh thổ thiêng liêng không thể tách rời của Việt Nam.',
          'Chủ quyền biển đảo',
          'application'
        ),
        q(
          'Vì sao cuộc khởi nghĩa Lam Sơn (1418–1427) từ một cuộc khởi nghĩa địa phương ở Thanh Hóa lại phát triển thành cuộc chiến tranh giải phóng dân tộc toàn thắng?',
          'Nhờ đường lối chiến lược đúng đắn ("lấy yếu chống mạnh", "tâm công"), dựa vào dân và sự lãnh đạo của bộ chỉ huy Lê Lợi – Nguyễn Trãi',
          ['Nhờ quân Minh tự nguyện rút quân ngay từ đầu năm 1418', 'Nhờ sự viện trợ vũ khí hạt nhân của châu Âu', 'Do chỉ sử dụng lực lượng kị binh đánh nhanh thắng nhanh'],
          'Tư tưởng chiến tranh nhân dân và nghệ thuật vây thành diệt viện (Chi Lăng – Xương Giang) đã buộc quân Minh đầu hàng.',
          'Khởi nghĩa Lam Sơn',
          'application'
        ),
        q(
          'Điểm chung trong chính sách cải cách kinh tế của vua Minh Mạng (nửa đầu thế kỉ XIX) ở nước ta là:',
          'Khuyến khích khai hoang, lập đồn điền, thống nhất đơn vị đo lường và củng cố quản lí hành chính trên phạm vi cả nước (chia 30 tỉnh và 1 phủ Thừa Thiên)',
          ['Mở cửa hoàn toàn cho các công ty phương Tây độc quyền khai mỏ', 'Xóa bỏ hệ thống thuế khóa nông nghiệp', 'Bỏ chữ Hán và cấm buôn bán đường sông'],
          'Minh Mạng thực hiện cải cách hành chính quy mô lớn nhằm thống nhất quản lí lãnh thổ từ Bắc vào Nam.',
          'Cải cách Minh Mạng',
          'application'
        ),
        q(
          'Nguyên nhân chính khiến Xiêm (Thái Lan) là quốc gia duy nhất ở Đông Nam Á giữ được độc lập tương đối trước làn sóng xâm lược thực dân cuối thế kỉ XIX là:',
          'Thực hiện cải cách mở cửa theo hướng phương Tây (vua Rama IV, Rama V) kết hợp chính sách ngoại giao mềm dẻo lợi dụng mâu thuẫn Anh – Pháp',
          ['Vì Xiêm có hạm đội tàu chiến mạnh hơn cả Anh và Pháp cộng lại', 'Vì Xiêm nằm trên núi cao nên thực dân không tìm thấy đường vào', 'Vì Xiêm không có tài nguyên hay vị trí chiến lược nào'],
          'Sự linh hoạt trong đối ngoại "vùng đệm" cùng cải cách nội trị kịp thời đã giúp Xiêm tránh được số phận thuộc địa.',
          'Đông Nam Á cận đại',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'So sánh nguyên nhân thất bại của cuộc kháng chiến chống quân Minh (nhà Hồ, 1406–1407) và chống thực dân Pháp (triều Nguyễn, nửa sau thế kỉ XIX), điểm tương đồng cốt lõi nhất là gì?',
          'Cả hai triều đại đều không huy động và quy tụ được sức mạnh đại đoàn kết toàn dân ("lòng dân không theo"), sa vào đường lối phòng ngự bị động hoặc cầu hòa',
          ['Do cả hai triều đại đều thiếu lương thực trầm trọng trong kho', 'Do nhân dân không có tinh thần yêu nước', 'Do địa hình Việt Nam hoàn toàn bằng phẳng không thể phòng thủ'],
          'Lịch sử chứng minh: khi nhà nước tách rời khỏi nhân dân, dù có thành cao hào sâu (thành Nhà Hồ) vẫn không thể giữ nước.',
          'Bài học lịch sử giữ nước',
          'advancedApplication'
        ),
        q(
          'Từ sự thành công của nhà Lý – Trần – Tây Sơn trong chiến tranh giữ nước, yếu tố "thiên thời – địa lợi – nhân hòa" nào giữ vai trò quyết định nhất?',
          '"Nhân hòa" – sự đồng lòng trên dưới ("Vua tôi đồng lòng, anh em hòa mục, cả nước góp sức") và lòng yêu nước của nhân dân',
          ['Chỉ phụ thuộc vào thời tiết mưa bão ngẫu nhiên', 'Chỉ phụ thuộc vào chiều cao của tường thành', 'Phụ thuộc hoàn toàn vào vũ khí nhập khẩu'],
          'Sức mạnh lòng dân luôn là nhân tố quyết định để lấy ít địch nhiều, lấy yếu thắng mạnh.',
          'Nghệ thuật quân sự Việt Nam',
          'advancedApplication'
        ),
        q(
          'Ý nghĩa của Công ước Liên hợp quốc về Luật Biển năm 1982 (UNCLOS 1982) đối với cuộc đấu tranh bảo vệ chủ quyền biển đảo của Việt Nam là:',
          'Là cơ sở pháp lí quốc tế quan trọng nhất để xác lập các vùng biển thuộc chủ quyền, quyền chủ quyền và giải quyết tranh chấp bằng biện pháp hòa bình',
          ['Cho phép các nước lớn tự ý phân chia đại dương theo sức mạnh quân sự', 'Xóa bỏ mọi ranh giới vùng đặc quyền kinh tế của các quốc gia ven biển', 'Chỉ áp dụng cho các quốc gia ở châu Âu'],
          'Việt Nam kiên trì đấu tranh bảo vệ chủ quyền trên cơ sở chứng cứ lịch sử và luật pháp quốc tế (UNCLOS 1982).',
          'Pháp lí Biển Đông',
          'advancedApplication'
        ),
        q(
          'Tại sao cải cách của Hồ Quý Ly cuối thế kỉ XIV dù có nhiều tư tưởng tiến bộ (hạn điền, hạn nô, phát hành tiền giấy, trọng chữ Nôm) nhưng cuối cùng lại không giữ được nước trước quân Minh?',
          'Cải cách diễn ra quá gấp rút, đụng chạm nhiều quyền lợi nhưng lại mất lòng dân do cách cướp ngôi nhà Trần và thiên về phòng ngự cứng nhắc',
          ['Vì Hồ Quý Ly không xây dựng quân đội và thành lũy', 'Vì nhân dân không biết sử dụng tiền giấy', 'Vì Trung Quốc lúc đó đang bị suy yếu hoàn toàn'],
          'Một cuộc cải cách chỉ thành công khi đi kèm sự ổn định xã hội và nhận được sự đồng thuận của đại đa số nhân dân.',
          'Phân tích cải cách Hồ Quý Ly',
          'advancedApplication'
        ),
        q(
          'Tư tưởng "Khoan thư sức dân để làm kế sâu rễ bền gốc" của Hưng Đạo Đại vương Trần Quốc Tuấn mang giá trị gì cho quản trị quốc gia hiện đại?',
          'Phát triển phải lấy người dân làm trung tâm, chăm lo an sinh, giảm gánh nặng cho dân để tạo nền tảng ổn định và sức mạnh bền vững lâu dài',
          ['Khuyến khích tăng thuế tối đa để tích trữ ngân khố', 'Chỉ tập trung đầu tư cho quân đội thường trực mà bỏ qua đời sống dân sinh', 'Giao toàn bộ quyền quản lí kinh tế cho các thế lực bên ngoài'],
          'Lời căn dặn của Trần Quốc Tuấn là minh triết chính trị vượt thời đại về mối quan hệ giữa Nhà nước và Nhân dân.',
          'Tư tưởng lịch sử Việt Nam',
          'advancedApplication'
        ),
        q(
          'Bài học rút ra từ sự phát triển của chủ nghĩa tư bản hiện đại và sự cải cách của các nước XHCN từ cuối thế kỉ XX là:',
          'Mọi chế độ xã hội muốn tồn tại và phát triển bền vững đều phải không ngừng tự điều chỉnh, ứng dụng khoa học công nghệ và giải quyết tốt các vấn đề an sinh xã hội',
          ['Mô hình kinh tế nào được lập ra cũng không bao giờ cần thay đổi', 'Khoa học công nghệ không có vai trò gì trong tăng trưởng kinh tế', 'Đóng cửa tự cung tự cấp là giải pháp tối ưu cho mọi quốc gia'],
          'Khả năng thích ứng linh hoạt với biến động thời đại và đổi mới sáng tạo là quy luật sống còn của các quốc gia.',
          'Lịch sử thế giới hiện đại',
          'advancedApplication'
        ),
      ],
    },
    'Lớp 12': {
      comprehension: [
        q(
          'Trật tự thế giới hai cực I-an-ta (Yalta) hình thành sau Chiến tranh thế giới thứ hai do hai siêu cường nào đứng đầu?',
          'Liên Xô và Mĩ',
          ['Anh và Pháp', 'Đức và Nhật Bản', 'Trung Quốc và Ấn Độ'],
          'Hội nghị I-an-ta (2/1945) xác lập trật tự hai cực do Liên Xô (đại diện phe XHCN) và Mĩ (đại diện phe TBCN) đứng đầu.',
          'Trật tự thế giới sau 1945',
          'comprehension'
        ),
        q(
          'Tổ chức Hiệp hội các quốc gia Đông Nam Á (ASEAN) được thành lập năm 1967 tại đâu với mấy nước sáng lập?',
          'Tại Băng Cốc (Thái Lan) với 5 nước sáng lập (In-đô-nê-xi-a, Ma-lai-xi-a, Phi-líp-pin, Xin-ga-po, Thái Lan)',
          ['Tại Hà Nội với 10 nước sáng lập', 'Tại Ma-ni-la với 3 nước sáng lập', 'Tại Tô-ky-ô với 7 nước sáng lập'],
          'Ngày 8/8/1967, Tuyên bố Băng Cốc chính thức thành lập ASEAN gồm 5 nước.',
          'ASEAN',
          'comprehension'
        ),
        q(
          'Cách mạng tháng Tám năm 1945 ở Việt Nam giành chính quyền ở ba thành phố lớn (Hà Nội, Huế, Sài Gòn) trong khoảng thời gian nào?',
          'Từ ngày 19/8 đến ngày 25/8/1945',
          ['Từ ngày 2/9 đến ngày 19/12/1946', 'Từ tháng 3 đến tháng 5/1954', 'Từ tháng 3 đến tháng 4/1975'],
          'Hà Nội thắng lợi ngày 19/8, Huế ngày 23/8 và Sài Gòn ngày 25/8/1945, tạo thế áp đảo trên cả nước.',
          'Cách mạng tháng Tám 1945',
          'comprehension'
        ),
        q(
          'Chiến thắng lịch sử nào đã trực tiếp buộc thực dân Pháp phải kí Hiệp định Giơ-ne-vơ (1954), chấm dứt chiến tranh xâm lược Đông Dương?',
          'Chiến thắng Điện Biên Phủ (7/5/1954)',
          ['Chiến dịch Việt Bắc thu – đông 1947', 'Chiến dịch Biên giới thu – đông 1950', 'Chiến dịch Hồ Chí Minh 1975'],
          'Thắng lợi quân sự "lừng lẫy năm châu, chấn động địa cầu" tại Điện Biên Phủ quyết định cục diện trên bàn đàm phán Giơ-ne-vơ.',
          'Kháng chiến chống Pháp',
          'comprehension'
        ),
        q(
          'Công cuộc Đổi mới đất nước ở Việt Nam được Đảng Cộng sản Việt Nam khởi xướng tại Đại hội nào?',
          'Đại hội đại biểu toàn quốc lần thứ VI (tháng 12/1986)',
          ['Đại hội lần thứ III (1960)', 'Đại hội lần thứ IV (1976)', 'Đại hội lần thứ IX (2001)'],
          'Đại hội VI (12/1986) mở ra bước ngoặt lịch sử đưa Việt Nam chuyển sang kinh tế hàng hóa nhiều thành phần và hội nhập.',
          'Công cuộc Đổi mới 1986',
          'comprehension'
        ),
        q(
          'Ba trụ cột của Cộng đồng ASEAN (thành lập năm 2015) bao gồm:',
          'Cộng đồng Chính trị – An ninh (APSC), Cộng đồng Kinh tế (AEC) và Cộng đồng Văn hóa – Xã hội (ASCC)',
          ['Quân sự, Nông nghiệp và Hàng không', 'Thể thao, Du lịch và Ngân hàng', 'Năng lượng, Công nghệ và Hàng hải'],
          'Ba trụ cột APSC, AEC và ASCC tạo nên một Cộng đồng ASEAN gắn kết chặt chẽ và tự cường.',
          'Cộng đồng ASEAN',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Sự kiện Việt Nam gia nhập ASEAN (7/1995) có ý nghĩa chiến lược gì đối với khu vực Đông Nam Á?',
          'Mở ra quá trình hòa giải, hợp tác khu vực và thúc đẩy tiến trình phát triển thành "ASEAN 10" bao gồm cả ba nước Đông Dương',
          ['Chấm dứt hoàn toàn sự tồn tại của tổ chức ASEAN', 'Biến Đông Nam Á thành một liên minh quân sự đối đầu', 'Khiến Việt Nam rút khỏi Liên hợp quốc'],
          'Việc Việt Nam gia nhập ASEAN khép lại thời kì đối đầu trong khu vực, tạo môi trường hòa bình ổn định cho phát triển.',
          'Việt Nam và ASEAN',
          'application'
        ),
        q(
          'Vì sao nói Chiến thắng Biên giới thu – đông 1950 là bước ngoặt của cuộc kháng chiến chống Pháp (1945–1954)?',
          'Quân ta khai thông đường liên lạc quốc tế và giành được quyền chủ động chiến lược trên chiến trường chính Bắc Bộ',
          ['Thực dân Pháp phải rút hết quân về nước ngay sau chiến dịch', 'Mĩ ngừng hoàn toàn viện trợ cho Pháp', 'Chính phủ Việt Nam dời thủ đô về Hà Nội ngay năm 1950'],
          'Từ thế bị bao vây cô lập, ta chuyển sang thế chủ động tiến công cho đến thắng lợi Điện Biên Phủ 1954.',
          'Kháng chiến chống Pháp',
          'application'
        ),
        q(
          'Phong trào "Đồng khởi" (1959–1960) ở miền Nam Việt Nam đã tạo ra bước ngoặt nào cho cách mạng miền Nam?',
          'Chuyển cách mạng miền Nam từ thế giữ gìn lực lượng sang thế tiến công, dẫn tới sự ra đời của Mặt trận Dân tộc giải phóng miền Nam Việt Nam',
          ['Giải phóng hoàn toàn Sài Gòn và thống nhất đất nước năm 1960', 'Làm quân Mĩ rút hết quân đội khỏi châu Á', 'Thiết lập lại Hiệp định Giơ-ne-vơ'],
          'Phong trào Đồng khởi làm lung lay tận gốc chính quyền Ngô Đình Diệm và giáng đòn nặng nề vào chiến lược "Chiến tranh đơn phương".',
          'Kháng chiến chống Mĩ',
          'application'
        ),
        q(
          'Chiến thắng "Điện Biên Phủ trên không" (12 ngày đêm cuối năm 1972) có tác động trực tiếp nào đến cục diện ngoại giao?',
          'Buộc Mĩ phải ngừng ném bom miền Bắc và quay lại kí kết Hiệp định Pa-ri (27/1/1973) rút quân về nước',
          ['Buộc Pháp phải đầu hàng tại Điện Biên Phủ', 'Mở đầu cho cuộc chiến tranh xâm lược miền Bắc của Mĩ', 'Làm tan rã tổ chức Liên hợp quốc'],
          'Thất bại của không quân chiến lược B-52 Mĩ trên bầu trời Hà Nội – Hải Phòng quyết định thắng lợi tại Hiệp định Pa-ri.',
          'Hiệp định Pa-ri 1973',
          'application'
        ),
        q(
          'Trong cuộc Tổng tiến công và nổi dậy Xuân 1975, thắng lợi của chiến dịch nào đã mở màn và tạo bước đột phá then chốt?',
          'Chiến dịch Tây Nguyên (với trận đánh then chốt Buôn Ma Thuột)',
          ['Chiến dịch Biên giới', 'Chiến dịch Việt Bắc', 'Chiến dịch Thượng Lào'],
          'Đánh trúng Buôn Ma Thuột đã làm sụp đổ hệ thống phòng ngự của quân đội Sài Gòn ở Tây Nguyên, mở ra thời cơ giải phóng miền Nam.',
          'Đại thắng mùa Xuân 1975',
          'application'
        ),
        q(
          'Nguyên nhân chủ quan có ý nghĩa quyết định nhất làm nên thắng lợi của Cách mạng tháng Tám 1945 là:',
          'Sự lãnh đạo đúng đắn, sáng suốt của Đảng Cộng sản Đông Dương đứng đầu là Chủ tịch Hồ Chí Minh cùng truyền thống yêu nước của toàn dân',
          ['Sự đầu hàng của phát xít Nhật trước quân Đồng minh', 'Sự viện trợ tài chính từ các nước tư bản', 'Sự suy yếu của thực dân Anh ở Ấn Độ'],
          'Dù thời cơ khách quan thuận lợi, nhưng nếu không có sự chuẩn bị chu đáo suốt 15 năm và chớp thời cơ của Đảng thì không thể thắng lợi nhanh gọn.',
          'Cách mạng tháng Tám 1945',
          'application'
        ),
        q(
          'Trong giai đoạn 1945–1946, đối sách "hòa để tiến" của Chủ tịch Hồ Chí Minh (kí Hiệp định Sơ bộ 6/3/1946 và Tạm ước 14/9/1946) nhằm mục đích:',
          'Đuổi nhanh 20 vạn quân Trung Hoa Dân quốc về nước, tránh đối đầu cùng lúc với nhiều kẻ thù và có thêm thời gian chuẩn bị kháng chiến',
          ['Chấp nhận quay lại chế độ thuộc địa của Pháp lâu dài', 'Nhờ quân Pháp đánh giúp phát xít Nhật', 'Chia cắt đất nước làm hai miền vĩnh viễn'],
          'Sách lược ngoại giao mềm dẻo nhưng kiên quyết nguyên tắc độc lập giúp chính quyền non trẻ vượt qua tình thế "ngàn cân treo sợi tóc".',
          'Bảo vệ chính quyền 1945-1946',
          'application'
        ),
        q(
          'Nội dung trọng tâm của đường lối Đổi mới (1986) ở Việt Nam bắt đầu từ lĩnh vực nào?',
          'Đổi mới kinh tế (xóa bỏ cơ chế tập trung quan liêu bao cấp, phát triển kinh tế hàng hóa nhiều thành phần), đồng thời từng bước đổi mới chính trị',
          ['Thay đổi hoàn toàn hệ thống chính trị trước rồi mới làm kinh tế', 'Đóng cửa nền kinh tế không giao thương với nước ngoài', 'Tập trung 100% nguồn lực cho công nghiệp vũ khí hạt nhân'],
          'Đổi mới kinh tế làm khâu đột phá đã giải phóng sức sản xuất và nhanh chóng đẩy lùi khủng hoảng kinh tế - xã hội.',
          'Công cuộc Đổi mới',
          'application'
        ),
        q(
          'Sự khác nhau cơ bản giữa trật tự thế giới hai cực I-an-ta và xu thế thế giới sau Chiến tranh lạnh là gì?',
          'Chuyển từ đối đầu hai cực (Xô – Mĩ) sang xu thế đa cực, đa trung tâm, lấy phát triển kinh tế làm trọng tâm và giải quyết tranh chấp bằng đối thoại',
          ['Thế giới quay trở lại hệ thống thuộc địa kiểu cũ thế kỉ XIX', 'Chỉ còn một quốc gia duy nhất tồn tại trên thế giới', 'Chiến tranh thế giới thứ ba bùng nổ ngay năm 1991'],
          'Sau khi Chiến tranh lạnh kết thúc, hòa bình, hợp tác và liên kết kinh tế trở thành xu thế chủ đạo.',
          'Thế giới sau Chiến tranh lạnh',
          'application'
        ),
        q(
          'Vai trò nổi bật của tổ chức Liên hợp quốc (UN) từ khi thành lập (1945) đến nay là:',
          'Duy trì hòa bình, an ninh quốc tế, thúc đẩy hợp tác phát triển kinh tế – xã hội và bảo vệ quyền con người giữa các quốc gia',
          ['Điều hành trực tiếp chính phủ của từng nước thành viên', 'Thay thế hoàn toàn vai trò của mọi tòa án quốc gia', 'Chỉ giải quyết các vấn đề ở khu vực châu Âu'],
          'Liên hợp quốc là diễn đàn đa phương lớn nhất toàn cầu góp phần ngăn ngừa chiến tranh thế giới mới.',
          'Liên hợp quốc',
          'application'
        ),
        q(
          'Ý nghĩa của cuộc chiến đấu bảo vệ biên giới Tây Nam và biên giới phía Bắc (1975–1979) là:',
          'Bảo vệ vững chắc độc lập, chủ quyền, toàn vẹn lãnh thổ của Tổ quốc và thực hiện nghĩa vụ quốc tế cao cả giúp nhân dân Campuchia thoát họa diệt chủng',
          ['Mở rộng lãnh thổ sang các nước láng giềng', 'Chấm dứt công cuộc xây dựng đất nước sau thống nhất', 'Làm gián đoạn hoàn toàn quan hệ với Liên hợp quốc'],
          'Các cuộc chiến đấu bảo vệ biên giới khẳng định ý chí bất khuất bảo vệ từng tấc đất thiêng liêng của dân tộc.',
          'Bảo vệ Tổ quốc sau 1975',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Điểm sáng tạo độc đáo trong nghệ thuật kết hợp đấu tranh quân sự – chính trị – ngoại giao của Việt Nam ở giai đoạn kết thúc chiến tranh (1954 và 1973) là:',
          'Thắng lợi quyết định trên chiến trường luôn là cơ sở thực lực để giành thắng lợi có nguyên tắc trên bàn đàm phán ngoại giao',
          ['Chỉ dựa vào đàm phán ngoại giao mà không cần xây dựng lực lượng quân sự', 'Chấp nhận đánh mất chủ quyền để đổi lấy hòa bình hình thức', 'Ủy quyền toàn bộ việc đàm phán cho một quốc gia thứ ba'],
          'Bài học "đánh và đàm", dùng thực lực chiến trường tạo thế trên bàn hội nghị là nét đặc sắc của ngoại giao Hồ Chí Minh.',
          'Ngoại giao Việt Nam hiện đại',
          'advancedApplication'
        ),
        q(
          'Từ vai trò của Nguyễn Ái Quốc – Hồ Chí Minh trong hành trình tìm đường cứu nước (1911–1930) đến Cách mạng tháng Tám 1945, bước ngoặt có ý nghĩa mở đường cho cách mạng Việt Nam là:',
          'Tìm ra con đường cứu nước theo khuynh hướng cách mạng vô sản (1920) và sáng lập Đảng Cộng sản Việt Nam (1930) với Cương lĩnh chính trị đúng đắn',
          ['Tham gia phong trào Đông Du sang Nhật Bản năm 1905', 'Kí kết hiệp ước với thực dân Pháp năm 1919', 'Lập ra Việt Nam Quốc dân Đảng năm 1927'],
          'Việc kết hợp chủ nghĩa Mác – Lênin với phong trào công nhân và phong trào yêu nước đã chấm dứt cuộc khủng hoảng về đường lối cứu nước đầu thế kỉ XX.',
          'Vai trò Hồ Chí Minh',
          'advancedApplication'
        ),
        q(
          'Bài học kinh nghiệm xuyên suốt từ công cuộc Đổi mới (1986 đến nay) cho thấy muốn hội nhập quốc tế thành công mà không bị "hòa tan", Việt Nam cần:',
          'Giữ vững độc lập tự chủ, bảo vệ bản sắc văn hóa dân tộc, đồng thời đa phương hóa, đa dạng hóa quan hệ đối ngoại và nâng cao nội lực kinh tế',
          ['Chỉ hợp tác kinh tế với một đối tác duy nhất', 'Từ bỏ các giá trị văn hóa truyền thống để hội nhập nhanh', 'Hạn chế tối đa đầu tư vào giáo dục và công nghệ'],
          'Nội lực vững mạnh và đường lối đối ngoại "là bạn, là đối tác tin cậy" giúp Việt Nam nâng cao vị thế quốc tế.',
          'Bài học Đổi mới và Hội nhập',
          'advancedApplication'
        ),
        q(
          'So sánh chiến lược "Chiến tranh đặc biệt" (1961–1965) và "Chiến tranh cục bộ" (1965–1968) của Mĩ ở miền Nam Việt Nam, sự thay đổi bản chất quân sự nằm ở:',
          'Từ sử dụng quân đội Sài Gòn làm lực lượng chủ yếu (với cố vấn Mĩ) chuyển sang đưa trực tiếp quân chiến đấu Mĩ và quân đồng minh vào tham chiến ồ ạt',
          ['Từ đánh ở miền Nam chuyển sang chỉ đánh ở Lào', 'Từ sử dụng vũ khí hiện đại chuyển sang dùng vũ khí thô sơ', 'Từ chiến tranh xâm lược chuyển sang rút quân hoàn toàn'],
          'Khi quân đội Sài Gòn đứng trước nguy cơ sụp đổ, Mĩ buộc phải "Mĩ hóa" chiến tranh bằng quân viễn chinh trực tiếp.',
          'So sánh chiến lược chiến tranh',
          'advancedApplication'
        ),
        q(
          'Tại sao nói việc thành lập nước Việt Nam Dân chủ Cộng hòa (2/9/1945) và thống nhất đất nước về mặt nhà nước (1976) đều mang ý nghĩa pháp lí và chính trị sâu sắc?',
          'Khẳng định tính chính danh của nhà nước của dân, do dân, vì dân trên toàn vẹn lãnh thổ thống nhất, tạo cơ sở để nhân dân làm chủ vận mệnh và hội nhập quốc tế',
          ['Chỉ là sự thay đổi tên gọi hành chính không ảnh hưởng thực tế', 'Nhằm duy trì sự chia cắt hai miền về kinh tế', 'Phục vụ lợi ích riêng của chính quyền thực dân'],
          'Nhà nước hợp hiến, hợp pháp là công cụ quyền lực tối cao để bảo vệ độc lập và tổ chức xây dựng đất nước.',
          'Lịch sử Nhà nước Việt Nam',
          'advancedApplication'
        ),
        q(
          'Nhìn từ tiến trình lịch sử thế giới từ 1945 đến nay, nhân tố nào ngày càng trở thành thước đo chủ yếu sức mạnh tổng hợp của mỗi quốc gia trong xu thế đa cực?',
          'Sức mạnh kinh tế, trình độ khoa học – công nghệ, chất lượng nguồn nhân lực và uy tín văn hóa – ngoại giao (sức mạnh mềm)',
          ['Chỉ dựa vào diện tích lãnh thổ sa mạc', 'Chỉ dựa vào số lượng vũ khí hạt nhân dự trữ', 'Khả năng cô lập hoàn toàn khỏi chuỗi cung ứng toàn cầu'],
          'Trong kỉ nguyên toàn cầu hóa và 4.0, cạnh tranh quốc gia chuyển trọng tâm sang kinh tế tri thức và công nghệ cao.',
          'Xu thế thế giới đương đại',
          'advancedApplication'
        ),
      ],
    },
  },
  Địa: {
    'Lớp 10': {
      comprehension: [
        q(
          'Hệ quả chuyển động tự quay quanh trục của Trái Đất không bao gồm hiện tượng nào sau đây?',
          'Hiện tượng các mùa xuân, hạ, thu, đông trong năm',
          ['Sự luân phiên ngày và đêm', 'Giờ trên Trái Đất và đường chuyển ngày quốc tế', 'Sự lệch hướng chuyển động của các vật thể (lực Cô-ri-ô-lít)'],
          'Hiện tượng các mùa trong năm là hệ quả của chuyển động Trái Đất quay quanh Mặt Trời với trục nghiêng không đổi.',
          'Trái Đất trong hệ Mặt Trời',
          'comprehension'
        ),
        q(
          'Lớp vỏ Trái Đất có cấu tạo gồm những bộ phận nào?',
          'Vỏ lục địa (dày hơn, có tầng granit) và vỏ đại dương (mỏng hơn, chủ yếu là tầng badan)',
          ['Chỉ gồm lớp nhân trong và nhân ngoài', 'Hoàn toàn là nước lỏng', 'Gồm tầng đối lưu và tầng bình lưu'],
          'Vỏ Trái Đất là lớp vật chất cứng ngoài cùng của thạch quyển, phân chia thành vỏ lục địa và vỏ đại dương.',
          'Thạch quyển',
          'comprehension'
        ),
        q(
          'Trong khí quyển, tầng nào chứa khoảng $80\\%$ khối lượng không khí và là nơi diễn ra hầu hết các hiện tượng thời tiết (mây, mưa, gió)?',
          'Tầng đối lưu',
          ['Tầng bình lưu', 'Tầng giữa', 'Tầng nhiệt'],
          'Tầng đối lưu tiếp xúc trực tiếp với bề mặt Trái Đất, có sự chuyển động mạnh theo chiều thẳng đứng tạo nên thời tiết.',
          'Khí quyển',
          'comprehension'
        ),
        q(
          'Thủy triều lên xuống mạnh nhất (triều cường) xảy ra vào những ngày nào trong tháng âm lịch?',
          'Ngày trăng tròn (15–16 âm lịch) và ngày không trăng (30–1 âm lịch)',
          ['Ngày trăng khuyết đầu tháng (mùng 7–8)', 'Ngày trăng khuyết cuối tháng (22–23)', 'Chỉ xảy ra vào mùa đông'],
          'Khi Mặt Trăng, Trái Đất và Mặt Trời thẳng hàng, lực hút cộng hưởng tạo nên triều cường lớn nhất.',
          'Thủy quyển',
          'comprehension'
        ),
        q(
          'Quy luật địa đới là sự thay đổi có quy luật của tất cả các thành phần địa lí và cảnh quan thiên nhiên theo:',
          'Vĩ độ (từ xích đạo về hai cực)',
          ['Độ cao địa hình núi', 'Khoảng cách từ bờ biển vào lục địa', 'Kinh độ từ đông sang tây'],
          'Do góc chiếu của tia sáng Mặt Trời giảm dần từ xích đạo về hai cực tạo nên phân hóa địa đới.',
          'Quy luật vỏ địa lí',
          'comprehension'
        ),
        q(
          'Tỉ suất gia tăng dân số tự nhiên được tính bằng công thức nào?',
          'Hiệu số giữa tỉ suất sinh thô và tỉ suất tử thô (thường tính theo $\\%$ hoặc $\\permil$)',
          ['Tổng số người nhập cư cộng số người xuất cư', 'Tỉ lệ dân thành thị chia cho dân nông thôn', 'Mật độ dân số nhân với diện tích'],
          'Gia tăng tự nhiên chỉ phụ thuộc vào hai yếu tố sinh và tử của dân số.',
          'Địa lí dân cư',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Tại bán cầu Bắc, gió Tín phong (Mậu dịch) thổi từ đai áp cao cận chí tuyến về áp thấp xích đạo bị lực Cô-ri-ô-lít làm lệch hướng thành hướng:',
          'Đông Bắc',
          ['Tây Nam', 'Tây Bắc', 'Đông Nam'],
          'Ở bán cầu Bắc, vật thể chuyển động bị lệch về bên phải theo hướng chuyển động, nên hướng Bắc–Nam lệch thành Đông Bắc – Tây Nam.',
          'Hoàn lưu khí quyển',
          'application'
        ),
        q(
          'Khi cùng ở một thời điểm, Việt Nam (múi giờ số $7$) đang là $10$ giờ sáng thì tại Luân Đôn (múi giờ số $0$) là mấy giờ?',
          '$3$ giờ sáng cùng ngày',
          ['$17$ giờ cùng ngày', '$12$ giờ trưa cùng ngày', '$5$ giờ sáng cùng ngày'],
          'Múi giờ số $7$ đi trước múi giờ số $0$ đúng $7$ tiếng, nên giờ tại Luân Đôn là $10 - 7 = 3$ giờ sáng.',
          'Tính giờ trên Trái Đất',
          'application'
        ),
        q(
          'Nhân tố nào giữ vai trò quyết định đến việc hình thành các tầng đất (thổ nhưỡng) và đặc tính chất mùn trong đất?',
          'Sinh vật (đặc biệt là thảm thực vật và vi sinh vật phân giải)',
          ['Sóng biển và thủy triều', 'Từ trường Trái Đất', 'Hoạt động hàng không'],
          'Sinh vật cung cấp chất hữu cơ và vi sinh vật phân hủy tạo thành chất mùn – thành phần đặc trưng phân biệt đất với đá mẹ.',
          'Thổ nhưỡng quyển',
          'application'
        ),
        q(
          'Sự phân bố các vành đai động đất và núi lửa trên Trái Đất trùng khớp chủ yếu với khu vực nào?',
          'Nơi tiếp xúc, xô húc hoặc tách giãn của các mảng kiến tạo (như Vành đai lửa Thái Bình Dương)',
          ['Trung tâm các đồng bằng châu thổ rộng lớn', 'Các hoang mạc cát nội địa ổn định', 'Chỉ nằm dọc theo đường kinh tuyến gốc'],
          'Hoạt động nội lực tại ranh giới các mảng kiến tạo gây đứt gãy, phun trào mắc-ma và chấn động mạnh.',
          'Kiến tạo mảng & Nội lực',
          'application'
        ),
        q(
          'Nhân tố nào có tính chất quyết định đến sự phân bố của ngành công nghiệp khai khoáng?',
          'Vị trí phân bố và trữ lượng tài nguyên khoáng sản',
          ['Khí hậu nhiệt đới hay ôn đới', 'Nhu cầu du lịch nghỉ dưỡng tại địa phương', 'Tỉ lệ gia tăng dân số tự nhiên'],
          'Công nghiệp khai khoáng buộc phải đặt trực tiếp tại nơi có mỏ khoáng sản.',
          'Địa lí công nghiệp',
          'application'
        ),
        q(
          'Quá trình đô thị hóa nhanh quá mức vượt khỏi khả năng đáp ứng của cơ sở hạ tầng thường gây ra hệ lụy nào tại các siêu đô thị?',
          'Ùn tắc giao thông, quá tải nhà ở, ô nhiễm môi trường và phân hóa giàu nghèo',
          ['Thiếu hụt hoàn toàn lao động trẻ trong dịch vụ', 'Làm giảm mật độ dân số khu vực trung tâm về $0$', 'Xóa bỏ hoàn toàn nhu cầu sử dụng điện'],
          'Đô thị hóa tự phát không gắn với phát triển hạ tầng và việc làm gây nhiều sức ép lên môi trường và an sinh.',
          'Đô thị hóa',
          'application'
        ),
        q(
          'Vì sao khu vực chí tuyến trên lục địa (như Xa-ha-ra, Trung Á) thường hình thành nhiều hoang mạc khô hạn?',
          'Do chịu ảnh hưởng thường xuyên của đai áp cao cận chí tuyến với dòng không khí giáng xuống khô nóng, ít mưa',
          ['Do nằm gần hai cực có băng tuyết bao phủ quanh năm', 'Do nhận được lượng mưa lớn nhất thế giới', 'Do không nhận được bức xạ Mặt Trời'],
          'Tại áp cao cận chí tuyến, không khí nén xuống bị đốt nóng và khô đi khiến hơi nước khó ngưng tụ thành mưa.',
          'Khí hậu và cảnh quan',
          'application'
        ),
        q(
          'Cơ cấu dân số vàng mang lại lợi thế kinh tế – xã hội lớn nào cho một quốc gia?',
          'Nguồn lao động dồi dào (tỉ lệ dân số trong độ tuổi lao động cao, tỉ số phụ thuộc thấp), thuận lợi cho tăng trưởng kinh tế',
          ['Tỉ lệ người già trên 80 tuổi chiếm đa số', 'Không cần đầu tư vào giáo dục nghề nghiệp', 'Dân số ngừng tăng trưởng hoàn toàn'],
          'Cơ cấu dân số vàng là cơ hội quý nhưng đòi hỏi tạo đủ việc làm và nâng cao tay nghề cho người lao động.',
          'Cơ cấu dân số',
          'application'
        ),
        q(
          'Ngành giao thông vận tải đường biển có ưu thế vượt trội nào so với các loại hình vận tải khác?',
          'Khối lượng luân chuyển lớn, chở được hàng hóa siêu trường siêu trọng đi xa với giá cước rẻ nhất',
          ['Tốc độ di chuyển nhanh nhất thế giới', 'Linh hoạt tới từng hộ gia đình không cần trung chuyển', 'Hoàn toàn không phụ thuộc vào cảng biển'],
          'Vận tải biển đảm nhận phần lớn khối lượng hàng hóa xuất nhập khẩu liên lục địa.',
          'Địa lí giao thông vận tải',
          'application'
        ),
        q(
          'Sự phân hóa thiên nhiên theo độ cao (đai cao) ở các vùng núi cao là biểu hiện của quy luật nào?',
          'Quy luật phi địa đới (quy luật đai cao)',
          ['Quy luật thống nhất hoàn chỉnh', 'Quy luật tuần hoàn thủy văn', 'Quy luật địa ô theo kinh tuyến'],
          'Càng lên cao nhiệt độ càng giảm và lượng mưa thay đổi tạo nên các vành đai thực vật và đất nối tiếp nhau theo độ cao.',
          'Quy luật phi địa đới',
          'application'
        ),
        q(
          'Một quốc gia có chỉ số GDP bình quân đầu người cao nhưng chênh lệch thu nhập giàu nghèo rất lớn có thể phản ánh qua chỉ số nào?',
          'Hệ số GINI cao hoặc sự chênh lệch so với xếp hạng HDI',
          ['Tổng diện tích rừng tự nhiên', 'Nhiệt độ trung bình năm', 'Độ dài đường bờ biển'],
          'GDP bình quân không phản ánh hết công bằng xã hội hay chất lượng sống nếu phân phối thu nhập bất bình đẳng.',
          'Các chỉ số phát triển kinh tế',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Sự tác động mạnh mẽ của con người vào một thành phần tự nhiên (ví dụ: chặt phá rừng đầu nguồn) sẽ dẫn đến chuỗi biến đổi dây chuyền nào theo quy luật thống nhất và hoàn chỉnh của vỏ địa lí?',
          'Mất lớp phủ thực vật $\\to$ đất bị xói mòn, rửa trôi $\\to$ lũ quét, sạt lở mùa mưa và cạn kiệt dòng chảy mùa khô $\\to$ suy giảm đa dạng sinh học',
          ['Không ảnh hưởng đến chế độ nước sông và đất đai', 'Chỉ làm thay đổi độ mặn của đại dương ở Nam Cực', 'Làm tăng lượng phù sa màu mỡ cho rừng đầu nguồn'],
          'Mọi thành phần của lớp vỏ địa lí liên hệ mật thiết; biến đổi một thành phần sẽ kéo theo phản ứng dây chuyền ở các thành phần khác.',
          'Quy luật thống nhất hoàn chỉnh',
          'advancedApplication'
        ),
        q(
          'Tại sao các nước phát triển thường có tỉ trọng ngành dịch vụ rất cao (trên $70\\%$ GDP) trong khi tỉ trọng nông nghiệp dưới $2\\%$?',
          'Do năng suất lao động nông – công nghiệp rất cao nhờ cơ giới hóa, tự động hóa, giải phóng lao động sang các ngành dịch vụ tri thức, tài chính, công nghệ cao',
          ['Vì các nước phát triển không tiêu thụ lương thực thực phẩm', 'Vì họ không có đất nông nghiệp hoặc tài nguyên khoáng sản', 'Vì ngành dịch vụ không cần trình độ chuyên môn'],
          'Chuyển dịch cơ cấu kinh tế từ nông nghiệp sang công nghiệp và dịch vụ phản ánh trình độ phát triển lực lượng sản xuất.',
          'Cơ cấu kinh tế',
          'advancedApplication'
        ),
        q(
          'Hiện tượng "già hóa dân số" nhanh ở nhiều quốc gia đang phát triển đặt ra thách thức kép nào?',
          'Vừa có nguy cơ thiếu hụt lao động và tăng gánh nặng an sinh y tế, lương hưu, vừa chưa tích lũy đủ nguồn lực tài chính giàu có như các nước phát triển ("chưa giàu đã già")',
          ['Làm bùng nổ số lượng trường tiểu học quá tải', 'Khiến tỉ lệ thất nghiệp của người cao tuổi tăng cao do thiếu việc nặng', 'Làm tăng nhanh tốc độ đô thị hóa tự phát'],
          'Bài toán thích ứng già hóa dân số đòi hỏi cải cách bảo hiểm xã hội, y tế và kéo dài năng suất lao động.',
          'Vấn đề dân số toàn cầu',
          'advancedApplication'
        ),
        q(
          'Trong phát triển nông nghiệp bền vững trước biến đổi khí hậu, giải pháp mang tính chiến lược dài hạn là:',
          'Chuyển đổi cơ cấu cây trồng vật nuôi thích ứng hạn mặn, áp dụng nông nghiệp công nghệ cao tiết kiệm nước và bảo vệ hệ sinh thái đất',
          ['Tăng tối đa lượng phân bón hóa học và thuốc trừ sâu mỗi vụ', 'Phá toàn bộ rừng ngập mặn ven biển để nuôi trồng thủy sản tự phát', 'Phụ thuộc hoàn toàn vào nhập khẩu lương thực'],
          'Nông nghiệp thông minh với khí hậu (CSA) giúp vừa đảm bảo an ninh lương thực vừa giảm phát thải khí nhà kính.',
          'Phát triển bền vững',
          'advancedApplication'
        ),
        q(
          'Vì sao sườn đón gió ẩm của các dãy núi cao thường mưa nhiều, còn sườn khuất gió lại khô nóng (hiệu ứng phơn)?',
          'Không khí ẩm lên cao ở sườn đón gió lạnh đi, ngưng tụ gây mưa; khi vượt đỉnh sang sườn bên kia, không khí khô nén xuống và nóng lên theo quy luật đoạn nhiệt ($\\approx 1^\\circ\\text{C}/100\\;\\text{m}$)',
          ['Vì sườn khuất gió nằm gần Mặt Trời hơn', 'Vì hơi nước chỉ tồn tại ở phía đông kinh tuyến gốc', 'Vì sườn đón gió có nhiều nhà máy nhiệt điện'],
          'Hiệu ứng phơn (gió Lào ở miền Trung Việt Nam) là kết quả điển hình của sự tương tác giữa hoàn lưu gió và địa hình núi.',
          'Địa hình và khí hậu',
          'advancedApplication'
        ),
        q(
          'Mô hình "kinh tế tuần hoàn" trong công nghiệp khác biệt căn bản với mô hình kinh tế tuyến tính truyền thống ở điểm nào?',
          'Thiết kế quy trình khép kín để tái sử dụng, tái chế chất thải thành đầu vào mới, giảm tối đa khai thác tài nguyên nguyên sinh và phát thải ra môi trường',
          ['Tăng tốc độ khai thác tài nguyên và thải bỏ sản phẩm sau một lần dùng', 'Ngừng hoàn toàn mọi hoạt động sản xuất công nghiệp', 'Chỉ sản xuất các sản phẩm từ nhựa dùng một lần'],
          'Kinh tế tuần hoàn là xu hướng tất yếu để giải quyết xung đột giữa tăng trưởng kinh tế và giới hạn tài nguyên.',
          'Tăng trưởng xanh',
          'advancedApplication'
        ),
      ],
    },
    'Lớp 11': {
      comprehension: [
        q(
          'Đặc trưng nổi bật của nền kinh tế tri thức là nguồn lực nào đóng vai trò quyết định hàng đầu tạo ra giá trị gia tăng?',
          'Tri thức, công nghệ thông tin, đổi mới sáng tạo và nhân lực chất lượng cao',
          ['Số lượng lao động phổ thông chưa qua đào tạo', 'Khai thác thô tài nguyên rừng tự nhiên', 'Diện tích đất canh tác thủ công'],
          'Kinh tế tri thức dựa trực tiếp vào việc tạo ra, phân phối và sử dụng tri thức và công nghệ.',
          'Toàn cầu hóa & Kinh tế tri thức',
          'comprehension'
        ),
        q(
          'Hai quốc gia có số dân đông nhất thế giới hiện nay (trên $1{,}4$ tỉ người mỗi nước) là:',
          'Ấn Độ và Trung Quốc',
          ['Hoa Kì và Liên bang Nga', 'Bra-xin và In-đô-nê-xi-a', 'Nhật Bản và CHLB Đức'],
          'Ấn Độ và Trung Quốc là hai quốc gia tỉ dân chiếm hơn $1/3$ tổng dân số toàn cầu.',
          'Dân cư thế giới',
          'comprehension'
        ),
        q(
          'Tổ chức Thương mại Thế giới (WTO) hoạt động với mục tiêu cốt lõi là:',
          'Thúc đẩy tự do hóa thương mại toàn cầu, giảm hàng rào thuế quan và giải quyết tranh chấp thương mại giữa các thành viên',
          ['Quản lí lực lượng gìn giữ hòa bình quân sự', 'Cung cấp vốn vay xây dựng trường học địa phương', 'Quy định tỉ giá hối đoái cố định cho mọi quốc gia'],
          'WTO đóng vai trò thiết lập luật chơi chung cho thương mại quốc tế.',
          'Các tổ chức quốc tế',
          'comprehension'
        ),
        q(
          'Đặc điểm tự nhiên gây nhiều khó khăn cho phát triển kinh tế – xã hội của Nhật Bản là:',
          'Nghèo tài nguyên khoáng sản, địa hình chủ yếu là đồi núi và thường xuyên xảy ra động đất, núi lửa, sóng thần',
          ['Khí hậu hoang mạc khô hạn trên toàn lãnh thổ', 'Diện tích đồng bằng quá rộng lớn gây ngập úng quanh năm', 'Không có đường bờ biển để xây dựng cảng'],
          'Nằm trên Vành đai lửa Thái Bình Dương, Nhật Bản đối mặt với thiên tai địa chất thường xuyên nhưng đã vươn lên nhờ con người và công nghệ.',
          'Địa lí Nhật Bản',
          'comprehension'
        ),
        q(
          'Vùng kinh tế phát triển công nghiệp sớm và năng động nhất của Hoa Kì (truyền thống là Vành đai Công nghiệp chế tạo) gắn liền với khu vực:',
          'Đông Bắc (ven Ngũ Hồ và Đại Tây Dương)',
          ['Vùng núi cao Coóc-đi-e', 'Bán đảo A-la-xca', 'Quần đảo Ha-oai'],
          'Khu vực Đông Bắc Hoa Kì tập trung các đô thị lớn như New York, Chicago, Detroit nhờ tài nguyên than sắt và giao thông thủy thuận lợi.',
          'Địa lí Hoa Kì',
          'comprehension'
        ),
        q(
          'Hiệp định thương mại tự do song phương hoặc đa phương (FTA) giúp các quốc gia thành viên hưởng lợi trực tiếp gì?',
          'Cắt giảm thuế quan, mở rộng thị trường xuất nhập khẩu và thu hút đầu tư nước ngoài',
          ['Đóng cửa biên giới với mọi hàng hóa nhập khẩu', 'Áp đặt thuế suất $100\\%$ lên hàng xuất khẩu', 'Cấm doanh nghiệp nước ngoài đầu tư'],
          'Các FTA thế hệ mới thúc đẩy kết nối chuỗi cung ứng và tăng sức cạnh tranh hàng hóa.',
          'Khu vực hóa kinh tế',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Khu vực Tây Nam Á giữ vai trò địa chính trị và kinh tế nhạy cảm trên thế giới chủ yếu do nguyên nhân nào?',
          'Sở hữu trữ lượng dầu mỏ, khí tự nhiên lớn nhất thế giới và nằm tại ngã ba nối liền ba châu lục Á – Âu – Phi (với kênh đào Xuy-ê)',
          ['Có diện tích rừng nhiệt đới lớn nhất hành tinh', 'Là nơi tập trung nhiều sông băng nhất thế giới', 'Là trung tâm sản xuất lúa gạo xuất khẩu số 1 toàn cầu'],
          'Nguồn tài nguyên dầu khí khổng lồ cùng vị trí chiến lược khiến Tây Nam Á thường xuyên xảy ra xung đột lợi ích.',
          'Khu vực Tây Nam Á',
          'application'
        ),
        q(
          'Vì sao khu vực Đông Nam Á lục địa phát triển mạnh nông nghiệp trồng lúa nước còn Đông Nam Á hải đảo lại nổi tiếng về cây công nghiệp nhiệt đới (cao su, cọ dầu, hồ tiêu)?',
          'Đông Nam Á lục địa có các đồng bằng phù sa sông lớn (Mê Công, Hồng, Mê Nam), còn hải đảo có đất đỏ badan màu mỡ và khí hậu xích đạo ẩm quanh năm',
          ['Vì Đông Nam Á hải đảo không có mưa', 'Vì Đông Nam Á lục địa không có sông ngòi', 'Vì người dân hải đảo không ăn gạo'],
          'Sự phân hóa tự nhiên giữa lục địa và hải đảo tạo ra thế mạnh chuyên môn hóa nông nghiệp khác nhau.',
          'Khu vực Đông Nam Á',
          'application'
        ),
        q(
          'Châu Phi giàu tài nguyên khoáng sản nhưng nhiều quốc gia vẫn chậm phát triển là do những nguyên nhân chính nào?',
          'Hậu quả khai thác thuộc địa kéo dài, xung đột sắc tộc – chính trị, trình độ dân trí – công nghệ thấp và biến đổi khí hậu khắc nghiệt',
          ['Do châu Phi không có đường bờ biển', 'Do châu Phi có dân số ít hơn châu Nam Cực', 'Do toàn bộ châu Phi nằm trong vùng băng giá'],
          'Thiếu ổn định chính trị và hạ tầng giáo dục yếu kém cản trở việc chuyển hóa tài nguyên thành động lực phát triển.',
          'Khu vực châu Phi',
          'application'
        ),
        q(
          'Sự chuyển dịch cơ cấu công nghiệp của Hoa Kì từ vùng Đông Bắc xuống vùng Phía Nam và ven Thái Bình Dương ("Vành đai Mặt Trời") gắn liền với sự phát triển của các ngành nào?',
          'Công nghiệp công nghệ cao (hàng không vũ trụ, điện tử, công nghệ thông tin, hóa dầu)',
          ['Khai thác than đá thủ công và dệt may truyền thống', 'Chăn nuôi tuần lộc quy mô lớn', 'Đánh bắt cá voi truyền thống'],
          'Thung lũng Silicon (California) và trung tâm hàng không vũ trụ (Texas) là biểu tượng của vùng "Vành đai Mặt Trời".',
          'Địa lí Hoa Kì',
          'application'
        ),
        q(
          'Thành tựu "Thần kì Nhật Bản" giai đoạn 1955–1973 có bài học kinh nghiệm quan trọng nào cho các nước đi sau?',
          'Chú trọng đầu tư vào con người – giáo dục, hiện đại hóa công nghệ gắn với chuyển giao kĩ thuật tiên tiến và điều tiết kinh tế hợp lí của Nhà nước',
          ['Tăng cường khai thác cạn kiệt mỏ sắt trong nước', 'Từ chối nhập khẩu bằng sáng chế nước ngoài', 'Không phát triển hệ thống giao thông công cộng'],
          'Con người kỉ luật, sáng tạo và chiến lược công nghiệp hướng về xuất khẩu là chìa khóa thành công của Nhật Bản.',
          'Địa lí Nhật Bản',
          'application'
        ),
        q(
          'Lợi thế nổi bật của Liên bang Nga giúp nước này có ảnh hưởng lớn về năng lượng đối với châu Âu và châu Á là:',
          'Sở hữu lãnh thổ rộng lớn nhất thế giới với trữ lượng dầu mỏ, khí tự nhiên, than đá và kim loại hàng đầu thế giới',
          ['Nằm hoàn toàn trong đới khí hậu xích đạo nóng ẩm', 'Có mật độ dân số cao nhất châu Âu', 'Không có mùa đông lạnh giá'],
          'Tài nguyên khoáng sản và rừng taiga phong phú là trụ cột quan trọng của nền kinh tế Liên bang Nga.',
          'Địa lí Liên bang Nga',
          'application'
        ),
        q(
          'Chính sách cải cách – mở cửa của Trung Quốc (từ 1978) đã tạo ra sự phân bố công nghiệp tập trung cao nhất ở khu vực nào?',
          'Miền Đông (vùng duyên hải có nhiều đặc khu kinh tế, cảng biển và đồng bằng đông dân)',
          ['Vùng cao nguyên Tây Tạng', 'Hoang mạc Taklamakan', 'Dãy núi Thiên Sơn'],
          'Các thành phố ven biển miền Đông (Thượng Hải, Thâm Quyến, Quảng Châu) là đầu tàu tăng trưởng và thu hút FDI của Trung Quốc.',
          'Địa lí Trung Quốc',
          'application'
        ),
        q(
          'Thị trường chung châu Âu (EU) mang lại quyền tự do lưu thông nào cho các quốc gia thành viên?',
          'Tự do di chuyển của con người, hàng hóa, dịch vụ và tiền vốn (kết hợp đồng tiền chung Euro ở nhiều nước)',
          ['Tự do áp đặt thuế quan riêng lẻ lên nhau', 'Xóa bỏ hoàn toàn ngôn ngữ quốc gia riêng', 'Cấm công dân đi làm việc ở nước thành viên khác'],
          'Liên minh châu Âu là tổ chức liên kết khu vực có mức độ hội nhập sâu rộng nhất thế giới.',
          'Liên minh châu Âu (EU)',
          'application'
        ),
        q(
          'Vì sao khu vực Mĩ La-tinh có tỉ lệ dân thành thị rất cao (trên $80\\%$) nhưng lại tồn tại nhiều "khu nhà ổ chuột" ven đô?',
          'Do quá trình đô thị hóa diễn ra tự phát, dân nông thôn di cư ồ ạt vào thành phố vì thiếu ruộng đất trong khi công nghiệp chưa tạo đủ việc làm',
          ['Vì các thành phố ở đây không cho phép xây dựng nhà cao tầng', 'Vì người dân thích sống ở vùng ngoại ô không có điện nước', 'Vì tỉ lệ sinh ở đô thị bằng 0'],
          'Đây là biểu hiện của "đô thị hóa giả tạo" khi tốc độ tăng dân số đô thị vượt xa tốc độ công nghiệp hóa.',
          'Khu vực Mĩ La-tinh',
          'application'
        ),
        q(
          'Khi phân tích biểu đồ cơ cấu GDP của một quốc gia qua các năm, nếu tỉ trọng khu vực I (nông – lâm – thủy sản) giảm mạnh và khu vực III (dịch vụ) tăng lên trên $60\\%$, điều đó chứng tỏ:',
          'Quốc gia đó đang chuyển dịch cơ cấu kinh tế theo hướng công nghiệp hóa – hiện đại hóa',
          ['Sản lượng lương thực tuyệt đối chắc chắn giảm về $0$', 'Nước đó đang rơi vào khủng hoảng nông nghiệp nghiêm trọng', 'Tỉ lệ dân số nông thôn đang tăng vọt'],
          'Lưu ý phân biệt giữa tỉ trọng ($\%$) giảm với giá trị tuyệt đối (vẫn có thể tăng nhờ năng suất).',
          'Kĩ năng biểu đồ Địa lí',
          'application'
        ),
        q(
          'Hợp tác kinh tế trong lưu vực sông Mê Công (giữa Trung Quốc, Mi-an-ma, Lào, Thái Lan, Cam-pu-chia, Việt Nam) đòi hỏi phải giải quyết vấn đề cấp bách nào?',
          'Quản lí và sử dụng công bằng, bền vững nguồn nước trước tác động của các đập thủy điện thượng nguồn và biến đổi khí hậu',
          ['Ngăn chặn hoàn toàn dòng chảy sông đổ ra Biển Đông', 'Biến toàn bộ lưu vực thành khu công nghiệp nặng', 'Xóa bỏ hoạt động giao thông đường thủy trên sông'],
          'Biến đổi nguồn nước và phù sa ảnh hưởng trực tiếp tới an ninh lương thực của hàng chục triệu cư dân vùng hạ lưu.',
          'Hợp tác khu vực',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Toàn cầu hóa kinh tế đặt ra thách thức lớn nhất nào đối với bản sắc văn hóa và chủ quyền kinh tế của các quốc gia đang phát triển?',
          'Nguy cơ phụ thuộc vào công nghệ, chuỗi cung ứng của các tập đoàn xuyên quốc gia và sự xâm nhập làm phai nhạt giá trị văn hóa truyền thống',
          ['Buộc mọi quốc gia phải đóng cửa ngừng giao thương', 'Làm giảm tốc độ phát triển mạng internet', 'Khiến các nước giàu mất hết khả năng xuất khẩu'],
          'Hội nhập đòi hỏi bản lĩnh giữ gìn bản sắc và nâng cao năng lực tự chủ của nền kinh tế.',
          'Toàn cầu hóa: Cơ hội & Thách thức',
          'advancedApplication'
        ),
        q(
          'Sự chênh lệch trình độ phát triển kinh tế giữa miền Đông và miền Tây Trung Quốc đòi hỏi chính phủ nước này thực hiện chiến lược gì?',
          'Chiến lược "Đại khai phá miền Tây", đầu tư hạ tầng giao thông (đường sắt cao tốc, năng lượng) kết nối miền Tây giàu tài nguyên với miền Đông giàu vốn và công nghệ',
          ['Di dời toàn bộ dân cư miền Đông lên sa mạc Gobi', 'Ngừng phát triển kinh tế tại Thượng Hải và Bắc Kinh', 'Cấm giao thương giữa hai miền'],
          'Phát triển hài hòa liên vùng giúp giảm bất bình đẳng thu nhập và ổn định xã hội lâu dài.',
          'Phát triển vùng Trung Quốc',
          'advancedApplication'
        ),
        q(
          'Trong bối cảnh chuỗi cung ứng toàn cầu tái cấu trúc sau các biến động địa chính trị, các nước Đông Nam Á (trong đó có Việt Nam) có lợi thế gì để đón làn sóng dịch chuyển sản xuất?',
          'Vị trí trung tâm hàng hải quốc tế, dân số trẻ, chi phí cạnh tranh, môi trường chính trị ổn định và mạng lưới FTA rộng khắp',
          ['Sở hữu nhiều tuyến đường sắt xuyên cực Bắc', 'Hoàn toàn không chịu ảnh hưởng của biến đổi khí hậu', 'Có nguồn nhân lực trình độ tiến sĩ chiếm đa số'],
          'Để nắm bắt cơ hội "Trung Quốc + 1", các nước cần nâng cấp hạ tầng logistics và chất lượng nhân lực kĩ thuật.',
          'Kinh tế Đông Nam Á đương đại',
          'advancedApplication'
        ),
        q(
          'Vì sao cơ cấu dân số già ở Nhật Bản và một số nước EU lại thúc đẩy mạnh mẽ việc ứng dụng robot và trí tuệ nhân tạo vào sản xuất, chăm sóc y tế?',
          'Nhằm bù đắp sự thiếu hụt trầm trọng lực lượng lao động trẻ và duy trì năng suất, chất lượng dịch vụ an sinh xã hội',
          ['Vì người cao tuổi không thích sử dụng dịch vụ y tế', 'Vì Nhật Bản có tỉ lệ sinh cao nhất thế giới', 'Vì giá nhân công lao động phổ thông ở Nhật rất rẻ'],
          'Áp lực thiếu hụt lao động trở thành động lực thúc đẩy đổi mới tự động hóa hàng đầu ở Nhật Bản.',
          'Dân số và công nghệ',
          'advancedApplication'
        ),
        q(
          'Khi so sánh mô hình phát triển công nghiệp của Hoa Kì và Nhật Bản, điểm tương đồng chiến lược giúp hai nước giữ vị thế hàng đầu thế giới là gì?',
          'Đầu tư rất lớn cho nghiên cứu và phát triển (R&D), làm chủ công nghệ lõi và chuyển dịch mạnh sang các ngành hàm lượng tri thức cao',
          ['Cả hai nước đều dựa chủ yếu vào xuất khẩu nông sản thô', 'Cả hai nước đều có trữ lượng dầu mỏ nội địa tự cung 100%', 'Cả hai nước đều áp dụng cơ chế bao cấp'],
          'Làm chủ công nghệ nguồn và đổi mới sáng tạo liên tục là yếu tố quyết định sức mạnh cạnh tranh dài hạn.',
          'So sánh các cường quốc kinh tế',
          'advancedApplication'
        ),
        q(
          'Giải pháp căn bản giúp khu vực Đông Nam Á vừa tăng trưởng kinh tế nhanh vừa ứng phó hiệu quả với nước biển dâng và thiên tai nhiệt đới là:',
          'Hợp tác khu vực về cảnh báo thiên tai, phát triển hạ tầng thích ứng ven biển, chuyển dịch năng lượng sạch và bảo vệ rừng đầu nguồn – rừng ngập mặn',
          ['Xây dựng toàn bộ thành phố mới trên các đảo san hô thấp', 'Tăng cường sử dụng nhiệt điện than giá rẻ không giới hạn', 'Ngừng hoàn toàn các hoạt động nông nghiệp vùng đồng bằng'],
          'Chủ động thích ứng khí hậu là điều kiện tiên quyết bảo vệ thành quả tăng trưởng của các nước ven biển Đông Nam Á.',
          'Biến đổi khí hậu Đông Nam Á',
          'advancedApplication'
        ),
      ],
    },
    'Lớp 12': {
      comprehension: [
        q(
          'Vị trí địa lí nước ta nằm ở rìa phía đông bán đảo Đông Dương, gần trung tâm khu vực Đông Nam Á nên khí hậu mang tính chất cơ bản là:',
          'Nhiệt đới ẩm gió mùa',
          ['Ôn đới hải dương', 'Cận cực lục địa', 'Hoang mạc khô hạn'],
          'Nằm hoàn toàn trong vùng nội chí tuyến Bắc bán cầu và tiếp giáp Biển Đông rộng lớn tạo nên thiên nhiên nhiệt đới ẩm gió mùa.',
          'Vị trí địa lí & Tự nhiên Việt Nam',
          'comprehension'
        ),
        q(
          'Địa hình nước ta có đặc điểm nổi bật nào sau đây?',
          'Đồi núi chiếm khoảng $3/4$ diện tích lãnh thổ (chủ yếu đồi núi thấp dưới $1000\\;\\text{m}$), đồng bằng chiếm $1/4$',
          ['Đồng bằng chiếm $90\\%$ diện tích cả nước', 'Chủ yếu là núi cao trên $4000\\;\\text{m}$', 'Không có địa hình cao nguyên badan'],
          'Cấu trúc địa hình đồi núi chiếm ưu thế, hướng nghiêng chung Tây Bắc – Đông Nam tạo nên sự phân hóa tự nhiên đa dạng.',
          'Địa hình Việt Nam',
          'comprehension'
        ),
        q(
          'Loại gió nào thổi vào nước ta vào mùa hạ theo hướng Tây Nam (từ áp cao Bắc Ấn Độ Dương và cận chí tuyến bán cầu Nam) gây mưa lớn cho Nam Bộ và Tây Nguyên?',
          'Gió mùa Tây Nam',
          ['Gió mùa Đông Bắc', 'Gió Tín phong Đông Bắc mùa đông', 'Gió địa cực'],
          'Gió mùa Tây Nam mang khối khí ẩm từ biển vào gây mưa mùa hạ trên phạm vi cả nước.',
          'Khí hậu Việt Nam',
          'comprehension'
        ),
        q(
          'Đồng bằng sông Cửu Long có thế mạnh tự nhiên nổi bật hàng đầu để trở thành vùng trọng điểm lương thực – thực phẩm lớn nhất cả nước là:',
          'Diện tích đất phù sa màu mỡ rộng lớn, mạng lưới sông ngòi kênh rạch dày đặc và khí hậu cận xích đạo nóng ẩm quanh năm',
          ['Địa hình núi cao hiểm trở và mùa đông rét đậm', 'Tập trung nhiều mỏ than đá lớn nhất cả nước', 'Khí hậu ôn đới mát mẻ phù hợp cây ôn đới'],
          'Đồng bằng sông Cửu Long đóng góp hơn $50\\%$ sản lượng lúa và phần lớn sản lượng gạo, thủy sản xuất khẩu của Việt Nam.',
          'Các vùng kinh tế',
          'comprehension'
        ),
        q(
          'Trong cơ cấu giá trị sản xuất nông nghiệp nước ta hiện nay, xu hướng chuyển dịch rõ nét là:',
          'Giảm tỉ trọng ngành trồng trọt, tăng tỉ trọng ngành chăn nuôi và dịch vụ nông nghiệp, phát triển nông nghiệp hàng hóa công nghệ cao',
          ['Xóa bỏ hoàn toàn chăn nuôi để chỉ trồng lúa', 'Quay lại canh tác tự cung tự cấp manh mún', 'Chuyển toàn bộ đất lúa sang trồng cây ôn đới'],
          'Nông nghiệp Việt Nam chuyển mạnh sang sản xuất hàng hóa chất lượng cao gắn với thị trường xuất khẩu.',
          'Địa lí nông nghiệp Việt Nam',
          'comprehension'
        ),
        q(
          'Vùng kinh tế nào dẫn đầu cả nước về quy mô GRDP, thu hút vốn đầu tư nước ngoài (FDI) và giá trị sản xuất công nghiệp?',
          'Đông Nam Bộ',
          ['Tây Bắc', 'Tây Nguyên', 'Bắc Trung Bộ'],
          'Với hạt nhân TP. Hồ Chí Minh, Đồng Nai, Bình Dương, Bà Rịa – Vũng Tàu, Đông Nam Bộ là đầu tàu kinh tế năng động nhất Việt Nam.',
          'Vùng Đông Nam Bộ',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Vì sao thiên nhiên nước ta có sự phân hóa rõ rệt giữa miền Bắc và miền Nam (lấy dãy Bạch Mã làm ranh giới)?',
          'Do ảnh hưởng của gió mùa Đông Bắc suy yếu dần khi tiến vào phía Nam và bị chắn bởi dãy Bạch Mã, kết hợp sự thay đổi góc nhập xạ theo vĩ độ',
          ['Do miền Nam không tiếp giáp với Biển Đông', 'Do miền Bắc nằm ở bán cầu Nam', 'Do miền Nam có độ cao trung bình trên $3000\\;\\text{m}$'],
          'Miền Bắc có mùa đông lạnh $2–3$ tháng, còn miền Nam mang sắc thái cận xích đạo nóng quanh năm với hai mùa mưa – khô rõ rệt.',
          'Phân hóa thiên nhiên Bắc - Nam',
          'application'
        ),
        q(
          'Hiện tượng gió Tây khô nóng (gió Lào) thường xảy ra vào đầu mùa hạ ở vùng đồng bằng ven biển Bắc Trung Bộ là do:',
          'Gió Tây Nam từ vịnh Ben-gan thổi qua dãy Trường Sơn bị biến tính trở nên khô và nóng khi tràn xuống sườn đông',
          ['Do gió mùa Đông Bắc thổi từ Xi-bia tràn xuống vào tháng 7', 'Do dòng biển lạnh chảy sát bờ biển miền Trung', 'Do ảnh hưởng của băng tuyết tan ở đỉnh Phan-xi-păng'],
          'Dãy Trường Sơn đóng vai trò bức chắn địa hình gây hiệu ứng phơn rõ rệt ở sườn đông.',
          'Khí hậu miền Trung',
          'application'
        ),
        q(
          'Thế mạnh nổi bật giúp Trung du và miền núi Bắc Bộ phát triển mạnh công nghiệp năng lượng (thủy điện và nhiệt điện) là:',
          'Hệ thống sông ngòi có độ dốc lớn giàu trữ năng thủy điện (sông Đà, sông Gâm, sông Chảy) và trữ lượng than đá lớn nhất cả nước (Quảng Ninh)',
          ['Có diện tích đồng bằng châu thổ bằng phẳng nhất cả nước', 'Có sản lượng dầu khí ngoài khơi lớn nhất Đông Nam Á', 'Có khí hậu xích đạo nắng nóng quanh năm'],
          'Đây là vùng tập trung các nhà máy thủy điện lớn bậc nhất Việt Nam (Sơn La, Hòa Bình, Lai Châu) và trung tâm nhiệt điện Quảng Ninh.',
          'Trung du và miền núi Bắc Bộ',
          'application'
        ),
        q(
          'Ý nghĩa kinh tế quan trọng nhất của việc hình thành các vùng chuyên canh cây công nghiệp lâu năm (cà phê, cao su, hồ tiêu, điều) ở Tây Nguyên là:',
          'Khai thác hiệu quả thế mạnh đất badan màu mỡ, khí hậu phân hóa độ cao, tạo nguồn hàng nông sản xuất khẩu chủ lực có giá trị kinh tế cao',
          ['Thay thế hoàn toàn nguồn cung lúa gạo cho cả nước', 'Tạo điều kiện phát triển giao thông đường biển', 'Giảm nhu cầu sử dụng nước tưới vào mùa khô'],
          'Tây Nguyên là vùng chuyên canh cà phê lớn nhất cả nước nhờ đất badan tầng phong hóa dày và phân bố tập trung.',
          'Vùng Tây Nguyên',
          'application'
        ),
        q(
          'Vì sao ngành công nghiệp chế biến lương thực – thực phẩm lại chiếm tỉ trọng lớn và phân bố rộng khắp ở Việt Nam?',
          'Do có nguồn nguyên liệu dồi dào từ nông – lâm – thủy sản trong nước và thị trường tiêu thụ rộng lớn cả nội địa lẫn xuất khẩu',
          ['Do đòi hỏi trữ lượng quặng sắt và bôxit cực lớn', 'Do chỉ có thể đặt nhà máy tại vùng núi cao trên $2000\\;\\text{m}$', 'Do hoàn toàn không cần nguồn lao động'],
          'Công nghiệp chế biến là cầu nối nâng cao giá trị gia tăng cho nông sản Việt Nam.',
          'Địa lí công nghiệp Việt Nam',
          'application'
        ),
        q(
          'Vấn đề cấp bách hàng đầu trong phát triển kinh tế – xã hội ở Đồng bằng sông Hồng hiện nay là gì?',
          'Chuyển dịch cơ cấu kinh tế mạnh theo hướng hiện đại, giải quyết sức ép mật độ dân số rất cao, việc làm và bảo vệ môi trường đô thị – công nghiệp',
          ['Thiếu hụt trầm trọng lực lượng lao động trong độ tuổi', 'Không có mạng lưới giao thông đường bộ', 'Tình trạng hoang mạc hóa cát trắng diện rộng'],
          'Đồng bằng sông Hồng có mật độ dân số cao nhất cả nước và lực lượng lao động trình độ cao nhưng quỹ đất nông nghiệp bình quân đầu người thấp.',
          'Đồng bằng sông Hồng',
          'application'
        ),
        q(
          'Giải pháp quan trọng nhất để nâng cao giá trị kinh tế ngành thủy sản ở vùng Duyên hải Nam Trung Bộ và Đồng bằng sông Cửu Long là:',
          'Đẩy mạnh đánh bắt xa bờ gắn với bảo vệ chủ quyền, đầu tư công nghiệp chế biến sâu, truy xuất nguồn gốc và nuôi trồng thích ứng biến đổi khí hậu',
          ['Chỉ tập trung đánh bắt ven bờ bằng lưới mắt nhỏ', 'Xuất khẩu hoàn toàn sản phẩm tươi sống chưa qua sơ chế', 'Phá bỏ toàn bộ rừng ngập mặn để đào ao nuôi tôm'],
          'Đáp ứng tiêu chuẩn quốc tế (chống khai thác IUU, chế biến sâu) giúp thủy sản Việt Nam thâm nhập vững chắc các thị trường khó tính.',
          'Kinh tế biển & Thủy sản',
          'application'
        ),
        q(
          'Trong phát triển giao thông vận tải của Bắc Trung Bộ, việc xây dựng hệ thống đường ngang (Quốc lộ 7, 8, 9...) và các cảng nước sâu nhằm mục đích:',
          'Tăng cường kết nối theo chiều Đông – Tây giữa vùng biển với khu vực miền núi phía tây và các nước Lào, Thái Lan (hành lang kinh tế Đông – Tây)',
          ['Thay thế hoàn toàn đường sắt Thống Nhất Bắc – Nam', 'Giảm hoạt động xuất nhập khẩu qua cảng biển', 'Tách biệt Bắc Trung Bộ khỏi vùng kinh tế trọng điểm'],
          'Vị trí cầu nối Bắc – Nam và cửa ngõ ra biển cho Lào, Đông Bắc Thái Lan là lợi thế địa kinh tế của Bắc Trung Bộ.',
          'Vùng Bắc Trung Bộ',
          'application'
        ),
        q(
          'Xu hướng chuyển dịch cơ cấu ngành công nghiệp nước ta theo hướng bền vững thể hiện ở điểm nào?',
          'Tăng tỉ trọng các ngành công nghiệp chế biến, chế tạo có hàm lượng công nghệ cao, thân thiện môi trường và giảm dần tỉ trọng công nghiệp khai thác thô',
          ['Tăng tối đa tỉ trọng khai thác than và khoáng sản thô xuất khẩu', 'Chỉ tập trung phát triển các ngành tiêu hao nhiều năng lượng hóa thạch', 'Thu hẹp các khu công nghiệp công nghệ cao'],
          'Công nghiệp chế biến, chế tạo (điện tử, bán dẫn, cơ khí, thực phẩm) đang trở thành động lực chính của tăng trưởng công nghiệp.',
          'Chuyển dịch cơ cấu công nghiệp',
          'application'
        ),
        q(
          'Loại hình du lịch nào phát triển đặc biệt thuận lợi nhờ sự kết hợp giữa tài nguyên tự nhiên đa dạng (hang động, vịnh biển) và bề dày di sản văn hóa ở Việt Nam?',
          'Du lịch sinh thái gắn với du lịch văn hóa – di sản (như Vịnh Hạ Long, Phong Nha – Kẻ Bàng, Quần thể di tích Cố đô Huế, Hội An)',
          ['Du lịch thám hiểm băng hà vùng cực', 'Du lịch trượt tuyết quanh năm trên sa mạc', 'Du lịch tham quan các giếng dầu giữa đại dương'],
          'Tài nguyên du lịch tự nhiên và nhân văn phong phú giúp du lịch trở thành ngành kinh tế mũi nhọn.',
          'Địa lí du lịch Việt Nam',
          'application'
        ),
        q(
          'Biểu hiện rõ nhất của quá trình đô thị hóa gắn với công nghiệp hóa ở Việt Nam trong những năm gần đây là:',
          'Tỉ lệ dân thành thị tăng liên tục, hình thành các vùng đô thị lớn quanh Hà Nội, TP. Hồ Chí Minh và mở rộng mạng lưới đô thị vệ tinh',
          ['Dân cư tập trung 100% về các xã vùng cao biên giới', 'Số lượng thành phố trực thuộc trung ương giảm về 0', 'Tỉ trọng dịch vụ trong đô thị giảm xuống dưới 5%'],
          'Đô thị hóa gắn với các khu công nghiệp, khu công nghệ cao thúc đẩy tăng trưởng kinh tế vùng.',
          'Đô thị hóa Việt Nam',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Trước tình trạng xâm nhập mặn ngày càng sâu và sụt lún đất ở Đồng bằng sông Cửu Long, chiến lược thích ứng căn cơ và bền vững nhất theo Nghị quyết 120/NQ-CP là:',
          'Chuyển tư duy từ "chống lũ, ngăn mặn bằng mọi giá" sang "thuận thiên" – sống chung chủ động, coi nước mặn, nước lợ và nước ngọt đều là tài nguyên để bố trí sinh kế phù hợp',
          ['Đắp đê bê tông cao bao kín toàn bộ vùng đồng bằng như vùng đồng bằng Bắc Bộ', 'Bơm cạn toàn bộ hệ thống sông ngòi kênh rạch', 'Chuyển toàn bộ dân cư rời khỏi Đồng bằng sông Cửu Long'],
          'Tư duy "thuận thiên" giúp tôn trọng quy luật tự nhiên, tối ưu hóa mô hình lúa – tôm, cây ăn trái đặc sản theo vùng sinh thái.',
          'Thích ứng biến đổi khí hậu ĐBSCL',
          'advancedApplication'
        ),
        q(
          'Để vùng Đông Nam Bộ tiếp tục giữ vai trò đầu tàu tăng trưởng trong bối cảnh quỹ đất công nghiệp truyền thống thu hẹp và ùn tắc giao thông gia tăng, giải pháp mang tính đột phá là:',
          'Phát triển hạ tầng giao thông kết nối liên vùng (vành đai, cao tốc, cảng trung chuyển, sân bay Long Thành), chuyển đổi khu công nghiệp sang công nghệ cao – sinh thái và kinh tế số',
          ['Mở rộng ồ ạt các ngành thâm dụng lao động giản đơn ngay tại nội đô TP.HCM', 'Hạn chế tối đa đầu tư hạ tầng cảng biển và sân bay', 'Tách rời liên kết kinh tế với Đồng bằng sông Cửu Long và Tây Nguyên'],
          'Liên kết vùng và nâng cấp chuỗi giá trị công nghệ cao giúp Đông Nam Bộ vượt qua bẫy thu nhập trung bình.',
          'Phát triển vùng Đông Nam Bộ',
          'advancedApplication'
        ),
        q(
          'Tại sao việc phát triển kinh tế biển đảo của nước ta luôn phải gắn chặt giữa mục tiêu kinh tế với nhiệm vụ bảo vệ môi trường sinh thái và quốc phòng – an ninh?',
          'Vì vùng biển đảo vừa giàu tài nguyên nhưng hệ sinh thái rất nhạy cảm, vừa là không gian chiến lược bảo vệ chủ quyền toàn vẹn lãnh thổ trên Biển Đông',
          ['Vì hoạt động đánh bắt cá hoàn toàn không liên quan đến chủ quyền', 'Vì tài nguyên biển là vô tận không bao giờ cạn kiệt', 'Vì kinh tế biển chỉ đóng góp dưới 1% GDP cả nước'],
          'Phát triển kinh tế biển xanh kết hợp thế trận quốc phòng toàn dân trên biển tạo sức mạnh tổng hợp cho quốc gia biển.',
          'Chiến lược biển Việt Nam',
          'advancedApplication'
        ),
        q(
          'So sánh thế mạnh phát triển cây công nghiệp lâu năm giữa Trung du và miền núi Bắc Bộ với Tây Nguyên, sự khác biệt về cơ cấu sản phẩm (chè so với cà phê) chủ yếu bắt nguồn từ:',
          'Trung du và miền núi Bắc Bộ có mùa đông lạnh nên phát triển cây cận nhiệt (chè, hồi, quế), còn Tây Nguyên có khí hậu cận xích đạo cao nguyên và đất badan rộng lớn nên mạnh về cây nhiệt đới (cà phê, cao su, hồ tiêu)',
          ['Do Tây Nguyên không có mưa còn miền Bắc mưa quanh năm', 'Do miền Bắc chỉ có đất cát pha còn Tây Nguyên chỉ có đất phù sa sông', 'Do ở miền Bắc người dân không uống cà phê'],
          'Sự phân hóa khí hậu Bắc – Nam và thổ nhưỡng quyết định tính chuyên môn hóa cây trồng đặc thù của mỗi vùng.',
          'So sánh các vùng nông nghiệp',
          'advancedApplication'
        ),
        q(
          'Ý nghĩa tổng hợp của hệ thống cảng nước sâu và các khu kinh tế ven biển miền Trung (từ Thanh Hóa đến Bình Thuận) đối với cấu trúc lãnh thổ Việt Nam là:',
          'Phát huy lợi thế mặt tiền Biển Đông, thu hút đầu tư công nghiệp – logistics, tạo cực tăng trưởng mới và kết nối hành lang kinh tế Đông – Tây',
          ['Làm giảm vai trò của giao thông đường bộ Bắc – Nam', 'Biến toàn bộ dải đồng bằng miền Trung thành đất trồng lúa độc canh', 'Cô lập miền Trung khỏi mạng lưới thương mại quốc tế'],
          'Kinh tế biển miền Trung đóng vai trò hạt nhân chuyển dịch cơ cấu của dải đất hẹp ngang giàu tiềm năng cảng biển.',
          'Kinh tế Duyên hải miền Trung',
          'advancedApplication'
        ),
        q(
          'Trong lộ trình chuyển dịch năng lượng hướng tới mục tiêu phát thải ròng bằng "0" (Net Zero) vào năm 2050, Việt Nam có lợi thế tự nhiên nào để phát triển năng lượng tái tạo?',
          'Tiềm năng rất lớn về điện gió ngoài khơi nhờ bờ biển dài gió mạnh ổn định, điện mặt trời dồi dào ở Nam Trung Bộ – Nam Bộ và thủy điện ở miền núi',
          ['Sở hữu trữ lượng dầu mỏ lớn nhất Bắc Cực', 'Có hệ thống núi lửa đang phun trào cung cấp địa nhiệt toàn quốc', 'Nhiệt độ quanh năm dưới $0^\\circ\\text{C}$ giúp làm mát pin miễn phí'],
          'Phát triển điện gió, điện mặt trời gắn với nâng cấp lưới điện thông minh là trụ cột chuyển dịch năng lượng xanh của Việt Nam.',
          'Năng lượng xanh & Net Zero',
          'advancedApplication'
        ),
      ],
    },
  },
  GDCD: {
    'Lớp 10': {
      comprehension: [
        q(
          'Trong nền kinh tế, hoạt động sản xuất giữ vai trò nào sau đây?',
          'Là hoạt động cơ bản nhất, quyết định các hoạt động phân phối, trao đổi và tiêu dùng',
          ['Là hoạt động phụ chỉ diễn ra khi tiêu dùng dư thừa', 'Chỉ có vai trò lưu thông tiền tệ', 'Không tạo ra sản phẩm vật chất hay dịch vụ'],
          'Không có sản xuất thì không có sản phẩm để phân phối, trao đổi và tiêu dùng; sản xuất là nền tảng của đời sống xã hội.',
          'Các hoạt động kinh tế',
          'comprehension'
        ),
        q(
          'Ngân sách nhà nước là toàn bộ các khoản thu, chi của Nhà nước được dự toán và thực hiện trong một khoảng thời gian nhất định do cơ quan nào quyết định?',
          'Quốc hội (cơ quan quyền lực nhà nước cao nhất)',
          ['Các doanh nghiệp tư nhân', 'Hiệp hội người tiêu dùng', 'Các ngân hàng thương mại cổ phần'],
          'Theo Hiến pháp và Luật Ngân sách nhà nước, Quốc hội quyết định dự toán và phân bổ ngân sách trung ương.',
          'Ngân sách nhà nước và thuế',
          'comprehension'
        ),
        q(
          'Thuế là khoản nộp ngân sách nhà nước có tính chất nào?',
          'Bắt buộc đối với các tổ chức, cá nhân theo quy định của pháp luật',
          ['Tự nguyện đóng góp tùy tâm không có quy định', 'Chỉ áp dụng cho người nước ngoài du lịch', 'Khoản vay có hoàn trả trực tiếp kèm lãi suất'],
          'Thuế là nguồn thu chủ yếu của ngân sách nhà nước, mang tính bắt buộc và không hoàn trả trực tiếp.',
          'Thuế',
          'comprehension'
        ),
        q(
          'Hiến pháp nước Cộng hòa xã hội chủ nghĩa Việt Nam có vị trí pháp lí như thế nào trong hệ thống pháp luật?',
          'Là luật cơ bản, có hiệu lực pháp lí cao nhất; mọi văn bản pháp luật khác phải phù hợp với Hiến pháp',
          ['Có hiệu lực ngang bằng với nội quy của một công ty', 'Chỉ có hiệu lực trong lĩnh vực thương mại quốc tế', 'Là văn bản hướng dẫn tạm thời dưới nghị định'],
          'Hiến pháp là đạo luật gốc quy định chế độ chính trị, quyền con người và tổ chức bộ máy nhà nước.',
          'Hiến pháp Việt Nam',
          'comprehension'
        ),
        q(
          'Pháp luật mang đặc trưng "tính quy phạm phổ biến" có nghĩa là:',
          'Là những quy tắc xử sự chung, áp dụng lặp đi lặp lại đối với tất cả mọi cá nhân, tổ chức trong phạm vi cả nước',
          ['Chỉ áp dụng cho một nhóm người có chức vụ', 'Mỗi địa phương tự đặt ra một luật hình sự riêng biệt', 'Chỉ áp dụng một lần duy nhất rồi bãi bỏ'],
          'Tính quy phạm phổ biến giúp pháp luật trở thành thước đo chuẩn mực hành vi chung cho toàn xã hội.',
          'Đặc trưng của pháp luật',
          'comprehension'
        ),
        q(
          'Trong thị trường tín dụng, lãi suất là:',
          'Tỉ lệ phần trăm giữa số tiền lãi phải trả (hoặc nhận được) trên tổng số tiền vay (hoặc gửi) trong một khoảng thời gian nhất định',
          ['Khoản tiền phạt do đi làm muộn', 'Thuế giá trị gia tăng khi mua hàng siêu thị', 'Chi phí vận chuyển hàng hóa đường bộ'],
          'Lãi suất phản ánh giá cả của quyền sử dụng vốn vay trong giao dịch tín dụng.',
          'Tín dụng và lãi suất',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Khi thu nhập của người tiêu dùng tăng lên, thông thường cầu (nhu cầu có khả năng thanh toán) đối với các hàng hóa chất lượng cao sẽ:',
          'Tăng lên',
          ['Giảm về $0$', 'Không bao giờ bị ảnh hưởng bởi thu nhập', 'Biến mất khỏi thị trường'],
          'Thu nhập tăng làm tăng sức mua của người tiêu dùng đối với các hàng hóa thông thường và cao cấp.',
          'Cung - Cầu và Thị trường',
          'application'
        ),
        q(
          'Hành vi nào sau đây thể hiện trách nhiệm của công dân trong việc thực hiện nghĩa vụ nộp thuế?',
          'Kê khai trung thực doanh thu, thu nhập và nộp đủ thuế đúng thời hạn quy định',
          ['Lập hai hệ thống sổ sách kế toán để trốn thuế', 'Không xuất hóa đơn bán hàng nhằm giảm số thuế phải nộp', 'Che giấu nguồn thu nhập kinh doanh trực tuyến'],
          'Nộp thuế đầy đủ góp phần xây dựng hạ tầng, giáo dục, y tế và an sinh xã hội.',
          'Nghĩa vụ nộp thuế',
          'application'
        ),
        q(
          'Bạn A vay $10$ triệu đồng từ ngân hàng để mở tiệm sửa chữa nhỏ với cam kết trả cả gốc và lãi sau $1$ năm. Giao dịch này thể hiện đặc điểm nào của tín dụng?',
          'Dựa trên sự tin tưởng, có tính tạm thời và có hoàn trả cả gốc lẫn lãi',
          ['Cho tặng không hoàn lại', 'Trao đổi hàng lấy hàng không dùng tiền', 'Trốn tránh nghĩa vụ tài chính'],
          'Tín dụng là quan hệ vay mượn dựa trên uy tín với nguyên tắc hoàn trả đúng hạn kèm chi phí sử dụng vốn.',
          'Tín dụng ngân hàng',
          'application'
        ),
        q(
          'Theo Hiến pháp 2013, quyền nào sau đây thuộc nhóm quyền con người, quyền và nghĩa vụ cơ bản của công dân về chính trị?',
          'Quyền bầu cử khi đủ 18 tuổi và quyền ứng cử khi đủ 21 tuổi vào Quốc hội, Hội đồng nhân dân',
          ['Quyền tự ý thay đổi biển số xe giao thông', 'Quyền không tuân thủ quy định phòng cháy chữa cháy', 'Quyền tự ý phát hành tiền giấy cá nhân'],
          'Quyền bầu cử, ứng cử thể hiện quyền làm chủ của nhân dân trong xây dựng bộ máy nhà nước.',
          'Quyền công dân theo Hiến pháp',
          'application'
        ),
        q(
          'Vì sao khi lập kế hoạch tài chính cá nhân, học sinh cần phân biệt rõ giữa "nhu cầu thiết yếu" và "mong muốn"?',
          'Để ưu tiên chi tiêu cho những khoản quan trọng phục vụ học tập, sức khỏe và tránh lãng phí vào mua sắm cảm tính',
          ['Để tiêu hết toàn bộ tiền tiết kiệm ngay trong ngày đầu', 'Để vay nợ tiêu dùng càng nhiều càng tốt', 'Vì nhu cầu thiết yếu không cần dùng tiền'],
          'Phân loại chi tiêu giúp cân đối thu – chi lành mạnh và xây dựng thói quen tích lũy dự phòng.',
          'Quản lí tài chính cá nhân',
          'application'
        ),
        q(
          'Hành vi nào sau đây là biểu hiện của "tôn trọng và bảo vệ Hiến pháp" trong đời sống hàng ngày?',
          'Chấp hành nghiêm chỉnh luật giao thông, bảo vệ môi trường và lên án các hành vi xâm phạm quyền lợi hợp pháp của người khác',
          ['Tung tin giả xúc phạm danh dự người khác trên mạng xã hội', 'Xả rác bừa bãi nơi công cộng khi không có ai nhìn thấy', 'Bỏ qua các quy định về bản quyền tác giả'],
          'Tuân thủ pháp luật trong từng hành động nhỏ là cách thiết thực nhất thực hiện Hiến pháp.',
          'Thực hiện Hiến pháp',
          'application'
        ),
        q(
          'Trong sản xuất kinh doanh, việc nhiều doanh nghiệp cạnh tranh lành mạnh với nhau (cải tiến mẫu mã, hạ giá thành nhờ công nghệ mới) mang lại lợi ích gì cho người tiêu dùng?',
          'Được tiếp cận hàng hóa, dịch vụ chất lượng cao hơn với mức giá hợp lí và nhiều sự lựa chọn hơn',
          ['Bị ép mua hàng giả với giá cắt cổ', 'Thị trường bị thu hẹp chỉ còn một sản phẩm duy nhất', 'Chất lượng sản phẩm ngày càng giảm sút'],
          'Cạnh tranh lành mạnh là động lực thúc đẩy đổi mới sáng tạo và bảo vệ quyền lợi người tiêu dùng.',
          'Cơ chế thị trường',
          'application'
        ),
        q(
          'Cơ quan nào trong bộ máy Nhà nước CHXHCN Việt Nam giữ vai trò là cơ quan hành chính nhà nước cao nhất, cơ quan chấp hành của Quốc hội?',
          'Chính phủ',
          ['Tòa án nhân dân tối cao', 'Viện kiểm sát nhân dân tối cao', 'Mặt trận Tổ quốc Việt Nam'],
          'Chính phủ thống nhất quản lí việc thực hiện các nhiệm vụ chính trị, kinh tế, văn hóa, xã hội trên phạm vi cả nước.',
          'Bộ máy nhà nước',
          'application'
        ),
        q(
          'Hình thức thực hiện pháp luật nào diễn ra khi công dân chủ động không làm những điều pháp luật cấm (ví dụ: không vượt đèn đỏ, không buôn bán hàng cấm)?',
          'Tuân thủ pháp luật',
          ['Thi hành pháp luật', 'Áp dụng pháp luật', 'Ban hành pháp luật'],
          'Bốn hình thức thực hiện pháp luật gồm: sử dụng pháp luật, thi hành pháp luật, tuân thủ pháp luật và áp dụng pháp luật.',
          'Thực hiện pháp luật',
          'application'
        ),
        q(
          'Khi phát hiện một cửa hàng bán thực phẩm hết hạn sử dụng và thay đổi nhãn mác, người tiêu dùng nên làm gì để bảo vệ quyền lợi hợp pháp?',
          'Lưu giữ bằng chứng (hóa đơn, ảnh chụp sản phẩm) và phản ánh, khiếu nại tới cơ quan quản lí thị trường hoặc Hội Bảo vệ người tiêu dùng',
          ['Im lặng bỏ qua để tránh phiền phức', 'Tự ý đập phá tài sản của cửa hàng đó', 'Mua thêm để bán lại cho người khác'],
          'Hành động đúng pháp luật vừa bảo vệ bản thân vừa góp phần làm lành mạnh thị trường.',
          'Đạo đức và pháp luật kinh doanh',
          'application'
        ),
        q(
          'Đâu là sự khác biệt cơ bản giữa "đạo đức" và "pháp luật"?',
          'Pháp luật mang tính bắt buộc chung và được bảo đảm thực hiện bằng quyền lực cưỡng chế của Nhà nước, còn đạo đức dựa trên lương tâm và dư luận xã hội',
          ['Đạo đức có hình phạt tù giam còn pháp luật không có', 'Pháp luật chỉ tồn tại bằng truyền miệng', 'Đạo đức luôn trái ngược với pháp luật'],
          'Pháp luật và đạo đức bổ trợ lẫn nhau nhưng khác nhau về tính cưỡng chế và hình thức thể hiện.',
          'Pháp luật và Đạo đức',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Tại sao lạm phát phi mã hoặc siêu lạm phát kéo dài lại gây tổn hại nghiêm trọng cho cả người lao động lẫn doanh nghiệp?',
          'Đồng tiền mất giá nhanh làm suy giảm sức mua thực tế của tiền lương, bóp méo tín hiệu giá cả và làm doanh nghiệp ngại đầu tư sản xuất dài hạn',
          ['Vì làm giá hàng hóa giảm xuống mức miễn phí', 'Vì khiến mọi người không cần sử dụng ngân hàng nữa', 'Vì làm tăng giá trị thực tế của tiền mặt tiết kiệm'],
          'Kiểm soát lạm phát ở mức hợp lí giúp ổn định kinh tế vĩ mô và bảo vệ đời sống nhân dân.',
          'Lạm phát và ổn định vĩ mô',
          'advancedApplication'
        ),
        q(
          'Trong trường hợp người vay rơi vào "tín dụng đen" (vay lãi suất cắt cổ ngoài hệ thống pháp luật), rủi ro lớn nhất về tài chính và pháp lí là gì?',
          'Nợ gốc và lãi kép tăng theo cấp số nhân mất khả năng chi trả, dễ bị đe dọa, cưỡng ép vi phạm pháp luật và mất an toàn bản thân, gia đình',
          ['Được ngân hàng nhà nước hỗ trợ xóa nợ tự động', 'Lãi suất luôn thấp hơn lãi suất ngân hàng chính thống', 'Được hưởng ưu đãi thuế thu nhập cá nhân'],
          'Hiểu biết tài chính giúp tránh bẫy tín dụng đen và lựa chọn kênh tín dụng chính thức, an toàn.',
          'An toàn tài chính cá nhân',
          'advancedApplication'
        ),
        q(
          'Mối quan hệ giữa "quyền tự do kinh doanh" và "nghĩa vụ tuân thủ pháp luật" được thể hiện đúng đắn nhất qua nguyên tắc nào?',
          'Công dân được tự do kinh doanh trong những ngành nghề mà pháp luật không cấm, nhưng phải đăng kí hợp pháp, nộp thuế đầy đủ và bảo vệ môi trường, người tiêu dùng',
          ['Tự do kinh doanh nghĩa là làm bất cứ gì thu được lợi nhuận cao nhất bất chấp pháp luật', 'Chỉ doanh nghiệp nhà nước mới có quyền kinh doanh', 'Doanh nghiệp tư nhân được miễn tuân thủ luật lao động'],
          'Tự do luôn đi đôi với trách nhiệm xã hội và khuôn khổ pháp luật.',
          'Pháp luật về kinh doanh',
          'advancedApplication'
        ),
        q(
          'Tại sao trong một Nhà nước pháp quyền xã hội chủ nghĩa, quyền lực nhà nước phải thống nhất nhưng có sự phân công, phối hợp và kiểm soát giữa lập pháp, hành pháp và tư pháp?',
          'Nhằm bảo đảm bộ máy hoạt động hiệu lực, hiệu quả, đồng thời ngăn ngừa tình trạng lạm quyền, tham nhũng và bảo vệ quyền con người',
          ['Để các cơ quan hoạt động tách rời, không cần phối hợp với nhau', 'Để một cá nhân nắm giữ toàn bộ quyền quyết định không bị giám sát', 'Nhằm giảm số lượng đại biểu Quốc hội về $0$'],
          'Cơ chế kiểm soát quyền lực nhà nước là nguyên tắc cốt lõi của Nhà nước pháp quyền hiện đại.',
          'Nhà nước pháp quyền',
          'advancedApplication'
        ),
        q(
          'Khi chính phủ tăng chi đầu tư công từ ngân sách nhà nước vào hạ tầng giao thông, trường học và chuyển đổi số một cách minh bạch, hiệu quả sẽ tạo tác động lan tỏa nào?',
          'Thúc đẩy tổng cầu, tạo việc làm, giảm chi phí logistics cho doanh nghiệp và nâng cao năng suất dài hạn của toàn nền kinh tế',
          ['Làm cạn kiệt hoàn toàn nguồn thu thuế tương lai', 'Khiến các doanh nghiệp tư nhân ngừng hoạt động', 'Làm tăng tỉ lệ mù chữ ở vùng nông thôn'],
          'Đầu tư công đúng hướng là "vốn mồi" dẫn dắt tăng trưởng kinh tế bền vững.',
          'Chính sách tài khóa',
          'advancedApplication'
        ),
        q(
          'Việc một số người trẻ sử dụng thẻ tín dụng hoặc dịch vụ "mua trước trả sau" vượt quá khả năng thu nhập hàng tháng dẫn đến hậu quả gì?',
          'Phát sinh nợ quá hạn, bị tính lãi phạt cao, giảm điểm tín dụng xấu (CIC) ảnh hưởng tới cơ hội vay vốn làm ăn hay mua nhà sau này',
          ['Tự động nâng cao uy tín tài chính cá nhân', 'Được miễn hoàn toàn nghĩa vụ thanh toán sau 3 tháng', 'Giúp tăng thu nhập thụ động ngay lập tức'],
          'Quản lí nợ thông minh đòi hỏi chi tiêu trong giới hạn thu nhập và thanh toán đúng hạn.',
          'Tín dụng tiêu dùng thông minh',
          'advancedApplication'
        ),
      ],
    },
    'Lớp 11': {
      comprehension: [
        q(
          'Cạnh tranh trong nền kinh tế thị trường là sự ganh đua giữa các chủ thể kinh tế nhằm mục đích:',
          'Giành giật các điều kiện thuận lợi trong sản xuất và tiêu thụ hàng hóa để thu được lợi nhuận cao nhất',
          ['Phá hủy hoàn toàn cơ sở hạ tầng công cộng', 'Giảm năng suất lao động xã hội xuống mức thấp nhất', 'Ngăn cản sự xuất hiện của công nghệ mới'],
          'Cạnh tranh là quy luật khách quan và động lực phát triển của kinh tế hàng hóa.',
          'Cạnh tranh trong kinh tế',
          'comprehension'
        ),
        q(
          'Thất nghiệp chu kì thường gia tăng mạnh khi nền kinh tế rơi vào trạng thái nào?',
          'Suy thoái hoặc khủng hoảng kinh tế làm tổng cầu sụt giảm, doanh nghiệp phải thu hẹp sản xuất',
          ['Tăng trưởng nóng vượt mức tiềm năng', 'Thời điểm thu hoạch mùa vụ nông nghiệp', 'Khi công nghệ thông tin phát triển vượt bậc'],
          'Thất nghiệp chu kì gắn liền với sự biến động lên xuống của chu kì kinh doanh.',
          'Lạm phát và Thất nghiệp',
          'comprehension'
        ),
        q(
          'Một ý tưởng kinh doanh khả thi cần đáp ứng tiêu chí cơ bản nào?',
          'Có tính mới/sáng tạo, đáp ứng đúng nhu cầu thị trường, có tính khả thi về nguồn lực và mang lại hiệu quả kinh tế – xã hội',
          ['Chỉ cần bắt chước y hệt đối thủ dù thị trường đã bão hòa', 'Không cần tính toán chi phí đầu vào và khách hàng mục tiêu', 'Phải sử dụng vốn vay tín dụng đen'],
          'Ý tưởng kinh doanh tốt kết hợp giữa cơ hội thị trường và năng lực thực thi.',
          'Ý tưởng kinh doanh',
          'comprehension'
        ),
        q(
          'Đạo đức kinh doanh là tập hợp các nguyên tắc, chuẩn mực đạo đức cơ bản được biểu hiện cụ thể trong:',
          'Các lĩnh vực kinh doanh, có tác dụng điều chỉnh, đánh giá và hướng dẫn hành vi của các chủ thể kinh doanh',
          ['Các hoạt động thể thao nghiệp dư', 'Cách bày trí nội thất nhà riêng', 'Quy tắc viết thơ Đường luật'],
          'Đạo đức kinh doanh hướng doanh nghiệp tới trung thực, trách nhiệm với khách hàng, người lao động và cộng đồng.',
          'Đạo đức kinh doanh',
          'comprehension'
        ),
        q(
          'Quyền bình đẳng của công dân trước pháp luật có nghĩa là:',
          'Mọi công dân không phân biệt dân tộc, giới tính, tôn giáo, địa vị đều bình đẳng về quyền và nghĩa vụ, cùng chịu trách nhiệm pháp lí như nhau nếu vi phạm',
          ['Mọi công dân đều phải làm cùng một nghề nghiệp và hưởng mức lương giống hệt nhau', 'Người có chức vụ cao được miễn trách nhiệm hình sự', 'Chỉ công dân thành thị mới có quyền bình đẳng'],
          'Bình đẳng trước pháp luật là nguyên tắc hiến định đảm bảo công bằng xã hội.',
          'Quyền bình đẳng của công dân',
          'comprehension'
        ),
        q(
          'Quyền bất khả xâm phạm về thân thể của công dân quy định điều gì?',
          'Không ai bị bắt nếu không có quyết định của Tòa án, quyết định hoặc phê chuẩn của Viện kiểm sát (trừ trường hợp phạm tội quả tang)',
          ['Mọi cá nhân đều có quyền tự ý bắt giữ người mình nghi ngờ', 'Cơ quan chức năng không cần chứng cứ vẫn có thể giam giữ tùy ý', 'Chỉ áp dụng cho người dưới 18 tuổi'],
          'Quyền này bảo vệ tự do cá nhân, chống lại sự bắt giữ, giam cầm trái pháp luật.',
          'Các quyền tự do cơ bản',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Hành vi doanh nghiệp xả nước thải chưa qua xử lí ra sông ngòi để giảm chi phí sản xuất là biểu hiện của:',
          'Cạnh tranh không lành mạnh và vi phạm nghiêm trọng đạo đức kinh doanh cũng như pháp luật bảo vệ môi trường',
          ['Chiến lược tiết kiệm chi phí hợp pháp đáng khuyến khích', 'Trách nhiệm xã hội tự nguyện của doanh nghiệp', 'Sự đổi mới công nghệ xanh'],
          'Trốn tránh chi phí xử lí chất thải gây hại cộng đồng sẽ bị xử phạt nghiêm khắc và mất uy tín thương hiệu.',
          'Đạo đức kinh doanh',
          'application'
        ),
        q(
          'Để chuyển đổi từ "thất nghiệp cơ cấu" (do kĩ năng lao động cũ không còn phù hợp công nghệ mới) sang có việc làm, người lao động cần thực hiện giải pháp nào?',
          'Chủ động học tập, đào tạo lại nghề nghiệp và nâng cao kĩ năng số đáp ứng yêu cầu thị trường lao động mới',
          ['Chờ đợi nền kinh tế quay lại sử dụng máy móc thủ công cũ', 'Từ chối tiếp xúc với mọi thiết bị công nghệ', 'Nghỉ hưu sớm dù mới 25 tuổi'],
          'Học tập suốt đời và nâng cấp kĩ năng là chìa khóa thích ứng với sự thay đổi cơ cấu ngành nghề.',
          'Thị trường lao động',
          'application'
        ),
        q(
          'Trong chiến lược kinh doanh, việc phân tích mô hình SWOT giúp doanh nghiệp xác định điều gì?',
          'Điểm mạnh (Strengths), Điểm yếu (Weaknesses) bên trong và Cơ hội (Opportunities), Thách thức (Threats) từ bên ngoài',
          ['Chỉ tính toán tổng số thuế thu nhập cá nhân', 'Xác định danh sách nhân viên nghỉ phép', 'Đo lường tốc độ đường truyền mạng'],
          'SWOT là công cụ hoạch định chiến lược giúp tận dụng lợi thế và phòng ngừa rủi ro.',
          'Lập kế hoạch kinh doanh',
          'application'
        ),
        q(
          'Hành vi tự ý bóc mở, đọc trộm tin nhắn, thư từ hoặc thu thập trái phép dữ liệu cá nhân của người khác là xâm phạm quyền nào?',
          'Quyền được bảo đảm an toàn và bí mật thư tín, điện thoại, điện tín và thông tin cá nhân',
          ['Quyền tự do cư trú', 'Quyền sở hữu trí tuệ về bằng sáng chế', 'Quyền bầu cử đại biểu Quốc hội'],
          'Pháp luật nghiêm cấm mọi hành vi xâm phạm đời tư và bí mật thông tin cá nhân của công dân.',
          'Quyền tự do cơ bản',
          'application'
        ),
        q(
          'Theo Luật Bình đẳng giới, việc tạo điều kiện cho cả lao động nam và lao động nữ được tiếp cận cơ hội đào tạo, thăng tiến như nhau trong cơ quan thể hiện bình đẳng trong lĩnh vực nào?',
          'Lĩnh vực lao động',
          ['Lĩnh vực quốc phòng', 'Lĩnh vực ngoại giao biên giới', 'Lĩnh vực hàng hải quốc tế'],
          'Bình đẳng giới trong lao động bảo đảm cơ hội việc làm, tiền công và thăng tiến công bằng.',
          'Bình đẳng giới',
          'application'
        ),
        q(
          'Khi hai bạn học sinh có mâu thuẫn trên mạng xã hội, bạn B đã cắt ghép hình ảnh bôi nhọ danh dự bạn C rồi đăng công khai. Bạn B đã vi phạm quyền nào của công dân?',
          'Quyền được pháp luật bảo hộ về danh dự, nhân phẩm',
          ['Quyền tự do tín ngưỡng, tôn giáo', 'Quyền bất khả xâm phạm về chỗ ở', 'Quyền khiếu nại, tố cáo'],
          'Mọi hành vi vu khống, làm nhục người khác (kể cả trên không gian mạng) đều vi phạm pháp luật.',
          'Bảo hộ tính mạng, danh dự',
          'application'
        ),
        q(
          'Chính sách ưu tiên cộng điểm tuyển sinh hoặc hỗ trợ phát triển kinh tế – xã hội cho vùng đồng bào dân tộc thiểu số đặc biệt khó khăn thể hiện nguyên tắc nào?',
          'Bảo đảm quyền bình đẳng giữa các dân tộc (tạo điều kiện thực chất để thu hẹp khoảng cách phát triển)',
          ['Sự phân biệt đối xử bất công giữa các vùng miền', 'Hạn chế quyền học tập của học sinh vùng khó khăn', 'Xóa bỏ bản sắc văn hóa dân tộc thiểu số'],
          'Nhà nước thực hiện chính sách đoàn kết, tương trợ giữa các dân tộc để cùng phát triển bền vững.',
          'Bình đẳng giữa các dân tộc',
          'application'
        ),
        q(
          'Theo quy định pháp luật, công dân thực hiện quyền "tố cáo" khi nào?',
          'Khi phát hiện hành vi vi phạm pháp luật của bất kì cá nhân, cơ quan, tổ chức nào gây thiệt hại đến lợi ích Nhà nước hoặc quyền lợi hợp pháp của công dân',
          ['Chỉ khi chính quyền lợi cá nhân trực tiếp bị quyết định hành chính xâm phạm (đó là khiếu nại)', 'Khi muốn xin cấp giấy phép lái xe', 'Khi muốn thay đổi nơi đăng kí hộ khẩu'],
          'Phân biệt: Khiếu nại do người có quyền lợi trực tiếp bị xâm phạm thực hiện đối với quyết định/hành vi hành chính; Tố cáo là báo cho cơ quan có thẩm quyền về hành vi vi phạm pháp luật.',
          'Khiếu nại và Tố cáo',
          'application'
        ),
        q(
          'Người bán hàng trực tuyến quảng cáo sai sự thật về công dụng của thực phẩm chức năng để bán với giá cao là vi phạm:',
          'Quyền lợi người tiêu dùng, đạo đức kinh doanh và pháp luật về quảng cáo thương mại',
          ['Quyền tự do ngôn luận chính đáng', 'Chính sách khuyến khích thương mại điện tử', 'Quy định về thời gian làm việc'],
          'Quảng cáo gian dối đánh lừa người tiêu dùng sẽ bị xử phạt hành chính hoặc truy cứu trách nhiệm hình sự nếu gây hậu quả nghiêm trọng.',
          'Văn hóa tiêu dùng & Kinh doanh',
          'application'
        ),
        q(
          'Quyền tự do tín ngưỡng, tôn giáo của công dân được hiểu đúng là:',
          'Công dân có quyền theo hoặc không theo một tôn giáo nào, bình đẳng trước pháp luật, nhưng không được lợi dụng tôn giáo để vi phạm pháp luật',
          ['Công dân bắt buộc phải theo ít nhất một tôn giáo', 'Các hoạt động mê tín dị đoan đều được pháp luật bảo vệ như tôn giáo', 'Người theo tôn giáo không cần tuân thủ luật nghĩa vụ quân sự'],
          'Pháp luật tôn trọng tự do tín ngưỡng chân chính và nghiêm cấm hành vi mê tín dị đoan, chia rẽ khối đại đoàn kết.',
          'Bình đẳng giữa các tôn giáo',
          'application'
        ),
        q(
          'Một dự án khởi nghiệp của sinh viên chú trọng sử dụng bao bì phân hủy sinh học từ bã mía thay cho hộp xốp nhựa. Hành động này thể hiện khía cạnh nào của văn hóa kinh doanh?',
          'Trách nhiệm xã hội và hướng tới phát triển bền vững, thân thiện với môi trường',
          ['Tăng tối đa lượng rác thải khó phân hủy', 'Cạnh tranh bằng cách giảm chất lượng vệ sinh', 'Chỉ quan tâm đến lợi nhuận ngắn hạn'],
          'Doanh nghiệp có trách nhiệm môi trường ngày càng nhận được sự ủng hộ lớn từ người tiêu dùng văn minh.',
          'Văn hóa tiêu dùng & Khởi nghiệp',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Mối quan hệ biện chứng giữa "lạm phát" và "thất nghiệp" trong ngắn hạn đặt ra bài toán điều hành nào cho Chính phủ?',
          'Phải phối hợp linh hoạt chính sách tiền tệ và tài khóa để vừa kiểm soát giá cả ổn định, vừa kích thích đầu tư tạo việc làm, tránh rơi vào tình trạng vừa suy thoái vừa lạm phát cao',
          ['Chỉ cần in thật nhiều tiền phát cho người dân là hết cả lạm phát lẫn thất nghiệp', 'Đóng cửa toàn bộ ngân hàng để tránh biến động giá', 'Cấm doanh nghiệp tuyển dụng lao động mới'],
          'Điều hành kinh tế vĩ mô đòi hỏi cân bằng tinh tế giữa mục tiêu tăng trưởng, việc làm và kiểm soát lạm phát.',
          'Chính sách kinh tế vĩ mô',
          'advancedApplication'
        ),
        q(
          'Tại sao xây dựng "đạo đức kinh doanh" và uy tín thương hiệu lại là tài sản sinh lời bền vững nhất của doanh nghiệp trong thời đại số?',
          'Vì thông tin lan truyền rất nhanh; niềm tin của khách hàng và đối tác tạo ra lợi thế cạnh tranh dài hạn mà không chiến dịch quảng cáo nào mua được nếu thiếu thực chất',
          ['Vì khách hàng hiện đại không quan tâm tới chất lượng sản phẩm', 'Vì doanh nghiệp có thể dễ dàng xóa bỏ mọi đánh giá xấu trên mạng', 'Vì luật pháp không điều chỉnh hoạt động thương mại điện tử'],
          'Một vụ bê bối gian dối có thể phá hủy thương hiệu xây dựng trong nhiều thập kỉ.',
          'Giá trị của đạo đức kinh doanh',
          'advancedApplication'
        ),
        q(
          'Khi thực hiện quyền tự do ngôn luận trên mạng xã hội, ranh giới pháp lí mà công dân tuyệt đối không được vượt qua là gì?',
          'Không được bịa đặt thông tin sai sự thật, xúc phạm danh dự nhân phẩm người khác, kích động bạo lực hoặc xâm phạm an ninh quốc gia, trật tự an toàn xã hội',
          ['Không được bày tỏ bất kì ý kiến đóng góp xây dựng nào cho địa phương', 'Không được chia sẻ thông tin khoa học công nghệ', 'Không được bình luận về các hoạt động thể thao'],
          'Tự do ngôn luận có trách nhiệm luôn đi liền với tôn trọng sự thật và quyền lợi hợp pháp của cộng đồng.',
          'Tự do ngôn luận có trách nhiệm',
          'advancedApplication'
        ),
        q(
          'Để hạn chế mặt trái của cạnh tranh (đầu cơ, buôn lậu, hàng giả, độc quyền thao túng giá), Nhà nước cần sử dụng công cụ quản lí nào?',
          'Hoàn thiện khung pháp luật cạnh tranh, tăng cường thanh tra kiểm soát thị trường, xử phạt nghiêm minh và bảo vệ quyền sở hữu trí tuệ',
          ['Bãi bỏ hoàn toàn cơ chế thị trường', 'Cho phép các doanh nghiệp lớn tự ý ấn định giá độc quyền', 'Không kiểm tra chất lượng hàng hóa lưu thông'],
          'Vai trò điều tiết của Nhà nước giúp thị trường vận hành minh bạch và công bằng.',
          'Quản lí nhà nước về cạnh tranh',
          'advancedApplication'
        ),
        q(
          'Phân tích ý nghĩa xã hội của quyền tham gia quản lí nhà nước và xã hội ở cơ sở ("Dân biết, dân bàn, dân làm, dân kiểm tra, dân giám sát, dân thụ hưởng"):',
          'Phát huy dân chủ trực tiếp, tăng cường tính minh bạch của chính quyền cơ sở và tạo sự đồng thuận cao trong thực hiện các công trình công cộng',
          ['Giảm trách nhiệm giải trình của cán bộ địa phương', 'Cho phép mỗi cá nhân tự ý phủ quyết luật pháp quốc gia', 'Loại bỏ hoàn toàn vai trò lãnh đạo quản lí của chính quyền'],
          'Dân chủ ở cơ sở là nền tảng củng cố niềm tin giữa nhân dân và bộ máy công quyền.',
          'Quyền tham gia quản lí nhà nước',
          'advancedApplication'
        ),
        q(
          'Một người trẻ khởi nghiệp muốn gọi vốn đầu tư thành công bên cạnh ý tưởng tốt cần chứng minh được yếu tố cốt lõi nào?',
          'Mô hình doanh thu khả thi, hiểu rõ phân khúc khách hàng mục tiêu, đội ngũ thực thi cam kết và kế hoạch quản trị rủi ro minh bạch',
          ['Chỉ cần một bài thuyết trình sử dụng nhiều từ ngữ hoa mĩ không có số liệu', 'Hứa hẹn lợi nhuận $1000\\%$ trong một tháng mà không cần sản phẩm', 'Từ chối lắng nghe phản hồi của thị trường'],
          'Nhà đầu tư đánh giá cao tính thực tế của dòng tiền, thị trường và năng lực thích ứng của người sáng lập.',
          'Khởi nghiệp thực chiến',
          'advancedApplication'
        ),
      ],
    },
    'Lớp 12': {
      comprehension: [
        q(
          'Tăng trưởng kinh tế là sự gia tăng về quy mô sản lượng của nền kinh tế trong một thời kì nhất định, thường được đo bằng chỉ tiêu nào?',
          'Tổng sản phẩm quốc nội (GDP) hoặc Tổng thu nhập quốc dân (GNI) và GDP/người',
          ['Chỉ số nhiệt độ trung bình năm', 'Tổng số trang báo phát hành mỗi ngày', 'Số lượng đường phố được đặt tên mới'],
          'GDP và GNI là hai thước đo chuẩn mực phản ánh tốc độ và quy mô tăng trưởng kinh tế quốc gia.',
          'Tăng trưởng và Phát triển kinh tế',
          'comprehension'
        ),
        q(
          'Phát triển kinh tế khác với tăng trưởng kinh tế ở chỗ bao hàm thêm các yếu tố nào?',
          'Chuyển dịch cơ cấu kinh tế tiến bộ và tiến bộ xã hội (giảm nghèo, nâng cao HDI, bảo vệ môi trường)',
          ['Chỉ tính sự tăng giá của bất động sản', 'Chỉ tính tổng số lượng tiền mặt được in thêm', 'Không quan tâm đến đời sống người dân'],
          'Phát triển kinh tế = Tăng trưởng kinh tế + Chuyển dịch cơ cấu hợp lí + Tiến bộ và công bằng xã hội.',
          'Phát triển kinh tế',
          'comprehension'
        ),
        q(
          'Hội nhập kinh tế quốc tế có các cấp độ chủ yếu từ thấp đến cao gồm:',
          'Song phương, khu vực và toàn cầu',
          ['Gia đình, thôn xóm và cấp huyện', 'Nội bộ doanh nghiệp và liên tỉnh', 'Chỉ có duy nhất cấp độ toàn cầu'],
          'Các quốc gia tham gia hội nhập linh hoạt từ kí kết hiệp định song phương đến khu vực (như ASEAN) và toàn cầu (WTO).',
          'Hội nhập kinh tế quốc tế',
          'comprehension'
        ),
        q(
          'Hệ thống bảo hiểm xã hội ở Việt Nam hoạt động theo nguyên tắc cốt lõi nào?',
          'Mức hưởng bảo hiểm xã hội được tính trên cơ sở mức đóng, thời gian đóng và có chia sẻ giữa những người tham gia',
          ['Không cần đóng góp vẫn được hưởng mức lương hưu cao nhất', 'Chỉ dành cho công dân sinh sống tại nước ngoài', 'Hoạt động nhằm mục đích thu lợi nhuận tối đa cho tư nhân'],
          'Bảo hiểm xã hội là trụ cột của hệ thống an sinh xã hội giúp người lao động bù đắp thu nhập khi ốm đau, thai sản, tai nạn hay về già.',
          'An sinh xã hội & Bảo hiểm',
          'comprehension'
        ),
        q(
          'Theo Luật Hôn nhân và Gia đình, điều kiện về độ tuổi kết hôn hợp pháp tại Việt Nam là:',
          'Nam từ đủ 20 tuổi trở lên, nữ từ đủ 18 tuổi trở lên',
          ['Nam và nữ đều từ đủ 16 tuổi trở lên', 'Nam từ đủ 18 tuổi, nữ từ đủ 16 tuổi', 'Nam và nữ phải từ đủ 25 tuổi trở lên'],
          'Quy định độ tuổi kết hôn nhằm bảo đảm sự trưởng thành về thể chất, tâm lí và trách nhiệm gia đình.',
          'Quyền và nghĩa vụ trong gia đình',
          'comprehension'
        ),
        q(
          'Công pháp quốc tế điều chỉnh mối quan hệ giữa các chủ thể cơ bản nào?',
          'Các quốc gia độc lập có chủ quyền và các tổ chức quốc tế liên chính phủ',
          ['Chỉ giữa hai cá nhân mua bán nhà đất trong một phường', 'Giữa học sinh và giáo viên trong một trường học', 'Giữa các thành viên trong cùng một hộ gia đình'],
          'Pháp luật quốc tế đặt nền tảng cho hòa bình, hợp tác bình đẳng và tôn trọng chủ quyền giữa các quốc gia.',
          'Pháp luật quốc tế',
          'comprehension'
        ),
      ],
      application: [
        q(
          'Một quốc gia có tốc độ tăng trưởng GDP cao liên tục trong 5 năm nhưng tỉ lệ ô nhiễm môi trường và bất bình đẳng thu nhập tăng vọt được đánh giá là:',
          'Có tăng trưởng kinh tế nhưng chưa đạt mục tiêu phát triển kinh tế bền vững',
          ['Đạt mức phát triển bền vững hoàn hảo nhất', 'Đang bị tăng trưởng âm', 'Đã hoàn thành mọi mục tiêu an sinh xã hội'],
          'Phát triển bền vững đòi hỏi hài hòa cả ba trụ cột: Kinh tế – Xã hội – Môi trường.',
          'Phát triển bền vững',
          'application'
        ),
        q(
          'Việc người dân tham gia bảo hiểm y tế hộ gia đình mang lại lợi ích thiết thực nào?',
          'Giảm gánh nặng chi phí khám chữa bệnh khi không may ốm đau, tai nạn và thể hiện tinh thần chia sẻ cộng đồng ("mình vì mọi người")',
          ['Được hoàn lại 100% tiền đóng hàng năm nếu không đi khám', 'Miễn phí mọi chi phí du lịch nước ngoài', 'Thay thế hoàn toàn việc khám sức khỏe'],
          'Bảo hiểm y tế giúp phòng ngừa rủi ro tài chính trước bệnh tật hiểm nghèo.',
          'Bảo hiểm y tế',
          'application'
        ),
        q(
          'Khi một doanh nghiệp Việt Nam xuất khẩu hàng nông sản sang thị trường EU theo Hiệp định EVFTA, doanh nghiệp cần đáp ứng yêu cầu nào để được hưởng ưu đãi thuế quan?',
          'Tuân thủ nghiêm ngặt quy tắc xuất xứ hàng hóa, tiêu chuẩn an toàn thực phẩm, lao động và bảo vệ môi trường',
          ['Chỉ cần đóng gói bằng bao bì bất kì không cần nhãn mác', 'Không cần kiểm dịch thực vật hay chứng nhận nguồn gốc', 'Bán hàng qua đường tiểu ngạch không hóa đơn'],
          'Các FTA thế hệ mới mang lại thuế suất ưu đãi $0\\%$ nhưng đi kèm hàng rào kĩ thuật và tiêu chuẩn xanh rất cao.',
          'Hội nhập kinh tế quốc tế',
          'application'
        ),
        q(
          'Trong quan hệ lao động, hành vi nào của người sử dụng lao động bị pháp luật nghiêm cấm?',
          'Giữ bản chính giấy tờ tùy thân, văn bằng của người lao động hoặc phân biệt đối xử, cưỡng bức lao động',
          ['Kí kết hợp đồng lao động bằng văn bản rõ ràng', 'Đóng bảo hiểm xã hội đầy đủ cho nhân viên', 'Tổ chức tập huấn an toàn lao động định kì'],
          'Bộ luật Lao động bảo vệ quyền và lợi ích hợp pháp của cả người lao động và người sử dụng lao động trên cơ sở bình đẳng, tự nguyện.',
          'Quyền và nghĩa vụ trong lao động',
          'application'
        ),
        q(
          'Quyền học tập của công dân bao gồm nội dung nào sau đây?',
          'Công dân có quyền học không hạn chế, học bất cứ ngành nghề nào phù hợp với năng lực, điều kiện và được học suốt đời',
          ['Công dân bắt buộc chỉ được học một nghề do cha mẹ làm', 'Người trên 30 tuổi không được phép thi đại học', 'Chỉ những người sống ở thành phố lớn mới có quyền học tập'],
          'Nhà nước tạo điều kiện công bằng để mọi người phát triển tài năng thông qua giáo dục đa dạng.',
          'Quyền học tập và sáng tạo',
          'application'
        ),
        q(
          'Một kĩ sư phần mềm viết thành công một ứng dụng giáo dục mới. Quyền hợp pháp nào bảo vệ tác phẩm phần mềm đó khỏi hành vi sao chép trái phép?',
          'Quyền sở hữu trí tuệ (quyền tác giả đối với chương trình máy tính)',
          ['Quyền thừa kế đất đai nông nghiệp', 'Quyền tự do đi lại cư trú', 'Quyền bầu cử đại biểu nhân dân'],
          'Bảo hộ quyền sở hữu trí tuệ khuyến khích lao động sáng tạo khoa học, công nghệ và văn học nghệ thuật.',
          'Quyền sáng tạo & Sở hữu trí tuệ',
          'application'
        ),
        q(
          'Trong hệ thống an sinh xã hội, chính sách trợ giúp xã hội khẩn cấp (hỗ trợ gạo, tiền, nhà tạm) hướng tới đối tượng nào?',
          'Người dân gặp rủi ro bất khả kháng như thiên tai, bão lũ, dịch bệnh hoặc người có hoàn cảnh đặc biệt khó khăn không tự bảo đảm cuộc sống',
          ['Các tập đoàn đa quốc gia có doanh thu tỉ đô', 'Những người cố tình trốn thuế thu nhập', 'Các vận động viên chuyên nghiệp nước ngoài'],
          'Trợ giúp xã hội là mạng lưới an toàn cuối cùng bảo đảm không ai bị bỏ lại phía sau.',
          'Hệ thống an sinh xã hội',
          'application'
        ),
        q(
          'Nguyên tắc cơ bản nào của pháp luật quốc tế đòi hỏi các quốc gia không được dùng vũ lực hoặc đe dọa dùng vũ lực để giải quyết tranh chấp?',
          'Nguyên tắc giải quyết các tranh chấp quốc tế bằng biện pháp hòa bình và cấm đe dọa dùng vũ lực hay sử dụng vũ lực',
          ['Nguyên tắc mạnh được yếu thua trong quan hệ ngoại giao', 'Nguyên tắc can thiệp vũ trang vào công việc nội bộ nước khác', 'Nguyên tắc phủ nhận bình đẳng chủ quyền'],
          'Đây là các nguyên tắc nền tảng trong Hiến chương Liên hợp quốc.',
          'Nguyên tắc pháp luật quốc tế',
          'application'
        ),
        q(
          'Theo Luật Bảo vệ môi trường, nguyên tắc "người gây ô nhiễm phải trả tiền" có ý nghĩa gì?',
          'Buộc chủ thể gây tổn hại môi trường phải chi trả chi phí khắc phục, bồi thường thiệt hại và nộp phí bảo vệ môi trường tương ứng',
          ['Cho phép doanh nghiệp cứ nộp một khoản tiền nhỏ rồi thoải mái xả thải độc hại', 'Dùng tiền thuế của người dân nghèo để trả thay cho nhà máy gây ô nhiễm', 'Miễn trách nhiệm cho các cơ sở sản xuất công nghiệp'],
          'Nguyên tắc này gắn trách nhiệm tài chính trực tiếp với hành vi phát thải để thúc đẩy sản xuất sạch.',
          'Pháp luật bảo vệ môi trường',
          'application'
        ),
        q(
          'Khi xảy ra tranh chấp về hợp đồng lao động, người lao động cần sử dụng biện pháp nào trước hết để bảo vệ quyền lợi đúng quy trình pháp luật?',
          'Thương lượng, đối thoại trực tiếp với người sử dụng lao động hoặc đề nghị hòa giải viên lao động / công đoàn cơ sở can thiệp trước khi khởi kiện ra Tòa án',
          ['Tự ý đập phá dây chuyền sản xuất của công ty', 'Bỏ việc không báo trước và mang tài sản công ty về nhà', 'Đăng thông tin sai sự thật lên mạng xã hội'],
          'Giải quyết tranh chấp theo trình tự pháp luật bảo vệ quyền lợi bền vững và tránh vi phạm ngược lại.',
          'Giải quyết tranh chấp lao động',
          'application'
        ),
        q(
          'Quản lí thu, chi trong gia đình khoa học giúp mỗi gia đình đạt được mục tiêu quan trọng nào?',
          'Chủ động đáp ứng nhu cầu thiết yếu, nâng cao chất lượng cuộc sống và tạo quỹ dự phòng trước các biến cố bất ngờ',
          ['Tăng tối đa các khoản nợ tiêu dùng không cần thiết', 'Chi tiêu vượt thu nhập hàng tháng', 'Loại bỏ hoàn toàn chi phí giáo dục và y tế'],
          'Kế hoạch tài chính gia đình hợp lí là nền tảng cho sự ổn định và hạnh phúc lâu dài.',
          'Quản lí thu chi gia đình',
          'application'
        ),
      ],
      advancedApplication: [
        q(
          'Tại sao xây dựng hệ thống an sinh xã hội đa tầng (kết hợp bảo hiểm xã hội bắt buộc, tự nguyện, bảo hiểm y tế và trợ giúp xã hội) lại có ý nghĩa sống còn đối với sự ổn định của nền kinh tế?',
          'Giúp phân tán rủi ro xã hội, giữ ổn định sức mua và tâm lí người lao động khi xảy ra cú sốc kinh tế – dịch bệnh, đồng thời thu hẹp khoảng cách bất bình đẳng',
          ['Vì bảo hiểm xã hội thay thế hoàn toàn nhu cầu làm việc của toàn dân', 'Vì an sinh xã hội chỉ phục vụ mục tiêu tăng xuất khẩu dầu mỏ', 'Vì giúp doanh nghiệp không cần trả lương cho nhân viên'],
          'An sinh xã hội vững chắc là bệ đỡ cho tăng trưởng kinh tế bao trùm và ổn định chính trị – xã hội.',
          'Vai trò An sinh xã hội',
          'advancedApplication'
        ),
        q(
          'Trong quá trình hội nhập kinh tế quốc tế sâu rộng, làm thế nào để doanh nghiệp vừa và nhỏ (SMEs) của Việt Nam không bị thua ngay trên "sân nhà"?',
          'Chủ động chuẩn hóa quản trị, chuyển đổi số, nâng cao chất lượng sản phẩm đạt chuẩn quốc tế, liên kết theo chuỗi giá trị và tận dụng hiệu quả các ưu đãi từ FTA',
          ['Yêu cầu Nhà nước đóng cửa cấm hoàn toàn hàng ngoại nhập', 'Giảm chất lượng nguyên liệu để hạ giá bán bằng mọi giá', 'Bỏ qua việc đăng kí bảo hộ nhãn hiệu sản phẩm'],
          'Nâng cao năng lực nội tại và liên kết chuỗi là giải pháp căn cơ để đứng vững trong cạnh tranh toàn cầu.',
          'Chiến lược hội nhập doanh nghiệp',
          'advancedApplication'
        ),
        q(
          'Phân tích mối quan hệ giữa "quyền tự do kinh doanh" của doanh nghiệp và "trách nhiệm bảo vệ di sản văn hóa, môi trường" trong phát triển du lịch:',
          'Phát triển kinh doanh du lịch phải tuân thủ quy hoạch, không xâm hại cảnh quan và giá trị gốc của di sản; bảo vệ tốt tài nguyên chính là bảo vệ nguồn thu lâu dài của doanh nghiệp',
          ['Doanh nghiệp du lịch có toàn quyền xây dựng công trình bê tông trên vùng lõi di sản quốc gia', 'Lợi ích kinh doanh luôn đứng trên pháp luật bảo vệ môi trường', 'Bảo vệ môi trường là việc riêng của kiểm lâm, không liên quan doanh nghiệp'],
          'Du lịch bền vững biến di sản và thiên nhiên thành tài sản sinh lợi lâu dài cho nhiều thế hệ.',
          'Pháp luật và Phát triển bền vững',
          'advancedApplication'
        ),
        q(
          'Sự kết hợp giữa "trách nhiệm pháp lí" và "lương tâm nghề nghiệp" trong việc bảo vệ bí mật dữ liệu người dùng của các công ty công nghệ thể hiện ở chuẩn mực nào?',
          'Không chỉ tuân thủ quy định pháp luật về an ninh mạng và thu thập dữ liệu có sự đồng ý, mà còn chủ động mã hóa, chống rò rỉ và không bán dữ liệu vì lợi nhuận',
          ['Thu thập ngầm mọi thông tin riêng tư của người dùng để bán cho bên thứ ba', 'Chỉ bảo vệ dữ liệu của khách hàng VIP', 'Công khai mật khẩu người dùng để minh bạch thông tin'],
          'Bảo vệ dữ liệu cá nhân là chuẩn mực đạo đức và pháp lí hàng đầu trong nền kinh tế số.',
          'Pháp luật trong kỉ nguyên số',
          'advancedApplication'
        ),
        q(
          'Khi tham gia thị trường lao động quốc tế (xuất khẩu lao động hoặc làm việc cho tập đoàn đa quốc gia), công dân Việt Nam cần trang bị những yếu tố nào để bảo vệ quyền lợi của mình?',
          'Nắm vững hợp đồng lao động, hiểu biết pháp luật nước sở tại và Việt Nam, giữ bản sao giấy tờ quan trọng và liên hệ cơ quan đại diện ngoại giao hoặc đường dây nóng bảo hộ công dân khi cần',
          ['Kí hợp đồng trắng không đọc điều khoản để đi cho nhanh', 'Giao toàn bộ hộ chiếu cho môi giới không rõ danh tính', 'Làm việc cư trú bất hợp pháp ngoài hợp đồng'],
          'Trang bị kiến thức pháp luật và ngoại ngữ là lá chắn bảo vệ tốt nhất cho người lao động hội nhập.',
          'Lao động & Pháp luật quốc tế',
          'advancedApplication'
        ),
        q(
          'Đánh giá tác động hai mặt của trí tuệ nhân tạo (AI) đối với quyền sở hữu trí tuệ và việc làm đòi hỏi pháp luật hiện đại phải điều chỉnh theo hướng nào?',
          'Vừa khuyến khích đổi mới sáng tạo công nghệ, vừa minh bạch quy định bản quyền dữ liệu huấn luyện, bảo vệ quyền tác giả con người và hỗ trợ đào tạo chuyển đổi nghề nghiệp cho người lao động',
          ['Cấm hoàn toàn việc nghiên cứu và sử dụng máy tính', 'Cho phép sao chép tự do mọi tác phẩm của nghệ sĩ mà không cần ghi nhận hay xin phép', 'Xóa bỏ hoàn toàn các quy định về hợp đồng lao động'],
          'Khung pháp lí thích ứng giúp công nghệ phục vụ con người một cách công bằng và nhân văn.',
          'Pháp luật và Công nghệ mới',
          'advancedApplication'
        ),
      ],
    },
  },
};

function rotatePick<T>(items: T[], count: number, setIndex: number): T[] {
  const result: T[] = [];
  const len = items.length;
  const startOffset = (setIndex - 1) % len;
  for (let i = 0; i < count; i++) {
    result.push(items[(startOffset + i) % len]);
  }
  return result;
}

export function generateHumanitiesQuestions(
  subject: 'Văn' | 'Sử' | 'Địa',
  grade: SampleGrade,
  setIndex: number
): RawSampleQuestion[] {
  const bank = HUMANITIES_BANK[subject][grade];
  const comp = rotatePick(bank.comprehension, 5, setIndex);
  const app = rotatePick(bank.application, 10, setIndex);
  const adv = rotatePick(bank.advancedApplication, 5, setIndex);
  return [...comp, ...app, ...adv];
}
