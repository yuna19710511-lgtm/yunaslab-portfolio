/* 항목은 "한국어|영어" 한 줄씩. 여기에 한 줄 추가하면 화면에 바로 늘어납니다. */
const D = s => s.trim().split('\n').map(x => x.trim().split('|'));
const TABS = [
{t:'장르',g:[
 {k:'genre',n:'장르',max:2,o:D(`로맨스|romance
미스터리|mystery
휴먼|human drama
코미디|comedy
판타지·SF|fantasy science fiction
사극|Korean historical drama
스릴러|thriller
공포|horror
액션|action
누아르|film noir
청춘|coming-of-age
가족|family drama
범죄 수사|crime investigation
재난|disaster
로드무비|road movie
뮤지컬|musical
다큐멘터리|documentary
광고|commercial
뮤직비디오|music video
음식|food film
여행|travel film
동화|fairy tale`)},
 {k:'look',n:'화면 질감',max:1,only:'live',o:D(`실사 영화|photorealistic live-action cinema
35mm 필름|live action shot on 35mm film with natural grain
16mm 독립영화|live action shot on grainy 16mm film
옛날 캠코더|1990s camcorder footage
흑백 영화|black-and-white cinema
다큐 화면|observational documentary footage
휴대폰 촬영|handheld smartphone footage
광고 화면|polished high-end commercial footage
뉴스 화면|television news footage
CCTV 화면|grainy security camera footage`)},
 {k:'ani',n:'애니메이션 풍',max:2,only:'ani',o:D(`손그림 극장판풍|hand-drawn theatrical 2D anime with painterly backgrounds
청춘 애니풍|modern 2D anime with detailed skies and glowing light
90년대 TV 애니풍|1990s cel-animated TV anime
소년 만화풍|dynamic action manga style with bold lines
순정 만화풍|delicate romance manga style with large expressive eyes
사이버펑크 애니풍|dark cyberpunk anime
웹툰풍|clean Korean webtoon style
3D 가족 영화풍|polished stylized 3D family animation
3D 만화풍|cel-shaded 3D animation
미국 히어로 만화풍|American superhero comic book style with halftone dots
옛날 흑백 만화영화풍|1930s black-and-white rubber hose cartoon
단순한 선 그림풍|minimal line-art animation
수묵화풍|East Asian ink wash painting animation
민화풍|Korean minhwa folk painting animation
수채화풍|soft watercolor animation
유화풍|oil painting animation with visible brush strokes
색연필풍|colored pencil animation
연필 스케치풍|rough pencil sketch animation
목판화풍|woodblock print animation
그림책풍|children's picture book illustration animation
클레이풍|claymation stop motion
인형 스톱모션풍|handmade puppet stop motion
종이 오리기풍|paper cutout animation
펠트 인형풍|needle-felted wool stop motion
그림자극풍|shadow puppet animation
픽셀 게임풍|retro pixel art game animation
실사 위에 그린 풍|rotoscoped animation`)}]},
{t:'장소와 시간',g:[
 {k:'place',n:'장소',max:1,o:D(`편의점 앞|in front of a 24-hour convenience store
좁은 골목|a narrow back alley
지하철 안|inside a subway car
지하철 승강장|a subway platform
버스 정류장|a bus stop
카페|a small cafe
오래된 식당|an old family-run restaurant
포장마차|a street food tent bar
옥상|an apartment rooftop
한강 공원|a park by the Han River
아파트 거실|an apartment living room
작은 부엌|a small home kitchen
원룸|a cramped studio apartment
엘리베이터|inside an elevator
계단|a concrete stairwell
지하 주차장|an underground parking garage
사무실|an office
회의실|a meeting room
방송국|a television broadcasting station
병원 복도|a hospital corridor
교실|a school classroom
도서관|a library
극장|an old movie theater
시장|a traditional market
공항|an airport terminal
기차 안|inside a moving train
자동차 안|inside a car
바닷가|a beach
숲속|a deep forest
시골 마을|a quiet country village
궁궐 마당|a royal palace courtyard
폐건물|an abandoned building
우주선|inside a spaceship`)},
 {k:'time',n:'시간',max:1,o:D(`새벽|in the small hours before dawn
해 뜰 무렵|at sunrise
아침|in the morning
한낮|at midday
늦은 오후|in the late afternoon
해 질 녘|at sunset
초저녁|in the early evening
밤|at night
자정|at midnight`)},
 {k:'weather',n:'날씨와 계절',max:2,o:D(`맑음|clear sky
흐림|overcast sky
보슬비|light drizzle
쏟아지는 비|heavy rain
비 갠 뒤|just after the rain with wet ground
안개|thick fog
첫눈|first snow of the year
눈보라|a snowstorm
바람|strong wind
천둥번개|thunder and lightning
봄 벚꽃|spring with cherry blossoms
한여름|midsummer heat
가을 낙엽|autumn with falling leaves
한겨울|deep winter cold`)},
 {k:'era',n:'시대',max:1,o:D(`현재|present day
1970년대|the 1970s
1980년대|the 1980s
1990년대|the 1990s
1999년 마지막 날|New Year's Eve 1999
2000년대 초|the early 2000s
조선 시대|the Joseon dynasty
1930년대|the 1930s
가까운 미래|the near future
먼 미래|the distant future`)}]},
{t:'인물',x:'hero',g:[
 {k:'who',n:'누가 나오나요',max:2,o:D(`20대 여성|a Korean woman in her twenties
20대 남성|a Korean man in his twenties
30대 여성|a Korean woman in her thirties
30대 남성|a Korean man in his thirties
중년 여성|a middle-aged Korean woman
중년 남성|a middle-aged Korean man
할머니|an elderly Korean woman
할아버지|an elderly Korean man
여자아이|a young Korean girl
남자아이|a young Korean boy
고등학생|a Korean high school student
연인|a Korean couple
친구 둘|two Korean friends
가족|a Korean family
낯선 사람|a stranger whose face is hard to see
많은 사람|a crowd
강아지|a dog
고양이|a cat
로봇|a robot
아무도 없음|no people in frame`)},
 {k:'mood',n:'감정',max:3,o:D(`설렘|fluttering excitement
그리움|longing
외로움|loneliness
따뜻함|warmth
슬픔|sadness
후회|regret
긴장|tension
불안|anxiety
두려움|fear
분노|anger
놀람|surprise
어색함|awkwardness
유쾌함|cheerfulness
희망|hope
평온함|calm
허무함|emptiness
신비로움|wonder
결심|determination`)},
 {k:'act',n:'움직임',max:3,o:D(`멈춰 선다|stops in place
뒤돌아본다|looks back over the shoulder
천천히 걷는다|walks slowly
뛰어간다|runs
숨는다|hides
문을 연다|opens a door
손을 뻗는다|reaches out a hand
눈물을 참는다|holds back tears
웃음을 터뜨린다|bursts out laughing
고개를 숙인다|lowers the head
마주 본다|faces the other person
창밖을 본다|looks out the window
전화를 받는다|answers a phone
편지를 읽는다|reads a letter
물건을 떨어뜨린다|drops something
춤을 춘다|dances
음식을 먹는다|eats
떠난다|walks away`)}]},
{t:'빛과 색',g:[
 {k:'light',n:'빛',max:3,o:D(`등불|warm lantern light
촛불|flickering candlelight
가로등|a single street lamp
네온 간판|glowing neon signs
형광등|cold fluorescent light
깜빡이는 전등|a flickering bulb
텔레비전 불빛|the glow of a television
휴대폰 불빛|the glow of a phone screen
창으로 드는 햇빛|sunlight streaming through a window
노을빛|golden sunset light
푸른 달빛|blue moonlight
부드러운 낮빛|soft diffused daylight
뒤에서 비치는 빛|strong backlight
인물만 비추는 조명|a single spotlight on the subject
그림자가 짙은 빛|hard light with deep shadows
안개 속 빛줄기|light beams through haze
자동차 전조등|passing car headlights
모닥불|campfire light
물에 비친 빛|rippling reflections of light on water
번개|flashes of lightning`)},
 {k:'tone',n:'색감',max:2,o:D(`따뜻한 주황|warm amber tones
차가운 파랑|cold blue tones
청록과 주황|teal and orange grade
물 빠진 색|desaturated colors
진한 색|rich saturated colors
파스텔|soft pastel colors
빛바랜 사진|faded vintage photo colors
초록빛 도는 밤|greenish night tones
붉은색 포인트|muted colors with one red accent
흑백|black and white
밝고 깨끗하게|bright clean whites
어둡고 무겁게|dark low-key tones`)}]},
{t:'카메라',g:[
 {k:'size',n:'얼마나 가까이',max:1,o:D(`아주 멀리|extreme wide shot
멀리|wide shot
온몸|full shot
무릎 위|medium full shot
허리 위|medium shot
가슴 위|medium close-up
얼굴|close-up
눈이나 손끝|extreme close-up
두 사람 함께|two-shot
어깨너머로|over-the-shoulder shot
물건만|insert shot of an object`)},
 {k:'angle',n:'어디서 보나요',max:1,o:D(`눈높이|eye level
아래에서 위로|low angle looking up
위에서 아래로|high angle looking down
바로 위에서|top-down overhead view
바닥에서|ground-level view
하늘에서|aerial drone view
비스듬히|tilted Dutch angle
뒤에서|from behind the subject
옆에서|side profile view
문틈으로|seen through a half-open door
창문 너머로|seen through a window
거울에 비쳐서|seen in a mirror reflection
주인공 눈으로|first-person point of view`)},
 {k:'move',n:'어떻게 움직이나요',max:1,o:D(`가만히|locked-off static camera
천천히 다가가기|slow push in
천천히 멀어지기|slow pull back
빠르게 다가가기|fast push in
옆으로 따라가기|tracking sideways with the subject
뒤에서 따라가기|following the subject from behind
앞에서 이끌기|leading the subject from the front
한 바퀴 돌기|orbiting around the subject
좌우로 둘러보기|slow pan
위로 훑기|tilt up
아래로 훑기|tilt down
위로 떠오르기|crane up
손에 들고 흔들리게|handheld camera with natural shake
휙 돌리기|whip pan
초점 옮기기|rack focus
한 번에 이어 찍기|one continuous long take`)},
 {k:'lens',n:'렌즈와 속도',max:3,o:D(`배경 흐리게|shallow depth of field
전부 또렷하게|deep focus
넓게 담는 렌즈|24mm wide-angle lens
눈으로 보는 느낌|50mm lens
인물용 렌즈|85mm portrait lens
멀리서 당겨 찍기|200mm telephoto lens
아주 작은 것 확대|macro lens
영화관 화면 번짐|anamorphic lens flares
느린 화면|slow motion
빨리 감기|time-lapse
멈춘 듯한 순간|near-frozen moment in extreme slow motion`)}]},
{t:'소리와 대사',x:'say',g:[
 {k:'sound',n:'들리는 소리',max:4,o:D(`빗소리|rain
바람 소리|wind
발소리|footsteps
시계 초침|a ticking clock
파도|ocean waves
새소리|birdsong
풀벌레|night insects
차 소리|distant traffic
지하철 소리|subway rumble
사람들 웅성거림|murmuring crowd
문 여는 소리|a door creaking open
전화벨|a ringing phone
숨소리|quiet breathing
심장 소리|a heartbeat
지글지글 굽는 소리|sizzling food
텔레비전 잡음|television static
완전한 침묵|complete silence`)},
 {k:'music',n:'음악',max:1,o:D(`음악 없음|no music
잔잔한 피아노|soft piano
첼로 하나|a lone cello
어쿠스틱 기타|acoustic guitar
웅장한 관현악|sweeping orchestral score
긴장되는 저음|low tense drone
통통 튀는 현악|playful pizzicato strings
재즈|slow jazz
신시사이저|retro synthesizer
가야금과 대금|Korean gayageum and daegeum
신나는 박자|upbeat percussion
오르골|a music box`)}]},
{t:'화면과 길이',g:[
 {k:'ratio',n:'화면 비율',max:1,hint:'예) 2:3',o:D(`9:16 세로|9:16
16:9 가로|16:9
1:1 정사각|1:1
4:5 피드|4:5
4:3 옛날 TV|4:3
21:9 영화관|21:9`)},
 {k:'sec',n:'전체 길이',max:1,hint:'1~120초',o:D(`4초|4
5초|5
6초|6
8초|8
10초|10
12초|12
15초|15
20초|20
24초|24
30초|30
45초|45
60초|60`)},
 {k:'cuts',n:'컷 수',max:1,hint:'1~12컷',o:D(`1컷|1
2컷|2
3컷|3
4컷|4
5컷|5
6컷|6
8컷|8`)}]}];

