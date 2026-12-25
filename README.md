# 친구 고발 의사결정 실험 스타터

## 먼저 해야 할 일
1. `script.js`의 `STUDY` 객체에서 모든 `[대괄호]` 문구를 기존 실험의 승인된 문항으로 교체합니다.
2. 2차 질문은 변경군과 유지군에 동일한 문장을 사용합니다.
3. `secondChoicesByFirst`에서 각 조건의 두 선택지 글자 수를 같게 맞춥니다.
4. `reasonsByFinalChoice`에서 최종 선택별 이유를 외적 맥락 2개, 내면적 신념 2개로 작성합니다.
5. 참가자에게 외적/내면 분류명은 보여주지 않습니다.

## Neon 설정
1. Neon에서 PostgreSQL 프로젝트를 만듭니다.
2. SQL Editor에서 `database/schema.sql`을 실행합니다.
3. Neon 연결 문자열을 복사합니다.

## Vercel 환경변수
Vercel 프로젝트 Settings → Environment Variables에서 다음을 등록합니다.
- `DATABASE_URL`: Neon 연결 문자열
- `ADMIN_TOKEN`: 충분히 긴 임의의 비밀 문자열

`DATABASE_URL`을 `script.js` 또는 HTML에 절대 넣지 마세요.

## GitHub / Vercel 배포
1. 이 폴더의 파일을 GitHub 저장소에 업로드합니다.
2. Vercel에서 해당 GitHub 저장소를 Import합니다.
3. 환경변수를 등록한 뒤 Deploy합니다.
4. 배포 주소에서 테스트 응답을 제출합니다.

## CSV 내보내기
관리자만 다음 요청을 할 수 있습니다.
`GET /api/export` with header `Authorization: Bearer YOUR_ADMIN_TOKEN`

브라우저 주소창에 토큰을 입력하지 말고, 안전한 관리자 환경에서 요청하세요.

## 측정 및 해석상 주의
- RT1, RT2, 이유 응답시간은 각각 별도로 저장합니다.
- 반응시간은 화면 렌더링 후 `requestAnimationFrame` 시점부터 측정합니다.
- 참가자 ID는 브라우저에서 무작위 생성하며 직접 식별정보를 수집하지 않습니다.
- 선택 이유는 사후 자기보고이므로 실제 인지 과정의 직접 측정치라고 단정하지 않습니다.
- 이 스타터는 문항 내용이 제공되지 않아 질문과 선지에 자리표시자를 둔 상태입니다.
- 본 실험 전 소규모 파일럿으로 문항 이해도, 표시 순서, 측정 동작, 저장 오류를 확인하세요.
- 연구 참여자 보호 및 필요한 동의 절차를 갖춘 뒤 사용하세요.
