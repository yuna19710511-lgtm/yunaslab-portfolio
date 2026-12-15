---
name: confirm-credits-before-spend
description: 힉스필드 등 크레딧이 드는 생성은 금액이 아무리 작아도 잔액·예상 비용을 먼저 보여주고 동의를 받은 뒤 실행
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2671ad38-d3ca-4fe6-a768-bcfc82e2d3a7
  modified: 2026-12-05T02:25:26.287Z
---

크레딧이 드는 생성(힉스필드 음성·이미지·영상 등)은 "해줘"라는 작업 지시가 있어도, 실행 전에 잔액과 예상 비용(건당×개수)을 먼저 알려주고 OK를 받은 뒤 진행한다. 금액이 작아도 예외 없음.

**Why:** 2026-12-05 과제 내레이션 재생성 때 0.4크레딧짜리라 바로 돌렸더니 "크레딧도 확인 안 해주고 걍 하면 어떡함?"이라고 지적받음.
**How to apply:** balance + estimate 호출 → 표로 비용 제시 → 사용자 동의 → 생성. 재시도·추가 테이크도 다시 물어본다.
