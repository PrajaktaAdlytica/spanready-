# SpanReady • Interactive website preview

Open public/index.html in a browser. The site runs locally without a server. Use the Products menu to reach the four offers. The story and the workbench share HP-17. A review never authorizes a lift, changes a real record or releases a hold point.

## The Surveyor

The engraved field surveyor and custom Roman capitals are stored in identity.svg as two path-based SVG symbols. The wordmark in wordmark.svg masks the existing light effect in the end credits. The small tab icon uses a simplified silhouette. The site bundles every asset through build.py. The field surveyor is a vector trace of an original AI-assisted illustration. No external fonts are needed for the logo.

## SVG exports

Run python3 brand.py to create 29 editable SVG assets in SpanReady-SVG. The standalone website embeds its own navigation and footer vectors, browser SVG, fallback PNGs, pinned-tab mask and touch icon. No server or extra icon directory is required to open the preview.

The dark header pairs champagne and ivory lettering on dark brown. The light header pairs oxblood and ink on cream. The Surveyor is also used on the sign-in screen, intake forms, drafts, scorecard, archive covers, ticket and pilot tin. The site keeps the same focus outline, motion controls and chart colors.

## Navigation and secondary pages

Open Products for a plain list of four direct links. Use Enter or Down to open the list from the keyboard, Tab or the arrow keys to move and Escape to dismiss. On small screens tap Menu. The navigation has no animated previews or curtain effects.

