# Media production tool inventory

Snapshot: 2026-11-05, 19 toolsets / 282 unique discoverable tools. Names are navigation hints, not frozen schemas. Read [discovery protocol](../datalab-harness-rule-discovery.md) (read `references/rules/tools/datalab-harness-rule-discovery.md`) and refresh the chosen live schemas before execution.

Read existing identity/readiness first. List real templates before selecting an id. Post imports require an authorized source URL/rights and a new owned target; unsaved drafts use verified local text/assets, never invented public URLs. photo/video export starts jobs even though metadata calls them read. video_source_add also starts a job; gallery_export_save saves an artifact. photo/video_apply and template replace mutate/destructively replace content; never use them on protected work. Native auto tone/upscale/inpaint/collage/auto edit are optional authorized edits, followed by actual before/after model QA.

## photo-editor (37)

- `photo_project_get`
- `photo_project_new`
- `photo_project_list`
- `photo_project_open`
- `photo_project_rename`
- `photo_canvas_get`
- `photo_gallery_list`
- `photo_text_add`
- `photo_shape_add`
- `photo_sticker_add`
- `photo_frame_add`
- `photo_image_add_from_gallery`
- `photo_page_add`
- `photo_node_update`
- `photo_node_remove`
- `photo_node_arrange`
- `photo_background_set`
- `photo_canvas_resize`
- `photo_page_reorder`
- `photo_page_remove`
- `photo_template_apply`
- `photo_template_list`
- `photo_post_import`
- `photo_apply`
- `photo_history_undo`
- `photo_history_redo`
- `photo_preview`
- `photo_export`
- `photo_job_status`
- `photo_auto_tone`
- `photo_auto_collage`
- `photo_slideshow_set`
- `photo_upscale`
- `photo_inpaint`
- `photo_group`
- `photo_ungroup`
- `photo_redact_add`

## video-editor (32)

- `video_project_get`
- `video_project_new`
- `video_project_list`
- `video_project_open`
- `video_project_rename`
- `video_timeline_get`
- `video_sources_list`
- `video_scene_add`
- `video_subtitle_set`
- `video_scene_image_set`
- `video_image_add_from_gallery`
- `video_scene_update`
- `video_background_set`
- `video_canvas_resize`
- `video_scene_reorder`
- `video_text_add`
- `video_image_add`
- `video_node_update`
- `video_node_arrange`
- `video_node_remove`
- `video_scene_remove`
- `video_narration_generate`
- `video_apply`
- `video_history_undo`
- `video_history_redo`
- `video_preview`
- `video_export`
- `video_job_status`
- `video_template_list`
- `video_template_apply`
- `video_post_import`
- `video_source_add`

## video-timeline (14)

- `video_subtitle_style_set`
- `video_scene_split`
- `video_bgm_update`
- `video_bgm_split`
- `video_bgm_remove`
- `video_pip_add`
- `video_pip_update`
- `video_pip_remove`
- `video_scene_camera`
- `video_marker_add`
- `video_marker_remove`
- `video_lane_set`
- `video_auto_edit`
- `video_redact_add`

## gallery (2)

- `gallery_image_add`
- `gallery_export_save`
