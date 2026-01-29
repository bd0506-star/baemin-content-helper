// Vercel Serverless Function
export default async function handler(req, res) {
  // CORS 설정
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // OPTIONS 요청 처리 (CORS preflight)
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // POST 요청만 허용
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { content, options, action } = req.body;

    // 환경 변수에서 API 키 가져오기
    const apiKey = process.env.CLAUDE_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'API 키가 설정되지 않았습니다.' });
    }

    // 프롬프트 생성
    let prompt = '';
    
    if (action === 'analyze') {
      // 전체 분석
      prompt = `당신은 배민외식업광장의 "${options.category}" 카테고리 전문 에디터입니다.

<카테고리_톤앤매너_가이드>
${getCategoryGuide(options.category)}
</카테고리_톤앤매너_가이드>

<content>
${content}
</content>

<options>
- 카테고리: ${options.category}
- 희망 어투: ${options.tone}
- 필수 포함 단어 (반드시 대제목에 포함): ${options.mustInclude || '없음'}
- 필수 제외 단어: ${options.mustExclude || '없음'}
- 타겟 업종: ${options.targetIndustry}
- 추가 반영 사항: ${options.targetDetail || '없음'}
</options>

다음 형식의 JSON으로 응답해주세요:

{
  "oneLiner": "콘텐츠 전체를 한 줄로 요약",
  "feedback": [
    {"type": "error/success", "message": "피드백 내용"}
  ],
  "titles": [
    {"main": "대제목", "sub": "소제목", "reason": "추천 이유"},
    {"main": "대제목", "sub": "소제목", "reason": "추천 이유"},
    {"main": "대제목", "sub": "소제목", "reason": "추천 이유"}
  ],
  "thumbnailPrompt": "썸네일 이미지 생성 프롬프트"
}

검수 항목: 맞춤법, 띄어쓰기, 비문, 지양할 표현, 오타, 가독성, 어투 일치, 필수 포함/제외 단어

제목 추천 기준:
1. **"${options.category}" 카테고리 톤앤매너 필수 준수**
2. 카테고리별 통계적 특징 반영
3. **필수 포함 단어를 반드시 대제목에 포함**
4. 필수 제외 단어는 절대 사용 금지
5. **대제목: 공백 포함 25자 이내 (필수)**
6. **소제목: 공백 포함 30자 이내 (필수)**
7. 추가 반영 사항을 제목, 한 줄 요약에 적극 반영

반드시 JSON 형식만 응답하고, 다른 설명은 추가하지 마세요.`;
    } else if (action === 'regenerateOneLiner') {
      // 한 줄 요약 재생성
      prompt = `다음 HTML 콘텐츠를 한 줄로 요약해주세요. "${options.category}" 카테고리의 톤앤매너에 맞게 작성하되, 이전과는 다른 새로운 버전으로 작성해주세요.

<카테고리_가이드>
${getCategoryGuide(options.category)}
</카테고리_가이드>

<content>
${content}
</content>

<options>
- 카테고리: ${options.category}
- 희망 어투: ${options.tone}
- 추가 반영 사항: ${options.targetDetail || '없음'}
</options>

요구사항: 콘텐츠 전체를 한 줄로 압축, 카테고리 특성 반영, 핵심 메시지 명확, 이전과 다른 각도/표현, 따옴표 없이 텍스트만

JSON 형식으로 응답:
{"oneLiner": "한 줄 요약"}`;
    }

    // Claude API 호출
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: action === 'regenerateOneLiner' ? 500 : 4000,
        messages: [{
          role: 'user',
          content: prompt
        }]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Claude API 호출 실패');
    }

    const data = await response.json();
    const aiResponse = data.content[0].text;
    
    // JSON 추출
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('AI 응답에서 JSON을 찾을 수 없습니다.');
    }
    
    const result = JSON.parse(jsonMatch[0]);

    // 성공 응답
    return res.status(200).json(result);

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ 
      error: error.message || '서버 오류가 발생했습니다.' 
    });
  }
}

// 카테고리별 가이드
function getCategoryGuide(category) {
  const guides = {
    '장사노하우': `**3,047개 제목 분석**
평균 28자, 물음표 40.2%, 느낌표 28.3%, 대괄호 22.1%, 숫자 35.2%

1. 의문형 (40%) - "~하나요?", "~일까?"
2. 감탄형 (28%) - "~하세요!", "~드려요"
3. 숫자 활용 (35%) - 구체적 수치
4. 대괄호 (22%) - [이슈배달]
5. 실용/문제해결 - 사장님 고민
6. 친근한 어투`,

    '배민가이드': `**991개 제목 분석**
평균 24자, 물음표 17.4%, 느낌표 11.7%, 대괄호 29.5%, 숫자 35.9%

1. 안내/설명형 - 명확한 정보
2. 기능 설명 - 서비스 사용법
3. 업데이트 공지 - 주차별 소식
4. 효과/혜택 강조 - 수치 입증
5. 대괄호 활용 - [배달도감]`,

    '공지사항': `**1,461개 제목 분석**
평균 33.6자, 물음표 1.2%, 느낌표 2.8%, 대괄호 96.0%, 숫자 50.2%

1. 대괄호 필수 (96%) - [공지], [안내]
2. 정확한 정보 - 날짜, 시간
3. 격식있는 어투 - 공식적
4. 명확한 목적
5. 비교적 긴 길이`,

    '이벤트 혜택': `**712개 제목 분석**
평균 29.1자, 물음표 9.8%, 느낌표 26.4%, 대괄호 54.8%, 숫자 49.4%

1. 혜택 강조 (26%) - 느낌표
2. 구체적 혜택 - 할인율, 금액
3. 대괄호 (55%) - [배민아카데미]
4. 참여 유도 - "받으세요"
5. 숫자 강조 (49%)`,

    '참여광장': `**486개 제목 분석**
평균 29.7자, 물음표 96.1%, 느낌표 9.1%, 대괄호 46.7%, 숫자 16.9%

1. 질문형 압도적 (96%) - 물음표
2. 참여 유도 - 투표, 퀴즈
3. 선물 증정 언급
4. 대괄호 - [장사썰전], [퀴즈]
5. 친근한 대화체`
  };

  return guides[category] || guides['장사노하우'];
}
