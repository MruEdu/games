/* Build english/help.js from the word list. Run: node scripts/build-english-help.js */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "english/words.js"), "utf8"), ctx);

const CLUES = Object.assign({
  banana: "길고 노란 과일이에요.",
  apple: "빨갛거나 초록인 둥근 과일이에요.",
  book: "글과 그림이 있는 읽을거리예요.",
  cat: "야옹 하고 우는 동물이에요.",
  dog: "멍멍 하고 짖는 동물이에요.",
  school: "공부하러 가는 곳이에요.",
  water: "목마를 때 마시는 것이에요.",
  milk: "소에게서 나는 하얀 음료예요.",
  house: "사람이 사는 곳이에요.",
  friend: "같이 놀고 지내는 사람이에요.",
  bag: "물건을 넣어 메는 것이에요.",
  pen: "글씨를 쓰는 도구예요.",
  pencil: "깎아서 쓰는 필기도구예요.",
  desk: "앉아서 공부하는 가구예요.",
  chair: "앉는 가구예요.",
  door: "드나들 때 여닫는 것이에요.",
  window: "밖을 내다보는 유리 칸이에요.",
  ball: "던지고 차는 둥근 장난감이에요.",
  car: "바퀴로 달리는 탈것이에요.",
  bus: "여러 사람이 함께 타는 큰 차예요.",
  bird: "하늘을 나는 동물이에요.",
  fish: "물에서 헤엄치는 동물이에요.",
  cow: "농장에서 기르는 큰 동물이에요.",
  pig: "꿀꿀 우는 농장 동물이에요.",
  duck: "꽥꽥 우는 물가 새예요.",
  sun: "낮에 하늘을 밝히는 것이에요.",
  moon: "밤에 하늘에 뜨는 것이에요.",
  star: "밤하늘에 반짝이는 것이에요.",
  tree: "잎이 달린 큰 식물이에요.",
  flower: "예쁘게 피는 식물이에요.",
  red: "딸기 같은 색깔이에요.",
  blue: "하늘 같은 색깔이에요.",
  yellow: "병아리 같은 색깔이에요.",
  green: "나뭇잎 같은 색깔이에요.",
  black: "밤하늘처럼 어두운 색깔이에요.",
  white: "눈처럼 밝은 색깔이에요.",
  mom: "나를 낳아 기르는 여자 어른이에요.",
  dad: "나를 낳아 기르는 남자 어른이에요.",
  baby: "아주 어린 아이예요.",
  boy: "남자인 어린이예요.",
  girl: "여자인 어린이예요.",
  hand: "물건을 잡는 몸의 부분이에요.",
  eye: "볼 때 쓰는 몸의 부분이에요.",
  ear: "들을 때 쓰는 몸의 부분이에요.",
  nose: "냄새를 맡는 몸의 부분이에요.",
  mouth: "말하고 먹는 몸의 부분이에요.",
  rice: "숟가락으로 먹는 우리 음식이에요.",
  bread: "밀가루로 구운 음식이에요.",
  egg: "닭이 낳는 음식이에요.",
  cake: "생일 때 자주 먹는 단 음식이에요.",
  hat: "머리에 쓰는 것이에요.",
  shoe: "발에 신는 것이에요.",
  cup: "음료를 담아 마시는 그릇이에요.",
  bed: "누워서 자는 가구예요.",
  happy: "기분이 좋은 상태예요.",
  teacher: "학교에서 가르치는 사람이에요.",
  family: "함께 사는 가까운 사람들이에요.",
  morning: "해가 뜬 뒤의 이른 때예요.",
  night: "해가 진 뒤의 어두운 때예요.",
  hello: "만났을 때 하는 인사예요.",
  big: "크기가 작지 않은 모습이에요.",
  small: "크기가 크지 않은 모습이에요.",
  orange: "귤과 비슷한 색깔이나 과일이에요.",
  pink: "연한 빨간 색깔이에요.",
  brown: "흙이나 나무 같은 색깔이에요.",
  sister: "여자인 형제예요.",
  brother: "남자인 형제예요.",
  grandma: "부모의 어머니예요.",
  grandpa: "부모의 아버지예요.",
  kitchen: "음식을 만드는 방이에요.",
  room: "집 안의 칸이에요.",
  park: "나무와 놀이터가 있는 곳이에요.",
  shop: "물건을 파는 곳이에요.",
  farm: "곡식과 동물을 기르는 곳이에요.",
  horse: "사람이 타고 달리는 동물이에요.",
  sheep: "털이 많은 농장 동물이에요.",
  rabbit: "귀가 긴 작은 동물이에요.",
  mouse: "찍찍 우는 작은 동물이에요.",
  frog: "개굴개굴 우는 동물이에요.",
  rain: "하늘에서 떨어지는 물이에요.",
  snow: "겨울에 하늘에서 내리는 하얀 것이에요.",
  wind: "공기가 움직이는 것이에요.",
  cloud: "하늘에 떠 있는 하얀 덩어리예요.",
  sky: "머리 위에 펼쳐진 곳이에요.",
  hot: "온도가 높은 상태예요.",
  cold: "온도가 낮은 상태예요.",
  long: "길이가 짧지 않은 모습이에요.",
  short: "길이가 길지 않은 모습이에요.",
  new: "방금 생긴 모습이에요.",
  old: "생긴 지 오래된 모습이에요.",
  open: "닫혀 있지 않게 하다예요.",
  close: "열린 것을 닫는 일이에요.",
  sit: "의자에 몸을 두는 일이에요.",
  stand: "두 발로 몸을 세우는 일이에요.",
  walk: "두 발로 천천히 가는 일이에요.",
  sing: "목소리로 노래를 하는 일이에요.",
  dance: "음악에 맞추어 몸을 움직이는 일이에요.",
  draw: "연필로 그림을 만드는 일이에요.",
  swim: "물에서 헤엄치는 일이에요.",
  lunch: "한낮에 먹는 밥이에요.",
  dinner: "저녁에 먹는 밥이에요.",
  juice: "과일을 짜서 만든 음료예요.",
  soup: "국물 있는 음식이에요.",
  fruit: "나무나 덩굴에서 나는 먹을거리예요.",
  monday: "한 주의 시작에 가까운 요일이에요.",
  sunday: "쉬는 날로 많이 쓰는 요일이에요.",
  today: "지금 지나고 있는 날이에요.",
  name: "사람을 부르는 말이에요.",
  eat: "음식을 입에 넣는 일이에요.",
  play: "즐겁게 노는 일이에요.",
  read: "글을 눈으로 보는 일이에요.",
  write: "글자를 적는 일이에요.",
  run: "빨리 뛰는 일이에요.",
  jump: "발을 떼고 뛰어오르는 일이에요.",
  good: "나쁘지 않은 모습이에요.",
  thank: "고마운 마음을 전하는 일이에요.",
  a: "명사 앞에 붙는 짧은 말이에요.",
  i: "말하는 사람 자신을 가리켜요.",
  at: "장소나 때를 가리킬 때 써요.",
  be: "상태나 신분을 말할 때 써요.",
  he: "남자 한 사람을 가리켜요.",
  in: "안쪽을 말할 때 써요.",
  it: "사람 말고 그것을 가리켜요.",
  no: "아니라고 할 때 쓰는 말이에요.",
  of: "무엇의 것인지를 말할 때 써요.",
  on: "위에 있을 때 쓰는 말이에요.",
  to: "방향이나 목적지를 말할 때 써요.",
  we: "나와 다른 사람을 함께 가리켜요.",
  and: "두 말을 이어 줄 때 써요.",
  for: "목적이나 대상을 말할 때 써요.",
  one: "숫자로 맨 처음 세는 수예요.",
  she: "여자 한 사람을 가리켜요.",
  the: "이미 아는 것을 가리킬 때 써요.",
  two: "하나 다음의 수예요.",
  yes: "그렇다고 할 때 쓰는 말이에요.",
  you: "듣는 사람을 가리켜요.",
  five: "넷 다음의 수예요.",
  four: "셋 다음의 수예요.",
  that: "조금 떨어진 것을 가리켜요.",
  they: "여러 사람을 가리켜요.",
  this: "가까이 있는 것을 가리켜요.",
  please: "부탁할 때 붙이는 말이에요.",
  as: "자격이나 모습을 말할 때 써요.",
  by: "방법이나 행위자를 말할 때 써요.",
  do: "어떤 일을 한다는 뜻이에요.",
  go: "다른 곳으로 이동하는 일이에요.",
  if: "조건을 말할 때 앞에 두는 말이에요.",
  or: "둘 중 하나를 고를 때 써요.",
  so: "앞의 일 때문에 뒤를 이을 때 써요.",
  up: "높은 쪽을 가리켜요.",
  camera: "사진을 찍는 기계예요.",
  carrot: "주황빛 채소예요.",
  doctor: "아픈 사람을 돌보는 사람이에요.",
  family: "함께 사는 가까운 사람들이에요.",
  father: "남자 부모예요.",
  mother: "여자 부모예요.",
  student: "배우는 사람이에요.",
  schedule: "할 일을 시간순으로 적은 것이에요.",
  invoice: "값을 청구하는 서류예요.",
  deadline: "일을 마쳐야 하는 마지막 때예요.",
}, require("./english-clues-extra"), {
  of: "앞말과 뒷말을 이어 소유를 말할 때 써요.",
  man: "다 자란 남성을 가리키는 말이에요.",
  may: "허락을 물을 때 쓰는 말이에요.",
  way: "가는 길이나 하는 방법을 함께 물을 때 써요.",
  body: "팔다리가 달린 사람의 전체 모습이에요.",
  both: "두 쪽을 한꺼번에 가리키는 말이에요.",
  cool: "덥지 않고 바람이 좋은 느낌이에요.",
  fine: "탈이 없고 무난한 상태예요.",
  game: "규칙을 두고 즐기는 활동이에요.",
  glad: "반가운 마음이 든 상태예요.",
  hard: "쉽게 들어가지 않을 만큼 굳은 모습이에요.",
  idea: "머릿속에 떠오른 생각거리예요.",
  into: "바깥에서 안쪽으로 들어갈 때 써요.",
  just: "막 그 순간에 일어났다고 말할 때 써요.",
  land: "바다가 아닌 마른 땅이에요.",
  late: "정한 시각을 넘긴 상태예요.",
  many: "셀 수 있는 것이 적은 반대예요.",
  mind: "생각하고 느끼는 속마음이에요.",
  much: "셀 수 없는 양이 적은 반대예요.",
  must: "하지 않으면 안 된다고 말할 때 붙이는 말이에요.",
  news: "새로 전해 들은 이야기예요.",
  sale: "물건을 내놓고 파는 일이에요.",
  same: "서로 다르지 않은 상태예요.",
  side: "가운데가 아닌 가장자리예요.",
  size: "얼마나 큰지를 나타내는 정도예요.",
  soup: "떠먹는 국물 음식이에요.",
  test: "아는 것을 확인하는 물음이에요.",
  trip: "잠깐 다녀오는 길이에요.",
  what: "궁금한 대상을 물을 때 앞에 두는 말이에요.",
  along: "한쪽을 끼고 나란히 갈 때 써요.",
  could: "예전에는 가능했다고 말할 때 써요.",
  floor: "발을 딛는 아랫면이나 건물의 층이에요.",
  group: "함께 모인 사람들의 떼예요.",
  human: "짐승이 아닌 우리 같은 존재를 말해요.",
  image: "눈에 보이거나 사진으로 남은 모습이에요.",
  often: "여러 번 되풀이될 때 쓰는 말이에요.",
  party: "모여서 즐기는 모임이에요.",
  puppy: "아직 어린 개예요.",
  start: "처음으로 출발하는 일이에요.",
  story: "들려주는 옛이야기나 꾸민 이야기예요.",
  style: "하는 방식이나 겉멋이에요.",
  twice: "한 번이 아니라 두 차례예요.",
  video: "움직이는 화면으로 된 기록이에요.",
  woman: "다 자란 여자 어른이에요.",
  wrong: "맞지 않고 어긋난 상태예요.",
  beside: "바로 옆자리를 말할 때 써요.",
  bridge: "강이나 길을 건너게 놓은 구조물이에요.",
  center: "한복판의 자리예요.",
  circle: "둥글게 이어진 모양이에요.",
  corner: "두 면이 만나는 귀퉁이예요.",
  couple: "둘로 이루어진 한 벌이에요.",
  course: "배움이나 일이 흘러가는 순서예요.",
  danger: "다칠 수 있는 상태예요.",
  energy: "움직이게 하는 힘이에요.",
  future: "아직 오지 않은 때예요.",
  ground: "발을 딛는 땅의 겉면이에요.",
  inside: "바깥이 아닌 안쪽이에요.",
  lesson: "배우는 한 시간의 공부예요.",
  memory: "지나간 일을 떠올리는 힘이에요.",
  middle: "양쪽의 복판이에요.",
  number: "세는 데 쓰는 수예요.",
  pretty: "보기에 곱고 사랑스러운 모습이에요.",
  street: "집들 사이로 난 길이에요.",
  brother: "같은 부모의 남자 동기예요.",
  certain: "정해 둔 하나를 가리킬 때 써요.",
  company: "함께 일하는 사람들이 모인 곳이에요.",
  country: "한 나라나 도시 밖의 고장을 말해요.",
  example: "무엇을 보여 주는 본보기 문장이에요.",
  holiday: "학교나 일을 쉬는 날이에요.",
  however: "앞말과 다른 말을 이을 때 써요.",
  nothing: "있는 것이 하나도 없음을 말해요.",
  picture: "그리거나 찍어서 남긴 장면이에요.",
  present: "남에게 주는 선물 꾸러미예요.",
  project: "계획해서 하는 큰 일이에요.",
  website: "인터넷에서 여는 화면 묶음이에요.",
  festival: "모여서 즐기는 큰 잔치예요.",
  notebook: "글씨를 적는 작은 책이에요.",
  apartment: "여러 집이 한 건물에 모인 곳이에요.",
  condition: "지금 어떤 형편인지를 말해요.",
  newspaper: "그날의 소식을 실은 종이 신문이에요.",
  vegetable: "밭에서 나는 나물거리예요.",
  recreation: "쉬면서 즐기는 활동이에요.",
  restaurant: "음식을 사 먹는 가게예요.",
  end: "일이 마무리되는 마지막 지점이에요.",
  gold: "비싸고 누런 금속이에요.",
  home: "돌아가 쉬는 우리 거처예요.",
  line: "곧게 이어진 획이에요.",
  money: "물건을 살 때 내는 값이에요.",
  ticket: "타거나 들어갈 때 내는 종이예요.",
  board: "넓고 평평한 널빤지예요.",
  dress: "한 벌로 된 옷이에요.",
  point: "가리키는 끝이나 아주 작은 표시예요.",
  power: "무엇을 해낼 수 있는 기운이에요.",
  stone: "땅에서 나온 단단한 덩어리예요.",
  taste: "혀로 느끼는 느낌이에요.",
  tooth: "음식을 씹는 입 안의 단단한 부분이에요.",
  track: "달리는 길이나 지나간 자국이에요.",
  partner: "함께하는 상대예요.",
  idea: "머릿속에 새로 떠오른 것이에요.",
  mind: "느끼고 헤아리는 속의 자리예요.",
  way: "어디로 가는지, 어떻게 하는지를 물을 때 써요.",
  woman: "다 자란 여성 어른이에요.",
  inside: "바깥의 반대편이에요.",
  story: "들려주거나 책으로 읽는 내용이에요.",
  style: "하는 투나 겉으로 드러나는 멋이에요.",
  country: "한 국가나 도시 밖의 고장을 말해요.",
  holiday: "학교나 일을 쉬기로 한 날이에요.",
  example: "무엇을 보여 주려고 드는 본이에요.",
  present: "남에게 주는 꾸러미예요.",
  newspaper: "그날의 소식을 실은 종이예요.",
  image: "눈에 보이거나 사진에 남은 모양이에요.",
  land: "바다가 아닌 마른 곳이에요.",
});

