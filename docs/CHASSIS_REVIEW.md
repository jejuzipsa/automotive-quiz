# 섀시정비 1차 검수 — 표현 수정본 1~2회차

기준 0a8284a551c5fc5e986ca994763f773ff0e1d36b. 40문항 지문·보기·정답·해설 및 대응 재작성본 40개 대조, 40문항 교정. ID·정답 위치·회차·과목·수량 보존. 엔진 전용 문항 R01Q02 및 R02Q04는 대응 재작성본의 ABS 휠속도·변속기 진단 주제로 바꾸었고 R02Q02는 EPS 진단으로 구체화했다. 학습용 변형이며 공식 기출 원문 교정이 아니다. Bosch, 현대자동차, 미쓰비시 정비 규격, Tesla 서비스 매뉴얼 등 일부 자료를 확인했으나 독립 기술감수는 미완료. 이전 학습 이력은 내용 서명 변경 시 집계 제외될 수 있다.

| 문항 | 교정 사유 |
|---|---|
| auto-light-r01-s02-q01 | ATF 점검 및 주행시험의 차종별 조건 |
| auto-light-r01-s02-q02 | 엔진 시동 문제를 관련 재작성본의 ABS 휠속도 주제로 교정 |
| auto-light-r01-s02-q03 | 12~25Ω 공통 규격 오류 및 보기 범위 중복 |
| auto-light-r01-s02-q04 | 범용 진단 우선순위 단정 대신 EPS 저전압 조건 |
| auto-light-r01-s02-q05 | 진단 가치와 직접 측정 가능 여부 혼동 |
| auto-light-r01-s02-q06 | 잔압·차체 지지 및 누설 확인 누락 |
| auto-light-r01-s02-q07 | 차고 차이는 지면·하중 조건에 따라 달라짐 |
| auto-light-r01-s02-q08 | 압력 감소만으로 마스터 실린더 단정 금지 |
| auto-light-r01-s02-q09 | 리바운드 센서 0.5~1.5V 일반화 제거 |
| auto-light-r01-s02-q10 | 감쇠력과 스프링 강성 및 제어기 역할 구분 |
| auto-light-r01-s02-q11 | 전원 미공급 조건을 지정 |
| auto-light-r01-s02-q12 | 배터리 분리 일률 적용 방지 |
| auto-light-r01-s02-q13 | 모터에 힘 전달하지 않는 부품 표현 모호 |
| auto-light-r01-s02-q14 | 조향각 센서 2~4.5V 보편 규격 오류 |
| auto-light-r01-s02-q15 | 타이어 상태도 현가 진단에 중요 |
| auto-light-r01-s02-q16 | EPS 무반응 시 조건 없는 우선순위 |
| auto-light-r01-s02-q17 | ABS 고장 증상을 기본 제동 불량으로 단정 |
| auto-light-r01-s02-q18 | 모든 차량 업데이트·영점 교정 필수 아님 |
| auto-light-r01-s02-q19 | 힘과 토크 물리량 구분 |
| auto-light-r01-s02-q20 | 페달 반응 조정 최우선 센서 단정 |
| auto-light-r02-s02-q01 | 소음 진원 분리 및 타이어 영향 배제 금지 |
| auto-light-r02-s02-q02 | 일반적인 소음 대신 기존 재작성본 EPS 진단 개념 |
| auto-light-r02-s02-q03 | ATF 60,000km 보편 교환주기 오류 |
| auto-light-r02-s02-q04 | 엔진 실화 문항을 섀시 변속 솔레노이드 진단으로 교정 |
| auto-light-r02-s02-q05 | 직접 진단 관련성 및 명령과 작동 구분 |
| auto-light-r02-s02-q06 | 안전 및 계측 오류 고려 |
| auto-light-r02-s02-q07 | 누유 분사부 접촉 위험 및 시각 검사 한계 |
| auto-light-r02-s02-q08 | ABS 명칭 오류와 압력 패턴 오류 |
| auto-light-r02-s02-q09 | 현가 압력 40~50psi 일반화 오류 |
| auto-light-r02-s02-q10 | 센서 검출과 제어 동작 구분 |
| auto-light-r02-s02-q11 | 접지 번역 오류 및 통신 방향 명확화 |
| auto-light-r02-s02-q12 | 공기 제거가 모든 현가장치에 적용되지 않음 |
| auto-light-r02-s02-q13 | 엔진 회전수도 차량 상태 신호로 활용 가능 |
| auto-light-r02-s02-q14 | 토크 센서 2~5Ω 공통 규격 오류 |
| auto-light-r02-s02-q15 | 배터리 전압 점검을 불필요하다고 잘못 설명 |
| auto-light-r02-s02-q16 | 마이너스 단자 분리만으로 안전 확보 불가 |
| auto-light-r02-s02-q17 | 비상등 자동 작동과 급제동 연계 가능; 증상 단정 제거 |
| auto-light-r02-s02-q18 | 차속과 여러 센서의 설계별 연계 조건 |
| auto-light-r02-s02-q19 | 스캔툴이 단선·소프트웨어 오류를 항상 직접 확인한다는 오해 |
| auto-light-r02-s02-q20 | 스캔툴만으로 정상 기능 확정 불가 |

