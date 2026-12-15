# The Missing Frame • auditorium

Travel from the rear of a small picture house to the evidence on its screen, then return to the same seats after the review. Native scroll moves the camera in either direction. The Moon remains independently rotatable.

## Stage and lens

Use one world unit per metre. The curtain line is at Z zero, the audience extends along positive Z and Y points up. The projection centre is at 3.6 m. The auditorium starts 10.8 m from the screen, with an eye height of 2.26 m. Track down the centre aisle, skim past the third row and rise into the screen. Off-axis framing leaves editorial space on the left on desktop and above the stage on phones. The return retraces the motion from the near screen through the proscenium to the back rows. Keep the physical aperture and the live HTML Moon registered to the same projection. Preserve the dial iris, the film and review state.

## Set, light and interaction

- Wine-red plush seat backs with welt seams, brass plaques, dark supports and padded armrests. Stagger the rows in shallow arcs on a raked carpet. Brass strips and low warm lamps guide the eye down the aisle.
- Fluted velvet drapes and a gathered valance frame a stepped brass proscenium. Warm grazing light and recessed folds give the red cloth depth. Light from the screen catches the top edges of the seats. Keep the back rows and overhead void dark.
- Reconstruct the projector volume from its lens and the four sides of the projection screen. Vary the path length along the viewing ray. Layer lit dust in world space. Avoid washing out the title or the projected Moon.
- Keep the complete story in the DOM. The set is decorative. Preserve Moon drag, the direct navigation buttons and the accessible alternative. Use the original artwork when motion is off or WebGL is unavailable.

## Render plan

Use a persistent WebGL 2 pass above the live image, below the reel, booth and UI. Generate geometry locally. Instance repeated chairs and batch architecture. No fetched textures, external scripts or new runtime dependencies. Target under 2 million pixels in this pass, fewer than 10 draw calls, and under 1 MB of new source. Park the pass when the picture covers the viewport, on other routes and when hidden. Check both directions at 1440 × 900, 768 × 1024 and 390 × 844, with short and wide screen checks. Verify projected image edges, foreground clearance, demo controls, static mode and WebGL fallback.

## Implementation and verification

The stage pass draws 132 chairs in eight curved rows, the surrounding architecture, 990 lit dust particles and the beam in four draw calls. It submits 126,109 triangles at the back, with distant rows dropped as the lens passes them. Buffers for positions, surface data, instances and indices use about 1.78 MB, excluding render targets. The largest allowed drawing area for this layer is approximately 1.9 million pixels.

The same off-axis projection drives both moves. The screen corners and Moon centre follow the same return path. The diameter of the projected Moon blends toward the size of the reel at the start and the optical iris at the end. The projected disc is constrained to the visible opening on tablets. The DOM owns navigation, the screen image, the Moon control and the text. The theatre canvas is transparent over the live picture. The existing booth and instrument render above it.

The test in measure-metal.cjs moves through the first shot and samples 31 browser animation-frame intervals after warmup. In Chromium on Apple M1 with ANGLE Metal, the median was 16.7 ms at both 1440 × 900 and an emulated 390 × 844 with a device pixel ratio of 2. The 95th percentiles were 16.7 and 16.8 ms. This short sample is not a guarantee of 60 fps. Software rendering in the headless SwiftShader run was much slower at 1152 × 720, with a 400 ms median. Hardware acceleration is recommended. Pause motion for the illustrated version. No physical mobile, Safari or lower-end GPU measurements were taken.

The house-*.jpg images in the checks directory show the opening, aisle, return and fallbacks from Chromium. The scripted presentation video is separate from the performance tests. The preview changes no records and leaves the sample hold point open.
