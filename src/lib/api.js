const ERRORS = {
  400: '요청 형식이 맞지 않아요. 모델 이름을 확인해 주세요.',
  401: 'API 키가 올바르지 않아요. 설정에서 다시 확인해 주세요.',
  403: '이 키로는 이 모델을 쓸 수 없어요. 모델 이름이나 키 권한을 확인해 주세요.',
  404: '모델 이름을 찾지 못했어요. 설정에서 모델 이름을 확인해 주세요.',
  429: '요청이 너무 잦거나 사용 한도에 걸렸어요. 잠시 뒤에 다시 해 보세요.',
  500: 'AI 서비스 쪽에 문제가 생겼어요. 잠시 뒤에 다시 해 보세요.',
  529: 'AI 서비스가 잠시 붐비고 있어요. 조금 뒤에 다시 해 보세요.',
}

const describe = (status, detail) =>
  ERRORS[status] || `생성하지 못했어요 (${status}). ${detail ? String(detail).slice(0, 160) : ''}`

export async function generateText({ provider, key, model, prompt, maxTokens = 1200 }) {
  if (!key) throw new Error('설정에서 API 키를 먼저 넣어 주세요.')
  if (!model) throw new Error('모델 이름을 입력해 주세요.')

  if (provider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
    if (!res.ok) throw new Error(describe(res.status, await res.text()))
    const data = await res.json()
    const text = (data.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim()
    if (!text) throw new Error('응답이 비어 있어요. 다시 시도해 주세요.')
    return text
  }

  if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    })
    if (!res.ok) throw new Error(describe(res.status, await res.text()))
    const data = await res.json()
    const text = (data.choices?.[0]?.message?.content || '').trim()
    if (!text) throw new Error('응답이 비어 있어요. 다시 시도해 주세요.')
    return text
  }

  throw new Error('설정에서 Claude 또는 OpenAI를 골라 주세요.')
}
