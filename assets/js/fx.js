/* Visual effects: living backgrounds (three.js, Vanta), generated SVG shapes,
   Lucide icons and scroll motion (GSAP + ScrollTrigger). Loaded by app.js; the pages work without it. */
(function(){'use strict';
  var W=window,D=document,H=D.documentElement,SRC=(D.currentScript||{}).src||'';
  if(!SRC||W.ENC_FX)return;
  var VEN=new URL('../vendor/',SRC).href;
  var IC={"git-branch":"<path d=\"M15 6a9 9 0 0 0-9 9V3\"/><circle cx=\"18\" cy=\"6\" r=\"3\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/>","terminal":"<path d=\"M12 19h8\"/><path d=\"m4 17 6-6-6-6\"/>","container":"<path d=\"M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z\"/><path d=\"M10 21.9V14L2.1 9.1\"/><path d=\"m10 14 11.9-6.9\"/><path d=\"M14 19.8v-8.1\"/><path d=\"M18 17.5V9.4\"/>","ship-wheel":"<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 2v7.5\"/><path d=\"m19 5-5.23 5.23\"/><path d=\"M22 12h-7.5\"/><path d=\"m19 19-5.23-5.23\"/><path d=\"M12 14.5V22\"/><path d=\"M10.23 13.77 5 19\"/><path d=\"M9.5 12H2\"/><path d=\"M10.23 10.23 5 5\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/>","database":"<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5v14a9 3 0 0 0 18 0V5\"/><path d=\"M3 12a9 3 0 0 0 18 0\"/>","zap":"<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\"/>","network":"<rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\"/><path d=\"M12 12V8\"/>","plug":"<path d=\"M12 22v-5\"/><path d=\"M15 8V2\"/><path d=\"M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z\"/><path d=\"M9 8V2\"/>","shield-check":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>","flask-conical":"<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\"/><path d=\"M6.453 15h11.094\"/><path d=\"M8.5 2h7\"/>","gauge":"<path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>","messages-square":"<path d=\"M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z\"/><path d=\"M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1\"/>","radio":"<path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\"/><path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\"/><path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\"/><path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","waypoints":"<path d=\"m10.586 5.414-5.172 5.172\"/><path d=\"m18.586 13.414-5.172 5.172\"/><path d=\"M6 12h12\"/><circle cx=\"12\" cy=\"20\" r=\"2\"/><circle cx=\"12\" cy=\"4\" r=\"2\"/><circle cx=\"20\" cy=\"12\" r=\"2\"/><circle cx=\"4\" cy=\"12\" r=\"2\"/>","binary":"<rect x=\"14\" y=\"14\" width=\"4\" height=\"6\" rx=\"2\"/><rect x=\"6\" y=\"4\" width=\"4\" height=\"6\" rx=\"2\"/><path d=\"M6 20h4\"/><path d=\"M14 10h4\"/><path d=\"M6 14h2v6\"/><path d=\"M14 4h2v6\"/>","layout-dashboard":"<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/>","feather":"<path d=\"M14.086 18.412A2 2 0 0 1 12.67 19H5v-7.672a2 2 0 0 1 .586-1.414L11.75 3.75a6 6 0 1 1 8.49 8.49z\"/><path d=\"M16 8 2 22\"/><path d=\"M17.488 15H9\"/>","workflow":"<rect width=\"8\" height=\"8\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 11v4a2 2 0 0 0 2 2h4\"/><rect width=\"8\" height=\"8\" x=\"13\" y=\"13\" rx=\"2\"/>","syringe":"<path d=\"m18 2 4 4\"/><path d=\"m17 7 3-3\"/><path d=\"M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5\"/><path d=\"m9 11 4 4\"/><path d=\"m5 19-3 3\"/><path d=\"m14 4 6 6\"/>","circle-check-big":"<path d=\"M21.801 10A10 10 0 1 1 17 3.335\"/><path d=\"m9 11 3 3L22 4\"/>","bug":"<path d=\"M12 20v-9\"/><path d=\"M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z\"/><path d=\"M14.12 3.88 16 2\"/><path d=\"M21 21a4 4 0 0 0-3.81-4\"/><path d=\"M21 5a4 4 0 0 1-3.55 3.97\"/><path d=\"M22 13h-4\"/><path d=\"M3 21a4 4 0 0 1 3.81-4\"/><path d=\"M3 5a4 4 0 0 0 3.55 3.97\"/><path d=\"M6 13H2\"/><path d=\"m8 2 1.88 1.88\"/><path d=\"M9 7.13V6a3 3 0 1 1 6 0v1.13\"/>","file-json":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1\"/><path d=\"M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1\"/>","cpu":"<path d=\"M12 20v2\"/><path d=\"M12 2v2\"/><path d=\"M17 20v2\"/><path d=\"M17 2v2\"/><path d=\"M2 12h2\"/><path d=\"M2 17h2\"/><path d=\"M2 7h2\"/><path d=\"M20 12h2\"/><path d=\"M20 17h2\"/><path d=\"M20 7h2\"/><path d=\"M7 20v2\"/><path d=\"M7 2v2\"/><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\"/>","folder-tree":"<path d=\"M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z\"/><path d=\"M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z\"/><path d=\"M3 5a2 2 0 0 0 2 2h3\"/><path d=\"M3 3v13a2 2 0 0 0 2 2h3\"/>","layers":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>","code-xml":"<path d=\"m18 16 4-4-4-4\"/><path d=\"m6 8-4 4 4 4\"/><path d=\"m14.5 4-5 16\"/>","sigma":"<path d=\"M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2\"/>","brain-circuit":"<path d=\"M12 13h4\"/><path d=\"M12 18h6a2 2 0 0 1 2 2v1\"/><path d=\"M12 8h8\"/><path d=\"M12 9a4.17 4.17 0 0 1-3 4\"/><path d=\"M16 8V5a2 2 0 0 1 2-2\"/><path d=\"M6 18a4 4 0 0 1-2-7.465\"/><path d=\"M6.004 5.125a4 4 0 0 0-2.526 5.77\"/><path d=\"M6.294 6.294A3 3 0 1 1 12 5v13a4 4 0 1 1-7.967-.518\"/><circle cx=\"16\" cy=\"13\" r=\".5\" fill=\"currentColor\"/><circle cx=\"18\" cy=\"3\" r=\".5\" fill=\"currentColor\"/><circle cx=\"20\" cy=\"21\" r=\".5\" fill=\"currentColor\"/><circle cx=\"20\" cy=\"8\" r=\".5\" fill=\"currentColor\"/>","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","bot":"<path d=\"M12 8V4H8\"/><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\"/><path d=\"M2 14h2\"/><path d=\"M20 14h2\"/><path d=\"M15 13v2\"/><path d=\"M9 13v2\"/>","activity":"<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"/>","cloud":"<path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9\"/>","blocks":"<path d=\"M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2\"/><rect x=\"14\" y=\"2\" width=\"8\" height=\"8\" rx=\"1\"/>","boxes":"<path d=\"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z\"/><path d=\"m7 16.5-4.74-2.85\"/><path d=\"m7 16.5 5-3\"/><path d=\"M7 16.5v5.17\"/><path d=\"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z\"/><path d=\"m17 16.5-5-3\"/><path d=\"m17 16.5 4.74-2.85\"/><path d=\"M17 16.5v5.17\"/><path d=\"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z\"/><path d=\"M12 8 7.26 5.15\"/><path d=\"m12 8 4.74-2.85\"/><path d=\"M12 13.5V8\"/>","braces":"<path d=\"M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1\"/><path d=\"M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1\"/>","text-cursor-input":"<path d=\"M12 20h-1a2 2 0 0 1-2-2 2 2 0 0 1-2 2H6\"/><path d=\"M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7\"/><path d=\"M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1\"/><path d=\"M6 4h1a2 2 0 0 1 2 2 2 2 0 0 1 2-2h1\"/><path d=\"M9 6v12\"/>","route":"<path d=\"M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><circle cx=\"6\" cy=\"5\" r=\"3\"/>","toggle-right":"<circle cx=\"15\" cy=\"12\" r=\"3\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"7\"/>","briefcase-business":"<path d=\"M12 12h.01\"/><path d=\"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2\"/><path d=\"M22 13a18.15 18.15 0 0 1-20 0\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","graduation-cap":"<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\"/><path d=\"M22 10v6\"/><path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\"/>","circle-question-mark":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\"/><path d=\"M12 17h.01\"/>","library":"<path d=\"m16 6 4 14\"/><path d=\"M12 6v14\"/><path d=\"M8 8v12\"/><path d=\"M4 4v16\"/>","list-checks":"<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>","compass":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\"/>","filter":"<path d=\"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z\"/>","shuffle":"<path d=\"m18 14 4 4-4 4\"/><path d=\"m18 2 4 4-4 4\"/><path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22\"/><path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\"/><path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\"/>","list":"<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>","shapes":"<path d=\"M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"3.5\"/>","memory-stick":"<path d=\"M12 12v-2\"/><path d=\"M12 18v-2\"/><path d=\"M16 12v-2\"/><path d=\"M16 18v-2\"/><path d=\"M2 11h1.5\"/><path d=\"M20 18v-2\"/><path d=\"M20.5 11H22\"/><path d=\"M4 18v-2\"/><path d=\"M8 12v-2\"/><path d=\"M8 18v-2\"/><rect x=\"2\" y=\"6\" width=\"20\" height=\"10\" rx=\"2\"/>","hard-drive":"<path d=\"M10 16h.01\"/><path d=\"M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/><path d=\"M21.946 12.013H2.054\"/><path d=\"M6 16h.01\"/>","scale":"<path d=\"M12 3v18\"/><path d=\"m19 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1\"/><path d=\"m5 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M7 21h10\"/>","coins":"<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\"/><path d=\"M15 6h1v4\"/><path d=\"m6.134 14.768.866-.5 2 3.464\"/><circle cx=\"16\" cy=\"8\" r=\"6\"/>","book-open":"<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\"/>","lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","puzzle":"<path d=\"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z\"/>","rocket":"<path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\"/><path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09\"/><path d=\"M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z\"/><path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05\"/>","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>","triangle-alert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>","play":"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>","footprints":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\"/><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\"/><path d=\"M16 17h4\"/><path d=\"M4 13h4\"/>","moon-star":"<path d=\"M18 5h4\"/><path d=\"M20 3v4\"/><path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>","key-round":"<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\"/><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>","file-text":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","chart-line":"<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"m19 9-5 5-4-4-3 3\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>","repeat":"<path d=\"m17 2 4 4-4 4\"/><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\"/><path d=\"m7 22-4-4 4-4\"/><path d=\"M21 13v1a4 4 0 0 1-4 4H3\"/>","target":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","wrench":"<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\"/>","arrow-left":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","pen-line":"<path d=\"M13 21h8\"/><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/>","terminal-square":"<path d=\"m7 11 2-2-2-2\"/><path d=\"M11 13h4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/>"};
  function qa(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s));}
  function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  var rmq=matchMedia('(prefers-reduced-motion: reduce)');
  function still(){return rmq.matches;}/* cards, drawings, click effects */
  function calm(){return rmq.matches||H.classList.contains('nat-calm');}/* the background only: corner button */
  function lite(){return H.classList.contains('nat-lite');}
  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function hash(s){var h=2166136261;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
  function f1(n){return Math.round(n*10)/10;}
  var P={};
  function lib(n){if(!P[n])P[n]=new Promise(function(ok,no){var s=D.createElement('script');s.src=VEN+n+'.min.js';s.onload=ok;s.onerror=function(){delete P[n];no(new Error(n));};D.head.appendChild(s);});return P[n];}
  function icon(n){return '<svg class="fx-lu" viewBox="0 0 24 24" aria-hidden="true">'+(IC[n]||IC.sparkles)+'</svg>';}

  /* ================= icons by subject ================= */
  var MAP=[
    [/مراجع|references|خريطة الطريق|bibliograph/i,'library'],[/اختبر نفسك|اختبار نفسك|knowledge check|quiz|exam|أسئلة/i,'circle-question-mark'],[/خلاصة|ملخص|summary|checklist|قائمة/i,'list-checks'],
    [/github|\bgit\b/i,'git-branch'],[/kubernetes|k8s|helm/i,'ship-wheel'],[/docker|container/i,'container'],[/linux|bash|shell|terminal|command line|سطر الأوامر/i,'terminal'],
    [/graphql/i,'waypoints'],[/grpc|protobuf|proto\b/i,'binary'],[/signalr|real-?time|websocket|stream|sse\b|بث/i,'radio'],[/redis|cach/i,'zap'],
    [/swagger|openapi/i,'file-json'],[/minimal api/i,'feather'],[/fastendpoint/i,'rocket'],[/middleware|pipeline|ci\/cd|workflow/i,'workflow'],[/dependency injection|\bDI\b|lifetime/i,'syringe'],
    [/validation|dto|تحقق/i,'circle-check-big'],[/exception|error|debug|bug|أخطاء/i,'bug'],[/jwt|oauth|token auth|key|secret|كلمات المرور/i,'key-round'],[/secur|auth|owasp|crypt|أمان|حماية/i,'shield-check'],
    [/benchmark|performance|scal|load|latency|أداء/i,'gauge'],[/test|tdd|اختبار/i,'flask-conical'],[/transaction|isolation|lock/i,'timer'],[/index|database|\bsql\b|postgres|ef core|entity framework|table|بيانات علائقية/i,'database'],
    [/kafka|rabbit|queue|message|event|رسائل/i,'messages-square'],[/background|job|schedul|cron|hangfire/i,'clock'],[/rest\b|web api|endpoint|\bapis?\b/i,'plug'],[/http|tcp|dns|network|شبك/i,'network'],
    [/angular|typescript|javascript|rxjs/i,'braces'],[/form/i,'text-cursor-input'],[/rout/i,'route'],[/signal|state|ngrx/i,'toggle-right'],[/mvc|component|\bui\b|view|css|html|layout|front/i,'layout-dashboard'],
    [/memory|heap|stack|\bgc\b|ذاكرة/i,'memory-stick'],[/cpu|processor|assembly|hardware|معالج/i,'cpu'],[/bits|bytes|binary|encoding/i,'binary'],[/file|storage|disk|\bio\b|ملفات/i,'hard-drive'],
    [/async|concurren|parallel|thread|تزامن/i,'shuffle'],[/operating system|process|نظام التشغيل/i,'layers'],[/tree|algorithm|data structure|dynamic programming|dsa|graph|sort|خوارزم/i,'folder-tree'],
    [/rag\b|retriev|embedding|vector|search|chunk|بحث/i,'search'],[/agent|\bmcp\b|tool/i,'bot'],[/prompt|llm|gpt|transformer|token|language model/i,'sparkles'],[/fine-?tun|neural|deep learning|machine learning|\bml\b|train|model/i,'brain-circuit'],
    [/statist|probab|math|رياضي/i,'sigma'],[/python|pandas|numpy/i,'code-xml'],[/eval|metric|monitor|observ|logging|telemetry|مراقبة/i,'activity'],[/chart|visual|analytics|تحليل/i,'chart-line'],
    [/cloud|azure|aws|deploy|hosting|serverless|سحاب/i,'cloud'],[/distributed|system design|consisten|replica|partition|microservice/i,'boxes'],[/architect|clean|ddd|domain|pattern|solid|معمار/i,'blocks'],
    [/oop|class|object|interface|generic/i,'shapes'],[/linq|query|filter/i,'filter'],[/collection|list|array/i,'list'],[/cost|pric|token budget|تكلفة/i,'coins'],[/ethic|safety|governance|legal|license/i,'scale'],
    [/permission|users and groups|صلاحيات/i,'key-round'],[/cqrs|refactor/i,'shuffle'],[/vision|image|صور/i,'layout-dashboard'],[/recommend/i,'target'],[/data engineering/i,'hard-drive'],[/unsupervised|cluster/i,'shapes'],[/reinforcement|rlhf/i,'repeat'],[/capstone|graduation|project|مشروع/i,'graduation-cap'],[/business|customer|product|stakeholder|fde|interview/i,'briefcase-business'],[/setup|install|environment|إعداد/i,'wrench'],[/c#|\.net|program|code|برمجة/i,'code-xml'],[/what is|overview|intro|ما هو|ما هي|ما المقصود|نظرة|مقدمة/i,'compass']];
  var SPARE=['lightbulb','puzzle','compass','target','layers','book-open','rocket','shapes','sparkles','route'];
  function subj(t){for(var i=0;i<MAP.length;i++)if(MAP[i][0].test(t))return MAP[i][1];return SPARE[hash(t)%SPARE.length];}

  /* ================= generated shapes: waves, blobs, steps, peaks … ================= */
  function smooth(p,close){var d='M'+f1(p[0][0])+' '+f1(p[0][1]),n=p.length,m=close?n:n-1;for(var i=0;i<m;i++){var a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];if(!close){if(i===0)a=b;if(i===n-2)e=c;}
    d+='C'+f1(b[0]+(c[0]-a[0])/6)+' '+f1(b[1]+(c[1]-a[1])/6)+' '+f1(c[0]-(e[0]-b[0])/6)+' '+f1(c[1]-(e[1]-b[1])/6)+' '+f1(c[0])+' '+f1(c[1]);}return d+(close?'Z':'');}
  function blob(R,x,y,r,k){var p=[],n=7,o=R()*6.28;for(var i=0;i<n;i++){var a=o+i/n*6.283,q=r*(1-k+R()*k*2);p.push([x+Math.cos(a)*q,y+Math.sin(a)*q]);}return smooth(p,true);}
  var SH=[
    function(R,w,h){/* waves */var a=[];for(var l=0;l<4;l++){var y=h*(.42+l*.15),p=[];for(var i=0;i<=5;i++)p.push([w*i/5,y+(R()-.5)*h*.3]);a.push('<path class="s'+(l+1)+'" d="'+smooth(p)+'V'+h+'H0Z"/>');}return a;},
    function(R,w,h){/* corner blobs */var a=[];for(var l=0;l<4;l++){var r=h*(1.15-l*.25);a.push('<path class="s'+(l+1)+'" d="'+blob(R,l%2?0:w,l%2?h:0,r,.1)+'"/>');}return a;},
    function(R,w,h){/* steps */var a=[];for(var l=0;l<4;l++){var n=8,d='M0 '+h,b=h*(.62-l*.1);for(var i=0;i<n;i++){var y=h-(b*(.35+R()*.75));d+='V'+f1(y)+'H'+f1(w*(i+1)/n);}a.push('<path class="s'+(l+1)+'" d="'+d+'V'+h+'Z"/>');}return a;},
    function(R,w,h){/* peaks */var a=[];for(var l=0;l<4;l++){var n=6+l,d='M0 '+h,b=h*(.3+l*.16);for(var i=0;i<=n;i++)d+='L'+f1(w*i/n)+' '+f1(b+(i%2?-1:1)*h*(.05+R()*.13));a.push('<path class="s'+(l+1)+'" d="'+d+'L'+w+' '+h+'Z"/>');}return a;},
    function(R,w,h){/* contour lines */var a=[],x=w*(.3+R()*.4),y=h*(.35+R()*.3),sd=R()*1e9;for(var l=0;l<8;l++)a.push('<path class="l'+(l%3+1)+'" d="'+blob(rng(sd),x,y,h*(.18+l*.17),.2)+'"/>');return a;},
    function(R,w,h){/* bubbles */var a=[];for(var l=0;l<15;l++){var r=h*(.04+R()*R()*.3);a.push('<circle class="'+(l%3?'s'+(l%4+1):'l'+(l%3+1))+'" cx="'+f1(R()*w)+'" cy="'+f1(R()*h)+'" r="'+f1(r)+'"/>');}return a;},
    function(R,w,h){/* low poly */var a=[],c=8,r=3,g=[],i,j;for(j=0;j<=r;j++){g[j]=[];for(i=0;i<=c;i++)g[j][i]=[(i+(i>0&&i<c?(R()-.5)*.8:0))*w/c,(j+(j>0&&j<r?(R()-.5)*.8:0))*h/r];}
      for(j=0;j<r;j++)for(i=0;i<c;i++){var q=[g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]];[[0,1,2],[0,2,3]].forEach(function(t){a.push('<path class="s'+(1+Math.floor(R()*4))+'" style="opacity:'+f1(.15+R()*.75)+'" d="M'+t.map(function(k){return f1(q[k][0])+' '+f1(q[k][1]);}).join('L')+'Z"/>');});}return a;},
    function(R,w,h){/* scattered symbols */var a=[],S=['M-7 0H7M0-7V7','M0-7L6 5H-6Z','M-6-6H6V6H-6Z','M-6 0A6 6 0 1 0 6 0A6 6 0 1 0-6 0','M-9 0Q-4.500-6 0 0T9 0'];for(var l=0;l<26;l++)a.push('<path class="l'+(l%3+1)+'" transform="translate('+f1(R()*w)+' '+f1(R()*h)+') rotate('+Math.round(R()*180)+') scale('+f1(.7+R()*1.3)+')" d="'+S[l%S.length]+'"/>');return a;},
    function(R,w,h){/* rays */var a=[],x=w*(.2+R()*.6),n=16;for(var i=0;i<n;i+=1){var t=Math.PI*(1+i/n),u=Math.PI*(1+(i+.5)/n),L=w;a.push('<path class="s'+(i%4+1)+'" d="M'+f1(x)+' '+f1(h*1.05)+'L'+f1(x+Math.cos(t)*L)+' '+f1(h*1.05+Math.sin(t)*L)+'L'+f1(x+Math.cos(u)*L)+' '+f1(h*1.05+Math.sin(u)*L)+'Z"/>');}return a;},
    function(R,w,h){/* khatam: eight-pointed stars joined into a net */var a=[],s=h/2.5,o=R()*s;for(var y=-1;y<4;y++)for(var x=-1;x<w/s+1;x++){var cx=x*s+o,cy=y*s+(R()<0?0:s*.3),r=s*.34,p='';for(var i=0;i<16;i++){var t=i*Math.PI/8-Math.PI/2,q=i%2?r*.765:r;p+=(i?'L':'M')+f1(cx+Math.cos(t)*q)+' '+f1(cy+Math.sin(t)*q);}a.push('<path class="'+((x+y)%3===0?'s'+(1+(x+y+9)%4):'l'+((x+y+9)%3+1))+'" d="'+p+'Z"/>');if((x+y)%2===0)a.push('<path class="l3" d="M'+f1(cx+r)+' '+f1(cy)+'H'+f1(cx+s-r)+'M'+f1(cx)+' '+f1(cy+r)+'V'+f1(cy+s-r)+'"/>');}return a;},
    function(R,w,h){/* circuit: traces that turn at 45 degrees and end in a pad */var a=[];for(var l=0;l<13;l++){var y=h*(l+.6)/13,x=0,d='M0 '+f1(y),n=2+Math.floor(R()*3);for(var i=0;i<n;i++){var dx=w*(.1+R()*.2),dy=(R()<.5?-1:1)*h*(.05+R()*.12);x+=dx;d+='H'+f1(x);x+=Math.abs(dy);y+=dy;d+='L'+f1(x)+' '+f1(y);}x=Math.min(w-8,x+w*.08);d+='H'+f1(x);a.push('<path class="l'+(l%3+1)+'" d="'+d+'"/><circle class="s'+(l%4+1)+'" cx="'+f1(x)+'" cy="'+f1(y)+'" r="5"/><circle class="l'+(l%3+1)+'" cx="'+f1(x)+'" cy="'+f1(y)+'" r="8"/>');}return a;},
    function(R,w,h){/* folded ribbons */var a=[];for(var l=0;l<3;l++){var y=h*(.08+l*.3),t=h*.17,n=7,st=w/n,up=l%2;for(var i=-1;i<n+1;i++){var x=i*st+(l*st/3),y0=y+(((i+up)&1)?0:t),y1=y+(((i+up)&1)?t:0);a.push('<path class="s'+(((i+up)&1)?1+l:4)+'" d="M'+f1(x)+' '+f1(y0)+'L'+f1(x+st)+' '+f1(y1)+'V'+f1(y1+t)+'L'+f1(x)+' '+f1(y0+t)+'Z"/>');}}return a;},
    function(R,w,h){/* gears that touch each other */var a=[],x=w*.08,y=h*.5,pr=0;for(var l=0;l<6;l++){var n=9+Math.floor(R()*8),r=n*h*.021,i,d='',ph=R()*6;if(l){var t=(l%2?-1:1)*(.35+R()*.4);x+=Math.cos(t)*(pr+r);y+=Math.sin(t)*(pr+r)*.7;}pr=r;for(i=0;i<n;i++){var s=6.2832/n,b=ph+i*s;[[0,.86],[.14,1.08],[.42,1.08],[.56,.86]].forEach(function(k,m){d+=(i||m?'L':'M')+f1(x+Math.cos(b+s*k[0])*r*k[1])+' '+f1(y+Math.sin(b+s*k[0])*r*k[1]);});}a.push('<path class="'+(l%2?'l'+(l%3+1):'s'+(l%4+1))+'" d="'+d+'Z"/><circle class="l'+(l%3+1)+'" cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(r*.45)+'"/><circle class="s'+((l+2)%4+1)+'" cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(r*.16)+'"/>');}return a;}
  ];
  function art(seed,kind,w,h){
    var R=rng(seed*7919+13),k=kind%SH.length,a=SH[k](R,w,h),m=Math.ceil(a.length/2);
    function sv(c,l){return '<svg class="'+c+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+l.join('')+'</svg>';}
    return sv('fa fa1',a.slice(0,m))+sv('fa fa2',a.slice(m));
  }
  function wave(seed,h){var R=rng(seed),o='';for(var l=0;l<3;l++){var p=[];for(var i=0;i<=8;i++)p.push([1600*i/8,h*(.3+l*.2)+(R()-.5)*h*.34]);o+='<svg class="fw fw'+l+'" viewBox="0 0 1600 '+h+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+smooth(p)+'V'+h+'H0Z"/></svg>';}return o;}

  /* ================= page dressing ================= */
  var LVS=['--l1','--l3','--l2'];
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function txt(e){return e?e.textContent.replace(/\s+/g,' ').trim():'';}
  var WHY=null;
  function why(next){if(WHY)return next();WHY={};var s=D.createElement('script');s.src=new URL('why-data.js',SRC).href;s.onload=function(){WHY=W.ENC_WHY||{};next();};s.onerror=next;D.head.appendChild(s);}
  function navLesson(f){var N=W.ENC_NAV||W.NAV||[];for(var i=0;i<N.length;i++)for(var j=0;j<(N[i].lessons||[]).length;j++)if(N[i].lessons[j].f===f)return N[i].lessons[j];return null;}
  /* lists of lessons and topics become stations on one road, with a note beside every station */
  function cards(){
    qa('main ul.lessons,main ol.topic-list').forEach(function(u){
      if(u.classList.contains('fx-road'))return;
      var items=[].filter.call(u.children,function(l){return l.querySelector('a.lrow');}),topic=u.classList.contains('topic-list');if(!items.length)return;
      u.classList.add('fx-road');
      items.forEach(function(li,i){
        var a=li.querySelector('a.lrow'),t=txt(a.querySelector('h3')),ar=txt(a.querySelector('.ar')),sd=hash(a.getAttribute('data-lesson')||t);
        li.classList.add('fx-li');li.style.setProperty('--lv','var('+LVS[i%3]+')');
        var b=D.createElement('span');b.className='fx-art';b.setAttribute('aria-hidden','true');
        b.innerHTML=art(sd,i,440,190)+'<span class="fx-tile">'+icon(subj(t+(topic?'':' '+ar)))+'</span><span class="fx-no">'+('0'+(i+1)).slice(-2)+'</span>';a.insertBefore(b,a.firstChild);
        var g=D.createElement('span');g.className='fx-go';g.setAttribute('aria-hidden','true');g.innerHTML=(topic?'افتح الموضوع':'افتح الدرس')+icon('arrow-left');a.appendChild(g);
        var n=D.createElement('div');n.className='fx-note';li.appendChild(n);
      });
      var fill=function(){items.forEach(function(li,i){
        var a=li.querySelector('a.lrow'),t=txt(a.querySelector('h3')),ar=txt(a.querySelector('.ar')),nx=items[i+1],h='',w='',ic='lightbulb',tt='لماذا تتعلّمه؟';
        if(topic){tt='ماذا ستجد هنا؟';ic='map';if(/اختبر نفسك|knowledge check|quiz/i.test(t)){tt='لماذا هذه المحطة؟';ic='target';w='تتأكد أنك فهمت ما سبق قبل أن تكمل الطريق.';}else if(/المراجع|references/i.test(t)){tt='لماذا هذه المحطة؟';ic='library';w='مصادر ترجع إليها إذا أردت أن تتعمّق أكثر.';}else if(ar)w=ar;else w='فكرة واحدة تشرحها هذه المحطة من البداية حتى التطبيق.';}
        else{var f=a.getAttribute('data-lesson')||'';w=WHY&&WHY[f];if(!w){var L=navLesson(f),tp=L&&(L.topics||L.tp||[]);w=tp&&tp.length?'ستتعلم فيه: '+tp.slice(0,3).map(function(x){return x[1]||x.t||'';}).filter(Boolean).join('، ')+'.':ar||t;}}
        h='<div class="nt"><b>'+icon(ic)+tt+'</b><p dir="auto">'+esc(w)+'</p></div>';
        h+='<div class="nx"><b>'+icon(nx?'footprints':'target')+(nx?'بعده تنتقل إلى':'نهاية الطريق')+'</b><p dir="auto">'+(nx?esc(txt(nx.querySelector('h3'))):topic?'أنهيت محطات هذا الدرس.':'أنهيت دروس هذا المجال.')+'</p></div>';
        li.querySelector('.fx-note').innerHTML=h;
      });pave(u);};
      if(topic)fill();else why(fill);
      if(W.ResizeObserver){var ro=new ResizeObserver(function(){pave(u);});ro.observe(u);}
    });
  }
  function pave(u){
    var li=[].filter.call(u.children,function(l){return l.classList.contains('fx-li')&&l.offsetHeight;}),w=u.offsetWidth,h=u.offsetHeight;
    var key=w+'x'+h+':'+li.length+':'+(li[0]?li[0].offsetTop:0);if(u.__k===key||!li.length)return;u.__k=key;
    li.forEach(function(l,i){l.classList.toggle('flip',i%2===1);});
    var d='',st='';
    li.forEach(function(l,i){
      var a=l.querySelector('.lrow'),x=l.offsetLeft+a.offsetLeft+a.offsetWidth/2,y=l.offsetTop+a.offsetTop,ah=a.offsetHeight,n=li[i+1];
      if(!i)d='M'+f1(x)+' '+f1(y+30);
      if(!n)return;
      var b=n.querySelector('.lrow'),nx=n.offsetLeft+b.offsetLeft+b.offsetWidth/2,ny=n.offsetTop+b.offsetTop+30;
      if(Math.abs(nx-x)<20){d+='V'+f1(ny);return;}
      var nt=l.querySelector('.fx-note'),yr=Math.min(y+ah-34,Math.max(y+ah*.7,nt.offsetTop+l.offsetTop+nt.offsetHeight+34)),s=nx>x?1:-1,r=Math.min(74,Math.abs(nx-x)/2,Math.max(30,ny-yr));
      d+='V'+f1(yr-r)+'Q'+f1(x)+' '+f1(yr)+' '+f1(x+s*r)+' '+f1(yr)+'H'+f1(nx-s*r)+'Q'+f1(nx)+' '+f1(yr)+' '+f1(nx)+' '+f1(yr+r)+'V'+f1(ny);
      var nxm=Math.max(Math.min(x,nx)+r+12,Math.min(Math.max(x,nx)-r-12,l.offsetLeft+nt.offsetLeft+nt.offsetWidth/2));st+='<path class="pin" d="M'+f1(nxm)+' '+f1(l.offsetTop+nt.offsetTop+nt.offsetHeight-4)+'V'+f1(yr)+'"/><circle class="sta" cx="'+f1(nxm)+'" cy="'+f1(yr)+'" r="7"/>';
    });
    var g=u.querySelector('.fx-way');if(!g){g=D.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('class','fx-way');g.setAttribute('aria-hidden','true');u.appendChild(g);}
    g.setAttribute('viewBox','0 0 '+w+' '+h);g.setAttribute('width',w);g.setAttribute('height',h);
    g.innerHTML='<path class="r0" d="'+d+'"/><path class="r1" d="'+d+'"/><path class="r2" d="'+d+'"/><path class="r3" pathLength="1" d="'+d+'"/>'+st+'<g class="car"><circle r="17"/><circle r="8"/></g>';
    if(u.__drive)u.__drive();
  }
  function drive(u,g,ST){
    var tr=null;u.__drive=function(){
      if(tr)tr.kill();var s=u.querySelector('.fx-way'),p=s&&s.querySelector('.r3'),c=s&&s.querySelector('.car');if(!p)return;var L=p.getTotalLength(),o={v:0};
      function put(){p.style.strokeDashoffset=1-o.v;var q=p.getPointAtLength(L*o.v);c.setAttribute('transform','translate('+f1(q.x)+' '+f1(q.y)+')');}
      put();var tw=g.to(o,{v:1,ease:'none',onUpdate:put,scrollTrigger:{trigger:u,start:'top 62%',end:'bottom 62%',scrub:.7}});tr=tw.scrollTrigger;
    };u.__drive();
  }
  function heads(){
    qa('main :is(.page-head,.lesson-head)').forEach(function(h){
      if(h.__fx)return;h.__fx=1;h.classList.add('fx-head');
      var t=(h.querySelector('h1')||h).textContent,sub=(h.querySelector('.sub')||{}).textContent||'',sd=hash(D.body.getAttribute('data-page')||t);
      var w=D.createElement('div');w.className='fx-waves';w.setAttribute('aria-hidden','true');w.innerHTML=wave(sd,220);h.insertBefore(w,h.firstChild);
      if(h.classList.contains('lesson-head')){
        var pos=D.querySelector('.topic-bar .tb-pos'),bs=pos?pos.querySelectorAll('b'):[],v=bs.length>1?Math.round(+bs[0].textContent/+bs[1].textContent*100):100;
        var e=D.createElement('div');e.className='fx-emb';e.setAttribute('aria-hidden','true');
        e.innerHTML='<i class="fx-orb o1"></i><i class="fx-orb o2"></i><span class="du-radial-progress" style="--value:'+(bs.length>1?v:100)+'"><span class="fx-tile">'+icon(subj(t+' '+sub))+'</span></span>'+(bs.length>1?'<b>'+bs[0].textContent+' / '+bs[1].textContent+'</b>':'');
        h.appendChild(e);h.classList.add('fx-has-emb');h.classList.toggle('fx-top',bs.length>1);
      }
    });
    qa('main .lx-cta .btn.primary').forEach(function(b){if(b.parentNode.classList.contains('du-aura'))return;var s=D.createElement('span');s.className='du-aura fx-aura';b.parentNode.insertBefore(s,b);s.appendChild(b);});
  }
  var CIC=[[/فخ|خطأ|أخطاء|احذر|تحذير|انتبه|warn/i,'triangle-alert'],[/خطوة بخطوة|شرح الـ/,'footprints'],[/خلاصة|تذكر|قاعدة|summary/i,'list-checks'],[/تمرين|جر[ّ]?ب|try/i,'pen-line'],[/لماذا|why/i,'lightbulb'],[/ai|نموذج|ذكاء/i,'brain-circuit'],[/production|الإنتاج/i,'rocket']];
  function prose(){
    var pr=D.querySelector('main .prose');if(!pr||pr.__fx)return;pr.__fx=1;var S=qa(':scope>.section',pr).filter(function(s){return s.querySelector(':scope>.section-head h2');});
    S.forEach(function(s,i){
      s.classList.add('fx-sec');s.style.setProperty('--lv','var('+LVS[i%3]+')');
      var hd=s.querySelector(':scope>.section-head'),t=txt(hd.querySelector('h2'));if(hd.querySelector('.fx-sart'))return;
      var x=D.createElement('span');x.className='fx-sart fx-n';x.setAttribute('aria-hidden','true');x.innerHTML=art(hash(s.id||'s'+i),i+3,440,170);hd.insertBefore(x,hd.firstChild);
      if(!s.classList.contains('topic-roadmap')){
        var hs=qa(':scope>h3[id],:scope>h4[id]',s),big=hs.filter(function(h){return h.tagName==='H3';});if(big.length>2)hs=big;
        if(hs.length>2){var v=D.createElement('nav');v.className='fx-plan fx-n';v.setAttribute('aria-label','محطات هذا القسم');
          v.innerHTML='<b>'+icon('map')+'طريقك في هذا القسم</b><ol>'+hs.slice(0,9).map(function(h,k){return '<li style="--i:'+k+'"><a dir="auto" href="#'+esc(encodeURIComponent(h.id))+'">'+esc(txt(h).replace(/[:.]$/,''))+'</a></li>';}).join('')+(hs.length>9?'<li class="more"><span>و'+(hs.length-9)+' محطات أخرى</span></li>':'')+'</ol>';hd.insertAdjacentElement('afterend',v);}
      }
      var n=S[i+1];if(n){var o=D.createElement('div');o.className='fx-hop fx-n';o.setAttribute('aria-hidden','true');o.style.setProperty('--lv','var('+LVS[(i+1)%3]+')');
        var fl=i%2,p=fl?'M430 0C430 70 170 60 170 130':'M170 0C170 70 430 60 430 130';
        o.innerHTML='<svg viewBox="0 0 600 130" preserveAspectRatio="none"><path class="r0" d="'+p+'"/><path class="r1" d="'+p+'"/><path class="r2" d="'+p+'"/></svg><span class="fx-tag '+(fl?'l':'r')+'">'+icon('footprints')+'<span><small>المحطة التالية</small><b dir="auto">'+esc(txt(n.querySelector(':scope>.section-head h2')))+'</b></span></span>';s.insertAdjacentElement('afterend',o);}
    });
    qa('.enc-walk',pr).forEach(function(w){w.classList.add('fx-walk');});
    ucards(pr);
    qa('.callout>.ctitle,.callout>strong:first-child,.callout>h4:first-child,.callout>h3:first-child',pr).forEach(function(c){
      if(c.querySelector('.fx-lu'))return;var t=c.textContent,n='lightbulb';for(var i=0;i<CIC.length;i++)if(CIC[i][0].test(t)){n=CIC[i][1];break;}
      c.insertAdjacentHTML('afterbegin',icon(n));c.classList.add('fx-ct');
    });
  }
  /* ================= reading cards: every heading is a card, every idea inside it a smaller card, and a labelled road joins them ================= */
  var UK={prob:'المشكلة',idea:'الفكرة',code:'مثال عملي',trap:'انتبه',try:'جرّب بنفسك',cmp:'مقارنة',sum:'الخلاصة',real:'من الواقع',why:'لماذا؟',how:'الخطوات',quiz:'أسئلة'};
  var UJ={prob:'من هنا تظهر المشكلة',idea:'ومنها نصل إلى الفكرة',code:'ونراها في مثال عملي',trap:'وانتبه بعدها إلى',try:'والآن جرّب بنفسك',cmp:'ثم نقارن',sum:'ونجمع كل ذلك هنا',real:'وهكذا تبدو في الواقع',why:'ويبقى السؤال',how:'وهذه خطواتها',x:'ومنها ننتقل إلى',quiz:'والآن اختبر فهمك'};
  var PICT=/^\s*(?:و|ف)?(?:الصورة|صورة|المخطط|الرسم|الشكل|اللقطة|المصدر|في الصورة|في المخطط|في الرسم|هذا المخطط|هذا الرسم|هذه الصورة|لاحظ|(?:تُ|ت|يُ|ي)(?:ظهر|وض[ّ]?ح|عرض|بي[ّ]?ن|لخ[ّ]?ص) (?:الصورة|المخطط|الرسم|الشكل))/;
  function mk(c,t){var e=D.createElement(t||'div');e.className=c;return e;}
  function ucards(pr,n){
    if(!pr.__r){if((n||0)<40)setTimeout(function(){ucards(pr,(n||0)+1);},50);return;}if(pr.__uc)return;pr.__uc=1;
    qa(':scope>.section.fx-sec',pr).forEach(function(s){
      if(s.classList.contains('topic-roadmap')||s.querySelector(':scope>.topic-list,:scope>.lessons'))return;
      var kids=[].filter.call(s.children,function(e){return !e.matches('.section-head,.fx-plan,.t-foot,script,style');});if(kids.length<2)return;
      var foot=s.querySelector(':scope>.t-foot'),gr=[],cur=null;
      kids.forEach(function(e){if(e.classList.contains('lx-hd')||!cur){cur={h:e.classList.contains('lx-hd')?e:null,k:[]};gr.push(cur);if(cur.h)return;}cur.k.push(e);});
      gr.forEach(function(g,i){
        var k=g.h?(/أسئلة|اختبر نفسك|اختبر فهمك/.test(txt(g.h))?'quiz':(/\bh-(\w+)/.exec(g.h.className)||[0,'x'])[1]):'',u=mk('uc'+(k?' uk-'+k:' uc-in')),b=mk('uc-b');
        if(i){var j=mk('uj fx-n'),nx=g.h?txt(g.h).replace(/[:.]\s*$/,''):'';j.setAttribute('aria-hidden','true');j.innerHTML='<i></i><span>'+(UJ[k]||UJ.x)+(nx?'<em>:</em><b dir="auto">'+esc(nx)+'</b>':'')+'</span><i class="e"></i>';s.insertBefore(j,foot);}
        if(g.h){var hd=mk('uc-h');hd.appendChild(g.h);if(UK[k]){var tg=mk('uc-t fx-n','span');tg.textContent=UK[k];hd.appendChild(tg);}u.appendChild(hd);}
        tiles(g.k,b);if(b.children.length===1)b.classList.add('one');if(b.children.length)u.appendChild(b);s.insertBefore(u,foot);
      });
      s.classList.add('uc-on');
    });
  }
  function tiles(k,b){
    var t=null,last='';
    function open(c,lab){if(lab&&b.children.length){var l=mk('ul-j fx-n');l.setAttribute('aria-hidden','true');l.textContent=lab;b.appendChild(l);}t=mk('ub '+c);b.appendChild(t);}
    k.forEach(function(e,i){
      var n=k[i+1],c=e.classList,ty=c.contains('codebox')?(c.contains('output')?'out':'code'):c.contains('enc-walk')?'walk':c.contains('tablewrap')||e.tagName==='TABLE'?'tab':e.tagName==='FIGURE'?'fig':c.contains('callout')||c.contains('mcq')?'call':e.tagName==='DETAILS'?'quiz':/^H[2-6]$/.test(e.tagName)?'sub':/^(UL|OL|BLOCKQUOTE)$/.test(e.tagName)?'list':'p';
      if(ty==='p'){
        var s=e.textContent.trim(),sm=c.contains('cap')||s.length<70;
        /* the words about a picture, and a short tail, stay with what they describe */
        if(t&&(last==='fig'&&(PICT.test(s)||c.contains('cap'))||last==='sub'||last==='p'&&sm&&!/:$/.test(s))){t.appendChild(e);if(last!=='fig')last='p';return;}
        /* a sentence ending with ":" opens the thing that follows it */
        var lead=/:$/.test(s)&&n&&!/^(P|H\d|DETAILS)$/.test(n.tagName);open('ub-p'+(lead?' lead':''));t.appendChild(e);last=lead?'lead':'p';return;
      }
      if(ty==='out'&&last==='code'||ty==='walk'&&(last==='code'||last==='out')){t.appendChild(e);last=ty;return;}
      if(last==='lead'||last==='sub'&&ty!=='quiz'&&ty!=='sub'){t.className='ub ub-'+ty+' has-lead';t.appendChild(e);last=ty;return;}
      if(ty==='list'&&last==='p'){t.appendChild(e);last='p';return;}
      open('ub-'+ty,last==='p'?{code:'نراه في مثال',tab:'نلخّصه في جدول',fig:'نراه في صورة'}[ty]:'');t.appendChild(e);last=ty;
    });
  }
  function dividers(){
    qa('main .lx-sky[data-sky]').forEach(function(k,i){if(k.querySelector('.fx-sk'))return;var x=D.createElement('span');x.className='fx-sk fx-art2';x.setAttribute('aria-hidden','true');x.innerHTML=art(i*31+5,[4,9,0,6,12,3,10,5,2,11,1,8,7][i%13],440,190);k.insertBefore(x,k.firstChild);
      var c=k.closest('a');if(c&&!c.querySelector('.fx-go')){var g=D.createElement('span');g.className='fx-go';g.setAttribute('aria-hidden','true');g.innerHTML='افتح المجال'+icon('arrow-left');c.appendChild(g);}});
    qa('main .rd-sh').forEach(function(h,i){if(h.__fx)return;h.__fx=1;h.classList.add('fx-stage');var x=D.createElement('span');x.className='fx-sart';x.setAttribute('aria-hidden','true');x.innerHTML=art(i*17+3,i,440,170);h.insertBefore(x,h.firstChild);});
    qa('main .lx-group').forEach(function(g,i){if(g.__fx)return;g.__fx=1;g.classList.add('fx-band');var w=D.createElement('div');w.className='fx-bart';w.setAttribute('aria-hidden','true');w.innerHTML=art(i+31,[4,7,1,5,8][i%5],1200,420);g.insertBefore(w,g.firstChild);});
  }

  /* ================= motion: GSAP + ScrollTrigger ================= */
  var ctx=null,mo=null,mainNow=null;
  function motion(){
    var m=D.querySelector('main');if(!m||m===mainNow||still())return;mainNow=m;
    lib('gsap').then(function(){return lib('ScrollTrigger');}).then(function(){if(mainNow===m)move(m);}).catch(function(){W.ENC_MOVE=false;});
  }
  function below(e){return e.getBoundingClientRect().top>innerHeight*.9;}
  function move(m){
    var g=W.gsap,ST=W.ScrollTrigger;g.registerPlugin(ST);g.ticker.lagSmoothing(0);W.ENC_MOVE=true;g.config({nullTargetWarn:false});ST.config({ignoreMobileResize:true,limitCallbacks:true});
    qa('.fx-road').forEach(function(u){u.__drive=null;});if(ctx)ctx.revert();if(mo)mo.disconnect();
    var topic=!!m.querySelector('.topic-bar'),soft='power3.out';
    ctx=g.context(function(){
      /* heading */
      var h=m.querySelector('.fx-head');
      if(h&&scrollY<200){
        var tl=g.timeline({defaults:{ease:soft,clearProps:'transform,opacity,clipPath'}});
        tl.from(h.querySelectorAll('.kicker,h1,.sub,.lede,.lx-cta,.lx-note,.meta-row li'),{y:22,opacity:.25,duration:.5,stagger:.03},0);
        if(h.querySelector('.fx-emb'))tl.from(h.querySelector('.fx-emb'),{scale:.4,rotation:-40,opacity:0,duration:.8,ease:'back.out(1.5)'},0);
        tl.from(h.querySelectorAll('.fw'),{yPercent:40,opacity:0,duration:.9,stagger:.08},0);
        h.querySelectorAll('.meta-row b').forEach(function(b){var t=b.textContent,n=/^\D*(\d+)\D*$/.exec(t);if(!n||+n[1]<5||b.children.length)return;var o={v:0};g.to(o,{v:+n[1],duration:1.3,ease:'power2.out',onUpdate:function(){b.textContent=t.replace(n[1],Math.round(o.v));},onComplete:function(){b.textContent=t;}});});
      }
      if(h)h.querySelectorAll('.fw').forEach(function(w,i){g.to(w,{xPercent:[-5,6,-9][i],ease:'none',scrollTrigger:{trigger:h,start:'top top',end:'bottom top',scrub:.6}});});
      if(topic)return;
      qa('.fx-road',m).forEach(function(u){drive(u,g,ST);});
      /* cards arrive in small groups */
      var c=qa('.fx-road .lrow,a.dcard,.lx-dom>*,.panel,.lx-rt,.lx-pc,.proj,.lx-look,.lx-stats>*,.rd-goal-b',m).filter(below);
      ST.batch(c,{start:'top 94%',once:true,batchMax:4,interval:.08,onEnter:function(b){g.fromTo(b,{opacity:0,y:70,scale:.92,rotationX:-14,transformPerspective:900},{opacity:1,y:0,scale:1,rotationX:0,duration:.95,stagger:.11,ease:'power3.out',overwrite:true,clearProps:'transform,opacity,transformPerspective'});}});
      /* the two layers of every drawing slide against each other while scrolling */
      qa('.fx-art,.fx-stage>.fx-sart',m).forEach(function(a){
        var l=a.querySelectorAll('.fa');if(!l.length)return;
        var big=a.classList.contains('fx-bart'),t=g.timeline({scrollTrigger:{trigger:a,start:'top bottom',end:'bottom top',scrub:.5}});
        t.fromTo(l[0],{yPercent:big?-8:-7},{yPercent:big?8:7,ease:'none'},0).fromTo(l[1],{yPercent:big?14:12,xPercent:-3},{yPercent:big?-14:-12,xPercent:3,ease:'none'},0);
      });
      qa('.fx-note',m).filter(below).forEach(function(x){g.from(x,{x:x.parentNode.classList.contains('flip')?70:-70,rotation:x.parentNode.classList.contains('flip')?5:-5,opacity:0,duration:1,ease:'back.out(1.4)',clearProps:'all',scrollTrigger:{trigger:x,start:'top 88%',once:true}});});
      qa('.lx-gh,.h-sec',m).filter(below).forEach(function(x){g.from(x,{x:60,opacity:0,duration:.9,ease:soft,clearProps:'all',scrollTrigger:{trigger:x,start:'top 92%',once:true}});});
    },m);
    if(!topic){setTimeout(function(){if(mainNow===m)ST.refresh();},700);return;}
    /* reading pages: sections change height while they render, so watch the elements themselves */
    mo=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;mo.unobserve(e.target);var x=e.target;if(e.boundingClientRect.top<innerHeight*.5||still())return;
      var v={duration:.85,ease:soft,clearProps:'transform,opacity,clipPath'};
      if(x.matches('.section-head')){g.from(x.children,Object.assign({x:50,opacity:0,stagger:.09},v));}
      else if(x.matches('.enc-walk')){g.from(x,Object.assign({y:40,opacity:0},v));g.from(x.querySelectorAll('li'),{x:44,opacity:0,duration:.6,stagger:.07,delay:.12,ease:soft,clearProps:'transform,opacity'});}
      else if(x.matches('.codebox.output'))g.from(x,Object.assign({clipPath:'inset(0 0 100% 0 round 16px)',opacity:0},v));
      else if(x.matches('.codebox'))g.from(x,Object.assign({y:60,scale:.96,rotationX:-9,transformPerspective:1000,opacity:0},v));
      else if(x.matches('.fx-plan'))g.from(x.querySelectorAll('li'),{scale:.6,opacity:0,duration:.5,stagger:.06,ease:'back.out(1.7)',clearProps:'transform,opacity'});
      else if(x.matches('.figure'))g.from(x,Object.assign({scale:.88,opacity:0},v,{ease:'back.out(1.3)'}));
      else g.from(x,Object.assign({y:46,opacity:0},v));
    });},{rootMargin:'0px 0px -6% 0px'});
    qa('.section-head,.fx-plan,.fx-hop,.codebox,.enc-walk,.figure,.callout,.tablewrap,.mcq,.topic-pager,.card',m).forEach(function(x){mo.observe(x);});
  }

  /* ================= backgrounds ================= */
  var BGS=[['auto','حسب الثيم'],['moon','قمر وغيوم'],['birds','طيور'],['fog','ضباب ملوّن'],['off','بدون']];
  function pick(){var c=get('enc-bg');return BGS.some(function(b){return b[0]===c;})?c:'auto';}
  W.ENC_BGS=function(){var c=pick();return '<div class="lx-scs lx-bgs" role="group" aria-label="الخلفية المتحركة">'+BGS.map(function(b){return '<button type="button" class="lx-sc" data-set="enc-bg" data-v="'+b[0]+'" aria-pressed="'+(b[0]===c)+'">'+b[1]+'</button>';}).join('')+'</div>';};
  function want(){var c=pick();if(c==='auto')return H.getAttribute('data-theme')==='noir'?'moon':'';return c;}
  var wasCalm=false,bg=null,bgKey='',raf=0,lastT=0,box=null,turn=0;
  function css(n){return getComputedStyle(H).getPropertyValue(n).trim();}
  var probe=null;
  function hex(v){if(!probe){probe=D.createElement('i');probe.style.display='none';D.body.appendChild(probe);}probe.style.color='';probe.style.color=v;var c=cv(1,1).getContext('2d',{willReadFrequently:true});c.fillStyle=getComputedStyle(probe).color;c.fillRect(0,0,1,1);var d=c.getImageData(0,0,1,1).data;return d[0]<<16|d[1]<<8|d[2];}
  function mix(a,b,k){var o=0;[16,8,0].forEach(function(s){o|=Math.round((a>>s&255)*(1-k)+(b>>s&255)*k)<<s;});return o;}
  function drop(){W.ENC_CLOCK.off(tick);raf=0;if(bg&&bg.end)try{bg.end();}catch(e){}bg=null;if(box){box.remove();box=null;}}
  function backdrop(){
    var w=want(),ov=w?'':OV[H.getAttribute('data-theme')]||'',rest=calm()&&(!!ov||w==='birds'),key=rest+'|'+w+'|'+H.getAttribute('data-theme')+'|'+H.getAttribute('data-palette');
    if(w)H.setAttribute('data-bg',w);else H.removeAttribute('data-bg');
    if(key===bgKey){wake();return;}bgKey=key;var my=++turn;drop();wasCalm=calm();if(rest||w==='off'||!w&&!ov)return;/* stopped rain, leaves and birds leave the page: a frozen drop looks like a mistake */
    box=D.createElement('div');box.className='fx-bg '+(w?'bg-'+w:'fx-ov ov-'+ov);box.setAttribute('aria-hidden','true');box.innerHTML='<div class="fx-cv"></div><div class="fx-veil"></div>';var na=D.querySelector('.nature');D.body.insertBefore(box,na?na.nextSibling:D.body.firstChild);
    var host=box.firstChild,C={bg:hex('var(--bg)'),a:hex('var(--l1)'),b:hex('var(--l2)'),c:hex('var(--l3)')};
    var go=ov?free(function(){}).then(function(){return lib('three');}).then(function(){return free(function(){return my===turn?scenery(host,ov,C):null;});}):w==='moon'?free(function(){}).then(function(){return lib('three');}).then(function(){return maps(my);}).then(function(M){if(!M||my!==turn)return null;return free(function(){return moon(host,C,M);});}):lib('three').then(function(){return lib('vanta.'+w);}).then(function(){return vanta(host,w,C);});
    go.then(function(b){if(!b||my!==turn){if(b&&b.end)b.end();return;}bg=b;if(b.frame)return free(function(){if(bg!==b)return;b.frame(16);if(box)box.classList.add('on');wake();});if(box)box.classList.add('on');}).catch(function(e){if(my===turn&&box)box.classList.add('on','flat');if(W.console)console.warn('background:',e&&e.message);});
  }
  function fps(){return H.classList.contains('perf-2')||H.classList.contains('perf-3')?15:H.classList.contains('perf-1')||lite()?20:30;}
  function wake(){if(bg&&bg.set)bg.set(!calm()&&!D.hidden);if(!raf&&bg&&bg.frame&&!D.hidden&&!calm()&&fps()){lastT=performance.now();raf=1;W.ENC_CLOCK.on(tick);}}
  function tick(t){var f=fps();if(!bg||!bg.frame||D.hidden||calm()||!f){W.ENC_CLOCK.off(tick);raf=0;return;}var d=t-lastT;if(d>=1000/f-2){lastT=t;bg.frame(Math.min(d,80));}}
  D.addEventListener('visibilitychange',wake);

  function vanta(el,n,C){
    var o={el:el,THREE:W.THREE,mouseControls:true,touchControls:false,gyroControls:false,minHeight:200,minWidth:200,scale:1.5,scaleMobile:2,backgroundColor:C.bg,backgroundAlpha:1};
    var X={fog:{highlightColor:mix(C.bg,C.a,.5),midtoneColor:mix(C.bg,C.b,.32),lowlightColor:mix(C.bg,C.c,.42),baseColor:C.bg,blurFactor:.6,speed:.8,zoom:.8},
      birds:{color1:C.a,color2:C.c,colorMode:'lerp',birdSize:1.1,quantity:3,separation:60,wingSpan:26,speedLimit:4,backgroundAlpha:1}}[n];
    var v=W.VANTA[n.toUpperCase()](Object.assign(o,X)),loop=v.animationLoop;cancelAnimationFrame(v.req);v.animationLoop=function(){};
    if(!v.renderer)throw new Error('no webgl');
    return {frame:function(){loop();cancelAnimationFrame(v.req);},end:function(){v.destroy();if(v.renderer&&v.renderer.forceContextLoss)v.renderer.forceContextLoss();}};
  }

  /* run f when the page has a free moment, so that opening and scrolling never wait for scenery */
  function free(f){return new Promise(function(ok,no){(turn<2&&W.requestIdleCallback||function(g){setTimeout(g,16);})(function(){try{ok(f());}catch(e){no(e);}},{timeout:350});/* a theme chosen by the reader does not wait */});}
  /* the pictures are drawn on another thread where the browser can do that; if not, here, one at a time */
  function maps(my){return new Promise(function(ok,no){
      if(!W.Worker||!W.OffscreenCanvas||!W.createImageBitmap)return no();
      var u=URL.createObjectURL(new Blob([rng,noise,moonMap,cloudMap].map(String).concat(['function cv(w,h){return new OffscreenCanvas(w,h);}var o={imageOrientation:"flipY",premultiplyAlpha:"none"};Promise.all([moonMap(),cloudMap(11),cloudMap(23),cloudMap(37)].map(function(c){return createImageBitmap(c,o);})).then(function(b){postMessage(b,b);},function(){postMessage(0);});']),{type:'text/javascript'})),w=new Worker(u),to=setTimeout(function(){end();no();},6000);
      function end(){clearTimeout(to);w.terminate();URL.revokeObjectURL(u);}
      w.onmessage=function(e){end();if(e.data)ok({m:e.data[0],c:e.data.slice(1)});else no();};w.onerror=function(e){if(e.preventDefault)e.preventDefault();end();no();};
    }).catch(function(){return maps2(my);}).then(function(M){return my===turn?M:null;});}
  function maps2(my){var M={c:[]},p=free(function(){M.m=moonMap();});[11,23,37].forEach(function(s){p=p.then(function(){return my!==turn?0:free(function(){M.c.push(cloudMap(s));});});});return p.then(function(){return my===turn?M:null;});}

  /* ---- the black night: a real moon, white clouds and stars ---- */
  function cv(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c;}
  function noise(w,h,cell,R){var a=cv(Math.max(2,Math.round(w/cell)),Math.max(2,Math.round(h/cell))),x=a.getContext('2d'),d=x.createImageData(a.width,a.height);for(var i=0;i<d.data.length;i+=4){var v=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}x.putImageData(d,0,0);return a;}
  function moonMap(){
    var w=1024,h=512,c=cv(w,h),x=c.getContext('2d'),R=rng(20),i,k;x.fillStyle='#b9b7b2';x.fillRect(0,0,w,h);
    function each(f,px,r){f(px);if(px<r)f(px+w);if(px>w-r)f(px-w);}
    for(i=0;i<34;i++){var mx=R()*w,my=h*(.2+R()*.55),mr=26+R()*70;each(function(p){var g=x.createRadialGradient(p,my,0,p,my,mr);g.addColorStop(0,'rgba(72,74,80,.42)');g.addColorStop(.6,'rgba(82,84,90,.26)');g.addColorStop(1,'rgba(90,92,98,0)');x.fillStyle=g;x.beginPath();x.ellipse(p,my,mr,mr*(.6+R()*.3),R()*3,0,7);x.fill();},mx,mr);}
    x.globalCompositeOperation='overlay';[90,40,18,8,4].forEach(function(n,q){x.globalAlpha=[.35,.34,.3,.28,.24][q];x.imageSmoothingEnabled=true;x.drawImage(noise(w,h,n,R),0,0,w,h);});x.globalCompositeOperation='source-over';x.globalAlpha=1;
    for(i=0;i<620;i++){var cx=R()*w,cy=h*(.04+R()*.92),r=1.2+Math.pow(R(),5)*24,sx=1/Math.max(.35,Math.sin(cy/h*Math.PI));each(function(p){x.save();x.translate(p,cy);x.scale(sx,1);var g=x.createRadialGradient(-r*.2,-r*.2,0,0,0,r);g.addColorStop(0,'rgba(58,60,66,.5)');g.addColorStop(.7,'rgba(92,94,98,.32)');g.addColorStop(.86,'rgba(238,236,230,.6)');g.addColorStop(1,'rgba(238,236,230,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.restore();},cx,r*sx);}
    for(k=0;k<5;k++){var rx=R()*w,ry=h*(.25+R()*.5);x.strokeStyle='rgba(250,248,242,.16)';for(i=0;i<26;i++){var an=R()*6.28,ln=20+R()*80;x.lineWidth=.6+R()*1.6;x.beginPath();x.moveTo(rx+Math.cos(an)*6,ry+Math.sin(an)*6);x.lineTo(rx+Math.cos(an)*ln,ry+Math.sin(an)*ln);x.stroke();}x.fillStyle='rgba(255,253,247,.85)';x.beginPath();x.arc(rx,ry,4,0,7);x.fill();}
    return c;
  }
  function cloudMap(seed){
    var w=512,h=256,c=cv(w,h),x=c.getContext('2d'),R=rng(seed),n=cv(w,h),y=n.getContext('2d',{willReadFrequently:true});
    y.fillStyle='#000';y.fillRect(0,0,w,h);y.globalCompositeOperation='lighter';[110,56,28,14,7].forEach(function(s,q){y.globalAlpha=[.62,.36,.2,.11,.06][q];y.drawImage(noise(w,h,s,R),0,0,w,h);});
    var d=y.getImageData(0,0,w,h).data,o=x.createImageData(w,h),z=o.data;
    for(var j=0;j<h;j++)for(var i=0;i<w;i++){var k=(j*w+i)*4,u=(i/w-.5)*2,v=(j/h-.5)*2,fall=Math.max(0,1-Math.pow(u*u+v*v*1.5,.9)),a=(d[k]/255-.42)*2.1*fall;a=Math.max(0,Math.min(1,a));z[k]=z[k+1]=z[k+2]=226+a*29;z[k+3]=a*a*(3-2*a)*255;}
    x.putImageData(o,0,0);return c;
  }
  function moon(el,C,M){
    var T=W.THREE,r=new T.WebGLRenderer({antialias:!lite(),alpha:false,powerPreference:'low-power'}),sc=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,100),R=rng(7),t=0,own=[];
    r.debug.checkShaderErrors=false;el.appendChild(r.domElement);r.setClearColor(0x000000,1);cam.position.z=12;
    function keep(o){own.push(o);return o;}
    function tex(c){var q=keep(new T.CanvasTexture(c));q.anisotropy=4;if(W.ImageBitmap&&c instanceof W.ImageBitmap)q.flipY=false;/* already turned over */return q;}
    /* stars */
    var N=lite()?500:1500,pos=new Float32Array(N*3),siz=new Float32Array(N),ph=new Float32Array(N),col=new Float32Array(N*3),tint=[new T.Color(0xffffff),new T.Color(0xffffff),new T.Color(0xffffff),new T.Color(C.a),new T.Color(C.c)];
    for(var i=0;i<N;i++){pos[i*3]=(R()-.5)*52;pos[i*3+1]=(R()-.5)*44;pos[i*3+2]=-6-R()*22;var b=Math.pow(R(),7);siz[i]=1+b*5;ph[i]=R()*6.28;var q=tint[Math.floor(R()*5)],w=.55+R()*.45;col[i*3]=q.r*w;col[i*3+1]=q.g*w;col[i*3+2]=q.b*w;}
    var sg=keep(new T.BufferGeometry());sg.setAttribute('position',new T.BufferAttribute(pos,3));sg.setAttribute('aS',new T.BufferAttribute(siz,1));sg.setAttribute('aP',new T.BufferAttribute(ph,1));sg.setAttribute('aC',new T.BufferAttribute(col,3));
    var sm=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},d:{value:1}},vertexShader:'attribute float aS,aP;attribute vec3 aC;uniform float t,d;varying vec3 c;varying float k;void main(){float w=.62+.38*sin(t*(.5+fract(aP*7.)*1.3)+aP);c=aC*w;k=aS;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=(1.4+aS)*d*(26./-p.z);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 c;varying float k;void main(){vec2 u=gl_PointCoord-.5;float r=length(u);float a=smoothstep(.5,.0,r);a*=a;if(k>3.){a+=.5*max(0.,1.-abs(u.x)*2.)*smoothstep(.05,0.,abs(u.y));a+=.5*max(0.,1.-abs(u.y)*2.)*smoothstep(.05,0.,abs(u.x));}gl_FragColor=vec4(c,a);}'}));
    var stars=new T.Points(sg,sm);sc.add(stars);
    /* moon */
    var mt=tex(M.m),mm=keep(new T.MeshStandardMaterial({map:mt,bumpMap:mt,bumpScale:.045,roughness:1,metalness:0})),mb=new T.Mesh(keep(new T.SphereGeometry(1,64,48)),mm),G=new T.Group();G.add(mb);sc.add(G);
    var sun=new T.DirectionalLight(0xfff6e6,2.7);sc.add(sun);sun.target=G;sc.add(new T.AmbientLight(0x8fa3c8,.035));
    var gc=cv(256,256),gx=gc.getContext('2d'),gg=gx.createRadialGradient(128,128,30,128,128,128);gg.addColorStop(0,'rgba(255,255,255,.55)');gg.addColorStop(.35,'rgba(255,255,255,.16)');gg.addColorStop(1,'rgba(255,255,255,0)');gx.fillStyle=gg;gx.fillRect(0,0,256,256);
    var gm=keep(new T.SpriteMaterial({map:tex(gc),color:new T.Color(mix(0xdfe8ff,C.a,.35)),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.5})),glow=new T.Sprite(gm);glow.scale.set(6.6,6.6,1);glow.position.z=-1.4;G.add(glow);
    /* white clouds */
    var CL=[];M.c.map(tex).forEach(function(tx,k){for(var j=0;j<(lite()?1:3);j++){var m=keep(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,opacity:.13+R()*.17})),s=new T.Sprite(m),w=7+R()*7;s.scale.set(w,w*(.3+R()*.16),1);s.position.set((R()-.5)*24,-3.6+R()*7.6,j===0?1.6:-2.5-R()*2);m.rotation=(R()-.5)*.12;s.userData={v:.16+R()*.2,y:s.position.y,o:m.opacity,p:R()*6};sc.add(s);CL.push(s);}});
    /* a shooting star */
    var mgeo=keep(new T.BufferGeometry());mgeo.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,2.6,1.15,0]),3));mgeo.setAttribute('color',new T.BufferAttribute(new Float32Array([1,1,1,0,0,0]),3));
    var mmat=keep(new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})),met=new T.Line(mgeo,mmat);sc.add(met);var next=3,mlife=0;
    var VW=0,VH=0,sy=scrollY,px=0,py=0,mx=0,my=0,big=1;
    function size(){VW=innerWidth;VH=innerHeight;var d=Math.min(W.devicePixelRatio||1,lite()?1:1.25);r.setPixelRatio(d);r.setSize(VW,VH);sm.uniforms.d.value=d*VH/900;cam.aspect=VW/VH;cam.updateProjectionMatrix();}
    function ptr(e){mx=e.clientX/VW-.5;my=e.clientY/VH-.5;}
    var rt=0;function onR(){clearTimeout(rt);rt=setTimeout(function(){size();one(0);},120);}
    var st=0;function onS(){if(raf||st)return;st=requestAnimationFrame(function(){st=0;one(0);});}
    addEventListener('resize',onR,{passive:true});addEventListener('pointermove',ptr,{passive:true});addEventListener('scroll',onS,{passive:true});size();
    function one(ms){if(r.getContext().isContextLost())return;
      var s=ms/1000;t+=s;sy+=(W.ENC_Y()-sy)*(ms?Math.min(1,s*5):1);px+=(mx-px)*Math.min(1,s*2.5);py+=(my-py)*Math.min(1,s*2.5);
      var max=Math.max(1,W.ENC_MAXY()),p=Math.min(1,sy/max),hh=Math.tan(cam.fov*Math.PI/360)*12,ww=hh*cam.aspect,nar=VW<900;
      big=nar?1.15:1.7;G.scale.setScalar(big);
      G.position.set(-ww+(nar?1.7:2.3)+px*.35+Math.sin(t*.16)*.16,hh-(nar?2.6:2.75)-p*1.6-py*.3+Math.sin(t*.23)*.2,0);
      /* the lit part grows from a crescent to a full moon as you go down the page */
      var a=1.9-p*1.7;sun.intensity=1.65+.85*Math.max(0,Math.min(1,a-.9));sun.position.set(G.position.x+Math.sin(a)*8,G.position.y+2.2,Math.cos(a)*8);
      mb.rotation.y=t*.045+p*.9;mb.rotation.x=.12;gm.opacity=.28+p*.34;
      stars.rotation.z=t*.006;stars.position.set(-px*.8,sy*.0011%6+py*.6,0);sm.uniforms.t.value=t;
      CL.forEach(function(c){var u=c.userData;c.position.x+=u.v*s;if(c.position.x>ww+8)c.position.x=-ww-8;c.position.y=u.y+Math.sin(t*.1+u.p)*.18+sy*.0006*(c.position.z>0?1.5:.6)%3;c.material.opacity=u.o*(.85+.15*Math.sin(t*.2+u.p));});
      if(ms){next-=s;if(next<0&&mlife<=0){mlife=1;next=5+R()*6;met.position.set((R()-.2)*ww,hh*(.35+R()*.5),-3);}if(mlife>0){mlife-=s*1.15;met.position.x-=s*13;met.position.y-=s*5.75;mmat.opacity=Math.max(0,Math.sin(Math.max(0,mlife)*Math.PI));}}
      r.render(sc,cam);
    }
    return {frame:one,end:function(){removeEventListener('resize',onR);removeEventListener('pointermove',ptr);removeEventListener('scroll',onS);own.forEach(function(o){o.dispose();});r.dispose();r.forceContextLoss();r.domElement.remove();}};
  }

  /* ---- more life for the themes' own backgrounds: rain, autumn, library, aurora, andalus ---- */
  var OV={dark:'rain',light:'autumn',cocoa:'pages',normal:'aurora',andalus:'geo'};
  function leafCanvas(k){
    var c=cv(160,160),x=c.getContext('2d'),R=rng(k*77+3),i,G=[['#E2A24A','#B5591F'],['#D9783A','#9C3B1E'],['#C9B04C','#8E7A24'],['#B7C06A','#7B8A3A']][k%4],g=x.createLinearGradient(0,10,0,150);g.addColorStop(0,G[0]);g.addColorStop(1,G[1]);
    x.translate(80,84);x.fillStyle=g;x.strokeStyle='rgba(90,44,12,.5)';x.lineJoin='round';x.lineCap='round';x.beginPath();
    if(k===0){/* maple */[[0,-74],[12,-46],[32,-56],[27,-32],[62,-38],[50,-18],[70,-6],[38,12],[44,30],[14,24],[4,34],[-4,34],[-14,24],[-44,30],[-38,12],[-70,-6],[-50,-18],[-62,-38],[-27,-32],[-32,-56],[-12,-46]].forEach(function(p,j){x[j?'lineTo':'moveTo'](p[0],p[1]);});x.closePath();}
    else if(k===1){/* oak */x.moveTo(0,-72);for(i=0;i<5;i++){var y=-62+i*24;x.bezierCurveTo(16+i*7,y-8,44-Math.abs(i-2)*7,y+2,20,y+16);}x.lineTo(0,58);for(i=4;i>=0;i--){var z=-62+i*24;x.bezierCurveTo(-20,z+16,-44+Math.abs(i-2)*7,z+2,-14-i*4,z-6);}x.closePath();}
    else if(k===2){/* ginkgo */x.moveTo(0,46);x.bezierCurveTo(-20,10,-60,4,-70,-20);x.bezierCurveTo(-60,-58,-24,-62,-5,-50);x.lineTo(0,-20);x.lineTo(5,-50);x.bezierCurveTo(24,-62,60,-58,70,-20);x.bezierCurveTo(60,4,20,10,0,46);}
    else{x.moveTo(0,-74);x.bezierCurveTo(44,-44,42,30,0,56);x.bezierCurveTo(-42,30,-44,-44,0,-74);}
    x.fill();x.lineWidth=1.6;x.stroke();x.lineWidth=2;x.beginPath();x.moveTo(0,-60);x.lineTo(0,74);for(i=0;i<4;i++){var v=-34+i*20;x.moveTo(0,v+14);x.lineTo(30-i*3,v-6);x.moveTo(0,v+14);x.lineTo(-30+i*3,v-6);}x.stroke();return c;
  }
  function pageCanvas(k){
    var c=cv(150,200),x=c.getContext('2d'),R=rng(k+9),i;x.fillStyle='#EBD9B4';x.fillRect(0,0,150,200);var g=x.createLinearGradient(0,0,150,0);g.addColorStop(0,'rgba(90,50,16,.42)');g.addColorStop(.16,'rgba(90,50,16,0)');g.addColorStop(1,'rgba(90,50,16,.16)');x.fillStyle=g;x.fillRect(0,0,150,200);
    x.strokeStyle='rgba(92,58,26,.62)';x.lineWidth=2.4;x.beginPath();for(i=0;i<(k%2?6:13);i++){x.moveTo(20,26+i*13);x.lineTo(70+R()*62,26+i*13);}x.stroke();
    if(k%2){x.lineWidth=2;x.beginPath();x.arc(75,146,30,0,7);x.moveTo(45,146);x.lineTo(105,146);x.moveTo(75,116);x.lineTo(75,176);x.moveTo(54,125);x.lineTo(96,167);x.moveTo(96,125);x.lineTo(54,167);x.stroke();}return c;
  }
  function scenery(el,kind,C){
    var T=W.THREE,r=new T.WebGLRenderer({antialias:!lite(),alpha:true,premultipliedAlpha:true,powerPreference:'low-power'}),sc=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,100),R=rng(kind.length*41),t=0,own=[],step=[],hh=0,ww=0,L=lite()?.45:1,mx=0,my=0,V=new T.Object3D();
    if(!r.getContext())throw new Error('no webgl');r.debug.checkShaderErrors=false;el.appendChild(r.domElement);r.setClearColor(0,0);cam.position.z=12;hh=Math.tan(Math.PI/8)*12;
    function keep(o){own.push(o);return o;}
    function col(h){return {value:new T.Color(h)};}
    function shader(geo,cls,o){var m=keep(new T.ShaderMaterial(Object.assign({transparent:true,depthWrite:false},o)));m.uniforms.t={value:0};step.push(function(){m.uniforms.t.value=t;});var x=new T[cls](keep(geo),m);x.frustumCulled=false;sc.add(x);return x;}
    function geom(n,f){var p=new Float32Array(n*3),s=new Float32Array(n*3);for(var i=0;i<n;i++)f(i,p,s);var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('s',new T.BufferAttribute(s,3));return g;}
    /* soft glowing dots that rise or sink and twinkle */
    function motes(n,a,b,size,vy,add){n=Math.round(n*L);return shader(geom(n,function(i,p,s){p[i*3]=(R()-.5)*30;p[i*3+1]=R()*16;p[i*3+2]=-7+R()*9;s[i*3]=R();s[i*3+1]=R();s[i*3+2]=R();}),'Points',{blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{a:col(a),b:col(b)},vertexShader:'attribute vec3 s;uniform float t;varying float k;varying float q;void main(){vec3 p=position;p.y=mod(p.y+t*'+vy.toFixed(3)+'*(.5+s.x),16.)-8.;p.x+=sin(t*.35*(.4+s.y)+s.z*6.28)*.9;k=.25+.75*pow(.5+.5*sin(t*(.5+s.y*1.4)+s.x*6.28),2.);q=s.z;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize='+size.toFixed(1)+'*(.5+s.y)*(14./-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform vec3 a,b;varying float k;varying float q;void main(){float d=length(gl_PointCoord-.5)*2.;float g=pow(max(0.,1.-d),2.2)+smoothstep(.24,.1,d)*.8;gl_FragColor=vec4(mix(a,b,step(.6,q)),g*k);}'});}
    /* flat things tumbling through the air */
    function tumble(tex,n,size,o){
      n=Math.max(2,Math.round(n*L));var g=keep(new T.PlaneGeometry(o.w||1,o.h||1,4,4)),p=g.attributes.position;for(var i=0;i<p.count;i++)p.setZ(i,p.getX(i)*p.getX(i)*.7-p.getY(i)*p.getY(i)*.25);
      var tx=keep(new T.CanvasTexture(tex)),m=keep(new T.MeshBasicMaterial({map:tx,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:o.op||1})),me=new T.InstancedMesh(g,m,n),d=[],c=new T.Color();me.frustumCulled=false;own.push(me);
      for(i=0;i<n;i++){d.push({x:(R()-.5)*26,y:(R()-.5)*13,z:-6+R()*8,s:size*(.55+R()*.75),v:(o.v||.6)*(.6+R()*.8),a:R()*6.28,b:R()*6.28,wa:(R()-.5)*1.3,wb:.3+R()*.8,sw:.4+R()*1.1,vx:0});c.setScalar(.82+R()*.18);me.setColorAt(i,c);}
      sc.add(me);step.push(function(dt){var gust=Math.sin(t*.23)*.5+Math.sin(t*.61)*.25;d.forEach(function(q,i){
        var dx=q.x-mx*ww,dy=q.y+my*hh,near=dx*dx+dy*dy;if(near<5)q.vx+=(dx>0?1:-1)*(5-near)*dt*.8;q.vx*=.97;q.x+=(gust*.7*(o.g===undefined?1:o.g)+q.vx+Math.sin(t*q.sw+q.b)*.55)*dt;q.y-=q.v*dt*(1+.35*Math.cos(t*q.sw+q.b));q.a+=q.wa*dt;q.b+=q.wb*dt*.7;
        var H2=8.5,W2=ww+5;if(q.y<-H2)q.y=H2;if(q.y>H2)q.y=-H2;if(q.x>W2)q.x=-W2;if(q.x<-W2)q.x=W2;
        V.position.set(q.x,q.y,q.z);V.rotation.set(Math.sin(q.b)*.9,q.b*(o.spin||1),q.a+Math.sin(t*q.sw+q.b)*.5);V.scale.setScalar(q.s);V.updateMatrix();me.setMatrixAt(i,V.matrix);});me.instanceMatrix.needsUpdate=true;});
    }
    if(kind==='rain'){
      var n=Math.round(440*L),P=new Float32Array(n*6),S=new Float32Array(n*6);for(var i=0;i<n;i++){var a=(R()-.5)*34,b=R()*18,z=-9+R()*12,sp=R(),ln=R();for(var e=0;e<2;e++){var j=i*6+e*3;P[j]=a;P[j+1]=b;P[j+2]=z;S[j]=e;S[j+1]=sp;S[j+2]=ln;}}
      var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('s',new T.BufferAttribute(S,3));
      var U={a:col(mix(C.c,0xffffff,.45)),w:{value:0}},rain=shader(g,'LineSegments',{uniforms:U,vertexShader:'attribute vec3 s;uniform float t,w;varying float k;void main(){vec3 p=position;float y=mod(p.y-t*(9.+s.y*7.),18.)-9.;float l=(.35+s.z*.6)*s.x;p.y=y+l;p.x+=(y+l)*-(.1+w);k=(1.-s.x)*(.3+.6*smoothstep(-9.,3.,position.z));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform vec3 a;varying float k;void main(){gl_FragColor=vec4(a,k);}'});
      step.push(function(){U.w.value=Math.sin(t*.2)*.08+mx*.1;});
      /* rings where the drops land */
      shader(geom(Math.round(50*L),function(i,p,s){p[i*3]=R();p[i*3+1]=R();s[i*3]=R();s[i*3+1]=.35+R()*.5;s[i*3+2]=R();}),'Points',{uniforms:{a:col(mix(C.c,0xffffff,.3))},vertexShader:'attribute vec3 s;uniform float t;varying float k;float h(float n){return fract(sin(n*91.7)*4375.5);}void main(){float c=t*s.y+s.x*7.,f=fract(c),i=floor(c);float d=h(i+s.z*31.);k=f;vec3 p=vec3((h(i*1.7+s.x*53.)-.5)*30.,-5.4+d*3.4,-d*7.);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=(12.+130.*f)*(12./-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform vec3 a;varying float k;void main(){vec2 u=(gl_PointCoord-.5)*2.;u.y*=3.2;float r=length(u);if(r>1.)discard;float g=smoothstep(.12,.0,abs(r-.86))+.5*smoothstep(.1,.0,abs(r-.5));gl_FragColor=vec4(a,g*(1.-k)*.6);}'});
      /* a far, soft lightning: one slow glow, never a strobe */
      var bg2=keep(new T.BufferGeometry()),bm=keep(new T.LineBasicMaterial({color:0xdfeaff,transparent:true,opacity:0,depthWrite:false})),bolt=new T.LineSegments(bg2,bm),gl=cv(128,128),gx=gl.getContext('2d'),gg=gx.createRadialGradient(64,64,0,64,64,64);gg.addColorStop(0,'rgba(200,220,255,.9)');gg.addColorStop(1,'rgba(200,220,255,0)');gx.fillStyle=gg;gx.fillRect(0,0,128,128);
      var gs=keep(new T.SpriteMaterial({map:keep(new T.CanvasTexture(gl)),transparent:true,opacity:0,depthWrite:false})),glow=new T.Sprite(gs);glow.scale.set(17,9,1);sc.add(glow);sc.add(bolt);var next=6,life=0;
      step.push(function(dt){next-=dt;if(next<0){next=12+R()*12;life=1;var q=[],x=(R()-.5)*ww*1.6,y=hh+1;glow.position.set(x,hh-.4,-4);(function seg(x,y,k,w){for(var i=0;i<k;i++){var nx=x+(R()-.5)*1.1+w,ny=y-.35-R()*.45;q.push(x,y,-4,nx,ny,-4);if(R()<.16&&k>4)seg(nx,ny,4,(R()-.5)*.9);x=nx;y=ny;}})(x,y,11,0);bg2.setAttribute('position',new T.BufferAttribute(new Float32Array(q),3));}
        if(life>0){life=Math.max(0,life-dt*.9);bm.opacity=Math.pow(life,2)*.75;gs.opacity=Math.sin(Math.min(1,(1-life)*3)*Math.PI/2)*life*.5;}});
    }else if(kind==='autumn'){
      for(var k=0;k<4;k++)tumble(leafCanvas(k),k<2?15:11,.62,{v:.62});
      motes(70,0xE0A23C,0xC97A3A,16,.12,false);
    }else if(kind==='pages'){
      tumble(pageCanvas(0),7,.95,{w:.78,h:1.04,v:-.16,g:.35,spin:.5,op:.6});tumble(pageCanvas(1),6,.95,{w:.78,h:1.04,v:-.13,g:.35,spin:.5,op:.6});motes(170,C.a,0xFFD9A0,17,.16,true);
    }else if(kind==='aurora'){
      shader(new T.PlaneGeometry(40,9),'Mesh',{blending:T.AdditiveBlending,uniforms:{a:col(mix(C.c,0x5FE3B0,.6)),b:col(mix(C.a,0x8E7BFF,.6))},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,3.4,-5.),1.);}',fragmentShader:'uniform vec3 a,b;uniform float t;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float w=n(vec2(u.x*5.+t*.06,t*.05))*.34+n(vec2(u.x*13.-t*.05,2.))*.1;float y=u.y-.18-w;float c=smoothstep(0.,.05,y)*exp(-max(0.,y)*5.);c*=.45+.55*n(vec2(u.x*70.+t*.25,t*.12));c*=smoothstep(0.,.15,u.x)*smoothstep(1.,.85,u.x);gl_FragColor=vec4(mix(a,b,clamp(y*2.4+.25*sin(u.x*9.+t*.1),0.,1.)),c*.42);}'});
      motes(90,0xFFE7A6,C.a,20,.1,true);
    }else{
      var pts=[];[0,Math.PI/4].forEach(function(o){for(var i=0;i<4;i++){var a=o+i*Math.PI/2,b=a+Math.PI/2;pts.push(Math.cos(a),Math.sin(a),0,Math.cos(b),Math.sin(b),0);}});for(var q=0;q<8;q++){var A=q*Math.PI/4,B=A+Math.PI/4;pts.push(Math.cos(A)*.54,Math.sin(A)*.54,0,Math.cos(B)*.54,Math.sin(B)*.54,0,Math.cos(A)*.54,Math.sin(A)*.54,0,0,0,.24);}
      var sg=keep(new T.BufferGeometry());sg.setAttribute('position',new T.BufferAttribute(new Float32Array(pts),3));var ma=[C.a,C.c,C.b].map(function(h){return keep(new T.LineBasicMaterial({color:h,transparent:true,opacity:.42,depthWrite:false}));});
      for(var z2=0;z2<Math.round(22*L);z2++)(function(m,i){var v=.08+R()*.16,p=R()*6.28,w=.1+R()*.25,s=.3+R()*.85;m.scale.setScalar(s);m.position.set((R()-.5)*24,(R()-.5)*14,-5+R()*6);sc.add(m);step.push(function(dt){m.position.y+=v*dt;if(m.position.y>8)m.position.y=-8;m.rotation.set(Math.sin(t*w+p)*.7,Math.cos(t*w*.8+p)*.8,t*w);});})(new T.LineSegments(sg,ma[z2%3]),z2);
      motes(130,C.a,0xFFE7B0,18,.13,true);
    }
    function size(){var w=innerWidth,h=innerHeight;r.setPixelRatio(lite()?.75:1);r.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();ww=hh*cam.aspect;}
    function ptr(e){mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2;}
    addEventListener('resize',size,{passive:true});addEventListener('pointermove',ptr,{passive:true});size();
    var kill=doodles(el,kind);
    return {frame:function(ms){if(r.getContext().isContextLost())return;var dt=ms/1000;t+=dt;for(var i=0;i<step.length;i++)step[i](dt);cam.position.y=-Math.min(1,W.ENC_Y()/Math.max(1,W.ENC_MAXY()))*.7;r.render(sc,cam);},end:function(){kill();removeEventListener('resize',size);removeEventListener('pointermove',ptr);own.forEach(function(o){if(o.dispose)o.dispose();});r.dispose();r.forceContextLoss();r.domElement.remove();}};
  }
  /* line drawings that live in the scene: boats and an umbrella in the rain, butterflies and birds in autumn */
  function doodles(el,kind){
    var S={rain:[['boat','<path class="p1" d="M4 34H76L62 52H18Z"/><path class="p2" d="M40 4L62 34H40Z"/><path class="p1" d="M40 4L20 34H40Z"/><path class="w" d="M0 58Q10 52 20 58T40 58T60 58T80 58"/>',80,64],['boat','<path class="p1" d="M4 34H76L62 52H18Z"/><path class="p2" d="M40 4L62 34H40Z"/><path class="p1" d="M40 4L20 34H40Z"/><path class="w" d="M0 58Q10 52 20 58T40 58T60 58T80 58"/>',80,64],['umb','<path class="p1" d="M4 44A36 36 0 0 1 76 44Q67 36 58 44Q49 36 40 44Q31 36 22 44Q13 36 4 44Z"/><path class="p2" d="M22 44Q26 16 40 8Q54 16 58 44Q49 36 40 44Q31 36 22 44Z"/><path class="w" d="M40 2V74Q40 84 31 84Q24 84 24 77"/>',80,90]],
      autumn:['fly','fly','fly'].map(function(k){return [k,'<g class="wl"><path class="p1" d="M40 30C20 0 2 6 6 22C8 32 26 34 40 32Z"/><path class="p2" d="M40 32C24 34 14 44 20 54C28 60 38 46 40 34Z"/></g><g class="wr"><path class="p1" d="M40 30C60 0 78 6 74 22C72 32 54 34 40 32Z"/><path class="p2" d="M40 32C56 34 66 44 60 54C52 60 42 46 40 34Z"/></g><path class="w" d="M40 22V48M40 22Q36 12 30 10M40 22Q44 12 50 10"/>',80,62];}).concat([['flock','<path class="w" d="M10 40Q18 30 26 40Q34 30 42 40M54 22Q62 12 70 22Q78 12 86 22M60 58Q67 49 74 58Q81 49 88 58M100 10Q106 3 112 10Q118 3 124 10"/>',130,66]])}[kind];
    if(!S||calm())return function(){};var box=D.createElement('div'),tw=[];box.className='fx-doo d-'+kind;box.innerHTML=S.map(function(s){return '<svg class="'+s[0]+'" viewBox="0 0 '+s[2]+' '+s[3]+'">'+s[1]+'</svg>';}).join('');el.appendChild(box);
    /* the same paths and speeds as before, stepped by the page's one clock */
    function R(a,b){return a+Math.random()*(b-a);}
    function sway(t,d){return .5-.5*Math.cos(Math.PI*t/d);}/* there and back, soft at both ends */
    function put(b,x,y,r,s){b.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) rotate('+r.toFixed(2)+'deg) scale('+s+')';}
    qa('.boat',box).forEach(function(b,i){b.style.left='0';b.style.bottom=14+i*26+'px';var T=70+i*34,s=i?.7:1,o=20+i*40;tw.push(function(t){var k=sway(t,2.4+i*.5);put(b,-120+((t+o)%T)/T*(innerWidth+240),-9*k,5*k,s);});});
    qa('.umb',box).forEach(function(b){b.style.left=b.style.top='0';var q=null;tw.push(function(t){if(!q||t-q.t>=26)q={t:t,x:R(.05,.9)*innerWidth,d:R(-180,180)};var k=(t-q.t)/26;put(b,q.x+q.d*k,-110+(innerHeight+230)*k,-16+32*sway(t,2.8),1);});});
    qa('.fly',box).forEach(function(b,i){b.style.left=b.style.top='0';var s=+R(.4,.75).toFixed(2),wl=b.querySelector('.wl'),wr=b.querySelector('.wr'),p={x:R(0,innerWidth),y:R(80,innerHeight*.8),r:0},q=null;
      [[wl,'100% 50%'],[wr,'0% 50%']].forEach(function(w){w[0].style.transformBox='fill-box';w[0].style.transformOrigin=w[1];});
      tw.push(function(t){if(!q||t-q.t>=q.d){if(q)p=q;q={t:t,d:R(7,12),x:R(0,innerWidth-60),y:R(70,innerHeight*.85),r:R(-28,28)};}
        var k=sway(t-q.t,q.d),f='scaleX('+(1-.82*sway(t,.24+i*.05)).toFixed(3)+')';put(b,p.x+(q.x-p.x)*k,p.y+(q.y-p.y)*k,p.r+(q.r-p.r)*k,s);wl.style.transform=wr.style.transform=f;});});
    qa('.flock',box).forEach(function(b){b.style.left='0';b.style.top='9%';tw.push(function(t){put(b,-160+Math.min(1,(t%56)/48)*(innerWidth+320),26*sway(t,6),0,1);});});
    var t0=0,tl=0;function move(now){if(calm())return;var d=Math.min(80,now-(tl||now));tl=now;t0+=d/1000;for(var i=0;i<tw.length;i++)tw[i](t0);}
    W.ENC_CLOCK.on(move);
    return function(){W.ENC_CLOCK.off(move);};
  }

  /* ================= code cards, the list on the left, click effects ================= */
  var LG={csharp:['C#','#A98BEB'],cs:['C#','#A98BEB'],python:['Python','#F2C94C'],py:['Python','#F2C94C'],javascript:['JavaScript','#F0DB4F'],js:['JavaScript','#F0DB4F'],typescript:['TypeScript','#6FA8F0'],ts:['TypeScript','#6FA8F0'],sql:['SQL','#6FC3E8'],bash:['Bash','#8FD18A'],sh:['Shell','#8FD18A'],shell:['Shell','#8FD18A'],console:['Terminal','#8FD18A'],powershell:['PowerShell','#7FB2F0'],json:['JSON','#F2B36B'],yaml:['YAML','#F08F8F'],yml:['YAML','#F08F8F'],html:['HTML','#F0946B'],css:['CSS','#7DB4F5'],dockerfile:['Dockerfile','#6CB8F0'],docker:['Docker','#6CB8F0'],xml:['XML','#E8A06A'],http:['HTTP','#7FD6C2'],text:['Text','#B9BEC8'],diff:['Diff','#D7A8F0'],markdown:['Markdown','#B9BEC8'],nginx:['nginx','#7CCB8F'],ini:['Config','#CDBE8A'],toml:['TOML','#CDBE8A'],hcl:['Terraform','#A78BF0'],bicep:['Bicep','#6CB8F0']};
  function dr(s){return ' dir="'+(/[\u0600-\u06FF]/.test(s)?'rtl':'ltr')+'">';}
  function codes(){
    qa('main :is(.lesson-head,.page-head) .sub').forEach(function(s){var t=txt(s);if(/[\u0600-\u06FF]/.test(t)){s.dir='rtl';s.style.direction='rtl';s.style.textAlign='start';s.style.unicodeBidi='isolate';}});
    qa('main .codebox').forEach(function(b){
      if(b.__u3)return;b.__u3=1;var h=b.querySelector('.codehead'),l=h&&h.querySelector('.lang');if(!l||b.classList.contains('output'))return;
      var k=txt(l).toLowerCase(),g=LG[k];if(!g)return;b.style.setProperty('--lc',g[1]);b.classList.add('u3-code');
      var t=l.querySelector('bdi')||l;if(t.childNodes.length<2)t.textContent=g[0];
    });
  }
  /* the contents list: on a topic page it held one line, so show the whole road of the lesson */
  function side(){
    var toc=D.querySelector('main .toc'),nav=toc&&toc.querySelector('nav');if(!nav||nav.__u3)return;nav.__u3=1;
    var chips=qa('.topic-bar .tb-chips a'),nx=D.querySelector('main .pager a[rel="next"],main .pager a.nx'),own=qa('a[href^="#"]',nav),h='';
    if(chips.length>1){
      var at=chips.findIndex(function(c){return c.getAttribute('aria-current')==='page';});
      var hs=qa('main .section h3').filter(function(x){return x.id&&!x.closest('.enc-way,.callout,details,.mcq,.quiz');}).slice(0,12).map(function(x){return{el:x,id:x.id,t:txt(x)};});
      /* a lesson whose parts all end with the same heading ("questions") shows its parts instead of that heading five times */
      if(hs.some(function(x,i){return hs.some(function(y,j){return j<i&&y.t===x.t;});})){
        var parts=own.map(function(a){var id='';try{id=decodeURIComponent(a.getAttribute('href').slice(1));}catch(e){}return{el:id&&D.getElementById(id),id:id,t:qa('span:not(.n)',a).map(txt).sort(function(x,y){return y.length-x.length;})[0]||''};}).filter(function(x){return x.el&&x.t;});
        hs=parts.length>1?parts.slice(0,12):hs.filter(function(x,i){return !hs.some(function(y,j){return j!==i&&y.t===x.t;});});
      }
      h='<ol class="u3-road">'+chips.map(function(c,i){
        var t=c.getAttribute('title')||txt(c),me=i===at;
        return '<li class="'+(i<at?'past':me?'here':'')+'"><a href="'+esc(c.getAttribute('href'))+'"'+(me?' data-here="1"':'')+'><i>'+(i+1)+'</i><span'+dr(t)+esc(t)+'</span></a>'+
          (me&&hs.length>1?'<ul>'+hs.map(function(x){return '<li><a href="#'+esc(encodeURIComponent(x.id))+'"'+dr(x.t)+esc(x.t)+'</a></li>';}).join('')+'</ul>':'')+'</li>';}).join('')+'</ol>';
      nav.insertAdjacentHTML('beforeend',h);toc.classList.add('u3-topic');own.forEach(function(a){a.classList.add('u3-own');});
      var s=toc.querySelector('summary');if(s&&s.firstChild&&s.firstChild.nodeType===3)s.firstChild.nodeValue='طريق الدرس';
      var L=qa('.u3-road ul a',nav);
      if(L.length&&'IntersectionObserver' in W){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;L.forEach(function(a){a.classList.toggle('cur',a.getAttribute('href')==='#'+encodeURIComponent(e.target.id));});});},{rootMargin:'-12% 0px -76% 0px'});hs.forEach(function(x){io.observe(x.el);});}
      var me=nav.querySelector('.here');if(me)setTimeout(function(){var q=toc.querySelector('nav').scrollHeight>toc.clientHeight?toc:null;if(q)q.scrollTop=Math.max(0,me.offsetTop-90);},300);
    }
    if(nx){var t=nx.querySelector('.ttl');nav.insertAdjacentHTML('beforeend','<a class="u3-next" href="'+esc(nx.getAttribute('href'))+'"><small>يوصلك إلى</small><b'+dr(txt(t||nx))+esc(txt(t||nx))+'</b>'+icon('arrow-left')+'</a>');}
  }

  /* a click draws something that belongs to the theme */
  var live=0;
  function sv(vb,b,w){var e=D.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox',vb);e.style.cssText='position:absolute;left:'+(-w/2)+'px;top:'+(-w/2)+'px;width:'+w+'px;height:'+w+'px;max-width:none;overflow:visible';e.innerHTML=b;return e;}
  function phase(k){var c=Math.cos(k*Math.PI/4),r=f1(Math.abs(c)*8),s=k<=4?1:0,g=k<=4?(c>0?0:1):(c>0?1:0);return '<circle r="8" fill="#15151A" stroke="var(--l2)" stroke-opacity=".5"/>'+(k===0?'':k===4?'<circle r="8" fill="var(--l1)"/>':'<path d="M0-8A8 8 0 0 '+s+' 0 8A'+r+' 8 0 0 '+g+' 0-8Z" fill="var(--l1)"/>');}
  var CLK={
    noir:function(b){
      b.appendChild(sv('-10 -10 20 20','<circle r="9" fill="none" stroke="var(--l1)" stroke-width="1.1"/>',30)).animate([{transform:'scale(.2)',opacity:1},{transform:'scale(4)',opacity:0}],{duration:700,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'});
      for(var i=0;i<8;i++){var t=i/8*6.283-1.57,x=Math.cos(t),y=Math.sin(t);b.appendChild(sv('-10 -10 20 20',phase(i),15)).animate([{transform:'translate(0,0) scale(.1)',opacity:0},{transform:'translate('+x*46+'px,'+y*46+'px) scale(1)',opacity:1,offset:.76},{transform:'translate('+Math.cos(t+.7)*58+'px,'+Math.sin(t+.7)*58+'px) scale(.3)',opacity:0}],{duration:1000,delay:i*28,easing:'cubic-bezier(.2,.8,.3,1)',fill:'both'});}
    },
    normal:function(b){
      for(var i=0;i<7;i++){var t=i/7*360+Math.random()*30,d=60+Math.random()*46;b.appendChild(sv('-30 -30 60 60','<path d="M-22 0L0-2.200V2.200Z" fill="var(--l'+(i%3+1)+')" fill-opacity=".55"/><path d="M4-5l1.400 3.600L9 0 5.400 1.400 4 5 2.600 1.400-1 0 2.600-1.400z" fill="#fff"/>',46)).animate([{transform:'rotate('+t+'deg) translateX(0) scale(.2)',opacity:1},{transform:'rotate('+t+'deg) translateX('+d+'px) scale(1)',opacity:1,offset:.8},{transform:'rotate('+(t+14)+'deg) translateX('+d*1.3+'px) scale(.4)',opacity:0}],{duration:850,easing:'cubic-bezier(.15,.7,.3,1)',fill:'both'});}
    },
    andalus:function(b){
      var q='<rect x="-20" y="-20" width="40" height="40" pathLength="1"/><rect x="-20" y="-20" width="40" height="40" pathLength="1" transform="rotate(45)"/><circle r="11" pathLength="1"/>',s=sv('-34 -34 68 68','<g fill="none" stroke="var(--l1)" stroke-width="1.500" stroke-dasharray="1">'+q+'</g>',96);b.appendChild(s);
      s.querySelectorAll('rect,circle').forEach(function(e,i){e.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:420,delay:i*70,fill:'both',easing:'ease-out'});});
      s.animate([{transform:'rotate(-22deg) scale(.5)',opacity:1},{transform:'rotate(0) scale(1)',opacity:1,offset:.82},{transform:'rotate(8deg) scale(1.25)',opacity:0}],{duration:1000,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
      for(var i=0;i<8;i++)b.appendChild(sv('-8 -8 16 16','<path d="M0-7L3.500 0 0 7-3.500 0Z" fill="var(--l'+(i%3+1)+')"/>',13)).animate([{transform:'rotate('+i*45+'deg) translateY(-16px) scale(.2)',opacity:0},{transform:'rotate('+i*45+'deg) translateY(-48px) scale(1)',opacity:1,offset:.7},{transform:'rotate('+(i*45+20)+'deg) translateY(-66px) scale(.5)',opacity:0}],{duration:900,delay:120,easing:'ease-out',fill:'both'});
    },
    cocoa:function(b){
      var L='ا ب ج د ه و ن ق ع م س ك'.split(' ');
      b.appendChild(sv('-20 -20 40 40','<path d="M0-12C6-14 9-8 12-5C16 0 11 5 9 9C5 14-3 12-7 10C-14 8-12 1-13-3C-12-10-5-10 0-12Z" fill="var(--l1)" fill-opacity=".5"/>',34)).animate([{transform:'scale(.1)',opacity:.9},{transform:'scale(1.8) rotate(20deg)',opacity:0}],{duration:700,easing:'cubic-bezier(.2,.8,.3,1)',fill:'both'});
      for(var i=0;i<7;i++){var e=D.createElement('span'),x=(i-3)*17+(Math.random()-.5)*10;e.textContent=L[Math.floor(Math.random()*L.length)];e.style.cssText='position:absolute;left:-9px;top:-16px;font:700 '+(17+Math.random()*9)+'px var(--f-ar);color:var(--l'+(i%3+1)+')';b.appendChild(e);
        e.animate([{transform:'translate(0,0) scale(.2)',opacity:0},{transform:'translate('+x+'px,-40px) rotate('+x*.5+'deg) scale(1)',opacity:1,offset:.76},{transform:'translate('+x*1.5+'px,'+(-74-Math.random()*20)+'px) rotate('+x+'deg) scale(.7)',opacity:0}],{duration:1150,delay:i*22,easing:'cubic-bezier(.2,.7,.4,1)',fill:'both'});}
    }
  };
  D.addEventListener('pointerdown',function(e){
    var f=CLK[H.getAttribute('data-theme')];if(!f||e.button>0||still()||live>4||!D.body.animate)return;
    live++;var b=D.createElement('div');b.setAttribute('aria-hidden','true');b.style.cssText='position:fixed;z-index:9999;pointer-events:none;width:0;height:0;left:'+e.clientX+'px;top:'+e.clientY+'px;direction:ltr';D.body.appendChild(b);f(b);setTimeout(function(){b.remove();live--;},1350);
  },{passive:true,capture:true});

  /* ================= run ================= */
  H.classList.add('fx');
  W.ENC_FX=function(){heads();cards();prose();dividers();codes();side();backdrop();motion();};
  new MutationObserver(function(){if(bgKey&&wasCalm!==calm()){wasCalm=calm();backdrop();}else wake();if(still()&&ctx){ctx.revert();ctx=null;W.ENC_MOVE=false;mainNow=null;}else if(!still())motion();}).observe(H,{attributes:true,attributeFilter:['class']});
  if(rmq.addEventListener)rmq.addEventListener('change',function(){wake();});
})();