const SPECIAL = {
  a: ["I have a book.", "나는 책 한 권을 가지고 있어요."],
  i: ["I am a student.", "나는 학생이에요."],
  at: ["I am at school.", "나는 학교에 있어요."],
  be: ["I want to be kind.", "나는 친절하고 싶어요."],
  he: ["He is my friend.", "그는 내 친구예요."],
  in: ["The book is in the bag.", "책이 가방 안에 있어요."],
  it: ["It is my bag.", "그것은 내 가방이에요."],
  no: ["No, thank you.", "아니요, 괜찮아요."],
  of: ["This is a cup of milk.", "이것은 우유 한 잔이에요."],
  on: ["The book is on the desk.", "책이 책상 위에 있어요."],
  to: ["I go to school.", "나는 학교에 가요."],
  we: ["We play together.", "우리는 함께 놀아요."],
  and: ["I like bread and milk.", "나는 빵과 우유를 좋아해요."],
  for: ["This gift is for you.", "이 선물은 너를 위한 거예요."],
  one: ["I have one pencil.", "나는 연필이 하나 있어요."],
  she: ["She is my sister.", "그녀는 내 언니예요."],
  the: ["The sun is bright.", "해가 밝아요."],
  two: ["I see two birds.", "나는 새 두 마리를 봐요."],
  yes: ["Yes, I can.", "네, 할 수 있어요."],
  you: ["You are my friend.", "너는 내 친구예요."],
  five: ["I have five books.", "나는 책이 다섯 권 있어요."],
  four: ["I see four cats.", "나는 고양이 네 마리를 봐요."],
  that: ["That is my house.", "저것은 우리 집이에요."],
  they: ["They are friends.", "그들은 친구예요."],
  this: ["This is my book.", "이것은 내 책이에요."],
  please: ["Please sit down.", "제발 앉아 주세요."],
  as: ["She works as a teacher.", "그녀는 선생님으로 일해요."],
  by: ["I go to school by bus.", "나는 버스로 학교에 가요."],
  if: ["If it rains, I stay home.", "비가 오면 나는 집에 있어요."],
  or: ["Do you want milk or juice?", "우유와 주스 중에 무엇을 원해요?"],
  so: ["I am tired, so I rest.", "나는 피곤해서 쉬어요."],
  up: ["Look up at the sky.", "하늘을 올려다보세요."],
  can: ["I can swim.", "나는 헤엄칠 수 있어요."],
  may: ["May I sit here?", "여기 앉아도 될까요?"],
  must: ["I must go now.", "나는 지금 가야 해요."],
  will: ["I will help you.", "나는 너를 도울 거예요."],
  could: ["I could not sleep.", "나는 잠을 잘 수 없었어요."],
  might: ["It might rain.", "비가 올지도 몰라요."],
  not: ["I am not tired.", "나는 피곤하지 않아요."],
  do: ["I do my homework.", "나는 숙제를 해요."],
  hello: ["Hello, my friend.", "안녕, 내 친구야."],
  thank: ["Thank you for the gift.", "선물 고마워요."],
  okay: ["Okay, I will wait.", "좋아, 기다릴게요."],
  three: ["I have three apples.", "나는 사과가 세 개 있어요."],
  six: ["I see six stars.", "나는 별 여섯 개를 봐요."],
  ten: ["I count to ten.", "나는 열까지 세요."],
  too: ["This bag is too big.", "이 가방은 너무 커요."],
  very: ["The sky is very blue.", "하늘이 매우 파래요."],
  also: ["I also like music.", "나는 음악도 좋아해요."],
  again: ["Please say it again.", "다시 말해 주세요."],
  only: ["I have only one pen.", "나는 펜이 하나밖에 없어요."],
  just: ["I just arrived.", "나는 방금 도착했어요."],
  now: ["I am ready now.", "나는 지금 준비됐어요."],
  here: ["Come here, please.", "이리 와 주세요."],
  there: ["The park is over there.", "공원은 저기에 있어요."],
  how: ["How are you?", "어떻게 지내요?"],
  who: ["Who is your teacher?", "너희 선생님은 누구예요?"],
  why: ["Why are you late?", "왜 늦었어요?"],
  what: ["What is your name?", "네 이름은 뭐예요?"],
  when: ["When do you eat lunch?", "점심은 언제 먹어요?"],
  where: ["Where is my bag?", "내 가방은 어디에 있어요?"],
  about: ["Tell me about your day.", "오늘 하루에 대해 말해 주세요."],
  after: ["We play after school.", "우리는 방과 후에 놀아요."],
  before: ["Wash your hands before lunch.", "점심 전에 손을 씻으세요."],
  from: ["This letter is from Mom.", "이 편지는 엄마에게서 왔어요."],
  with: ["I play with my friend.", "나는 친구와 함께 놀아요."],
  into: ["The cat jumped into the box.", "고양이가 상자 안으로 뛰어들었어요."],
  than: ["This bag is bigger than that one.", "이 가방이 저것보다 더 커요."],
  because: ["I stayed home because it rained.", "비가 와서 나는 집에 있었어요."],
  above: ["The lamp is above the desk.", "램프가 책상 위쪽에 있어요."],
  across: ["We walked across the park.", "우리는 공원을 가로질러 걸었어요."],
  ago: ["I met her two days ago.", "나는 이틀 전에 그녀를 만났어요."],
  ahead: ["The school is ahead.", "학교가 앞쪽에 있어요."],
  able: ["She is able to swim.", "그녀는 헤엄칠 수 있어요."],
};

