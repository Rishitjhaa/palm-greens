# Palm Greens Lawn media

The numbered folders follow the homepage. Each photo has one source file, even when it appears in several places.

| Folder | What to replace |
| --- | --- |
| 01-hero | desktop.mp4, mobile.mp4 and poster.jpg for the opening video |
| 02-introduction | Left and right photos beside A place for both families |
| 03-venue | 01 and 02 for The lawn, 03 through 05 for The indoor stage, 06 for Planning a visit |
| 04-celebrations | Mehndi, wedding and reception panels in scroll order |
| 05-traditions | Photo beside Your family's traditions |
| 06-enquiry | Couple beside Have a date in mind? |
| 07-catalogue | Additional dining, walkway and aisle photos used only in the catalogue |

## Replace a photo

1. Save a compressed replacement in the matching folder. Keep the filename and format for a direct swap. If the extension changes, update the path too.
2. Open [assets-config.js](../assets-config.js) at the project root. Find the filename and update dimensions, title and description. For a real venue photo, put **false** after the description as the last argument. An example is at the top of the file.
3. For a real hero video and poster, set **stock** to **false** in heroMedia. Use silent H.264 MP4 video. The poster is visible before playback and when motion is reduced.
4. Follow the [release notes and credits](../ASSET-REPLACEMENT-GUIDE.md) before publishing.

## Shared images

- From the lawn to the stage uses reception lights from 03, the garden from 02, and the wedding and reception from 04.
- The moving Family celebrations strip uses both images in 02, reception lights in 03, all three images in 04 and the ceremony in 05.
- The catalogue and full-screen viewer use all 16 photos from folders 02 through 07.

The fonts folder contains the typefaces and their licence.
