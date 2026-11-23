import { execa } from 'execa';
export async function runPython(script) {
    const { stdout } = await execa('python3', ['-c', script]);
    return stdout;
}
export async function runYtDlp(args) {
    const { stdout } = await execa('yt-dlp', args);
    return stdout;
}
