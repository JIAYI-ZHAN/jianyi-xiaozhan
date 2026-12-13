"""Build an exhibit film from approved images, narration, and optional Doubao footage."""

import argparse
from pathlib import Path
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "server" / "public" / "media"
FPS = 25
EXHIBITS = {
    "swallows": ("双燕迎春", [
        (3, "1.00", "0.50", "0.50"),
        (5, "1+0.23*on/124", "0.50", "0.50"),
        (8, "1.26+0.28*on/199", "0.64", "0.46"),
        (9, "1.52-0.16*on/224", "0.50", "0.75"),
        (12, "1.36-0.36*min(on/174,1)", "0.50", "0.50"),
    ]),
    "window": ("花开窗棂", [
        (3, "1", "0.50", "0.50"),
        (6, "1+0.31*on/149", "0.50", "0.50"),
        (8, "1.44+0.23*on/199", "0.53", "0.47"),
        (10, "1.73-0.20*on/249", "0.58-0.08*on/249", "0.52"),
        (13, "1.43-0.43*min(on/180,1)", "0.50", "0.50"),
    ]),
    "branch": ("连枝成纹", [
        (3, "1", "0.50", "0.52"),
        (10, "1.65+0.1*on/249", "0.10+0.80*on/249", "0.51"),
        (8, "1.80+0.15*on/199", "0.52", "0.64"),
        (8, "1.85-0.44*on/199", "0.49", "0.56"),
        (7, "1.41-0.41*min(on/123,1)", "0.49", "0.53"),
    ])
}


def timestamp(seconds, separator=","):
    millis = round(seconds * 1000)
    return f"{millis // 3600000:02}:{millis // 60000 % 60:02}:{millis // 1000 % 60:02}{separator}{millis % 1000:03}"


def write_subtitles(path, cues):
    blocks = [
        f"{index}\n{timestamp(start)} --> {timestamp(end)}\n{text}"
        for index, (start, end, text) in enumerate(cues, 1)
    ]
    path.write_text("\n\n".join(blocks) + "\n", encoding="utf-8")


def ass_time(seconds):
    return timestamp(seconds, ".")[1:-1]


def write_overlay(path, cues, title, total_seconds):
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Microsoft YaHei,42,&H00FFFFFF,&H00FFFFFF,&H00281C19,&H70281C19,0,0,0,0,100,100,0,0,3,7,0,2,55,55,35,1
Style: Label,Microsoft YaHei,28,&H00FFFFFF,&H00FFFFFF,&H00281C19,&H70281C19,0,0,0,0,100,100,0,0,3,7,0,9,25,25,22,1
Style: Heading,Microsoft YaHei,38,&H00FFFFFF,&H00FFFFFF,&H00281C19,&H70281C19,-1,0,0,0,100,100,0,0,3,8,0,7,35,35,30,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events = [(0, total_seconds, "Label", "AI 生成示意"), (0, 3, "Heading", title)]
    events.extend((start, end, "Caption", text.replace("\n", r"\N")) for start, end, text in cues)
    with path.open("w", encoding="utf-8") as output:
        output.write(header)
        for start, end, style, text in events:
            output.write(f"Dialogue: 0,{ass_time(start)},{ass_time(end)},{style},,0,0,0,,{text}\n")


def read_cues(path):
    return [
        (float(start), float(end), text)
        for start, end, text in (
            line.split("\t", 2) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()
        )
    ]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--cues", type=Path, required=True)
    parser.add_argument("--narration", type=Path)
    parser.add_argument("--doubao-shot", type=Path)
    parser.add_argument("--generated-video", type=Path)
    parser.add_argument("--generated-duration", type=float, default=15)
    parser.add_argument("--exhibit", choices=EXHIBITS, default="swallows")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    cues = read_cues(args.cues)
    title, shots = EXHIBITS[args.exhibit]
    total_seconds = sum(shot[0] for shot in shots)
    if args.generated_duration <= 0:
        parser.error("--generated-duration must be greater than zero")
    image = MEDIA / (args.exhibit + ".webp")
    inputs, filters = [], []
    if args.generated_video:
        inputs = ["-i", str(args.generated_video.resolve())]
        rate = (total_seconds - 1.5) / args.generated_duration
        filters = [
            f"[0:v]setpts={rate:.8f}*(PTS-STARTPTS),"
            "fps=25,scale=1280:720:force_original_aspect_ratio=decrease,"
            "pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x52362A,"
            f"tpad=stop_mode=clone:stop_duration=2,trim=duration={total_seconds},"
            "setsar=1,format=yuv420p,ass=overlay.ass[film]"
        ]
    for index, (duration, zoom, x, y) in enumerate([] if args.generated_video else shots):
        if index == 2 and args.doubao_shot:
            inputs.extend(["-i", str(args.doubao_shot.resolve())])
            motion = ("setpts=0.82*(PTS-STARTPTS),fps=25,scale=1280:720:force_original_aspect_ratio=decrease,"
                      "pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x52362A,"
                      "tpad=stop_mode=clone:stop_duration=10")
        else:
            inputs.extend(["-i", str(image)])
            motion = ("scale=2160:1620,pad=2880:1620:(ow-iw)/2:(oh-ih)/2:color=0xEBD4AB,"
                      f"zoompan=z='{zoom}':x='(iw-iw/zoom)*({x})':y='(ih-ih/zoom)*({y})':"
                      f"d={duration * FPS}:fps={FPS}:s=1280x720")
        filters.append(f"[{index}:v]{motion},trim=duration={duration},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[s{index}]")
    if not args.generated_video:
        filters.append("".join(f"[s{i}]" for i in range(len(shots))) + f"concat=n={len(shots)}:v=1:a=0,ass=overlay.ass[film]")
    video_settings = ["-c:v", "libx264", "-preset", "fast", "-crf", "20"]
    audio_settings = []
    if args.narration:
        audio_input = len(inputs) // 2
        inputs.extend(["-i", str(args.narration.resolve())])
        audio_settings = ["-map", f"{audio_input}:a:0", "-af", f"apad,afade=t=out:st={total_seconds - 0.5}:d=0.5",
                          "-c:a", "aac", "-b:a", "96k"]

    target = (args.output or MEDIA / (args.exhibit + "-guide.mp4")).resolve()
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        workspace = Path(temp)
        write_overlay(workspace / "overlay.ass", cues, title, total_seconds)
        subprocess.run(
            [args.ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-filter_complex_threads", "2",
             *inputs, "-filter_complex", ";".join(filters), "-map", "[film]", *video_settings,
             *audio_settings, "-t", str(total_seconds), "-movflags", "+faststart", str(target)],
            cwd=workspace, check=True,
        )
    write_subtitles(target.with_suffix(".srt"), cues)


if __name__ == "__main__":
    main()
