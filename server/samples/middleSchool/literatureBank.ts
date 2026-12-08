import { MiddleSchoolBank, mq } from './shared';

export const MIDDLE_LITERATURE_BANK: MiddleSchoolBank = {
  'Lớp 6': [
    [
      mq(
        'Văn bản “Bài học đường đời đầu tiên” của Tô Hoài được trích từ tác phẩm nào?',
        'Dế Mèn phiêu lưu kí',
        ['Võ sĩ Bọ Ngựa', 'Đàn chim gáy', 'O chuột'],
        '“Bài học đường đời đầu tiên” trích chương I của truyện đồng thoại “Dế Mèn phiêu lưu kí” của Tô Hoài.',
        'Truyện đồng thoại',
        'comprehension'
      ),
      mq(
        'Truyện “Bài học đường đời đầu tiên” được kể theo ngôi thứ mấy, ai là người kể chuyện?',
        'Ngôi thứ nhất, người kể là Dế Mèn',
        ['Ngôi thứ ba, người kể giấu mặt', 'Ngôi thứ nhất, người kể là Dế Choắt', 'Ngôi thứ hai, người kể là chị Cốc'],
        'Dế Mèn xưng “tôi”, tự kể lại câu chuyện của mình nên truyện được kể theo ngôi thứ nhất.',
        'Ngôi kể',
        'comprehension'
      ),
      mq(
        'Truyện đồng thoại là gì?',
        'Truyện viết cho thiếu nhi, nhân vật thường là loài vật hoặc đồ vật được nhân cách hóa',
        [
          'Truyện kể về các nhân vật anh hùng gắn với sự kiện lịch sử',
          'Truyện kể về nguồn gốc vũ trụ và loài người',
          'Truyện ngắn gây cười nhằm phê phán thói xấu trong xã hội',
        ],
        'Đồng thoại là truyện dành cho thiếu nhi, nhân vật là loài vật, đồ vật được nhân hóa, vừa mang đặc điểm loài vật vừa mang đặc điểm con người.',
        'Truyện đồng thoại',
        'comprehension'
      ),
      mq(
        'Từ nào sau đây là từ láy?',
        'rung rinh',
        ['nhà cửa', 'bàn ghế', 'sách vở'],
        '“Rung rinh” có sự lặp lại phụ âm đầu “r”; các từ còn lại là từ ghép gồm các tiếng đều có nghĩa.',
        'Từ láy',
        'application'
      ),
      mq(
        'Bài học nào được rút ra từ cái chết của Dế Choắt trong “Bài học đường đời đầu tiên”?',
        'Thói kiêu căng, hành động thiếu suy nghĩ có thể gây hại cho người khác và cho chính mình',
        [
          'Phải luyện tập thể thao để có thân hình cường tráng',
          'Không nên kết bạn với những người yếu đuối',
          'Cần đào hang thật sâu để tránh kẻ thù',
        ],
        'Vì trêu chị Cốc một cách xấc xược, Dế Mèn đã gây ra cái chết của Dế Choắt và phải ân hận suốt đời.',
        'Truyện đồng thoại',
        'application'
      ),
      mq(
        'Văn bản “Cô Tô” của Nguyễn Tuân thuộc thể loại nào?',
        'Kí',
        ['Truyện ngắn', 'Thơ tự do', 'Truyện đồng thoại'],
        '“Cô Tô” là bài kí ghi lại những điều tác giả tận mắt chứng kiến về thiên nhiên và con người vùng đảo Cô Tô.',
        'Kí',
        'application'
      ),
      mq(
        'Câu thơ “Ông trời mặc áo giáp đen ra trận” (Trần Đăng Khoa) sử dụng biện pháp tu từ nào?',
        'Nhân hóa',
        ['So sánh', 'Hoán dụ', 'Điệp ngữ'],
        'Ông trời được gọi như người và có hành động của người (“mặc áo giáp”, “ra trận”) nên đây là phép nhân hóa.',
        'Biện pháp tu từ',
        'application'
      ),
      mq(
        'Trong bài “Cây tre Việt Nam”, Thép Mới ca ngợi cây tre bằng danh hiệu nào?',
        'Anh hùng lao động, anh hùng chiến đấu',
        ['Chiến sĩ thi đua, chiến sĩ bảo vệ hòa bình', 'Người mẹ hiền của làng quê', 'Vị thần canh giữ xóm làng'],
        'Thép Mới viết: “Tre, anh hùng lao động! Tre, anh hùng chiến đấu!” để ca ngợi phẩm chất của tre và con người Việt Nam.',
        'Văn bản kí',
        'application'
      ),
      mq(
        'Liên hệ với bài thơ “Bắt nạt” (Nguyễn Thế Hoàng Linh), khi thấy một bạn bị bắt nạt, em nên làm gì?',
        'Lên tiếng can ngăn và báo cho thầy cô hoặc người lớn để giúp đỡ bạn',
        ['Đứng xem cho vui', 'Cùng tham gia trêu chọc bạn', 'Lặng lẽ bỏ đi vì không phải việc của mình'],
        'Bài thơ khuyên không nên bắt nạt người khác; cách ứng xử đúng là bảo vệ bạn và tìm sự hỗ trợ của người lớn.',
        'Đọc hiểu – liên hệ',
        'advancedApplication'
      ),
      mq(
        'Từ nào dưới đây KHÔNG phải là từ láy?',
        'tươi tốt',
        ['lung linh', 'lấp lánh', 'xinh xắn'],
        '“Tươi tốt” gồm hai tiếng đều có nghĩa, ghép lại theo quan hệ đẳng lập nên là từ ghép dù có cùng phụ âm đầu.',
        'Từ đơn và từ phức',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Bài thơ “Mây và sóng” là sáng tác của nhà thơ nào?',
        'R. Ta-go (Ấn Độ)',
        ['An-đéc-xen (Đan Mạch)', 'Xuân Quỳnh (Việt Nam)', 'Ê-xu-pe-ri (Pháp)'],
        '“Mây và sóng” là bài thơ của Ra-bin-đra-nát Ta-go, nhà thơ lớn của Ấn Độ.',
        'Thơ',
        'comprehension'
      ),
      mq(
        'Bài thơ “Chuyện cổ tích về loài người” của Xuân Quỳnh muốn nói điều gì?',
        'Mọi vật trên trái đất đều được sinh ra vì trẻ em, để yêu thương và chăm sóc trẻ em',
        [
          'Giải thích nguồn gốc của các loài chim',
          'Kể về cuộc chiến giữa các vị thần',
          'Giải thích vì sao có mặt trăng và mặt trời',
        ],
        'Bài thơ dùng hình thức kể chuyện cổ tích để khẳng định trẻ em được sinh ra trước tiên và mọi thứ đều dành cho trẻ em.',
        'Thơ',
        'comprehension'
      ),
      mq(
        'Trong truyện “Bức tranh của em gái tôi” (Tạ Duy Anh), ai là người kể chuyện?',
        'Người anh trai của Kiều Phương',
        ['Kiều Phương', 'Bố của Kiều Phương', 'Chú Tiến Lê'],
        'Truyện được kể theo ngôi thứ nhất, người kể xưng “tôi” là anh trai của Kiều Phương.',
        'Ngôi kể',
        'comprehension'
      ),
      mq(
        'Tâm trạng của người anh khi đứng trước bức tranh em gái vẽ về mình diễn biến như thế nào?',
        'Ngỡ ngàng, rồi hãnh diện, sau đó là xấu hổ',
        ['Tức giận, rồi ghen tị, sau đó là buồn chán', 'Vui mừng, rồi tự hào, sau đó là kiêu ngạo', 'Bình thản, không có cảm xúc gì'],
        'Người anh ngỡ ngàng vì được em vẽ đẹp đẽ, hãnh diện vì mình hiện lên hoàn hảo rồi xấu hổ vì đã đối xử không tốt với em.',
        'Truyện ngắn',
        'application'
      ),
      mq(
        'Trong bài “Mây và sóng”, vì sao em bé từ chối lời rủ rê của những người trên mây và trong sóng?',
        'Vì em thương mẹ, không muốn rời xa mẹ',
        ['Vì em sợ bị lạc đường', 'Vì em không biết bay và bơi', 'Vì em phải ở nhà làm bài tập'],
        'Em bé nói: “Làm sao có thể rời mẹ mà đến được?”, thể hiện tình yêu thương mẹ sâu sắc.',
        'Thơ',
        'application'
      ),
      mq(
        'Cụm từ nào sau đây là cụm danh từ?',
        'những cánh đồng lúa chín',
        ['đang chạy rất nhanh', 'rất xanh tươi', 'sẽ đi học sớm'],
        '“Những cánh đồng lúa chín” có danh từ “cánh đồng” làm trung tâm; các cụm còn lại có trung tâm là động từ hoặc tính từ.',
        'Cụm danh từ',
        'application'
      ),
      mq(
        'Trong “Sự tích Hồ Gươm”, sau khi đánh tan giặc Minh, Lê Lợi trả lại gươm thần cho ai?',
        'Rùa Vàng, sứ giả của Đức Long Quân',
        ['Lê Thận, người bắt được lưỡi gươm', 'Một vị tướng của nghĩa quân Lam Sơn', 'Thánh Gióng'],
        'Khi vua Lê Lợi dạo thuyền trên hồ Tả Vọng, Rùa Vàng nổi lên đòi lại gươm thần cho Đức Long Quân, từ đó hồ có tên Hồ Gươm.',
        'Truyền thuyết',
        'application'
      ),
      mq(
        'Trong câu thơ “Áo chàm đưa buổi phân li” (Tố Hữu), hình ảnh “áo chàm” sử dụng biện pháp tu từ nào?',
        'Hoán dụ',
        ['So sánh', 'Nhân hóa', 'Điệp ngữ'],
        '“Áo chàm” là trang phục quen thuộc, được dùng để chỉ người dân Việt Bắc, đây là hoán dụ lấy dấu hiệu để chỉ sự vật.',
        'Biện pháp tu từ',
        'application'
      ),
      mq(
        'Trong hai câu thơ “Ngày ngày mặt trời đi qua trên lăng / Thấy một mặt trời trong lăng rất đỏ” (Viễn Phương), hình ảnh “mặt trời trong lăng” được hiểu như thế nào?',
        'Ẩn dụ, chỉ Chủ tịch Hồ Chí Minh',
        ['Hoán dụ, chỉ ánh nắng chiếu vào lăng', 'So sánh, ví mặt trời với lăng Bác', 'Nhân hóa, mặt trời biết đi qua lăng'],
        '“Mặt trời trong lăng” là ẩn dụ chỉ Bác Hồ, người đem lại ánh sáng cho dân tộc, dựa trên nét tương đồng với mặt trời.',
        'Biện pháp tu từ',
        'advancedApplication'
      ),
      mq(
        'Câu nào sau đây KHÔNG sử dụng biện pháp so sánh?',
        'Bàn tay mẹ chăm chút từng luống rau',
        ['Trẻ em như búp trên cành', 'Công cha như núi Thái Sơn', 'Mặt hồ phẳng lặng như tấm gương'],
        'Ba câu còn lại đều dùng từ so sánh “như” để đối chiếu hai sự vật; câu “Bàn tay mẹ chăm chút từng luống rau” chỉ miêu tả.',
        'Biện pháp tu từ',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Truyện “Cô bé bán diêm” là tác phẩm của nhà văn nào?',
        'An-đéc-xen (Đan Mạch)',
        ['Lép Tôn-xtôi (Nga)', 'R. Ta-go (Ấn Độ)', 'Mác Tuên (Mỹ)'],
        '“Cô bé bán diêm” là truyện nổi tiếng của Han-xơ Crít-xti-an An-đéc-xen, nhà văn Đan Mạch.',
        'Truyện cổ tích',
        'comprehension'
      ),
      mq(
        'Trong truyện “Gió lạnh đầu mùa” (Thạch Lam), Sơn đã cho bé Hiên vật gì?',
        'Chiếc áo bông cũ của em Duyên',
        ['Một chiếc khăn len mới', 'Một chiếc chăn bông', 'Một đôi giày ấm'],
        'Thấy Hiên co ro vì rét, Sơn và chị Lan đã đem cho Hiên chiếc áo bông cũ của em Duyên đã mất.',
        'Truyện ngắn',
        'comprehension'
      ),
      mq(
        'Thể thơ lục bát có đặc điểm cơ bản nào về số tiếng?',
        'Câu sáu tiếng và câu tám tiếng xen kẽ nhau',
        ['Mỗi câu đều có bảy tiếng', 'Mỗi câu đều có năm tiếng', 'Số tiếng mỗi câu không cố định'],
        'Lục bát gồm các cặp câu: câu lục (6 tiếng) và câu bát (8 tiếng) nối tiếp nhau.',
        'Thơ lục bát',
        'comprehension'
      ),
      mq(
        'Mục đích chính của văn bản nghị luận là gì?',
        'Thuyết phục người đọc về một ý kiến bằng lí lẽ và bằng chứng',
        ['Kể lại một câu chuyện có nhân vật và sự việc', 'Miêu tả cảnh vật thiên nhiên', 'Bộc lộ cảm xúc bằng vần điệu'],
        'Văn bản nghị luận nêu ý kiến, dùng lí lẽ và bằng chứng để thuyết phục người đọc đồng tình với ý kiến đó.',
        'Văn bản nghị luận',
        'application'
      ),
      mq(
        'Chi tiết nào trong truyền thuyết “Thánh Gióng” là chi tiết kì ảo?',
        'Gióng vươn vai thành tráng sĩ, cưỡi ngựa sắt bay về trời',
        [
          'Giặc Ân đến xâm phạm bờ cõi nước ta',
          'Vua sai sứ giả đi khắp nơi tìm người tài giỏi cứu nước',
          'Nhân dân lập đền thờ Gióng ở làng Phù Đổng',
        ],
        'Việc vươn vai thành tráng sĩ và bay về trời là chi tiết hoang đường, kì ảo, thể hiện sức mạnh phi thường của người anh hùng.',
        'Truyền thuyết',
        'application'
      ),
      mq(
        'Trong truyện cổ tích “Thạch Sanh”, tiếng đàn của Thạch Sanh có tác dụng gì khi quân mười tám nước chư hầu kéo đến?',
        'Khiến quân sĩ các nước bủn rủn tay chân, không còn nghĩ đến chuyện đánh nhau',
        ['Gọi thần linh xuống giúp đánh giặc', 'Biến quân giặc thành đá', 'Khiến chằn tinh hiện nguyên hình'],
        'Tiếng đàn thần tượng trưng cho tinh thần yêu chuộng hòa bình, làm quân giặc mất ý chí chiến đấu.',
        'Truyện cổ tích',
        'application'
      ),
      mq(
        'Dấu chấm phẩy trong câu “Mùa xuân, cây cối đâm chồi nảy lộc; mùa hạ, ve kêu râm ran.” có tác dụng gì?',
        'Ngăn cách các vế câu có quan hệ song song',
        ['Kết thúc một câu trần thuật', 'Báo hiệu lời dẫn trực tiếp', 'Đánh dấu phần chú thích'],
        'Dấu chấm phẩy được dùng để đánh dấu ranh giới giữa các bộ phận, các vế câu có cấu tạo tương tự nhau.',
        'Dấu câu',
        'application'
      ),
      mq(
        'Trạng ngữ trong câu “Sáng sớm, trên cánh đồng, các bác nông dân đã bắt đầu gặt lúa.” bổ sung thông tin gì?',
        'Thời gian và nơi chốn',
        ['Mục đích và phương tiện', 'Nguyên nhân và thời gian', 'Nơi chốn và cách thức'],
        '“Sáng sớm” là trạng ngữ chỉ thời gian, “trên cánh đồng” là trạng ngữ chỉ nơi chốn.',
        'Trạng ngữ',
        'application'
      ),
      mq(
        'Trong các câu sau, từ “chân” ở câu nào được dùng theo nghĩa gốc?',
        'Bé bị đau chân sau khi chạy',
        ['Chiếc bàn bị gãy một chân', 'Ngôi nhà nằm dưới chân núi', 'Con thuyền đi về phía chân trời'],
        'Nghĩa gốc của “chân” là bộ phận cơ thể người, động vật dùng để đi, đứng; các câu còn lại dùng nghĩa chuyển.',
        'Từ đa nghĩa',
        'advancedApplication'
      ),
      mq(
        'Trong câu “Con ngựa đá con ngựa đá”, hai từ “đá” có quan hệ gì?',
        'Là từ đồng âm, nghĩa hoàn toàn khác nhau',
        ['Là từ đa nghĩa', 'Là từ đồng nghĩa', 'Là từ trái nghĩa'],
        '“Đá” thứ nhất là động từ (hành động đá), “đá” thứ hai chỉ chất liệu đá; hai từ giống âm nhưng nghĩa không liên quan.',
        'Từ đồng âm',
        'advancedApplication'
      ),
    ],
  ],
  'Lớp 7': [
    [
      mq(
        'Văn bản “Đi lấy mật” được trích từ tác phẩm nào của Đoàn Giỏi?',
        'Đất rừng phương Nam',
        ['Dế Mèn phiêu lưu kí', 'Tuổi thơ dữ dội', 'Quê nội'],
        '“Đi lấy mật” trích từ tiểu thuyết “Đất rừng phương Nam” của Đoàn Giỏi, kể về cuộc sống ở vùng U Minh.',
        'Tiểu thuyết',
        'comprehension'
      ),
      mq(
        'Đặc điểm nào đúng với thể thơ bốn chữ?',
        'Mỗi dòng có bốn tiếng, thường ngắt nhịp 2/2, hay dùng vần chân và vần lưng',
        ['Mỗi dòng có bảy tiếng, ngắt nhịp 4/3', 'Xen kẽ câu sáu tiếng và câu tám tiếng', 'Không giới hạn số tiếng trong mỗi dòng'],
        'Thơ bốn chữ có mỗi dòng bốn tiếng, nhịp chủ yếu 2/2, thường gieo vần chân hoặc vần lưng.',
        'Thơ bốn chữ',
        'comprehension'
      ),
      mq(
        'Bài thơ “Mùa xuân nho nhỏ” là sáng tác của nhà thơ nào?',
        'Thanh Hải',
        ['Tố Hữu', 'Viễn Phương', 'Nguyễn Khoa Điềm'],
        '“Mùa xuân nho nhỏ” được Thanh Hải viết năm 1980, không lâu trước khi nhà thơ qua đời.',
        'Thơ năm chữ',
        'comprehension'
      ),
      mq(
        'Trong câu “Hai bạn học sinh đang đọc ba quyển sách.”, những từ nào là số từ?',
        'hai, ba',
        ['bạn, quyển', 'đang, đọc', 'học sinh, sách'],
        '“Hai” và “ba” chỉ số lượng của sự vật nên là số từ.',
        'Số từ',
        'application'
      ),
      mq(
        'Trong câu “Em đã hoàn thành bài tập rất sớm.”, những từ nào là phó từ?',
        'đã, rất',
        ['em, bài tập', 'hoàn thành, sớm', 'bài tập, sớm'],
        '“Đã” bổ sung ý nghĩa thời gian cho động từ, “rất” bổ sung ý nghĩa mức độ cho tính từ nên đều là phó từ.',
        'Phó từ',
        'application'
      ),
      mq(
        'Câu thơ “Có sức người sỏi đá cũng thành cơm” (Hoàng Trung Thông) sử dụng biện pháp tu từ nào?',
        'Nói quá',
        ['Nói giảm nói tránh', 'Liệt kê', 'Điệp ngữ'],
        'Việc “sỏi đá cũng thành cơm” được phóng đại nhằm nhấn mạnh sức mạnh to lớn của lao động con người.',
        'Biện pháp tu từ',
        'application'
      ),
      mq(
        'Câu thơ “Bác đã đi rồi sao Bác ơi!” (Tố Hữu) sử dụng biện pháp tu từ nào?',
        'Nói giảm nói tránh',
        ['Nói quá', 'Hoán dụ', 'So sánh'],
        'Tác giả dùng “đi rồi” thay cho “mất” để giảm bớt nỗi đau thương khi nói về sự ra đi của Bác.',
        'Biện pháp tu từ',
        'application'
      ),
      mq(
        'Câu tục ngữ “Uống nước nhớ nguồn” khuyên chúng ta điều gì?',
        'Biết ơn những người đã tạo ra thành quả cho mình hưởng thụ',
        ['Phải uống nước sạch để bảo vệ sức khỏe', 'Cần tiết kiệm nguồn nước', 'Nên tìm hiểu nguồn gốc các con sông'],
        'Câu tục ngữ dùng hình ảnh ẩn dụ để nhắc nhở đạo lí biết ơn, nhớ về cội nguồn.',
        'Tục ngữ',
        'application'
      ),
      mq(
        'Truyện ngụ ngôn “Ếch ngồi đáy giếng” rút ra bài học gì?',
        'Không được chủ quan, kiêu ngạo; phải không ngừng mở rộng hiểu biết',
        ['Cần chăm chỉ lao động để có cuộc sống đầy đủ', 'Phải biết đoàn kết thì mới có sức mạnh', 'Nên sống ở nơi quen thuộc để được an toàn'],
        'Con ếch tưởng mình oai như chúa tể vì tầm nhìn hạn hẹp, khi ra ngoài vẫn nghênh ngang nên bị trâu giẫm bẹp.',
        'Truyện ngụ ngôn',
        'advancedApplication'
      ),
      mq(
        'Đâu là thành ngữ (không phải tục ngữ)?',
        'Ăn cháo đá bát',
        ['Có công mài sắt, có ngày nên kim', 'Tốt gỗ hơn tốt nước sơn', 'Gần mực thì đen, gần đèn thì rạng'],
        'Thành ngữ là cụm từ cố định biểu thị một ý nghĩa; tục ngữ là câu hoàn chỉnh nêu một nhận xét, kinh nghiệm.',
        'Thành ngữ và tục ngữ',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Truyện “Người thầy đầu tiên” là tác phẩm của nhà văn nào?',
        'Ai-ma-tốp',
        ['An-đéc-xen', 'Mác Tuên', 'Lỗ Tấn'],
        '“Người thầy đầu tiên” là truyện của Ai-ma-tốp, nhà văn người Cư-rơ-gư-xtan, kể về thầy Đuy-sen và cô bé An-tư-nai.',
        'Truyện',
        'comprehension'
      ),
      mq(
        'Đặc điểm nổi bật của thể tùy bút là gì?',
        'Ghi chép tự do cảm xúc, suy nghĩ của người viết trước sự việc, con người; đậm chất trữ tình',
        [
          'Kể chuyện có cốt truyện chặt chẽ và nhiều nhân vật hư cấu',
          'Trình bày thông tin khách quan bằng số liệu',
          'Viết theo luật bằng trắc và niêm luật chặt chẽ',
        ],
        'Tùy bút ghi lại tùy theo cảm hứng của người viết, chú trọng bộc lộ cảm xúc, suy tư cá nhân.',
        'Tùy bút',
        'comprehension'
      ),
      mq(
        'Tiểu thuyết khoa học viễn tưởng “Hai vạn dặm dưới biển” là của nhà văn nào?',
        'Giuyn Véc-nơ (Pháp)',
        ['Mác Tuên (Mỹ)', 'Ô. Hen-ri (Mỹ)', 'Đa-ni-en Đi-phô (Anh)'],
        '“Hai vạn dặm dưới biển” là tiểu thuyết nổi tiếng của Giuyn Véc-nơ, nhà văn Pháp.',
        'Truyện khoa học viễn tưởng',
        'comprehension'
      ),
      mq(
        'Trong “Hai vạn dặm dưới biển”, chiếc tàu ngầm của thuyền trưởng Nê-mô có tên là gì?',
        'Nau-ti-lút',
        ['Ti-ta-ních', 'Bít-xmác', 'Bi-gơn'],
        'Thuyền trưởng Nê-mô điều khiển tàu ngầm Nau-ti-lút (Nautilus) đi khắp các đại dương.',
        'Truyện khoa học viễn tưởng',
        'application'
      ),
      mq(
        'Dấu chấm lửng trong câu “Bọn trẻ mải mê với đủ trò chơi: đá cầu, nhảy dây, bịt mắt bắt dê…” có tác dụng gì?',
        'Cho biết sự vật còn nhiều, chưa liệt kê hết',
        ['Thể hiện lời nói bị ngắt quãng vì xúc động', 'Làm giãn nhịp câu để chuẩn bị cho điều bất ngờ', 'Kết thúc một câu hỏi'],
        'Sau phép liệt kê các trò chơi, dấu chấm lửng cho thấy còn nhiều trò chơi khác chưa kể ra.',
        'Dấu câu',
        'application'
      ),
      mq(
        'Trong đoạn “Lan là học sinh giỏi. Bạn ấy luôn giúp đỡ mọi người.”, hai câu được liên kết bằng phép liên kết nào?',
        'Phép thế',
        ['Phép lặp', 'Phép nối', 'Phép đồng nghĩa'],
        'Cụm từ “bạn ấy” ở câu sau thay thế cho “Lan” ở câu trước nên đây là phép thế.',
        'Liên kết văn bản',
        'application'
      ),
      mq(
        'Qua khổ thơ “Ta làm con chim hót / Ta làm một cành hoa…” trong “Mùa xuân nho nhỏ”, nhà thơ bày tỏ ước nguyện gì?',
        'Được cống hiến phần nhỏ bé của mình cho cuộc đời chung',
        ['Được hóa thành chim để bay khắp nơi', 'Được sống mãi trong mùa xuân', 'Được nổi tiếng với nhiều người'],
        'Những hình ảnh nhỏ bé, khiêm nhường thể hiện ước nguyện lặng lẽ dâng hiến “mùa xuân nho nhỏ” cho đất nước.',
        'Thơ năm chữ',
        'application'
      ),
      mq(
        'Từ “ăn” trong câu “Tàu đang ăn hàng ở cảng.” có nghĩa là gì?',
        'Tiếp nhận hàng hóa để chuyên chở',
        ['Đưa thức ăn vào miệng', 'Hấp thụ chất màu', 'Được hưởng, được nhận một cách thụ động'],
        'Căn cứ vào ngữ cảnh, “ăn hàng” chỉ việc tàu nhận hàng lên để chở; đây là nghĩa chuyển của từ “ăn”.',
        'Nghĩa của từ',
        'application'
      ),
      mq(
        'Truyện ngụ ngôn “Đẽo cày giữa đường” muốn khuyên chúng ta điều gì?',
        'Cần có chủ kiến, biết chọn lọc ý kiến người khác, không thiếu lập trường',
        ['Không nên làm việc ở nơi đông người', 'Phải biết nghe theo mọi lời góp ý', 'Nên làm nghề thợ mộc để có thu nhập'],
        'Anh thợ ai bảo gì cũng nghe nên đẽo hỏng cả gỗ; truyện phê phán người không có chính kiến.',
        'Truyện ngụ ngôn',
        'advancedApplication'
      ),
      mq(
        'Câu tục ngữ “Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm” thuộc nhóm tục ngữ nào?',
        'Tục ngữ về thiên nhiên và lao động sản xuất',
        ['Tục ngữ về con người và xã hội', 'Thành ngữ chỉ tính cách con người', 'Ca dao than thân'],
        'Câu tục ngữ đúc kết kinh nghiệm dự báo thời tiết dựa vào cách bay của chuồn chuồn.',
        'Tục ngữ',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Văn bản “Tháng Giêng, mơ về trăng non rét ngọt” được trích từ tác phẩm nào của Vũ Bằng?',
        'Thương nhớ mười hai',
        ['Miếng ngon Hà Nội', 'Hà Nội băm sáu phố phường', 'Vang bóng một thời'],
        'Bài tùy bút trích từ tập “Thương nhớ mười hai”, viết về nỗi nhớ Bắc qua từng tháng trong năm.',
        'Tùy bút',
        'comprehension'
      ),
      mq(
        'Các yếu tố cơ bản của văn bản nghị luận là gì?',
        'Ý kiến, lí lẽ và bằng chứng',
        ['Nhân vật, cốt truyện và lời kể', 'Vần, nhịp và hình ảnh thơ', 'Số liệu, sơ đồ và hình ảnh minh họa'],
        'Văn bản nghị luận nêu ý kiến, dùng lí lẽ và bằng chứng để thuyết phục người đọc.',
        'Văn bản nghị luận',
        'comprehension'
      ),
      mq(
        'Thể thơ năm chữ thường có cách ngắt nhịp nào?',
        'Nhịp 2/3 hoặc 3/2',
        ['Nhịp 4/3', 'Nhịp 2/2', 'Nhịp 3/4'],
        'Mỗi dòng thơ năm chữ có năm tiếng, thường ngắt nhịp 2/3 hoặc 3/2.',
        'Thơ năm chữ',
        'comprehension'
      ),
      mq(
        'Bài thơ “Gặp lá cơm nếp” của Thanh Thảo thể hiện tình cảm gì?',
        'Nỗi nhớ mẹ, nhớ quê hương, đất nước của người lính xa nhà',
        ['Niềm vui được mùa của người nông dân', 'Tình yêu đôi lứa', 'Sự hối hận vì đã làm sai'],
        'Gặp lá cơm nếp trên đường hành quân, người lính nhớ mùi xôi mẹ nấu, từ đó nhớ quê hương, đất nước.',
        'Thơ',
        'application'
      ),
      mq(
        'Yếu tố Hán Việt “thiên” trong các từ “thiên nhiên”, “thiên thư” có nghĩa là gì?',
        'Trời',
        ['Nghìn', 'Dời đi', 'Nghiêng về'],
        'Trong “thiên nhiên”, “thiên thư” (sách trời), “thiên” có nghĩa là trời.',
        'Từ Hán Việt',
        'application'
      ),
      mq(
        'Một văn bản có tính mạch lạc khi nào?',
        'Các phần, các đoạn, các câu cùng hướng về một chủ đề và được sắp xếp theo trình tự hợp lí',
        ['Văn bản dùng thật nhiều từ ngữ hoa mĩ', 'Mỗi đoạn nói về một chủ đề khác nhau', 'Văn bản có độ dài trên một trang giấy'],
        'Mạch lạc đòi hỏi các phần trong văn bản thống nhất về chủ đề và được trình bày theo một trình tự rõ ràng, hợp lí.',
        'Mạch lạc văn bản',
        'application'
      ),
      mq(
        'Câu tục ngữ “Tấc đất tấc vàng” đề cao điều gì?',
        'Giá trị quý báu của đất đai',
        ['Giá trị của vàng bạc', 'Sự giàu có của người buôn bán', 'Cách đo đạc ruộng đất'],
        'Đất được so sánh với vàng để khẳng định đất đai rất quý, cần được trân trọng và sử dụng hiệu quả.',
        'Tục ngữ',
        'application'
      ),
      mq(
        'Phó từ “sẽ” trong câu “Ngày mai, lớp em sẽ đi tham quan.” bổ sung ý nghĩa gì cho động từ?',
        'Ý nghĩa thời gian (tương lai)',
        ['Ý nghĩa mức độ', 'Ý nghĩa phủ định', 'Ý nghĩa cầu khiến'],
        '“Sẽ” cho biết hành động “đi tham quan” diễn ra trong tương lai.',
        'Phó từ',
        'application'
      ),
      mq(
        'Đặc điểm nào KHÔNG phải của truyện khoa học viễn tưởng?',
        'Nhân vật luôn là loài vật được nhân hóa để răn dạy bài học đạo đức',
        [
          'Có những tưởng tượng dựa trên tri thức khoa học',
          'Thường đặt câu chuyện trong không gian, thời gian khác lạ như vũ trụ, đáy biển, tương lai',
          'Có thể dự báo về những phát minh khoa học',
        ],
        'Loài vật nhân hóa để răn dạy là đặc điểm của truyện ngụ ngôn, đồng thoại; truyện khoa học viễn tưởng dựa trên tưởng tượng khoa học.',
        'Truyện khoa học viễn tưởng',
        'advancedApplication'
      ),
      mq(
        'Câu ca dao “Lỗ mũi mười tám gánh lông / Chồng yêu chồng bảo râu rồng trời cho” sử dụng biện pháp tu từ nào để tạo tiếng cười?',
        'Nói quá',
        ['Nói giảm nói tránh', 'Ẩn dụ', 'Điệp ngữ'],
        'Việc lông mũi nhiều đến “mười tám gánh” là phóng đại nhằm tạo tiếng cười hài hước.',
        'Biện pháp tu từ',
        'advancedApplication'
      ),
    ],
  ],
  'Lớp 8': [
    [
      mq(
        'Tác giả của “Hịch tướng sĩ” là ai?',
        'Trần Quốc Tuấn',
        ['Lý Thường Kiệt', 'Nguyễn Trãi', 'Lý Công Uẩn'],
        '“Hịch tướng sĩ” do Hưng Đạo Vương Trần Quốc Tuấn viết trước cuộc kháng chiến chống quân Mông – Nguyên.',
        'Văn bản nghị luận',
        'comprehension'
      ),
      mq(
        'Bài thơ “Thu điếu” của Nguyễn Khuyến được viết theo thể thơ nào?',
        'Thất ngôn bát cú Đường luật',
        ['Thất ngôn tứ tuyệt Đường luật', 'Song thất lục bát', 'Thơ năm chữ'],
        '“Thu điếu” gồm tám câu, mỗi câu bảy chữ, tuân theo luật thơ Đường.',
        'Thơ Đường luật',
        'comprehension'
      ),
      mq(
        'Đoạn trích “Quang Trung đại phá quân Thanh” được trích từ tác phẩm nào?',
        'Hoàng Lê nhất thống chí',
        ['Truyền kì mạn lục', 'Lĩnh Nam chích quái', 'Thượng kinh kí sự'],
        'Đoạn trích thuộc hồi thứ mười bốn của “Hoàng Lê nhất thống chí” do Ngô gia văn phái sáng tác.',
        'Truyện lịch sử',
        'comprehension'
      ),
      mq(
        'Từ nào sau đây là từ tượng thanh?',
        'róc rách',
        ['lom khom', 'khẳng khiu', 'lênh khênh'],
        '“Róc rách” mô phỏng âm thanh của dòng nước; các từ còn lại gợi tả hình dáng nên là từ tượng hình.',
        'Từ tượng hình, từ tượng thanh',
        'application'
      ),
      mq(
        'Câu nào sau đây là câu cầu khiến?',
        'Các em hãy giữ trật tự!',
        ['Hôm nay trời đẹp quá!', 'Bạn đã làm bài tập chưa?', 'Em đang đọc sách.'],
        'Câu có từ “hãy” dùng để ra lệnh, yêu cầu người nghe thực hiện hành động nên là câu cầu khiến.',
        'Các kiểu câu',
        'application'
      ),
      mq(
        'Câu nào sau đây là câu phủ định?',
        'Em chưa bao giờ đến Huế.',
        ['Em đã đến Huế hai lần.', 'Huế là một thành phố đẹp.', 'Mùa hè này em sẽ đi Huế.'],
        'Câu có từ ngữ phủ định “chưa bao giờ” nhằm phủ nhận sự việc nên là câu phủ định.',
        'Câu khẳng định, câu phủ định',
        'application'
      ),
      mq(
        'Hai câu thơ “Lom khom dưới núi tiều vài chú / Lác đác bên sông chợ mấy nhà” (Bà Huyện Thanh Quan) sử dụng biện pháp tu từ nào?',
        'Đảo ngữ',
        ['Nói quá', 'Hoán dụ', 'Nhân hóa'],
        'Các từ láy “lom khom”, “lác đác” được đưa lên đầu câu để nhấn mạnh vẻ thưa thớt, hoang vắng của cảnh Đèo Ngang.',
        'Biện pháp tu từ',
        'application'
      ),
      mq(
        'Từ “những” trong câu “Nó ăn những hai bát cơm.” thuộc từ loại nào và có tác dụng gì?',
        'Trợ từ, nhấn mạnh số lượng là nhiều',
        ['Số từ, chỉ số lượng chính xác', 'Lượng từ, chỉ toàn thể sự vật', 'Thán từ, bộc lộ cảm xúc'],
        '“Những” ở đây đi kèm số lượng để nhấn mạnh, đánh giá việc ăn hai bát cơm là nhiều, nên là trợ từ.',
        'Trợ từ, thán từ',
        'application'
      ),
      mq(
        'Mục đích chính của Trần Quốc Tuấn khi viết “Hịch tướng sĩ” là gì?',
        'Khích lệ lòng yêu nước, kêu gọi tướng sĩ học tập binh pháp, sẵn sàng chống quân Mông – Nguyên',
        ['Kể lại chiến thắng Bạch Đằng', 'Ca ngợi vẻ đẹp của kinh thành Thăng Long', 'Tuyên bố độc lập sau khi đánh thắng giặc'],
        'Bài hịch vạch rõ tội ác của giặc, phê phán thái độ hưởng lạc và kêu gọi tướng sĩ luyện tập “Binh thư yếu lược” để đánh giặc.',
        'Văn bản nghị luận',
        'advancedApplication'
      ),
      mq(
        'Trong câu “Ôi, quê hương tôi đẹp quá!”, từ “Ôi” thuộc từ loại nào?',
        'Thán từ',
        ['Trợ từ', 'Phó từ', 'Quan hệ từ'],
        '“Ôi” dùng để bộc lộ cảm xúc của người nói, có thể tách riêng thành một bộ phận của câu nên là thán từ.',
        'Trợ từ, thán từ',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Truyện lịch sử “Lá cờ thêu sáu chữ vàng” là tác phẩm của nhà văn nào?',
        'Nguyễn Huy Tưởng',
        ['Tô Hoài', 'Kim Lân', 'Nguyễn Tuân'],
        '“Lá cờ thêu sáu chữ vàng” của Nguyễn Huy Tưởng kể về người anh hùng thiếu niên Trần Quốc Toản.',
        'Truyện lịch sử',
        'comprehension'
      ),
      mq(
        'Vở hài kịch “Trưởng giả học làm sang” là sáng tác của ai?',
        'Mô-li-e (Pháp)',
        ['Sếch-xpia (Anh)', 'Giuyn Véc-nơ (Pháp)', 'Ô. Hen-ri (Mỹ)'],
        '“Trưởng giả học làm sang” là vở hài kịch nổi tiếng của Mô-li-e, nhà viết kịch Pháp thế kỉ XVII.',
        'Hài kịch',
        'comprehension'
      ),
      mq(
        'Thể thơ thất ngôn tứ tuyệt Đường luật có đặc điểm nào?',
        'Bài thơ gồm bốn câu, mỗi câu bảy chữ',
        ['Bài thơ gồm tám câu, mỗi câu bảy chữ', 'Bài thơ gồm bốn câu, mỗi câu năm chữ', 'Các câu sáu chữ và tám chữ xen kẽ'],
        '“Tứ tuyệt” là bốn câu, “thất ngôn” là bảy chữ mỗi câu.',
        'Thơ Đường luật',
        'comprehension'
      ),
      mq(
        'Sáu chữ vàng trên lá cờ của Trần Quốc Toản là gì?',
        'Phá cường địch, báo hoàng ân',
        ['Đánh giặc Nguyên, giữ non sông', 'Sát Thát, cứu muôn dân', 'Trung quân, ái quốc, an dân'],
        'Trần Quốc Toản thêu sáu chữ “Phá cường địch, báo hoàng ân” (phá giặc mạnh, đền ơn vua) lên lá cờ.',
        'Truyện lịch sử',
        'application'
      ),
      mq(
        'Ông Giuốc-đanh trong “Trưởng giả học làm sang” bị chế giễu vì điều gì?',
        'Thói học đòi làm sang, muốn trở thành quý tộc một cách lố bịch',
        ['Tính keo kiệt, bủn xỉn', 'Sự hèn nhát trước kẻ thù', 'Thói lười biếng, không chịu làm việc'],
        'Ông Giuốc-đanh là trưởng giả giàu có nhưng ngu dốt, học đòi cách ăn mặc, cư xử của quý tộc nên trở nên lố bịch.',
        'Hài kịch',
        'application'
      ),
      mq(
        'Trong phương ngữ Nam Bộ, từ “má” tương ứng với từ toàn dân nào?',
        'Mẹ',
        ['Bà', 'Chị', 'Cô'],
        'Người Nam Bộ thường gọi mẹ là “má”; đây là từ ngữ địa phương.',
        'Từ ngữ địa phương',
        'application'
      ),
      mq(
        'Từ “ngỗng” với nghĩa “điểm 2” là biệt ngữ của tầng lớp nào?',
        'Học sinh, sinh viên',
        ['Nông dân', 'Thương nhân', 'Ngư dân'],
        'Học sinh, sinh viên gọi điểm 2 là “ngỗng” vì chữ số 2 có hình dáng giống con ngỗng; đây là biệt ngữ xã hội.',
        'Biệt ngữ xã hội',
        'application'
      ),
      mq(
        'Câu ca dao “Ai làm cho bể kia đầy / Cho ao kia cạn cho gầy cò con?” dùng câu hỏi nhằm mục đích gì?',
        'Bộc lộ cảm xúc, than thở về thân phận, không nhằm hỏi để được trả lời',
        ['Hỏi để biết ai đã làm đầy bể nước', 'Ra lệnh cho người khác làm cạn ao', 'Thông báo một sự việc mới xảy ra'],
        'Đây là câu hỏi tu từ, mượn hình ảnh con cò để than thở cho thân phận vất vả, khổ cực.',
        'Câu hỏi tu từ',
        'application'
      ),
      mq(
        'Nhan đề “Lặng lẽ Sa Pa” của Nguyễn Thành Long gợi ý nghĩa gì?',
        'Sa Pa lặng lẽ bề ngoài nhưng có những con người âm thầm làm việc, cống hiến cho đất nước',
        [
          'Sa Pa là nơi buồn tẻ, không có sức sống',
          'Sa Pa chỉ là nơi nghỉ mát yên tĩnh cho du khách',
          'Sa Pa là vùng đất bị bỏ hoang, không có người ở',
        ],
        'Đằng sau vẻ yên tĩnh của Sa Pa là những người như anh thanh niên khí tượng lặng lẽ làm việc vì đất nước.',
        'Truyện ngắn',
        'advancedApplication'
      ),
      mq(
        'Đoạn văn có câu chủ đề đặt ở cuối đoạn, các câu trước triển khai ý dẫn tới câu đó, được trình bày theo cách nào?',
        'Quy nạp',
        ['Diễn dịch', 'Song song', 'Phối hợp'],
        'Đoạn quy nạp đi từ các ý cụ thể rồi khái quát thành câu chủ đề ở cuối đoạn.',
        'Đoạn văn',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Văn bản “Tinh thần yêu nước của nhân dân ta” là của tác giả nào?',
        'Hồ Chí Minh',
        ['Phạm Văn Đồng', 'Võ Nguyên Giáp', 'Trường Chinh'],
        'Văn bản trích từ Báo cáo Chính trị của Chủ tịch Hồ Chí Minh tại Đại hội lần thứ II của Đảng năm 1951.',
        'Văn bản nghị luận',
        'comprehension'
      ),
      mq(
        'Bài thơ “Lễ xướng danh khoa Đinh Dậu” là của nhà thơ nào?',
        'Trần Tế Xương (Tú Xương)',
        ['Nguyễn Khuyến', 'Nguyễn Du', 'Hồ Xuân Hương'],
        '“Lễ xướng danh khoa Đinh Dậu” là bài thơ trào phúng của Tú Xương viết về khoa thi Hương năm 1897.',
        'Thơ trào phúng',
        'comprehension'
      ),
      mq(
        'Thơ trào phúng có mục đích chủ yếu là gì?',
        'Dùng tiếng cười để phê phán, châm biếm thói hư tật xấu và hiện tượng đáng cười trong xã hội',
        ['Ca ngợi vẻ đẹp của thiên nhiên', 'Kể lại các sự kiện lịch sử', 'Bày tỏ tình yêu đôi lứa'],
        'Thơ trào phúng dùng tiếng cười châm biếm, đả kích để phê phán những điều xấu xa, lố bịch.',
        'Thơ trào phúng',
        'comprehension'
      ),
      mq(
        'Câu “Tinh thần yêu nước cũng như các thứ của quý.” trong văn bản của Hồ Chí Minh sử dụng biện pháp tu từ nào?',
        'So sánh',
        ['Hoán dụ', 'Nói quá', 'Đảo ngữ'],
        'Tinh thần yêu nước được so sánh với “các thứ của quý” qua từ “như”, giúp khái niệm trừu tượng trở nên cụ thể.',
        'Biện pháp tu từ',
        'application'
      ),
      mq(
        'Bài thơ “Thu điếu” của Nguyễn Khuyến gieo vần gì?',
        'Vần “eo”',
        ['Vần “ang”', 'Vần “ơi”', 'Vần “inh”'],
        'Các tiếng cuối câu như “veo”, “teo”, “vèo”, “bèo” đều mang vần “eo”, gợi không gian thu nhỏ hẹp, tĩnh lặng.',
        'Thơ Đường luật',
        'application'
      ),
      mq(
        'Khi nói về các anh hùng liệt sĩ, từ nào phù hợp nhất để thay cho từ “chết”?',
        'hi sinh',
        ['toi mạng', 'qua đời vì bệnh', 'bỏ mạng'],
        '“Hi sinh” mang sắc thái trang trọng, thể hiện sự kính trọng đối với người chết vì lí tưởng cao đẹp.',
        'Sắc thái nghĩa của từ',
        'application'
      ),
      mq(
        'Câu “Trời sắp mưa rồi đấy!” nói với người đang phơi quần áo ngoài sân có hàm ý gì?',
        'Nhắc người nghe mau cất quần áo vào',
        ['Thông báo dự báo thời tiết ngày mai', 'Khen thời tiết hôm nay đẹp', 'Hỏi người nghe có thích mưa không'],
        'Trong ngữ cảnh này, câu nói chứa hàm ý nhắc nhở người nghe cất quần áo để tránh bị ướt.',
        'Nghĩa tường minh và hàm ý',
        'application'
      ),
      mq(
        'Trong câu “Có lẽ, ngày mai trời sẽ nắng.”, cụm từ “có lẽ” là thành phần gì?',
        'Thành phần tình thái',
        ['Thành phần gọi đáp', 'Thành phần cảm thán', 'Thành phần phụ chú'],
        '“Có lẽ” thể hiện cách nhìn, mức độ tin cậy của người nói đối với sự việc nên là thành phần tình thái.',
        'Thành phần biệt lập',
        'application'
      ),
      mq(
        'Tiếng cười trong bài “Lễ xướng danh khoa Đinh Dậu” chủ yếu nhắm vào điều gì?',
        'Cảnh trường thi nhốn nháo, mất trang nghiêm dưới thời thực dân nửa phong kiến',
        ['Sự lười học của các sĩ tử', 'Cảnh thiên nhiên mùa thu', 'Cuộc sống nghèo khó của nhà thơ'],
        'Tú Xương châm biếm cảnh quan sứ, bà đầm có mặt và sĩ tử lôi thôi, qua đó bày tỏ nỗi nhục mất nước.',
        'Thơ trào phúng',
        'advancedApplication'
      ),
      mq(
        'Câu “Sao bạn không thử hỏi cô giáo?” được dùng chủ yếu với mục đích gì?',
        'Đề nghị, khuyên bảo người nghe',
        ['Hỏi lí do để được giải thích', 'Bộc lộ sự ngạc nhiên', 'Thông báo một sự việc'],
        'Câu có hình thức nghi vấn nhưng được dùng với mục đích cầu khiến, khuyên người nghe đi hỏi cô giáo.',
        'Các kiểu câu',
        'advancedApplication'
      ),
    ],
  ],
  'Lớp 9': [
    [
      mq(
        '“Chuyện người con gái Nam Xương” của Nguyễn Dữ được in trong tập truyện nào?',
        'Truyền kì mạn lục',
        ['Hoàng Lê nhất thống chí', 'Lĩnh Nam chích quái', 'Vũ trung tùy bút'],
        'Truyện là một trong hai mươi truyện của “Truyền kì mạn lục” do Nguyễn Dữ viết bằng chữ Hán.',
        'Truyện truyền kì',
        'comprehension'
      ),
      mq(
        'Thể thơ song thất lục bát có đặc điểm nào?',
        'Mỗi khổ gồm hai câu bảy chữ tiếp theo là một cặp câu lục bát',
        ['Mỗi khổ gồm bốn câu bảy chữ', 'Chỉ gồm các câu sáu chữ và tám chữ xen kẽ', 'Mỗi câu có năm chữ, không hạn định số câu'],
        '“Song thất” là hai câu bảy chữ, “lục bát” là cặp câu sáu – tám; bốn câu hợp thành một khổ.',
        'Thơ song thất lục bát',
        'comprehension'
      ),
      mq(
        '“Truyện Kiều” của Nguyễn Du được viết bằng thể thơ nào?',
        'Lục bát',
        ['Song thất lục bát', 'Thất ngôn bát cú', 'Thơ tự do'],
        '“Truyện Kiều” gồm 3254 câu thơ lục bát, viết bằng chữ Nôm.',
        'Truyện thơ Nôm',
        'comprehension'
      ),
      mq(
        'Trong “Chuyện người con gái Nam Xương”, điều gì khiến Trương Sinh nghi ngờ vợ?',
        'Lời bé Đản nói có người cha đêm nào cũng đến, mẹ đi cũng đi, mẹ ngồi cũng ngồi',
        ['Lời mẹ Trương Sinh trước khi mất', 'Thư của hàng xóm gửi ra chiến trường', 'Vũ Nương không ra đón khi chàng trở về'],
        'Bé Đản ngây thơ chỉ cái bóng của mẹ trên vách và gọi là cha, khiến Trương Sinh vốn đa nghi nổi máu ghen.',
        'Truyện truyền kì',
        'application'
      ),
      mq(
        'Trong câu thơ “Sân Lai cách mấy nắng mưa” (Truyện Kiều), điển cố “sân Lai” được dùng để chỉ điều gì?',
        'Nơi cha mẹ ở, gợi lòng hiếu thảo của người con',
        ['Sân trường nơi Kiều học tập', 'Nơi Kiều gặp Kim Trọng', 'Lầu Ngưng Bích nơi Kiều bị giam'],
        'Điển cố gắn với Lão Lai tử, người con hiếu thảo làm trò vui cho cha mẹ; “sân Lai” chỉ nơi cha mẹ ở.',
        'Điển tích, điển cố',
        'application'
      ),
      mq(
        'Từ Hán Việt nào có yếu tố “gia” mang nghĩa là “nhà”?',
        'gia đình',
        ['gia tăng', 'gia vị', 'tham gia'],
        'Trong “gia đình”, “gia” nghĩa là nhà; trong các từ còn lại “gia” mang nghĩa là thêm vào.',
        'Từ Hán Việt',
        'application'
      ),
      mq(
        'Câu “Bác Hồ nói rằng không có gì quý hơn độc lập, tự do.” sử dụng cách dẫn nào?',
        'Dẫn gián tiếp',
        ['Dẫn trực tiếp', 'Vừa trực tiếp vừa gián tiếp', 'Không có lời dẫn'],
        'Lời của Bác được thuật lại sau từ “rằng”, không đặt trong dấu ngoặc kép nên là cách dẫn gián tiếp.',
        'Cách dẫn trực tiếp và gián tiếp',
        'application'
      ),
      mq(
        'Câu nào sau đây là câu ghép?',
        'Trời mưa to nên đường phố ngập nước.',
        ['Sáng nay, em đi học sớm.', 'Những bông hoa trong vườn nở rộ.', 'Lan và Hoa đều học giỏi.'],
        'Câu có hai cụm chủ – vị (“trời mưa to”, “đường phố ngập nước”) nối bằng quan hệ từ “nên” nên là câu ghép.',
        'Câu ghép',
        'application'
      ),
      mq(
        'Chi tiết Vũ Nương hiện về trên sông rồi biến mất ở cuối truyện có ý nghĩa gì?',
        'Vừa thể hiện ước mơ về lẽ công bằng của nhân dân, vừa khẳng định bi kịch không thể hàn gắn của nhân vật',
        ['Cho thấy Vũ Nương đã tha thứ và trở về sống hạnh phúc', 'Chứng minh Trương Sinh là người chồng tốt', 'Chỉ nhằm tạo không khí rùng rợn cho câu chuyện'],
        'Vũ Nương được giải oan nhưng không thể trở về trần gian, cho thấy hạnh phúc đã mất thì không thể tìm lại.',
        'Truyện truyền kì',
        'advancedApplication'
      ),
      mq(
        'Câu ca dao “Bà già đi chợ Cầu Đông / Bói xem một quẻ lấy chồng lợi chăng? / Thầy bói xem quẻ nói rằng: / Lợi thì có lợi nhưng răng không còn” sử dụng biện pháp tu từ nào?',
        'Chơi chữ',
        ['Nói giảm nói tránh', 'Hoán dụ', 'Liệt kê'],
        'Từ “lợi” được dùng đồng âm: “lợi” là lợi ích và “lợi” là phần nướu răng, tạo nên tiếng cười hóm hỉnh.',
        'Biện pháp tu từ',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Trong đoạn trích “Kiều ở lầu Ngưng Bích”, Thúy Kiều nhớ tới ai trước tiên?',
        'Kim Trọng',
        ['Thúy Vân', 'Hoạn Thư', 'Từ Hải'],
        'Kiều nhớ Kim Trọng trước (“Tưởng người dưới nguyệt chén đồng”), sau đó mới nhớ cha mẹ (“Xót người tựa cửa hôm mai”).',
        'Truyện thơ Nôm',
        'comprehension'
      ),
      mq(
        'Nhân vật thám tử nổi tiếng do nhà văn A. Cô-nan Đoi-lơ sáng tạo là ai?',
        'Sơ-lốc Hôm',
        ['Héc-quyn Poa-rô', 'Thuyền trưởng Nê-mô', 'Ác-xen Lu-panh'],
        'Sơ-lốc Hôm (Sherlock Holmes) là thám tử nổi tiếng trong loạt truyện trinh thám của Cô-nan Đoi-lơ.',
        'Truyện trinh thám',
        'comprehension'
      ),
      mq(
        'Vở bi kịch “Rô-mê-ô và Giu-li-ét” là sáng tác của ai?',
        'Sếch-xpia (Anh)',
        ['Mô-li-e (Pháp)', 'Gơ-tơ (Đức)', 'Pu-skin (Nga)'],
        '“Rô-mê-ô và Giu-li-ét” là bi kịch nổi tiếng của Uy-li-am Sếch-xpia, nhà viết kịch người Anh.',
        'Bi kịch',
        'comprehension'
      ),
      mq(
        'Đặc trưng cơ bản của truyện trinh thám là gì?',
        'Có vụ án bí ẩn và quá trình điều tra, suy luận logic để tìm ra sự thật',
        ['Nhân vật là loài vật được nhân hóa', 'Kể về nguồn gốc của các phong tục', 'Chủ yếu bộc lộ cảm xúc của người viết'],
        'Truyện trinh thám xoay quanh một vụ án, thám tử thu thập manh mối và suy luận để tìm ra thủ phạm.',
        'Truyện trinh thám',
        'application'
      ),
      mq(
        'Hai câu thơ “Cỏ non xanh tận chân trời / Cành lê trắng điểm một vài bông hoa” (Nguyễn Du) gợi bức tranh mùa xuân như thế nào?',
        'Tươi mới, khoáng đạt, trong trẻo',
        ['Ảm đạm, hiu hắt, buồn bã', 'Ồn ào, náo nhiệt, đông đúc', 'Khô cằn, héo úa, lạnh lẽo'],
        'Thảm cỏ non trải rộng tới chân trời cùng vài bông lê trắng tạo nên bức tranh xuân tinh khôi, đầy sức sống.',
        'Truyện thơ Nôm',
        'application'
      ),
      mq(
        'Câu thơ “Mai cốt cách, tuyết tinh thần” khi miêu tả chị em Thúy Kiều thể hiện bút pháp nghệ thuật nào?',
        'Bút pháp ước lệ tượng trưng',
        ['Bút pháp hiện thực chi tiết', 'Bút pháp trào phúng', 'Bút pháp kì ảo'],
        'Nguyễn Du lấy vẻ đẹp của hoa mai, tuyết để gợi cốt cách thanh tao, tâm hồn trong trắng của nhân vật.',
        'Truyện thơ Nôm',
        'application'
      ),
      mq(
        'Câu nào sau đây sử dụng cách dẫn trực tiếp?',
        'Cô giáo dặn: “Các em nhớ ôn bài thật kĩ.”',
        ['Cô giáo dặn chúng em phải ôn bài thật kĩ.', 'Cô giáo nói rằng ngày mai lớp sẽ kiểm tra.', 'Chúng em hứa với cô sẽ học chăm chỉ.'],
        'Lời của cô được giữ nguyên, đặt sau dấu hai chấm và trong dấu ngoặc kép nên là cách dẫn trực tiếp.',
        'Cách dẫn trực tiếp và gián tiếp',
        'application'
      ),
      mq(
        'Yếu tố Hán Việt “thiên” trong cụm từ “thiên lí mã” có nghĩa là gì?',
        'Nghìn',
        ['Trời', 'Dời đi', 'Nghiêng lệch'],
        '“Thiên lí mã” là ngựa chạy nghìn dặm; “thiên” ở đây nghĩa là nghìn.',
        'Từ Hán Việt',
        'application'
      ),
      mq(
        'Kết thúc của một vở bi kịch thường có đặc điểm gì?',
        'Nhân vật chính gặp thất bại, đau khổ hoặc cái chết, gợi nỗi xót thương và suy ngẫm',
        ['Mọi nhân vật đều đoàn tụ vui vẻ', 'Kết thúc bằng tiếng cười chế giễu nhân vật', 'Luôn có phép màu giúp nhân vật thoát nạn'],
        'Bi kịch thể hiện xung đột không thể hóa giải, nhân vật chính thường chịu kết cục đau thương, như Rô-mê-ô và Giu-li-ét.',
        'Bi kịch',
        'advancedApplication'
      ),
      mq(
        'Cặp quan hệ từ nào phù hợp nhất để điền vào câu: “___ em chăm chỉ học tập ___ em đạt kết quả cao.”?',
        'Vì … nên …',
        ['Tuy … nhưng …', 'Mặc dù … nhưng …', 'Hay … hay …'],
        'Hai vế có quan hệ nguyên nhân – kết quả nên dùng cặp quan hệ từ “Vì … nên …”.',
        'Câu ghép',
        'advancedApplication'
      ),
    ],
    [
      mq(
        '“Truyện Kiều” của Nguyễn Du còn có tên gọi khác là gì?',
        'Đoạn trường tân thanh',
        ['Truyền kì mạn lục', 'Chinh phụ ngâm', 'Cung oán ngâm khúc'],
        'Nguyễn Du đặt tên tác phẩm là “Đoạn trường tân thanh” (tiếng kêu mới đứt ruột), sau quen gọi là “Truyện Kiều”.',
        'Truyện thơ Nôm',
        'comprehension'
      ),
      mq(
        'Bài thơ “Khóc Dương Khuê” là sáng tác của ai?',
        'Nguyễn Khuyến',
        ['Trần Tế Xương', 'Nguyễn Du', 'Nguyễn Đình Chiểu'],
        'Nguyễn Khuyến viết “Khóc Dương Khuê” bằng thể song thất lục bát để khóc người bạn thân Dương Khuê.',
        'Thơ song thất lục bát',
        'comprehension'
      ),
      mq(
        'Truyện truyền kì có đặc điểm nổi bật nào?',
        'Kết hợp yếu tố hiện thực với yếu tố kì ảo, hoang đường',
        ['Chỉ kể những sự việc có thật trong lịch sử', 'Nhân vật đều là loài vật biết nói', 'Chủ yếu dùng tiếng cười để phê phán'],
        'Truyện truyền kì đan xen thế giới thực và thế giới kì ảo để phản ánh hiện thực và gửi gắm ước mơ.',
        'Truyện truyền kì',
        'comprehension'
      ),
      mq(
        'Bản diễn Nôm “Chinh phụ ngâm” (tương truyền của Đoàn Thị Điểm) được viết theo thể thơ nào?',
        'Song thất lục bát',
        ['Lục bát', 'Thất ngôn bát cú', 'Thơ tự do'],
        'Nguyên tác chữ Hán của Đặng Trần Côn được diễn Nôm bằng thể song thất lục bát, rất phù hợp để diễn tả nỗi buồn triền miên.',
        'Thơ song thất lục bát',
        'application'
      ),
      mq(
        'Tập truyện “Liêu trai chí dị”, nguồn của truyện “Dế chọi”, là của tác giả nào?',
        'Bồ Tùng Linh',
        ['La Quán Trung', 'Ngô Thừa Ân', 'Tào Tuyết Cần'],
        '“Liêu trai chí dị” là tập truyện truyền kì nổi tiếng của Bồ Tùng Linh, nhà văn Trung Quốc thời Thanh.',
        'Truyện truyền kì',
        'application'
      ),
      mq(
        'Yếu tố Hán Việt “phi” trong từ “phi cơ” có nghĩa là gì?',
        'Bay',
        ['Không, chẳng', 'Vợ vua', 'Màu đỏ'],
        '“Phi cơ” là máy bay, trong đó “phi” nghĩa là bay, “cơ” là máy.',
        'Từ Hán Việt',
        'application'
      ),
      mq(
        'Các vế trong câu ghép “Tuy trời mưa to nhưng chúng em vẫn đến trường đúng giờ.” có quan hệ gì?',
        'Quan hệ tương phản (nhượng bộ)',
        ['Quan hệ nguyên nhân – kết quả', 'Quan hệ điều kiện – kết quả', 'Quan hệ bổ sung'],
        'Cặp quan hệ từ “Tuy … nhưng …” biểu thị sự tương phản giữa hoàn cảnh và kết quả.',
        'Câu ghép',
        'application'
      ),
      mq(
        'Điển cố “Tái ông thất mã” thường được dùng để nói điều gì?',
        'Trong cái rủi có thể có cái may, họa phúc khó lường',
        ['Phải chăm sóc ngựa cẩn thận', 'Người già thường hay quên', 'Mất của thì phải đi tìm ngay'],
        'Ông già ở biên ải mất ngựa nhưng sau đó ngựa lại dẫn ngựa tốt về, ý nói may rủi luôn đan xen.',
        'Điển tích, điển cố',
        'application'
      ),
      mq(
        'Bố cục nào hợp lí cho bài nghị luận về một vấn đề cần giải quyết, ví dụ rác thải nhựa?',
        'Nêu vấn đề – phân tích thực trạng, nguyên nhân, tác hại – đề xuất giải pháp – khẳng định lại vấn đề',
        [
          'Kể lại một câu chuyện – miêu tả nhân vật – nêu kết thúc',
          'Liệt kê số liệu – vẽ sơ đồ – kết thúc ngay',
          'Đề xuất giải pháp – nêu vấn đề – không cần kết luận',
        ],
        'Bài nghị luận về vấn đề cần giải quyết cần nêu vấn đề, phân tích rõ, đề xuất giải pháp khả thi và kết luận.',
        'Nghị luận xã hội',
        'advancedApplication'
      ),
      mq(
        'Việc Vũ Nương gieo mình xuống sông Hoàng Giang trong “Chuyện người con gái Nam Xương” thể hiện điều gì?',
        'Bi kịch của người phụ nữ bị nghi oan, đồng thời tố cáo chế độ nam quyền bất công',
        ['Sự yếu đuối, thiếu bản lĩnh của Vũ Nương', 'Mong muốn được đi tìm chồng ở phương xa', 'Một tai nạn bất ngờ khi đi qua sông'],
        'Vũ Nương chọn cái chết để chứng minh sự trong sạch, cho thấy số phận oan nghiệt của người phụ nữ trong xã hội phong kiến.',
        'Truyện truyền kì',
        'advancedApplication'
      ),
    ],
  ],
};