다음 범위: 표현 수정본 3~9회차 140개, 재작성본 180개, 예상 28개, 핵심 개념 200개, 과거 기출 160개, 카드 88개 및 한손노트 23페이지. 상세 변경 전후와 참고 링크: data/qa/chassis-light-review-20261130-batch1.json.

## 2차 — 3~5회차

60문항 및 대응 재작성본 60개 비교. 58문항 교정, 누적 100/180 검토 및 98문항 교정. 엔진 주제 11개를 기존 대응 섀시 재작성본 주제로 변경. 스톨 회전수 진단, 스카이훅 감쇠 제어, 록업/댐퍼 클러치 동의어 보기, 반동 횟수·EPS 전류 등 일반화 오류 수정. 기존 ID·정답 위치·출처 연결·수량 유지. Toyota Sienna 정비자료(재게시본), Bosch, Monroe, Tesla, Hyundai 및 스카이훅 문헌 일부 참고. 독립 감수 미완료. 변경 전후 원장 data/qa/chassis-light-review-20261130-batch2.json.

| 문항 | 교정 사유 |
|---|---|
| auto-light-r03-s02-q01 | 오일 색만으로 교환 시기 판단 불가 |
| auto-light-r03-s02-q02 | 엔진 냉각수 문제를 대응 섀시 주제로 변경 |
| auto-light-r03-s02-q03 | 복수 증상 가능; 록업 미결합 조건 명시 |
| auto-light-r03-s02-q04 | ABS 고장 전체를 센서 고장으로 단정 |
| auto-light-r03-s02-q06 | 점도 단독 우선 진단 오류 |
| auto-light-r03-s02-q07 | 압력 손실 확인 방법과 액면 검사 구분 |
| auto-light-r03-s02-q08 | 압력 증가만으로 스위치 정상 확인 불가 |
| auto-light-r03-s02-q09 | 센서가 직접 롤·피치 제어한다는 표현 |
| auto-light-r03-s02-q10 | 스카이훅 강성 제어 오류 |
| auto-light-r03-s02-q11 | 액추에이터가 항상 모터식이라는 단정 |
| auto-light-r03-s02-q12 | 교체 후 절연만 우선 확인하는 오류 |
| auto-light-r03-s02-q14 | EPS 1.5~2.5A 고정 오류 |
| auto-light-r03-s02-q15 | 소프트웨어 업데이트가 필수라는 오해 |
| auto-light-r03-s02-q16 | 조향력 저하만으로 모터 고장 단정 |
| auto-light-r03-s02-q17 | ABS 센서 이상이 특정 바퀴 제동력 상실을 의미하지 않음 |
| auto-light-r03-s02-q18 | 모든 EPS와 ABS 통합 제어 단정 |
| auto-light-r03-s02-q19 | 조향각과 토크 센서 역할 구분 |
| auto-light-r03-s02-q20 | ABS 모듈 에어빼기 모든 차량 필수 단정 |
| auto-light-r04-s02-q01 | 낮은 스톨 속도를 오일펌프로 단정한 오류 |
| auto-light-r04-s02-q02 | 저라인압 원인 복수 가능 |
| auto-light-r04-s02-q03 | 원웨이 클러치와 스프래그 보기 중복 |
| auto-light-r04-s02-q04 | 전용 리무버 모든 차종 필수 단정 |
| auto-light-r04-s02-q05 | 댐퍼 클러치와 록업 클러치 동의어 가능 |
| auto-light-r04-s02-q06 | 반동 횟수 고정 정상기준 제거 |
| auto-light-r04-s02-q07 | 커넥터 단독 우선순위 보완 |
| auto-light-r04-s02-q08 | 1회 반동이면 정상 단정; 대응 재작성본 개념으로 변경 |
| auto-light-r04-s02-q09 | ECS 전체가 동일한 방식이라는 오해 |
| auto-light-r04-s02-q10 | 기계 링크 손상 조건 없이 단정 |
| auto-light-r04-s02-q11 | 조향각·토크 센서가 항상 일체형이라는 오류 |
| auto-light-r04-s02-q12 | 힘과 토크 혼동 |
| auto-light-r04-s02-q13 | 저전압 관련 조건 추가 |
| auto-light-r04-s02-q14 | ABS 경고등 점등 시점 단정 |
| auto-light-r04-s02-q15 | 경고등만으로 고장 유무 확정 불가 |
| auto-light-r04-s02-q16 | 터보차저 문항을 대응 댐퍼 주제로 변경 |
| auto-light-r04-s02-q17 | 터보차저 문항을 대응 ABS 주제로 변경 |
| auto-light-r04-s02-q18 | 터보차저 문항을 대응 EPS 주제로 변경 |
| auto-light-r04-s02-q19 | 터보차저 문항을 대응 에어 현가 주제로 변경 |
| auto-light-r04-s02-q20 | 엔진 데이터 문항을 대응 ATF 레벨 주제로 변경 |
| auto-light-r05-s02-q01 | 2-4 밴드 적용 차종 미지정 |
| auto-light-r05-s02-q02 | 높은 스톨 회전수를 스테이터 원웨이 클러치로 단정한 오류 |
| auto-light-r05-s02-q03 | 스캔툴 표시값과 실제 측정값 구분 |
| auto-light-r05-s02-q04 | 대각선 체결 일률 강제 |
| auto-light-r05-s02-q05 | 높은 스톨 회전수 해석 중복 및 오류; 시험 전제 질문 |
| auto-light-r05-s02-q06 | 차고 이상만으로 레벨링 센서 고장 확정 |
| auto-light-r05-s02-q07 | 댐퍼 누유 조건 및 오타 교정 |
| auto-light-r05-s02-q08 | 유압 현가 스프링 상수 정의 불명확 |
| auto-light-r05-s02-q09 | 고장 시 차고 제어 불가능으로 단정 |
| auto-light-r05-s02-q10 | 압축기부터 고정 진단순서 오류 |
| auto-light-r05-s02-q11 | 저속 조향 무거움만으로 차속 센서 단정 |
| auto-light-r05-s02-q12 | 물리 유격과 전자 진단 구분 |
| auto-light-r05-s02-q13 | 캐스터 양의 방향 및 적정 범위 명시 |
| auto-light-r05-s02-q14 | 센서와 ECU 판단 역할 구분 |
| auto-light-r05-s02-q15 | 롤러 시험 조건 차종별 차이 |
| auto-light-r05-s02-q16 | 터보차저 문항을 대응 TCC 주제로 변경 |
| auto-light-r05-s02-q17 | 터보차저 문항을 대응 현가 전기 진단으로 변경 |
| auto-light-r05-s02-q18 | 터보차저 문항을 대응 얼라인먼트 주제로 변경 |
| auto-light-r05-s02-q19 | 엔진 ECU 문항을 대응 EPB 안전 주제로 변경 |
| auto-light-r05-s02-q20 | 엔진 TPS 문항을 대응 ESC 주제로 변경 |