const UNCOUNTABLE = new Set([
  "water", "milk", "rice", "bread", "juice", "soup", "rain", "snow", "wind", "air",
  "music", " homework", "homework", "money", "news", "fun", "help", "love", "salt",
  "sugar", "butter", "cheese", "coffee", "paper", "sand", "oil", "ice", "snow",
  "furniture", "information", "advice", "traffic", "weather", "luggage", "equipment",
]);

const PLURAL = new Set(["pants", "scissors", "clothes", "goods", "headquarters", "minutes"]);

function primaryKo(ko) {
  return String(ko || "")
    .split(/[,/]/)[0]
    .replace(/\(.*?\)/g, "")
    .replace(/~/g, "")
    .trim();
}

function hasBatchim(text) {
  const ch = String(text || "").trim().slice(-1);
  const code = ch.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return false;
  return (code - 0xac00) % 28 !== 0;
}

function eul(text) {
  return text + (hasBatchim(text) ? "을" : "를");
}

function polite(dict) {
  const word = primaryKo(dict);
  if (!word.endsWith("다")) return word;
  if (word.endsWith("하다")) return `${word.slice(0, -2)}해요`;
  if (word.endsWith("되다")) return `${word.slice(0, -2)}돼요`;
  const stem = word.slice(0, -1);
  if (!stem) return word;
  if (hasBatchim(stem)) return `${stem}어요`;
  return `${stem}요`;
}

