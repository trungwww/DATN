import { RawSampleQuestion, HighSchoolGrade as SampleGrade } from './types';

const STUDENTS = ['Linh', 'Minh', 'An', 'Mai', 'Nam'];
const GROUPS = ['the students', 'the players', 'the children', 'the dancers', 'the volunteers'];
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const ADJECTIVES = ['useful', 'interesting', 'important', 'exciting', 'expensive'];
const ADVERBS = ['clearly', 'politely', 'quickly', 'carefully', 'confidently'];
const GRADE_TOPICS: Record<SampleGrade, string> = {
  'Lớp 10': 'Ngữ pháp tiếng Anh cơ bản',
  'Lớp 11': 'Ngữ pháp và cấu trúc tiếng Anh',
  'Lớp 12': 'Ngữ pháp tiếng Anh nâng cao',
};

function question(
  questionText: string,
  correctOption: string,
  distractors: [string, string, string],
  explanation: string,
  cognitiveLevel: RawSampleQuestion['cognitiveLevel']
): RawSampleQuestion {
  return {
    questionText,
    correctOption,
    distractors,
    explanation,
    topic: 'Tiếng Anh',
    cognitiveLevel,
  };
}

export function generateEnglishQuestions(
  grade: SampleGrade,
  setIndex: number
): RawSampleQuestion[] {
  const variant = (setIndex - 1) % STUDENTS.length;
  const student = STUDENTS[variant];
  const group = GROUPS[variant];
  const weekday = WEEKDAYS[variant];
  const adjective = ADJECTIVES[variant];
  const adverb = ADVERBS[variant];
  const topic = GRADE_TOPICS[grade];

  return [
    question(
      `Every morning, ${student} ___ to school by bus.`,
      'goes',
      ['go', 'is going', 'went'],
      'Chủ ngữ ngôi thứ ba số ít ở thì hiện tại đơn đi với động từ thêm -s hoặc -es.',
      'comprehension'
    ),
    question(
      `Last ${weekday}, ${student} ___ a letter to a friend.`,
      'wrote',
      ['writes', 'is writing', 'has written'],
      'Dấu hiệu thời gian “Last ...” cho biết hành động đã hoàn tất trong quá khứ, nên dùng quá khứ đơn.',
      'comprehension'
    ),
    question(
      `Look! ${group} ___ football in the school yard.`,
      'are playing',
      ['plays', 'played', 'is playing'],
      '“Look!” diễn tả hành động đang xảy ra; chủ ngữ số nhiều dùng “are” trong hiện tại tiếp diễn.',
      'comprehension'
    ),
    question(
      `This book is ___ than the one I read last week.`,
      `more ${adjective}`,
      [`most ${adjective}`, adjective, `as ${adjective} as`],
      'So sánh hơn với tính từ dài thường dùng cấu trúc “more + adjective + than”.',
      'comprehension'
    ),
    question(
      'There is not ___ water left in the bottle.',
      'much',
      ['many', 'a few', 'several'],
      '“Water” là danh từ không đếm được nên trong câu phủ định thường dùng “much”.',
      'comprehension'
    ),
    question(
      'If you leave now, you ___ the first train.',
      'will catch',
      ['caught', 'would catch', 'have caught'],
      'Câu điều kiện loại một có mệnh đề if ở hiện tại đơn và mệnh đề chính dùng “will + động từ”.',
      'application'
    ),
    question(
      'The classroom ___ by the students every afternoon.',
      'is cleaned',
      ['cleans', 'cleaned', 'is cleaning'],
      'Câu bị động hiện tại đơn có dạng “am/is/are + past participle”; classroom là chủ ngữ số ít.',
      'application'
    ),
    question(
      'The girl ___ won the English prize is my cousin.',
      'who',
      ['which', 'where', 'whose'],
      'Đại từ quan hệ “who” thay cho người và làm chủ ngữ trong mệnh đề quan hệ.',
      'application'
    ),
    question(
      'The students enjoy ___ English songs after class.',
      'singing',
      ['sing', 'to sing', 'sang'],
      'Động từ “enjoy” được theo sau bởi danh động từ V-ing.',
      'application'
    ),
    question(
      `I ___ at this school since ${2020 + variant}.`,
      'have studied',
      ['studied', 'am studying', 'will study'],
      '“Since” nêu mốc thời gian bắt đầu; hành động kéo dài đến hiện tại dùng hiện tại hoàn thành.',
      'application'
    ),
    question(
      'When he was younger, he ___ football after school.',
      'used to play',
      ['is used to play', 'uses to play', 'was playing'],
      '“Used to + động từ nguyên mẫu” diễn tả thói quen trong quá khứ nay không còn.',
      'application'
    ),
    question(
      'Nam said, “I am tired.” Nam said that he ___ tired.',
      'was',
      ['is', 'will be', 'has been'],
      'Khi lùi thì trong câu tường thuật, “am” chuyển thành “was”.',
      'application'
    ),
    question(
      'You ___ show your student card before entering the exam room.',
      'must',
      ['might', 'would', 'could'],
      '“Must” diễn tả sự cần thiết hoặc yêu cầu bắt buộc trong tình huống này.',
      'application'
    ),
    question(
      '___ it was raining, the team continued the match.',
      'Although',
      ['Because', 'Unless', 'So'],
      '“Although” nối hai mệnh đề có ý tương phản: trời mưa nhưng trận đấu vẫn tiếp tục.',
      'application'
    ),
    question(
      `${student} answered the teacher’s question ___.`,
      adverb,
      [adjective, `more ${adjective}`, `the ${adjective}`],
      'Động từ “answered” được bổ nghĩa bằng trạng từ; trạng từ thường mô tả cách hành động diễn ra.',
      'application'
    ),
    question(
      'If they had checked the map, they ___ lost.',
      'would not have got',
      ['will not get', 'would not get', 'did not get'],
      'Câu điều kiện loại ba diễn tả điều trái với quá khứ: If + past perfect, would have + past participle.',
      'advancedApplication'
    ),
    question(
      'Despite ___ tired, she finished the assignment on time.',
      'being',
      ['was', 'be', 'to be'],
      'Sau “despite” là danh từ hoặc danh động từ; ở đây dùng “being tired”.',
      'advancedApplication'
    ),
    question(
      'No sooner ___ than the lights went out.',
      'had the show started',
      ['the show had started', 'did the show started', 'the show starts'],
      'Cấu trúc đảo ngữ “No sooner + had + subject + past participle + than”.',
      'advancedApplication'
    ),
    question(
      'Not only ___ the project, but he also presented it to the class.',
      'did he complete',
      ['he completed', 'he did complete', 'completed he'],
      'Khi “Not only” đứng đầu câu, mệnh đề được đảo trợ động từ lên trước chủ ngữ.',
      'advancedApplication'
    ),
    question(
      'I wish I ___ more time to practise last week.',
      'had had',
      ['have', 'would have', 'had'],
      '“Wish” diễn tả điều trái với quá khứ dùng quá khứ hoàn thành: “wish + subject + had + past participle”.',
      'advancedApplication'
    ),
  ].map((item) => ({ ...item, topic }));
}