다음: 6~9회차 80개. 이후 재작성본 실제 출제 상태 및 다른 학습자료 검수.

## 3차 — 6~9회차

80문항 및 대응 재작성본 80개 비교, 76개 교정. 누적 180/180 검토, 174개 교정. 정답 번호·ID·출처 연결·문항 수 유지. R06Q16–20 엔진 주제를 대응 섀시 주제로 변경. ATF 색상 및 과충전 기포, 스톨 판정, 액티브/패시브 센서, 스프링 압축 안전, 가스 충전 댐퍼, 에어 현가 감압, 인히비터/시프트록, 법령 수치 일반화 등 수정. 선택 Bosch 및 Tesla 공식 기술자료, Toyota 정비자료 재게시본·기존 재작성 근거 참고. 독립 전문감수 아님. R09Q11 법적 30% 단정 제거, 법령 수치 자체를 검증 완료한 것은 아님. 상세 data/qa/chassis-light-review-20261130-batch3.json.

| 문항 | 교정 사유 |
|---|---|
| auto-light-r06-s02-q01 | ATF 색상 일반화 |
| auto-light-r06-s02-q02 | 특정 3단 축압기 구조 미지정 |
| auto-light-r06-s02-q03 | 리프트 지지·전원 차단 안전조건 |
| auto-light-r06-s02-q04 | 탈거 부품 차종별 차이 |
| auto-light-r06-s02-q05 | 변속 시점 이상 원인 단정 |
| auto-light-r06-s02-q06 | 유압 높이 제어와 일반 스프링 혼동 |
| auto-light-r06-s02-q07 | 차고 센서와 감쇠 제어 적용 조건 |
| auto-light-r06-s02-q08 | 현가 수리 후 핵심 점검 추가 |
| auto-light-r06-s02-q09 | 공압 누설 안전조건 |
| auto-light-r06-s02-q10 | 과대 저항만으로 코일 교환 단정 |
| auto-light-r06-s02-q11 | 전자 데이터와 실제 마모 구분 |
| auto-light-r06-s02-q12 | 소음 위치 확인과 기계·전기 원인 구분 |
| auto-light-r06-s02-q13 | 조향각 영점 보정 항상 필수 단정 |
| auto-light-r06-s02-q14 | 액티브 센서 저항 측정 일반화 |
| auto-light-r06-s02-q15 | 유도식과 액티브식 구분 |
| auto-light-r06-s02-q16 | 엔진 터보 문제를 대응 레인지 센서 주제로 변경 |
| auto-light-r06-s02-q17 | 터보 문제를 대응 스트럿 주제로 변경 |
| auto-light-r06-s02-q18 | 터보 문제를 대응 ABS 엔코더 주제로 변경 |
| auto-light-r06-s02-q19 | 엔진 ECU 문제를 대응 EPS 보호제어로 변경 |
| auto-light-r06-s02-q20 | 산소 센서 문제를 대응 차고 교정 주제로 변경 |
| auto-light-r07-s02-q01 | 온도·마운트도 충격 원인 가능 |
| auto-light-r07-s02-q02 | ATF 과다도 기포와 저압 유발 가능 |
| auto-light-r07-s02-q03 | 시계·반시계 회전 보편 규칙 오류 |
| auto-light-r07-s02-q04 | 차고 기울기와 주행 쏠림 구분 |
| auto-light-r07-s02-q05 | 반동시험은 정량 감쇠력 검사 아님 |
| auto-light-r07-s02-q06 | DTC 우선 조건 명시 |
| auto-light-r07-s02-q07 | 초기화·코딩 조건 명시 |
| auto-light-r07-s02-q08 | 타이어 영향과 직접 EPS 기능 구분 |
| auto-light-r07-s02-q09 | 타이어 공기압도 정렬·조정 전제조건 |
| auto-light-r07-s02-q10 | 자동 보정 여부 차종별 차이 |
| auto-light-r07-s02-q11 | 액티브 자체발전 오류 및 복수 오답 |
| auto-light-r07-s02-q12 | 센서 교환 단정 금지 |
| auto-light-r07-s02-q13 | 지원 데이터와 실제 정상 판정 구분 |
| auto-light-r07-s02-q15 | 댐퍼 직접 기능과 간접 효과 구분 |
| auto-light-r07-s02-q16 | 라인압만으로 클러치 작동 보장 불가 |
| auto-light-r07-s02-q17 | 과충전·온도 등 복수 원인 가능 |
| auto-light-r07-s02-q18 | 정비비 및 가변 강성 일반화 |
| auto-light-r07-s02-q19 | 높은 스톨 RPM 해설 역전 및 5초 일률 기준 |
| auto-light-r07-s02-q20 | 액티브 홀·자기저항 및 전류변조 구분 |
| auto-light-r08-s02-q01 | 검은 ATF만으로 내부 손상 확정 금지 |
| auto-light-r08-s02-q02 | 인히비터와 시프트록 혼동 |
| auto-light-r08-s02-q03 | 스톨 시험 평가 범위 및 안전 |
| auto-light-r08-s02-q04 | 완전 압축 지시 위험 |
| auto-light-r08-s02-q05 | 맥퍼슨 스트럿도 전자제어 현가에 사용 가능 |
| auto-light-r08-s02-q06 | 평지뿐 아니라 적재·공기압 조건 |
| auto-light-r08-s02-q07 | 차고 제어 미지원 차량도 있음 |
| auto-light-r08-s02-q08 | 토크와 힘 구분 |
| auto-light-r08-s02-q09 | 토크 센서 아날로그 출력 일반화 |
| auto-light-r08-s02-q10 | 제동거리 증가·페달진동 고장 단정 제거 |
| auto-light-r08-s02-q11 | 기본 안전·통신 조건과 데이터 보존 |
| auto-light-r08-s02-q12 | CAN 적용 조건 지정 |
| auto-light-r08-s02-q13 | ATF 40~60천 km 단정 |
| auto-light-r08-s02-q14 | 일반 차량에 옥탄가 직접 측정 센서 있다는 오해 |
| auto-light-r08-s02-q15 | 반복 토크센서 문항을 대응 전류 보호 개념으로 변경 |
| auto-light-r08-s02-q17 | 로드 도금 손상만으로 원인 단정 |
| auto-light-r08-s02-q18 | 보호모드 가능성 반영 |
| auto-light-r08-s02-q19 | 밀봉 댐퍼 점도만으로 성능 판단 불가 |
| auto-light-r08-s02-q20 | 금속입자 출처 및 오염 확산 검토 |
| auto-light-r09-s02-q01 | 육안으로 실제 점도 측정 불가 |
| auto-light-r09-s02-q02 | 배터리 음극 분리만으로 안전 확보 불가 |
| auto-light-r09-s02-q03 | 누유 흔적과 실제 누설 구분 |
| auto-light-r09-s02-q04 | 가스식 온도 특성·트윈튜브 열방출 복수오답 |
| auto-light-r09-s02-q05 | 가변 감쇠 방식 지정 |
| auto-light-r09-s02-q06 | 저항 측정 방식·전압강하 조건 |
| auto-light-r09-s02-q07 | 토션바 자체가 센서라는 표현 및 일반 유압 펌프 배제 오류 |
| auto-light-r09-s02-q08 | 보조력 상실 원인 복수 가능 |
| auto-light-r09-s02-q09 | 초기화·학습 항상 필수 단정 |
| auto-light-r09-s02-q10 | ABS 최대제동력·TCS 작동 조건 일반화 |
| auto-light-r09-s02-q11 | 법적 좌우 편차 30% 조건 누락 제거 |
| auto-light-r09-s02-q12 | ABS 모듈 전자부·유압부 및 톤링 구조별 차이 |
| auto-light-r09-s02-q13 | 장착 위치 및 차고 확인 조건 |
| auto-light-r09-s02-q14 | 슬립 제어 및 센서 위치 조건 |
| auto-light-r09-s02-q15 | 채널 구성에 따른 압력 제어 |
| auto-light-r09-s02-q16 | 모든 조향각 학습 의무 단정 |
| auto-light-r09-s02-q17 | 페달 맥동은 전달 구조별 차이 |
| auto-light-r09-s02-q20 | 에어 스프링 작업 전 감압·차체 지지 및 교정 조건 |

다음: 재작성본 180개 실제 출제 데이터 및 예상·개념·구 기출·카드·한손노트 검수.
