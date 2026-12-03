import { writeFileSync } from 'node:fs';

const sampleRate = 22050;
const notes = [[659.25, 0, .11], [523.25, .15, .16]];
const frames = Math.ceil(.31 * sampleRate);
const data = Buffer.alloc(44 + frames * 2);

data.write('RIFF', 0);
data.writeUInt32LE(data.length - 8, 4);
data.write('WAVEfmt ', 8);
data.writeUInt32LE(16, 16);
data.writeUInt16LE(1, 20);
data.writeUInt16LE(1, 22);
data.writeUInt32LE(sampleRate, 24);
data.writeUInt32LE(sampleRate * 2, 28);
data.writeUInt16LE(2, 32);
data.writeUInt16LE(16, 34);
data.write('data', 36);
data.writeUInt32LE(frames * 2, 40);
for (const [frequency, offset, length] of notes) {
  const start = Math.round(offset * sampleRate);
  for (let frame = start; frame < Math.min(frames, start + length * sampleRate); frame++) {
    const time = (frame - start) / sampleRate;
    const envelope = Math.min(time / .012, (length - time) / (length - .012));
    const sample = .15 * envelope * Math.sin(2 * Math.PI * frequency * time);
    data.writeInt16LE(Math.round(sample * 32767), 44 + frame * 2);
  }
}
writeFileSync(new URL('../assets/notice.wav', import.meta.url), data);
