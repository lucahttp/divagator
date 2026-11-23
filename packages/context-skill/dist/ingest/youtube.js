import { createOKFId } from '@divagator/okf-types';
import { runPython, runYtDlp, ytOutputDir } from '@divagator/shared';
import { execa } from 'execa';
import path from 'path';
const WHISPER_MODEL = process.env.LIGHTNING_MODEL ?? 'small';
export async function ingestYouTube(url) {
    // Ensure output dir
    await execa('mkdir', ['-p', ytOutputDir]);
    // Get video info
    const [title, duration] = await Promise.all([
        runYtDlp(['--get-title', url]),
        runYtDlp(['--get-duration', url]).catch(() => null),
    ]);
    // Download audio
    const videoIdResult = await runYtDlp(['--get-id', url]);
    const videoId = videoIdResult.trim();
    const audioPath = path.join(ytOutputDir, `${videoId}.mp3`);
    await runYtDlp([
        '-x', '--audio-format', 'mp3',
        '-o', audioPath,
        url,
    ]);
    // Transcribe with lightning-whisper-mlx
    const transcription = await runPython(`
from lightning_whisper_mlx import LightningWhisperMLX
model = LightningWhisperMLX(model='${WHISPER_MODEL}', batch_size=16)
result = model.transcribe('${audioPath}')
print(result['text'])
`);
    return {
        id: createOKFId(),
        type: 'video',
        title: title.trim(),
        content: transcription.trim(),
        url,
        metadata: {
            created: new Date().toISOString(),
            source: 'yt',
            tags: [],
            duration: duration ? parseInt(duration.trim(), 10) : undefined,
        },
        concepts: [],
        relations: [],
    };
}
//# sourceMappingURL=youtube.js.map