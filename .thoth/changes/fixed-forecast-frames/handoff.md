# Fixed Forecast Frames

Lance requested keeping the rounded time-bar and night-card borders still while swiping sideways on iPhone. The header outline and tint now belong to its visible scroll area. Each row has a stationary outline and corner masks at the visible width. The date, Moon, and cloud strip remain pinned while the icons and tracks move with the hour labels. The masks are decorative and let input reach the scrolling content.

Coordinator reproduced the moving borders and colored slivers in iPhone 15 WebKit emulation before the change. Architect /root/architect and Designer /root/designer reviewed the layout. QA /root/qa flagged a sticky grid constraint, which Coordinator resolved by widening the containing grid area while keeping the displayed date width. Lint, all 190 tests, and the production build passed.

Coordinator compared production version 35 with the updated Middleton forecast in WebKit and Chrome at 393, 320, and 1440 pixels. The visible frames and pinned date pieces stayed in place at the beginning, middle, and end of the timeline. Both themes and the return to the first hour passed. Synthetic touch swipes from the rows and from the time bar in Chrome kept the axes synchronized. A taller status fixture verified that the frame grows to match the row. No physical iPhone was used.
