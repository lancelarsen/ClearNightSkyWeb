# Fixed Forecast Frames

Lance requested keeping the rounded time-bar and night-card borders still while swiping sideways on iPhone. The header outline and tint now belong to its visible scroll area. Each row has a stationary outline and corner masks at the visible width. The date, Moon, and cloud strip remain pinned while the icons and tracks move with the hour labels. The masks are decorative and let input reach the scrolling content.

Coordinator reproduced the moving borders and colored slivers in iPhone 15 WebKit emulation before the change. Architect /root/architect and Designer /root/designer reviewed the layout. QA /root/qa flagged a sticky grid constraint, which Coordinator resolved by widening the containing grid area while keeping the displayed date width. Lint, all 190 tests, and the production build passed.

Coordinator compared production version 35 with the updated Middleton forecast in WebKit and Chrome at 393, 320, and 1440 pixels. The visible frames and pinned date pieces stayed in place at the beginning, middle, and end of the timeline. Both themes and the return to the first hour passed. Synthetic touch swipes from the rows and from the time bar in Chrome kept the axes synchronized. A taller status fixture verified that the frame grows to match the row. No physical iPhone was used.

Sites version 36 published source 748807d1d2cd2617168ffee9c2a8813a432543be. Saved version appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_7a7eeda4bb3481919a5a77ace1f43b49. Deployment appgdep_6b1383005e6081918995e2e6cb3c7bb0 succeeded. iPhone 15 WebKit emulation verified the same fixed frames and alignment on the live Middleton forecast at desktop and narrow widths, including Red Mode.
