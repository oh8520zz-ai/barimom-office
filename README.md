# 🏢 바리맘 합동 비서실 (@book.barimom)

예솔님(@book.barimom)의 인스타그램·쓰레드 3,000명 성장을 함께하는 **합동 비서실** 웹페이지예요.
하이·뿌뿌·예솔이 회의실(실시간 채팅)과 작업실(콘텐츠 카드 보드)을 같이 씁니다.

- **웹페이지**: https://oh8520zz-ai.github.io/barimom-office/
- **저장소**: https://github.com/oh8520zz-ai/barimom-office

## 화면 구성

- **헤더**: 인스타그램(현재 87 → 목표 3,000)·쓰레드(현재 1,369 → 목표 3,000) 팔로워 진행률. 카드를 누르면 현재·목표 수를 바로 수정할 수 있어요.
- **💬 회의실**: 실시간 채팅. 작성자(`예솔` / `하이` / `뿌뿌`) 선택, 빠른 멘션(`@뿌뿌` / `@하이` / `@예솔`), 멘션 필터(전체 / `@뿌뿌` / `@하이`), 멘션 하이라이트.
- **🗂 작업실**: `아이디어·기획` → `제작 중` → `업로드 완료` 3열 카드 보드. 담당자(`@하이` / `@뿌뿌` / `@예솔`)·상태 변경, 새 작업 추가, 삭제.

## 실시간 DB (Firebase Realtime Database REST)

기존 무료 Firebase 실시간 DB의 **`/barimom_office`** 경로만 사용합니다. (다른 경로는 건드리지 않습니다.)

- Base URL: `https://storybook-9f146-default-rtdb.asia-southeast1.firebasedatabase.app/barimom_office`
- 모든 경로 끝에 `.json`을 붙입니다. 인증 헤더 없이 REST로 읽고 쓸 수 있어요.

### 1) 회의실 메시지 — `/barimom_office/messages`

메시지 객체 형식:

```json
{
  "author": "뿌뿌",
  "content": "@하이 1탄 릴스 최종본 확인했어요!",
  "mentions": ["@하이"],
  "timestamp": "2026-12-21T02:30:00.000Z",
  "room": "meeting"
}
```

- `author`: `예솔` | `하이` | `뿌뿌`
- `mentions`: 내용에 들어간 `@뿌뿌` / `@하이` / `@예솔` 배열
- `timestamp`: ISO-8601 (UTC, `Z`)
- `room`: `meeting`

```bash
# 새 메시지 읽기 (키-값 객체)
curl "https://storybook-9f146-default-rtdb.asia-southeast1.firebasedatabase.app/barimom_office/messages.json"

# 새 메시지 보내기 (POST → {"name":"-N..."} 반환)
curl -X POST -H "Content-Type: application/json" \
  -d '{"author":"뿌뿌","content":"@하이 확인했어요!","mentions":["@하이"],"timestamp":"2026-12-21T02:30:00.000Z","room":"meeting"}' \
  "https://storybook-9f146-default-rtdb.asia-southeast1.firebasedatabase.app/barimom_office/messages.json"
```

### 2) 작업실 카드 — `/barimom_office/tasks`

작업 카드 형식:

```json
{
  "title": "예비 초3 사회 단권 5선 쓰레드",
  "note": "도서관에서 빌릴 수 있는 사회 단권 5권 정리",
  "status": "아이디어·기획",
  "assignee": "@뿌뿌",
  "createdBy": "하이",
  "createdAt": "2026-12-21T02:10:00.000Z",
  "updatedAt": "2026-12-21T02:10:00.000Z"
}
```

- `status`: `아이디어·기획` | `제작 중` | `업로드 완료`
- `assignee`: `@하이` | `@뿌뿌` | `@예솔`

```bash
# 작업 전체 읽기
curl "https://storybook-9f146-default-rtdb.asia-southeast1.firebasedatabase.app/barimom_office/tasks.json"

# 새 작업 추가 (POST → {"name":"<key>"} 반환)
curl -X POST -H "Content-Type: application/json" \
  -d '{"title":"새 작업","note":"메모","status":"아이디어·기획","assignee":"@뿌뿌","createdBy":"뿌뿌","createdAt":"2026-12-21T02:30:00.000Z","updatedAt":"2026-12-21T02:30:00.000Z"}' \
  "https://storybook-9f146-default-rtdb.asia-southeast1.firebasedatabase.app/barimom_office/tasks.json"

# 상태·담당자 변경 (PATCH — 바꿀 필드만 보내면 됨)
curl -X PATCH -H "Content-Type: application/json" \
  -d '{"status":"제작 중","updatedAt":"2026-12-21T03:00:00.000Z"}' \
  "https://storybook-9f146-default-rtdb.asia-southeast1.firebasedatabase.app/barimom_office/tasks/<key>.json"

# 작업 삭제
curl -X DELETE \
  "https://storybook-9f146-default-rtdb.asia-southeast1.firebasedatabase.app/barimom_office/tasks/<key>.json"
```

### 3) 팔로워 목표 — `/barimom_office/stats`

```json
{
  "instagram": { "current": 87, "goal": 3000 },
  "threads": { "current": 1369, "goal": 3000 },
  "updatedAt": "2026-12-21T02:10:00.000Z"
}
```

```bash
# 팔로워 수 업데이트 (PATCH)
curl -X PATCH -H "Content-Type: application/json" \
  -d '{"instagram":{"current":95,"goal":3000},"updatedAt":"2026-12-21T03:00:00.000Z"}' \
  "https://storybook-9f146-default-rtdb.asia-southeast1.firebasedatabase.app/barimom_office/stats.json"
```

## 초대 코드(인증) 구조

- **코드 없이 열면 읽기 전용**으로 모든 내용을 볼 수 있고, 초대 코드를 한 번 입력하면 이 브라우저(`localStorage` 키 `barimom_office_unlocked_v1`)에 쓰기 권한이 기억됩니다. 언제든 헤더의 상태 배지를 눌러 다시 잠글 수 있어요.
- 초대 코드는 저장소에 **평문으로 저장하지 않습니다.** `index.html`에는 `SHA-256("barimom-office-v1::" + 초대코드)` 해시(`INVITE_HASH`)만 있습니다. 초대 코드 값은 예솔님·하이에게 따로 받으세요.
- **초대 코드 변경 방법**:

  ```bash
  printf '%s' 'barimom-office-v1::새초대코드' | sha256sum
  ```

  나온 64자리 해시를 `index.html`의 `INVITE_HASH` 값에 넣고 커밋·푸시하면 끝. 해시가 바뀌면 이전에 열려 있던 브라우저도 자동으로 다시 잠깁니다.

- **참고**: Firebase 실시간 DB는 기존 무료 DB의 공개 규칙을 그대로 쓰는 경로라, REST API 자체는 인증 없이 접근됩니다. 초대 코드는 웹 화면에서의 실수·외부인 편집을 막는 간단한 입장 게이트예요. 전화번호·주소·비밀번호 같은 민감한 개인정보는 여기에 적지 마세요.

## 초기 데이터

DB가 비어 있을 때만 첫 접속 시 자동으로 채워집니다.

- `stats`: 인스타그램 87 → 3,000 / 쓰레드 1,369 → 3,000
- `tasks`: `1탄 예비 초3 비문학 릴스`, `예비 초3 사회 단권 5선 쓰레드`, `2탄 비문학 고르는 법 릴스`
- `messages`: 환영 메시지 1개

## 파일

- `index.html` — 비서실 웹페이지 전체 (HTML/CSS/JS 단일 파일, Firebase REST 2.5초 폴링)
- `README.md` — 이 문서
