import os
import uuid
import subprocess

BASE_DIR = "/tmp"

def process_video(url, job_id):
    input_path = f"{BASE_DIR}/{job_id}.mp4"
    output_pattern = f"{BASE_DIR}/{job_id}_out_%03d.mp4"

    # تحميل
    subprocess.run([
        "yt-dlp",
        "-f", "bestvideo+bestaudio",
        "--merge-output-format", "mp4",
        "-o", input_path,
        url
    ])

    if not os.path.exists(input_path):
        return {"status": "error"}

    # تقسيم
    subprocess.run([
        "ffmpeg",
        "-i", input_path,
        "-c", "copy",
        "-f", "segment",
        "-segment_time", "90",
        output_pattern
    ])

    os.remove(input_path)

    return {"status": "done"}