/* 예시: 문장|영어|장르|장소|시간|날씨|인물|감정|빛|소리|움직임 */
const EX = D(`해 질 녘 바닷가, 파도를 향해 맨발로 달려간다|At sunset on the beach, a young woman runs barefoot toward the waves|청춘|바닷가|해 질 녘|바람|20대 여성|희망|노을빛|파도|뛰어간다
비 오는 밤, 편의점 앞에서 옛 연인과 마주친다|On a rainy night, former lovers run into each other in front of a convenience store|로맨스|편의점 앞|밤|쏟아지는 비|연인|그리움|가로등|빗소리|멈춰 선다
자정에 시계가 멈추고 복도 끝에 누가 서 있다|The clock stops at midnight and someone is standing at the end of the corridor|미스터리|병원 복도|자정|흐림|낯선 사람|불안|깜빡이는 전등|시계 초침|멈춰 선다
발표 1분 전, 노트북에 커피를 쏟는다|One minute before the presentation, coffee spills all over the laptop|코미디|회의실|아침|맑음|30대 남성|놀람|형광등|사람들 웅성거림|물건을 떨어뜨린다
막차가 끊긴 승강장에 전화벨이 울린다|A phone rings on the platform after the last train has gone|스릴러|지하철 승강장|자정|흐림|20대 여성|긴장|형광등|전화벨|뒤돌아본다
이사 가는 날, 벽에서 오래된 편지를 발견한다|On moving day, an old letter is found inside the wall|휴먼|아파트 거실|늦은 오후|맑음|중년 여성|그리움|창으로 드는 햇빛|숨소리|편지를 읽는다
첫눈 오는 날, 붕어빵 하나를 나눠 먹는다|On the day of the first snow, they share one fish-shaped pastry|로맨스|시장|초저녁|첫눈|연인|설렘|등불|사람들 웅성거림|음식을 먹는다
엘리베이터 문이 열렸는데 없는 층이다|The elevator doors open onto a floor that does not exist|공포|엘리베이터|밤|흐림|30대 여성|두려움|깜빡이는 전등|문 여는 소리|멈춰 선다
할머니가 손녀에게 처음으로 문자를 보낸다|A grandmother sends her granddaughter a text message for the first time|가족|작은 부엌|아침|맑음|할머니|따뜻함|창으로 드는 햇빛|새소리|웃음을 터뜨린다
강아지가 매일 같은 정류장에서 누군가를 기다린다|A dog waits for someone at the same bus stop every day|휴먼|버스 정류장|해 질 녘|가을 낙엽|강아지|그리움|노을빛|차 소리|멈춰 선다
거울 속의 내가 한 박자 늦게 웃는다|The reflection in the mirror smiles one beat too late|공포|원룸|새벽|흐림|20대 여성|두려움|깜빡이는 전등|완전한 침묵|마주 본다
면접장에 똑같은 옷을 입은 사람이 앉아 있다|At the job interview, someone is sitting there in exactly the same outfit|코미디|사무실|아침|맑음|20대 남성|어색함|형광등|시계 초침|멈춰 선다
등불 하나를 들고 궁궐 담을 넘는다|Someone climbs over the palace wall carrying a single lantern|사극|궁궐 마당|밤|바람|20대 남성|긴장|등불|풀벌레|뒤돌아본다
옥상에서 혼자 생일 초를 켠다|Alone on the rooftop, someone lights a birthday candle|청춘|옥상|밤|바람|고등학생|외로움|촛불|차 소리|고개를 숙인다
택배 상자 안에 어제의 내가 쓴 쪽지가 있다|Inside the parcel is a note written by yesterday's self|미스터리|원룸|늦은 오후|흐림|30대 남성|놀람|창으로 드는 햇빛|숨소리|편지를 읽는다
불 꺼진 극장에서 한 자리만 따뜻하다|In a dark theater, only one seat is still warm|판타지·SF|극장|밤|보슬비|30대 여성|신비로움|안개 속 빛줄기|숨소리|손을 뻗는다
도망치던 사람이 갑자기 멈춰 선다|A person on the run suddenly stops|액션|좁은 골목|밤|비 갠 뒤|30대 남성|결심|자동차 전조등|발소리|뒤돌아본다
십 년 만에 켠 컴퓨터에 새 메시지가 와 있다|A computer switched on after ten years shows one new message|미스터리|원룸|새벽|보슬비|30대 여성|불안|텔레비전 불빛|텔레비전 잡음|멈춰 선다
식탁에 밥그릇이 하나 더 놓여 있다|There is one extra rice bowl on the table|가족|작은 부엌|초저녁|흐림|가족|슬픔|등불|시계 초침|고개를 숙인다
달이 두 개 뜬 밤, 고양이만 하늘을 본다|On a night with two moons, only the cat looks up at the sky|판타지·SF|좁은 골목|밤|맑음|고양이|신비로움|푸른 달빛|풀벌레|멈춰 선다
마지막 손님이 거스름돈 대신 열쇠를 두고 간다|The last customer leaves a key behind instead of taking the change|미스터리|오래된 식당|밤|보슬비|낯선 사람|불안|네온 간판|문 여는 소리|떠난다`);
const LINES = EX.map(x => x[0]);

