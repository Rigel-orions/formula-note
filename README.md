# 포뮬라 노트

화장품 성분이 피부 어디까지 가서 무엇을 하는지 보여 주는 정적 웹사이트입니다. 서버와 빌드 과정이 없습니다.

## 여는 방법

- `index.html`을 브라우저에서 바로 엽니다.
- 공개하려면 이 폴더 전체를 정적 호스팅에 올립니다. 모든 경로가 상대 경로라 하위 폴더에서도 동작합니다.

## 구성

| 위치 | 내용 |
| --- | --- |
| `js/gl.js` | 렌더러. 그림자, 차폐, 굴절, 해상도 자동 조절, 재질 미리 준비 |
| `js/skin.js` | 가상 피부 단면과 층별 작용 |
| `js/hero.js`, `js/morph-text.js` | 글자와 분자 사이의 모핑 |
| `js/vista.js` | 첫 화면의 통로. 화장품 용기와 분자가 소실점에서 펼쳐집니다 |
| `js/film.js` | 스크롤을 장면으로 바꾸는 부분 |
| `js/app.js` | 화면 이동, 성분 찾기, 사전, 팩트체크, 도구 |
| `js/data/stories.js` | 연대기 필름의 장면과 문장 |
| `js/data/ingredients.js` | 성분 45종 |
| `js/data/refs.js` | 인용한 논문과 규제 문서 |
| `js/data/factcheck.js`, `trends.js`, `products.js` | 팩트체크, 트렌드, 제품 분석 |
| `js/data/molecules.js` | 분자 좌표와 결합 |

## 내용을 고칠 때

- 문장은 `js/data/` 안의 파일만 고치면 됩니다. 근거 번호(`refs`)는 `refs.js`에 있는 것을 씁니다.
- `fonts/*-site.woff2`는 사이트에 쓰인 글자만 담았습니다. 새 글자를 넣으면 그 글자만 `PretendardBold-full.woff2`로 표시됩니다.

## 브라우저에 저장하는 것

저장한 성분(`formulanote_bm`)과 메모(`formulanote_q`)를 이 기기의 localStorage에만 둡니다. 밖으로 보내지 않습니다.

## 라이선스

- three.js 0.187: MIT, `js/three-LICENSE.txt`
- Pretendard: SIL OFL 1.1, `fonts/Pretendard-LICENSE.txt`

이 사이트는 의학적 조언이 아닙니다. 규제 수치와 제품 전성분은 2026년 12월에 확인했으며 바뀔 수 있습니다.
