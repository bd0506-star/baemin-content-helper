# 배민외식업광장 콘텐츠 검수 & 제목 추천 봇

## 🚀 Vercel 배포 가이드

### 1단계: Vercel 회원가입
1. https://vercel.com 접속
2. "Sign Up" 클릭
3. GitHub 계정으로 로그인

### 2단계: 프로젝트 연결
1. Vercel 대시보드에서 "Add New..." 클릭
2. "Project" 선택
3. GitHub에서 이 저장소 선택
4. "Import" 클릭

### 3단계: 환경 변수 설정 ⚠️ 중요!
1. 프로젝트 설정에서 "Environment Variables" 선택
2. 다음 환경 변수 추가:
   - Name: `CLAUDE_API_KEY`
   - Value: `sk-ant-api03-xxxxx` (본인의 Claude API 키)
3. "Add" 클릭

### 4단계: 배포
1. "Deploy" 버튼 클릭
2. 2-3분 대기
3. 배포 완료!

### 5단계: 링크 공유
- 생성된 링크 (예: `https://baemin-helper.vercel.app`) 를 팀원들에게 공유
- API 키 입력 없이 바로 사용 가능!

## 📌 Claude API 키 발급 방법

1. https://console.anthropic.com 접속
2. 회원가입 후 "Get API Keys" 클릭
3. "Create Key" 버튼으로 새 키 생성
4. 생성된 키를 Vercel 환경 변수에 입력

## 🔒 보안

- API 키는 서버(백엔드)에만 저장됨
- 사용자 브라우저에는 노출되지 않음
- 안전하게 사용 가능!

## 📁 파일 구조

```
baemin-app/
├── index.html          # 프론트엔드 (사용자 인터페이스)
├── api/
│   └── analyze.js      # 백엔드 (API 키 보관 및 Claude API 호출)
├── vercel.json         # Vercel 배포 설정
├── package.json        # Node.js 설정
└── README.md           # 이 파일
```

## 💡 사용 방법

1. 링크 접속
2. 콘텐츠 입력
3. 카테고리 선택
4. 시작 버튼 클릭
5. 완료!

API 키 입력 없이 바로 사용 가능합니다! 🎉
