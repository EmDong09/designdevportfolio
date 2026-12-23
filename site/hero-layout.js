// Where each painted layer sits, in artwork units (the artwork is 2000 x 1250).
// Shared by the live hero (hero-scene.js) and the painter (scripts/paint-hero.mjs).
window.HERO_LAYOUT={
 width:2000,height:1250,
 // How the artwork is cropped to fit the screen, like CSS object-position (0 to 1).
 // Keep in step with .hero-still in modern.css.
 position:[.61,.58],
 // Sprites: x/y/w/h is the resting box; pivot is what the sprite turns around.
 seat:{x:1000,y:440,w:440,h:380},
 cat:{x:1090,y:430,w:240,h:280,pivot:[1212,690]},
 tail:{x:1090,y:640,w:200,h:200,pivot:[1212,668]},
 shadow:{x:960,y:740,w:560,h:300},
 // Each rope runs from the branch to the knot above the seat.
 ropes:[{top:[1132,196],end:[1066,528]},{top:[1402,212],end:[1356,650]}],
 ropeWidth:9,
};
