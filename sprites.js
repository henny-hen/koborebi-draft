/* Koborebi forest, leaf-picture version.
   The same walk under the trees as the shader version, drawn a lighter way:
   - the seven leaf drawings from the first project are turned once, in the browser, into one small
     picture set (a "distance field", so edges stay sharp at any size and on retina screens);
   - every leaf, twig and patch of far shade is then just a picture the graphics card moves, turns
     and tints (instancing: one draw per layer, about two thousand leaves in all);
   - the canopy is laid out once on load (where clusters and gaps are), not worked out per pixel each frame;
   - only the light (star bursts, rainbow ring, lens ghosts, pollen) is drawn per pixel, and that is cheap.
   Needs WebGL2; without it the older shader version (canopy.js) loads instead.
   Still mode (window.KoborebiStill) freezes time; scrolling still moves the canopy. */
(() => {
  const canvas = document.getElementById('light');
  const gl = canvas && canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) { const s = document.createElement('script'); s.src = 'canopy.js'; document.body.appendChild(s); return; }

  const LEAVES = {"buna":{"vb":[-45.3,-136.0,90.6,156.0],"stem":"M0.0 0.0 Q0.0 7.0 1.0 14.0","body":"M0 -0.0L5.4 -1.0L8.8 -2.3L13.5 -4.9L19 -10.2L24.8 -14.8L26.7 -16.9L27.6 -19.0L28.5 -22.4L30 -24.5L33.6 -28.1L34.5 -30.0L34.6 -31.5L34.1 -33.6L34.1 -35.4L34.9 -37.3L37.8 -40.9L38.4 -42.7L38.1 -44.3L36.7 -47.2L36.5 -49.0L36.9 -50.3L38.7 -53.1L39.3 -55.0L39.1 -56.3L36.6 -60.2L36.1 -61.5L36.2 -63.3L37.4 -66.2L37.6 -68.0L36.6 -70.1L33.4 -74.2L33.1 -76.9L33.5 -80.2L32.9 -81.8L28 -87.5L27.4 -89.1L26.9 -92.5L25.8 -94.6L20.5 -100.0L16.8 -106.6L10.2 -113.3L6.1 -119.1L2.8 -123.2L1.1 -126.1L0.2 -128.4L0 -130.0L-0.3 -128.2L-1.1 -126.1L-3.3 -122.4L-8.2 -116.5L-11.9 -111.2L-17.9 -105.3L-19.3 -103.2L-21.4 -98.7L-22.4 -97.4L-26.6 -93.3L-27.5 -92.0L-28.2 -90.1L-28.4 -87.5L-28.9 -85.7L-29.9 -84.1L-33.3 -80.5L-34.2 -78.7L-34.3 -76.9L-33.7 -74.2L-33.9 -72.4L-34.6 -71.1L-37.3 -67.7L-38 -66.2L-38 -64.9L-36.4 -61.0L-36.4 -59.1L-38.7 -55.2L-39.3 -53.7L-38.8 -51.3L-36.9 -48.5L-36.3 -46.9L-36.4 -45.3L-37.9 -41.7L-37.9 -40.1L-37.3 -38.8L-34.7 -35.7L-33.6 -33.9L-33.4 -33.1L-33.6 -28.1L-33.1 -26.8L-32.1 -25.5L-29.1 -22.7L-27.4 -20.6L-25.9 -16.4L-25 -14.8L-22.3 -12.2L-17.7 -8.9L-11.2 -3.6L-8.8 -2.3L-5.5 -1.0Z","veins":"M0 0 L0 -126 M0 -12.4 L28.8 -26.4 M0 -24.8 L32.5 -38.8 M0 -37.1 L33.7 -51.1 M0 -49.5 L32.7 -63.5 M0 -61.9 L29.8 -75.9 M0 -74.3 L24.9 -88.3 M0 -86.7 L18.1 -100.7 M0 -99.0 L9.4 -113.0 M0 -111.4 L1.3 -125.4 M0 -12.4 L-29.5 -26.4 M0 -24.8 L-33.5 -38.8 M0 -37.1 L-34.8 -51.1 M0 -49.5 L-33.8 -63.5 M0 -61.9 L-30.7 -75.9 M0 -74.3 L-25.5 -88.3 M0 -86.7 L-18.3 -100.7 M0 -99.0 L-9.5 -113.0 M0 -111.4 L-1.3 -125.4"},"icho":{"vb":[-80.0,-98.9,161.2,168.9],"stem":"M0.0 0.0 Q1.0 34.0 -6.0 64.0","body":"M0 0.0L-17.2 -7.1L-26.1 -11.1L-34.1 -15.0L-41.8 -19.2L-48.2 -23.1L-53.5 -26.7L-58.8 -30.9L-69.3 -41.2L-74 -46.2L-73.8 -47.5L-71.8 -50.9L-72 -55.7L-71.6 -56.6L-70.6 -57.4L-66.4 -58.4L-65.6 -59.0L-64.2 -61.5L-63.5 -62.2L-60.8 -63.4L-60 -64.2L-59.5 -65.8L-59.3 -70.2L-58.4 -71.5L-54.3 -72.8L-52 -75.0L-51.1 -75.5L-49.2 -75.6L-46.5 -75.3L-45.6 -75.6L-44.5 -77.1L-43.6 -80.2L-43 -81.1L-42.4 -81.7L-38.9 -83.2L-36.4 -86.0L-34.7 -86.4L-30.4 -84.7L-28.4 -84.8L-25.7 -87.4L-24.2 -88.0L-22.2 -88.2L-21.1 -88.7L-18.8 -91.6L-17 -92.9L-16.2 -92.9L-14.3 -91.9L-9.4 -88.0L-7.6 -85.6L-5.9 -81.7L-1.9 -66.9L-0.6 -64.2L0.1 -64.5L1 -66.5L3.7 -76.4L6 -83.0L8.5 -88.0L10.4 -90.3L11.4 -90.8L12.9 -90.4L14.7 -88.5L16.1 -87.8L17.6 -88.1L20.3 -89.6L21.6 -89.9L22.8 -89.7L25.8 -88.5L28.8 -88.9L30 -88.8L31.3 -87.8L33.4 -83.3L34.8 -82.3L38.1 -82.2L39.6 -81.5L41.2 -80.2L42.3 -79.8L46.5 -80.4L48.2 -80.0L48.9 -79.2L50.5 -74.6L53.9 -72.0L56 -67.8L57.2 -67.4L61.3 -67.5L62.8 -66.9L64.4 -63.1L67 -60.5L67.6 -59.2L67.4 -54.5L67.7 -53.6L68.8 -52.7L72.7 -51.2L74.1 -48.2L75.2 -46.9L70.7 -41.3L65.1 -36.0L51.6 -25.7L43.6 -20.5L33.6 -14.8L21.8 -9.1Z","veins":"M0 -2 L-61.6 -35.6 M0 -2 L-66.8 -47.6 M0 -2 L-62.4 -54.1 M0 -2 L-56.4 -59.1 M0 -2 L-52.7 -67.0 M0 -2 L-45.1 -70.2 M0 -2 L-39.2 -76.1 M0 -2 L-32.2 -80.3 M0 -2 L-23.9 -81.3 M0 -2 L-16.6 -86.0 M0 -2 L-7.7 -80.6 M0 -2 L7.8 -81.7 M0 -2 L15.7 -81.7 M0 -2 L24.2 -82.3 M0 -2 L31.0 -77.5 M0 -2 L38.4 -74.5 M0 -2 L46.1 -71.7 M0 -2 L51.1 -64.9 M0 -2 L58.8 -61.7 M0 -2 L62.9 -54.5 M0 -2 L67.2 -47.9 M0 -2 L64.7 -37.4"},"katsura":{"vb":[-71.8,-137.4,143.7,156.2],"stem":"M0.0 -27.1 Q0.0 -7.1 -3.0 12.9","body":"M-0 -27.1L-1.9 -25.9L-7.4 -20.6L-9.6 -19.0L-13.7 -14.8L-15.5 -13.3L-18.5 -11.6L-21.2 -10.8L-24.7 -11.0L-28.9 -10.0L-30.8 -10.0L-33.7 -10.8L-35.8 -12.3L-38 -14.7L-41.4 -15.6L-44.3 -17.3L-45.7 -18.7L-46.8 -20.4L-48.1 -23.5L-51.4 -25.5L-53.8 -27.9L-55 -29.9L-56.2 -34.9L-59 -37.6L-60.7 -40.2L-61.6 -43.1L-61.6 -48.0L-64.1 -51.9L-65.1 -55.6L-64.8 -59.4L-64 -62.1L-64.8 -63.8L-65.7 -66.9L-65.8 -70.1L-65 -73.1L-63.3 -76.3L-63.8 -80.3L-63.3 -84.2L-62.4 -86.4L-59.3 -90.4L-58.9 -94.1L-57.5 -98.2L-55.2 -101.0L-52 -103.4L-50.6 -107.3L-48.9 -110.1L-45.9 -112.6L-41.8 -114.4L-39.6 -117.9L-37.8 -119.8L-34.3 -121.8L-32.2 -122.4L-29.2 -122.8L-27.4 -124.8L-24.4 -127.0L-23.1 -127.6L-20.2 -128.3L-15 -128.1L-12.7 -129.6L-10.3 -130.7L-6.7 -131.4L-3.8 -131.1L-0.2 -129.9L3.8 -131.1L7.8 -131.3L11.7 -130.1L15 -128.1L20.2 -128.3L21.7 -128.0L24.4 -127.0L25.9 -126.0L27.4 -124.8L29.2 -122.8L32.2 -122.4L34.3 -121.8L37.8 -119.8L39.6 -117.9L41.8 -114.4L45.2 -113.0L48.2 -110.9L50.3 -107.9L52 -103.4L55.2 -101.0L57.5 -98.2L58.9 -94.1L59.3 -90.4L62.4 -86.4L63.3 -84.2L63.8 -81.4L63.3 -76.3L65 -73.1L65.8 -70.1L65.7 -66.9L64.8 -63.8L64 -62.1L65.1 -57.3L64.9 -54.2L63.8 -51.3L61.6 -48.0L61.6 -43.1L60.7 -40.2L59 -37.6L56.2 -34.9L55 -29.9L53.8 -27.9L51.4 -25.5L48.1 -23.5L47.1 -21.0L45.7 -18.7L43.5 -16.7L41.4 -15.6L38 -14.7L34.8 -11.5L33.7 -10.8L31.4 -10.1L28.9 -10.0L24.7 -11.0L23.1 -10.8L20.2 -11.0L18.5 -11.6L15.5 -13.3L1.9 -25.9Z","veins":"M0 -27.1 Q0.0 -52.0 0.0 -114.2 M0 -27.1 Q-18.6 -52.0 -33.6 -102.0 M0 -27.1 Q18.6 -52.0 33.6 -102.0 M0 -27.1 Q-28.9 -52.0 -52.0 -66.5 M0 -27.1 Q28.9 -52.0 52.0 -66.5 M0 -27.1 Q-23.8 -52.0 -42.8 -32.1 M0 -27.1 Q23.8 -52.0 42.8 -32.1"},"momiji":{"vb":[-80.0,-106.0,159.9,168.0],"stem":"M0.0 0.0 Q4.0 30.0 4.0 56.0","body":"M16.9 -39.0L17.9 -42.9L17 -43.4L17.1 -46.1L17.7 -49.8L16.7 -50.2L16.8 -56.6L15.8 -57.1L15.4 -60.3L15.4 -63.0L14.5 -63.5L13.6 -67.6L13.4 -69.9L12.5 -70.3L12.3 -70.8L10.9 -76.3L10.2 -76.7L8 -83.1L7.2 -84.0L4.8 -90.0L3.8 -91.3L0 -100.0L-5.3 -88.1L-6.5 -86.3L-8.6 -80.8L-9.5 -79.9L-11.2 -74.0L-11.4 -73.5L-12.2 -73.1L-13.6 -66.7L-14.4 -66.2L-15.2 -60.3L-16.2 -59.8L-16.1 -56.2L-16.4 -53.4L-17.3 -53.0L-16.9 -49.8L-16.9 -47.0L-17.9 -46.6L-17 -42.0L-16.9 -40.2L-17.2 -40.0L-17.7 -41.0L-18.6 -40.7L-19.2 -41.3L-22.6 -45.4L-23.5 -45.0L-23.9 -45.3L-27.9 -49.4L-28.9 -49.0L-33.3 -52.6L-34.2 -52.3L-34.6 -52.5L-39.3 -55.8L-40.2 -55.5L-45.4 -58.4L-46.2 -58.2L-52 -61.0L-52.8 -60.8L-59 -63.3L-59.6 -63.2L-69.1 -66.7L-66.8 -61.4L-64.2 -54.6L-63.7 -52.6L-61.3 -47.5L-61.5 -46.8L-58.4 -41.1L-58.6 -40.3L-55.3 -35.5L-55.1 -35.1L-55.4 -34.2L-52 -30.1L-51.8 -29.7L-52.1 -28.7L-50.1 -27.0L-48.1 -24.7L-47.8 -24.3L-48.1 -23.4L-46.3 -22.1L-43.8 -19.7L-44.1 -18.7L-41.8 -17.3L-39 -15.1L-39.3 -14.2L-34.4 -11.5L-37.3 -11.8L-37.9 -11.0L-42.3 -11.0L-42.6 -10.2L-47 -9.7L-47.6 -9.0L-52 -8.1L-52.3 -7.4L-56.7 -6.1L-57.3 -5.4L-61.7 -3.8L-62 -3.3L-74 2.6L-65 6.2L-63 7.3L-59.6 8.4L-58.9 9.1L-54.1 10.3L-53.7 10.9L-49.6 11.6L-49 11.8L-48.6 12.4L-44.5 12.7L-43.8 13.5L-39.8 13.4L-39.1 13.5L-38.7 14.2L-34.3 13.7L-34 14.5L-29.3 13.5L-28.9 14.2L-25.2 13.0L-24.2 12.8L-23.9 13.4L-22.6 12.8L-23.5 13.7L-23.6 14.5L-25 16.3L-24.9 16.7L-27.4 21.6L-27.6 22.7L-30.2 29.2L-24 27.1L-22.1 26.2L-21.4 26.2L-18.9 24.9L-18.5 25.0L-16.7 23.8L-15.6 23.6L-13.8 22.2L-13.2 22.2L-11.4 20.5L-11 20.7L-9.3 18.8L-8.8 19.0L-7.2 16.8L-6.8 17.0L-5.6 15.0L-1.2 16.0L2.7 15.8L5.5 15.0L5.9 16.0L6.3 15.8L7.8 17.9L8.3 17.9L9.9 19.9L10.3 19.7L12.2 21.6L12.8 21.5L14.4 22.9L15 22.9L17.2 24.4L17.6 24.3L18.7 24.8L19.8 25.6L20.4 25.5L22.8 26.7L23.7 26.8L30.2 29.2L28 23.2L26.8 20.8L26.9 20.5L25.5 18.0L25.6 17.6L24.1 15.3L24.1 14.8L22.6 13.0L22.8 12.5L26.6 13.9L26.9 13.3L27.3 13.3L31.3 14.3L31.6 13.7L33.7 13.8L36.4 14.4L36.7 13.7L37.4 13.6L41.4 13.9L42.1 13.1L46.2 13.0L46.6 12.3L51.3 11.7L52 11.0L56.1 10.1L56.5 9.5L61.3 8.1L61.6 7.6L66.1 6.0L67.1 5.3L74 2.6L64.6 -2.0L64 -2.6L59.7 -4.4L59.3 -4.9L54.7 -6.5L54.3 -7.1L49.7 -8.3L49.3 -9.0L45.6 -9.5L45 -9.7L44.7 -10.4L39.9 -10.7L39.6 -11.4L36.6 -11.2L35.1 -11.5L36.9 -12.2L36.6 -13.2L41.6 -16.3L41.3 -17.2L42.9 -18.7L46.2 -21.0L45.8 -21.9L47.6 -23.9L50.3 -26.1L50 -27.1L50.2 -27.5L53.8 -31.4L53.5 -32.3L53.7 -32.7L57.2 -37.4L56.9 -38.3L60 -43.3L59.8 -44.1L62.7 -49.9L62.6 -50.6L65.3 -56.7L65.6 -58.2L69.1 -66.7L56.4 -62.1L54.8 -61.9L49.7 -59.6L48.9 -59.8L43.2 -56.9L42.3 -57.1L37 -53.9L36.1 -54.1L31.9 -50.9L31.5 -50.7L30.5 -51.1L26 -46.9L25 -47.3L23.7 -45.5L21.2 -43.1L20.2 -43.4L18.5 -40.8Z","veins":"M0 0 L0.0 -88.0 M0 0 L60.8 -58.7 M0 0 L-60.8 -58.7 M0 0 L65.1 2.3 M0 0 L-65.1 2.3 M0 0 L26.6 25.7 M0 0 L-26.6 25.7"},"nara":{"vb":[-48.5,-156.0,97.6,184.0],"stem":"M0.0 0.0 Q1.0 12.0 2.0 22.0","body":"M0 -0.0L2.2 -3.0L4.3 -4.8L17.2 -12.3L21 -15.0L23.6 -17.4L26 -21.0L26.5 -23.1L26.4 -24.9L25.7 -26.8L24.6 -28.3L23.4 -29.5L20.3 -31.6L15.4 -33.4L19.1 -34.3L24 -36.1L30.5 -39.1L35.2 -41.8L37.8 -43.6L40.5 -46.0L42.1 -48.1L42.7 -49.3L43.1 -51.1L43 -52.6L42.4 -54.4L41.4 -55.9L39.7 -57.7L36.9 -59.8L33.3 -61.9L28.6 -64.0L25.3 -65.2L19.6 -66.7L23.7 -67.6L29.6 -69.7L32.8 -71.2L36.8 -73.6L39.7 -76.1L41.4 -78.2L42.3 -80.3L42.3 -83.0L41.6 -84.8L39.9 -87.2L37.3 -89.6L33.9 -92.0L30.3 -94.1L24.1 -97.1L15.7 -100.1L20.5 -101.9L24 -104.3L25.2 -105.5L26.5 -107.3L27.4 -109.7L27.3 -112.7L26.7 -114.5L25.3 -116.9L21.2 -121.4L13.9 -127.5L5.9 -133.2L5.7 -133.5L6.4 -134.4L6.8 -136.2L6.2 -139.2L3.9 -143.1L0.1 -147.0L0 -150.0L-0.1 -147.0L-10.2 -135.9L-12.8 -132.0L-14 -129.0L-14.3 -126.6L-13.7 -123.8L-12.1 -121.4L-9.8 -119.9L-18.7 -115.1L-25.6 -110.3L-28.7 -107.6L-30.6 -105.5L-32.2 -103.1L-32.9 -101.3L-33.1 -98.6L-32.7 -97.1L-31.9 -95.3L-30.2 -93.2L-27.2 -90.8L-24.7 -89.3L-21.4 -87.8L-17.1 -86.6L-22.3 -85.1L-26.9 -83.3L-30.7 -81.5L-35.8 -78.5L-39.5 -75.5L-40.8 -73.9L-41.9 -72.1L-42.5 -70.0L-42.3 -67.6L-41.1 -65.2L-38.9 -62.8L-36.2 -60.7L-32.2 -58.3L-26.3 -55.6L-20.9 -53.8L-17.9 -53.2L-21.5 -52.3L-25.5 -50.8L-30.5 -48.1L-32.9 -46.3L-34.9 -44.2L-36.3 -41.5L-36.5 -39.1L-35.8 -36.7L-34.5 -34.6L-31.9 -31.9L-26.7 -28.0L-18.4 -23.1L-13.3 -20.7L-10.4 -19.8L-12.8 -18.6L-14.4 -16.8L-15 -14.7L-14.4 -12.3L-13.6 -11.1L-11.8 -9.3L-3.9 -3.6Z","veins":"M0 0 L0 -146 M0 -6.7 Q7.5 -14.7 18.7 -22.7 M0 -40.0 Q14.1 -48.0 35.2 -56.0 M0 -73.3 Q13.8 -81.3 34.6 -89.3 M0 -106.7 Q8.3 -114.7 20.9 -122.7 M0 -26.5 Q-11.7 -34.5 -29.3 -42.5 M0 -59.8 Q-13.9 -67.8 -34.8 -75.8 M0 -93.2 Q-10.5 -101.2 -26.3 -109.2 M0 -126.5 Q-3.2 -134.5 -7.9 -142.5"},"sakura":{"vb":[-41.6,-156.0,83.0,192.0],"stem":"M0.0 0.0 Q1.0 16.0 2.0 30.0","body":"M0 -0.0L3.2 -1.8L7.7 -5.7L7.6 -6.0L11.4 -9.6L11.1 -9.9L14.6 -13.5L14.2 -13.8L14.9 -14.7L17.9 -17.7L17.3 -18.0L18.9 -20.1L20.5 -21.6L19.8 -21.9L22.9 -25.6L22.1 -25.9L22.4 -26.5L25.1 -29.5L24.2 -29.8L24.3 -30.1L25.8 -32.2L27.1 -33.4L26 -33.7L27.3 -35.8L28.8 -37.3L27.7 -37.6L27.8 -37.9L29.1 -40.0L30.3 -41.2L29.2 -41.5L29.5 -42.4L30.7 -44.2L32 -45.4L30.5 -45.7L31.6 -47.8L33 -49.3L31.6 -49.6L32 -50.8L33.9 -53.2L32.5 -53.5L32.5 -53.8L33.3 -55.6L34.6 -57.1L33.1 -57.4L33.7 -59.2L35.1 -61.0L33.6 -61.3L33.6 -61.6L34.4 -63.7L35.4 -64.9L33.9 -65.2L33.9 -65.5L34.4 -67.3L35.5 -68.8L34 -69.1L34.4 -71.2L35.4 -72.7L33.9 -73.0L34.3 -75.5L35.3 -77.0L33.6 -77.3L33.9 -79.4L34.8 -80.9L33.1 -81.2L33.2 -83.0L34.1 -84.8L32.5 -85.1L32.5 -87.2L33.2 -88.7L31.6 -89.0L31.5 -91.1L32.1 -92.6L30.6 -92.9L30.3 -94.4L30.8 -96.5L29.4 -96.8L29 -98.3L29.3 -100.4L27.9 -100.7L27.4 -103.1L27.6 -104.3L26.3 -104.6L25.7 -106.4L25.7 -108.5L24.4 -108.8L24.2 -109.1L23.7 -110.6L23.6 -112.4L22.3 -112.7L21.2 -116.3L20.1 -116.6L19.9 -116.9L18.7 -120.2L17.7 -120.5L15.9 -124.1L14.8 -124.7L13.1 -128.1L12.3 -128.4L10.1 -132.0L9.5 -132.3L8.6 -133.5L7 -136.2L6.5 -136.5L3.1 -141.6L1.2 -145.2L0.2 -148.2L0 -150.0L-0.6 -146.7L-2.4 -142.8L-7.5 -135.0L-8.6 -134.1L-10.8 -130.5L-11.5 -130.2L-13.6 -126.6L-14.5 -126.3L-15.2 -124.4L-16.3 -122.6L-17.3 -122.3L-18.6 -119.0L-19 -118.4L-20 -118.1L-21.1 -114.8L-21.3 -114.5L-22.4 -114.2L-22.6 -112.7L-23.4 -110.6L-24.6 -110.3L-25.2 -107.0L-25.4 -106.7L-26.7 -106.4L-26.6 -104.6L-27.1 -102.8L-28.5 -102.5L-28.3 -100.1L-28.6 -98.9L-30.1 -98.6L-29.7 -97.1L-30 -95.0L-31.5 -94.7L-30.9 -92.6L-31.1 -91.1L-32.7 -90.8L-32 -89.0L-32 -87.2L-32.1 -86.9L-33.5 -86.6L-32.8 -84.8L-32.8 -83.0L-34.3 -82.7L-33.4 -80.6L-33.4 -79.1L-34.9 -78.8L-33.8 -76.4L-33.8 -75.2L-35.3 -74.8L-34.5 -73.6L-34 -72.1L-34 -71.2L-35.6 -70.9L-34.5 -69.4L-34 -67.9L-34 -67.3L-35.6 -67.0L-34.6 -65.8L-33.8 -63.7L-33.8 -63.4L-35.4 -63.1L-34 -61.3L-33.4 -59.5L-33.4 -59.2L-34.7 -58.9L-33.7 -57.7L-32.8 -55.6L-32.8 -55.3L-34.1 -55.0L-32.5 -52.9L-32 -51.4L-33.4 -51.1L-32 -49.6L-31 -47.5L-32.4 -47.2L-31.2 -46.0L-29.9 -43.6L-31.2 -43.3L-29.7 -41.8L-28.5 -39.7L-29.7 -39.4L-28 -37.6L-27 -35.8L-28.1 -35.5L-26.3 -33.7L-25.2 -31.9L-26.3 -31.6L-24.7 -30.1L-23.2 -28.0L-23.1 -27.7L-23.9 -27.4L-22.6 -26.2L-21 -24.0L-20.9 -23.7L-21.6 -23.4L-18.4 -19.8L-19.1 -19.5L-16.2 -16.5L-15.8 -15.9L-16.3 -15.6L-13.3 -12.6L-12.9 -12.0L-13.2 -11.7L-10.1 -8.7L-9.6 -8.1L-9.8 -7.8L-5.8 -4.2L-5.8 -3.9L-2.7 -1.5Z","veins":"M0 0 L0 -146 M0 -15.0 Q12.6 -21.0 22.9 -33.0 M0 -30.0 Q15.0 -36.0 27.3 -48.0 M0 -45.0 Q16.1 -51.0 29.3 -63.0 M0 -60.0 Q15.9 -66.0 28.9 -78.0 M0 -75.0 Q14.5 -81.0 26.3 -93.0 M0 -90.0 Q12.1 -96.0 22.1 -108.0 M0 -105.0 Q7.7 -111.0 14.1 -123.0 M0 -120.0 Q2.6 -126.0 4.7 -138.0 M0 -15.0 Q-12.2 -21.0 -22.2 -33.0 M0 -30.0 Q-14.8 -36.0 -26.8 -48.0 M0 -45.0 Q-16.7 -51.0 -30.3 -63.0 M0 -60.0 Q-16.3 -66.0 -29.6 -78.0 M0 -75.0 Q-14.7 -81.0 -26.6 -93.0 M0 -90.0 Q-11.8 -96.0 -21.4 -108.0 M0 -105.0 Q-7.6 -111.0 -13.8 -123.0 M0 -120.0 Q-2.7 -126.0 -4.9 -138.0"},"tokaede":{"vb":[-64.3,-100.0,128.6,150.0],"stem":"M0.0 0.0 Q3.0 22.0 3.0 44.0","body":"M25.3 -41.3L24.7 -46.4L23.1 -53.2L20.8 -59.7L18.1 -65.7L12.3 -76.0L0 -94.0L-12.3 -76.0L-18.1 -65.7L-20.8 -59.7L-23.1 -53.2L-24.7 -46.4L-25.3 -41.3L-31.6 -43.0L-38 -44.1L-44.8 -44.8L-58.3 -45.6L-54.3 -32.6L-50 -21.6L-46.2 -14.5L-43.6 -10.6L-40.5 -6.9L-35.5 -2.4L-33 -0.6L-29 1.5L-22.5 3.6L-19.5 4.1L-15.4 4.3L-14.5 6.8L-13.5 8.6L-12.4 10.2L-10.2 12.4L-7.2 14.3L-5.4 15.1L-1.2 16.0L2 15.9L5.4 15.1L9.5 12.9L12.9 9.5L14.5 6.8L15.4 4.3L21 3.9L28.1 1.9L33 -0.6L39.1 -5.4L43.6 -10.6L47.3 -16.3L49.2 -19.9L53.5 -30.3L58.3 -45.6L39.6 -44.3L31.6 -43.0Z","veins":"M0 0 L0.0 -79.9 M0 0 L49.6 -38.7 M0 0 L-49.6 -38.7"}};
  const KINDS = ['tokaede', 'momiji', 'icho', 'nara', 'katsura', 'sakura', 'buna'];   // zelkova-ish, maple, ginkgo, oak, katsura, cherry, beech
  const RENDER = window.KoborebiRender;
  const still = () => !!window.KoborebiStill;

  /* ---------- 1. Leaf picture set: 4 x 2 cells, built from the SVG paths ---------- */
  const CELL = 256, AW = CELL * 4, AH = CELL * 2, SPREAD = 14;
  function buildAtlas() {
    const mask = document.createElement('canvas'); mask.width = AW; mask.height = AH;
    const veins = document.createElement('canvas'); veins.width = AW; veins.height = AH;
    const inner = document.createElement('canvas'); inner.width = AW; inner.height = AH;
    const m = mask.getContext('2d'), v = veins.getContext('2d'), n = inner.getContext('2d');
    KINDS.forEach((k, i) => {
      const L = LEAVES[k], [x0, y0, w, h] = L.vb;
      const s = (CELL - 2 * SPREAD - 8) / Math.max(w, h);
      const cx = (i % 4) * CELL + CELL / 2, cy = Math.floor(i / 4) * CELL + CELL / 2;
      for (const c of [m, v, n]) { c.setTransform(s, 0, 0, s, cx - (x0 + w / 2) * s, cy - (y0 + h / 2) * s); }
      const body = new Path2D(L.body), stem = new Path2D(L.stem), vn = new Path2D(L.veins);
      m.fillStyle = '#fff'; m.fill(body); m.strokeStyle = '#fff'; m.lineWidth = 2.8; m.lineCap = 'round'; m.stroke(stem);
      v.strokeStyle = '#fff'; v.lineWidth = 1.3; v.lineCap = 'round'; v.stroke(vn); v.lineWidth = 2.4; v.stroke(stem);
      n.filter = `blur(${Math.round(10 / s)}px)`; n.fillStyle = '#fff'; n.fill(body); n.filter = 'none';
    });
    const md = m.getImageData(0, 0, AW, AH).data, vd = v.getImageData(0, 0, AW, AH).data, nd = n.getImageData(0, 0, AW, AH).data;
    // signed distance field from the mask (two-pass Euclidean distance transform, Felzenszwalb)
    const INF = 1e20, N = AW * AH;
    const inside = new Float32Array(N), outside = new Float32Array(N);
    for (let i = 0; i < N; i++) { const a = md[i * 4 + 3] / 255; inside[i] = a > .5 ? 0 : INF; outside[i] = a > .5 ? INF : 0; }
    edt(inside, AW, AH); edt(outside, AW, AH);
    const out = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) {
      const sd = Math.sqrt(outside[i]) - Math.sqrt(inside[i]);       // + inside the leaf
      out[i * 4] = vd[i * 4 + 3];
      out[i * 4 + 1] = nd[i * 4 + 3];
      out[i * 4 + 2] = 0;
      out[i * 4 + 3] = Math.max(0, Math.min(255, Math.round((.5 + sd / (2 * SPREAD)) * 255)));
    }
    return out;
  }
  function edt(g, w, h) {
    const f = new Float32Array(Math.max(w, h)), z = new Float32Array(Math.max(w, h) + 1), vv = new Int32Array(Math.max(w, h)), d = new Float32Array(Math.max(w, h));
    const pass = (n, get, set) => {
      for (let q = 0; q < n; q++) f[q] = get(q);
      let k = 0; vv[0] = 0; z[0] = -Infinity; z[1] = Infinity;
      for (let q = 1; q < n; q++) {
        let s = ((f[q] + q * q) - (f[vv[k]] + vv[k] * vv[k])) / (2 * q - 2 * vv[k]);
        while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[vv[k]] + vv[k] * vv[k])) / (2 * q - 2 * vv[k]); }
        k++; vv[k] = q; z[k] = s; z[k + 1] = Infinity;
      }
      k = 0;
      for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - vv[k]) * (q - vv[k]) + f[vv[k]]; }
      for (let q = 0; q < n; q++) set(q, d[q]);
    };
    for (let x = 0; x < w; x++) pass(h, y => g[y * w + x], (y, val) => { g[y * w + x] = val; });
    for (let y = 0; y < h; y++) pass(w, x => g[y * w + x], (x, val) => { g[y * w + x] = val; });
  }

  /* ---------- 2. The canopy layout (once per page size) ---------- */
  const fract = x => x - Math.floor(x);
  const h1 = (x, y) => { let px = fract(x * 123.34), py = fract(y * 456.21); const d = px * (px + 45.32) + py * (py + 45.32); px += d; py += d; return fract(px * py); };
  const noise = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = h1(ix, iy), b = h1(ix + 1, iy), c = h1(ix, iy + 1), e = h1(ix + 1, iy + 1); return (a + (b - a) * fx) + ((c + (e - c) * fx) - (a + (b - a) * fx)) * fy; };
  const fbm = (x, y) => { let s = 0, a = .5; for (let i = 0; i < 4; i++) { s += a * noise(x, y); x = x * 2.02 + 1.7; y = y * 2.02 + 1.7; a *= .5; } return s; };
  const fieldBase = (x, y) => .52 * fbm(x * 1.4 + 3.1, y * 1.4 + 7.7) + .40 * fbm(x * 3.6 + 11, y * 3.6 + 11) + .24 * noise(x * 8 + 2, y * 8 + 2) - .08;
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const hash = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);

  let small = false, K = 1, ASP = 1, maxWalk = 1, starsW = [], hole = [.72, .82];
  const PAR = [.35, .62, 1];                                   // far, mid, near: how fast each layer passes
  const sections = [...document.querySelectorAll('[data-open],[data-sun]')];
  let secs = [];
  function measureSections() {
    secs = sections.map(s => { const r = s.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY, open: s.dataset.open == null ? .1 : +s.dataset.open }; });
  }
  function openAt(y) {                                          // how open the canopy is at this scroll position
    let o = 0, w = 0;
    for (const s of secs) {
      const c = Math.max(0, Math.min(s.bottom - y, innerHeight * .8) - Math.max(s.top - y, innerHeight * .2));
      if (c > 0) { o += s.open * c; w += c; }
    }
    return w ? o / w : .1;
  }
  const thr = open => .37 + (.52 - .37) * open;
  // threshold for a point of layer L at world height wy: find the scroll when it crosses the middle of the screen
  const thAt = (L, wy) => thr(openAt(Math.max(0, (wy / K - .5) / PAR[L]) / .55 * innerHeight));

  const STAR_GAP = .45;
  function layoutStars() {                                      // star bursts, fixed in the near canopy
    starsW = [];
    const rowH = Math.floor(hole[1] * K / STAR_GAP), last = Math.ceil((maxWalk * K + 1.4 * K) / STAR_GAP);
    for (let r = -1; r <= last; r++) {
      let x = small ? .2 + .6 * hash(r) : .1 + .8 * hash(r);
      let wy = (r + .2 + .6 * hash(r + .37)) * STAR_GAP, z = .3 + .7 * Math.pow(hash(r + .71), 1.3), first = r === rowH;
      if (first) { x = hole[0]; wy = hole[1] * K; z = .65; }
      starsW.push({ x: x * ASP * K, y: wy, z, seed: first ? -1 : hash(r + .13), first });
    }
  }
  function holes(L, x, y) {
    let h = 0; const tight = small ? 26 : 18;
    for (const s of starsW) {
      const sy = L === 2 ? s.y : PAR[L] * s.y + (1 - PAR[L]) * .6 * K;   // farther layers: where the star is when it passes mid-screen
      const dy = y - sy; if (Math.abs(dy) > .6) continue;
      const dx = x - s.x, str = [.06, .09, .19][L] * (.7 + .3 * s.z) * (s.first ? (L === 2 ? 1.3 : 2.4) : 1);
      h += Math.exp(-(dx * dx + dy * dy) * tight * (L === 2 ? 1 : 1.4)) * str;
    }
    return h;
  }
  const field = (L, x, y) => fieldBase(x + [37.1, 11.3, 0][L], y + [5.7, 19.9, 0][L]) - holes(L, x, y);

  // instance data: x, y, size, angle | kind, lit, hue, seed
  let buffers = {}, glintsN = [], counts = {};
  function layout() {
    small = innerWidth < 760; K = small ? 1.55 : 1; ASP = innerWidth / innerHeight;
    measureSections();
    maxWalk = Math.max(0, (document.documentElement.scrollHeight - innerHeight) / innerHeight * .55);
    const h0 = sections[0]; hole = h0 ? (small ? (h0.dataset.sunM || h0.dataset.sun) : h0.dataset.sun || '.72,.82').split(',').map(Number) : [.72, .82];
    if (RENDER && RENDER.hole) hole = RENDER.hole;
    layoutStars();
    const W = ASP * K;
    const L_ = [
      { L: 0, sc: 15, fill: .95, dth: -.03, size: 1.15 },
      { L: 1, sc: 8, fill: 1, dth: 0, size: 1.1 },
      { L: 2, sc: 6.4, fill: 1, dth: .02, size: 1.05 },
    ];
    const lists = { blob: [], far: [], mid: [], near: [], brMid: [], brNear: [], glMid: [], glNear: [] };
    for (const cfg of L_) {
      const { L, sc, fill, dth, size } = cfg;
      const y0 = -.35 * K, y1 = (maxWalk * PAR[L] + 1.35) * K;
      const list = L === 0 ? lists.far : L === 1 ? lists.mid : lists.near;
      const gl_ = L === 1 ? lists.glMid : L === 2 ? lists.glNear : null;
      for (let j = Math.floor(y0 * sc); j <= Math.ceil(y1 * sc); j++) for (let i = Math.floor(-.2 * sc); i <= Math.ceil((W + .2) * sc); i++) {
        const cx = (i + .5) / sc, cy = (j + .5) / sc, th = thAt(L, cy) + dth;
        const f = field(L, cx, cy);
        const d = smooth(th - .05, th + .06, f);
        const s1 = L * 31.7 + 3.1;
        if (h1(i + s1 + 17.3, j + s1 + 17.3) > d * fill) continue;
        const rx = h1(i + s1, j + s1), ry = h1(i + s1 + 3.7 + rx, j + s1 + 3.7 + rx);
        const x = (i + .15 + .7 * rx) / sc, y = (j + .15 + .7 * ry) / sc;
        const sz = (.48 + .42 * h1(i + s1 + 5.1, j + s1 + 5.1)) * 2 / sc * size;
        const kind = Math.floor(h1(i + s1 + 6.6, j + s1 + 6.6) * 7);
        let hue = h1(i + s1 + 8.8, j + s1 + 8.8);
        if (kind === 2) hue = .55 + .45 * hue; if (kind === 4) hue = .35 + .6 * hue;
        const lit = smooth(th + .09, th - .005, f);
        const seed = h1(i + s1 + 2.2, j + s1 + 2.2);
        list.push(x, y, sz, h1(i + s1 + 9.9, j + s1 + 9.9) * 6.283, kind, lit, hue, seed);
        if (gl_ && lit > .45 && seed > .55) gl_.push(x + Math.cos(seed * 40) * sz * .3, y + Math.sin(seed * 40) * sz * .3, 0, 0, 0, lit, hue, seed);
      }
      // far shade: soft dark masses behind everything
      if (L === 0) {
        const bs = 5;
        for (let j = Math.floor(y0 * bs); j <= Math.ceil(y1 * bs); j++) for (let i = -1; i <= Math.ceil(W * bs) + 1; i++) {
          const cx = (i + .5) / bs, cy = (j + .5) / bs, th = thAt(0, cy);
          const f = fieldBase(cx * 1.6 + 4, cy * 1.6 + 4) - holes(0, cx, cy) * 2.8;
          if (f < th - .01) continue;
          const r = h1(i + 91.3, j + 7.1);
          lists.blob.push(cx + (r - .5) * .1, cy + (h1(i + 2.3, j + 9.9) - .5) * .1, (1.6 + .6 * r) / bs, 0, 7, smooth(th + .05, th - .02, f), r, r);
        }
      }
      // branches: limbs and twigs inside thick clusters
      if (L > 0) {
        const brs = L === 1 ? [[2.6, 5.5, 0], [4.1, 2.9, 0]] : [[1.8, 9.2, .03]];
        for (const [bsc, seed, dt] of brs) {
          for (let j = Math.floor(y0 * bsc); j <= Math.ceil(y1 * bsc); j++) for (let i = -1; i <= Math.ceil(W * bsc) + 1; i++) {
            const cx = (i + .5) / bsc, cy = (j + .5) / bsc;
            if (field(L, cx, cy) < thAt(L, cy) + dt + .02) continue;
            const rx = h1(i + seed, j + seed), ry = h1(i + seed + 3.7 + rx, j + seed + 3.7 + rx);
            const c = [(i + .5 + (rx - .5) * .6) / bsc, (j + .5 + (ry - .5) * .6) / bsc];
            const a = rx * Math.PI + .3, dir = [Math.cos(a), Math.sin(a)], len = (.35 + .35 * ry) / bsc;
            const p0 = [c[0] - dir[0] * len, c[1] - dir[1] * len], p1 = [c[0] + dir[0] * len, c[1] + dir[1] * len];
            const br = L === 1 ? lists.brMid : lists.brNear;
            br.push(p0[0], p0[1], p1[0], p1[1], .022 / bsc, .008 / bsc, 0, 0);
            const mid = [c[0] + dir[0] * len * (ry - .3), c[1] + dir[1] * len * (ry - .3)];
            const tw = [mid[0] + Math.cos(a + 1) * .55 * (.6 + rx) / bsc, mid[1] + Math.sin(a + 1) * .55 * (.6 + rx) / bsc];
            br.push(mid[0], mid[1], tw[0], tw[1], .007 / bsc, .004 / bsc, 0, 0);
          }
        }
      }
    }
    for (const k in lists) {
      if (!buffers[k]) buffers[k] = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[k]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lists[k]), gl.STATIC_DRAW);
      counts[k] = lists[k].length / 8;
    }
  }

  /* ---------- 3. Shaders ---------- */
  const COMMON = `#version 300 es
precision highp float;
uniform vec2 R; uniform float T, WALK, K, ASP, SMALL;
uniform vec4 ST[4];    // stars on screen: uv.x, uv.y, size (0 = none), seed
uniform vec4 SV;       // how visible each star is right now
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p+n+3.7)); }
float sunNear(vec2 uv){
  float s = 0.;
  for(int i=0;i<4;i++){ if (ST[i].z <= 0.) continue;
    float r = length((uv - ST[i].xy)*vec2(ASP,1.));
    s = max(s, exp(-r*2.6/ST[i].z)*(.35 + .65*SV[i])); }
  return s;
}
#define SPEC(t) clamp(vec3(1.5 - abs(4.*(t) - 1.), 1.5 - abs(4.*(t) - 2.), 1.5 - abs(4.*(t) - 3.)), 0., 1.)
`;
  const VS_QUAD = `#version 300 es
layout(location=0) in vec2 a; out vec2 vUV; void main(){ vUV = a*.5 + .5; gl_Position = vec4(a,0.,1.); }`;

  // sky (behind) and light (on top, added)
  const FS_SKY = COMMON + `
in vec2 vUV; out vec4 o;
void main(){
  float s = sunNear(vUV);
  vec3 col = mix(vec3(.90,.95,.89), vec3(1.,1.,.94), s);
  o = vec4(col, 1.);
}`;
  const FS_LIGHT = COMMON + `
in vec2 vUV; out vec4 o;
void main(){
  vec2 uv = vUV; vec3 col = vec3(0.);
  vec2 best = vec2(.5, 1.4); float bestV = 0.;
  for(int i=0;i<4;i++){
    float v = SV[i], z = ST[i].z;
    if (z <= 0. || v < .01) continue;
    if (v*z > bestV) { bestV = v*z; best = ST[i].xy; }
    vec2 d = (uv - ST[i].xy)*vec2(ASP, 1.);
    float r = length(d);
    float rays = 0.;
    for(int q=0;q<8;q++){
      float a = T*.02 + ST[i].w*3. + float(q)*.3927;
      float perp = abs(dot(d, vec2(-sin(a), cos(a))));
      float len = ((q==0||q==4) ? .9 : (mod(float(q),2.)==0. ? 1.8 : 3.4))/z;
      rays += exp(-perp/(.0012 + r*.007))*exp(-r*len);
    }
    float core = exp(-r*r*2400./z)*1.6 + exp(-r*18./z)*.7 + exp(-r*4.5/z)*.22;
    col += vec3(1.,.985,.88)*(core + rays*(SMALL > .5 ? .9 : 1.3))*v;
    col += vec3(1.,.97,.85)*exp(-abs(d.y)*90.)*exp(-abs(d.x)*1.4/z)*.4*v;
    float ringR = (SMALL > .5 ? .30 : .24)*z;
    col += SPEC((r - ringR)/(.07*z) + .5)*exp(-pow((r - ringR)/(.045*z), 2.))*.24*v;
    col += SPEC(fract(r*3.))*rays*.10*v;
  }
  // lens ghosts along the line through the brightest star
  for(int q=0;q<5;q++){
    float fq = float(q);
    vec2 gp = best + (vec2(.5) - best)*(.6 + fq*.42)*2.;
    vec2 gd = (uv - gp)*vec2(ASP,1.);
    float rad = .016 + .03*fract(fq*.618 + .2);
    vec2 hp = abs(gd); float hex = max(hp.x*.866 + hp.y*.5, hp.y) - rad;
    vec3 tint = q==0 ? vec3(.7,.95,.55) : q==1 ? vec3(1.,.9,.5) : q==2 ? vec3(.55,.9,.85) : q==3 ? vec3(.9,1.,.7) : vec3(1.,.8,.6);
    float aa = fwidth(hex);
    col += tint*(1. - smoothstep(-aa, aa, hex))*.12*bestV;
    if (q == 2) { float g2 = length(gd); col += SPEC((g2 - .09)/.05 + .5)*exp(-pow((g2 - .09)/.02, 2.))*.14*bestV; }
  }
  // pollen drifting through the light
  vec2 p = vec2(uv.x*ASP, uv.y)*K;
  vec2 dp = p*16. + vec2(T*.03, -T*.05 + WALK*2.);
  vec2 did = floor(dp); vec2 dr = h2(did + 1.3);
  vec2 dq = fract(dp) - (.2 + .6*dr) - vec2(sin(T*.4 + dr.x*20.)*.15, 0.);
  float sn = sunNear(uv);
  col += vec3(1.,.96,.78)*exp(-length(dq)*60.)*step(.55, dr.y)*(.12 + sn*.7)*.8;
  o = vec4(col, 1.);
}`;

  // leaves (and far shade blobs)
  const VS_LEAF = COMMON + `
layout(location=0) in vec2 a;
layout(location=1) in vec4 iA;  // x, y, size, angle
layout(location=2) in vec4 iB;  // kind, lit, hue, seed
uniform vec2 OFF; uniform float SWAY;
out vec2 vC; out vec2 vAt; out float vKind, vLit, vHue, vWarm;
void main(){
  float seed = iB.w;
  float gust = .6 + .4*sin(T*.21 + iA.x*.7);
  vec2 pos = iA.xy + vec2(sin(T*.7 + seed*9.), cos(T*.55 + seed*7.))*.05*iA.z*.5*SWAY*gust;
  float ang = iA.w + sin(T*.85 + seed*11.)*.13*SWAY*gust;
  vec2 c = rot(ang)*a*iA.z*.5*(iB.x > 6.5 ? 1. : 1.2);
  vec2 sp = (pos - OFF)/vec2(ASP*K, K);
  vec2 uv = (pos + c - OFF)/vec2(ASP*K, K);
  gl_Position = vec4(uv*2. - 1., 0., 1.);
  vC = a;
  float k = iB.x; vec2 cell = vec2(mod(k, 4.), floor(k/4.));
  vAt = (cell + (a*.5 + .5))/vec2(4., 2.);
  vKind = k; vLit = iB.y; vHue = iB.z;
  vWarm = sunNear(sp);
}`;
  const FS_LEAF = COMMON + `
uniform sampler2D ATLAS; uniform float LAYER;
in vec2 vC; in vec2 vAt; in float vKind, vLit, vHue, vWarm; out vec4 o;
vec3 leafLit(float h){
  vec3 c = mix(vec3(.40,.64,.20), vec3(.62,.80,.26), smoothstep(0., .3, h));
  c = mix(c, vec3(.80,.86,.32), smoothstep(.3, .55, h));
  c = mix(c, vec3(.95,.84,.36), smoothstep(.55, .8, h));
  c = mix(c, vec3(.88,.94,.58), smoothstep(.85, 1., h));
  return c;
}
void main(){
  if (vKind > 6.5) {                       // far shade: a soft round mass
    float r = length(vC);
    float A = smoothstep(1., .45, r)*.92;
    vec3 col = mix(vec3(.07,.13,.07), vec3(.50,.64,.26), vLit*(.25 + .75*vWarm));
    o = vec4(col*A, A); return;
  }
  vec4 tx = texture(ATLAS, vAt);
  float d = tx.a;
  float w = fwidth(d)*.7 + (LAYER < .5 ? .045 : 0.);
  float A = smoothstep(.5 - w, .5 + w, d);
  if (A < .004) discard;
  float rim = 1. - smoothstep(.5, .6, d);
  vec3 lc = leafLit(vHue);
  vec3 shade = LAYER < .5 ? vec3(.06,.12,.065) : LAYER < 1.5 ? mix(vec3(.05,.11,.06), lc*vec3(.26,.36,.18), .6) : mix(vec3(.03,.07,.035), lc*vec3(.16,.24,.11), .55);
  float lit = pow(clamp(vLit*((LAYER < .5 ? .2 : .35) + 1.3*vWarm), 0., 1.), .6);
  vec3 col = mix(shade, lc*(LAYER < .5 ? .9 : 1.05), lit*(LAYER < .5 ? .7 : .92));
  col = mix(col, vec3(1.,.97,.72), pow(lit, 3.)*.4);
  col += rim*lit*vec3(1.,.93,.55)*.30;                       // light catching the edge
  col *= 1. - .22*tx.r*(.35 + .65*lit);       // veins, darker against the light
  col *= .86 + .14*tx.g;
  if (LAYER < .5) { col = mix(col, vec3(.55,.66,.45), .12); A *= .95; }
  o = vec4(col*A, A);
}`;

  // branches: tapered segments
  const VS_BR = COMMON + `
layout(location=0) in vec2 a;
layout(location=1) in vec4 iA;  // p0, p1
layout(location=2) in vec4 iB;  // t0, t1
uniform vec2 OFF; uniform float SWAY;
out vec2 vW; flat out vec4 vSeg; flat out vec2 vT;
void main(){
  vec2 p0 = iA.xy, p1 = iA.zw; float tm = max(iB.x, iB.y);
  vec2 dir = normalize(p1 - p0), nrm = vec2(-dir.y, dir.x);
  float sway = sin(T*.5 + p0.x*3.)*.002*SWAY;
  vec2 w = mix(p0 - dir*tm, p1 + dir*tm, a.x*.5 + .5) + nrm*a.y*(tm + .004) + vec2(sway, 0.);
  vW = w; vSeg = vec4(p0 + vec2(sway,0.), p1 + vec2(sway,0.)); vT = iB.xy;
  vec2 uv = (w - OFF)/vec2(ASP*K, K);
  gl_Position = vec4(uv*2. - 1., 0., 1.);
}`;
  const FS_BR = COMMON + `
in vec2 vW; flat in vec4 vSeg; flat in vec2 vT; uniform vec3 COL; out vec4 o;
void main(){
  vec2 pa = vW - vSeg.xy, ba = vSeg.zw - vSeg.xy;
  float h = clamp(dot(pa,ba)/dot(ba,ba), 0., 1.);
  float d = length(pa - ba*h) - mix(vT.x, vT.y, h);
  float aa = fwidth(d)*.8;
  float A = 1. - smoothstep(-aa, aa, d);
  if (A < .004) discard;
  o = vec4(COL*A, A);
}`;

  // glints: small four- and eight-point stars on lit leaf edges
  const VS_GL = COMMON + `
layout(location=0) in vec2 a;
layout(location=1) in vec4 iA;
layout(location=2) in vec4 iB;  // _, lit, hue, seed
uniform vec2 OFF; uniform float PX;
out vec2 vC; out float vA;
void main(){
  float seed = iB.w;
  float tw = pow(max(sin(T*(1.1 + seed*2.) + seed*60.), 0.), 6.);
  vec2 sp = (iA.xy - OFF)/vec2(ASP*K, K);
  float size = PX*(14. + 18.*fract(seed*7.3));
  gl_Position = vec4((sp + a*size/R*vec2(1.,1.))*2. - 1., 0., 1.);
  vC = a; vA = tw*iB.y*(.45 + .55*sunNear(sp));
}`;
  const FS_GL = COMMON + `
in vec2 vC; in float vA; out vec4 o;
void main(){
  if (vA < .01) discard;
  vec2 g = vC; vec2 gd = rot(.7854)*g;
  float star = exp(-length(g)*9.)*1.2 + (exp(-abs(g.x)*40.)*exp(-abs(g.y)*3.) + exp(-abs(g.y)*40.)*exp(-abs(g.x)*3.))*.9
             + (exp(-abs(gd.x)*50.)*exp(-abs(gd.y)*6.) + exp(-abs(gd.y)*50.)*exp(-abs(gd.x)*6.))*.4;
  o = vec4(vec3(1.,.97,.82)*star*vA*1.6, 1.);
}`;

  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + src.slice(0, 0)); return s; }
  function prog(vs, fs, names) {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; ['R', 'T', 'WALK', 'K', 'ASP', 'SMALL', 'ST', 'SV', 'OFF', 'SWAY', 'ATLAS', 'LAYER', 'COL', 'PX'].forEach(n => u[n] = gl.getUniformLocation(p, n));
    return { p, u };
  }
  let P;
  try {
    P = { sky: prog(VS_QUAD, FS_SKY), light: prog(VS_QUAD, FS_LIGHT), leaf: prog(VS_LEAF, FS_LEAF), br: prog(VS_BR, FS_BR), gl: prog(VS_GL, FS_GL) };
  } catch (e) { console.warn(e); const s = document.createElement('script'); s.src = 'canopy.js'; canvas.replaceWith(canvas.cloneNode()); document.body.appendChild(s); return; }

  // geometry: one quad used by everything
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2); gl.vertexAttribDivisor(2, 1);
  function bindInst(k) { gl.bindBuffer(gl.ARRAY_BUFFER, buffers[k]); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); }

  // leaf picture set
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, AW, AH, 0, gl.RGBA, gl.UNSIGNED_BYTE, buildAtlas());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  /* ---------- 4. Size, stars on screen, frame loop ---------- */
  let W = 0, H = 0, quality = 1, slow = 0, fast = 0, dirty = true;
  function resize() {
    const dpr = RENDER ? (devicePixelRatio || 1) : Math.min(devicePixelRatio || 1, 2);
    const cap = RENDER ? 1e9 : (innerWidth < 760 ? 1.6e6 : 3.2e6);
    let s = dpr * quality;
    if (innerWidth * innerHeight * s * s > cap) s = Math.sqrt(cap / (innerWidth * innerHeight));
    W = Math.round(innerWidth * s); H = Math.round(innerHeight * s);
    canvas.width = W; canvas.height = H; dirty = true;
  }
  function adapt(ms) {
    if (RENDER) return;
    if (ms > 24) { fast = 0; if (++slow > 20 && quality > .5) { quality *= .85; slow = 0; resize(); } }
    else if (ms < 17.5) { slow = 0; if (++fast > 120 && quality < 1) { quality = Math.min(1, quality * 1.1); fast = 0; resize(); } }
  }
  const stData = new Float32Array(16), sv = new Float32Array(4);
  function starsOnScreen(walk, t) {
    stData.fill(0); sv.fill(0);
    const base = walk * K, th = thr(openAt(scrollY)); let n = 0;
    for (const s of starsW) {
      const v = (s.y - base) / K; if (v < -.15 || v > 1.15 || n >= 4) continue;
      const u = s.x / (ASP * K);
      // is there a gap at the star, in the near and the mid canopy?
      const midY = v * K + walk * PAR[1] * K, midX = s.x - mOff(t);
      let vis = smooth(th + .02, th - .07, field(2, s.x, s.y)) * smooth(th + .04, th - .06, field(1, midX, midY));
      if (s.first) vis = Math.max(vis, .8);
      vis *= (.8 + .2 * Math.sin(t * .5 + s.seed * 20)) * smooth(-.12, .02, v) * smooth(1.14, 1.0, v);
      stData.set([u, v, s.z, s.seed], n * 4); sv[n] = vis; n++;
    }
  }
  const mOff = t => .02 * Math.sin(t * .05), fOff = t => .03 * Math.sin(t * .04 + 1);

  function uniforms(u, t, walk) {
    gl.uniform2f(u.R, W, H); gl.uniform1f(u.T, t); gl.uniform1f(u.WALK, walk); gl.uniform1f(u.K, K);
    gl.uniform1f(u.ASP, ASP); gl.uniform1f(u.SMALL, small ? 1 : 0); gl.uniform4fv(u.ST, stData); gl.uniform4fv(u.SV, sv);
  }
  function draw(t, walk) {
    starsOnScreen(walk, t);
    gl.viewport(0, 0, W, H); gl.bindVertexArray(vao);
    gl.disable(gl.BLEND);
    gl.useProgram(P.sky.p); uniforms(P.sky.u, t, walk); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const off = L => [L === 0 ? fOff(t) : L === 1 ? mOff(t) : 0, walk * PAR[L] * K];
    const leaves = (k, L, sway) => {
      if (!counts[k]) return;
      const p = P.leaf; gl.useProgram(p.p); uniforms(p.u, t, walk);
      gl.uniform2fv(p.u.OFF, off(L)); gl.uniform1f(p.u.SWAY, sway); gl.uniform1f(p.u.LAYER, L); gl.uniform1i(p.u.ATLAS, 0);
      bindInst(k); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, counts[k]);
    };
    const branches = (k, L, col) => {
      if (!counts[k]) return;
      const p = P.br; gl.useProgram(p.p); uniforms(p.u, t, walk);
      gl.uniform2fv(p.u.OFF, off(L)); gl.uniform1f(p.u.SWAY, 1); gl.uniform3fv(p.u.COL, col);
      bindInst(k); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, counts[k]);
    };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    leaves('blob', 0, 0); leaves('far', 0, .5);
    branches('brMid', 1, [.07, .08, .055]);
    leaves('mid', 1, .8);
    branches('brNear', 2, [.05, .06, .04]);
    leaves('near', 2, 1);
    gl.blendFunc(gl.ONE, gl.ONE);
    const glints = (k, L) => {
      if (!counts[k]) return;
      const p = P.gl; gl.useProgram(p.p); uniforms(p.u, t, walk);
      gl.uniform2fv(p.u.OFF, off(L)); gl.uniform1f(p.u.PX, W / innerWidth);
      bindInst(k); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, counts[k]);
    };
    glints('glMid', 1); glints('glNear', 2);
    gl.useProgram(P.light.p); uniforms(P.light.u, t, walk); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let t0 = performance.now(), last = t0, lastDraw = 0, frozenT = (RENDER && RENDER.t) || 14.0, lastY = -1, laidH = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    if (!still()) adapt(now - last);
    last = now;
    const docH = document.documentElement.scrollHeight;
    if (Math.abs(docH - laidH) > 40) { layout(); laidH = docH; dirty = true; }
    const y = RENDER && RENDER.walk != null ? RENDER.walk * innerHeight : scrollY;
    const moved = y !== lastY; if (moved) { dirty = true; lastY = y; }
    if (!still() && !moved && !dirty && now - lastDraw < 32) return;
    if (still() && !dirty) return;
    lastDraw = now;
    draw(still() ? frozenT : (now - t0) / 1000 + frozenT, y / innerHeight * .55);
    dirty = false;
  }
  let rt; addEventListener('resize', () => { resize(); clearTimeout(rt); rt = setTimeout(() => { layout(); laidH = document.documentElement.scrollHeight; dirty = true; }, 150); });
  window.KoborebiLightRedraw = () => { dirty = true; };
  resize(); layout(); laidH = document.documentElement.scrollHeight;
  requestAnimationFrame(frame);
})();