Use cases (#/use-cases) has four role tabs with sample evidence, review outcomes and product links. Pricing (#/pricing) separates the scope-based pilot quote from the proposed annual software price. It links to the pilot request and evaluation scorecard. These routes share the same offline HTML file. The sample material is fictional.

Edit pages.js and pages.css for both pages. The navbar lives in site.js, marquee.js and marquee.css. Every secondary page uses a copy of the shared footer.html with the links adapted for cross-page navigation. The open curtain edges in wings.webp and wings-small.webp are stills from the original theatre renderer. Only the homepage runs the closing curtain sequence.

Run python3 build.py, then node nav-qa.cjs with Playwright and Chromium installed. Set CHROME_BIN to use a custom Chromium executable. See nav-qa.log for desktop, emulated touch, reduced motion and WebGL fallback checks.

## Animated end credits

Scroll past the final pilot invitation, choose Footer or press Page Down at the finale. The camera centers on the moon as two velvet curtains draw across the stage. A gold title and the navigation appear as the curtains part. Scroll up to reverse the shot. Replay film changes back to the first scene behind closed curtains. Film credits opens the attribution panel.

The curtain mesh and camera are in theatre.js. The fabric uses integrated pleats and a double brass hem. The theatre and the closing curtains share the auditorium renderer. The links in footer.html are ordinary HTML controls. end-credits.css styles the title, brass rules, projector light and responsive navigation. programme.js binds the camera and text to scroll progress and handles replay. Reduced motion uses a still credit page. Without WebGL the site can still display the links and credits.

Run python3 build.py and then node end-qa.cjs with Playwright and Chromium installed. Set CHROME_BIN to point to a custom Chromium executable. See end-qa.log for results. Mobile tests use browser viewports. The walkthrough uses scripted frame sampling and does not measure device playback speed.

## Four interactive 3D product tours

Choose Products from the homepage. Each scene opens with a short camera move. Scroll forward to examine the details and then follow the camera to the framed workbench preview. Scroll up to reverse the trip. Use the three shot buttons or Page Up and Page Down to jump between stops. Open the framed preview for an interactive case with simulated records. Use browser Back to return to that shot.

* Bearing Register — choose B01 through B04 to move the brass finder over the drawing.
* Channel Reconciliation — drag the time control or use arrow keys to move the stylus. Compare the photographed tag with the recorded station.
* Hold-Point Review — choose a station on HP-22. J02 has incomplete evidence.
* Handover Pack — bring the source index, history or open items to the front of the folio.

Use the pause control for a compact illustrated layout. System reduced motion and browsers without WebGL 2 start in that layout. The product tabs, demo, pilot request and next-product link remain available.

The mesh builder, shadows, scene printing and camera paths live in feature-film.js. The scroll controller, input bindings and copy live in feature-ui.js. Edit feature.css for responsive staging. The four routes and the illustrated versions are in site.js. No remote assets or WebGL libraries are needed.

To repeat the product checks, run python3 build.py and then node qa-feature.cjs in an environment with Playwright and Chromium. Set CHROME_BIN if using a custom executable. The recorded test results are in qa-feature.log. Mobile checks use emulated viewports. The preview movie samples a scripted scroll at 24 fps, so playback speed can differ from live scrolling.

## The cutting table

After the 20-point dial, scroll through the aperture to the evidence viewer. Choose a role to change the frame and the product link. On a phone use the arrows beside the viewer. Tap the photo to operate the curtains. Follow the strip down to the enamel pilot can, turn the notebook pages and pass through the pricing ticket to return to the theatre.

The 12 scene controls, Page Up and Page Down also navigate the story. The scene controls reach the pricing and use case sections of the story. The header and footer links open the dedicated pages. Browsers without WebGL 2 and visitors who prefer reduced motion get the illustrated reading layout. The pilot is an invitation, feedback is fictional and the annual price is proposed.

See arcade-notes.md for the new camera, motion controls, textures and tests. Edit arcade.js for the printing and 3D models, arcade.css for text placement and gallery-scroll.js for timing. The scene is part of the same self-contained file as the rest of the site.

## Rebuild

Run `python3 build.py` from this directory. The script needs only the Python standard library. It combines cinema.html, site.css and site.js with local fonts, images and four captured interface stills. The output is a self-contained SpanReady.html. Each hash route can be bookmarked, including #/demo, #/pilot, #/bearing-register, #/channel-reconciliation, #/hold-point-review, #/handover-pack, #/use-cases, #/sign-in, #/about, #/contact and #/privacy.

## Review paths

- HP-17 — Open the full photo, compare it with the sheet, drawing and log, and inspect the chart with arrow keys. Mark the finding reviewed. Export the JSON and check the open hold point, source references and review history.
- HP-22 — The photo does not establish the span. The only available decision is to keep the item unresolved. The export records the gap.
- Pilot — Enter sample details, choose available records and download the local draft. The scorecard exports a CSV. Empty fields stay unmeasured. The sample account in this folder is a fictional planning aid.
- The pause button switches to ordinary document flow. The full-motion view uses WebGL 2, HTML, CSS and SVG on native scroll. Home, End and Page Up or Down navigate the story.

## Review scope

See verify.txt for local Chromium test results. The included verify.js is the authoring check. It expects the local Playwright runtime and workspace output path. Scripted tests cover both decisions, source tabs, the chart slider, history and reset, both exports, mobile navigation, product interactions, draft validation, contact and pilot drafts, scorecard and session counters. Additional screenshots checked 320 px layout. No real mobile device or Safari verification.

The preview runs on invented data and predetermined suggestions. The sign-in is a demonstration. No hosted service, credentials, live model, analytics service or email delivery is connected. Downloaded files persist on the user's device. No customer or performance claims are implied.

## Art and sources

Barlow Condensed, Archivo and DM Sans are bundled with their notices. Lunar mosaic by NASA/GSFC/Arizona State University, public domain, https://commons.wikimedia.org/wiki/File:Moon_nearside_LRO.jpg. The seats, procedural clouds, grain, typography, film effects, station illustrations and interface visuals are from this project. Product stills show example states of the local workbench.

## Interactive Moon

The homepage and sign-in share one WebGL 2 renderer. The 256 by 128 spherical mesh uses a 2K LROC color mosaic and a height texture derived from LOLA to calculate terrain relief and lighting. The warm treatment, light angle, rotation speed and degree of relief serve the art direction. Horizontal drag or a tap rotates the opening Moon. With the Moon focused, the left and right arrows turn it. Scrolling brings it into alignment with the reel. The homepage keeps the original still for reduced motion and browsers without WebGL 2.

The baked height texture is included, so rebuilding the site needs no network or npm dependencies. The optional bake.cjs script uses sharp with the original unsigned 16-bit source file named relief.tif. Source maps from Ernie Wright, NASA Scientific Visualization Studio and the LROC and LOLA instrument teams, CGI Moon Kit, https://svs.gsfc.nasa.gov/4720/ .
- https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg
- https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/ldem_16_uint.tif

See moon-results.txt for the latest Chromium checks. The new Moon uses the local image fallback without WebGL. The animation runs while the Moon is visible. All other screens keep the existing layered presentation.
## Moon to reel

In the opening theatre, scroll normally or press Scroll to explore. Choosing the next scene moves the camera through the aisle and across the screen. Wheel input, touch, a key press or a pointer press interrupts it. The reel can be dragged, tapped or turned with horizontal arrow keys when its button has focus.

The hero uses the existing WebGL 2 Moon and an original procedurally meshed film reel in reel.js. Two pressed plates, six beveled ports, the wound stock and its perforations, an engraved rim and a multi-part spindle share a programmable lighting pass. No third-party model or renderer is loaded. The scroll conductor in cinema.html sets the projection center, size, rotation and lens move for both objects. The first 2.98 viewports contain the camera move.

- 0–45% — Move through the aisle and approach the Moon. The first brass reflection overlaps the final part of the camera move.
- 34–67% — Hold the circular silhouette while a curved reflection uncovers metal from the upper left. The reel and Moon share their roll angle.
- 67–100% — Shift to perspective, move off axis and pull back into the first evidence chapter.
- Scroll back to reverse the reveal. A small idle rotation and user-applied turns are independent of the scroll position.

The pause button or a reduced-motion preference returns the page to the static theatre and illustrated reel. Without WebGL 2 the page uses its original layered artwork. See reel-results.txt for desktop and emulated mobile checks. No Safari or physical phone test was performed. The MP4 is a silent 24 fps browser capture using a controlled scroll timeline.

## Reel to frame 04

Scroll down from the reel, or choose Check the photos. The camera follows the film to the contact sheet. Choose a frame to inspect its caption, then choose Inspect frame 04 or keep scrolling. The fourth station ID stays cropped until Show full photo is pressed.

The WebGL renderer in reel.js shares its projection, depth buffer and feed distance with the stock in film.js. Each segment follows a unit tangent. The initial width axis follows the reel axle until the emulsion clears the brass sides, then a twist opens the photographs toward the lens. A mesh shader adds transparent sprocket holes, edge numbers, timestamps and reflected light. The four station textures are captures of the original illustrated labels authored for this prototype. All four have aligned HTML button targets. The sign-off remains a separate action.

The contact sheet is at 5.78 viewport heights and the fourth-frame inspection at 7.58. The three initial chapters can be navigated with the scroll wheel, touchscreen, scene controls or keyboard. Explicit short scene jumps have interruptible camera travel. Reduced motion and no-WebGL modes use the illustrated film fallback.

Build with python3 build.py as before. station0.jpg through station3.jpg are the local source textures. See film-results.txt for the Chromium test matrix. Additional checks at 390 and 1440 pixels verified frame 04 in static mode and the return to the interactive strip. Scripts qa-film.cjs and pause-check.cjs use the local Chromium path and expect a test copy created with python3 build.py test.html. The separate silent MP4 shows the actual browser sequence sampled at 24 fps with a scripted scroll position.

## Frame 04 to the product archive

From Inspection (the fourth scene), scroll down or choose Next scene. Frame 04 separates from the strip and lands on the Bearing Register cover. The crop and reviewer state follow the local case. The cover swings down, revealing the register drawing. Scroll in either direction through the trace, the check of four labels and the draft handover record. HP-17 remains open. The charts use simulated records.

The list, exposed tabs, Next folder and Page Up or Page Down provide direct controls. Explore opens the selected product page. Browser Back restores the archive position. Pause or reduced motion switches to ordinary sections with the selectable 2D product panel. The 2D fallback is also used if WebGL 2 is unavailable.

archive.js runs inside the WebGL context created in reel.js. A perspective projection ties the fourth photograph to the cover. Each cover is a flexible triangle strip bending about its lower edge. The board and chart artwork are drawn to textures on demand. HTML controls and readable descriptions remain alongside the canvas. The four open positions are at 9.95, 11.67, 13.39 and 15.11 viewport heights. Build with python3 build.py as above.

See archive-results.txt for the Chromium checks. The local qa-archive.cjs script expects a test.html build and Playwright. Desktop and phone-sized viewports were tested in Chromium. Safari and physical phones remain untested. The separate 16.5-second silent preview samples the browser at 24 frames per second using scripted scroll positions and the full-photo view.

## Handover Pack, 20 hold points and theatre

Open the fourth folder and scroll down. The small counter sits above the SpanReady stamp at the lower right of the draft. Follow it into the brass dial. Each of the 20 lit sectors stands for one proposed sample in the retrospective pilot. Drag sideways, tap the face or focus the dial and use the left and right arrow keys to rotate the bezel. This is a visual control. The sample size and the case status stay unchanged.

Continue scrolling to see the iris open over the film viewer. The moving camera returns to the theatre and the HP-17 title card. Scroll upward to reverse the sequence. The pilot begins at 17.28 viewport heights. The finale follows the responsive programme. The reduced-motion and non-WebGL views retain a static dial.

The counter in dial.js uses the same WebGL 2 context as the archive and film. Machined rings, 20 raised sectors, screw heads and the ridged barrel are mesh geometry. The iris is a procedural shader on the inset face. Its transparent aperture reveals the cutting table in the same drawing buffer. The brass ticket punch reveals the original Moon. The preview uses native scroll positions and locally rendered simulated data, with no external runtime or network requests.

See dial-results.txt for local Chromium tests. The 1440 and 390 pixel runs also exercise the dial controls, pilot link and back navigation, reduced motion and Page Down. qa-dial.cjs expects a test.html build in this directory, the local Playwright runtime and the installed Chromium path. Physical phones and Safari were not tested. The separate silent MP4 uses a scripted 24 fps browser capture.


## The 3D auditorium

Open public/index.html and scroll from the first seat row into the night sky, or choose Scroll to explore. The camera moves between the seats, passes under the projector beam and reaches the Moon. The reverse shot starts through the brass aperture near the end of the story. Press End for the footer and scroll up to the closing title.

See theatre-notes.md for the staging, projection and materials. The 3D auditorium is authored in theatre.js. The original illustrated scene is retained for reduced motion, unavailable WebGL and context loss. No additional downloads are needed to view the HTML file.

The browser video samples the complete page at 24 fps. It follows scripted scroll positions and reveals the full fourth photo. It does not indicate a measured real-time playback rate on the viewer's device. The new theatre shot is at the beginning and near the end. Use qa-house.cjs with a local test.html build and the author's Playwright paths to reproduce the theatre checks. Results are in house-results.txt.

## Folder alignment

The four archive views share a single overhead camera position. Each cover opens on a horizontal hinge and the outgoing folder slides straight down. The stationary tabs and dashboard share the same position through forward and reverse travel. The Handover Pack detail page stays level when hovered. The counter lifts independently after the final view. The check-level.cjs test verifies the fixed projection and tab positions on desktop and mobile.

## Final QA

Run `python3 build.py` in this directory. Install test dependencies with `npm install --no-save playwright axe-core@4.10.3` and `npx playwright install chromium`. The optional CHROME_BIN environment variable overrides the browser path.

Run each script using `node SCRIPT.cjs SpanReady.html`. Use link-check.cjs for navbar sizing and routing, verify-final.cjs for keyboard and workflow checks, scan.cjs and scene-check.cjs for accessibility reports, and nav-qa.cjs, qa-feature.cjs, gallery-qa.cjs and end-qa.cjs for the interactive tours and navigation. An empty array indicates no detected violations for a scan. See SpanReady-QA.md for scope.

## Production

Vercel serves the checked-in public directory. After editing the source, run `python3 build.py public/index.html` and commit the resulting file with the source. Run `python3 brand.py` to regenerate the vector kit. Refresh public icon copies if the brand changes. The forms and sign-in are local simulations.