function kindOf(en, ko) {
  const key = String(en || "").toLowerCase();
  const p = primaryKo(ko);
  if (SPECIAL[key] || /~/.test(ko) || /^(그리고|또는|그러나|그래서|만약|또한|그래서)$/.test(p)) return "func";
  if (["who", "why", "what", "when", "where", "how", "this", "that", "these", "those"].includes(key)) return "func";
  if (p.endsWith("다")) return "verb";
  if (/(은|운|한|적인|스러운|다운|있는|없는)$/.test(p) || /^(큰|긴|먼|쓴|짠|단)$/.test(p)) return "adj";
  if (/(히|하여|에|러)$/.test(p) || (/(로)$/.test(p) && !/(도로|통로)$/.test(p)) || ["잘", "매우", "자주", "다시", "거의", "항상", "혼자", "바로", "또한", "이미", "함께"].includes(p)) return "adv";
  return "noun";
}

function article(en) {
  return /^[aeiou]/i.test(en) ? "an" : "a";
}

function exampleFor(en, ko) {
  const key = String(en || "").toLowerCase();
  if (SPECIAL[key]) return { example: SPECIAL[key][0], gloss: SPECIAL[key][1] };
  const p = primaryKo(ko) || ko;
  const kind = kindOf(en, ko);
  if (kind === "verb") {
    return {
      example: `I ${en} every day.`,
      gloss: `나는 날마다 ${polite(p)}.`,
    };
  }
  if (kind === "adj") {
    const look = p.endsWith("다") ? polite(p) : `${p} 모습이에요`;
    return {
      example: `It is ${en}.`,
      gloss: p.endsWith("다") ? `그것은 ${look}.` : `그것은 ${look}.`,
    };
  }
  if (kind === "adv") {
    if (/(로|에|러)$/.test(p) && !/(도로|통로)$/.test(p)) {
      return {
        example: `We went ${en}.`,
        gloss: `우리는 ${p} 갔어요.`,
      };
    }
    return {
      example: `She did it ${en}.`,
      gloss: `그녀는 그것을 ${p} 했어요.`,
    };
  }
  if (kind === "func") {
    return {
      example: `Please read this short line with ${en}.`,
      gloss: `짧은 문장에서 이 말을 찾아보세요.`,
    };
  }
  if (PLURAL.has(key)) {
    return {
      example: `I need new ${en}.`,
      gloss: `나는 새 ${eul(p)} 필요로 해요.`,
    };
  }
  if (UNCOUNTABLE.has(key)) {
    return {
      example: `I like ${en}.`,
      gloss: `나는 ${eul(p)} 좋아해요.`,
    };
  }
  return {
    example: `I see ${article(en)} ${en}.`,
    gloss: `나는 ${eul(p)} 봐요.`,
  };
}