/* 화면에 괄호로 붙는 기법 명칭: 항목|명칭 */
const TERM = Object.fromEntries(D(`아주 멀리|익스트림 롱 숏
멀리|롱 숏
온몸|풀 숏
무릎 위|니 숏
허리 위|미디엄 숏
가슴 위|바스트 숏
얼굴|클로즈업
눈이나 손끝|익스트림 클로즈업
두 사람 함께|투 숏
어깨너머로|오버 더 숄더
물건만|인서트
눈높이|아이 레벨
아래에서 위로|로우 앵글
위에서 아래로|하이 앵글
바로 위에서|버즈 아이 뷰
바닥에서|그라운드 레벨
하늘에서|드론 숏
비스듬히|더치 앵글
뒤에서|백 숏
옆에서|프로필 숏
문틈으로|프레임 인 프레임
창문 너머로|스루 윈도
거울에 비쳐서|미러 숏
주인공 눈으로|POV 숏
가만히|픽스 숏
천천히 다가가기|푸시 인
천천히 멀어지기|풀 백
빠르게 다가가기|크래시 인
옆으로 따라가기|트래킹 숏
뒤에서 따라가기|팔로우 숏
앞에서 이끌기|리딩 숏
한 바퀴 돌기|아크 숏
좌우로 둘러보기|패닝
위로 훑기|틸트 업
아래로 훑기|틸트 다운
위로 떠오르기|크레인 업
손에 들고 흔들리게|핸드헬드
휙 돌리기|휩 팬
초점 옮기기|랙 포커스
한 번에 이어 찍기|롱 테이크
배경 흐리게|얕은 심도
전부 또렷하게|딥 포커스
넓게 담는 렌즈|광각 24mm
눈으로 보는 느낌|표준 50mm
인물용 렌즈|준망원 85mm
멀리서 당겨 찍기|망원 200mm
아주 작은 것 확대|매크로
영화관 화면 번짐|아나모픽 플레어
느린 화면|슬로 모션
빨리 감기|타임랩스
멈춘 듯한 순간|초고속 촬영
등불|프랙티컬 라이트
창으로 드는 햇빛|윈도 라이트
노을빛|골든 아워
푸른 달빛|문라이트
부드러운 낮빛|소프트 라이트
뒤에서 비치는 빛|백라이트
인물만 비추는 조명|스포트라이트
그림자가 짙은 빛|하드 라이트
안개 속 빛줄기|볼류메트릭 라이트
물에 비친 빛|코스틱
따뜻한 주황|웜 톤
차가운 파랑|쿨 톤
청록과 주황|틸 앤 오렌지
물 빠진 색|로우 새추레이션
진한 색|하이 새추레이션
빛바랜 사진|빈티지 톤
붉은색 포인트|포인트 컬러
흑백|모노크롬
밝고 깨끗하게|하이키
어둡고 무겁게|로우키
옛날 캠코더|VHS
다큐 화면|시네마 베리테
실사 위에 그린 풍|로토스코핑
옛날 흑백 만화영화풍|러버 호스
3D 만화풍|셀 셰이딩
9:16 세로|쇼츠·릴스
16:9 가로|와이드
21:9 영화관|시네마스코프`));

