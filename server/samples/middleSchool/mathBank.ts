import { MiddleSchoolBank, mq } from './shared';

export const MIDDLE_MATH_BANK: MiddleSchoolBank = {
  'Lớp 6': [
    [
      mq(
        'Số nào sau đây là số nguyên tố?',
        '13',
        ['15', '21', '1'],
        '13 chỉ có hai ước là 1 và 13 nên là số nguyên tố; $15 = 3 \\cdot 5$, $21 = 3 \\cdot 7$, còn 1 không phải số nguyên tố.',
        'Số tự nhiên',
        'comprehension',
        [
          '15 chia hết cho 3 và 5 nên có nhiều hơn hai ước, là hợp số.',
          '21 chia hết cho 3 và 7 nên là hợp số.',
          '1 chỉ có một ước nên không phải số nguyên tố cũng không phải hợp số.',
        ]
      ),
      mq(
        'Phân số nào sau đây bằng phân số $\\frac{2}{3}$?',
        '$\\frac{8}{12}$',
        ['$\\frac{4}{9}$', '$\\frac{3}{2}$', '$\\frac{6}{8}$'],
        'Nhân cả tử và mẫu của $\\frac{2}{3}$ với 4 ta được $\\frac{8}{12}$.',
        'Phân số',
        'comprehension',
        [
          '$\\frac{4}{9}$ nhân tử với 2 nhưng nhân mẫu với 3, không cùng một số nên không bằng $\\frac{2}{3}$.',
          '$\\frac{3}{2}$ là phân số nghịch đảo của $\\frac{2}{3}$, lớn hơn 1.',
          '$\\frac{6}{8}$ rút gọn được $\\frac{3}{4}$, khác $\\frac{2}{3}$.',
        ]
      ),
      mq(
        'Hình nào sau đây có bốn cạnh bằng nhau và bốn góc vuông?',
        'Hình vuông',
        ['Hình chữ nhật', 'Hình thoi', 'Hình thang cân'],
        'Hình vuông có bốn cạnh bằng nhau và bốn góc vuông; hình chữ nhật chỉ có bốn góc vuông, hình thoi chỉ có bốn cạnh bằng nhau.',
        'Hình học trực quan',
        'comprehension'
      ),
      mq(
        'Kết quả của phép tính $2^3 \\cdot 2^2$ là',
        '$32$',
        ['$64$', '$16$', '$4^5$'],
        'Nhân hai lũy thừa cùng cơ số: $2^3 \\cdot 2^2 = 2^{3+2} = 2^5 = 32$.',
        'Số tự nhiên',
        'application'
      ),
      mq(
        'Ước chung lớn nhất của 24 và 36 là',
        '12',
        ['6', '72', '4'],
        '$24 = 2^3 \\cdot 3$, $36 = 2^2 \\cdot 3^2$ nên ƯCLN(24, 36) $= 2^2 \\cdot 3 = 12$.',
        'Số tự nhiên',
        'application'
      ),
      mq(
        'Kết quả của phép tính $\\frac{1}{2} + \\frac{1}{3}$ là',
        '$\\frac{5}{6}$',
        ['$\\frac{2}{5}$', '$\\frac{1}{5}$', '$\\frac{2}{6}$'],
        'Quy đồng mẫu: $\\frac{1}{2} + \\frac{1}{3} = \\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$.',
        'Phân số',
        'application'
      ),
      mq(
        'Làm tròn số $3{,}146$ đến hàng phần trăm ta được',
        '$3{,}15$',
        ['$3{,}14$', '$3{,}1$', '$3{,}2$'],
        'Chữ số hàng phần nghìn là 6 $\\geq 5$ nên tăng chữ số hàng phần trăm thêm 1: $3{,}146 \\approx 3{,}15$.',
        'Số thập phân',
        'application'
      ),
      mq(
        'Một hình chữ nhật có chiều dài 8 cm, chiều rộng 5 cm. Chu vi hình chữ nhật đó là',
        '26 cm',
        ['40 cm', '13 cm', '20 cm'],
        'Chu vi hình chữ nhật: $2 \\cdot (8 + 5) = 26$ (cm).',
        'Hình học trực quan',
        'application'
      ),
      mq(
        'Số học sinh của một lớp khi xếp hàng 2, hàng 3, hàng 4 đều vừa đủ. Biết số học sinh trong khoảng từ 30 đến 40. Số học sinh của lớp đó là',
        '36',
        ['24', '32', '48'],
        'Số học sinh là bội chung của 2, 3, 4; BCNN(2, 3, 4) = 12, bội của 12 trong khoảng từ 30 đến 40 là 36.',
        'Số tự nhiên',
        'advancedApplication'
      ),
      mq(
        'Một cửa hàng có 40 kg gạo, buổi sáng bán $\\frac{1}{4}$ số gạo, buổi chiều bán $\\frac{2}{3}$ số gạo còn lại. Cửa hàng còn lại bao nhiêu ki-lô-gam gạo?',
        '10 kg',
        ['20 kg', '30 kg', '5 kg'],
        'Buổi sáng bán $40 \\cdot \\frac{1}{4} = 10$ kg, còn 30 kg; buổi chiều bán $30 \\cdot \\frac{2}{3} = 20$ kg, nên còn lại $30 - 20 = 10$ kg.',
        'Phân số',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Trong các số sau, số nào chia hết cho cả 2 và 5?',
        '130',
        ['125', '132', '215'],
        'Số chia hết cho cả 2 và 5 có chữ số tận cùng là 0, nên chọn 130.',
        'Số tự nhiên',
        'comprehension'
      ),
      mq(
        'Số đối của số nguyên $-7$ là',
        '$7$',
        ['$-7$', '$0$', '$\\frac{1}{7}$'],
        'Số đối của $-7$ là $7$ vì $(-7) + 7 = 0$.',
        'Số nguyên',
        'comprehension'
      ),
      mq(
        'Hình vuông có bao nhiêu trục đối xứng?',
        '4',
        ['2', '1', '8'],
        'Hình vuông có 4 trục đối xứng: hai đường chéo và hai đường thẳng đi qua trung điểm các cặp cạnh đối.',
        'Hình học trực quan',
        'comprehension'
      ),
      mq(
        'Kết quả của phép tính $(-15) + 8$ là',
        '$-7$',
        ['$7$', '$-23$', '$23$'],
        'Cộng hai số nguyên khác dấu: $(-15) + 8 = -(15 - 8) = -7$.',
        'Số nguyên',
        'application'
      ),
      mq(
        'Bội chung nhỏ nhất của 6 và 8 là',
        '24',
        ['48', '2', '14'],
        '$6 = 2 \\cdot 3$, $8 = 2^3$ nên BCNN(6, 8) $= 2^3 \\cdot 3 = 24$.',
        'Số tự nhiên',
        'application'
      ),
      mq(
        'Kết quả của phép tính $2{,}5 \\cdot 0{,}4$ là',
        '$1$',
        ['$10$', '$0{,}1$', '$2{,}9$'],
        '$2{,}5 \\cdot 0{,}4 = 1{,}00 = 1$.',
        'Số thập phân',
        'application'
      ),
      mq(
        'Tìm $x$, biết $x + \\frac{1}{4} = \\frac{3}{4}$.',
        '$x = \\frac{1}{2}$',
        ['$x = 1$', '$x = \\frac{3}{16}$', '$x = \\frac{1}{4}$'],
        '$x = \\frac{3}{4} - \\frac{1}{4} = \\frac{2}{4} = \\frac{1}{2}$.',
        'Phân số',
        'application'
      ),
      mq(
        'Diện tích hình thoi có hai đường chéo dài 6 cm và 10 cm là',
        '30 cm²',
        ['60 cm²', '16 cm²', '32 cm²'],
        'Diện tích hình thoi bằng nửa tích hai đường chéo: $\\frac{6 \\cdot 10}{2} = 30$ (cm²).',
        'Hình học trực quan',
        'application'
      ),
      mq(
        'Bạn An có 120 000 đồng, An dùng 40% số tiền để mua sách. Số tiền còn lại của An là',
        '72 000 đồng',
        ['48 000 đồng', '80 000 đồng', '40 000 đồng'],
        'Số tiền mua sách là $120\\,000 \\cdot 40\\% = 48\\,000$ đồng, nên còn lại $120\\,000 - 48\\,000 = 72\\,000$ đồng.',
        'Số thập phân',
        'advancedApplication'
      ),
      mq(
        'Nhiệt độ lúc 6 giờ sáng ở Sa Pa là $-3^\\circ$C, đến 12 giờ trưa nhiệt độ tăng thêm $10^\\circ$C. Nhiệt độ lúc 12 giờ trưa là',
        '$7^\\circ$C',
        ['$13^\\circ$C', '$-13^\\circ$C', '$-7^\\circ$C'],
        'Nhiệt độ lúc 12 giờ trưa là $(-3) + 10 = 7$ ($^\\circ$C).',
        'Số nguyên',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Phân tích số 60 ra thừa số nguyên tố ta được',
        '$2^2 \\cdot 3 \\cdot 5$',
        ['$2 \\cdot 3 \\cdot 10$', '$2^2 \\cdot 15$', '$2 \\cdot 3^2 \\cdot 5$'],
        '$60 = 4 \\cdot 15 = 2^2 \\cdot 3 \\cdot 5$, trong đó 2, 3, 5 đều là số nguyên tố.',
        'Số tự nhiên',
        'comprehension'
      ),
      mq(
        'Rút gọn phân số $\\frac{18}{24}$ về phân số tối giản ta được',
        '$\\frac{3}{4}$',
        ['$\\frac{9}{12}$', '$\\frac{6}{8}$', '$\\frac{2}{3}$'],
        'ƯCLN(18, 24) = 6, chia cả tử và mẫu cho 6 được $\\frac{3}{4}$.',
        'Phân số',
        'comprehension'
      ),
      mq(
        'Hai đường thẳng phân biệt có nhiều nhất bao nhiêu điểm chung?',
        '1',
        ['0', '2', 'Vô số'],
        'Hai đường thẳng phân biệt hoặc song song (không có điểm chung) hoặc cắt nhau tại đúng một điểm.',
        'Những hình hình học cơ bản',
        'comprehension'
      ),
      mq(
        'Giá trị của biểu thức $48 : 4 \\cdot 3 - 5$ là',
        '31',
        ['$-1$', '36', '43'],
        'Thực hiện nhân chia từ trái sang phải rồi mới trừ: $48 : 4 = 12$, $12 \\cdot 3 = 36$, $36 - 5 = 31$.',
        'Số tự nhiên',
        'application'
      ),
      mq(
        'Kết quả của phép tính $\\frac{3}{5} \\cdot \\frac{10}{9}$ là',
        '$\\frac{2}{3}$',
        ['$\\frac{13}{14}$', '$\\frac{3}{2}$', '$\\frac{1}{3}$'],
        '$\\frac{3}{5} \\cdot \\frac{10}{9} = \\frac{30}{45} = \\frac{2}{3}$.',
        'Phân số',
        'application'
      ),
      mq(
        'Giá trị $\\frac{2}{5}$ của 35 là',
        '14',
        ['7', '70', '$87{,}5$'],
        'Tìm giá trị phân số của một số: $35 \\cdot \\frac{2}{5} = 14$.',
        'Phân số',
        'application'
      ),
      mq(
        'Kết quả của phép tính $(-4) \\cdot (-6) + (-10)$ là',
        '$14$',
        ['$-34$', '$34$', '$-14$'],
        '$(-4) \\cdot (-6) = 24$, sau đó $24 + (-10) = 14$.',
        'Số nguyên',
        'application'
      ),
      mq(
        'Cho điểm M nằm giữa hai điểm A và B, biết AM = 3 cm, AB = 8 cm. Độ dài đoạn thẳng MB là',
        '5 cm',
        ['11 cm', '4 cm', '24 cm'],
        'Vì M nằm giữa A và B nên AM + MB = AB, suy ra MB = 8 − 3 = 5 (cm).',
        'Những hình hình học cơ bản',
        'application'
      ),
      mq(
        'Một thửa ruộng hình chữ nhật dài 25 m, rộng 16 m. Mỗi mét vuông thu hoạch được $0{,}6$ kg thóc. Cả thửa ruộng thu được bao nhiêu ki-lô-gam thóc?',
        '240 kg',
        ['400 kg', '$49{,}2$ kg', '2 400 kg'],
        'Diện tích thửa ruộng là $25 \\cdot 16 = 400$ (m²), số thóc thu được là $400 \\cdot 0{,}6 = 240$ (kg).',
        'Hình học trực quan',
        'advancedApplication'
      ),
      mq(
        'Cô giáo có 84 quyển vở và 120 chiếc bút bi, muốn chia đều vào các phần quà sao cho số vở và số bút ở mỗi phần đều như nhau. Có thể chia được nhiều nhất bao nhiêu phần quà?',
        '12',
        ['6', '24', '840'],
        'Số phần quà nhiều nhất là ƯCLN(84, 120); $84 = 2^2 \\cdot 3 \\cdot 7$, $120 = 2^3 \\cdot 3 \\cdot 5$ nên ƯCLN $= 2^2 \\cdot 3 = 12$.',
        'Số tự nhiên',
        'advancedApplication'
      ),
    ],
  ],
  'Lớp 7': [
    [
      mq(
        'Số nào sau đây là số hữu tỉ âm?',
        '$-\\frac{2}{3}$',
        ['$\\frac{-3}{-5}$', '$0$', '$\\frac{1}{4}$'],
        '$-\\frac{2}{3} < 0$ nên là số hữu tỉ âm; $\\frac{-3}{-5} = \\frac{3}{5} > 0$, còn 0 không là số hữu tỉ dương cũng không âm.',
        'Số hữu tỉ',
        'comprehension'
      ),
      mq(
        'Số nào sau đây là số vô tỉ?',
        '$\\sqrt{2}$',
        ['$\\sqrt{9}$', '$0{,}25$', '$-\\frac{1}{3}$'],
        '$\\sqrt{2}$ là số thập phân vô hạn không tuần hoàn nên là số vô tỉ; $\\sqrt{9} = 3$, $0{,}25$ và $-\\frac{1}{3}$ đều là số hữu tỉ.',
        'Số thực',
        'comprehension'
      ),
      mq(
        'Tổng số đo ba góc trong một tam giác bằng',
        '$180^\\circ$',
        ['$90^\\circ$', '$360^\\circ$', '$120^\\circ$'],
        'Theo định lí tổng ba góc trong tam giác, tổng số đo ba góc của mọi tam giác bằng $180^\\circ$.',
        'Tam giác bằng nhau',
        'comprehension'
      ),
      mq(
        'Kết quả của phép tính $\\frac{-2}{3} + \\frac{1}{6}$ là',
        '$-\\frac{1}{2}$',
        ['$-\\frac{1}{3}$', '$\\frac{1}{2}$', '$-\\frac{5}{6}$'],
        '$\\frac{-2}{3} + \\frac{1}{6} = \\frac{-4}{6} + \\frac{1}{6} = \\frac{-3}{6} = -\\frac{1}{2}$.',
        'Số hữu tỉ',
        'application'
      ),
      mq(
        'Tìm $x$ trong tỉ lệ thức $\\frac{x}{4} = \\frac{6}{8}$.',
        '$x = 3$',
        ['$x = 12$', '$x = 2$', '$x = \\frac{16}{3}$'],
        'Từ tỉ lệ thức ta có $8x = 4 \\cdot 6 = 24$, suy ra $x = 3$.',
        'Tỉ lệ thức',
        'application'
      ),
      mq(
        'Giá trị tuyệt đối $|-3{,}5|$ bằng',
        '$3{,}5$',
        ['$-3{,}5$', '$0$', '$\\pm 3{,}5$'],
        'Giá trị tuyệt đối của một số âm là số đối của nó: $|-3{,}5| = 3{,}5$.',
        'Số thực',
        'application'
      ),
      mq(
        'Cho tam giác ABC có $\\widehat{A} = 70^\\circ$, $\\widehat{B} = 50^\\circ$. Số đo góc C là',
        '$60^\\circ$',
        ['$120^\\circ$', '$80^\\circ$', '$110^\\circ$'],
        '$\\widehat{C} = 180^\\circ - 70^\\circ - 50^\\circ = 60^\\circ$.',
        'Tam giác bằng nhau',
        'application'
      ),
      mq(
        'Điểm kiểm tra môn Toán của 5 bạn lần lượt là 7; 8; 6; 9; 10. Điểm trung bình của 5 bạn là',
        '8',
        ['7', '9', '40'],
        'Điểm trung bình: $(7 + 8 + 6 + 9 + 10) : 5 = 40 : 5 = 8$.',
        'Thống kê',
        'application'
      ),
      mq(
        'Ba lớp 7A, 7B, 7C trồng được tổng cộng 120 cây, số cây của ba lớp tỉ lệ với 3; 4; 5. Số cây lớp 7C trồng được là',
        '50 cây',
        ['30 cây', '40 cây', '60 cây'],
        'Theo tính chất dãy tỉ số bằng nhau: $\\frac{a}{3} = \\frac{b}{4} = \\frac{c}{5} = \\frac{120}{12} = 10$, nên lớp 7C trồng $5 \\cdot 10 = 50$ cây.',
        'Tỉ lệ thức',
        'advancedApplication'
      ),
      mq(
        'Hai đường thẳng song song a và b bị cắt bởi đường thẳng c. Biết một góc trong cùng phía có số đo $65^\\circ$. Góc trong cùng phía còn lại có số đo là',
        '$115^\\circ$',
        ['$65^\\circ$', '$25^\\circ$', '$90^\\circ$'],
        'Hai góc trong cùng phía tạo bởi hai đường thẳng song song thì bù nhau: $180^\\circ - 65^\\circ = 115^\\circ$.',
        'Góc và đường thẳng song song',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Số đối của số hữu tỉ $\\frac{-5}{7}$ là',
        '$\\frac{5}{7}$',
        ['$\\frac{-5}{7}$', '$\\frac{7}{5}$', '$-\\frac{7}{5}$'],
        'Số đối của $\\frac{-5}{7}$ là $\\frac{5}{7}$ vì tổng của chúng bằng 0.',
        'Số hữu tỉ',
        'comprehension'
      ),
      mq(
        'Hai góc đối đỉnh thì',
        'Bằng nhau',
        ['Bù nhau', 'Phụ nhau', 'Kề bù'],
        'Theo tính chất hai góc đối đỉnh: hai góc đối đỉnh thì bằng nhau.',
        'Góc và đường thẳng song song',
        'comprehension'
      ),
      mq(
        'Từ đẳng thức $a \\cdot d = b \\cdot c$ (với $a, b, c, d \\neq 0$), tỉ lệ thức nào sau đây đúng?',
        '$\\frac{a}{b} = \\frac{c}{d}$',
        ['$\\frac{a}{c} = \\frac{d}{b}$', '$\\frac{a}{d} = \\frac{b}{c}$', '$\\frac{b}{a} = \\frac{c}{d}$'],
        'Tỉ lệ thức $\\frac{a}{b} = \\frac{c}{d}$ tương đương với $a \\cdot d = b \\cdot c$; các tỉ lệ thức còn lại cho các đẳng thức khác.',
        'Tỉ lệ thức',
        'comprehension'
      ),
      mq(
        'Giá trị của $\\left(\\frac{1}{2}\\right)^3$ là',
        '$\\frac{1}{8}$',
        ['$\\frac{3}{2}$', '$\\frac{1}{6}$', '$\\frac{3}{8}$'],
        '$\\left(\\frac{1}{2}\\right)^3 = \\frac{1^3}{2^3} = \\frac{1}{8}$.',
        'Số hữu tỉ',
        'application'
      ),
      mq(
        'Kết quả của phép tính $\\sqrt{49} - \\sqrt{16}$ là',
        '$3$',
        ['$\\sqrt{33}$', '$11$', '$33$'],
        '$\\sqrt{49} = 7$, $\\sqrt{16} = 4$ nên $\\sqrt{49} - \\sqrt{16} = 7 - 4 = 3$.',
        'Số thực',
        'application'
      ),
      mq(
        'Cho $x$ và $y$ là hai đại lượng tỉ lệ thuận, khi $x = 2$ thì $y = 10$. Khi $x = 5$ thì $y$ bằng',
        '25',
        ['4', '50', '13'],
        'Hệ số tỉ lệ $k = \\frac{10}{2} = 5$, nên $y = 5x = 5 \\cdot 5 = 25$.',
        'Đại lượng tỉ lệ',
        'application'
      ),
      mq(
        'Cho tam giác ABC và tam giác DEF có AB = DE, $\\widehat{B} = \\widehat{E}$, BC = EF. Hai tam giác này bằng nhau theo trường hợp',
        'Cạnh – góc – cạnh',
        ['Cạnh – cạnh – cạnh', 'Góc – cạnh – góc', 'Cạnh huyền – góc nhọn'],
        'Hai cặp cạnh bằng nhau và góc xen giữa ($\\widehat{B} = \\widehat{E}$) bằng nhau nên hai tam giác bằng nhau theo trường hợp cạnh – góc – cạnh.',
        'Tam giác bằng nhau',
        'application'
      ),
      mq(
        'Cho tam giác ABC cân tại A có $\\widehat{A} = 40^\\circ$. Số đo góc B là',
        '$70^\\circ$',
        ['$40^\\circ$', '$140^\\circ$', '$50^\\circ$'],
        'Tam giác cân tại A nên $\\widehat{B} = \\widehat{C} = \\frac{180^\\circ - 40^\\circ}{2} = 70^\\circ$.',
        'Tam giác bằng nhau',
        'application'
      ),
      mq(
        '6 công nhân làm xong một công việc trong 10 ngày. Nếu có 15 công nhân (năng suất như nhau) thì làm xong công việc đó trong bao nhiêu ngày?',
        '4 ngày',
        ['25 ngày', '9 ngày', '5 ngày'],
        'Số công nhân và số ngày là hai đại lượng tỉ lệ nghịch: $6 \\cdot 10 = 15 \\cdot x$, suy ra $x = 4$ ngày.',
        'Đại lượng tỉ lệ',
        'advancedApplication'
      ),
      mq(
        'Một chiếc áo giá 250 000 đồng được giảm giá 20%, sau đó giảm tiếp 10% trên giá mới. Giá cuối cùng của chiếc áo là',
        '180 000 đồng',
        ['175 000 đồng', '200 000 đồng', '225 000 đồng'],
        'Sau lần giảm thứ nhất: $250\\,000 \\cdot 0{,}8 = 200\\,000$ đồng; sau lần giảm thứ hai: $200\\,000 \\cdot 0{,}9 = 180\\,000$ đồng.',
        'Số hữu tỉ',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Số thập phân vô hạn tuần hoàn $0{,}(3)$ viết dưới dạng phân số là',
        '$\\frac{1}{3}$',
        ['$\\frac{3}{10}$', '$\\frac{3}{100}$', '$\\frac{1}{30}$'],
        '$0{,}(3) = 0{,}333\\ldots = \\frac{3}{9} = \\frac{1}{3}$.',
        'Số thực',
        'comprehension'
      ),
      mq(
        'Trong một tam giác, cạnh đối diện với góc lớn hơn là',
        'Cạnh lớn hơn',
        ['Cạnh nhỏ hơn', 'Cạnh bằng nhau', 'Không xác định được'],
        'Theo quan hệ giữa góc và cạnh đối diện trong tam giác: cạnh đối diện với góc lớn hơn là cạnh lớn hơn.',
        'Quan hệ giữa các yếu tố trong tam giác',
        'comprehension'
      ),
      mq(
        'Biểu đồ nào thích hợp nhất để biểu diễn tỉ lệ phần trăm các thành phần trong một tổng thể?',
        'Biểu đồ hình quạt tròn',
        ['Biểu đồ đoạn thẳng', 'Biểu đồ tranh', 'Bảng thống kê'],
        'Biểu đồ hình quạt tròn biểu diễn tỉ lệ phần trăm của từng phần so với toàn thể; biểu đồ đoạn thẳng dùng để thể hiện sự thay đổi theo thời gian.',
        'Thống kê',
        'comprehension'
      ),
      mq(
        'Kết quả của phép tính $(-0{,}5) \\cdot 1{,}2 + 0{,}6$ là',
        '$0$',
        ['$1{,}2$', '$-1{,}2$', '$0{,}06$'],
        '$(-0{,}5) \\cdot 1{,}2 = -0{,}6$, sau đó $-0{,}6 + 0{,}6 = 0$.',
        'Số hữu tỉ',
        'application'
      ),
      mq(
        'Tìm $x$, biết $2x - \\frac{1}{3} = \\frac{5}{3}$.',
        '$x = 1$',
        ['$x = 2$', '$x = \\frac{2}{3}$', '$x = \\frac{4}{3}$'],
        '$2x = \\frac{5}{3} + \\frac{1}{3} = 2$, suy ra $x = 1$.',
        'Số hữu tỉ',
        'application'
      ),
      mq(
        'Bộ ba độ dài nào sau đây có thể là độ dài ba cạnh của một tam giác?',
        '3 cm, 4 cm, 6 cm',
        ['2 cm, 3 cm, 5 cm', '1 cm, 2 cm, 4 cm', '3 cm, 3 cm, 7 cm'],
        'Theo bất đẳng thức tam giác, tổng hai cạnh bất kì phải lớn hơn cạnh còn lại: $3 + 4 > 6$; các bộ khác có $2 + 3 = 5$, $1 + 2 < 4$, $3 + 3 < 7$.',
        'Quan hệ giữa các yếu tố trong tam giác',
        'application'
      ),
      mq(
        'Giá trị của biểu thức $3x^2 - 2x + 1$ tại $x = -1$ là',
        '$6$',
        ['$2$', '$0$', '$-4$'],
        'Thay $x = -1$: $3 \\cdot (-1)^2 - 2 \\cdot (-1) + 1 = 3 + 2 + 1 = 6$.',
        'Biểu thức đại số',
        'application'
      ),
      mq(
        'Cho $\\widehat{xOy} = 80^\\circ$, tia Ot là tia phân giác của góc đó. Số đo góc $\\widehat{xOt}$ là',
        '$40^\\circ$',
        ['$80^\\circ$', '$160^\\circ$', '$100^\\circ$'],
        'Tia phân giác chia góc thành hai góc bằng nhau: $\\widehat{xOt} = 80^\\circ : 2 = 40^\\circ$.',
        'Góc và đường thẳng song song',
        'application'
      ),
      mq(
        'Tìm hai số $x, y$ biết $\\frac{x}{2} = \\frac{y}{5}$ và $y - x = 12$.',
        '$x = 8, y = 20$',
        ['$x = 20, y = 8$', '$x = 4, y = 16$', '$x = 24, y = 60$'],
        'Theo tính chất dãy tỉ số bằng nhau: $\\frac{x}{2} = \\frac{y}{5} = \\frac{y - x}{5 - 2} = \\frac{12}{3} = 4$, nên $x = 8$, $y = 20$.',
        'Tỉ lệ thức',
        'advancedApplication'
      ),
      mq(
        'Gieo một con xúc xắc cân đối một lần. Xác suất để mặt xuất hiện có số chấm là số nguyên tố là',
        '$\\frac{1}{2}$',
        ['$\\frac{1}{3}$', '$\\frac{2}{3}$', '$\\frac{1}{6}$'],
        'Có 3 mặt có số chấm là số nguyên tố (2, 3, 5) trong 6 mặt đồng khả năng, nên xác suất là $\\frac{3}{6} = \\frac{1}{2}$.',
        'Biến cố và xác suất',
        'advancedApplication'
      ),
    ],
  ],
  'Lớp 8': [
    [
      mq(
        'Bậc của đa thức $x^3y + 2xy^2 - 5$ là',
        '4',
        ['3', '2', '6'],
        'Hạng tử $x^3y$ có bậc $3 + 1 = 4$ là bậc cao nhất trong đa thức, nên đa thức có bậc 4.',
        'Đa thức',
        'comprehension'
      ),
      mq(
        'Khai triển $(a + b)^2$ ta được',
        '$a^2 + 2ab + b^2$',
        ['$a^2 + b^2$', '$a^2 + ab + b^2$', '$a^2 - 2ab + b^2$'],
        'Theo hằng đẳng thức bình phương của một tổng: $(a + b)^2 = a^2 + 2ab + b^2$.',
        'Hằng đẳng thức',
        'comprehension'
      ),
      mq(
        'Phương trình nào sau đây là phương trình bậc nhất một ẩn?',
        '$2x - 3 = 0$',
        ['$x^2 - 1 = 0$', '$\\frac{1}{x} + 2 = 0$', '$0x + 5 = 0$'],
        'Phương trình bậc nhất một ẩn có dạng $ax + b = 0$ với $a \\neq 0$; $2x - 3 = 0$ có $a = 2 \\neq 0$.',
        'Phương trình bậc nhất',
        'comprehension'
      ),
      mq(
        'Thu gọn tích $(2x + 1)(x - 3)$ ta được',
        '$2x^2 - 5x - 3$',
        ['$2x^2 - 7x - 3$', '$2x^2 - 5x + 3$', '$2x^2 - 3$'],
        '$(2x + 1)(x - 3) = 2x^2 - 6x + x - 3 = 2x^2 - 5x - 3$.',
        'Đa thức',
        'application'
      ),
      mq(
        'Phân tích đa thức $x^2 - 9$ thành nhân tử ta được',
        '$(x - 3)(x + 3)$',
        ['$(x - 3)^2$', '$(x - 9)(x + 1)$', '$(x + 3)^2$'],
        'Dùng hằng đẳng thức hiệu hai bình phương: $x^2 - 9 = x^2 - 3^2 = (x - 3)(x + 3)$.',
        'Hằng đẳng thức',
        'application'
      ),
      mq(
        'Nghiệm của phương trình $3x - 7 = 2x + 5$ là',
        '$x = 12$',
        ['$x = -2$', '$x = 2$', '$x = \\frac{12}{5}$'],
        'Chuyển vế: $3x - 2x = 5 + 7$, suy ra $x = 12$.',
        'Phương trình bậc nhất',
        'application'
      ),
      mq(
        'Một tam giác vuông có hai cạnh góc vuông dài 6 cm và 8 cm. Độ dài cạnh huyền là',
        '10 cm',
        ['14 cm', '100 cm', '$2\\sqrt{7}$ cm'],
        'Theo định lí Pythagore, cạnh huyền bằng $\\sqrt{6^2 + 8^2} = \\sqrt{100} = 10$ (cm).',
        'Định lí Pythagore',
        'application'
      ),
      mq(
        'Rút gọn phân thức $\\frac{x^2 - 4}{x + 2}$ (với $x \\neq -2$) ta được',
        '$x - 2$',
        ['$x + 2$', '$x^2 - 2$', '$x - 4$'],
        '$\\frac{x^2 - 4}{x + 2} = \\frac{(x - 2)(x + 2)}{x + 2} = x - 2$.',
        'Phân thức đại số',
        'application'
      ),
      mq(
        'Một người đi xe máy từ A đến B với vận tốc 40 km/h, lúc về đi với vận tốc 30 km/h nên thời gian về nhiều hơn thời gian đi 30 phút. Quãng đường AB dài',
        '60 km',
        ['120 km', '30 km', '70 km'],
        'Gọi quãng đường là $x$ (km), ta có $\\frac{x}{30} - \\frac{x}{40} = \\frac{1}{2}$, tức $\\frac{x}{120} = \\frac{1}{2}$, suy ra $x = 60$.',
        'Phương trình bậc nhất',
        'advancedApplication'
      ),
      mq(
        'Cho tam giác ABC có D thuộc AB, E thuộc AC sao cho DE // BC. Biết AD = 2 cm, DB = 3 cm, AE = 4 cm. Độ dài EC là',
        '6 cm',
        ['1,5 cm', '10 cm', '$\\frac{8}{3}$ cm'],
        'Theo định lí Thalès: $\\frac{AD}{DB} = \\frac{AE}{EC}$, tức $\\frac{2}{3} = \\frac{4}{EC}$, suy ra $EC = 6$ (cm).',
        'Định lí Thalès',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Đơn thức nào sau đây đồng dạng với đơn thức $3x^2y$?',
        '$-5x^2y$',
        ['$3xy^2$', '$3x^2y^2$', '$3x^3y$'],
        'Hai đơn thức đồng dạng có hệ số khác 0 và cùng phần biến; $-5x^2y$ có cùng phần biến $x^2y$.',
        'Đa thức',
        'comprehension'
      ),
      mq(
        'Tứ giác có các cạnh đối song song là hình gì?',
        'Hình bình hành',
        ['Hình thang vuông', 'Hình diều', 'Tứ giác lồi bất kì'],
        'Theo định nghĩa, hình bình hành là tứ giác có các cạnh đối song song.',
        'Tứ giác',
        'comprehension'
      ),
      mq(
        'Hàm số nào sau đây là hàm số bậc nhất?',
        '$y = 2x - 1$',
        ['$y = x^2 + 1$', '$y = \\frac{1}{x}$', '$y = 0x + 3$'],
        'Hàm số bậc nhất có dạng $y = ax + b$ với $a \\neq 0$; $y = 2x - 1$ có $a = 2 \\neq 0$.',
        'Hàm số bậc nhất',
        'comprehension'
      ),
      mq(
        'Tính nhanh $101^2 - 1$ ta được',
        '10 200',
        ['10 000', '10 201', '10 100'],
        'Dùng hiệu hai bình phương: $101^2 - 1 = (101 - 1)(101 + 1) = 100 \\cdot 102 = 10\\,200$.',
        'Hằng đẳng thức',
        'application'
      ),
      mq(
        'Khai triển $(x - 2)^3$ ta được',
        '$x^3 - 6x^2 + 12x - 8$',
        ['$x^3 - 8$', '$x^3 - 6x^2 - 12x - 8$', '$x^3 + 6x^2 + 12x + 8$'],
        'Lập phương của một hiệu: $(x - 2)^3 = x^3 - 3 \\cdot x^2 \\cdot 2 + 3 \\cdot x \\cdot 2^2 - 2^3 = x^3 - 6x^2 + 12x - 8$.',
        'Hằng đẳng thức',
        'application'
      ),
      mq(
        'Kết quả của phép tính $\\frac{x}{x - 1} - \\frac{1}{x - 1}$ (với $x \\neq 1$) là',
        '$1$',
        ['$x$', '$\\frac{x + 1}{x - 1}$', '$0$'],
        'Hai phân thức cùng mẫu: $\\frac{x - 1}{x - 1} = 1$.',
        'Phân thức đại số',
        'application'
      ),
      mq(
        'Đồ thị hàm số $y = 2x + 3$ cắt trục tung tại điểm',
        '$(0; 3)$',
        ['$(3; 0)$', '$(0; 2)$', '$\\left(-\\frac{3}{2}; 0\\right)$'],
        'Giao điểm với trục tung có hoành độ $x = 0$, khi đó $y = 2 \\cdot 0 + 3 = 3$.',
        'Hàm số bậc nhất',
        'application'
      ),
      mq(
        'Một hình chữ nhật có chiều dài 12 cm, chiều rộng 5 cm. Độ dài đường chéo của hình chữ nhật là',
        '13 cm',
        ['17 cm', '$\\sqrt{119}$ cm', '169 cm'],
        'Theo định lí Pythagore, đường chéo bằng $\\sqrt{12^2 + 5^2} = \\sqrt{169} = 13$ (cm).',
        'Định lí Pythagore',
        'application'
      ),
      mq(
        'Tìm $m$ để đường thẳng $y = (m - 1)x + 2$ song song với đường thẳng $y = 3x - 1$.',
        '$m = 4$',
        ['$m = 3$', '$m = 2$', '$m = -2$'],
        'Hai đường thẳng song song khi hệ số góc bằng nhau và tung độ gốc khác nhau: $m - 1 = 3$ và $2 \\neq -1$, suy ra $m = 4$.',
        'Hàm số bậc nhất',
        'advancedApplication'
      ),
      mq(
        'Giá trị nhỏ nhất của biểu thức $x^2 - 4x + 7$ là',
        '$3$',
        ['$7$', '$2$', '$-4$'],
        '$x^2 - 4x + 7 = (x - 2)^2 + 3 \\geq 3$, dấu bằng xảy ra khi $x = 2$, nên giá trị nhỏ nhất là 3.',
        'Hằng đẳng thức',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Điều kiện xác định của phân thức $\\frac{3}{x - 5}$ là',
        '$x \\neq 5$',
        ['$x \\neq -5$', '$x \\neq 0$', '$x \\neq 3$'],
        'Phân thức xác định khi mẫu khác 0: $x - 5 \\neq 0$, tức $x \\neq 5$.',
        'Phân thức đại số',
        'comprehension'
      ),
      mq(
        'Hình bình hành có hai đường chéo vuông góc với nhau là',
        'Hình thoi',
        ['Hình chữ nhật', 'Hình thang cân', 'Hình thang vuông'],
        'Dấu hiệu nhận biết: hình bình hành có hai đường chéo vuông góc với nhau là hình thoi.',
        'Tứ giác',
        'comprehension'
      ),
      mq(
        'Đường trung bình của tam giác thì',
        'Song song với cạnh thứ ba và bằng nửa cạnh ấy',
        ['Vuông góc với cạnh thứ ba', 'Song song với cạnh thứ ba và bằng cạnh ấy', 'Bằng hai lần cạnh thứ ba'],
        'Theo tính chất đường trung bình của tam giác: nó song song với cạnh thứ ba và bằng nửa cạnh ấy.',
        'Định lí Thalès',
        'comprehension'
      ),
      mq(
        'Phân tích đa thức $x^3 - 2x^2 + x$ thành nhân tử ta được',
        '$x(x - 1)^2$',
        ['$x(x + 1)^2$', '$x(x^2 - 2x)$', '$(x - 1)^3$'],
        'Đặt nhân tử chung rồi dùng hằng đẳng thức: $x^3 - 2x^2 + x = x(x^2 - 2x + 1) = x(x - 1)^2$.',
        'Hằng đẳng thức',
        'application'
      ),
      mq(
        'Nghiệm của phương trình $\\frac{x - 1}{2} = \\frac{x + 2}{3}$ là',
        '$x = 7$',
        ['$x = 1$', '$x = -7$', '$x = 5$'],
        'Nhân hai vế với 6: $3(x - 1) = 2(x + 2)$, tức $3x - 3 = 2x + 4$, suy ra $x = 7$.',
        'Phương trình bậc nhất',
        'application'
      ),
      mq(
        'Kết quả của phép tính $\\frac{x + 1}{x} \\cdot \\frac{x^2}{x^2 - 1}$ (với $x \\neq 0$, $x \\neq \\pm 1$) là',
        '$\\frac{x}{x - 1}$',
        ['$\\frac{x}{x + 1}$', '$\\frac{1}{x - 1}$', '$x$'],
        '$\\frac{x + 1}{x} \\cdot \\frac{x^2}{(x - 1)(x + 1)} = \\frac{x}{x - 1}$ sau khi rút gọn $x + 1$ và $x$.',
        'Phân thức đại số',
        'application'
      ),
      mq(
        'Một hình thoi có hai đường chéo dài 6 cm và 8 cm. Độ dài cạnh của hình thoi là',
        '5 cm',
        ['10 cm', '7 cm', '14 cm'],
        'Hai đường chéo hình thoi vuông góc tại trung điểm mỗi đường, nên cạnh bằng $\\sqrt{3^2 + 4^2} = 5$ (cm).',
        'Tứ giác',
        'application'
      ),
      mq(
        'Điểm nào sau đây thuộc đồ thị hàm số $y = -3x + 5$?',
        '$(2; -1)$',
        ['$(1; 8)$', '$(-1; 2)$', '$(0; -3)$'],
        'Thay $x = 2$: $y = -3 \\cdot 2 + 5 = -1$, nên điểm $(2; -1)$ thuộc đồ thị.',
        'Hàm số bậc nhất',
        'application'
      ),
      mq(
        'Một mảnh đất hình chữ nhật có chu vi 56 m, chiều dài hơn chiều rộng 4 m. Diện tích mảnh đất là',
        '192 m²',
        ['224 m²', '180 m²', '56 m²'],
        'Nửa chu vi là 28 m; gọi chiều rộng là $x$ thì $x + (x + 4) = 28$, suy ra $x = 12$, chiều dài 16 m, diện tích $12 \\cdot 16 = 192$ (m²).',
        'Phương trình bậc nhất',
        'advancedApplication'
      ),
      mq(
        'Bóng của một cột điện trên mặt đất dài 6 m. Cùng thời điểm đó, một chiếc cọc cao 1,5 m cắm vuông góc với mặt đất có bóng dài 1 m. Chiều cao của cột điện là',
        '9 m',
        ['4 m', '6 m', '7,5 m'],
        'Chiều cao vật tỉ lệ với độ dài bóng (hai tam giác đồng dạng): $\\frac{h}{6} = \\frac{1{,}5}{1}$, suy ra $h = 9$ (m).',
        'Định lí Thalès',
        'advancedApplication'
      ),
    ],
  ],
  'Lớp 9': [
    [
      mq(
        'Căn bậc hai số học của 81 là',
        '9',
        ['$-9$', '$\\pm 9$', '$40{,}5$'],
        'Căn bậc hai số học của 81 là số không âm có bình phương bằng 81, tức là 9.',
        'Căn bậc hai',
        'comprehension'
      ),
      mq(
        'Cặp số nào sau đây là nghiệm của phương trình $2x + y = 5$?',
        '$(1; 3)$',
        ['$(3; 1)$', '$(2; 2)$', '$(0; -5)$'],
        'Thay $x = 1$, $y = 3$: $2 \\cdot 1 + 3 = 5$, thỏa mãn phương trình.',
        'Hệ phương trình',
        'comprehension'
      ),
      mq(
        'Cho tam giác ABC vuông tại A. Khi đó $\\sin B$ bằng',
        '$\\frac{AC}{BC}$',
        ['$\\frac{AB}{BC}$', '$\\frac{AC}{AB}$', '$\\frac{AB}{AC}$'],
        '$\\sin B$ bằng cạnh đối của góc B chia cho cạnh huyền: $\\sin B = \\frac{AC}{BC}$.',
        'Hệ thức lượng trong tam giác vuông',
        'comprehension'
      ),
      mq(
        'Nghiệm của hệ gồm hai phương trình $x + y = 5$ và $x - y = 1$ là',
        '$(3; 2)$',
        ['$(2; 3)$', '$(4; 1)$', '$(6; -1)$'],
        'Cộng hai phương trình: $2x = 6$, suy ra $x = 3$, khi đó $y = 5 - 3 = 2$.',
        'Hệ phương trình',
        'application'
      ),
      mq(
        'Rút gọn biểu thức $\\sqrt{12} + \\sqrt{27}$ ta được',
        '$5\\sqrt{3}$',
        ['$\\sqrt{39}$', '$6\\sqrt{3}$', '$13\\sqrt{3}$'],
        '$\\sqrt{12} = 2\\sqrt{3}$, $\\sqrt{27} = 3\\sqrt{3}$ nên tổng bằng $5\\sqrt{3}$.',
        'Căn bậc hai',
        'application'
      ),
      mq(
        'Nghiệm của bất phương trình $2x - 3 > 5$ là',
        '$x > 4$',
        ['$x < 4$', '$x > 1$', '$x > 8$'],
        '$2x > 5 + 3 = 8$, chia hai vế cho 2 (số dương) được $x > 4$.',
        'Bất phương trình',
        'application'
      ),
      mq(
        'Tập nghiệm của phương trình $x^2 - 5x + 6 = 0$ là',
        '$\\{2; 3\\}$',
        ['$\\{-2; -3\\}$', '$\\{1; 6\\}$', '$\\{-1; 6\\}$'],
        '$x^2 - 5x + 6 = (x - 2)(x - 3) = 0$ nên $x = 2$ hoặc $x = 3$.',
        'Phương trình bậc hai',
        'application'
      ),
      mq(
        'Cho hàm số $y = 2x^2$. Giá trị của $y$ tại $x = -3$ là',
        '$18$',
        ['$-18$', '$36$', '$-12$'],
        '$y = 2 \\cdot (-3)^2 = 2 \\cdot 9 = 18$.',
        'Hàm số y = ax^2',
        'application'
      ),
      mq(
        'Gọi $x_1, x_2$ là hai nghiệm của phương trình $x^2 - 7x + 3 = 0$. Giá trị của $x_1^2 + x_2^2$ là',
        '$43$',
        ['$55$', '$49$', '$46$'],
        'Theo định lí Viète, $x_1 + x_2 = 7$, $x_1 x_2 = 3$, nên $x_1^2 + x_2^2 = 7^2 - 2 \\cdot 3 = 43$.',
        'Định lí Viète',
        'advancedApplication'
      ),
      mq(
        'Một chiếc thang dài 5 m dựa vào tường, chân thang cách chân tường 2,5 m. Góc tạo bởi thang và mặt đất là',
        '$60^\\circ$',
        ['$30^\\circ$', '$45^\\circ$', '$90^\\circ$'],
        'Gọi $\\alpha$ là góc giữa thang và mặt đất, ta có $\\cos \\alpha = \\frac{2{,}5}{5} = \\frac{1}{2}$, nên $\\alpha = 60^\\circ$.',
        'Hệ thức lượng trong tam giác vuông',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Biểu thức $\\sqrt{x - 3}$ xác định khi',
        '$x \\geq 3$',
        ['$x > 3$', '$x \\leq 3$', '$x \\geq -3$'],
        'Biểu thức dưới dấu căn phải không âm: $x - 3 \\geq 0$, tức $x \\geq 3$.',
        'Căn bậc hai',
        'comprehension'
      ),
      mq(
        'Góc nội tiếp chắn nửa đường tròn có số đo bằng',
        '$90^\\circ$',
        ['$180^\\circ$', '$45^\\circ$', '$60^\\circ$'],
        'Góc nội tiếp bằng nửa số đo cung bị chắn; nửa đường tròn có số đo $180^\\circ$ nên góc nội tiếp bằng $90^\\circ$.',
        'Đường tròn',
        'comprehension'
      ),
      mq(
        'Với $a > 0$, đồ thị hàm số $y = ax^2$ có đặc điểm nào sau đây?',
        'Nằm phía trên trục hoành và nhận trục tung làm trục đối xứng',
        [
          'Nằm phía dưới trục hoành và nhận trục tung làm trục đối xứng',
          'Nằm phía trên trục hoành và nhận trục hoành làm trục đối xứng',
          'Là một đường thẳng đi qua gốc tọa độ',
        ],
        'Đồ thị $y = ax^2$ là parabol đỉnh O, nhận trục Oy làm trục đối xứng; khi $a > 0$ đồ thị nằm phía trên trục hoành.',
        'Hàm số y = ax^2',
        'comprehension'
      ),
      mq(
        'Nghiệm của bất phương trình $-3x + 6 \\leq 0$ là',
        '$x \\geq 2$',
        ['$x \\leq 2$', '$x \\geq -2$', '$x \\leq -2$'],
        '$-3x \\leq -6$, chia hai vế cho $-3$ (số âm) và đổi chiều bất đẳng thức được $x \\geq 2$.',
        'Bất phương trình',
        'application'
      ),
      mq(
        'Giá trị của biểu thức $\\sqrt{(2 - \\sqrt{5})^2}$ là',
        '$\\sqrt{5} - 2$',
        ['$2 - \\sqrt{5}$', '$2 + \\sqrt{5}$', '$1$'],
        '$\\sqrt{A^2} = |A|$, mà $2 - \\sqrt{5} < 0$ nên $\\sqrt{(2 - \\sqrt{5})^2} = \\sqrt{5} - 2$.',
        'Căn bậc hai',
        'application'
      ),
      mq(
        'Độ dài của đường tròn có bán kính 5 cm là',
        '$10\\pi$ cm',
        ['$25\\pi$ cm', '$5\\pi$ cm', '$20\\pi$ cm'],
        'Độ dài đường tròn $C = 2\\pi R = 2\\pi \\cdot 5 = 10\\pi$ (cm).',
        'Đường tròn',
        'application'
      ),
      mq(
        'Phương trình $x^2 - 4x + m = 0$ có nghiệm kép khi',
        '$m = 4$',
        ['$m = -4$', '$m = 16$', '$m = 2$'],
        'Phương trình có nghiệm kép khi $\\Delta\' = (-2)^2 - m = 4 - m = 0$, tức $m = 4$.',
        'Phương trình bậc hai',
        'application'
      ),
      mq(
        'Cho tam giác ABC vuông tại A có BC = 10 cm, $\\widehat{B} = 30^\\circ$. Độ dài cạnh AC là',
        '5 cm',
        ['$5\\sqrt{3}$ cm', '10 cm', '20 cm'],
        '$AC = BC \\cdot \\sin B = 10 \\cdot \\sin 30^\\circ = 10 \\cdot \\frac{1}{2} = 5$ (cm).',
        'Hệ thức lượng trong tam giác vuông',
        'application'
      ),
      mq(
        'Hai số có tổng bằng 12 và tích bằng 35 là',
        '5 và 7',
        ['3 và 9', '4 và 8', '6 và 6'],
        'Hai số là nghiệm của phương trình $t^2 - 12t + 35 = 0$, có hai nghiệm $t = 5$ và $t = 7$.',
        'Định lí Viète',
        'advancedApplication'
      ),
      mq(
        'Một mảnh vườn hình chữ nhật có chiều dài hơn chiều rộng 3 m và diện tích bằng 70 m². Chiều rộng của mảnh vườn là',
        '7 m',
        ['10 m', '5 m', '14 m'],
        'Gọi chiều rộng là $x$ (m, $x > 0$), ta có $x(x + 3) = 70$ hay $x^2 + 3x - 70 = 0$, giải được $x = 7$ (loại $x = -10$).',
        'Phương trình bậc hai',
        'advancedApplication'
      ),
    ],
    [
      mq(
        'Phương trình nào sau đây là phương trình bậc hai một ẩn?',
        '$3x^2 - 2x + 1 = 0$',
        ['$2x - 1 = 0$', '$x^3 + x = 0$', '$0x^2 + 3x - 2 = 0$'],
        'Phương trình bậc hai một ẩn có dạng $ax^2 + bx + c = 0$ với $a \\neq 0$; $3x^2 - 2x + 1 = 0$ có $a = 3 \\neq 0$.',
        'Phương trình bậc hai',
        'comprehension'
      ),
      mq(
        'Đường thẳng và đường tròn (O; R) cắt nhau tại hai điểm phân biệt khi khoảng cách $d$ từ tâm O đến đường thẳng thỏa mãn',
        '$d < R$',
        ['$d = R$', '$d > R$', '$d = 2R$'],
        'Đường thẳng cắt đường tròn tại hai điểm khi $d < R$; tiếp xúc khi $d = R$; không giao nhau khi $d > R$.',
        'Đường tròn',
        'comprehension'
      ),
      mq(
        'Giá trị của $\\tan 45^\\circ$ là',
        '$1$',
        ['$\\frac{\\sqrt{2}}{2}$', '$\\sqrt{3}$', '$0$'],
        'Trong tam giác vuông cân, hai cạnh góc vuông bằng nhau nên $\\tan 45^\\circ = 1$.',
        'Hệ thức lượng trong tam giác vuông',
        'comprehension'
      ),
      mq(
        'Nghiệm của hệ gồm hai phương trình $2x + y = 7$ và $x - y = 2$ là',
        '$(3; 1)$',
        ['$(1; 3)$', '$(2; 3)$', '$(3; -1)$'],
        'Cộng hai phương trình: $3x = 9$, suy ra $x = 3$, khi đó $y = x - 2 = 1$.',
        'Hệ phương trình',
        'application'
      ),
      mq(
        'Trục căn thức ở mẫu của biểu thức $\\frac{6}{\\sqrt{3}}$ ta được',
        '$2\\sqrt{3}$',
        ['$3\\sqrt{2}$', '$6\\sqrt{3}$', '$\\frac{\\sqrt{3}}{2}$'],
        '$\\frac{6}{\\sqrt{3}} = \\frac{6\\sqrt{3}}{3} = 2\\sqrt{3}$.',
        'Căn bậc hai',
        'application'
      ),
      mq(
        'Đồ thị hàm số $y = ax^2$ đi qua điểm $A(2; 8)$. Giá trị của $a$ là',
        '$2$',
        ['$4$', '$\\frac{1}{2}$', '$16$'],
        'Thay tọa độ điểm A: $8 = a \\cdot 2^2 = 4a$, suy ra $a = 2$.',
        'Hàm số y = ax^2',
        'application'
      ),
      mq(
        'Tổng và tích hai nghiệm của phương trình $x^2 - 6x + 5 = 0$ lần lượt là',
        '$6$ và $5$',
        ['$-6$ và $5$', '$5$ và $6$', '$6$ và $-5$'],
        'Theo định lí Viète: $x_1 + x_2 = -\\frac{b}{a} = 6$, $x_1 x_2 = \\frac{c}{a} = 5$.',
        'Định lí Viète',
        'application'
      ),
      mq(
        'Diện tích hình quạt tròn bán kính 6 cm, ứng với cung $60^\\circ$ là',
        '$6\\pi$ cm²',
        ['$36\\pi$ cm²', '$2\\pi$ cm²', '$12\\pi$ cm²'],
        '$S = \\frac{\\pi R^2 n}{360} = \\frac{\\pi \\cdot 36 \\cdot 60}{360} = 6\\pi$ (cm²).',
        'Đường tròn',
        'application'
      ),
      mq(
        'Mua 3 quyển vở và 2 cây bút hết 32 000 đồng; mua 2 quyển vở và 3 cây bút hết 28 000 đồng. Giá một quyển vở là',
        '8 000 đồng',
        ['4 000 đồng', '6 000 đồng', '12 000 đồng'],
        'Gọi giá vở, bút (nghìn đồng) là $v, b$: $3v + 2b = 32$, $2v + 3b = 28$; giải hệ được $v = 8$, $b = 4$.',
        'Hệ phương trình',
        'advancedApplication'
      ),
      mq(
        'Giá trị nguyên lớn nhất của $x$ thỏa mãn bất phương trình $\\frac{x - 1}{3} - \\frac{x}{2} > 1$ là',
        '$-9$',
        ['$-8$', '$-7$', '$8$'],
        'Nhân hai vế với 6: $2(x - 1) - 3x > 6$, tức $-x > 8$, nên $x < -8$; số nguyên lớn nhất thỏa mãn là $-9$.',
        'Bất phương trình',
        'advancedApplication'
      ),
    ],
  ],
};
