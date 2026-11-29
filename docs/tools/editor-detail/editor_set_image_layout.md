---
layout: "dl-tool"
title: "이미지 배치"
description: "글쓰기 창 본문에 이미 있는 이미지의 정렬(align)과 표시 방식(contentMode)을 바꾼다. 이미지는 본문 읽기 결과의 componentId 로 고르고, 새로 넣으려면 editor_insert_image 를 쓴다. 캡션은 바꾸지 않으며 캡션 글자는 editor_set_image_caption 으로 쓰고 지우고, 캡션 글자 서식과 대체텍스트, 픽셀 크기는 정할 수 없어 보이는 너비는 contentMode 로만 고른다. 이미지가 같은 파일로 남는지 확인하고, 바뀌면 되돌린 뒤 content-changed 로 멈춘다. 어떤 contentMode 를 받는지는 계정의 편집기 설정이 정해, 안 받는 값은 applied 가 false 로 온다."
nav: "tools"
tool: "editor_set_image_layout"
generated: true
---

# 이미지 배치

`editor_set_image_layout` · 매번 물어봄 · 내 컴퓨터

글쓰기 창 본문에 이미 있는 이미지의 정렬(align)과 표시 방식(contentMode)을 바꾼다. 이미지는 본문 읽기 결과의 componentId 로 고르고, 새로 넣으려면 editor_insert_image 를 쓴다. 캡션은 바꾸지 않으며 캡션 글자는 editor_set_image_caption 으로 쓰고 지우고, 캡션 글자 서식과 대체텍스트, 픽셀 크기는 정할 수 없어 보이는 너비는 contentMode 로만 고른다. 이미지가 같은 파일로 남는지 확인하고, 바뀌면 되돌린 뒤 content-changed 로 멈춘다. 어떤 contentMode 를 받는지는 계정의 편집기 설정이 정해, 안 받는 값은 applied 가 false 로 온다.

## AI가 넘기는 값

| 이름 | 형식 | 필수 | 설명 |
| --- | --- | --- | --- |
| `rules` | 목록 | O | 적용할 규칙 목록. 하나는 이미지 하나와 그 배치다. |
| `target` | 객체 | X | 선택. 쓰기 전에 확인할 대상. editorSession 이 다른 글쓰기 창이거나 expectedRevision 뒤로 글이 바뀌었으면 쓰지 않고 stale-target 으로 멈춘다. 쓰기 응답의 revision·editorSession 을 다시 읽지 않고 다음 target 으로 쓴다. |
| `operationId` | 문자열 | X | 선택. 이 작업의 고유 ID. 같은 ID 로 다시 보내면 중복 실행하지 않고 처음 결과를 돌려준다. 응답이 끊기면 editor_operation_status 로 적용 여부를 확인한다. |

## 함께 쓰는 도구

- [이미지 삽입](/tools/editor-control/editor_insert_image/) `editor_insert_image`
- [이미지 캡션 쓰기](/tools/editor-detail/editor_set_image_caption/) `editor_set_image_caption`
- [컴포넌트 고치기](/tools/editor-detail/editor_update_component/) `editor_update_component`
- [문단 서식 적용](/tools/editor-detail/editor_set_paragraph_styles/) `editor_set_paragraph_styles`

이 페이지는 도구 정의에서 자동으로 만들어져요. 연결 프로그램 1.18.8 기준.