/* 카메라 움직임은 단어만으로는 잘 안 먹혀서, 시작과 끝이 있는 문장으로 씁니다 */
const MOVE = Object.fromEntries(D(`가만히|The camera stays completely still on a tripod for the whole shot
천천히 다가가기|The camera physically moves forward toward the subject in a slow, steady push in, so the subject is clearly larger in the frame at the end than at the start
천천히 멀어지기|The camera physically moves backward away from the subject in a slow, steady pull back, so more and more of the surroundings is revealed until the subject looks small
빠르게 다가가기|The camera rushes forward toward the subject in one fast crash in, ending very close
옆으로 따라가기|The camera travels sideways alongside the subject at the same speed, with the background sliding past behind
뒤에서 따라가기|The camera follows a few steps behind the subject as the subject walks forward, keeping the same distance
앞에서 이끌기|The camera moves backward in front of the subject as the subject walks toward it, keeping the same distance
한 바퀴 돌기|The camera circles around the subject in a smooth arc, starting at the front and ending on the opposite side, with the background rotating behind
좌우로 둘러보기|The camera pans slowly from left to right across the scene, starting on the place and ending on the subject
위로 훑기|The camera tilts up slowly, starting low near the ground and ending on the subject's face or the sky
아래로 훑기|The camera tilts down slowly, starting high and ending on the subject
위로 떠오르기|The camera rises straight up on a crane, starting at eye level and ending high above, looking down on the scene
손에 들고 흔들리게|The camera is handheld and follows the subject with visible natural shake and small reframing movements
휙 돌리기|The camera whips quickly to one side with strong motion blur and lands sharply on the subject
초점 옮기기|The focus shifts visibly from a blurred foreground object to the subject in the background during the shot
한 번에 이어 찍기|The camera glides continuously through the space in one unbroken take, moving past foreground objects and arriving at the subject`));
