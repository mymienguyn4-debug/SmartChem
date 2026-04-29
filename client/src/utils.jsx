import React, { useState } from 'react';
import { Zap, BookOpen, CheckCircle2, ShieldAlert, Bot, Activity, Zap as EnergyIcon, Star, Clock, Shield } from 'lucide-react';

const playSound = (type) => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  const now = ctx.currentTime;

  if (type === 'click') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'success') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(500, now);
    osc.frequency.exponentialRampToValueAtTime(1000, now + 0.2);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'fail') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(50, now + 0.4);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  } else if (type === 'victory') {
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now + i * 0.1);
      g.gain.setValueAtTime(0.1, now + i * 0.1);
      g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.5);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + i * 0.1);
      o.stop(now + i * 0.1 + 0.5);
    });
  }
};

// 2. HỆ THỐNG DỮ LIỆU ĐÃ CẬP NHẬT (FULL DATA)
// ==========================================
const MOCK_DATA = {
  lessons: [
    {
      id: 1,
      title: "Bài 1: Thành phần nguyên tử",
      theoryText: `I. CÁC LOẠI HẠT CẤU TẠO NÊN NGUYÊN TỬ:
Mô hình nguyên tử:

Mọi vật thể đều được tạo nên từ các chất và mọi chất được tạo nên từ các nguyên tử. Nguyên tử là những hạt vô cùng bé bao gồm: 
- Hạt nhân ở tâm của nguyên tử chứa các proton mang điện tích dương và các neutron không mang điện tích (trừ trường hợp của  ).
- Vỏ nguyên tử chứa electron mang điện tích âm, chuyển động rất nhanh xung quanh hạt nhân.
Lịch sử tìm ra các loại hạt:
1. Electron (e) - 1897
Người phát hiện: Joseph John Thomson (J.J. Thomson) – Nhà vật lý người Anh.
Thí nghiệm: Năm 1897, khi nghiên cứu tia âm cực (cathode rays), Thomson nhận thấy các tia này bị lệch trong điện trường và từ trường.
Kết luận: Ông kết luận rằng tia âm cực gồm các hạt siêu nhỏ, mang điện tích âm và là thành phần của mọi vật chất. Sau này, G.J. Stoney đặt tên cho chúng là electron. 
2. Proton (p) - 1919
Người phát hiện: Ernest Rutherford – Nhà vật lý người New Zealand (làm việc tại Anh).
Thí nghiệm: Năm 1917-1919, Rutherford bắn phá hạt nhân khí Nitơ bằng các hạt alpha và quan sát thấy sự phát xạ của một hạt hạ nguyên tử mới. 
Kết luận: Ông nhận ra đây là hạt nhân của nguyên tử Hydro và gọi nó là "proton" (năm 1920). Proton mang điện tích dương và là thành phần cơ bản của hạt nhân nguyên tử. 
3. Neutron (n) - 1932
Người phát hiện: James Chadwick – Nhà vật lý người Anh, học trò của Rutherford.
Thí nghiệm: Năm 1932, Chadwick bắn phá beryllium (Be) bằng các hạt alpha. Ông phát hiện ra một loại bức xạ mới có khả năng xuyên thấu cao, không mang điện tích (un-charged). 
Kết luận: Dựa trên khối lượng và tính chất, ông kết luận đây là hạt không mang điện nằm trong hạt nhân, gọi là "neutron". Khám phá này đã giúp hoàn thiện mô hình cấu tạo hạt nhân nguyên tử. 

1. Khối lượng:
Khối lượng của nguyên tử vô cùng nhỏ, để biểu thị khối lượng nguyên tử, các hạt cơ bản người ta dùng đơn vị khối lượng nguyên tử là amu (atomic mass unit).
1amu = 1,66.10^-24
Trong nguyên tử khối lượng của electron rất nhỏ so với khối lượng của proton và neutron. Nên khối lượng của nguyên tử chủ yếu tập trung ở hạt nhân.
2. Kích thước nguyên tử:
Kích thước của nguyên tử là khoảng không gian tạo bởi sự chuyển động của electron. Nếu xem nguyên tử như một khối cầu thì đường kính nguyên tử khoảng 10-10m. 
Kích thước của nguyên tử rất nhỏ. 
	
Nên thường biểu thị bằng đơn vị picomet (pm), nonomet (nm) hay angstrom (A). 
1pm =10^-12m; 1A = 10^-10m ; 1nm = 10^-9m

Nguyên tử có cấu trúc rỗng, các electron chuyển động xung quanh hạt nhân trong không gian rỗng của nguyên tử tạo nên vỏ nguyên tử. 
Nguyên tử hydrogen có bán kính nhỏ nhất rH = 0,053nm = 53pm.

III. ĐIỆN TÍCH HẠT NHÂN VÀ SỐ KHỐI:
Số đơn vị điện tích hạt nhân = Z = số p = số e.
Điện tích hạt nhân =  +Z
Ví dụ: Hạt nhân nguyên tử Na có 11 proton nên số đơn vị điện tích hạt nhân là Z = 11.

Số khối A = nguyên tử khối tính theo amu.

`,
      gameData: {
        gate1: [
          {
            tag: "ly-thuyet",
            main: { q: "Hạt mang điện tích âm trong nguyên tử là gì?", options: ["Proton", "Neutron", "Electron", "Hạt alpha"], ans: 2, exp: "Electron mang điện âm (-1)." },
            sub1: { q: "Ai là người phát hiện ra electron năm 1897?", options: ["Rutherford", "Thomson", "Chadwick", "Bohr"], ans: 1, exp: "J.J. Thomson phát hiện qua thí nghiệm ống tia âm cực." },
            sub2: { q: "Điện tích của electron là bao nhiêu?", options: ["-1,602.10^-19 C", "+1,602.10^-19 C", "0 C", "-1 C"], ans: 0, exp: "Giá trị tuyệt đối là 1,602.10^-19 Coulomb." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Hạt không mang điện trong hạt nhân là?", options: ["Proton", "Electron", "Neutron", "Positron"], ans: 2, exp: "Neutron nằm trong hạt nhân và không mang điện." },
            sub1: { q: "Khối lượng của hạt neutron xấp xỉ bao nhiêu amu?", options: ["0 amu", "1 amu", "2 amu", "0.5 amu"], ans: 1, exp: "m_n ≈ 1.0087 amu." },
            sub2: { q: "Ai là người phát hiện ra hạt neutron vào năm 1932?", options: ["Dalton", "Bohr", "Chadwick", "Thomson"], ans: 2, exp: "James Chadwick." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Thí nghiệm bắn phá lá vàng của Rutherford chứng minh điều gì?", options: ["Electron có điện âm", "Nguyên tử cấu tạo rỗng", "Neutron nằm ở vỏ", "Proton không có điện"], ans: 1, exp: "Hầu hết hạt alpha đi xuyên qua cho thấy nguyên tử có cấu tạo rỗng." },
            sub1: { q: "Tâm của nguyên tử được gọi là gì?", options: ["Vỏ", "Orbital", "Hạt nhân", "Đám mây"], ans: 2, exp: "Hạt nhân nằm ở tâm và tập trung khối lượng." },
            sub2: { q: "Hạt nào nằm trong hạt nhân mang điện dương?", options: ["Electron", "Proton", "Neutron", "Hạt beta"], ans: 1, exp: "Proton mang điện tích +1." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Đơn vị đo khối lượng nguyên tử là?", options: ["Kilogram", "Gram", "amu", "Pascal"], ans: 2, exp: "amu (atomic mass unit)." },
            sub1: { q: "1 amu tương đương bao nhiêu khối lượng C-12?", options: ["1/12", "1/10", "1/2", "1/6"], ans: 0, exp: "Bằng 1/12 khối lượng nguyên tử Carbon-12." },
            sub2: { q: "Khối lượng 1 proton xấp xỉ bao nhiêu amu?", options: ["1", "0", "0.0005", "12"], ans: 0, exp: "m_p ≈ 1.0073 amu." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Tỉ lệ về kích thước giữa hạt nhân và nguyên tử khoảng?", options: ["1/10", "1/100", "1/10000", "1/2"], ans: 2, exp: "Kích thước hạt nhân nhỏ hơn khoảng 10.000 đến 100.000 lần." },
            sub1: { q: "Đơn vị thường dùng đo đường kính nguyên tử là?", options: ["Meter", "Angstrom (Å)", "Liter", "Mole"], ans: 1, exp: "1 Å = 10^-10 m." },
            sub2: { q: "Nếu coi nguyên tử là sân bóng đá thì hạt nhân là?", options: ["Quả bóng", "Sân cỏ", "Khán đài", "Hạt đậu"], ans: 3, exp: "Ví dụ trực quan về sự chênh lệch kích thước." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Trong nguyên tử trung hòa về điện, hạt nào có số lượng bằng nhau?", options: ["p và n", "n và e", "p và e", "Tất cả"], ans: 2, exp: "Số Proton = Số Electron." },
            sub1: { q: "Nếu nguyên tử có 11 proton thì có bao nhiêu electron?", options: ["11", "12", "10", "23"], ans: 0, exp: "p = e = 11." },
            sub2: { q: "Số đơn vị điện tích hạt nhân kí hiệu là?", options: ["A", "Z", "N", "M"], ans: 1, exp: "Kí hiệu là Z." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Hạt nào có khối lượng nhỏ nhất trong nguyên tử?", options: ["Proton", "Neutron", "Electron", "Hạt nhân"], ans: 2, exp: "m_e ≈ 1/1836 khối lượng proton." },
            sub1: { q: "Khối lượng electron xấp xỉ bao nhiêu amu?", options: ["1", "0.0005", "0.5", "0.1"], ans: 1, exp: "Rất nhỏ, thường bỏ qua khi tính khối lượng nguyên tử." },
            sub2: { q: "Dòng tia âm cực bị lệch về cực nào trong điện trường?", options: ["Cực âm", "Cực dương", "Không lệch", "Lệch lên"], ans: 1, exp: "Do mang điện âm nên bị hút về cực dương." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Hạt nhân nguyên tử Hidro (H-1) chỉ chứa hạt nào?", options: ["Proton", "Neutron", "Electron", "Hạt alpha"], ans: 0, exp: "Đồng vị 1H không có neutron." },
            sub1: { q: "Số khối A được tính theo công thức?", options: ["Z + E", "Z + N", "N + E", "2Z"], ans: 1, exp: "A = Z + N." },
            sub2: { q: "Số hiệu nguyên tử Z cho biết số lượng hạt nào?", options: ["Chỉ proton", "Chỉ electron", "Proton và neutron", "Chỉ neutron"], ans: 0, exp: "Z = số proton." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Tổng số hạt trong nguyên tử X là 40, p=13. Số neutron là?", options: ["13", "14", "27", "40"], ans: 1, exp: "N = Tổng - 2p = 40 - 2*13 = 14." },
            sub1: { q: "Số khối A của nguyên tử X trên là?", options: ["13", "14", "27", "40"], ans: 2, exp: "A = 13 + 14 = 27." },
            sub2: { q: "X là nguyên tố nào?", options: ["Na", "Mg", "Al", "Si"], ans: 2, exp: "Z=13 là Aluminium." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Khi tính khối lượng nguyên tử, người ta thường bỏ qua hạt nào?", options: ["Proton", "Neutron", "Electron", "Hạt nhân"], ans: 2, exp: "Do khối lượng electron quá nhỏ." },
            sub1: { q: "Khối lượng nguyên tử tập trung ở đâu?", options: ["Lớp vỏ", "Hạt nhân", "Các orbital", "Khoảng rỗng"], ans: 1, exp: "Do p và n nặng hơn e rất nhiều." },
            sub2: { q: "Thành phần nào quyết định tính chất hóa học?", options: ["Hạt nhân", "Electron lớp ngoài cùng", "Số neutron", "Khối lượng"], ans: 1, exp: "Các electron lớp vỏ tham gia phản ứng." }
          }
        ],
        gate2: [
          {
            tag: "logic",
            q: "Nguyên tử là những hạt vô cùng nhỏ bé và trung hòa về điện. Thành phần cấu tạo nguyên tử gồm có hạt nhân và lớp vỏ nguyên tử",
            stmt: ["Nguyên tử trung hòa về điện vì được tạo nên bởi các hạt không mang điện.", "Hạt nhân nguyên tử ở trung tâm của nguyên tử, chứa các proton mang điện tích dương và các neutron không mang điện (trừ hydrogen). ", "Vỏ nguyên tử chứa các electron mang điện tích âm, chuyển động xung quanh hạt nhân.", "Vì nguyên tử là những hạt vô cùng nhỏ bé nên có thể dùng kính lúp để quan sát nguyên tử."],
            ans: [false, true, true, false],
            exp: `a. S. Nguyên tử trung hòa về điện vì có tổng số hạt electron bằng tổng số hạt proton.

                  d. S. Dùng kính hiển vi có độ phóng đại rất lớn mới có thể quan sát được nguyên tử.`
          },
          {
            tag: "logic",
            q: "Thomson, nhà vật lí người Anh, được trao Giải thưởng Nobel Vật lí vào năm 1906 vì phát hiện ra một loại hạt cơ bản tạo nên nguyên tử. Thomson đã chế tạo ống tia âm cực gồm một ống thuỷ tinh được hút phần lớn không khí ra khỏi ống, một hiệu điện thế cao được đặt vào hai điện cực gắn ở hai đầu ống. Năm 1897, ông phát hiện ra một dòng hạt đi ra từ điện cực tích điện âm sang điện cực tích điện dương.",
            stmt: ["Các hạt tạo nên tia âm cực khác nhau khi các vật liệu làm cực âm khác nhau.", "Hạt tạo nên tia âm cực là hạt electron", "Khi đặt điện trường giữa ống tia âm cực, các hạt tạo nên tia âm cực chuyển động theo đường thẳng trong ống.", "Hạt tạo nên tia âm cực không mang điện tích"],
            ans: [false, true, false, false],
            exp: `Dựa trên các đặc điểm về tia âm cực xác định được: Hạt tạo nên tia âm cực là hạt electron vì electron mang điện tích âm nên sẽ bị lệch trong điện trường, về phía bản cực tích điện dương. 

Các hạt tạo nên tia âm cực khác nhau khi các vật liệu làm cực âm giống nhau.

 Hạt tạo nên tia âm cực mang điện tích âm.
`
          },
          {
            tag: "logic",
            q: "Electron được tìm ra vào năm 1897 bởi nhà bác học J.J. Thomson (Tôm-xơn, người Anh). Từ khi được phát hiện đến nay electron đã đóng vai trò to lớn trong nhiều lĩnh vực của cuộc sống như: năng lượng, truyền thông và thông tin… ",
            stmt: ["Electron là hạt mang điện tích âm", "Electron chỉ thoát ra khỏi nguyên tử trong những điều kiện đặc biệt", "Electron có khối lượng 9,109.10-28 gam", "Electron chiếm phần lớn khối lượng nguyên tử."],
            ans: [true, true, true, false],
            exp: "Electron chiếm phần lớn ở lớp vỏ nguyên tử."
          },
          {
            tag: "logic",
            q: "Proton, electron và neutron là các hạt cấu tạo nên hầu hầu nguyên tử.",
            stmt: ["Proton và electron là hai loại hạt cấu tạo nên hạt nhân nguyên tử.", "Electron mang điện tích âm và được tìm thấy ở lớp vỏ nguyên tử.", "Trong nguyên tử, số proton bằng số neutron.", "Trong nguyên tử, khối lượng của electron xấp xỉ bằng khối lượng của neutron"],
            ans: [false, true, false, false],
            exp: `a. S. Proton và neutron.

c. S. Số p = số e.

d. S. Khối lượng của electron rất bé và không đáng kể so với khối lượng của proton và neutron
`
          },
          {
            tag: "logic",
            q: "Năm 1932, J. Chadwick và cộng sự của Rutherford đã phát hiện ra hạt neutron khi bắn phá beryllium bằng các hạt α",
            stmt: ["Neutron tồn tại trong lớp vỏ nguyên tử.", "Neutron có khối lượng xấp xỉ bằng khối lượng proton.", "Neutron có khối lượng m ≈ 0,00055 amu và điện tích tương đối q = 0.", "Khối lượng của hạt neutron gấp hạt electron khoảng 1839 lần."],
            ans: [false, true, false, true],
            exp: "Neutron tồn tại trong hạt nhân nguyên tử.   m ≈ 1 amu."
          },
          {
            tag: "logic",
            q: "Một loại nguyên tử hydrogen có cấu tạo đơn giản nhất, chỉ tạo nên từ 1 electron và 1 proton.",
            stmt: ["Đây là nguyên tử nhẹ nhất trong số các nguyên tử được biết cho đến nay.", "Khối lượng nguyên tử xấp xỉ 2 amu.", "Hạt nhân nguyên tử có khối lượng lớn gấp khoảng 1818 lần khối lượng lớp vỏ.", "Kích thước của nguyên tử bằng kích thước của hạt nhân."],
            ans: [true, false, false, false],
            exp: `b S. mH = 1 + 0,00055 = 1,00055 amu   1amu.

c. S. xấp xỉ 3636 .

d. S. Kích thước nguyên tử gấp hạt nhân khoảng 10000 lần.`

          },
          {
            tag: "logic",
            q: "Một loại nguyên tử sulfur (S) có 16 proton và 16 neutron trong hạt nhân.",
            stmt: ["Nguyên tử sulfur có 16 electron.", "Số khối của nguyên tử sulfur là 48.", "Điện tích hạt nhân của nguyên tử sulfrur là 16.", "Số hạt mang điện trong phân tử sulfur là 32."],
            ans: [true, false, false, true],
            exp: `a. Đ. Số p = e = 16

b. S. A = p + n = 32.

c. S. Điện tích hạt nhân là +16.

d. Đ. Số hạt mang điện là p + e = 32.`
          },
          {
            tag: "logic",
            q: "Kích thước của nguyên tử là vô cùng nhỏ so với kích thước của vật thể khác trong tự nhiên. ",
            stmt: [" Nếu coi nguyên tử là hình cầu thì đường kính của nó chỉ khoảng 10-10 m.", "Kích thước nguyên tử được biểu diễn bằng đơn vị Angstrom là 1A=10^-12m", "Hạt nhân nguyên tử có kích thước rất lớn so với kích thước nguyên tử.", "Các nguyên tử khác nhau có số electron khác nhau nên kích thước khác nhau."],
            ans: [true, false, false, true],
            exp: `b. S. 1 A = 10^-10m  .

c. S. Kích thước hạt nhân nhỏ hơn kích thước nguyên tử.`
          },
          {
            tag: "logic",
            q: "Khối lượng của nguyên tử rất nhỏ nên một lượng chất rất nhỏ cũng chứa tới hàng tỉ tỉ nguyên tử. ",
            stmt: ["Khối lượng nguyên tử bằng tổng khối lượng các hạt proton, neutron và electron có trong nguyên tử.", "Khối lượng của nguyên tử tập trung chủ yếu ở lớp vỏ.", "Khối lượng nguyên tử thường được biểu thị theo đơn vị amu.", "Trong 2g carbon (C) có thể chứa khoảng 10^23 nguyên tử carbon."],
            ans: [true, false, true, true],
            exp: `Khối lượng của nguyên tử tập trung chủ yếu ở hạt nhân do khối lượng hạt electron rất bé.`
          },
          {
            tag: "logic",
            q: "Nhận định về số điện tích hạt nhân và electron:",
            stmt: ["Điện tích hạt nhân là +Z.", "Số đơn vị điện tích hạt nhân là Z.", "Electron nằm trong nhân.", "Nguyên tử vô cùng nhỏ."],
            ans: [true, true, false, true],
            exp: "Electron nằm ở lớp vỏ."
          }
        ],
        gate3: [
          { tag: "tinh-toan", q: "Nguyên tử của nguyên tố hydrogen được tạo nên từ mấy loại hạt cơ bản?", ans: "2", exp: "proton và electron" },
          { tag: "tinh-toan", q: "Điện tích tương đối của hạt electron là bao nhiêu?", ans: "-1", exp: "Điện tích tương đối của hạt electron là -1" },
          { tag: "tinh-toan", q: "Khối lượng của proton gấp khoảng bao nhiêu lần khối lượng của electron(biết mp=1,673.10^-27 kg và me=9,109.10^-31) (Kết quả làm tròn đến hàng đơn vị).", ans: "1837", exp: "T=mp/me" },
          { tag: "tinh-toan", q: "Nếu đường kính của nguyên tử khoảng 10^2 pm thì đường kính của hạt nhân khoảng bao nhiêu pm?", ans: "0,01", exp: "Kích thước của nguyên tử lớn hơn khoảng 10 000 lần kích thước của hạt nhân nguyên tử" },
          { tag: "tinh-toan", q: "Nguyên tử oxygen có 8 electron, cho biết hạt nhân của nguyên tử này có điện tích là bao nhiêu?", ans: "8", exp: "Trong một nguyên tử trung hòa về điện, số đơn vị điện tích dương trong hạt nhân (số proton) luôn bằng số đơn vị điện tích âm ở vỏ nguyên tử (số electron).Vì nguyên tử oxygen có 8 electron, nên nó cũng có 8 proton trong hạt nhân." },
          { tag: "tinh-toan", q: "Magsenium (Mg) là nguyên tố kim loại kiềm thổ xếp thứ 8 về khối lượng trong các nguyên tố có mặt trên trái đất. Nguyên tử magsenium có điện tích hạt nhân là +12. Số electron trong nguyên tử này là bao nhiêu?", ans: "12", exp: "Vì nguyên tử trung hòa về điện, số electron (điện tích âm) bằng số proton trong hạt nhân (điện tích dương, +12)" },
          { tag: "tinh-toan", q: "Fluorine và hợp chất của nó được sử dụng làm chất chống sâu răng, chất cách điện, chất làm lạnh, vật liệu chống dính, … Nguyên tử fluorine chứa 10 neutron và có số khối là 19. Tổng số hạt proton, electron và neutron trong nguyên tử fluorine là bao nhiêu?", ans: "28", exp: " 2p+n = Tổng số hạt." },
          { tag: "tinh-toan", q: "Nguyên tử nào không có neutron trong hạt nhân? (Nhập tên số hiệu Z)", ans: "1", exp: "Đó là Hidro (Z=1)." },
          {
            tag: "tinh-toan", q: "Hợp kim chứa nguyên tố X nhẹ và bền, dùng chế tạo vỏ máy bay, tên lửa. Nguyên tố X còn được sử dụng trong xây dựng, ngành điện và đồ gia dụng. Nguyên tử của nguyên tố X có tổng số hạt (proton, electron, neutron) là 40. Tổng số hạt mang điện nhiều hơn tổng số hạt không mang điện là 12. Số khối của nguyên tử X là bao nhiêu?", ans: "27", exp: `Nguyên tử trung hòa về điện nên p = e.

Theo bài ra ta có: p + e + n = 40 hay 2p + n = 40  (1) và 2p – n = 12 (2)

Giải hệ hai phương trình (1) và (2) ⇒ p = e = 13 và n = 14

Số khối của X là: p + n = 13 + 14 = 27.`},
          {
            tag: "tinh-toan", q: "Tổng số hạt proton, neutron, electron trong hai nguyên tử của nguyên tố X và Y là 96, trong đó có tổng số hạt mang điện nhiều hơn số hạt không mang điện là 32. Số hạt mang điện của nguyên tử Y nhiều hơn của X là 16. Tỉ lệ số proton của nguyên tử X so với số proton của nguyên tử Y bằng bao nhiêu?", ans: "0,6", exp: `
          X: p = e ; n và Y: p' = e' ; n'

Tổng số hạt 2 nguyên tử là: 2p + n + 2p' + n' = 96 (1)

Số hạt mang điện nhiều hơn không mang điện là 32 nên có: (2p + 2p') – (n + n') = 32 (2)

Số hạt mang điện nhiều Y hơn X là 16 nên có: 2p' – 2p = 16  p' – p = 8 (3)

Lấy (1) + (2) được: 4(p + p') = 128  p + p' = 32 (4)

Lấy (3) + (4) được: 2p' = 40  p' = 20 

p = p' – 8 = 20 – 8 = 12 

Vậy 12/20 = 0,6.` }
        ]
      }
    },
    {
      id: 2,
      title: "Bài 2: Nguyên tố hóa học",
      theoryText: `Nguyên tố hóa học là tập hợp các nguyên tử có cùng số đơn vị điện tích hạt nhân (Z).
- Số hiệu nguyên tử (Z): Z = số p = số e.
- Kí hiệu nguyên tử: A_Z_X (X là kí hiệu, A là số khối, Z là số hiệu).
- Đồng vị: Cùng số p, khác số n (dẫn đến khác số khối A).
- Nguyên tử khối: Khối lượng tương đối của nguyên tử (amu).
- Nguyên tử khối trung bình: Tính dựa trên tỉ lệ phần trăm các đồng vị trong tự nhiên.`,
      gameData: {
        gate1: [
          {
            tag: "ly-thuyet",
            main: { q: "Đặc trưng cơ bản nhất của một nguyên tố hóa học là gì?", options: ["Số hiệu nguyên tử Z", "Số khối A", "Số neutron N", "Khối lượng"], ans: 0, exp: "Các nguyên tử cùng nguyên tố phải cùng số Z." },
            sub1: { q: "Số hiệu nguyên tử Z bằng số lượng hạt nào?", options: ["Proton", "Neutron", "Electron", "P + N"], ans: 0, exp: "Z = số proton." },
            sub2: { q: "Đến năm 2016, có bao nhiêu nguyên tố đã được biết?", options: ["100", "118", "92", "150"], ans: 1, exp: "94 tự nhiên và 24 nhân tạo." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Kí hiệu nguyên tử cho biết những chỉ số nào?", options: ["Chỉ A", "Chỉ Z", "Cả A và Z", "Chỉ số e"], ans: 2, exp: "Kí hiệu dạng A_Z_X." },
            sub1: { q: "Trong kí hiệu A_Z_X, số A nằm ở vị trí nào?", options: ["Trên bên trái", "Dưới bên trái", "Trên bên phải", "Dưới bên phải"], ans: 0, exp: "Số khối A ghi ở phía trên." },
            sub2: { q: "Số hiệu Z được ghi ở đâu trong kí hiệu?", options: ["Trên", "Dưới", "Giữa", "Sau"], ans: 1, exp: "Z ghi ở phía dưới bên trái kí hiệu nguyên tố." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Đồng vị là các nguyên tử có cùng số p nhưng khác nhau về số gì?", options: ["Electron", "Neutron", "Proton", "Điện tích"], ans: 1, exp: "Khác n dẫn đến khác số khối A." },
            sub1: { q: "Đồng vị của cùng một nguyên tố có tính chất hóa học như thế nào?", options: ["Giống nhau", "Khác nhau hoàn toàn", "Chỉ giống một nửa", "Không xác định"], ans: 0, exp: "Vì có cùng cấu hình electron lớp vỏ." },
            sub2: { q: "Hydro có bao nhiêu đồng vị tự nhiên?", options: ["1", "2", "3", "4"], ans: 2, exp: "Protium, Deuterium và Tritium." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Nguyên tử khối trung bình được tính dựa trên yếu tố nào?", options: ["Đồng vị phổ biến nhất", "Trung bình cộng các số khối", "Tỉ lệ phần trăm các đồng vị", "Số neutron lớn nhất"], ans: 2, exp: "Công thức: M_tb = (A1*x1 + A2*x2 + ...) / 100." },
            sub1: { q: "Kí hiệu của nguyên tử khối trung bình là?", options: ["A", "Z", "Ā", "M"], ans: 2, exp: "Dấu gạch ngang trên chữ A." },
            sub2: { q: "Đồng vị phóng xạ là gì?", options: ["Đồng vị bền", "Đồng vị không bền", "Đồng vị nhân tạo", "Đồng vị hiếm"], ans: 1, exp: "Tự phân rã phát ra tia phóng xạ." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Số khối A của nguyên tử X có Z=11 và N=12 là?", options: ["11", "12", "23", "1"], ans: 2, exp: "A = 11 + 12 = 23." },
            sub1: { q: "Nguyên tử trên là nguyên tố nào?", options: ["Mg", "Na", "Al", "Ne"], ans: 1, exp: "Z=11 là Natri (Sodium)." },
            sub2: { q: "Số electron của nguyên tử trên là?", options: ["11", "12", "23", "34"], ans: 0, exp: "e = p = Z = 11." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Đồng vị Tritium của Hydro có bao nhiêu neutron?", options: ["0", "1", "2", "3"], ans: 2, exp: "Tritium là 3_1_H nên N = 3 - 1 = 2." },
            sub1: { q: "Đồng vị nào của Hydro không có neutron?", options: ["Protium", "Deuterium", "Tritium", "Tất cả"], ans: 0, exp: "Protium 1_1_H." },
            sub2: { q: "Kí hiệu của Deuterium là gì?", options: ["H", "D", "T", "He"], ans: 1, exp: "Kí hiệu D hoặc 2_1_H." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Nguyên tử trung hòa điện, số đơn vị điện tích hạt nhân Z bằng?", options: ["Số p", "Số e", "Số p + e", "Cả số p và số e"], ans: 3, exp: "Z = p = e." },
            sub1: { q: "Điện tích hạt nhân là gì?", options: ["Z", "+Z", "-Z", "0"], ans: 1, exp: "Hạt nhân mang điện dương." },
            sub2: { q: "Số hiệu nguyên tử của Oxygen là 8. Số p là?", options: ["16", "8", "4", "2"], ans: 1, exp: "Z = 8." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Phổ khối lượng (MS) dùng để xác định điều gì?", options: ["Màu sắc", "Số lượng đồng vị và khối lượng", "Độ dẫn điện", "Nhiệt độ sôi"], ans: 1, exp: "Cho biết số lượng đồng vị và hàm lượng tương đối của chúng." },
            sub1: { q: "Trong phổ khối lượng, trục nằm ngang biểu diễn gì?", options: ["Cường độ", "Tỉ số khối lượng/điện tích (m/z)", "Thời gian", "Năng lượng"], ans: 1, exp: "Thường m/z tương ứng với số khối A nếu z=1." },
            sub2: { q: "Trục đứng trong phổ MS biểu diễn?", options: ["Khối lượng", "Độ phổ biến (%)", "Tốc độ", "Áp suất"], ans: 1, exp: "Hàm lượng phần trăm của đồng vị." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Nguyên tử X có 35e và 45n. Kí hiệu đúng là?", options: ["80_35_X", "45_35_X", "80_45_X", "35_80_X"], ans: 0, exp: "A = 35+45=80; Z=35." },
            sub1: { q: "Số khối của nguyên tử này là?", options: ["35", "45", "80", "115"], ans: 2, exp: "A = Z + N." },
            sub2: { q: "X là nguyên tố nào?", options: ["Cl", "Br", "I", "F"], ans: 1, exp: "Z=35 là Bromine." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Nguyên tử khối của một nguyên tố thường được lấy bằng số nào?", options: ["Số hiệu Z", "Số neutron N", "Số khối A", "Số p + n + e"], ans: 2, exp: "Vì khối lượng e rất nhỏ, m_nguyên tử ≈ m_hạt nhân." },
            sub1: { q: "Đơn vị nguyên tử khối là?", options: ["g", "kg", "amu", "mol"], ans: 2, exp: "amu." },
            sub2: { q: "Nguyên tử khối của Carbon là bao nhiêu?", options: ["1", "12", "14", "16"], ans: 1, exp: "C = 12." }
          }
        ],
        gate2: [
          {
            tag: "logic",
            q: "Nhận định về định nghĩa nguyên tố hóa học và số hiệu Z:",
            stmt: ["Nguyên tố là các nguyên tử cùng số neutron.", "Số hiệu Z = số đơn vị điện tích hạt nhân.", "Mỗi nguyên tố có một số hiệu Z duy nhất.", "Có 118 nguyên tố đã biết."],
            ans: [false, true, true, true],
            exp: "Nguyên tố cùng số proton (Z)."
          },
          {
            tag: "logic",
            q: "Nhận định về kí hiệu nguyên tử và khái niệm đồng vị:",
            stmt: ["Kí hiệu nguyên tử ghi A ở dưới, Z ở trên.", "Đồng vị có cùng số khối A.", "Đồng vị có tính chất hóa học giống nhau.", "Hydro có 3 đồng vị tự nhiên."],
            ans: [false, false, true, true],
            exp: "A ở trên, Z ở dưới; đồng vị khác số khối A."
          },
          {
            tag: "logic",
            q: "Nhận định về nguyên tử khối trung bình và phổ khối lượng:",
            stmt: ["Nguyên tử khối trung bình luôn là số nguyên.", "Carbon có đồng vị C-12, C-13, C-14.", "Phổ khối lượng cho biết tỉ lệ đồng vị.", "A = Z + N."],
            ans: [false, true, true, true],
            exp: "Nguyên tử khối trung bình thường là số thập phân."
          },
          {
            tag: "logic",

            q: "Nhận định về điện tích hạt nhân và các hạt cơ bản:",
            stmt: ["Z là số proton.", "Trong nguyên tử trung hòa, p = e.", "Electron mang điện dương.", "Hạt nhân mang điện dương."],
            ans: [true, true, false, true],
            exp: "Electron mang điện âm."
          },
          {
            tag: "logic",
            q: "Nhận định về các loại đồng vị và đơn vị khối lượng amu:",
            stmt: ["Đồng vị phóng xạ dùng trong y học.", "Protium là đồng vị Hydro nặng nhất.", "Amu xấp xỉ khối lượng 1 proton.", "Nguyên tử khối cho biết độ nặng nhẹ."],
            ans: [true, false, true, true],
            exp: "Protium là đồng vị nhẹ nhất (A=1)."
          },
          {
            tag: "logic",
            q: "Nhận định về vị trí của nguyên tố và cấu tạo nguyên tử:",
            stmt: ["Sắt (Fe) có Z=26.", "Số hiệu Z quyết định vị trí bảng tuần hoàn.", "Nguyên tử rỗng nên khối lượng bằng 0.", "Neutron nằm ở vỏ nguyên tử."],
            ans: [true, true, false, false],
            exp: "Khối lượng tập trung ở nhân; neutron nằm trong nhân."
          },
          {
            tag: "logic",
            q: "Nhận định về đồng vị của Clo và Oxy:",
            stmt: ["Oxy có Z=8.", "Clo có 2 đồng vị chính là 35 và 37.", "Nguyên tử khối trung bình của Clo là 35.5.", "Đồng vị khác nhau số proton."],
            ans: [true, true, true, false],
            exp: "Đồng vị cùng số proton."
          },
          {
            tag: "logic",
            q: "Nhận định về kí hiệu và hồ sơ định danh nguyên tử:",
            stmt: ["Kí hiệu 23_11_Na cho biết Z=23.", "Kí hiệu 1_1_H không có neutron.", "Kí hiệu nguyên tử là hồ sơ định danh.", "Số khối A luôn lớn hơn hoặc bằng Z."],
            ans: [false, true, true, true],
            exp: "Z=11, A=23."
          },
          {
            tag: "logic",
            q: "Nhận định về tính chất của đồng vị và số đơn vị điện tích:",
            stmt: ["Đồng vị cùng tính chất vật lý.", "Đồng vị cùng cấu hình electron.", "Khối lượng nguyên tử xấp xỉ số khối.", "Z là số đơn vị điện tích hạt nhân."],
            ans: [false, true, true, true],
            exp: "Tính chất vật lý (khối lượng, nhiệt độ sôi...) thường khác nhau."
          },
          {
            tag: "logic",
            q: "Nhận định về các đồng vị của Carbon:",
            stmt: ["12_6_C có 6 neutron.", "13_6_C có 7 neutron.", "C-12 và C-13 là đồng vị.", "Số khối là tổng số p và e."],
            ans: [true, true, true, false],
            exp: "Số khối A = p + n."
          }
        ],
        gate3: [
          { tag: "tinh-toan", q: "Nguyên tử X có Z=17, A=37. Số neutron là bao nhiêu?", ans: "20", exp: "N = 37 - 17 = 20." },
          { tag: "tinh-toan", q: "Đồng vị Carbon-14 có bao nhiêu neutron? (Z của C là 6)", ans: "8", exp: "N = 14 - 6 = 8." },
          { tag: "tinh-toan", q: "Clo có 2 đồng vị Cl-35 (75%) và Cl-37 (25%). Nguyên tử khối trung bình là?", ans: "35.5", exp: "(35*75 + 37*25)/100 = 35.5." },
          { tag: "tinh-toan", q: "Đồng vị Deuterium của Hydro có số khối A bằng bao nhiêu?", ans: "2", exp: "A = 2." },
          { tag: "tinh-toan", q: "Nguyên tử Boron có 2 đồng vị B-10 (20%) và B-11 (80%). Nguyên tử khối TB là?", ans: "10.8", exp: "(10*20 + 11*80)/100 = 10.8." },
          { tag: "tinh-toan", q: "Nguyên tử Natri có 11p và 12n. Số khối A là?", ans: "23", exp: "A = 11 + 12 = 23." },
          { tag: "tinh-toan", q: "Đồng vị Tritium có bao nhiêu hạt trong hạt nhân?", ans: "3", exp: "Hạt nhân gồm p+n = A = 3." },
          { tag: "tinh-toan", q: "Trong tự nhiên Oxy có 3 đồng vị 16, 17, 18. Có bao nhiêu loại phân tử O2?", ans: "6", exp: "16-16, 17-17, 18-18, 16-17, 16-18, 17-18." },
          { tag: "tinh-toan", q: "Nguyên tử Al có Z=13, N=14. Kí hiệu số khối A ghi ở trên là?", ans: "27", exp: "A = 13 + 14 = 27." },
          { tag: "tinh-toan", q: "Số hiệu nguyên tử của Canxi là 20. Số electron của nó là?", ans: "20", exp: "Z = p = e = 20." }
        ]
      }
    },
    {
      id: 3,
      title: "Bài 3: Cấu trúc vỏ electron",
      theoryText: `Electron chuyển động rất nhanh quanh hạt nhân không theo quỹ đạo xác định (Mô hình hiện đại).
- Orbital nguyên tử (AO): Khu vực không gian xung quanh hạt nhân có xác suất tìm thấy electron khoảng 90%.
- Hình dạng AO: s (hình cầu), p (hình số 8 nổi).
- Lớp electron: n = 1(K), 2(L), 3(M), 4(N)...
- Phân lớp: s, p, d, f.
- Số AO trong phân lớp: s(1), p(3), d(5), f(7). Mỗi AO chứa tối đa 2e.
- Cấu hình electron: Sự phân bố electron vào các lớp và phân lớp theo mức năng lượng tăng dần.`,
      gameData: {
        gate1: [
          {
            tag: "ly-thuyet",
            main: { q: "Orbital nguyên tử (AO) là gì?", options: ["Quỹ đạo tròn", "Đường đi của e", "Vùng không gian có mặt e (90%)", "Lõi nguyên tử"], ans: 2, exp: "Xác suất tìm thấy e tại đó khoảng 90%." },
            sub1: { q: "AO loại s có hình dạng gì?", options: ["Hình cầu", "Hình số 8 nổi", "Hình hoa thị", "Không hình dạng"], ans: 0, exp: "AO s phân bố đối xứng cầu." },
            sub2: { q: "AO loại p có tối đa bao nhiêu hướng phân bố?", options: ["1", "2", "3", "4"], ans: 2, exp: "Phân bố theo các trục Ox, Oy, Oz (px, py, pz)." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Lớp electron thứ 2 được kí hiệu bằng chữ cái nào?", options: ["K", "L", "M", "N"], ans: 1, exp: "1-K, 2-L, 3-M, 4-N..." },
            sub1: { q: "Lớp thứ n có bao nhiêu phân lớp electron?", options: ["n phân lớp", "2n phân lớp", "n+1 phân lớp", "4 phân lớp"], ans: 0, exp: "Lớp 1 có 1 phân lớp (1s), lớp 2 có 2 (2s, 2p)..." },
            sub2: { q: "Phân lớp p chứa tối đa bao nhiêu electron?", options: ["2", "6", "10", "14"], ans: 1, exp: "Có 3 AO, mỗi AO 2e => 6e." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Theo nguyên lí Pauli, một ô orbital (AO) chứa tối đa bao nhiêu e?", options: ["1", "2", "6", "8"], ans: 1, exp: "Tối đa 2e có chiều tự quay (spin) ngược nhau." },
            sub1: { q: "Electron độc thân là gì?", options: ["AO có 2e", "AO chưa có e", "AO chỉ có 1e", "e ở ngoài vỏ"], ans: 2, exp: "Chỉ một mình trong một ô orbital." },
            sub2: { q: "Quy tắc Hund nói về việc điền electron vào đâu?", options: ["Các lớp", "Cùng một phân lớp", "Các nguyên tử khác nhau", "Hạt nhân"], ans: 1, exp: "Điền e sao cho số e độc thân là tối đa." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Thứ tự mức năng lượng tăng dần nào sau đây đúng?", options: ["1s 2s 2p 3s", "1s 2s 3s 2p", "1s 2p 2s 3s", "2s 1s 2p 3s"], ans: 0, exp: "Dãy Klechkowski: 1s 2s 2p 3s 3p 4s 3d..." },
            sub1: { q: "Phân lớp nào có năng lượng thấp nhất?", options: ["1s", "2s", "2p", "3d"], ans: 0, exp: "1s là gần hạt nhân nhất." },
            sub2: { q: "Tại sao e điền vào 4s trước 3d?", options: ["4s gần nhân hơn", "4s có năng lượng thấp hơn", "3d không có e", "4s rộng hơn"], ans: 1, exp: "Mức năng lượng 4s < 3d." }
          },
          {
            tag: "ly-thuyet",
            main: { q: "Lớp electron ngoài cùng quyết định điều gì?", options: ["Khối lượng", "Tính chất hóa học", "Số hiệu Z", "Số neutron"], ans: 1, exp: "Quyết định tính kim loại, phi kim hay khí hiếm." },
            sub1: { q: "Nguyên tử có 8e lớp ngoài cùng là loại nguyên tố nào?", options: ["Kim loại", "Phi kim", "Khí hiếm", "Halogen"], ans: 2, exp: "Cấu hình bền vững của khí hiếm (trừ He có 2e)." },
            sub2: { q: "Nguyên tử có 1, 2, 3 electron lớp ngoài cùng thường là?", options: ["Phi kim", "Kim loại", "Khí hiếm", "Á kim"], ans: 1, exp: "Dễ nhường electron để đạt cấu hình bền." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Phân lớp d chứa tối đa bao nhiêu electron?", options: ["2", "6", "10", "14"], ans: 2, exp: "Có 5 AO d." },
            sub1: { q: "Lớp M (n=3) có tối đa bao nhiêu electron?", options: ["2", "8", "18", "32"], ans: 2, exp: "Số e tối đa = 2*n^2 = 2*3^2 = 18." },
            sub2: { q: "Lớp nào chứa tối đa 32 electron?", options: ["Lớp 3", "Lớp 4", "Lớp 5", "Lớp 2"], ans: 1, exp: "2*4^2 = 32." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Cấu hình electron của Sodium (Z=11) là?", options: ["1s2 2s2 2p6 3s1", "1s2 2s2 2p7", "1s2 2s2 2p6 3s2", "1s2 2s2 2p5 3s2"], ans: 0, exp: "Tổng số e = 11." },
            sub1: { q: "Sodium là nguyên tố s, p, d hay f?", options: ["s", "p", "d", "f"], ans: 0, exp: "e cuối cùng điền vào phân lớp s." },
            sub2: { q: "Số lớp electron của Sodium là?", options: ["1", "2", "3", "4"], ans: 2, exp: "Có các lớp 1, 2, 3." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Nguyên tố p là nguyên tố có electron cuối cùng điền vào?", options: ["Phân lớp s", "Phân lớp p", "Phân lớp d", "Lớp K"], ans: 1, exp: "Định nghĩa nguyên tố s, p, d, f." },
            sub1: { q: "Nguyên tử Neon (Z=10) có cấu hình e là?", options: ["1s2 2s2 2p6", "1s2 2s2 2p4", "1s2 2s6", "1s2 2s2 2p5"], ans: 0, exp: "Đủ 10e." },
            sub2: { q: "Neon thuộc loại nguyên tố nào?", options: ["Kim loại", "Phi kim", "Khí hiếm", "Kim loại kiềm"], ans: 2, exp: "Có 8e lớp ngoài cùng." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Mô hình Rutherford-Bohr coi electron chuyển động như thế nào?", options: ["Đám mây", "Quỹ đạo xác định", "Đứng yên", "Hỗn loạn"], ans: 1, exp: "Theo các đường tròn hoặc bầu dục xác định." },
            sub1: { q: "Mô hình hiện đại coi electron chuyển động như thế nào?", options: ["Quỹ đạo tròn", "Đám mây xác suất", "Đường thẳng", "Ziczac"], ans: 1, exp: "Không theo quỹ đạo xác định." },
            sub2: { q: "Xác suất tìm thấy e trong AO là bao nhiêu?", options: ["50%", "90%", "100%", "10%"], ans: 1, exp: "Khoảng 90%." }
          },
          {
            tag: "nhan-dien",
            main: { q: "Cấu hình electron của nguyên tử Fe (Z=26) kết thúc ở phân lớp nào?", options: ["3d6 4s2", "4s2 3d6", "4p6", "3p6"], ans: 0, exp: "Viết theo mức năng lượng 4s rồi đến 3d." },
            sub1: { q: "Fe thuộc loại nguyên tố gì?", options: ["Nguyên tố s", "Nguyên tố p", "Nguyên tố d", "Nguyên tố f"], ans: 2, exp: "e cuối cùng điền vào phân lớp d." },
            sub2: { q: "Tổng số electron ở lớp thứ 3 của Fe là?", options: ["8", "14", "2", "6"], ans: 1, exp: "3s2 3p6 3d6 => 2+6+6=14." }
          }
        ],
        gate2: [
          {
            tag: "logic",
            q: "Nhận định về đặc điểm của Orbital nguyên tử (AO) và lớp electron:",
            stmt: ["AO s có hình cầu.", "Mỗi AO chứa tối đa 3 electron.", "Lớp K là lớp gần hạt nhân nhất.", "Lớp thứ 2 có 2 phân lớp."],
            ans: [true, false, true, true],
            exp: "Mỗi AO chứa tối đa 2e."
          },
          {
            tag: "logic",
            q: "Nhận định về phân lớp p, mức năng lượng và nguyên tắc sắp xếp:",
            stmt: ["Phân lớp p có 3 AO.", "Electron điền vào 3d trước 4s.", "Quy tắc Hund áp dụng cho cùng phân lớp.", "Nguyên tố khí hiếm có 8e ngoài cùng (trừ He)."],
            ans: [true, false, true, true],
            exp: "Điền vào 4s trước 3d."
          },
          {
            tag: "logic",
            q: "Nhận định về electron lớp ngoài cùng và hình dạng AO:",
            stmt: ["Nguyên tử có 2e lớp ngoài cùng là kim loại.", "AO p có hình số 8 nổi.", "Lớp M chứa tối đa 8 electron.", "Cấu hình 1s2 2s2 2p6 là của Neon."],
            ans: [true, true, false, true],
            exp: "Lớp M (n=3) chứa tối đa 18e."
          },
          {
            tag: "logic",
            q: "Nhận định về phân loại nguyên tố s, p, d, f và mô hình nguyên tử:",
            stmt: ["Nguyên tố s là kim loại kiềm/kiềm thổ.", "Phân lớp f có 7 AO.", "Mô hình hiện đại có quỹ đạo xác định.", "Spin của 2e trong 1 AO phải ngược nhau."],
            ans: [true, true, false, true],
            exp: "Mô hình hiện đại không có quỹ đạo xác định."
          },
          {
            tag: "logic",
            q: "Nhận định về số lượng orbital và quy tắc Hund:",
            stmt: ["Cấu hình 1s2 2s2 2p1 có 3e ngoài cùng.", "Lớp thứ n có n^2 orbital.", "Mức năng lượng 2p > 2s.", "Electron độc thân được kí hiệu bằng mũi tên đi xuống."],
            ans: [true, true, true, false],
            exp: "Thường kí hiệu bằng mũi tên đi lên ↑."
          },
          {
            tag: "logic",
            q: "Nhận định về số lượng electron trong các lớp và cấu hình electron:",
            stmt: ["Oxy (Z=8) có 6e lớp ngoài cùng.", "Số AO trong lớp L là 4.", "Phân lớp d bắt đầu xuất hiện ở lớp 2.", "Cấu hình e viết theo thứ tự lớp 1, 2, 3..."],
            ans: [true, true, false, true],
            exp: "Phân lớp d xuất hiện từ lớp 3."
          },
          {
            tag: "logic",
            q: "Nhận định về các nguyên tố Magie (Mg), Clo (Cl) và AO pz:",
            stmt: ["Magie (Z=12) có cấu hình e kết thúc ở 3s2.", "Clo (Z=17) là nguyên tố p.", "Các e trong cùng 1 AO có năng lượng bằng nhau.", "AO pz phân bố dọc theo trục Oz."],
            ans: [true, true, true, true],
            exp: "Tất cả đúng."
          },
          {
            tag: "logic",
            q: "Nhận định về đặc điểm của các lớp electron và khí hiếm:",
            stmt: ["Lớp N (n=4) có 4 phân lớp.", "Khí hiếm không tham gia phản ứng hóa học.", "Lớp vỏ nguyên tử rỗng.", "Electron mang điện âm."],
            ans: [true, true, true, true],
            exp: "Khí hiếm rất trơ về mặt hóa học."
          },
          {
            tag: "logic",
            q: "Nhận định về liên kết của electron với hạt nhân và số lượng hạt:",
            stmt: ["1s2 2s2 2p6 3s2 3p5 là của Clo.", "Electron ở lớp 1 liên kết chặt với nhân nhất.", "Phân lớp p chứa tối đa 10e.", "Nguyên tử trung hòa p = e."],
            ans: [true, true, false, true],
            exp: "Phân lớp p tối đa 6e."
          },
          {
            tag: "logic",
            q: "Nhận định về cấu hình electron của Sắt (Fe) và nguyên tố d:",
            stmt: ["Sắt (Z=26) là nguyên tố d.", "Nguyên tử khối Fe là 56.", "Lớp ngoài cùng Fe có 8e.", "Fe có 4 lớp electron."],
            ans: [true, true, false, true],
            exp: "Fe có 2e lớp ngoài cùng (4s2)."
          }
        ],
        gate3: [
          { tag: "tinh-toan", q: "Lớp M (n=3) có bao nhiêu phân lớp electron?", ans: "3", exp: "Đó là 3s, 3p, 3d." },
          { tag: "tinh-toan", q: "Số electron tối đa trong phân lớp p là bao nhiêu?", ans: "6", exp: "3 AO * 2e = 6e." },
          { tag: "tinh-toan", q: "Lớp electron thứ 4 (N) có tối đa bao nhiêu orbital?", ans: "16", exp: "n^2 = 4^2 = 16." },
          { tag: "tinh-toan", q: "Nguyên tử Nitơ (Z=7) có bao nhiêu electron độc thân?", ans: "3", exp: "Cấu hình 1s2 2s2 2p3 (3e độc thân ở 2p)." },
          { tag: "tinh-toan", q: "Số electron tối đa của lớp thứ n là bao nhiêu? (Nhập công thức dạng 2n^2)", ans: "2n^2", exp: "Ví dụ lớp 3 có 2*9=18e." },
          { tag: "tinh-toan", q: "Nguyên tử có cấu hình 1s2 2s2 2p6 3s2 3p6 4s1 có Z bằng bao nhiêu?", ans: "19", exp: "Cộng dồn: 2+2+6+2+6+1 = 19." },
          { tag: "tinh-toan", q: "Lớp ngoài cùng của các khí hiếm (trừ He) có bao nhiêu electron?", ans: "8", exp: "Cấu hình ns2 np6." },
          { tag: "tinh-toan", q: "Phân lớp nào có mức năng lượng cao hơn: 4s hay 3p?", ans: "4s", exp: "Theo dãy Klechkowski." },
          { tag: "tinh-toan", q: "Nguyên tử Oxy (Z=8) có bao nhiêu lớp electron?", ans: "2", exp: "Lớp 1 (2e) và lớp 2 (6e)." },
          { tag: "tinh-toan", q: "Phân lớp d có bao nhiêu ô orbital (ô vuông)?", ans: "5", exp: "Chứa tối đa 10 electron." }
        ]
      }
    }
  ]
};



// Extracted 3D Models
// ==========================================

const Lithium3D = () => (
  <div className="flex flex-col items-center mt-8 p-6 bg-slate-900 border border-slate-800 rounded-xl">
    <h4 className="text-cyan-400 font-bold mb-10 flex items-center gap-2"><Zap size={18} /> MÔ HÌNH 1: LÕI VÀ VỎ LITHIUM</h4>
    <div className="w-48 h-48 perspective-1000 flex items-center justify-center">
      <div className="relative w-full h-full preserve-3d animate-[spin_8s_linear_infinite]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-red-500 rounded-full shadow-[0_0_15px_red] z-10"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-2 border-slate-700 rounded-full">
          <div className="absolute top-0 left-1/2 w-3 h-3 bg-yellow-400 rounded-full -translate-x-1/2 -translate-y-1/2 shadow-[0_0_5px_yellow]"></div>
          <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-yellow-400 rounded-full -translate-x-1/2 translate-y-1/2 shadow-[0_0_5px_yellow]"></div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 border-2 border-slate-700 rounded-full rotate-45">
          <div className="absolute top-0 left-1/2 w-3 h-3 bg-yellow-400 rounded-full -translate-x-1/2 -translate-y-1/2 shadow-[0_0_5px_yellow]"></div>
        </div>
      </div>
    </div>
    <p className="text-xs text-slate-400 mt-4">Mô phỏng Lithium: 3 Proton, 4 Neutron, 3 Electron.</p>
  </div>
);

const SodiumShells = () => {
  const [active, setActive] = useState(null);
  const [anim, setAnim] = useState(true);
  return (
    <div className="flex flex-col items-center mt-8 p-6 bg-slate-900 border border-slate-800 rounded-xl w-full">
      <h4 className="text-cyan-400 font-bold mb-6">MÔ HÌNH 2: KHÁM PHÁ VỎ SODIUM</h4>
      <div className="flex gap-2 mb-6">
        {['K', 'L', 'M'].map(s => (
          <button key={s} onClick={() => setActive(s)} className={`px-4 py-1 rounded text-xs font-bold ${active === s ? 'bg-cyan-500 text-slate-900' : 'bg-slate-800'}`}>Lớp {s}</button>
        ))}
        <button onClick={() => setAnim(!anim)} className="px-4 py-1 rounded text-xs font-bold bg-slate-700">{anim ? 'Dừng' : 'Xoay'}</button>
      </div>
      <div className="relative w-56 h-56 flex items-center justify-center">
        <div className="w-8 h-8 bg-red-600 rounded-full shadow-[0_0_15px_red] z-10"></div>
        <div className={`absolute w-24 h-24 border-2 border-dashed rounded-full transition-all duration-500 ${active === 'K' ? 'border-cyan-400 scale-110 opacity-100' : 'border-slate-700 opacity-40'} ${anim ? 'animate-[spin_4s_linear_infinite]' : ''}`}>
          <div className="absolute top-0 left-1/2 w-3 h-3 bg-yellow-400 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-yellow-400 rounded-full -translate-x-1/2 translate-y-1/2"></div>
        </div>
        <div className={`absolute w-40 h-40 border-2 border-dashed rounded-full transition-all duration-500 ${active === 'L' ? 'border-cyan-400 scale-105 opacity-100' : 'border-slate-700 opacity-40'} ${anim ? 'animate-[spin_7s_linear_infinite_reverse]' : ''}`}>
          {[...Array(8)].map((_, i) => <div key={i} className="absolute w-3 h-3 bg-yellow-400 rounded-full" style={{ transform: `rotate(${i * 45}deg) translateY(-20px) translate(-50%, -50%)`, top: '50%', left: '50%', marginTop: '-18px' }}></div>)}
        </div>
        <div className={`absolute w-56 h-56 border-2 border-dashed rounded-full transition-all duration-500 ${active === 'M' ? 'border-cyan-400 scale-105 opacity-100' : 'border-slate-700 opacity-40'} ${anim ? 'animate-[spin_12s_linear_infinite]' : ''}`}>
          <div className="absolute top-0 left-1/2 w-3 h-3 bg-yellow-400 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        </div>
      </div>
    </div>
  );
};

const ElementIdentityCube = () => (
  <div className="flex flex-col items-center mt-8 p-6 bg-slate-900 border border-slate-800 rounded-xl cube-container">
    <style>{`
      .perspective-1000 { perspective: 1000px; }
      .preserve-3d { transform-style: preserve-3d; }
      @keyframes spin-3d {
        0% { transform: rotateX(0deg) rotateY(0deg); }
        100% { transform: rotateX(360deg) rotateY(720deg); }
      }
      .animate-spin-3d { animation: spin-3d 15s infinite linear; }
      .cube-container:hover .animate-spin-3d { animation-play-state: paused; }
    `}</style>
    <h4 className="text-cyan-400 font-bold mb-10 flex items-center gap-2"><Zap size={18} /> KHỐI ĐA DIỆN: DANH TÍNH NGUYÊN TỐ</h4>
    <div className="w-40 h-40 perspective-1000 mb-8">
      <div className="relative w-full h-full preserve-3d animate-spin-3d">
        <div className="absolute inset-0 bg-blue-600/90 border-2 border-cyan-400 flex flex-col items-center justify-center text-white" style={{ transform: 'translateZ(80px)' }}>
          <span className="text-sm">Ký hiệu</span><span className="text-6xl font-black">O</span>
        </div>
        <div className="absolute inset-0 bg-indigo-600/90 border-2 border-cyan-400 flex flex-col items-center justify-center text-white" style={{ transform: 'rotateY(180deg) translateZ(80px)' }}>
          <span className="text-sm">Số hiệu (Z)</span><span className="text-5xl font-black">8</span>
        </div>
        <div className="absolute inset-0 bg-teal-600/90 border-2 border-cyan-400 flex flex-col items-center justify-center text-white" style={{ transform: 'rotateY(-90deg) translateZ(80px)' }}>
          <span className="text-sm">Tên gọi</span><span className="text-2xl font-black">Oxygen</span>
        </div>
        <div className="absolute inset-0 bg-purple-600/90 border-2 border-cyan-400 flex flex-col items-center justify-center text-white" style={{ transform: 'rotateY(90deg) translateZ(80px)' }}>
          <span className="text-sm">Số khối (A)</span><span className="text-4xl font-black">16</span>
        </div>
        <div className="absolute inset-0 bg-pink-600/90 border-2 border-cyan-400 flex flex-col items-center justify-center text-white" style={{ transform: 'rotateX(90deg) translateZ(80px)' }}>Phi kim</div>
        <div className="absolute inset-0 bg-cyan-600/90 border-2 border-cyan-400 flex flex-col items-center justify-center text-white" style={{ transform: 'rotateX(-90deg) translateZ(80px)' }}>Chu kỳ 2</div>
      </div>
    </div>
  </div>
);

const IsotopeBalance = () => {
  const [neutrons, setNeutrons] = useState(6);
  const protons = 6;
  return (
    <div className="flex flex-col items-center mt-8 p-6 bg-slate-900 border border-slate-800 rounded-xl">
      <h4 className="text-cyan-400 font-bold mb-4 flex items-center gap-2"><Zap size={18} /> MÔ HÌNH: CÂN BẰNG ĐỒNG VỊ</h4>
      <div className="flex items-end gap-2 mb-6 text-white">
        <div className="flex flex-col text-2xl font-black text-right leading-none"><span>{protons + neutrons}</span><span>{protons}</span></div>
        <div className="text-6xl font-black text-blue-400">C</div>
      </div>
      <div className="relative w-40 h-40 bg-slate-950 rounded-full border-4 border-slate-800 flex items-center justify-center mb-6 shadow-inner">
        {[...Array(protons)].map((_, i) => <div key={`p${i}`} className="absolute w-5 h-5 bg-red-500 rounded-full shadow-[0_0_8px_red] z-10" style={{ transform: `translate(${(Math.random() - 0.5) * 30}px, ${(Math.random() - 0.5) * 30}px)` }}></div>)}
        {[...Array(neutrons)].map((_, i) => <div key={`n${i}`} className="absolute w-5 h-5 bg-blue-500 rounded-full shadow-[0_0_8px_blue] z-10" style={{ transform: `translate(${(Math.random() - 0.5) * 40}px, ${(Math.random() - 0.5) * 40}px)` }}></div>)}
      </div>
      <div className="flex gap-4 mb-4">
        <button onClick={() => setNeutrons(Math.max(5, neutrons - 1))} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg font-bold border border-slate-600">- 1 N</button>
        <button onClick={() => setNeutrons(Math.min(8, neutrons + 1))} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-bold shadow-[0_0_10px_rgba(37,99,235,0.5)]">+ 1 N</button>
      </div>
      <p className="text-sm text-slate-400 text-center">Tạo các đồng vị Carbon: C-11, C-12, C-13, C-14.</p>
    </div>
  );
};

const ElectronPlanets = () => {
  const [hl, setHL] = useState('ALL');
  return (
    <div className="flex flex-col items-center mt-8 p-6 bg-slate-900 border border-slate-800 rounded-xl">
      <h4 className="text-cyan-400 font-bold mb-6">HỆ HÀNH TINH ELECTRON</h4>
      <div className="flex gap-2 mb-8">
        {['K', 'L', 'M', 'ALL'].map(k => (
          <button key={k} onClick={() => setHL(k)} className={`px-3 py-1 text-xs font-bold rounded ${hl === k ? 'bg-cyan-500 text-slate-900' : 'bg-slate-800 text-cyan-400'}`}>{k}</button>
        ))}
      </div>
      <div className="relative w-64 h-64 flex items-center justify-center mb-4 perspective-1000">
        <div className="w-6 h-6 bg-red-500 rounded-full shadow-[0_0_15px_red] z-20 absolute"></div>
        <div className={`absolute w-24 h-24 transition-opacity duration-300 ${hl === 'ALL' || hl === 'K' ? 'opacity-100' : 'opacity-20'}`} style={{ transform: 'rotateX(65deg)' }}>
          <div className="w-full h-full border-2 border-dashed border-cyan-400 rounded-full animate-[spin_3s_linear_infinite]">
            {[0, 180].map(deg => <div key={deg} className="w-4 h-4 bg-yellow-400 rounded-full absolute shadow-[0_0_10px_yellow] top-1/2 left-1/2" style={{ transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-48px) rotateX(-65deg)` }}></div>)}
          </div>
        </div>
        <div className={`absolute w-40 h-40 transition-opacity duration-300 ${hl === 'ALL' || hl === 'L' ? 'opacity-100' : 'opacity-20'}`} style={{ transform: 'rotateX(65deg)' }}>
          <div className="w-full h-full border-2 border-dashed border-blue-400 rounded-full animate-[spin_6s_linear_infinite_reverse]">
            {[...Array(8)].map((_, i) => <div key={i} className="w-4 h-4 bg-yellow-400 rounded-full absolute shadow-[0_0_10px_yellow] top-1/2 left-1/2" style={{ transform: `translate(-50%, -50%) rotate(${i * 45}deg) translateY(-80px) rotateX(-65deg)` }}></div>)}
          </div>
        </div>
      </div>
    </div>
  );
};

const EnergyFiller = () => {
  const [e, setE] = useState(0);
  const fill = (tot, cap) => Math.min(Math.max(tot, 0), cap);
  const p2 = fill(e - 4, 6);
  const pb = [0, 0, 0];
  if (p2 === 1) pb[0] = 1; else if (p2 === 2) { pb[0] = 1; pb[1] = 1; } else if (p2 === 3) { pb[0] = 1; pb[1] = 1; pb[2] = 1; }
  else if (p2 === 4) { pb[0] = 2; pb[1] = 1; pb[2] = 1; } else if (p2 === 5) { pb[0] = 2; pb[1] = 2; pb[2] = 1; } else if (p2 === 6) { pb[0] = 2; pb[1] = 2; pb[2] = 2; }
  const RBox = ({ c }) => (
    <div className="w-12 h-12 bg-slate-950 border-2 border-cyan-500/50 rounded flex items-center justify-center text-xl font-bold text-cyan-400">
      {c >= 1 && <span className="-mt-1">↑</span>}{c >= 2 && <span className="mt-2">↓</span>}
    </div>
  );
  return (
    <div className="flex flex-col items-center mt-8 p-6 bg-slate-900 border border-slate-800 rounded-xl">
      <h4 className="text-cyan-400 font-bold mb-4">MÁY NẠP NĂNG LƯỢNG (QUY TẮC HUND)</h4>
      <div className="flex items-end gap-6 mb-8 mt-4">
        <div className="flex flex-col items-center gap-2"><RBox c={fill(e, 2)} /><span className="text-xs">1s</span></div>
        <div className="flex flex-col items-center gap-2"><RBox c={fill(e - 2, 2)} /><span className="text-xs">2s</span></div>
        <div className="flex flex-col items-center gap-2"><div className="flex gap-1">{pb.map((c, i) => <RBox key={i} c={c} />)}</div><span className="text-xs">2p</span></div>
      </div>
      <div className="flex gap-4 items-center">
        <button onClick={() => setE(Math.max(0, e - 1))} className="w-12 h-12 rounded-full bg-slate-800 font-black">-</button>
        <div className="text-2xl font-black text-yellow-400 w-16 text-center">{e} e</div>
        <button onClick={() => setE(Math.min(10, e + 1))} className="w-12 h-12 rounded-full bg-blue-600 font-black">+</button>
      </div>
    </div>
  )
}
// Bài 3 - Mô hình 2
const OrbitalGallery = () => {
  const [orb, setOrb] = useState('s');
  return (
    <div className="flex flex-col items-center mt-8 p-6 bg-slate-900 border border-slate-800 rounded-xl">
      <h4 className="text-cyan-400 font-bold mb-4">PHÒNG TRƯNG BÀY ORBITAL</h4>
      <div className="flex gap-4 mb-8">
        <button onClick={() => setOrb('s')} className={`px-6 py-2 font-black rounded-lg ${orb === 's' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}>Orbital s</button>
        <button onClick={() => setOrb('p')} className={`px-6 py-2 font-black rounded-lg ${orb === 'p' ? 'bg-pink-600 text-white' : 'bg-slate-800 text-slate-400'}`}>Orbital p</button>
      </div>
      <div className="relative w-48 h-48 flex items-center justify-center">
        <div className="absolute w-full h-px bg-slate-700/50"></div><div className="absolute w-px h-full bg-slate-700/50"></div><div className="absolute w-full h-px bg-slate-700/50 rotate-45"></div>
        {orb === 's' ? <div className="w-32 h-32 bg-blue-500/40 border-2 border-blue-400 rounded-full shadow-[0_0_30px_rgba(59,130,246,0.5)] animate-pulse"></div> :
          <><div className="absolute w-40 h-12 bg-pink-500/30 border-2 border-pink-400 rounded-full"></div>
            <div className="absolute w-12 h-40 bg-pink-500/30 border-2 border-pink-400 rounded-full"></div></>}
      </div>
    </div>
  )
}
const EPlanets = () => (
  <div className="flex flex-col items-center mt-8 p-6 bg-slate-900 border border-slate-800 rounded-xl">
    <h4 className="text-cyan-400 font-bold mb-6">HỆ HÀNH TINH ELECTRON</h4>
    <div className="relative w-64 h-48 flex items-center justify-center mb-4 perspective-1000">
      <div className="w-6 h-6 bg-red-500 rounded-full absolute shadow-[0_0_15px_red] z-20"></div>
      <div className="absolute w-32 h-32 border-2 border-dashed border-cyan-400 rounded-full animate-[spin_3s_linear_infinite]" style={{ transform: 'rotateX(75deg)' }}></div>
      <div className="absolute w-48 h-48 border-2 border-dashed border-blue-400 rounded-full animate-[spin_6s_linear_infinite_reverse]" style={{ transform: 'rotateX(75deg)' }}></div>
    </div>
  </div>
);

// Extracted RadarChart
// ==========================================
const ChemRadarChart = ({ stats, data, size = 200 }) => {
  const center = size / 2;
  const radius = size / 2 - 40;
  
  let labels = [];
  let values = [];

  if (data && Array.isArray(data)) {
    labels = data.map(d => d.subject || "???");
    values = data.map(d => d.value ?? 0);
  } else if (stats) {
    labels = ["Lý thuyết", "Tính toán", "Nhận diện", "Phản xạ", "Chính xác"];
    values = [stats.theory || 0, stats.calc || 0, stats.ident || 0, stats.speed || 0, stats.acc || 0];
  } else {
    labels = ["Năng lực", "Kỹ năng", "Tốc độ", "Tư duy", "Chính xác"];
    values = [50, 50, 50, 50, 50];
  }

  const numAxes = labels.length;

  const getPoint = (value, index) => {
    const angle = (Math.PI / 2) - (2 * Math.PI * index / numAxes);
    const r = (Math.min(100, Math.max(0, value)) / 100) * radius;
    return `${center + r * Math.cos(angle)},${center - r * Math.sin(angle)}`;
  };

  const polygonPoints = values.map((val, i) => getPoint(val, i)).join(" ");
  const backgroundPolygons = [20, 40, 60, 80, 100].map(level =>
    labels.map((_, i) => getPoint(level, i)).join(" ")
  );

  return (
    <div className="relative flex justify-center items-center">
      <svg width={size} height={size} className="overflow-visible">
        <defs>
          <radialGradient id="radarGradient">
            <stop offset="0%" stopColor="rgba(6, 182, 212, 0.2)" />
            <stop offset="100%" stopColor="rgba(6, 182, 212, 0.6)" />
          </radialGradient>
        </defs>
        {backgroundPolygons.map((pts, i) => (
          <polygon key={i} points={pts} fill="none" stroke="rgba(148, 163, 184, 0.1)" strokeWidth="1" />
        ))}
        {labels.map((_, i) => (
          <line key={i} x1={center} y1={center} x2={getPoint(100, i).split(',')[0]} y2={getPoint(100, i).split(',')[1]} stroke="rgba(148, 163, 184, 0.2)" strokeWidth="1" strokeDasharray="4" />
        ))}
        <polygon points={polygonPoints} fill="url(#radarGradient)" stroke="#06b6d4" strokeWidth="3" strokeLinejoin="round" />
        {labels.map((label, i) => {
          const pt = getPoint(125, i).split(',');
          const val = Math.round(values[i] || 0);
          return (
            <g key={i}>
              <text x={pt[0]} y={pt[1]} fill="#94a3b8" fontSize="10" fontWeight="900" textAnchor="middle" dominantBaseline="middle" className="uppercase tracking-tighter">
                {label}
              </text>
              <text x={pt[0]} y={parseFloat(pt[1]) + 12} fill="#06b6d4" fontSize="10" fontWeight="black" textAnchor="middle" dominantBaseline="middle">
                {val}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export { playSound, MOCK_DATA, Lithium3D, SodiumShells, ElementIdentityCube, IsotopeBalance, ElectronPlanets, EnergyFiller, OrbitalGallery, EPlanets, ChemRadarChart };
