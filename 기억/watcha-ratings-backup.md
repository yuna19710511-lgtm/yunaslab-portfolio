---
name: watcha-ratings-backup
description: "왓챠피디아 영화별점(1,744편) 옵시디언 복구본과 백업 위치, 다시 뽑는 방법"
metadata:
  node_type: memory
  type: reference
  originSessionId: 645fc666-2579-46ce-9417-213b5509d53f
  modified: 2026-12-12T13:13:00.390Z
---

12/12 포맷으로 사라진 옵시디언 영화별점을 왓챠피디아에서 다시 가져와 복구함. 사용자가 예전에 직접 추출할 때 매우 고생했던 기록이라 잃어버리지 않는 게 중요.
- 옵시디언: `C:\Users\LG\Documents\Obsidian Vault\왓챠피디아 영화평점\` (별점 허브 ★0.5~★5.0 + 영화 폴더 1,744개)
- 백업: `D:\백업\옵시디언\` (zip, CSV, 변환 스크립트 왓챠_옵시디언_변환.py) + 구글 드라이브 "백업_옵시디언" 폴더 (zip, CSV)
- 다시 뽑는 법: 왓챠 API 직접 호출은 막힘 → 크롬 확장 Claude in Chrome에게 평가한 영화 페이지(pedia.watcha.com/ko/users/4WLxZmyAE5roA/contents/movies/ratings) 스크롤·CSV 다운로드를 부탁 → 스크립트로 변환.
