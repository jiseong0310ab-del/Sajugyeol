# 사주결 — PayApp 결제 연동을 위한 GitHub 배포 준비본

**상태: 실제 가맹점 연결과 라이브 테스트 전. 결제 비활성화가 기본값입니다.**

## 사이트 파일

- `index.html` — 무료 사주 · 명식 근거/12운성/합충/3년 세운 · 관심사 선택 · 페이앱 결제 요청
- `_worker.js` — 결제 요청/통보 검증/13장 심층 보고서 발급 (비밀키는 서버 환경변수)
- `schema.sql` — Cloudflare D1 주문 데이터베이스 테이블
- `legal.html` — 운영자 입력·법적 검토 전 안내문


## 심층 해석 v7.1 — 계산 범위와 검증

- 기존 십성·지장간·대운·세운과 별개로 **12운성**: 일간 기준 네 지지, 음간 역행 및 화토동궁
- **지지 관계**: 육합·육충 6쌍, 삼합 4조, 중심 글자가 있는 반합, 방합 4조를 실제 원국에서 탐색
- **세운 미리보기**: 올해와 다음 두 해의 간지·천간 십성·대표 지지 충 표식
- **13장 유료 보고서**: 기존 10장 + 12운성 교차·삼합/방합 교차·선택한 관심사의 집중 해석
- **관심사 선택**: 종합, 가족, 재물/사업, 진로, 관계, 인생 후반기. 주문 데이터에는 관심사 코드만 보존

신강·신약 및 용신·희신의 확정 판정, 세운의 실제 사건/금전/건강 예측, 상담사 직접 감정은 제공하지 않습니다.
전통 명리 계산 방식은 학파 차이가 존재하며, 무료 미리보기와 유료 보고서는 자동 생성되는 문화/자기성찰 자료입니다.

**품질 상태:** 브라우저/서버의 코드 문법과 여러 명식 예시/시간미상/관심사별 보고서 생성을 점검했습니다.
실제 페이앱 승인 거래, 결제 취소, 클라우드 실배포와 모든 출생연도 경계의 완전한 검증은 아직 끝나지 않았습니다.

## GitHub/Cloudflare 자동 배포

1. GitHub에 `sajugyeol`이라는 **private** 저장소를 만든 뒤 파일을 저장소 루트에 업로드합니다.
2. Cloudflare `Workers & Pages → Create application → Pages → Connect to Git`에서 저장소를 선택합니다. 기존 Direct Upload 프로젝트는 Git 연결로 전환할 수 없어서 새 프로젝트가 필요합니다.
3. 빌드 명령을 쓰지 않고(비워두기), 빌드 출력 디렉터리를 `.`로 설정합니다. `_worker.js`는 Pages Advanced Mode에서 동작합니다.
4. Cloudflare `Storage & databases → D1`에서 DB를 만들고, D1 콘솔에서 `schema.sql`을 실행합니다.
5. Pages 프로젝트 `Settings → Bindings`에서 D1 binding을 **DB** 이름으로 연결하고 재배포합니다.
6. Pages 프로젝트 `Settings → Variables and Secrets`에서 아래 값을 등록합니다. API/비밀키는 **Secret**으로 저장하며 GitHub에 넣지 않습니다.

| 변수명 | 설명 |
|---|---|
| `PAYAPP_USERID` | 페이앱 판매자 아이디 |
| `PAYAPP_LINKKEY` | 페이앱 연동 KEY (Secret) |
| `PAYAPP_LINKVAL` | 페이앱 연동 VALUE (Secret) |
| `PAYAPP_REQUEST_KEY` | 페이앱 요청 위변조 검증 KEY (Secret) |
| `ENABLE_PAYMENTS` | 심사와 테스트 후 `true` |
| `LEGAL_READY` | 판매자/환불/개인정보 고지가 실제로 작성·검토된 뒤 `true` |

계정 승인이 완료되어야 승인된 국내 결제수단이 실제로 보입니다. 고객 휴대전화번호는 페이앱 결제 요청에만 전달하고 D1에는 저장하지 않습니다.

## 동작과 검증 범위

1. 무료 사주 분석 → 구매자 전화번호 입력 → `POST /api/create-checkout`
2. 서버가 D1에 대기 주문 생성, 페이앱에 12,900원 요청, 승인된 결제 URL을 고객에게 전달
3. 페이앱이 `POST /api/payapp-feedback` 호출 → 판매자 KEY/VALUE, timestamp/hash, 주문 ID, `mul_no`, 금액, 결제상태 검증
4. 검증된 결제 완료만 D1 상태를 paid로 갱신 → `GET /api/report?token=...`에 유료 보고서 반환
5. 취소 이벤트의 열람권 회수 / 중복 통보 처리

**주의:** 실제 페이앱 계정과 카드·카카오페이·네이버페이·토스페이 거래는 아직 테스트되지 않았습니다. 특히 `returnurl`/통보 형식, 상품 심사, 수수료·정산, 취소·환불, 재입장/고객지원 절차는 실제 계정에서 검증해야 합니다. 이 버전은 라이브 판매를 위한 완성 인증이 아닙니다.

무료 사주는 전통문화·자기성찰 콘텐츠이며 미래나 건강, 투자 수익을 예측하는 과학적 진단이 아닙니다.

참고: https://payapp.kr/dev_center/dev_center01.html · https://developers.cloudflare.com/pages/configuration/git-integration/