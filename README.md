# 성심여자고등학교 AI·에듀테크 연수 가이드

2026년 12월 17일 교원 AI 연수를 위한 질문 검색 사이트입니다. 서울특별시교육청 「AI·에듀테크 공교육 도입 및 활용 가이드라인 v1.0」을 바탕으로 자주 묻는 질문, 관련 원문, PDF 쪽수 링크를 제공합니다.

## 미리 보기

`index.html`을 브라우저에서 열면 됩니다. 검색은 브라우저에서 처리하고, 별표를 누른 질문만 같은 브라우저에 저장합니다. API 키나 서버 설정 없이 사용할 수 있습니다.

## GitHub Pages 배포

1. GitHub에 사이트를 배포할 저장소를 만듭니다.
2. **이 폴더의 내용물**을 저장소의 `main` 브랜치 루트에 올립니다. 저장소 첫 화면에서 `index.html`과 `assets/`가 함께 보여야 합니다. `.nojekyll`도 포함하세요.
3. **Settings → Pages → Build and deployment**에서 **Deploy from a branch**를 고릅니다.
4. 브랜치를 **main**, 폴더를 **/(root)**로 고른 뒤 **Save**를 누릅니다.
5. 배포가 끝나면 **Settings → Pages**의 사이트 링크에서 질문 검색과 PDF 열기를 확인합니다.

[GitHub Pages 게시 소스 설정 공식 안내](https://docs.github.com/ko/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 내용 수정

- FAQ와 원문 검색 데이터는 `guide-data.js`에서 수정합니다. 기존 질문의 ID는 브라우저 저장함과 연결됩니다.
- 학교 이름, 연수 날짜, 추천 검색어는 `index.html`에 있습니다. 원문 바로가기 목록은 `app.js`에 있습니다.
- `assets/guide.pdf`는 제공받은 본문 PDF입니다. 개인정보 동의서 양식은 원문에서 별책 부록으로 안내합니다.
- `assets/hero.jpg`는 내장 이미지 생성 도구로 만든 표지 사진입니다. 프롬프트는 “와인 버건디 책상 위에 금박 원형 무늬가 새겨진 버건디 양장본과 만년필을 배치한 가로형 사진. 오른쪽 위에서 부드러운 빛이 들어오고 왼쪽은 깊은 그림자. 글자와 로고 없이 고급 문구를 촬영한 느낌.”입니다.
