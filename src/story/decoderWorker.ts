const WORKER_SOURCE = `
/* global importScripts, MP4Box, DataStream, VideoDecoder, EncodedVideoChunk, OffscreenCanvas */
importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');

const TARGET_W = 1600;
const TARGET_H = 900;
const FPS = 25;
const JPEG_QUALITY = 0.9;

function getDescription(mp4file, track) {
  const trak = mp4file.getTrackById(track.id);
  const entries = trak && trak.mdia && trak.mdia.minf && trak.mdia.minf.stbl && trak.mdia.minf.stbl.stsd
    ? trak.mdia.minf.stbl.stsd.entries
    : [];
  for (const entry of entries) {
    const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
    if (box) {
      const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
      box.write(stream);
      return new Uint8Array(stream.buffer, 8, Math.max(0, stream.position - 8));
    }
  }
  return undefined;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function decodeClip(key, url) {
  if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    self.postMessage({ type: 'error', key, message: 'WebCodecs or OffscreenCanvas unsupported' });
    return;
  }

  const res = await fetch(url, { mode: 'cors' });
  if (!res.ok) {
    throw new Error('HTTP ' + res.status + ' fetching clip ' + key);
  }
  const buffer = await res.arrayBuffer();
  buffer.fileStart = 0;

  const mp4file = MP4Box.createFile();
  let trackInfo = null;
  let allSamples = [];

  await new Promise((resolve, reject) => {
    mp4file.onError = (err) => reject(new Error(String(err)));
    mp4file.onReady = (info) => {
      const videoTrack = info.videoTracks && info.videoTracks[0];
      if (!videoTrack) {
        reject(new Error('No video track in clip ' + key));
        return;
      }
      trackInfo = videoTrack;
      mp4file.setExtractionOptions(videoTrack.id, null, { nbSamples: Math.max(1000, videoTrack.nb_samples || 200) });
      mp4file.start();
    };
    mp4file.onSamples = (_id, _user, samples) => {
      for (let i = 0; i < samples.length; i++) {
        allSamples.push(samples[i]);
      }
    };

    try {
      mp4file.appendBuffer(buffer);
      mp4file.flush();
      resolve();
    } catch (e) {
      reject(e);
    }
  });

  if (!trackInfo || allSamples.length === 0) {
    throw new Error('No demuxed samples for clip ' + key);
  }

  const description = getDescription(mp4file, trackInfo);
  const config = {
    codec: trackInfo.codec,
    codedWidth: (trackInfo.video && trackInfo.video.width) || trackInfo.track_width || 1920,
    codedHeight: (trackInfo.video && trackInfo.video.height) || trackInfo.track_height || 1080,
  };
  if (description && description.byteLength > 0) {
    config.description = description;
  }

  const support = await VideoDecoder.isConfigSupported(config);
  if (!support.supported) {
    throw new Error('Codec not supported: ' + config.codec);
  }

  let encodeInFlight = 0;
  let outputCount = 0;
  let decoderError = null;
  const encodeTasks = [];

  const decoder = new VideoDecoder({
    output(frame) {
      const idx = Math.max(0, Math.round((frame.timestamp / 1e6) * FPS));
      const c = new OffscreenCanvas(TARGET_W, TARGET_H);
      const ctx = c.getContext('2d', { alpha: false });
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(frame, 0, 0, TARGET_W, TARGET_H);
      }
      frame.close();

      encodeInFlight++;
      outputCount++;
      const task = c.convertToBlob({ type: 'image/jpeg', quality: JPEG_QUALITY })
        .then((blob) => {
          self.postMessage({ type: 'frame', key, i: idx, blob });
        })
        .catch(() => {})
        .finally(() => {
          encodeInFlight--;
        });
      encodeTasks.push(task);
    },
    error(e) {
      decoderError = e;
    },
  });

  decoder.configure(config);

  for (let i = 0; i < allSamples.length; i++) {
    if (decoderError) throw decoderError;
    const s = allSamples[i];
    const ts = s.timescale || trackInfo.timescale || 25000;
    const chunk = new EncodedVideoChunk({
      type: s.is_sync ? 'key' : 'delta',
      timestamp: (s.cts * 1e6) / ts,
      duration: (s.duration * 1e6) / ts,
      data: s.data,
    });
    decoder.decode(chunk);
    while (encodeInFlight >= 8 || decoder.decodeQueueSize > 16) {
      if (decoderError) throw decoderError;
      await sleep(2);
    }
  }

  await decoder.flush();
  await Promise.all(encodeTasks);
  decoder.close();

  if (decoderError) throw decoderError;
  self.postMessage({ type: 'done', key, total: outputCount });
}

let queue = Promise.resolve();
self.onmessage = (ev) => {
  const { key, url } = ev.data || {};
  if (!key || !url) return;
  queue = queue.then(() =>
    decodeClip(key, url).catch((err) => {
      self.postMessage({ type: 'error', key, message: String(err && err.message ? err.message : err) });
    })
  );
};
`;

export function createDecoderWorker(): Worker {
  const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  const worker = new Worker(url);
  // Safe to revoke after worker loads the blob script? Wait slightly just in case.
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return worker;
}
