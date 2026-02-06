## Mô tả chung:
- Xây dựng hệ CSDL quản lý thông tin theo một kịch bản cho trước sử dụng hệ quản trị
CSDL dựa trên SQL, cùng tất cả các kiến thức trong tài liệu giảng dạy về CSDL nâng cao
đã được cung cấp.
- Xây dựng giao diện cơ bản để thực hiện các chức năng và ứng dụng của hệ thống. Học
viên có thể sử dụng bất kỳ ngôn ngữ lập trình nào để xây dựng giao diện.

## Kế hoạch thực hiện:
Phần | Mô tả công việc | Thời hạn | Điểm

1  
Hình thành nhóm, nhận kịch bản xây dựng CSDL.  
31/12/2025  
0

2  
Thiết kế khái niệm, thiết kế logic, và chuẩn hóa dữ
liệu.  
Xây dựng cơ sở dữ liệu sử dụng các hệ quản trị
CSDL quen thuộc đối với học viên.  
Xây dựng giao diện; kết nối giao diện với CSDL đã
có; thực hiện các ứng dụng theo yêu cầu của đề
bài.  
Nộp báo cáo tổng thể.  

07/2/2026  
40%

3  
Vận hành hệ thống  
Ngày thi  
50%

## Yêu cầu:
Báo cáo BTL phải được soạn thảo bằng MSWord và nộp qua email đến địa chỉ
hoand@ptit.edu.vn . Mỗi nhóm cử một đại diện liên lạc với giáo viên, mọi thắc mắc, yêu cầu,
báo cáo của nhóm phải được trao đổi thông qua đại diện của nhóm. Sau khi đăng ký, mỗi
nhóm học viên sẽ có mã số. Tiêu đề email (trong suốt quá trình làm bài tập lớn) phải có thông
tin của lớp ([M25CQCS02] cho lớp KHMT, hoặc [M25CQIS02] cho lớp HTTT) và thông tin về
mã nhóm (ví dụ: [M25CQCS02] nhóm 2 nộp báo cáo). Tất cả các email gửi không đúng theo
chỉ dẫn sẽ không được xử lý.

## Phần 2
- Sau khi được giao “kịch bản thế giới thực”, mỗi nhóm học viên phải thực hiện xây dựng
CSDL theo các yêu cầu tối thiểu đã nêu trong đề cương.
- Xây dựng lược đồ E-R chi tiết dựa trên các phân tích yêu cầu đã có và mô tả các thành
phần trong lược đồ ER.
- Chuyển đổi từ lược đồ E-R sang tập các lược đồ quan hệ, biểu diễn rõ mối liên kết giứa
các thuộc tính khóa chính, khóa ngoại.
- Xây dựng các phụ thuộc hàm và chuẩn hóa từng lược đồ quan hệ về dạng chuẩn BCNF.
- Xây dựng CSDL ở mức logic: Trong phần này, các học viên sử dụng một hệ quản trị CSDL
có sử dụng câu lệnh SQL (VD: SQL Server, MySQL, ...) để xây dựng cơ sở dữ liệu. Học
viên phải xây dựng đủ các bảng sau khi chuẩn hóa, nhập đầy đủ dữ liệu cho các bảng để
thực hiện các lệnh truy vấn cũng như các ứng dụng của hệ thống đã được miêu tả.

- Xây dựng ứng dụng: Học viên sử dụng một công cụ lập trình để xây dựng giao diện kết
nối CSDL với người sử dụng. Thực hiện các thao tác CSDL thông qua giao diện đó, hiển
thị kết quả các ứng dụng truy vấn dữ liệu đã được nêu trong yêu cầu tối thiểu của đề bài.

## Yêu cầu:
- Cơ sở dữ liệu phải thể hiện đủ quy mô theo đề bài, lược đồ ER phải bao gồm tất cả các
loại tập thực thể, tất cả các loại thuộc tính, tất cả các loại liên kết giữa các tập thực thể.
- Trong quá trình chuẩn hóa, phải có ít nhất 1 lược đồ không thuộc dạng chuẩn BCNF và
các ràng buộc về CSDL cần thể hiện rõ lý do về việc này. Học viên triển khai đầy đủ các
bước để chuẩn hóa lược đồ về dạng chuẩn BCNF.
- Dữ liệu được nhập đầy đủ trong tất cả các bảng để chạy các ứng dụng truy vấn.
- Toàn bộ các ràng buộc trong CSDL phải được thực hiện bằng các câu lệnh SQL và phải
được trình bày cụ thể trong báo cáo.

## Báo cáo bao gồm:
1. Phân tích các yêu cầu về dữ liệu cần được lưu trữ. Các thông tin liên quan cần thu thập
và lưu trữ cũng cần được mô tả rõ; các ứng dụng được triển khai trên hệ CSDL.
2. Lược đồ E-R của hệ CSDL cần xây dựng và mô tả chi tiết lược đồ đó.
3. Các lược đồ quan hệ sau khi ánh xạ từ lược đồ ER (đầy đủ các liên kết khóa chính-khóa
ngoại giữa các lược đồ). Xây dựng các phụ thuộc hàm của từng lược đồ, thông tin về
các khóa của các lược đồ, và kết quả các bước chuẩn hóa từng lược đồ về dạng chuẩn
BCNF.
4. Toàn bộ quá trình cài đặt cơ sở dữ liệu, minh chứng về dữ liệu đã được nạp trong CSDL,
toàn bộ các giao diện ứng dụng, cùng thông tin của các bảng dữ liệu cũng như các ứng
dụng (truy vấn, cập nhật, bổ sung dữ liệu) của chúng. Các mô tả về các ràng buộc về
dữ liệu đã được xây dựng.

