// Compose the reel: trims, phone window, captions per step, end card.
const fs = require('fs'), { execFileSync } = require('child_process');
const FF = require('ffmpeg-static'), m = require('./marks.json');
// Screen-change times measured in the recording (frame differences), in video seconds.
const S = 1.55, cut1 = 19.2, cut2 = 20.55, end = 25.4;
const A = cut1 - S, T = A + (end - cut2);
const at = { add: 3.4, crop: 4.9, name: 10.25, publish: 15.4 };
const o = (t) => Math.max(0, t - S);
const w = [[0, o(at.add)], [o(at.add), o(at.crop)], [o(at.crop), o(at.name)], [o(at.name), o(at.publish)], [o(at.publish), A], [A, T]];
let f = `[0:v]trim=${S}:${cut1},setpts=PTS-STARTPTS[a];[0:v]trim=${cut2}:${end},setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[r];[r]fps=30,scale=582:1260:flags=lanczos[rs];`;
f += `color=c=0x0f0f0e:s=1080x1920:r=30:d=${T.toFixed(3)}[bg];[bg][rs]overlay=249:300:shortest=1[v0];[v0][1]overlay=0:0[v1];`;
w.forEach(([a, b], i) => { f += `[v${i + 1}][${i + 2}]overlay=0:0:enable='between(t,${a.toFixed(3)},${(b - 0.001).toFixed(3)})'[v${i + 2}];`; });
f += '[8]scale=1080:1920,fps=30,format=rgba[e];[v7]format=rgba[m];[m][e]concat=n=2:v=1,format=yuv420p[out]';
fs.writeFileSync('filter.txt', f);
execFileSync(FF, ['-loglevel', 'error', '-y', '-i', 'rec.webm', '-i', 'frame.png', ...[1, 2, 3, 4, 5, 6].flatMap((i) => ['-i', `cap${i}.png`]), '-loop', '1', '-framerate', '30', '-t', '3', '-i', 'end.png',
  '-filter_complex_script', 'filter.txt', '-map', '[out]', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-r', '30', '-movflags', '+faststart', '-an', 'saora-reel-studio.mp4']);
console.log('windows', w.map(([a, b]) => a.toFixed(2) + '-' + b.toFixed(2)).join(' '), 'total', (T + 3).toFixed(2));
