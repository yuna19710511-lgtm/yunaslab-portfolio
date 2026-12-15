---
name: sdhaus-work-location
description: "에스디하우스(SD HAUS) 수정 작업은 D:\\에스디하우스에 저장, 배포는 GitHub Pages(sdhaus.co.kr)"
metadata:
  node_type: memory
  type: project
  originSessionId: 38a7b0ce-c8f9-4457-8e86-96be1afb1adb
  modified: 2026-12-09T07:45:48.326Z
---

사용자가 "에스디하우스 수정해줘" 하면 결과물은 `D:\에스디하우스` 아래에 저장하고, 사이트 배포는 GitHub로 한다 (2026-12-09 사용자 지시).

- 홈페이지 저장소: `D:\에스디하우스\sdhouse` ↔ https://github.com/yuna19710511-lgtm/sdhouse (main 브랜치, GitHub Pages, 도메인 sdhaus.co.kr). 회사소개 페이지는 company.html.
- e카탈로그: `D:\에스디하우스\e카탈로그\에스디하우스_e카탈로그_PC.html` / `_모바일.html` (Claude Design에서 만든 것).
- 회사소개서 원본: `D:\에스디하우스\회사자료\회사소개서-에스디하우스.pdf` — 예전 직원이 만든 것, 사용자가 수정 예정. **사용자가 시작하라고 할 때까지 손대지 말 것** (12/9 미리 작업하려다 "지금 하라는 거 아니야" 들음).
- 이 PC엔 gh CLI 없음, git만 있음. D 드라이브는 safe.directory 등록해 둠.

**Why:** 사용자가 폴더 위치와 배포 방식을 직접 정해줌.
**How to apply:** 수정 후 D 폴더에 저장 → 확인받고 git commit/push. 웹 화면 조작(링크드인 등)은 Chrome 사이드패널 Claude가 담당(이 PC에선 Claude Code↔Chrome 연결 안 됨).