Nộp báo cáo tổng thể về sản phẩm đã làm được qua email cho giảng viên.

## Phần 3:
Các nhóm học viên lần lượt báo cáo trước lớp về các kết quả đã đạt được. Thực hiện các yêu cầu
cụ thể của giáo viên trong đề cương BTL.

## Yêu cầu:
- Toàn bộ các thành viên của từng nhóm phải có mặt trong lúc báo cáo.
- Từng thành viên trong nhóm phải thực hiện được các yêu cầu của giáo viên cũng như trả
lời các câu hỏi cụ thể.

## Chấm điểm
Điểm tối đa cho từng phần được chấm theo thang điểm 10, trọng số của từng đầu điểm được
nêu rõ trong bảng kế hoạch. Thời hạn nộp báo cáo là 23h59’ vào ngày được ghi trong kế
hoạch thực hiện. Các báo cáo nộp không đúng hạn hoặc không nộp sẽ không được tính điểm.
Điểm báo cáo nộp qua email được tính theo nhóm, và điểm báo cáo demo được tính theo cá
nhân.

Lưu ý: Báo cáo BTL gửi qua email chỉ được gồm một file duy nhất (định dạng MS Word, hoặc
PDF).

---

## Đề tài 8: Xây dựng Hệ CSDL quản lý dạy học theo tín chỉ.

### Các yêu cầu tối thiểu về CSDL bao gồm:
• Thông tin cơ bản về sinh viên, giảng viên, khoa đào tạo, môn học, phòng học, lớp, khóa học.  
• Mã sinh viên phải thể hiện được thông tin về khóa đào tạo, khoa đào tạo, loại hình đào tạo.  
Mã của môn học phải thể hiện được thông tin về chuyên ngành và khoa quản lý. Một khoa có
thể đào tạo nhiều chuyên ngành, và quản lý nhiều môn học cho mỗi ngành.  
• Sinh viên học các môn học. Mỗi sinh viên có thể học một môn học nhiều lần trong nhiều kỳ
khác nhau. Một học kỳ, một sinh viên không thể học một môn nào đó 2 lần. Trong mỗi học kỳ,
sinh viên chỉ được học tối đa 20 tín chỉ.  
• Thông tin về môn học có yêu cầu về môn học trước và môn học sau. Sinh viên chỉ được học
môn nào đó nếu đã hoàn thành các môn học tiên quyết của môn đó. Sinh viên thi hết môn có
thể đạt điểm qua môn hoặc không qua môn.  
• Sinh viên thuộc một chuyên ngành nào đó chỉ được học tối đa 3 môn không thuộc chuyên
ngành của mình (trừ các môn cơ bản).  
• Điểm trung bình của sinh viên được tính dựa trên trọng số là số tín chỉ của mỗi môn học.
Điểm của sinh viên cho mỗi môn học được lấy điểm cao nhất trong các lần đã học môn đó.  
• Mỗi lớp học của từng môn học được tổ chức tại một phòng học nhất định. Số sinh viên học
trong lớp đó không được vượt quá số ghế ngồi trong phòng học. Các lớp học không được
trùng giờ tại một phòng học.  
• Các giảng viên được quản lý bởi các khoa đào tạo. Các giảng viên dạy và soạn các môn học.
Mỗi học kỳ, một giảng viên chỉ được dạy tối đa 8 lớp. Mỗi lớp dạy 1 môn nào đó cho nhiều
sinh viên. Mỗi học kỳ kéo dài trong 16 tuần. Lương tháng của giảng viên dựa trên tổng số tiết
trong mỗi học kỳ, nhân với đơn giá mỗi tiết, chia cho 4 tháng.  
• Học viên phải nhập đủ dữ liệu quản lý đào tạo và lịch giảng dạy cho ít nhất 1 học kỳ, nên nhập
nhiều hơn 1 học kỳ để có thông tin về điểm học lại của các sinh viên.

### Các yêu cầu tối thiểu về ứng dụng:
• Thực hiện các chức năng thêm/xoá/sửa/tìm kiếm các đối tượng trong hệ thống như sinh viên,
thành tích học tập, lớp học, môn học, giảng viên, khoa, học kỳ.  
• Danh sách thống kê về điểm trung bình của mỗi sinh viên của từng lớp hoặc từng khoa, hoặc
từng khóa, theo từng học kỳ và điểm trung bình tích lũy đến thời điểm hiện tại. Sắp xếp danh
sách thống kê sinh viên theo thứ tự giảm dần về tổng số môn học đã học (không tính số lần
học lại), và tổng số tín chỉ nợ môn.  
• Thông tin cảnh báo học tập đối với các sinh viên có điểm trung bình tích lũy dưới ngưỡng (do
Học viện tự thiết lập ngưỡng), hoặc có tổng số tín chỉ chưa qua môn (do Học viên tự thiết lập
ngưỡng cảnh báo). Điều kiện qua môn hoặc không qua môn dựa trên điểm tổng kết cuối kỳ
của sinh viên cho mỗi môn học tại mỗi lần học.  
• Hiển thị danh sách các GV kèm lương tháng trong một học kỳ nào đó. Trong danh sách cũng
cần hiển thị thông tin cảnh báo đối với các Giảng viên không đủ số giờ dạy trong học kỳ đó.
Ngưỡng cảnh báo cho số giờ dạy đủ của GV do Học viên tự xác định.  
• Thông tin về tần suất sử dụng của tất cả các phòng học trong một học kỳ, sắp xếp theo thứ tự
tần suất giảm dần.  
• Các ràng buộc số lượng bản ghi trong CSDL cũng cần phải được thể hiện trong ứng dụng.