function defaultClue(en, ko) {
  const kind = kindOf(en, ko);
  if (kind === "verb") return "무엇을 하는지를 나타내는 말이에요.";
  if (kind === "adj") return "어떤 모습인지를 나타내는 말이에요.";
  if (kind === "adv") return "어떻게 하는지를 덧붙이는 말이에요.";
  if (kind === "func") return "문장 안에서 다른 말을 이어 주는 짧은 말이에요.";
  return "사람, 물건, 곳을 가리키는 말일 수 있어요.";
}

function leaks(text, en, ko) {
  const hay = String(text || "");
  const word = String(en || "").toLowerCase();
  if (word.length >= 2 && hay.toLowerCase().includes(word)) return true;
  const parts = String(ko || "").split(/[,/]/).map((part) => primaryKo(part)).filter(Boolean);
  return parts.some((part) => {
    if (part.length >= 2) return hay.includes(part);
    return hay === part || hay.includes(`${part} `) || hay.startsWith(part);
  });
}

const help = {};
const seen = new Set();
for (const list of Object.values(ctx.window.ENGLISH_WORDS)) {
  for (const item of list) {
    const key = `${item.en}\t${item.ko}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const made = exampleFor(item.en, item.ko);
    let clue = CLUES[item.en] || defaultClue(item.en, item.ko);
    if (leaks(clue, item.en, item.ko)) clue = defaultClue(item.en, item.ko);
    if (leaks(clue, item.en, item.ko)) clue = "보기를 보고 천천히 골라 보세요.";
    help[key] = { clue, example: made.example, gloss: made.gloss };
  }
}

const lines = ["window.ENGLISH_HELP = {"];
for (const key of Object.keys(help).sort()) {
  const item = help[key];
  lines.push(`  ${JSON.stringify(key)}: { clue: ${JSON.stringify(item.clue)}, example: ${JSON.stringify(item.example)}, gloss: ${JSON.stringify(item.gloss)} },`);
}
lines.push("};");
lines.push("");
fs.writeFileSync(path.join(root, "english/help.js"), lines.join("\n"));
console.log("wrote", seen.size, "help entries");
