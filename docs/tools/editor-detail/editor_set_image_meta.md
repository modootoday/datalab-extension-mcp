---
layout: "dl-tool"
title: "이미지 링크·캡션 한 번에 쓰기"
description: "글쓰기 창 본문의 이미지 여러 개에 링크와 캡션을 한 번에 쓴다. editor_set_image_link·editor_set_image_caption 을 이미지마다 부르는 대신 쓴다. items 순서대로 반영하고 반영하지 못한 항목에서 멈춰, results 에 어디까지 반영했는지 돌려준다. 다 반영하면 complete 가 true 다. 링크만 들어가고 캡션이 실패한 항목도 applied 가 false 지만 들어간 링크는 남는다. 멈춘 뒤 고친 items 를 통째로 다시 보내면 이미 들어간 값은 changed 가 false 다. url·caption 은 빼면 그대로 두고 빈 문자열이면 지운다. 예: { \"items\": [{ \"componentId\": \"SE-1\", \"url\": \"https://example.com\", \"caption\": \"바다 사진\" }] }"
nav: "tools"
tool: "editor_set_image_meta"
generated: true
---

# 이미지 링크·캡션 한 번에 쓰기

`editor_set_image_meta` · 매번 물어봄 · 내 컴퓨터

글쓰기 창 본문의 이미지 여러 개에 링크와 캡션을 한 번에 쓴다. editor_set_image_link·editor_set_image_caption 을 이미지마다 부르는 대신 쓴다. items 순서대로 반영하고 반영하지 못한 항목에서 멈춰, results 에 어디까지 반영했는지 돌려준다. 다 반영하면 complete 가 true 다. 링크만 들어가고 캡션이 실패한 항목도 applied 가 false 지만 들어간 링크는 남는다. 멈춘 뒤 고친 items 를 통째로 다시 보내면 이미 들어간 값은 changed 가 false 다. url·caption 은 빼면 그대로 두고 빈 문자열이면 지운다. 예: { "items": [{ "componentId": "SE-1", "url": "https://example.com", "caption": "바다 사진" }] }

## AI가 넘기는 값

| 이름 | 형식 | 필수 | 설명 |
| --- | --- | --- | --- |
| `items` | 목록 | O | 이미지마다 하나. 순서대로 반영한다. |
| `target` | 객체 | X | 선택. 쓰기 전에 확인할 대상. editorSession 이 다른 글쓰기 창이거나 expectedRevision 뒤로 글이 바뀌었으면 쓰지 않고 stale-target 으로 멈춘다. 쓰기 응답의 revision·editorSession 을 다시 읽지 않고 다음 target 으로 쓴다. |
| `operationId` | 문자열 | X | 선택. 이 작업의 고유 ID. 같은 ID 로 다시 보내면 중복 실행하지 않고 처음 결과를 돌려준다. 응답이 끊기면 editor_operation_status 로 적용 여부를 확인한다. |

## 함께 쓰는 도구

- [이미지 링크 정하기](/tools/editor-detail/editor_set_image_link/) `editor_set_image_link`
- [이미지 캡션 쓰기](/tools/editor-detail/editor_set_image_caption/) `editor_set_image_caption`
- [컴포넌트 고치기](/tools/editor-detail/editor_update_component/) `editor_update_component`
- [문단 서식 적용](/tools/editor-detail/editor_set_paragraph_styles/) `editor_set_paragraph_styles`

이 페이지는 도구 정의에서 자동으로 만들어져요. 연결 프로그램 1.18.8 기준.
